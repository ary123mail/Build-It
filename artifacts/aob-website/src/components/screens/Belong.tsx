import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart, Users, Newspaper, Calendar, ChevronLeft,
  ThumbsUp, CheckCircle, ExternalLink, Sparkles,
} from "lucide-react";
import { CyberButton } from "@/components/ui/CyberButton";
import {
  useGroups, useFeed, useEvents,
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

// ─── Google Calendar helper ───────────────────────────────────────────────────
function makeCalendarUrl(ev: LocalEvent | { name: string; description?: string; date: string; time: string; location: string }): string {
  try {
    const monthMap: Record<string, number> = {
      Jan:0,Feb:1,Mar:2,Apr:3,May:4,Jun:5,
      Jul:6,Aug:7,Sep:8,Oct:9,Nov:10,Dec:11,
    };
    // date format: "Sat Apr 5"
    const parts = ev.date.replace(/,/g, "").split(" ");
    const monthStr = parts.find((p) => monthMap[p] !== undefined) ?? "";
    const dayStr = parts.find((p) => /^\d+$/.test(p)) ?? "1";
    const now = new Date();
    const year = now.getFullYear();
    const month = monthMap[monthStr] ?? now.getMonth();
    const day = parseInt(dayStr, 10);
    const eventDate = new Date(year, month, day);
    if (eventDate < now) eventDate.setFullYear(year + 1);

    // parse time "2:00 PM"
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
    const endH = h + 2;
    const end = fmt(endDate, endH >= 24 ? 23 : endH, m);

    const desc = ('description' in ev ? ev.description : '') || '';
    const calUrl = new URL("https://calendar.google.com/calendar/render");
    calUrl.searchParams.set("action", "TEMPLATE");
    calUrl.searchParams.set("text", ev.name);
    calUrl.searchParams.set("dates", `${start}/${end}`);
    calUrl.searchParams.set("details", desc);
    calUrl.searchParams.set("location", ev.location);
    return calUrl.toString();
  } catch {
    return "https://calendar.google.com";
  }
}

// ─── MOCK DATA (shown immediately while AI loads) ─────────────────────────────
const MOCK_GROUPS_DISPLAY = [
  { id: "g1", name: "Dog Owners Collective", description: "Pet walks, meetups, tips.", members: 142, category: "Pets", aiMatch: 96, events: 3, emoji: "🐕" },
  { id: "g2", name: "Urban Gardeners", description: "Share seeds, swap produce, plan community gardens.", members: 89, category: "Nature", aiMatch: 88, events: 2, emoji: "🌱" },
  { id: "g3", name: "New Arrivals Support", description: "Helping newcomers settle in and connect.", members: 214, category: "Community", aiMatch: 91, events: 1, emoji: "🤝" },
  { id: "g4", name: "Remote Workers Hub", description: "Coworking spots and local café meetups.", members: 67, category: "Work", aiMatch: 84, events: 2, emoji: "💻" },
];

const MOCK_EVENTS_DISPLAY = [
  { id: "ev1", name: "Riverside Yoga – Community Session", description: "Free yoga in the park.", date: "Sat Mar 30", time: "7:00 AM", location: "Riverside Park", category: "Wellness", attendees: 34, price: "Free", emoji: "🧘" },
  { id: "ev2", name: "Spring Block Party", description: "Live music and food.", date: "Sat Apr 5", time: "2:00 PM", location: "Oak Street", category: "Social", attendees: 120, price: "Free", emoji: "🎉" },
  { id: "ev3", name: "Neighbourhood Clean-Up", description: "Gloves and bags provided.", date: "Sun Apr 6", time: "9:00 AM", location: "Central Park Entry", category: "Civic", attendees: 57, price: "Free", emoji: "♻️" },
  { id: "ev4", name: "Art Mural Unveiling", description: "Community art mural celebration.", date: "Fri Apr 11", time: "6:00 PM", location: "Community Centre", category: "Arts", attendees: 88, price: "Free", emoji: "🎨" },
];

const MOCK_FEED_DISPLAY = [
  { id: "f1", author: "Sarah Chen", content: "Anyone know a good plumber around here? The usual guy retired 🙏", timestamp: "12m ago", likes: 8, verified: true, category: "Help", emoji: "🔧" },
  { id: "f2", author: "Marcus W.", content: "Lost tabby cat near Riverside Park — orange with white paws. Please DM if seen!", timestamp: "1h ago", likes: 23, verified: true, category: "Lost & Found", emoji: "🐱" },
  { id: "f3", author: "Priya P.", content: "Street lights on Elm Ave are out again. Reported to city hall — stay safe tonight!", timestamp: "3h ago", likes: 41, verified: false, category: "Safety", emoji: "⚠️" },
  { id: "f4", author: "Jordan L.", content: "Farmers market is INCREDIBLE this weekend — the honey bread lady is back 🍞", timestamp: "5h ago", likes: 19, verified: true, category: "Local Tips", emoji: "🛒" },
];

// ─── Category colours ─────────────────────────────────────────────────────────
const GROUP_COLORS: Record<string, string> = {
  Pets: "#f97316", Nature: "#22c55e", Community: "#3b82f6", Work: "#a855f7",
  Culture: "#ec4899", Sports: "#06b6d4", Food: "#f59e0b", Arts: "#8b5cf6",
  Family: "#14b8a6", Health: "#10b981",
};
const EVENT_COLORS: Record<string, string> = {
  Wellness: "#22c55e", Social: "#3b82f6", Civic: "#f59e0b", Arts: "#a855f7",
  Music: "#ec4899", "Dance & Arts": "#8b5cf6", "Food & Cooking": "#f97316",
  "Fitness & Wellness": "#22c55e", Learning: "#06b6d4", Cultural: "#ec4899",
};
const FEED_COLORS: Record<string, string> = {
  Help: "#f59e0b", "Lost & Found": "#f97316", Safety: "#ef4444",
  "Local Tips": "#22c55e", Community: "#3b82f6", Events: "#a855f7", Market: "#06b6d4",
};

// ─── Groups Panel ─────────────────────────────────────────────────────────────
function GroupsPanel({ onBack, userProfile, userLocation }: {
  onBack: () => void;
  userProfile?: UserChatbotProfile | null;
  userLocation?: { lat?: number; lng?: number; displayName?: string } | null;
}) {
  const { data: mockGroups } = useGroups();
  const { data: aiGroups, isLoading, isSuccess } = useAIGroups(userProfile ?? null, userLocation ?? null);
  const [joined, setJoined] = useState<string[]>([]);

  const isPersonalising = !!userProfile && isLoading;
  const isAIReady = isSuccess && !!aiGroups?.length;
  const groups: AIGroup[] = isAIReady
    ? aiGroups
    : (mockGroups ?? MOCK_GROUPS_DISPLAY) as AIGroup[];

  return (
    <Panel>
      <div className="p-4 border-b border-white/10 flex items-center gap-3">
        <button onClick={onBack} className="text-white/60 hover:text-white"><ChevronLeft className="w-5 h-5" /></button>
        <Users className="w-5 h-5 text-blue-400" />
        <h3 className="text-white font-display text-lg">Groups</h3>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
        {isPersonalising && (
          <div className="flex items-center gap-2 mb-1 px-1">
            <div className="w-3 h-3 rounded-full border border-blue-400/60 border-t-blue-400 animate-spin flex-shrink-0" />
            <p className="text-blue-300/60 text-xs font-mono uppercase tracking-widest">
              AI personalising for {userProfile?.culturalBackground ?? "you"}…
            </p>
          </div>
        )}
        {isAIReady && (
          <div className="flex items-center gap-2 mb-1 px-1">
            <Sparkles className="w-3 h-3 text-blue-400" />
            <p className="text-blue-300/70 text-xs font-mono uppercase tracking-widest">
              Personalised for {userProfile?.culturalBackground ?? "you"}
            </p>
          </div>
        )}
        {!userProfile && (
          <p className="text-white/40 text-xs uppercase tracking-widest font-sans mb-2">AI suggested for you</p>
        )}
        {groups.map((g, i) => {
          const color = GROUP_COLORS[g.category] ?? "#ffffff";
          const isJoined = joined.includes(g.id);
          return (
            <motion.div key={g.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
              className="rounded-xl border border-white/10 bg-black/40 p-4"
            >
              <div className="flex items-start justify-between gap-3 mb-2">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    {g.emoji && <span className="text-lg">{g.emoji}</span>}
                    <span className="text-xs px-2 py-0.5 rounded-full font-mono" style={{ color, background: `${color}15`, border: `1px solid ${color}30` }}>{g.category}</span>
                    <span className="text-emerald-400 text-xs font-mono">{g.aiMatch}% match</span>
                  </div>
                  <h4 className="text-white font-display">{g.name}</h4>
                  <p className="text-white/50 text-xs font-sans mt-0.5">{g.description}</p>
                  {g.culturalNote && (
                    <p className="text-blue-300/60 text-xs font-sans mt-1 italic">{g.culturalNote}</p>
                  )}
                </div>
              </div>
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
    </Panel>
  );
}

// ─── Feed Panel ───────────────────────────────────────────────────────────────
function FeedPanel({ onBack, userLocation }: {
  onBack: () => void;
  userLocation?: { lat?: number; lng?: number; displayName?: string } | null;
}) {
  const { data: mockPosts } = useFeed();
  const { data: aiPosts, isLoading, isSuccess } = useAIFeed(userLocation ?? null);
  const [liked, setLiked] = useState<string[]>([]);

  const isGenerating = isLoading;
  const isAIReady = isSuccess && !!aiPosts?.length;
  const posts: AIFeedPost[] = isAIReady
    ? aiPosts
    : (mockPosts ?? MOCK_FEED_DISPLAY) as AIFeedPost[];

  const city = userLocation?.displayName?.split(",")[0] ?? "your area";

  return (
    <Panel>
      <div className="p-4 border-b border-white/10 flex items-center gap-3">
        <button onClick={onBack} className="text-white/60 hover:text-white"><ChevronLeft className="w-5 h-5" /></button>
        <Newspaper className="w-5 h-5 text-emerald-400" />
        <h3 className="text-white font-display text-lg">Neighbourhood Feed</h3>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
        {isGenerating && (
          <div className="flex items-center gap-2 mb-1 px-1">
            <div className="w-3 h-3 rounded-full border border-emerald-400/60 border-t-emerald-400 animate-spin flex-shrink-0" />
            <p className="text-emerald-300/60 text-xs font-mono uppercase tracking-widest">
              Loading {city} feed…
            </p>
          </div>
        )}
        {isAIReady && (
          <div className="flex items-center gap-2 mb-1 px-1">
            <span className="text-emerald-400 text-xs">📡</span>
            <p className="text-emerald-300/70 text-xs font-mono uppercase tracking-widest">
              Live from {city}
            </p>
          </div>
        )}
        {!userLocation && (
          <p className="text-white/40 text-xs uppercase tracking-widest font-sans mb-2">ZIP-based public feed</p>
        )}
        {posts.map((post, i) => {
          const color = FEED_COLORS[post.category ?? ""] ?? "#ffffff";
          const isLiked = liked.includes(post.id);
          return (
            <motion.div key={post.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
              className="rounded-xl border border-white/10 bg-black/40 p-4"
            >
              <div className="flex items-center gap-2 mb-2">
                <div className="w-7 h-7 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-xs text-white font-display">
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
    </Panel>
  );
}

// ─── Events Panel ─────────────────────────────────────────────────────────────
function EventsPanel({ onBack, userProfile, userLocation }: {
  onBack: () => void;
  userProfile?: UserChatbotProfile | null;
  userLocation?: { lat?: number; lng?: number; displayName?: string } | null;
}) {
  const { data: mockEvents } = useEvents();
  const { data: aiEvents, isLoading, isSuccess } = useLocalEvents(userProfile ?? null, userLocation ?? null);
  const [attending, setAttending] = useState<string[]>([]);
  const [filter, setFilter] = useState("All");

  const isPersonalising = !!userProfile && isLoading;
  const isAIReady = isSuccess && !!aiEvents?.length;
  const rawEvents: LocalEvent[] = isAIReady
    ? aiEvents
    : (mockEvents ?? MOCK_EVENTS_DISPLAY) as LocalEvent[];

  // Collect unique categories for filter tabs
  const allCats = ["All", ...Array.from(new Set(rawEvents.map((e) => e.category)))];
  const filtered = filter === "All" ? rawEvents : rawEvents.filter((e) => e.category === filter);

  return (
    <Panel>
      <div className="p-4 border-b border-white/10 flex items-center gap-3">
        <button onClick={onBack} className="text-white/60 hover:text-white"><ChevronLeft className="w-5 h-5" /></button>
        <Calendar className="w-5 h-5 text-purple-400" />
        <h3 className="text-white font-display text-lg">Local Events</h3>
      </div>

      {/* personalising badge */}
      {(isPersonalising || isAIReady) && (
        <div className="px-4 pt-2 pb-1 flex items-center gap-2">
          {isPersonalising ? (
            <>
              <div className="w-3 h-3 rounded-full border border-purple-400/60 border-t-purple-400 animate-spin flex-shrink-0" />
              <p className="text-purple-300/60 text-xs font-mono uppercase tracking-widest">
                Finding local events for {userProfile?.culturalBackground ?? "you"}…
              </p>
            </>
          ) : (
            <>
              <Sparkles className="w-3 h-3 text-purple-400" />
              <p className="text-purple-300/70 text-xs font-mono uppercase tracking-widest">
                Real events near {userLocation?.displayName?.split(",")[0] ?? "you"}
              </p>
            </>
          )}
        </div>
      )}

      {/* category filters — dynamic from AI results */}
      <div className="px-4 py-3 border-b border-white/5 flex gap-2 overflow-x-auto">
        {allCats.map((c) => (
          <button key={c} onClick={() => setFilter(c)}
            className={`flex-shrink-0 text-xs px-3 py-1 rounded-full border font-mono transition-all ${filter === c ? "border-white/60 text-white bg-white/10" : "border-white/10 text-white/40 hover:border-white/30"}`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
        {filtered.map((ev, i) => {
          const color = EVENT_COLORS[ev.category] ?? "#ffffff";
          const isAtt = attending.includes(ev.id);
          const calUrl = makeCalendarUrl(ev);

          return (
            <motion.div key={ev.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
              className="rounded-xl border border-white/10 bg-black/40 p-4"
            >
              <div className="flex items-start gap-3">
                {/* Date block */}
                <div className="text-center flex-shrink-0 bg-white/5 rounded-lg px-3 py-2 border border-white/10">
                  {ev.emoji ? (
                    <p className="text-2xl leading-none mb-1">{ev.emoji}</p>
                  ) : (
                    <>
                      <p className="text-white text-xs font-mono">{ev.date.split(" ")[0]}</p>
                      <p className="text-white font-display text-lg leading-none">{ev.date.split(" ").slice(-1)[0]}</p>
                    </>
                  )}
                  <p className="text-white/40 text-xs font-mono">{ev.time}</p>
                </div>
                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="text-xs px-2 py-0.5 rounded-full font-mono" style={{ color, background: `${color}15`, border: `1px solid ${color}30` }}>{ev.category}</span>
                    {ev.price && <span className="text-emerald-400 text-xs font-mono">{ev.price}</span>}
                    {ev.fromActivity && <span className="text-yellow-400 text-xs">✨ From Activity Suggestor</span>}
                  </div>
                  <h4 className="text-white font-display text-sm">{ev.name}</h4>
                  <p className="text-white/50 text-xs font-sans mt-0.5">{ev.description}</p>
                  {ev.culturalNote && (
                    <p className="text-purple-300/60 text-xs font-sans mt-1 italic">{ev.culturalNote}</p>
                  )}
                  <div className="flex items-center gap-3 text-white/30 text-xs mt-1">
                    <span>📍 {ev.location}</span>
                    <span>👥 {ev.attendees} attending</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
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
                    title="View event"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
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
                  { id: "groups" as SubView, label: "Groups", desc: "AI suggested groups & chat", icon: Users, color: "#3b82f6" },
                  { id: "feed" as SubView, label: "Neighbourhood Feed", desc: "Live local public feed", icon: Newspaper, color: "#22c55e" },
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
