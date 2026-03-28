import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, AlertOctagon, ShieldCheck, FileText, ChevronLeft, ThumbsUp, CheckCircle, Bell } from "lucide-react";
import { CyberButton } from "@/components/ui/CyberButton";
import { useCommunityReports } from "@/hooks/use-cyber-data";

type SubView = "menu" | "emergency" | "badge" | "reports";

interface Props {
  onBack: () => void;
}

function Panel({ children }: { children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
      className="absolute inset-y-0 right-0 w-full md:w-[480px] z-10 flex flex-col"
    >
      <div className="glass-panel-danger m-4 mt-16 rounded-2xl flex-1 overflow-hidden flex flex-col">{children}</div>
    </motion.div>
  );
}

function EmergencyPanel({ onBack }: { onBack: () => void }) {
  const [sent, setSent] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const handleAlert = () => {
    setCountdown(3);
    const t = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) { clearInterval(t); setSent(true); return 0; }
        return c - 1;
      });
    }, 1000);
  };

  return (
    <Panel>
      <div className="p-4 border-b border-white/10 flex items-center gap-3">
        <button onClick={onBack} className="text-white/60 hover:text-white"><ChevronLeft className="w-5 h-5" /></button>
        <AlertOctagon className="w-5 h-5 text-red-400" />
        <h3 className="text-white font-display text-lg">Emergency Alert</h3>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center p-6 gap-6">
        {sent ? (
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center space-y-4">
            <div className="w-20 h-20 rounded-full bg-red-500/20 border-2 border-red-500/60 flex items-center justify-center mx-auto">
              <Bell className="w-10 h-10 text-red-400" />
            </div>
            <h4 className="text-white font-display text-2xl">Alert Sent</h4>
            <p className="text-white/60 text-sm text-center">All your connections and nearby community members have been notified.</p>
            <CyberButton onClick={() => setSent(false)} variant="ghost" className="border-white/20">Dismiss</CyberButton>
          </motion.div>
        ) : (
          <>
            <div className="text-center">
              <p className="text-white/60 text-sm font-sans leading-relaxed text-center">
                Send an instant emergency alert to <strong className="text-white">all your connections</strong> and nearby community members.
              </p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.92 }}
              onClick={handleAlert}
              disabled={countdown > 0}
              className="w-40 h-40 rounded-full border-4 border-red-500/60 bg-red-500/10 flex flex-col items-center justify-center gap-2 hover:bg-red-500/20 transition-all disabled:opacity-70"
            >
              <AlertOctagon className="w-12 h-12 text-red-400" />
              <span className="text-white font-display text-lg">
                {countdown > 0 ? `Sending in ${countdown}...` : "ALERT"}
              </span>
            </motion.button>
            <p className="text-white/30 text-xs text-center">Hold button to activate. Only use in genuine emergencies.</p>
          </>
        )}
      </div>
    </Panel>
  );
}

function BadgePanel({ onBack }: { onBack: () => void }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "pending" | "done">("idle");

  const handleVerify = () => {
    if (!email.trim()) return;
    setStatus("pending");
    setTimeout(() => setStatus("done"), 1500);
  };

  return (
    <Panel>
      <div className="p-4 border-b border-white/10 flex items-center gap-3">
        <button onClick={onBack} className="text-white/60 hover:text-white"><ChevronLeft className="w-5 h-5" /></button>
        <ShieldCheck className="w-5 h-5 text-blue-400" />
        <h3 className="text-white font-display text-lg">Verified Badge</h3>
      </div>
      <div className="flex-1 flex flex-col p-6 gap-5">
        {status === "done" ? (
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex-1 flex flex-col items-center justify-center gap-4 text-center">
            <div className="w-20 h-20 rounded-full bg-blue-500/20 border-2 border-blue-500/60 flex items-center justify-center">
              <CheckCircle className="w-10 h-10 text-blue-400" />
            </div>
            <h4 className="text-white font-display text-2xl">Verification Sent!</h4>
            <p className="text-white/60 text-sm">Check your email to confirm your ZIP code. Once verified, you'll receive a ✓ Verified badge on your profile and posts.</p>
          </motion.div>
        ) : (
          <>
            <div className="rounded-xl bg-blue-500/10 border border-blue-500/20 p-4 text-center">
              <ShieldCheck className="w-8 h-8 text-blue-400 mx-auto mb-2" />
              <p className="text-white font-display text-lg">Get Verified</p>
              <p className="text-white/60 text-xs mt-1">Confirm your ZIP code via email to earn a verified badge. It builds trust in the community.</p>
            </div>
            <div>
              <label className="text-white/60 text-xs uppercase tracking-widest font-sans block mb-2">Your email address</label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                placeholder="you@example.com"
                className="w-full bg-black/40 border border-white/20 rounded-xl px-4 py-3 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-white/50 font-sans"
              />
            </div>
            <CyberButton onClick={handleVerify} disabled={!email.trim() || status === "pending"} className="w-full">
              {status === "pending" ? "Sending..." : "Send Verification Email"}
            </CyberButton>
            <p className="text-white/30 text-xs text-center">We'll never share your email. Used only for ZIP verification.</p>
          </>
        )}
      </div>
    </Panel>
  );
}

function ReportsPanel({ onBack }: { onBack: () => void }) {
  const { data: reports } = useCommunityReports();
  const [upvoted, setUpvoted] = useState<string[]>([]);
  const catColor: Record<string, string> = { Infrastructure: "#f59e0b", Safety: "#ef4444", Noise: "#a855f7" };

  return (
    <Panel>
      <div className="p-4 border-b border-white/10 flex items-center gap-3">
        <button onClick={onBack} className="text-white/60 hover:text-white"><ChevronLeft className="w-5 h-5" /></button>
        <FileText className="w-5 h-5 text-yellow-400" />
        <h3 className="text-white font-display text-lg">Community Reports</h3>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
        <p className="text-white/40 text-xs uppercase tracking-widest font-sans mb-2">ZIP-based community reports</p>
        {reports?.map((r, i) => {
          const color = catColor[r.category] ?? "#ffffff";
          const isUpvoted = upvoted.includes(r.id);
          return (
            <motion.div key={r.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
              className="rounded-xl border border-white/10 bg-black/40 p-4"
            >
              <div className="flex items-start justify-between gap-3 mb-2">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs px-2 py-0.5 rounded-full font-mono" style={{ color, background: `${color}15`, border: `1px solid ${color}30` }}>{r.category}</span>
                    {r.verified && <span className="flex items-center gap-1 text-blue-400 text-xs"><CheckCircle className="w-3 h-3" />Verified</span>}
                  </div>
                  <h4 className="text-white font-display text-sm">{r.title}</h4>
                  <p className="text-white/50 text-xs font-sans mt-1">{r.description}</p>
                  <p className="text-white/30 text-xs mt-1">{r.timestamp}</p>
                </div>
              </div>
              <button
                onClick={() => setUpvoted((prev) => isUpvoted ? prev.filter((x) => x !== r.id) : [...prev, r.id])}
                className={`flex items-center gap-1.5 text-xs transition-colors px-3 py-1.5 rounded-lg border ${isUpvoted ? "border-blue-500/40 text-blue-400 bg-blue-500/10" : "border-white/10 text-white/40 hover:border-white/30"}`}
              >
                <ThumbsUp className="w-3.5 h-3.5" /> {r.upvotes + (isUpvoted ? 1 : 0)} upvotes
              </button>
            </motion.div>
          );
        })}
      </div>
    </Panel>
  );
}

export function NeighbourhoodWatch({ onBack }: Props) {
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
                <Eye className="w-6 h-6 text-purple-400" />
                <div>
                  <h2 className="text-2xl font-display text-white neon-text">Neighbourhood Watch</h2>
                  <p className="text-white/40 text-xs uppercase tracking-widest">Stay vigilant together</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: "emergency" as SubView, label: "Emergency Alert", desc: "Instant alert to all connections", icon: AlertOctagon, color: "#ef4444" },
                  { id: "badge" as SubView, label: "Verified Badge", desc: "Confirm ZIP via email", icon: ShieldCheck, color: "#3b82f6" },
                  { id: "reports" as SubView, label: "Community Reports", desc: "ZIP feed with upvotes", icon: FileText, color: "#f59e0b" },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <motion.button key={item.id} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                      onClick={() => setSub(item.id)}
                      className="glass-panel-danger rounded-xl p-4 text-left border border-white/10 hover:border-white/30 transition-all"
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
        {sub === "emergency" && <EmergencyPanel key="emergency" onBack={() => setSub("menu")} />}
        {sub === "badge" && <BadgePanel key="badge" onBack={() => setSub("menu")} />}
        {sub === "reports" && <ReportsPanel key="reports" onBack={() => setSub("menu")} />}
      </AnimatePresence>
    </>
  );
}
