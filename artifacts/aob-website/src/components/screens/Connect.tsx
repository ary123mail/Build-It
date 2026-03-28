import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users, MessageCircle, Sparkles, ChevronLeft, Send, Globe,
  Calendar, UserPlus, Activity, Percent, Loader2, Brain, MapPin,
} from "lucide-react";
import { CyberButton } from "@/components/ui/CyberButton";
import {
  useAIMatches, useAIActivities, useMessages, useSendMessage,
  useNeighbors, useActivities,
  type AINeighbor, type AIActivity, type UserChatbotProfile,
} from "@/hooks/use-cyber-data";
import type { GeoLocation } from "@/hooks/use-geocode";
import type { MarkerData } from "@/components/map/MapView";

type SubView = "menu" | "matches" | "messages" | "chat" | "activities";

interface Props {
  onBack: () => void;
  userProfile?: UserChatbotProfile | null;
  userLocation?: GeoLocation | null;
  onActivityHighlight?: (marker: MarkerData | null) => void;
}

function Panel({ children }: { children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
      className="absolute inset-y-0 right-0 w-full md:w-[480px] z-10 flex flex-col"
    >
      <div className="glass-panel m-4 mt-16 rounded-2xl flex-1 overflow-hidden flex flex-col">{children}</div>
    </motion.div>
  );
}

const CATEGORY_COLOR: Record<string, string> = {
  "Dance & Arts": "#a855f7",
  "Food & Cooking": "#f97316",
  "Fitness & Wellness": "#22c55e",
  "Learning": "#3b82f6",
  "Social": "#ec4899",
  "Music": "#f59e0b",
  "Wellness": "#22c55e",
  "Arts": "#a855f7",
  "Food": "#f97316",
  "Fitness": "#ef4444",
  "Education": "#3b82f6",
};

const CATEGORY_EMOJI: Record<string, string> = {
  "Dance & Arts": "🎭",
  "Food & Cooking": "🍳",
  "Fitness & Wellness": "🏃",
  "Learning": "📚",
  "Social": "☕",
  "Music": "🎵",
};

function AILoadingCard({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-48 gap-4">
      <div className="relative">
        <div className="w-12 h-12 rounded-full border-2 border-emerald-400/30 border-t-emerald-400 animate-spin" />
        <Brain className="absolute inset-0 m-auto w-5 h-5 text-emerald-400" />
      </div>
      <p className="text-white/50 text-sm font-sans text-center">{message}</p>
    </div>
  );
}

function NoProfileBanner() {
  return (
    <div className="mx-4 my-3 px-4 py-3 rounded-xl border border-violet-500/30 bg-violet-500/10 flex items-start gap-3">
      <Brain className="w-4 h-4 text-violet-400 flex-shrink-0 mt-0.5" />
      <p className="text-violet-300 text-xs font-sans leading-relaxed">
        Complete your profile setup to get personalised AI matches and culturally-tailored activities.
      </p>
    </div>
  );
}

function makeGoogleCalendarUrl(
  activity: AIActivity,
  city: string | undefined,
): string {
  const DAY_MAP: Record<string, number> = {
    Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6,
  };

  const timeStr = activity.time ?? "";
  const dayMatch = timeStr.match(/^(Sun|Mon|Tue|Wed|Thu|Fri|Sat)/);
  const timeMatch = timeStr.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);

  const now = new Date();
  let start = new Date(now);
  start.setSeconds(0);
  start.setMilliseconds(0);

  if (dayMatch) {
    const targetDay = DAY_MAP[dayMatch[1]];
    const currentDay = now.getDay();
    let daysUntil = (targetDay - currentDay + 7) % 7;
    if (daysUntil === 0) daysUntil = 7;
    start.setDate(now.getDate() + daysUntil);
  } else {
    start.setDate(now.getDate() + 1);
  }

  if (timeMatch) {
    let hours = parseInt(timeMatch[1], 10);
    const mins = parseInt(timeMatch[2], 10);
    const meridiem = timeMatch[3].toUpperCase();
    if (meridiem === "PM" && hours !== 12) hours += 12;
    if (meridiem === "AM" && hours === 12) hours = 0;
    start.setHours(hours, mins, 0, 0);
  } else {
    start.setHours(18, 0, 0, 0);
  }

  const end = new Date(start.getTime() + 60 * 60 * 1000);

  const fmt = (d: Date) =>
    d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `${activity.emoji ?? ""} ${activity.name}`.trim(),
    dates: `${fmt(start)}/${fmt(end)}`,
    details: [activity.description, activity.culturalNote].filter(Boolean).join("\n\n"),
    location: city ? `${city} Community Centre` : "Local Community Centre",
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function activityPin(
  activity: AIActivity,
  index: number,
  userLocation: GeoLocation | null | undefined,
): MarkerData {
  const base = userLocation ?? { lat: 40.7128, lng: -74.006 };
  const seed = index + (activity.id?.charCodeAt(0) ?? 0) % 5;
  const angle = (seed / 6) * 2 * Math.PI;
  const dist = 0.004 + (seed % 3) * 0.002;
  return {
    id: `activity-pin-${activity.id}`,
    lat: base.lat + Math.sin(angle) * dist,
    lng: base.lng + Math.cos(angle) * dist,
    type: "activity",
    label: `${activity.emoji ?? ""} ${activity.name}`.trim(),
    color: CATEGORY_COLOR[activity.category ?? ""] ?? "#a855f7",
    emoji: activity.emoji ?? CATEGORY_EMOJI[activity.category ?? ""] ?? "📍",
  };
}

function MatchesPanel({
  onBack, onChat, userProfile, userLocation,
}: {
  onBack: () => void;
  onChat: (neighbor: AINeighbor) => void;
  userProfile: UserChatbotProfile | null | undefined;
  userLocation: GeoLocation | null | undefined;
}) {
  const { data: aiNeighbors, isLoading: aiLoading, error: aiError } = useAIMatches(
    userProfile ?? null,
    userLocation ? { lat: userLocation.lat, lng: userLocation.lng, displayName: userLocation.displayName } : null
  );
  const { data: mockNeighbors } = useNeighbors();

  const neighbors = (userProfile && aiNeighbors && aiNeighbors.length > 0) ? aiNeighbors : (mockNeighbors ?? []);
  const isLoading = userProfile ? aiLoading : false;

  return (
    <Panel>
      <div className="p-4 border-b border-white/10 flex items-center gap-3">
        <button onClick={onBack} className="text-white/60 hover:text-white"><ChevronLeft className="w-5 h-5" /></button>
        <UserPlus className="w-5 h-5 text-emerald-400" />
        <h3 className="text-white font-display text-lg">AI Matches</h3>
        {userProfile && <Brain className="w-4 h-4 text-violet-400 ml-auto" />}
      </div>

      {!userProfile && <NoProfileBanner />}

      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {isLoading && <AILoadingCard message="AI is finding your best matches nearby…" />}

        {aiError && userProfile && (
          <div className="text-center py-8">
            <p className="text-white/40 text-sm">Couldn't load AI matches. Showing defaults.</p>
          </div>
        )}

        {!isLoading && neighbors.map((n, i) => (
          <motion.div key={n.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
            className="rounded-xl p-4 border border-white/10 bg-black/40"
          >
            <div className="flex items-start gap-3 mb-3">
              <div className="w-12 h-12 rounded-full bg-white/10 border border-white/20 flex items-center justify-center overflow-hidden flex-shrink-0">
                <span className="text-white font-display text-lg">{n.name[0]}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-white font-sans font-semibold">{n.name}</p>
                  {n.age && <span className="text-white/50 text-xs">{n.age}</span>}
                  <span className="flex items-center gap-1 text-xs bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-2 py-0.5 rounded-full">
                    <Percent className="w-3 h-3" />{n.match}% match
                  </span>
                </div>
                {(n as AINeighbor).culturalBackground && (
                  <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded-full bg-violet-500/10 border border-violet-500/30 text-violet-300">
                    {(n as AINeighbor).culturalBackground}
                  </span>
                )}
                <p className="text-white/50 text-xs mt-1 leading-relaxed">{n.desc}</p>
                {(n as AINeighbor).tags && (n as AINeighbor).tags!.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {(n as AINeighbor).tags!.map((tag) => (
                      <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-white/40">{tag}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <CyberButton onClick={() => onChat(n as AINeighbor)} variant="ghost" className="w-full text-sm border-white/20 hover:border-white/40">
              <MessageCircle className="w-4 h-4 mr-2 inline" /> Connect
            </CyberButton>
          </motion.div>
        ))}
      </div>
    </Panel>
  );
}

function MessagesPanel({
  onBack, onChat, userProfile, userLocation,
}: {
  onBack: () => void;
  onChat: (neighbor: AINeighbor) => void;
  userProfile: UserChatbotProfile | null | undefined;
  userLocation: GeoLocation | null | undefined;
}) {
  const { data: aiNeighbors, isLoading } = useAIMatches(
    userProfile ?? null,
    userLocation ? { lat: userLocation.lat, lng: userLocation.lng, displayName: userLocation.displayName } : null
  );
  const { data: mockNeighbors } = useNeighbors();
  const neighbors = (userProfile && aiNeighbors && aiNeighbors.length > 0) ? aiNeighbors : (mockNeighbors ?? []);

  return (
    <Panel>
      <div className="p-4 border-b border-white/10 flex items-center gap-3">
        <button onClick={onBack} className="text-white/60 hover:text-white"><ChevronLeft className="w-5 h-5" /></button>
        <MessageCircle className="w-5 h-5 text-blue-400" />
        <h3 className="text-white font-display text-lg">Messages</h3>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center h-24">
          <Loader2 className="w-5 h-5 text-white/30 animate-spin" />
        </div>
      )}

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {!isLoading && neighbors.map((n) => (
          <button key={n.id} onClick={() => onChat(n as AINeighbor)}
            className="w-full flex items-center gap-3 p-4 border-b border-white/5 hover:bg-white/5 transition-colors text-left"
          >
            <div className="w-10 h-10 rounded-full bg-white/10 border border-white/20 flex items-center justify-center overflow-hidden flex-shrink-0">
              <span className="text-white font-display">{n.name[0]}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-sans font-medium">{n.name}</p>
              <p className="text-white/40 text-xs truncate">
                {(n as AINeighbor).culturalBackground
                  ? `${(n as AINeighbor).culturalBackground} · Tap to chat`
                  : "Tap to open conversation"}
              </p>
            </div>
            <MessageCircle className="w-4 h-4 text-white/20" />
          </button>
        ))}
      </div>
    </Panel>
  );
}

function ChatPanel({ neighbor, onBack }: { neighbor: AINeighbor; onBack: () => void }) {
  const { data: messages } = useMessages(neighbor.id);
  const [text, setText] = useState("");
  const [showTranslation, setShowTranslation] = useState<string | null>(null);
  const send = useSendMessage();

  const handleSend = () => {
    if (!text.trim()) return;
    send.mutate({ neighborId: neighbor.id, message: text });
    setText("");
  };

  return (
    <Panel>
      <div className="p-4 border-b border-white/10 flex items-center gap-3">
        <button onClick={onBack} className="text-white/60 hover:text-white"><ChevronLeft className="w-5 h-5" /></button>
        <div className="w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center overflow-hidden">
          <span className="text-white text-sm font-display">{neighbor.name[0]}</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-white text-sm font-sans font-medium">{neighbor.name}</p>
          {neighbor.culturalBackground && (
            <p className="text-violet-300 text-xs truncate">{neighbor.culturalBackground}</p>
          )}
        </div>
        <Globe className="w-4 h-4 text-blue-400 ml-auto flex-shrink-0" />
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
        {messages?.map((m) => (
          <div key={m.id} className={`flex ${m.isOwn ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${m.isOwn ? "bg-white/10 text-white" : "bg-black/60 border border-white/15 text-white"}`}>
              <p className="text-sm font-sans leading-relaxed">{m.content}</p>
              {m.translated && (
                <button onClick={() => setShowTranslation(showTranslation === m.id ? null : m.id)}
                  className="flex items-center gap-1 mt-1 text-blue-400 text-xs"
                >
                  <Globe className="w-3 h-3" /> {showTranslation === m.id ? "Hide" : "Translate"}
                </button>
              )}
              {showTranslation === m.id && m.translated && (
                <p className="text-white/50 text-xs mt-1 italic border-t border-white/10 pt-1">{m.translated}</p>
              )}
              <p className="text-white/30 text-xs mt-1">{m.timestamp}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="p-4 border-t border-white/10 flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Type a message..."
          className="flex-1 bg-black/40 border border-white/20 rounded-xl px-4 py-2 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-white/50 font-sans"
        />
        <button onClick={handleSend} className="w-10 h-10 flex items-center justify-center bg-white/10 border border-white/20 rounded-xl hover:bg-white/20 transition-all">
          <Send className="w-4 h-4 text-white" />
        </button>
      </div>
    </Panel>
  );
}

function ActivitiesPanel({
  onBack, userProfile, userLocation, onActivityHighlight,
}: {
  onBack: () => void;
  userProfile: UserChatbotProfile | null | undefined;
  userLocation: GeoLocation | null | undefined;
  onActivityHighlight?: (marker: MarkerData | null) => void;
}) {
  const { data: aiActivities, isLoading: aiLoading } = useAIActivities(
    userProfile ?? null,
    userLocation ? { lat: userLocation.lat, lng: userLocation.lng, displayName: userLocation.displayName } : null
  );
  const { data: mockActivities } = useActivities();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [goingTogether, setGoingTogether] = useState<string | null>(null);

  // Show mock activities immediately while AI personalises in background
  const isAIReady = userProfile && aiActivities && aiActivities.length > 0;
  const activities = isAIReady ? aiActivities! : (mockActivities ?? []);
  const isPersonalising = userProfile && aiLoading && !isAIReady;

  const handleCardClick = (a: AIActivity, index: number) => {
    const newId = activeId === a.id ? null : a.id;
    setActiveId(newId);
    if (newId) {
      onActivityHighlight?.(activityPin(a, index, userLocation));
    } else {
      onActivityHighlight?.(null);
    }
  };

  const handleMakeEvent = (a: AIActivity) => {
    const url = makeGoogleCalendarUrl(a, userLocation?.displayName);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <Panel>
      <div className="p-4 border-b border-white/10 flex items-center gap-3">
        <button onClick={() => { onActivityHighlight?.(null); onBack(); }} className="text-white/60 hover:text-white">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <Sparkles className="w-5 h-5 text-yellow-400" />
        <h3 className="text-white font-display text-lg">Activity Suggestor</h3>
        {userProfile && <Brain className="w-4 h-4 text-violet-400 ml-auto" />}
      </div>

      {!userProfile && <NoProfileBanner />}

      <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
        {/* Always show activities immediately; show personalising badge while AI loads */}
        <>
          {isPersonalising && (
            <div className="flex items-center gap-2 mb-1 px-1">
              <div className="w-3 h-3 rounded-full border border-violet-400/60 border-t-violet-400 animate-spin flex-shrink-0" />
              <p className="text-violet-300/60 text-xs font-mono uppercase tracking-widest">
                AI personalising for {userProfile?.culturalBackground ?? "you"}…
              </p>
            </div>
          )}
          {isAIReady && (
            <div className="flex items-center gap-2 mb-1 px-1">
              <Activity className="w-3 h-3 text-violet-400" />
              <p className="text-violet-300/70 text-xs font-mono uppercase tracking-widest">
                Personalised for {userProfile?.culturalBackground ?? "you"}
              </p>
            </div>
          )}
          {!userProfile && (
            <p className="text-white/40 text-xs uppercase tracking-widest font-sans mb-2">AI-picked for you</p>
          )}

            {activities.map((a, i) => {
              const aiA = a as AIActivity;
              const color = CATEGORY_COLOR[aiA.category ?? ""] ?? "#ffffff";
              const isActive = activeId === a.id;

              return (
                <motion.div
                  key={a.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07 }}
                  onClick={() => handleCardClick(aiA, i)}
                  className={`rounded-xl border bg-black/40 p-4 cursor-pointer transition-all duration-200 ${
                    isActive
                      ? "border-[2px] shadow-lg"
                      : "border-white/10 hover:border-white/25"
                  }`}
                  style={isActive ? { borderColor: color, boxShadow: `0 0 18px ${color}35` } : {}}
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        {aiA.emoji && <span className="text-lg">{aiA.emoji}</span>}
                        <span className="text-xs px-2 py-0.5 rounded-full font-mono" style={{ color, background: `${color}15`, border: `1px solid ${color}30` }}>
                          {aiA.category}
                        </span>
                        {isActive && (
                          <span className="flex items-center gap-1 text-xs text-emerald-400">
                            <MapPin className="w-3 h-3" /> on map
                          </span>
                        )}
                      </div>
                      <h4 className="text-white font-display text-base">{aiA.name}</h4>
                      <p className="text-white/50 text-xs font-sans mt-0.5 leading-relaxed">{aiA.description}</p>
                      {aiA.culturalNote && (
                        <p className="text-violet-300/70 text-xs font-sans mt-1.5 italic border-l-2 border-violet-500/40 pl-2">
                          {aiA.culturalNote}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-white/40 mb-3">
                    <span>📅 {aiA.time}</span>
                    <span>⭐ {aiA.rating}</span>
                  </div>

                  <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                    <CyberButton
                      variant="ghost"
                      onClick={() => setGoingTogether(goingTogether === a.id ? null : a.id)}
                      className="flex-1 text-xs border-white/20 hover:border-white/40"
                    >
                      <MessageCircle className="w-3.5 h-3.5 mr-1.5 inline" /> Go together?
                    </CyberButton>
                    <CyberButton
                      variant="ghost"
                      onClick={() => handleMakeEvent(aiA)}
                      className="flex-1 text-xs border-white/20 hover:border-emerald-500/60 hover:text-emerald-400"
                    >
                      <Calendar className="w-3.5 h-3.5 mr-1.5 inline" /> Make Event
                    </CyberButton>
                  </div>

                  {goingTogether === a.id && (
                    <motion.p
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="text-green-400 text-xs mt-2 pt-2 border-t border-white/10"
                    >
                      ✓ Intro message pre-filled and ready to send!
                    </motion.p>
                  )}
                </motion.div>
              );
            })}
          </>
      </div>
    </Panel>
  );
}

export function Connect({ onBack, userProfile, userLocation, onActivityHighlight }: Props) {
  const [sub, setSub] = useState<SubView>("menu");
  const [activeChatNeighbor, setActiveChatNeighbor] = useState<AINeighbor | null>(null);

  const openChat = (neighbor: AINeighbor) => {
    setActiveChatNeighbor(neighbor);
    setSub("chat");
  };

  return (
    <>
      <button
        onClick={onBack}
        className="absolute top-6 left-6 z-50 text-white/70 hover:text-white transition-colors flex items-center gap-2 text-sm tracking-wide bg-black/40 backdrop-blur-sm px-3 py-2 rounded-lg border border-white/10"
      >
        <ChevronLeft className="w-4 h-4" /> Dashboard
      </button>

      <AnimatePresence mode="wait">
        {sub === "menu" && (
          <motion.div key="menu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute bottom-0 left-0 right-0 p-6 z-10"
          >
            <div className="max-w-2xl mx-auto">
              <div className="mb-5 flex items-center gap-3">
                <Users className="w-6 h-6 text-emerald-400" />
                <div>
                  <h2 className="text-2xl font-display text-white neon-text">Connect</h2>
                  <p className="text-white/40 text-xs uppercase tracking-widest">Meet your neighbours</p>
                </div>
                {userProfile && (
                  <div className="ml-auto flex items-center gap-1.5 text-violet-300 text-xs bg-violet-500/10 border border-violet-500/30 px-3 py-1 rounded-full">
                    <Brain className="w-3 h-3" /> AI-personalised
                  </div>
                )}
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: "matches" as SubView, label: "Match Profiles", desc: "AI-generated matches", icon: UserPlus, color: "#22c55e" },
                  { id: "messages" as SubView, label: "Messages", desc: "Real-time + translation", icon: MessageCircle, color: "#3b82f6" },
                  { id: "activities" as SubView, label: "Activity Suggestor", desc: "Local spots together", icon: Sparkles, color: "#f59e0b" },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <motion.button key={item.id} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                      onClick={() => setSub(item.id)}
                      className="glass-panel rounded-xl p-4 text-left border border-white/10 hover:border-white/30 transition-all"
                    >
                      <Icon className="w-5 h-5 mb-2" style={{ color: item.color }} />
                      <p className="text-white text-sm font-display">{item.label}</p>
                      <p className="text-white/40 text-xs font-sans mt-0.5">{item.desc}</p>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}

        {sub === "matches" && (
          <MatchesPanel
            key="matches"
            onBack={() => setSub("menu")}
            onChat={openChat}
            userProfile={userProfile}
            userLocation={userLocation}
          />
        )}

        {sub === "messages" && (
          <MessagesPanel
            key="messages"
            onBack={() => setSub("menu")}
            onChat={openChat}
            userProfile={userProfile}
            userLocation={userLocation}
          />
        )}

        {sub === "chat" && activeChatNeighbor && (
          <ChatPanel
            key={`chat-${activeChatNeighbor.id}`}
            neighbor={activeChatNeighbor}
            onBack={() => setSub("messages")}
          />
        )}

        {sub === "activities" && (
          <ActivitiesPanel
            key="activities"
            onBack={() => setSub("menu")}
            userProfile={userProfile}
            userLocation={userLocation}
            onActivityHighlight={onActivityHighlight}
          />
        )}
      </AnimatePresence>
    </>
  );
}
