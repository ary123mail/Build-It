import { motion } from "framer-motion";
import { CyberButton } from "../ui/CyberButton";
import { ShieldAlert, Info } from "lucide-react";
import { useOffenders } from "@/hooks/use-cyber-data";
import type { GeoLocation } from "@/hooks/use-geocode";

interface SafetyOverlayProps {
  onNext: () => void;
  location: GeoLocation | null;
}

export function SafetyOverlay({ onNext, location }: SafetyOverlayProps) {
  const { data: offenders, isLoading } = useOffenders();

  const areaName = location
    ? location.displayName.split(",").slice(0, 2).join(",")
    : "your area";

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -50 }}
      className="absolute bottom-8 left-1/2 -translate-x-1/2 w-[90%] md:w-[620px] z-10"
    >
      <div className="bg-black/80 backdrop-blur-md rounded-xl p-6 border border-white/10">
        <div className="flex items-center gap-4 mb-5">
          <div className="p-2 bg-white/5 rounded-full border border-white/10">
            <ShieldAlert className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Safety Overview</h2>
            <p className="text-white/40 text-xs">Near {areaName}</p>
          </div>
        </div>

        {isLoading ? (
          <div className="h-24 flex items-center justify-center">
            <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="space-y-2 mb-5">
            {offenders?.map((o) => (
              <div
                key={o.id}
                className="flex items-center justify-between p-3 bg-white/3 border border-white/10 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <Info className="w-4 h-4 text-red-400 shrink-0" />
                  <div>
                    <p className="text-white text-sm font-medium">Registered offender nearby</p>
                    <p className="text-white/40 text-xs">{o.offense}</p>
                  </div>
                </div>
                <span className="text-white/70 text-sm font-mono">{o.distance}</span>
              </div>
            ))}
            <div className="flex items-center gap-3 p-3 bg-white/3 border border-white/10 rounded-lg">
              <Info className="w-4 h-4 text-green-400 shrink-0" />
              <p className="text-white/70 text-sm">No other alerts in a 1-mile radius</p>
            </div>
          </div>
        )}

        <div className="flex justify-between items-center border-t border-white/10 pt-4">
          <p className="text-white/30 text-xs max-w-[55%]">
            Data from public safety registries. Red pins on the map mark reported locations.
          </p>
          <CyberButton onClick={onNext} variant="primary">
            Got it, continue
          </CyberButton>
        </div>
      </div>
    </motion.div>
  );
}
