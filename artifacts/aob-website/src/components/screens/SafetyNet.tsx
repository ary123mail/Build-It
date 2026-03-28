import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shield, AlertTriangle, ShoppingBag, Plus, ChevronLeft,
  MapPin, Loader2, ExternalLink, Newspaper, X, AlertCircle,
} from "lucide-react";
import { CyberButton } from "@/components/ui/CyberButton";
import { useReportDanger } from "@/hooks/use-cyber-data";
import { useOverpassEssentials, ESSENTIAL_CONFIG, OverpassEssential } from "@/hooks/use-overpass";
import { useLocalNews, LocalNewsItem } from "@/hooks/use-local-news";
import { MarkerData, RouteData } from "@/components/map/MapView";

type SubView = "menu" | "danger-map" | "essentials" | "report";

interface GeoLocation {
  lat: number;
  lng: number;
  displayName?: string;
}

interface Props {
  onBack: () => void;
  userLocation?: GeoLocation | null;
  onMapOverlay?: (markers: MarkerData[], routes: RouteData[]) => void;
  onCrosshairMode?: (active: boolean, handler?: (lat: number, lng: number) => void) => void;
}

function Panel({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      className="absolute inset-y-0 right-0 w-full md:w-[480px] z-10 flex flex-col"
    >
      <div className="glass-panel-danger m-4 mt-16 rounded-2xl flex-1 overflow-hidden flex flex-col">
        {children}
      </div>
    </motion.div>
  );
}

/** Deterministic [-0.5, 0.5) float so offender pins don't jump on re-render */
function deterministicOffset(seed: number, axis: number): number {
  let h = (seed * 2654435761 + axis * 374761393) >>> 0;
  h ^= h >>> 16;
  h = Math.imul(h, 0x45d9f3b);
  h ^= h >>> 16;
  return ((h >>> 0) % 10000) / 10000 - 0.5;
}

const MOCK_OFFENDERS = [
  { name: "J. Smith",    offense: "Sexual Assault",      riskLevel: "high"   as const },
  { name: "M. Davis",    offense: "Child Exploitation",  riskLevel: "high"   as const },
  { name: "R. Garcia",   offense: "Indecent Exposure",   riskLevel: "medium" as const },
  { name: "K. Johnson",  offense: "Statutory Offense",   riskLevel: "medium" as const },
  { name: "T. Brown",    offense: "Aggravated Assault",  riskLevel: "low"    as const },
];

function buildOffenderMarkers(lat: number, lng: number): MarkerData[] {
  return MOCK_OFFENDERS.map((o, i) => ({
    id: `offender-${i}`,
    lat: lat + deterministicOffset(i, 1) * 0.028,
    lng: lng + deterministicOffset(i, 2) * 0.038,
    type: "offender" as const,
    label: o.name,
  }));
}

function buildNewsMarkers(news: LocalNewsItem[]): MarkerData[] {
  return news.map((n) => ({
    id: `news-${n.id}`,
    lat: n.lat,
    lng: n.lng,
    type: "news" as const,
    label: n.title,
    onClick: () => window.open(n.url, "_blank", "noopener,noreferrer"),
  }));
}

function DangerMapPanel({
  onBack,
  userLocation,
  onOverlayChange,
}: {
  onBack: () => void;
  userLocation?: GeoLocation | null;
  onOverlayChange: (markers: MarkerData[], routes: RouteData[]) => void;
}) {
  const { data: news, isLoading: newsLoading, isError: newsError } = useLocalNews(
    userLocation?.displayName,
    userLocation?.lat ?? null,
    userLocation?.lng ?? null,
  );

  const [activeNews, setActiveNews] = useState<LocalNewsItem | null>(null);

  useEffect(() => {
    if (!userLocation) {
      onOverlayChange([], []);
      return;
    }
    const offenderMarkers = buildOffenderMarkers(userLocation.lat, userLocation.lng);
    const newsMarkers = buildNewsMarkers(news ?? []);
    onOverlayChange([...newsMarkers, ...offenderMarkers], []);
  }, [news, userLocation]);

  const riskColor = (r: string) =>
    r === "high" ? "#ef4444" : r === "medium" ? "#f97316" : "#eab308";

  return (
    <Panel>
      <div className="p-4 border-b border-white/10 flex items-center gap-3">
        <button onClick={onBack} className="text-white/60 hover:text-white">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <AlertTriangle className="w-5 h-5 text-red-400" />
        <h3 className="text-white font-display text-lg">Danger Map</h3>
        {newsLoading && <Loader2 className="w-4 h-4 text-white/40 animate-spin ml-auto" />}
      </div>

      {/* Article detail modal */}
      <AnimatePresence>
        {activeNews && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute inset-0 z-20 bg-black/95 backdrop-blur-sm p-5 flex flex-col gap-4 rounded-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <p className="text-white/40 text-xs font-mono uppercase tracking-widest mb-1">{activeNews.source} · {activeNews.seenDate}</p>
                <h4 className="text-white font-display text-base leading-snug">{activeNews.title}</h4>
              </div>
              <button onClick={() => setActiveNews(null)} className="text-white/40 hover:text-white flex-shrink-0 mt-0.5">
                <X className="w-5 h-5" />
              </button>
            </div>
            {activeNews.image && (
              <img src={activeNews.image} alt="" className="w-full h-32 object-cover rounded-xl opacity-70" />
            )}
            <CyberButton
              onClick={() => window.open(activeNews.url, "_blank", "noopener,noreferrer")}
              className="w-full"
            >
              <ExternalLink className="w-4 h-4 mr-2" /> Read Full Article
            </CyberButton>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">

        {/* Local news section */}
        <div>
          <p className="text-white/40 text-xs uppercase tracking-widest font-sans mb-2 flex items-center gap-2">
            <Newspaper className="w-3.5 h-3.5 text-red-400" />
            <span className="text-red-400">Live Local Alerts</span>
            <span className="text-white/20">· tap map pins to open</span>
          </p>

          {!userLocation && (
            <div className="text-center py-6">
              <MapPin className="w-6 h-6 text-white/20 mx-auto mb-2" />
              <p className="text-white/40 text-sm font-sans">Complete sign-up to see local alerts</p>
            </div>
          )}

          {userLocation && newsLoading && (
            <div className="flex items-center gap-3 py-4 px-3 rounded-xl bg-black/30 border border-white/5">
              <Loader2 className="w-4 h-4 text-red-400 animate-spin flex-shrink-0" />
              <p className="text-white/50 text-sm font-sans">Scanning local news…</p>
            </div>
          )}

          {userLocation && newsError && (
            <div className="flex items-center gap-3 py-4 px-3 rounded-xl bg-black/30 border border-red-500/10">
              <AlertCircle className="w-4 h-4 text-red-400/50 flex-shrink-0" />
              <p className="text-white/40 text-sm font-sans">Couldn't load local news right now.</p>
            </div>
          )}

          {userLocation && !newsLoading && !newsError && (news ?? []).length === 0 && (
            <div className="text-center py-6">
              <p className="text-white/40 text-sm font-sans">No recent local alerts found.</p>
            </div>
          )}

          <div className="space-y-2">
            {(news ?? []).map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveNews(item)}
                className="w-full rounded-xl p-3 border border-red-500/15 bg-red-950/10 hover:bg-red-950/25 hover:border-red-500/30 text-left flex items-start gap-3 transition-all group"
              >
                <div className="w-2 h-2 rounded-full bg-red-500 mt-1.5 flex-shrink-0" style={{ boxShadow: "0 0 6px #ef4444" }} />
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-sans font-medium leading-snug line-clamp-2">{item.title}</p>
                  <p className="text-white/30 text-xs mt-1 font-mono">{item.source} · {item.seenDate}</p>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-white/20 group-hover:text-red-400 flex-shrink-0 mt-0.5 transition-colors" />
              </button>
            ))}
          </div>
        </div>

        {/* Sex offenders section */}
        <div>
          <p className="text-white/40 text-xs uppercase tracking-widest font-sans mb-2 flex items-center gap-2">
            <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
            <span className="text-red-400/80">Registered Offenders Nearby</span>
          </p>
          <div className="rounded-xl px-3 py-2 mb-3 bg-yellow-500/5 border border-yellow-500/20 flex items-start gap-2">
            <AlertCircle className="w-3.5 h-3.5 text-yellow-500/60 flex-shrink-0 mt-0.5" />
            <p className="text-yellow-400/60 text-xs font-sans leading-relaxed">
              Demo data only — not from a real registry. A live app would connect to NSOPW.gov or state-level APIs.
            </p>
          </div>
          <div className="space-y-2">
            {MOCK_OFFENDERS.map((o, i) => (
              <div
                key={i}
                className="rounded-xl p-3 border border-red-500/15 bg-red-950/10 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-red-900/40 border border-red-500/30 flex items-center justify-center flex-shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                      <polyline points="9 22 9 12 15 12 15 22"/>
                    </svg>
                  </div>
                  <div>
                    <p className="text-white/80 text-sm font-sans">{o.name}</p>
                    <p className="text-white/40 text-xs">{o.offense}</p>
                  </div>
                </div>
                <span
                  className="text-xs px-2 py-0.5 rounded-full border font-mono flex-shrink-0"
                  style={{ borderColor: `${riskColor(o.riskLevel)}40`, color: riskColor(o.riskLevel) }}
                >
                  {o.riskLevel.toUpperCase()}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </Panel>
  );
}

function EssentialsPanel({
  onBack,
  userLocation,
  onOverlayChange,
}: {
  onBack: () => void;
  userLocation?: GeoLocation | null;
  onOverlayChange: (markers: MarkerData[], routes: RouteData[]) => void;
}) {
  const { data: essentials, isLoading, isError } = useOverpassEssentials(
    userLocation?.lat ?? null,
    userLocation?.lng ?? null,
  );

  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    if (!essentials || !userLocation) {
      onOverlayChange([], []);
      return;
    }
    const markers: MarkerData[] = essentials.map((e) => {
      const cfg = ESSENTIAL_CONFIG[e.category];
      return {
        id: `ess-${e.id}`,
        lat: e.lat,
        lng: e.lng,
        type: "essential" as const,
        label: e.name,
        color: cfg?.color,
        emoji: cfg?.emoji,
      };
    });
    const routes: RouteData[] = essentials.map((e) => {
      const cfg = ESSENTIAL_CONFIG[e.category];
      return {
        id: `route-${e.id}`,
        from: [userLocation.lng, userLocation.lat],
        to: [e.lng, e.lat],
        color: cfg?.color ?? "#ffffff",
      };
    });
    onOverlayChange(markers, routes);
  }, [essentials, userLocation]);

  function openGoogleMaps(e: OverpassEssential) {
    const query = encodeURIComponent(`${e.name} ${e.address}`);
    window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, "_blank", "noopener,noreferrer");
  }

  const groupedOrder = ["hospital", "pharmacy", "supermarket", "library", "park", "police", "fire_station", "school", "bank", "fuel"];
  const grouped = groupedOrder.reduce<Record<string, OverpassEssential[]>>((acc, cat) => {
    const items = (essentials ?? []).filter((e) => e.category === cat);
    if (items.length > 0) acc[cat] = items;
    return acc;
  }, {});

  return (
    <Panel>
      <div className="p-4 border-b border-white/10 flex items-center gap-3">
        <button onClick={onBack} className="text-white/60 hover:text-white">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <ShoppingBag className="w-5 h-5 text-emerald-400" />
        <h3 className="text-white font-display text-lg">Local Essentials</h3>
        {isLoading && <Loader2 className="w-4 h-4 text-white/40 animate-spin ml-auto" />}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {!userLocation && (
          <div className="text-center py-12">
            <MapPin className="w-8 h-8 text-white/20 mx-auto mb-3" />
            <p className="text-white/40 text-sm font-sans">Complete sign-up to see places near you</p>
          </div>
        )}
        {userLocation && isLoading && (
          <div className="text-center py-12">
            <Loader2 className="w-8 h-8 text-white/20 mx-auto mb-3 animate-spin" />
            <p className="text-white/40 text-sm font-sans">Scanning 2 miles around you…</p>
          </div>
        )}
        {userLocation && isError && (
          <div className="text-center py-12">
            <X className="w-8 h-8 text-red-400/40 mx-auto mb-3" />
            <p className="text-white/40 text-sm font-sans">Couldn't load local data. Try again shortly.</p>
          </div>
        )}
        {userLocation && !isLoading && !isError && Object.keys(grouped).length === 0 && (
          <div className="text-center py-12">
            <MapPin className="w-8 h-8 text-white/20 mx-auto mb-3" />
            <p className="text-white/40 text-sm font-sans">No places found nearby with map data.</p>
          </div>
        )}
        {Object.entries(grouped).map(([cat, items]) => {
          const cfg = ESSENTIAL_CONFIG[cat];
          return (
            <div key={cat}>
              <p className="text-xs uppercase tracking-widest font-sans mb-2 flex items-center gap-2" style={{ color: cfg.color }}>
                <span>{cfg.emoji}</span> {cfg.label}
              </p>
              <div className="space-y-2">
                {items.map((e) => (
                  <button
                    key={e.id}
                    onClick={() => openGoogleMaps(e)}
                    onMouseEnter={() => setSelected(e.id)}
                    onMouseLeave={() => setSelected(null)}
                    className="w-full rounded-xl p-3 border text-left flex items-center gap-3 transition-all group hover:bg-white/5 active:scale-[0.98]"
                    style={{
                      borderColor: selected === e.id ? cfg.color : "rgba(255,255,255,0.1)",
                      background: selected === e.id ? `${cfg.color}10` : "rgba(0,0,0,0.4)",
                    }}
                  >
                    <span className="text-xl flex-shrink-0">{cfg.emoji}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-sans font-medium truncate">{e.name}</p>
                      <p className="text-white/40 text-xs mt-0.5 truncate">{e.address}</p>
                      <p className="text-xs mt-0.5 font-mono" style={{ color: cfg.color }}>
                        {e.distanceMiles.toFixed(1)} mi away
                      </p>
                    </div>
                    <ExternalLink className="w-4 h-4 text-white/20 group-hover:text-white/50 flex-shrink-0 transition-colors" />
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}

function ReportPanel({
  onBack,
  onCrosshairMode,
}: {
  onBack: () => void;
  onCrosshairMode: (active: boolean, handler?: (lat: number, lng: number) => void) => void;
}) {
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [label, setLabel] = useState("");
  const [severity, setSeverity] = useState<"low" | "medium" | "high">("medium");
  const [submitted, setSubmitted] = useState(false);
  const report = useReportDanger();

  const activateCrosshair = () => {
    onCrosshairMode(true, (lat, lng) => {
      setLocation({ lat, lng });
      onCrosshairMode(false);
    });
  };

  useEffect(() => {
    activateCrosshair();
    return () => onCrosshairMode(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCancel = () => {
    onCrosshairMode(false);
    onBack();
  };

  const handleRepin = () => {
    setLocation(null);
    activateCrosshair();
  };

  const handleSubmit = async () => {
    if (!location) return;
    await report.mutateAsync({ label, severity, lat: location.lat, lng: location.lng });
    setSubmitted(true);
    setTimeout(() => { onBack(); }, 2500);
  };

  if (submitted) {
    return (
      <Panel>
        <div className="flex flex-col items-center justify-center h-full gap-4 p-8">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            className="flex flex-col items-center gap-4"
          >
            <div className="w-16 h-16 rounded-full bg-orange-500/20 border border-orange-500/40 flex items-center justify-center">
              <AlertTriangle className="w-8 h-8 text-orange-400" />
            </div>
            <p className="text-white font-display text-xl">Report Submitted</p>
            <p className="text-white/50 text-sm text-center font-sans">
              Your pin has been shared with the community.
            </p>
          </motion.div>
        </div>
      </Panel>
    );
  }

  if (!location) {
    return (
      <motion.div
        key="crosshair-instruction"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        className="absolute bottom-0 left-0 right-0 p-6 z-10"
      >
        <div className="max-w-sm mx-auto">
          <div className="glass-panel-danger rounded-2xl p-6 border border-orange-500/40 text-center backdrop-blur-md">
            <div className="w-14 h-14 mx-auto mb-4 relative flex items-center justify-center">
              <div className="absolute inset-0 border-2 border-orange-400/40 rounded-full animate-ping" />
              <div className="w-10 h-10 relative">
                <div className="absolute inset-[6px] border-2 border-orange-400 rounded-full" />
                <div className="absolute top-1/2 left-0 right-0 h-[2px] bg-orange-400 -translate-y-1/2" />
                <div className="absolute left-1/2 top-0 bottom-0 w-[2px] bg-orange-400 -translate-x-1/2" />
              </div>
            </div>
            <p className="text-white font-display text-lg mb-1">Tap anywhere on the map</p>
            <p className="text-white/50 text-sm font-sans mb-5">Click to drop your danger pin</p>
            <button
              onClick={handleCancel}
              className="text-white/40 hover:text-white/70 text-xs font-sans transition-colors underline underline-offset-2"
            >
              Cancel
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <Panel>
      <div className="p-4 border-b border-white/10 flex items-center gap-3">
        <button onClick={handleCancel} className="text-white/60 hover:text-white">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <Plus className="w-5 h-5 text-orange-400" />
        <h3 className="text-white font-display text-lg">Report Danger</h3>
      </div>
      <div className="flex-1 p-4 space-y-4 overflow-y-auto custom-scrollbar">
        <div className="bg-orange-500/10 border border-orange-500/30 rounded-xl px-4 py-3 flex items-center gap-2">
          <MapPin className="w-4 h-4 text-orange-400 flex-shrink-0" />
          <span className="text-orange-200 text-xs font-mono flex-1 truncate">
            {location.lat.toFixed(5)}, {location.lng.toFixed(5)}
          </span>
          <button
            onClick={handleRepin}
            className="text-orange-400/70 hover:text-orange-400 text-xs font-sans transition-colors underline underline-offset-2 flex-shrink-0"
          >
            repin
          </button>
        </div>

        <div>
          <label className="text-white/60 text-xs uppercase tracking-widest font-sans block mb-2">What's happening?</label>
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="e.g. Suspicious activity, accident, flood..."
            className="w-full bg-black/40 border border-white/20 rounded-xl px-4 py-3 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-white/50 font-sans"
          />
        </div>

        <div>
          <label className="text-white/60 text-xs uppercase tracking-widest font-sans block mb-2">Severity</label>
          <div className="flex gap-2">
            {(["low", "medium", "high"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setSeverity(s)}
                className={`flex-1 py-2 rounded-xl text-xs font-mono uppercase tracking-wider border transition-all ${
                  severity === s
                    ? s === "high" ? "border-red-500 text-red-400 bg-red-500/10"
                      : s === "medium" ? "border-orange-500 text-orange-400 bg-orange-500/10"
                      : "border-yellow-500 text-yellow-400 bg-yellow-500/10"
                    : "border-white/10 text-white/40"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <CyberButton onClick={handleSubmit} disabled={!label.trim() || report.isPending} className="w-full">
          {report.isPending ? "Submitting..." : "Submit Report"}
        </CyberButton>
      </div>
    </Panel>
  );
}

export function SafetyNet({ onBack, userLocation, onMapOverlay, onCrosshairMode }: Props) {
  const [sub, setSub] = useState<SubView>("menu");

  function clearOverlay() {
    onMapOverlay?.([], []);
  }

  function handleBack() {
    clearOverlay();
    setSub("menu");
  }

  function handleMainBack() {
    clearOverlay();
    onBack();
  }

  return (
    <>
      <button
        onClick={handleMainBack}
        className="absolute top-6 left-6 z-50 text-white/70 hover:text-white transition-colors flex items-center gap-2 text-sm tracking-wide bg-black/40 backdrop-blur-sm px-3 py-2 rounded-lg border border-white/10"
      >
        <ChevronLeft className="w-4 h-4" /> Dashboard
      </button>

      <AnimatePresence mode="wait">
        {sub === "menu" && (
          <motion.div
            key="menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute bottom-0 left-0 right-0 p-6 z-10"
          >
            <div className="max-w-2xl mx-auto">
              <div className="mb-5 flex items-center gap-3">
                <Shield className="w-6 h-6 text-red-400" />
                <div>
                  <h2 className="text-2xl font-display text-white neon-text">Safety Net</h2>
                  <p className="text-white/40 text-xs uppercase tracking-widest">Know your surroundings</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: "danger-map" as SubView, label: "Danger Map", desc: "Live alerts & offender map", icon: AlertTriangle, color: "#ef4444" },
                  { id: "essentials" as SubView, label: "Local Essentials", desc: "Hospitals, shops & more", icon: ShoppingBag, color: "#22c55e" },
                  { id: "report" as SubView, label: "Report Danger", desc: "Pin a danger report", icon: Plus, color: "#f97316" },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <motion.button
                      key={item.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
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

        {sub === "danger-map" && (
          <DangerMapPanel
            key="danger"
            onBack={handleBack}
            userLocation={userLocation}
            onOverlayChange={(markers, routes) => onMapOverlay?.(markers, routes)}
          />
        )}

        {sub === "essentials" && (
          <EssentialsPanel
            key="essentials"
            onBack={handleBack}
            userLocation={userLocation}
            onOverlayChange={(markers, routes) => onMapOverlay?.(markers, routes)}
          />
        )}

        {sub === "report" && (
          <ReportPanel
            key="report"
            onBack={handleBack}
            onCrosshairMode={onCrosshairMode ?? (() => {})}
          />
        )}
      </AnimatePresence>
    </>
  );
}
