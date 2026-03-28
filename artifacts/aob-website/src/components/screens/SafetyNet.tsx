import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, AlertTriangle, ShoppingBag, Plus, X, ChevronLeft, MapPin, Loader2, ExternalLink } from "lucide-react";
import { CyberButton } from "@/components/ui/CyberButton";
import { useDangerPins, useOffenders, useReportDanger } from "@/hooks/use-cyber-data";
import { useOverpassEssentials, ESSENTIAL_CONFIG, OverpassEssential } from "@/hooks/use-overpass";
import { MarkerData, RouteData } from "@/components/map/MapView";

type SubView = "menu" | "danger-map" | "essentials" | "report";

interface GeoLocation {
  lat: number;
  lng: number;
}

interface Props {
  onBack: () => void;
  userLocation?: GeoLocation | null;
  onMapOverlay?: (markers: MarkerData[], routes: RouteData[]) => void;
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

function DangerMapPanel({ onBack }: { onBack: () => void }) {
  const { data: pins } = useDangerPins();
  const { data: offenders } = useOffenders();
  const severityColor = (s: string) =>
    s === "high" ? "#ef4444" : s === "medium" ? "#f97316" : "#eab308";

  return (
    <Panel>
      <div className="p-4 border-b border-white/10 flex items-center gap-3">
        <button onClick={onBack} className="text-white/60 hover:text-white">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <AlertTriangle className="w-5 h-5 text-red-400" />
        <h3 className="text-white font-display text-lg">Danger Map</h3>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
        <p className="text-white/40 text-xs uppercase tracking-widest font-sans mb-2">Live Incident Pins</p>
        {pins?.map((pin) => (
          <div key={pin.id} className="rounded-xl p-3 border border-white/10 bg-black/40 flex items-start gap-3">
            <div
              className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
              style={{ background: severityColor(pin.severity), boxShadow: `0 0 8px ${severityColor(pin.severity)}` }}
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className="text-white text-sm font-sans font-medium">{pin.label}</p>
                <span className="text-white/30 text-xs">{pin.timestamp}</span>
              </div>
              <p className="text-white/50 text-xs mt-0.5">
                {pin.type === "official" ? "Official Report" : "Community Report"} · {pin.severity} severity
              </p>
            </div>
          </div>
        ))}
        <p className="text-white/40 text-xs uppercase tracking-widest font-sans mt-4 mb-2">Registered Offenders Nearby</p>
        {offenders?.map((o) => (
          <div key={o.id} className="rounded-xl p-3 border border-red-500/20 bg-red-950/20 flex items-center justify-between gap-3">
            <div>
              <p className="text-white/80 text-sm font-sans">{o.name}</p>
              <p className="text-white/40 text-xs">{o.offense} · {o.distance}</p>
            </div>
            <span
              className={`text-xs px-2 py-0.5 rounded-full border font-mono ${
                o.riskLevel === "high"
                  ? "border-red-500/40 text-red-400"
                  : o.riskLevel === "medium"
                  ? "border-orange-500/40 text-orange-400"
                  : "border-yellow-500/40 text-yellow-400"
              }`}
            >
              {o.riskLevel.toUpperCase()}
            </span>
          </div>
        ))}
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

  // Push markers + routes to map whenever essentials change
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
    const query = e.address && e.address !== "See on map"
      ? encodeURIComponent(`${e.name} ${e.address}`)
      : encodeURIComponent(`${e.name}`);
    const url = `https://www.google.com/maps/search/?api=1&query=${query}&query_place_id=${e.lat},${e.lng}`;
    window.open(url, "_blank", "noopener,noreferrer");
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
            <p className="text-white/40 text-sm font-sans">Scanning 5 miles around you…</p>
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
                    className="w-full rounded-xl p-3 border text-left flex items-center gap-3 transition-all group hover:bg-white/5 active:scale-[0.98]"
                    style={{ borderColor: selected === e.id ? cfg.color : "rgba(255,255,255,0.1)", background: selected === e.id ? `${cfg.color}10` : "rgba(0,0,0,0.4)" }}
                    onMouseEnter={() => setSelected(e.id)}
                    onMouseLeave={() => setSelected(null)}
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

function ReportPanel({ onBack }: { onBack: () => void }) {
  const [label, setLabel] = useState("");
  const [severity, setSeverity] = useState<"low" | "medium" | "high">("medium");
  const [submitted, setSubmitted] = useState(false);
  const report = useReportDanger();

  const handleSubmit = async () => {
    await report.mutateAsync({ label, severity, lat: 40.7128, lng: -74.006 });
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setLabel("");
    }, 2500);
  };

  return (
    <Panel>
      <div className="p-4 border-b border-white/10 flex items-center gap-3">
        <button onClick={onBack} className="text-white/60 hover:text-white">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <Plus className="w-5 h-5 text-red-400" />
        <h3 className="text-white font-display text-lg">Report Danger</h3>
      </div>
      <div className="flex-1 p-4 space-y-4">
        {submitted ? (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex flex-col items-center justify-center h-48 gap-4"
          >
            <div className="w-14 h-14 rounded-full bg-red-500/20 border border-red-500/40 flex items-center justify-center">
              <AlertTriangle className="w-7 h-7 text-red-400" />
            </div>
            <p className="text-white font-display text-xl">Report Submitted</p>
            <p className="text-white/50 text-sm text-center">
              Your pin has been added to the Danger Map and shared with the community.
            </p>
          </motion.div>
        ) : (
          <>
            <div>
              <label className="text-white/60 text-xs uppercase tracking-widest font-sans block mb-2">
                What's happening?
              </label>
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
                        ? s === "high"
                          ? "border-red-500 text-red-400 bg-red-500/10"
                          : s === "medium"
                          ? "border-orange-500 text-orange-400 bg-orange-500/10"
                          : "border-yellow-500 text-yellow-400 bg-yellow-500/10"
                        : "border-white/10 text-white/40"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-white/60 text-xs uppercase tracking-widest font-sans block mb-2">Location</label>
              <div className="bg-black/40 border border-white/20 rounded-xl px-4 py-3 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-white/40" />
                <span className="text-white/50 text-sm font-sans">Using your current map position</span>
              </div>
            </div>
            <CyberButton
              onClick={handleSubmit}
              disabled={!label.trim() || report.isPending}
              className="w-full"
            >
              {report.isPending ? "Submitting..." : "Submit Report"}
            </CyberButton>
          </>
        )}
      </div>
    </Panel>
  );
}

export function SafetyNet({ onBack, userLocation, onMapOverlay }: Props) {
  const [sub, setSub] = useState<SubView>("menu");

  function handleBack() {
    // Clear overlay when leaving essentials
    if (sub === "essentials") onMapOverlay?.([], []);
    setSub("menu");
  }

  function handleMainBack() {
    if (sub === "essentials") onMapOverlay?.([], []);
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
                  { id: "danger-map" as SubView, label: "Danger Map", desc: "Official & user-reported pins", icon: AlertTriangle, color: "#ef4444" },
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
          <DangerMapPanel key="danger" onBack={handleBack} />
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
          <ReportPanel key="report" onBack={handleBack} />
        )}
      </AnimatePresence>
    </>
  );
}
