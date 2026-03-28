import { motion } from "framer-motion";
import { Shield, Users, Heart, Eye, UserCircle } from "lucide-react";

type Layer = "safety" | "connect" | "belong" | "watch";

interface Props {
  onNavigate: (layer: Layer | "profile") => void;
  userName?: string;
  zip?: string;
}

const LAYERS = [
  {
    id: "safety" as Layer,
    label: "Safety Net",
    sub: "Danger Map · Local Essentials · Reports",
    icon: Shield,
    color: "rgba(239,68,68,0.15)",
    border: "rgba(239,68,68,0.4)",
    glow: "rgba(239,68,68,0.6)",
    accent: "#ef4444",
  },
  {
    id: "connect" as Layer,
    label: "Connect",
    sub: "Matches · Messages · Activity Suggestor",
    icon: Users,
    color: "rgba(34,197,94,0.15)",
    border: "rgba(34,197,94,0.4)",
    glow: "rgba(34,197,94,0.6)",
    accent: "#22c55e",
  },
  {
    id: "belong" as Layer,
    label: "Belong",
    sub: "Groups · Neighbourhood Feed · Events",
    icon: Heart,
    color: "rgba(59,130,246,0.15)",
    border: "rgba(59,130,246,0.4)",
    glow: "rgba(59,130,246,0.6)",
    accent: "#3b82f6",
  },
  {
    id: "watch" as Layer,
    label: "Neighbourhood Watch",
    sub: "Alerts · Verified Badge · Community Reports",
    icon: Eye,
    color: "rgba(168,85,247,0.15)",
    border: "rgba(168,85,247,0.4)",
    glow: "rgba(168,85,247,0.6)",
    accent: "#a855f7",
  },
];

export function Dashboard({ onNavigate, userName, zip }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 flex flex-col items-center justify-between p-6 z-10 pointer-events-none"
    >
      {/* Top bar */}
      <div className="pointer-events-auto w-full flex items-center justify-between">
        <div>
          <p className="text-xs text-white/50 uppercase tracking-widest font-sans">Welcome back</p>
          <h1 className="text-2xl font-display text-white neon-text">{userName ?? "Neighbour"}</h1>
          {zip && <p className="text-xs text-white/40 font-mono mt-0.5">ZIP {zip}</p>}
        </div>
        <button
          onClick={() => onNavigate("profile")}
          className="flex items-center gap-2 bg-black/50 backdrop-blur-md border border-white/20 rounded-xl px-4 py-2 text-white/80 hover:text-white hover:border-white/40 transition-all"
        >
          <UserCircle className="w-4 h-4" />
          <span className="text-sm font-sans">Edit Profile</span>
        </button>
      </div>

      {/* Layer buttons */}
      <div className="pointer-events-auto w-full max-w-2xl grid grid-cols-2 gap-4">
        {LAYERS.map((layer, idx) => {
          const Icon = layer.icon;
          return (
            <motion.button
              key={layer.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08 }}
              onClick={() => onNavigate(layer.id)}
              className="relative rounded-2xl p-5 text-left border transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] overflow-hidden group"
              style={{
                background: layer.color,
                borderColor: layer.border,
                backdropFilter: "blur(12px)",
              }}
            >
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl"
                style={{ background: layer.color }}
              />
              <div className="relative z-10">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
                  style={{ background: `${layer.accent}20`, border: `1px solid ${layer.accent}40` }}
                >
                  <Icon className="w-5 h-5" style={{ color: layer.accent }} />
                </div>
                <h3 className="text-white font-display text-lg leading-tight">{layer.label}</h3>
                <p className="text-white/50 text-xs font-sans mt-1 leading-relaxed">{layer.sub}</p>
              </div>
              <div
                className="absolute bottom-0 left-0 right-0 h-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ background: `linear-gradient(90deg, transparent, ${layer.accent}, transparent)` }}
              />
            </motion.button>
          );
        })}
      </div>

      {/* Bottom hint */}
      <p className="text-white/20 text-xs font-sans tracking-wider pointer-events-none">
        YOUR NEIGHBOURHOOD · {zip ?? "AREA"}
      </p>
    </motion.div>
  );
}
