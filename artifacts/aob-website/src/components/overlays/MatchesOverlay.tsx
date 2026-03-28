import { motion } from "framer-motion";
import { CyberButton } from "../ui/CyberButton";
import { useNeighbors } from "@/hooks/use-cyber-data";
import { UserPlus, Activity, Percent } from "lucide-react";

export function MatchesOverlay({ onNext }: { onNext: () => void }) {
  const { data: neighbors, isLoading } = useNeighbors();

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-y-0 right-0 w-full md:w-[500px] p-6 overflow-y-auto z-10 custom-scrollbar"
    >
      <div className="sticky top-0 bg-background/80 backdrop-blur-md pt-4 pb-6 z-20 border-b border-white/30 mb-6">
        <h2 className="text-3xl font-display text-white neon-text-secondary">People you might like</h2>
        <p className="text-muted-foreground text-sm uppercase tracking-widest">Your potential neighbors</p>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center h-64 space-y-4">
           <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin" />
           <p className="text-white animate-pulse font-display tracking-widest">Finding matches...</p>
        </div>
      ) : (
        <div className="space-y-6 pb-24">
          {neighbors?.map((neighbor, idx) => (
            <motion.div
              key={neighbor.id}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.2 }}
              className="glass-panel border-white/20 rounded-xl p-5 group hover:border-white/50 transition-all"
            >
              <div className="flex gap-4">
                <div className="w-16 h-16 rounded-full border-2 border-white/50 overflow-hidden relative">
                  <img src={neighbor.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${neighbor.name}`} alt={neighbor.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-white/10 group-hover:bg-transparent transition-colors" />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <h3 className="text-xl font-display text-white">{neighbor.name}</h3>
                    <div className="flex items-center gap-1 bg-white/10 text-white px-2 py-1 rounded text-xs font-bold font-display">
                      {neighbor.match} match
                    </div>
                  </div>
                  <p className="text-sm text-gray-400 mt-1">{neighbor.desc}</p>
                </div>
              </div>
              
              <div className="mt-4 flex gap-2">
                <CyberButton variant="secondary" className="flex-1 py-2 text-sm">
                  <UserPlus className="w-4 h-4 mr-2 inline" /> Message
                </CyberButton>
                <CyberButton variant="ghost" className="px-4 py-2" onClick={onNext}>
                  <Activity className="w-4 h-4 text-white" />
                </CyberButton>
              </div>
            </motion.div>
          ))}
        </div>
      )}
      
      <div className="fixed bottom-6 right-6">
        <CyberButton onClick={onNext} variant="primary">
          See Activities
        </CyberButton>
      </div>
    </motion.div>
  );
}
