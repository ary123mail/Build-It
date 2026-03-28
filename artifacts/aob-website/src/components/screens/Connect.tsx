import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Users, MessageCircle, Sparkles, ChevronLeft, Send, Globe, Calendar, UserPlus, Activity, Percent } from "lucide-react";
import { CyberButton } from "@/components/ui/CyberButton";
import { useNeighbors, useActivities, useMessages, useSendMessage } from "@/hooks/use-cyber-data";

type SubView = "menu" | "matches" | "messages" | "chat" | "activities";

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

function MatchesPanel({ onBack, onChat }: { onBack: () => void; onChat: (id: string) => void }) {
  const { data: neighbors, isLoading } = useNeighbors();
  return (
    <Panel>
      <div className="p-4 border-b border-white/10 flex items-center gap-3">
        <button onClick={onBack} className="text-white/60 hover:text-white"><ChevronLeft className="w-5 h-5" /></button>
        <UserPlus className="w-5 h-5 text-emerald-400" />
        <h3 className="text-white font-display text-lg">AI Matches</h3>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {isLoading && <div className="flex items-center justify-center h-32"><div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin" /></div>}
        {neighbors?.map((n, i) => (
          <motion.div key={n.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
            className="rounded-xl p-4 border border-white/10 bg-black/40"
          >
            <div className="flex items-start gap-3 mb-3">
              <div className="w-12 h-12 rounded-full bg-white/10 border border-white/20 flex items-center justify-center overflow-hidden flex-shrink-0">
                {n.avatar ? <img src={n.avatar} alt={n.name} className="w-full h-full object-cover" /> : <span className="text-white font-display text-lg">{n.name[0]}</span>}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-white font-sans font-semibold">{n.name}</p>
                  <span className="text-white/50 text-xs">{n.age}</span>
                  <span className="flex items-center gap-1 text-xs bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-2 py-0.5 rounded-full">
                    <Percent className="w-3 h-3" />{n.match}% match
                  </span>
                </div>
                <p className="text-white/50 text-xs mt-1 leading-relaxed">{n.desc}</p>
              </div>
            </div>
            <CyberButton onClick={() => onChat(n.id)} variant="ghost" className="w-full text-sm border-white/20 hover:border-white/40">
              <MessageCircle className="w-4 h-4 mr-2 inline" /> Connect
            </CyberButton>
          </motion.div>
        ))}
      </div>
    </Panel>
  );
}

function MessagesPanel({ onBack, onChat }: { onBack: () => void; onChat: (id: string) => void }) {
  const { data: neighbors } = useNeighbors();
  return (
    <Panel>
      <div className="p-4 border-b border-white/10 flex items-center gap-3">
        <button onClick={onBack} className="text-white/60 hover:text-white"><ChevronLeft className="w-5 h-5" /></button>
        <MessageCircle className="w-5 h-5 text-blue-400" />
        <h3 className="text-white font-display text-lg">Messages</h3>
      </div>
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {neighbors?.map((n) => (
          <button key={n.id} onClick={() => onChat(n.id)}
            className="w-full flex items-center gap-3 p-4 border-b border-white/5 hover:bg-white/5 transition-colors text-left"
          >
            <div className="w-10 h-10 rounded-full bg-white/10 border border-white/20 flex items-center justify-center overflow-hidden flex-shrink-0">
              {n.avatar ? <img src={n.avatar} alt={n.name} className="w-full h-full object-cover" /> : <span className="text-white font-display">{n.name[0]}</span>}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-sans font-medium">{n.name}</p>
              <p className="text-white/40 text-xs truncate">Tap to open conversation</p>
            </div>
            <MessageCircle className="w-4 h-4 text-white/20" />
          </button>
        ))}
      </div>
    </Panel>
  );
}

function ChatPanel({ neighborId, onBack }: { neighborId: string; onBack: () => void }) {
  const { data: neighbors } = useNeighbors();
  const { data: messages } = useMessages(neighborId);
  const [text, setText] = useState("");
  const [showTranslation, setShowTranslation] = useState<string | null>(null);
  const send = useSendMessage();
  const neighbor = neighbors?.find((n) => n.id === neighborId);

  const handleSend = () => {
    if (!text.trim()) return;
    send.mutate({ neighborId, message: text });
    setText("");
  };

  return (
    <Panel>
      <div className="p-4 border-b border-white/10 flex items-center gap-3">
        <button onClick={onBack} className="text-white/60 hover:text-white"><ChevronLeft className="w-5 h-5" /></button>
        <div className="w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center overflow-hidden">
          {neighbor?.avatar ? <img src={neighbor.avatar} alt={neighbor.name} className="w-full h-full object-cover" /> : <span className="text-white text-sm font-display">{neighbor?.name[0]}</span>}
        </div>
        <div>
          <p className="text-white text-sm font-sans font-medium">{neighbor?.name}</p>
          <p className="text-white/40 text-xs">Real-time · Auto-translated</p>
        </div>
        <Globe className="w-4 h-4 text-blue-400 ml-auto" />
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
                  <Globe className="w-3 h-3" /> {showTranslation === m.id ? "Hide translation" : "See translation"}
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

function ActivitiesPanel({ onBack }: { onBack: () => void }) {
  const { data: activities } = useActivities();
  const [suggested, setSuggested] = useState<string | null>(null);
  const categoryColor: Record<string, string> = { Wellness: "#22c55e", Arts: "#a855f7", Food: "#f97316", Fitness: "#ef4444", Education: "#3b82f6" };

  return (
    <Panel>
      <div className="p-4 border-b border-white/10 flex items-center gap-3">
        <button onClick={onBack} className="text-white/60 hover:text-white"><ChevronLeft className="w-5 h-5" /></button>
        <Sparkles className="w-5 h-5 text-yellow-400" />
        <h3 className="text-white font-display text-lg">Activity Suggestor</h3>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
        <p className="text-white/40 text-xs uppercase tracking-widest font-sans mb-2">AI-picked for you</p>
        {activities?.map((a, i) => {
          const color = categoryColor[a.category ?? ""] ?? "#ffffff";
          return (
            <motion.div key={a.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
              className="rounded-xl border border-white/10 bg-black/40 p-4"
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <span className="text-xs px-2 py-0.5 rounded-full font-mono" style={{ color, background: `${color}15`, border: `1px solid ${color}30` }}>{a.category}</span>
                  <h4 className="text-white font-display text-base mt-1">{a.name}</h4>
                  <p className="text-white/50 text-xs font-sans mt-0.5">{a.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-xs text-white/40 mb-3">
                <span>📅 {a.time}</span>
                <span>⭐ {a.rating}</span>
              </div>
              <div className="flex gap-2">
                <CyberButton variant="ghost" onClick={() => setSuggested(a.id)} className="flex-1 text-xs border-white/20 hover:border-white/40">
                  <MessageCircle className="w-3.5 h-3.5 mr-1.5 inline" /> Want to go together?
                </CyberButton>
                <CyberButton variant="ghost" className="flex-1 text-xs border-white/20 hover:border-white/40">
                  <Calendar className="w-3.5 h-3.5 mr-1.5 inline" /> Make Event
                </CyberButton>
              </div>
              {suggested === a.id && (
                <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
                  className="text-green-400 text-xs mt-2 pt-2 border-t border-white/10"
                >
                  ✓ Intro message pre-filled and ready to send!
                </motion.p>
              )}
            </motion.div>
          );
        })}
      </div>
    </Panel>
  );
}

export function Connect({ onBack }: Props) {
  const [sub, setSub] = useState<SubView>("menu");
  const [chatId, setChatId] = useState<string>("");

  const openChat = (id: string) => { setChatId(id); setSub("chat"); };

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
        {sub === "matches" && <MatchesPanel key="matches" onBack={() => setSub("menu")} onChat={openChat} />}
        {sub === "messages" && <MessagesPanel key="messages" onBack={() => setSub("menu")} onChat={openChat} />}
        {sub === "chat" && <ChatPanel key={`chat-${chatId}`} neighborId={chatId} onBack={() => setSub("messages")} />}
        {sub === "activities" && <ActivitiesPanel key="activities" onBack={() => setSub("menu")} />}
      </AnimatePresence>
    </>
  );
}
