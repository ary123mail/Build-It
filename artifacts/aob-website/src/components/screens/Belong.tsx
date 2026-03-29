import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart, Users, Newspaper, Calendar, ChevronLeft,
  ThumbsUp, CheckCircle, ExternalLink, Sparkles, Loader2,
} from "lucide-react";
import { CyberButton } from "@/components/ui/CyberButton";
import {
  useAIGroups, useLocalEvents, useAIFeed,
  type AIGroup, type LocalEvent, type AIFeedPost,
  type UserChatbotProfile,
} from "@/hooks/use-cyber-data";

type SubView = "menu" | "groups" | "feed" | "events";

interface Props {
  onBack: () => void;
  userProfile?: UserChatbotProfile | null;
  userLocation?: { lat?: number; lng?: number; displayName?: string } | null;
}

function Panel({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      className="absolute inset-y-0 right-0 w-full md:w-[480px] z-10 flex flex-col"
    >
      <div className="glass-panel m-4 mt-16 rounded-2xl flex-1 overflow-hidden flex flex-col">
        {children}
      </div>
    </motion.div>
  );
}

// ─── Skeleton card ────────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="rounded-xl border border-white/5 bg-black/30 p-4 animate-pulse">
      <div className="flex items-center gap-2 mb-3">
        <div className="h-4 w-14 rounded-full bg-white/10" />
        <div className="h-4 w-12 rounded-full bg-white/8" />
      </div>
      <div className="h-4 w-3/4 rounded bg-white/10 mb-2" />
      <div className="h-3 w-full rounded bg-white/6 mb-1" />
      <div className="h-3 w-5/6 rounded bg-white/6 mb-3" />
      <div className="h-8 w-full rounded-lg bg-white/8" />
    </div>
  );
}

// ─── Loading state ────────────────────────────────────────────────────────────
function LoadingState({ label }: { label: string }) {
  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-3">
      <div className="flex items-center gap-2 mb-3">
        <Loader2 className="w-3.5 h-3.5 text-white/40 animate-spin" />
        <p className="text-white/40 text-xs font-mono uppercase tracking-widest">{label}</p>
      </div>
      {[0, 1, 2, 3].map((i) => <SkeletonCard key={i} />)}
    </div>
  );
}

// ─── Google Calendar helper ───────────────────────────────────────────────────
function makeCalendarUrl(ev: LocalEvent): string {
  try {
    const monthMap: Record<string, number> = {
      Jan:0,Feb:1,Mar:2,Apr:3,May:4,Jun:5,
      Jul:6,Aug:7,Sep:8,Oct:9,Nov:10,Dec:11,
    };
    const parts = ev.date.replace(/,/g, "").split(" ");
    const monthStr = parts.find((p) => monthMap[p] !== undefined) ?? "";
    const dayStr = parts.find((p) => /^\d+$/.test(p)) ?? "1";
    const now = new Date();
    const year = now.getFullYear();
    const month = monthMap[monthStr] ?? now.getMonth();
    const day = parseInt(dayStr, 10);
    const eventDate = new Date(year, month, day);
    if (eventDate < now) eventDate.setFullYear(year + 1);

    const timeParts = ev.time.match(/(\d+):(\d+)\s*(AM|PM)/i);
    let h = timeParts ? parseInt(timeParts[1]) : 12;
    const m = timeParts ? parseInt(timeParts[2]) : 0;
    const ampm = timeParts?.[3]?.toUpperCase();
    if (ampm === "PM" && h < 12) h += 12;
    if (ampm === "AM" && h === 12) h = 0;

    const pad = (n: number) => String(n).padStart(2, "0");
    const fmt = (d: Date, hh: number, mm: number) =>
      `${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}T${pad(hh)}${pad(mm)}00`;

    const start = fmt(eventDate, h, m);
    const endDate = new Date(eventDate);
    const end = fmt(endDate, h + 2 >= 24 ? 23 : h + 2, m);

    const calUrl = new URL("https://calendar.google.com/calendar/render");
    calUrl.searchParams.set("action", "TEMPLATE");
    calUrl.searchParams.set("text", ev.name);
    calUrl.searchParams.set("dates", `${start}/${end}`);
    calUrl.searchParams.set("details", ev.description ?? "");
    calUrl.searchParams.set("location", ev.location);
    return calUrl.toString();
  } catch {
    return "https://calendar.google.com";
  }
}

// ─── Category colours ─────────────────────────────────────────────────────────
const GROUP_COLORS: Record<string, string> = {
  Pets:"#f97316",Nature:"#22c55e",Community:"#3b82f6",Work:"#a855f7",
  Culture:"#ec4899",Sports:"#06b6d4",Food:"#f59e0b",Arts:"#8b5cf6",
  Family:"#14b8a6",Health:"#10b981",Religion:"#f97316",Music:"#ec4899",
};
const EVENT_COLORS: Record<string, string> = {
  Wellness:"#22c55e",Social:"#3b82f6",Civic:"#f59e0b",Arts:"#a855f7",
  Music:"#ec4899","Dance & Arts":"#8b5cf6","Food & Cooking":"#f97316",
  "Fitness & Wellness":"#22c55e",Learning:"#06b6d4",Cultural:"#ec4899",
  Fitness:"#22c55e",Dance:"#8b5cf6",Food:"#f97316",Education:"#06b6d4",
};
const FEED_COLORS: Record<string, string> = {
  Help:"#f59e0b","Lost & Found":"#f97316",Safety:"#ef4444",
  "Local Tips":"#22c55e",Community:"#3b82f6",Events:"#a855f7",Market:"#06b6d4",
};

// ─── Groups Panel ─────────────────────────────────────────────────────────────
function GroupsPanel({ onBack, userProfile, userLocation }: {
  onBack: () => void;
  userProfile?: UserChatbotProfile | null;
  userLocation?: { lat?: number; lng?: number; displayName?: string } | null;
}) {
  const { data: groups, isLoading, isSuccess, isError } = useAIGroups(
    userProfile ?? null,
    userLocation ?? null,
  );
  const [joined, setJoined] = useState<string[]>([]);

  const culture = userProfile?.culturalBackground;

  return (
    <Panel>
      <div className="p-4 border-b border-white/10 flex items-center gap-3">
        <button onClick={onBack} className="text-white/60 hover:text-white"><ChevronLeft className="w-5 h-5" /></button>
        <Users className="w-5 h-5 text-blue-400" />
        <h3 className="text-white font-display text-lg">Groups</h3>
      </div>

      {/* Loading */}
      {isLoading && (
        <LoadingState label={`Finding groups for ${culture ?? "you"}…`} />
      )}

      {/* Error */}
      {isError && (
        <div className="flex-1 flex items-center justify-center p-6">
          <p className="text-white/30 text-sm text-center font-sans">Couldn't load groups. Try again later.</p>
        </div>
      )}

      {/* No profile */}
      {!userProfile && !isLoading && (
        <div className="flex-1 flex items-center justify-center p-6">
          <p className="text-white/30 text-sm text-center font-sans">Complete your profile to see AI-suggested groups.</p>
        </div>
      )}

      {/* Data */}
      {isSuccess && !!groups?.length && (
        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
          <div className="flex items-center gap-2 mb-1 px-1">
            <Sparkles className="w-3 h-3 text-blue-400" />
            <p className="text-blue-300/70 text-xs font-mono uppercase tracking-widest">
              Matched for {culture ?? "you"}
            </p>
          </div>
          {(groups as AIGroup[]).map((g, i) => {
            const color = GROUP_COLORS[g.category] ?? "#ffffff";
            const isJoined = joined.includes(g.id);
            return (
              <motion.div
                key={g.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="rounded-xl border border-white/10 bg-black/40 p-4"
              >
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  {g.emoji && <span className="text-lg">{g.emoji}</span>}
                  <span className="text-xs px-2 py-0.5 rounded-full font-mono" style={{ color, background: `${color}15`, border: `1px solid ${color}30` }}>
                    {g.category}
                  </span>
                  <span className="text-emerald-400 text-xs font-mono">{g.aiMatch}% match</span>
                </div>
                <h4 className="text-white font-display mb-0.5">{g.name}</h4>
                <p className="text-white/50 text-xs font-sans mb-1 leading-relaxed">{g.description}</p>
                {g.culturalNote && (
                  <p className="text-blue-300/60 text-xs font-sans mb-2 italic">{g.culturalNote}</p>
                )}
                <div className="flex items-center gap-3 text-xs text-white/40 mb-3">
                  <span>👥 {g.members} members</span>
                  {g.events && <span>📅 {g.events} upcoming events</span>}
                </div>
                <CyberButton
                  onClick={() => setJoined((prev) => isJoined ? prev.filter((x) => x !== g.id) : [...prev, g.id])}
                  variant={isJoined ? "primary" : "ghost"}
                  className="w-full text-sm border-white/20"
                >
                  {isJoined ? <><CheckCircle className="w-3.5 h-3.5 mr-1.5 inline" /> Joined — Open Chat</> : "Join Group"}
                </CyberButton>
              </motion.div>
            );
          })}
        </div>
      )}
    </Panel>
  );
}

// ─── Feed Panel ───────────────────────────────────────────────────────────────
function FeedPanel({ onBack, userLocation }: {
  onBack: () => void;
  userLocation?: { lat?: number; lng?: number; displayName?: string } | null;
}) {
  const { data: posts, isLoading, isSuccess, isError } = useAIFeed(userLocation ?? null);
  const [liked, setLiked] = useState<string[]>([]);
  const city = userLocation?.displayName?.split(",")[0] ?? "your area";

  return (
    <Panel>
      <div className="p-4 border-b border-white/10 flex items-center gap-3">
        <button onClick={onBack} className="text-white/60 hover:text-white"><ChevronLeft className="w-5 h-5" /></button>
        <Newspaper className="w-5 h-5 text-emerald-400" />
        <h3 className="text-white font-display text-lg">Neighbourhood Feed</h3>
      </div>

      {isLoading && <LoadingState label={`Loading ${city} feed…`} />}

      {isError && (
        <div className="flex-1 flex items-center justify-center p-6">
          <p className="text-white/30 text-sm text-center font-sans">Couldn't load feed. Try again later.</p>
        </div>
      )}

      {!userLocation && !isLoading && (
        <div className="flex-1 flex items-center justify-center p-6">
          <p className="text-white/30 text-sm text-center font-sans">Set your location to see the local feed.</p>
        </div>
      )}

      {isSuccess && !!posts?.length && (
        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
          <div className="flex items-center gap-2 mb-1 px-1">
            <span className="text-emerald-400 text-xs">📡</span>
            <p className="text-emerald-300/70 text-xs font-mono uppercase tracking-widest">Live from {city}</p>
          </div>
          {(posts as AIFeedPost[]).map((post, i) => {
            const color = FEED_COLORS[post.category ?? ""] ?? "#ffffff";
            const isLiked = liked.includes(post.id);
            return (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="rounded-xl border border-white/10 bg-black/40 p-4"
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-7 h-7 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-sm">
                    {post.emoji ?? post.author[0]}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-white text-sm font-sans font-medium">{post.author}</span>
                      {post.verified && <CheckCircle className="w-3.5 h-3.5 text-blue-400" />}
                    </div>
                    <span className="text-white/30 text-xs">{post.timestamp}</span>
                  </div>
                  {post.category && (
                    <span className="ml-auto text-xs px-2 py-0.5 rounded-full font-mono" style={{ color, background: `${color}15`, border: `1px solid ${color}30` }}>
                      {post.category}
                    </span>
                  )}
                </div>
                <p className="text-white/80 text-sm font-sans leading-relaxed mb-3">{post.content}</p>
                <button
                  onClick={() => setLiked((prev) => isLiked ? prev.filter((x) => x !== post.id) : [...prev, post.id])}
                  className={`flex items-center gap-1.5 text-xs transition-colors ${isLiked ? "text-blue-400" : "text-white/30 hover:text-white/60"}`}
                >
                  <ThumbsUp className="w-3.5 h-3.5" /> {post.likes + (isLiked ? 1 : 0)} likes
                </button>
              </motion.div>
            );
          })}
        </div>
      )}
    </Panel>
  );
}

// ─── Events Panel ─────────────────────────────────────────────────────────────
function EventsPanel({ onBack, userProfile, userLocation }: {
  onBack: () => void;
  userProfile?: UserChatbotProfile | null;
  userLocation?: { lat?: number; lng?: number; displayName?: string } | null;
}) {
  const { data: events, isLoading, isSuccess, isError } = useLocalEvents(
    userProfile ?? null,
    userLocation ?? null,
  );
  const [attending, setAttending] = useState<string[]>([]);
  const [filter, setFilter] = useState("All");

  const culture = userProfile?.culturalBackground;
  const city = userLocation?.displayName?.split(",")[0] ?? "your area";

  const allEvents = (events as LocalEvent[] | undefined) ?? [];
  const allCats = ["All", ...Array.from(new Set(allEvents.map((e) => e.category)))];
  const filtered = filter === "All" ? allEvents : allEvents.filter((e) => e.category === filter);

  return (
    <Panel>
      <div className="p-4 border-b border-white/10 flex items-center gap-3">
        <button onClick={onBack} className="text-white/60 hover:text-white"><ChevronLeft className="w-5 h-5" /></button>
        <Calendar className="w-5 h-5 text-purple-400" />
        <h3 className="text-white font-display text-lg">Local Events</h3>
      </div>

      {/* Category filter — only visible when data is ready */}
      {isSuccess && !!allEvents.length && (
        <div className="px-4 py-3 border-b border-white/5 flex gap-2 overflow-x-auto">
          {allCats.map((c) => (
            <button
              key={c}
              onClick={() => setFilter(c)}
              className={`flex-shrink-0 text-xs px-3 py-1 rounded-full border font-mono transition-all ${
                filter === c ? "border-white/60 text-white bg-white/10" : "border-white/10 text-white/40 hover:border-white/30"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      {isLoading && <LoadingState label={`Finding events near ${city}…`} />}

      {isError && (
        <div className="flex-1 flex items-center justify-center p-6">
          <p className="text-white/30 text-sm text-center font-sans">Couldn't load events. Try again later.</p>
        </div>
      )}

      {!userProfile && !isLoading && (
        <div className="flex-1 flex items-center justify-center p-6">
          <p className="text-white/30 text-sm text-center font-sans">Complete your profile to discover local events.</p>
        </div>
      )}

      {isSuccess && !!allEvents.length && (
        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
          <div className="flex items-center gap-2 mb-1 px-1">
            <Sparkles className="w-3 h-3 text-purple-400" />
            <p className="text-purple-300/70 text-xs font-mono uppercase tracking-widest">
              Events near {city}{culture ? ` · curated for ${culture}` : ""}
            </p>
          </div>
          {filtered.map((ev, i) => {
            const color = EVENT_COLORS[ev.category] ?? "#ffffff";
            const isAtt = attending.includes(ev.id);
            const calUrl = makeCalendarUrl(ev);
            return (
              <motion.div
                key={ev.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="rounded-xl border border-white/10 bg-black/40 p-4"
              >
                <div className="flex items-start gap-3">
                  <div className="text-center flex-shrink-0 bg-white/5 rounded-lg px-3 py-2 border border-white/10 min-w-[52px]">
                    {ev.emoji ? (
                      <p className="text-2xl leading-none py-1">{ev.emoji}</p>
                    ) : (
                      <>
                        <p className="text-white text-xs font-mono">{ev.date.split(" ")[0]}</p>
                        <p className="text-white font-display text-lg leading-none">{ev.date.split(" ").slice(-1)[0]}</p>
                      </>
                    )}
                    <p className="text-white/40 text-xs font-mono mt-1">{ev.time}</p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="text-xs px-2 py-0.5 rounded-full font-mono" style={{ color, background: `${color}15`, border: `1px solid ${color}30` }}>
                        {ev.category}
                      </span>
                      {ev.price && <span className="text-emerald-400 text-xs font-mono">{ev.price}</span>}
                    </div>
                    <h4 className="text-white font-display text-sm mb-0.5">{ev.name}</h4>
                    <p className="text-white/50 text-xs font-sans leading-relaxed">{ev.description}</p>
                    {ev.culturalNote && (
                      <p className="text-purple-300/60 text-xs font-sans mt-1 italic">{ev.culturalNote}</p>
                    )}
                    <div className="flex items-center gap-3 text-white/30 text-xs mt-1">
                      <span>📍 {ev.location}</span>
                      <span>👥 {ev.attendees} going</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 mt-3">
                  <CyberButton
                    onClick={() => {
                      setAttending((prev) => isAtt ? prev.filter((x) => x !== ev.id) : [...prev, ev.id]);
                      if (!isAtt) window.open(calUrl, "_blank", "noopener");
                    }}
                    variant={isAtt ? "primary" : "ghost"}
                    className="flex-1 text-sm border-white/20"
                  >
                    {isAtt ? "✓ Attending — Added to Calendar" : "Attend Event"}
                  </CyberButton>
                  {ev.url && (
                    <a
                      href={ev.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center w-10 h-10 rounded-xl border border-white/10 bg-white/5 text-white/40 hover:text-white/80 hover:border-white/30 transition-all flex-shrink-0"
                      title="View event page"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </Panel>
  );
}

// ─── Main Belong component ────────────────────────────────────────────────────
export function Belong({ onBack, userProfile, userLocation }: Props) {
  const [sub, setSub] = useState<SubView>("menu");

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
                <Heart className="w-6 h-6 text-blue-400" />
                <div>
                  <h2 className="text-2xl font-display text-white neon-text">Belong</h2>
                  <p className="text-white/40 text-xs uppercase tracking-widest">Your community</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: "groups" as SubView, label: "Groups", desc: "AI-matched for you", icon: Users, color: "#3b82f6" },
                  { id: "feed" as SubView, label: "Neighbourhood Feed", desc: "Live local posts", icon: Newspaper, color: "#22c55e" },
                  { id: "events" as SubView, label: "Local Events", desc: "Real events near you", icon: Calendar, color: "#a855f7" },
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
        {sub === "groups" && (
          <GroupsPanel key="groups" onBack={() => setSub("menu")} userProfile={userProfile} userLocation={userLocation} />
        )}
        {sub === "feed" && (
          <FeedPanel key="feed" onBack={() => setSub("menu")} userLocation={userLocation} />
        )}
        {sub === "events" && (
          <EventsPanel key="events" onBack={() => setSub("menu")} userProfile={userProfile} userLocation={userLocation} />
        )}
      </AnimatePresence>
    </>
  );
}
