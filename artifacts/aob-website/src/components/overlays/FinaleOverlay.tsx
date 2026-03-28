import { motion } from "framer-motion";
import { CyberButton } from "../ui/CyberButton";
import { Home, Users } from "lucide-react";

export function FinaleOverlay({ onReset }: { onReset: () => void }) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="absolute inset-0 flex flex-col items-center justify-center p-6 z-10 pointer-events-none bg-black/40 backdrop-blur-sm"
    >
      <div className="pointer-events-auto text-center flex flex-col items-center glass-panel p-12 rounded-3xl max-w-2xl">
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", damping: 15, delay: 0.2 }}
          className="w-24 h-24 rounded-full border-4 border-white flex items-center justify-center mb-8 shadow-[0_0_30px_rgba(255,255,255,0.1)]"
        >
          <Users className="w-12 h-12 text-white" />
        </motion.div>

        <motion.h1 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-4xl md:text-5xl font-display font-black text-white mb-4 neon-text"
        >
          You're all set!
        </motion.h1>
        
        <motion.p 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="text-lg text-white/80 mb-8 font-sans"
        >
          You've found your community. Welcome home.
        </motion.p>

        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1 }}
          className="flex gap-4 w-full justify-center"
        >
          <CyberButton onClick={onReset} className="flex-1">
            <Home className="w-4 h-4 mr-2" /> Start Over
          </CyberButton>
        </motion.div>
      </div>
    </motion.div>
  );
}
