import { motion } from "framer-motion";
import { CyberButton } from "../ui/CyberButton";
import { useActivities } from "@/hooks/use-cyber-data";
import { Calendar, Star, MapPin } from "lucide-react";

export function ActivitiesOverlay({ onNext }: { onNext: () => void }) {
  const { data: activities, isLoading } = useActivities();

  return (
    <motion.div 
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -50 }}
      className="absolute bottom-0 left-0 w-full p-6 z-10"
    >
      <div className="max-w-6xl mx-auto">
        <div className="mb-6 flex justify-between items-end">
          <div>
            <h2 className="text-3xl font-display text-white text-shadow-[0_0_10px_rgba(255,255,255,0.1)]">Things to do nearby</h2>
            <p className="text-muted-foreground text-sm uppercase tracking-widest">Local events and spots</p>
          </div>
          <CyberButton onClick={onNext}>Send an Intro</CyberButton>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {activities?.map((activity, idx) => (
            <motion.div
              key={activity.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-black/60 backdrop-blur-md border border-white/20 rounded-xl p-5 hover:border-white/50 transition-colors relative overflow-hidden group"
            >
              <div className="absolute top-0 left-0 w-1 h-full bg-white transform -translate-x-full group-hover:translate-x-0 transition-transform" />
              
              <h3 className="text-xl font-display text-white mb-2">{activity.name}</h3>
              <p className="text-sm text-gray-400 mb-4">{activity.description}</p>
              
              <div className="flex flex-col gap-2 text-xs font-sans text-white/80 mb-4">
                <div className="flex items-center gap-2"><Calendar className="w-4 h-4" /> {activity.time}</div>
                <div className="flex items-center gap-2"><Star className="w-4 h-4" /> {activity.rating} / 5.0 Rating</div>
              </div>
              
              <CyberButton variant="ghost" className="w-full border-white/30 text-white hover:bg-white/10">
                <MapPin className="w-4 h-4 mr-2 inline" /> View Location
              </CyberButton>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
