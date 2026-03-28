import { motion } from "framer-motion";
import { CyberButton } from "../ui/CyberButton";
import { Home } from "lucide-react";

export function SplashOverlay({ onNext }: { onNext: () => void }) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 flex flex-col items-center justify-center p-6 z-10 pointer-events-none"
    >
      <div className="pointer-events-auto text-center flex flex-col items-center">
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 1 }}
          className="mb-8"
        >
          <Home className="w-16 h-16 text-white mx-auto mb-4" />
          <h1 className="text-5xl md:text-7xl font-display font-black text-white tracking-tighter">
            WELCOME<br/>HOME
          </h1>
          <p className="mt-4 text-xl font-sans text-white/80 tracking-widest uppercase">
            Find your people in your new neighborhood
          </p>
        </motion.div>

        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 1.5, duration: 0.5 }}
        >
          <CyberButton onClick={onNext} className="text-lg px-10 py-4">
            Get Started
          </CyberButton>
        </motion.div>
      </div>
    </motion.div>
  );
}
