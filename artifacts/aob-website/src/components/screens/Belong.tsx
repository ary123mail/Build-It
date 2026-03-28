import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Users, Newspaper, Calendar, ChevronLeft, ThumbsUp, CheckCircle, ArrowRight } from "lucide-react";
import { CyberButton } from "@/components/ui/CyberButton";
import { useGroups, useFeed, useEvents } from "@/hooks/use-cyber-data";

type SubView = "menu" | "groups" | "feed" | "events";

interface Props {
  onBack: () => void;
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

function GroupsPanel({ onBack }: { onBack: () => void }) {
  const { data: groups } = useGroups();
  const [joined, setJoined] = useState<string[]>([]);
  const catColor: Record<string, string> = { Pets: "#f97316", Nature: "#22c55e", Community: "#3b82f6", Work: "#a855f7" };

  return (
    <Panel>
      <div className="p-4 border-b border-white/10 flex items-center gap-3">
        <button onClick={onBack} className="text-white/60 hover:text-white"><ChevronLeft className="w-5 h-5" /></button>
        <Users className="w-5 h-5 text-blue-400" />
        <h3 className="text-white font-display text-lg">Groups</h3>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
        <p className="text-white/40 text-xs uppercase tracking-widest font-sans mb-2">AI suggested for you</p>
        {groups?.map((g, i) => {
          const color = catColor[g.category] ?? "#ffffff";
          const isJoined = joined.includes(g.id);
          return (
            <motion.div key={g.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
              className="rounded-xl border border-white/10 bg-black/40 p-4"
            >
              <div className="flex items-start justify-between gap-3 mb-2">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs px-2 py-0.5 rounded-full font-mono" style={{ color, background: `${color}15`, border: `1px solid ${color}30` }}>{g.category}</span>
                    <span className="text-emerald-400 text-xs font-mono">{g.aiMatch}% match</span>
                  </div>
                  <h4 className="text-white font-display">{g.name}</h4>
                  <p className="text-white/50 text-xs font-sans mt-0.5">{g.description}</p>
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

function FeedPanel({ onBack }: { onBack: () => void }) {
  const { data: posts } = useFeed();
  const [liked, setLiked] = useState<string[]>([]);
  const catColor: Record<string, string> = { Help: "#f59e0b", "Lost & Found": "#f97316", Safety: "#ef4444", "Local Tips": "#22c55e" };

  return (
    <Panel>
      <div className="p-4 border-b border-white/10 flex items-center gap-3">
        <button onClick={onBack} className="text-white/60 hover:text-white"><ChevronLeft className="w-5 h-5" /></button>
        <Newspaper className="w-5 h-5 text-emerald-400" />
        <h3 className="text-white font-display text-lg">Neighbourhood Feed</h3>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
        <p className="text-white/40 text-xs uppercase tracking-widest font-sans mb-2">ZIP-based public feed</p>
        {posts?.map((post, i) => {
          const color = catColor[post.category ?? ""] ?? "#ffffff";
          const isLiked = liked.includes(post.id);
          return (
            <motion.div key={post.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
              className="rounded-xl border border-white/10 bg-black/40 p-4"
            >
              <div className="flex items-center gap-2 mb-2">
                <div className="w-7 h-7 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-xs text-white font-display">{post.author[0]}</div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-white text-sm font-sans font-medium">{post.author}</span>
                    {post.verified && <CheckCircle className="w-3.5 h-3.5 text-blue-400" />}
                  </div>
                  <span className="text-white/30 text-xs">{post.timestamp}</span>
                </div>
                {post.category && (
                  <span className="ml-auto text-xs px-2 py-0.5 rounded-full font-mono" style={{ color, background: `${color}15`, border: `1px solid ${color}30` }}>{post.category}</span>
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

function EventsPanel({ onBack }: { onBack: () => void }) {
  const { data: events } = useEvents();
  const [attending, setAttending] = useState<string[]>([]);
  const [filter, setFilter] = useState("All");
  const categories = ["All", "Wellness", "Social", "Civic", "Arts"];
  const catColor: Record<string, string> = { Wellness: "#22c55e", Social: "#3b82f6", Civic: "#f59e0b", Arts: "#a855f7" };

  const filtered = filter === "All" ? events : events?.filter((e) => e.category === filter);

  return (
    <Panel>
      <div className="p-4 border-b border-white/10 flex items-center gap-3">
        <button onClick={onBack} className="text-white/60 hover:text-white"><ChevronLeft className="w-5 h-5" /></button>
        <Calendar className="w-5 h-5 text-purple-400" />
        <h3 className="text-white font-display text-lg">Events</h3>
      </div>
      <div className="px-4 py-3 border-b border-white/5 flex gap-2 overflow-x-auto">
        {categories.map((c) => (
          <button key={c} onClick={() => setFilter(c)}
            className={`flex-shrink-0 text-xs px-3 py-1 rounded-full border font-mono transition-all ${filter === c ? "border-white/60 text-white bg-white/10" : "border-white/10 text-white/40 hover:border-white/30"}`}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
        {filtered?.map((ev, i) => {
          const color = catColor[ev.category] ?? "#ffffff";
          const isAttending = attending.includes(ev.id);
          return (
            <motion.div key={ev.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
              className="rounded-xl border border-white/10 bg-black/40 p-4"
            >
              <div className="flex items-start gap-3">
                <div className="text-center flex-shrink-0 bg-white/5 rounded-lg px-3 py-2 border border-white/10">
                  <p className="text-white text-xs font-mono">{ev.date.split(" ")[0]}</p>
                  <p className="text-white font-display text-lg leading-none">{ev.date.split(" ")[1]}</p>
                  <p className="text-white/40 text-xs font-mono">{ev.time}</p>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs px-2 py-0.5 rounded-full font-mono" style={{ color, background: `${color}15`, border: `1px solid ${color}30` }}>{ev.category}</span>
                    {ev.fromActivity && <span className="text-yellow-400 text-xs">✨ From Activity Suggestor</span>}
                  </div>
                  <h4 className="text-white font-display text-sm">{ev.name}</h4>
                  <p className="text-white/50 text-xs font-sans mt-0.5">{ev.description}</p>
                  <p className="text-white/30 text-xs mt-1">📍 {ev.location} · 👥 {ev.attendees} attending</p>
                </div>
              </div>
              <CyberButton
                onClick={() => setAttending((prev) => isAttending ? prev.filter((x) => x !== ev.id) : [...prev, ev.id])}
                variant={isAttending ? "primary" : "ghost"}
                className="w-full mt-3 text-sm border-white/20"
              >
                {isAttending ? "✓ Attending — Added to Group Chat" : "Attend Event"}
              </CyberButton>
            </motion.div>
          );
        })}
      </div>
    </Panel>
  );
}

export function Belong({ onBack }: Props) {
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
                  { id: "feed" as SubView, label: "Neighbourhood Feed", desc: "ZIP-based public feed", icon: Newspaper, color: "#22c55e" },
                  { id: "events" as SubView, label: "Events", desc: "Local events & sign-ups", icon: Calendar, color: "#a855f7" },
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
        {sub === "groups" && <GroupsPanel key="groups" onBack={() => setSub("menu")} />}
        {sub === "feed" && <FeedPanel key="feed" onBack={() => setSub("menu")} />}
        {sub === "events" && <EventsPanel key="events" onBack={() => setSub("menu")} />}
      </AnimatePresence>
    </>
  );
}
