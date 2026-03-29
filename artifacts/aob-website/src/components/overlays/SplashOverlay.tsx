import { motion } from "framer-motion";
import { CyberButton } from "../ui/CyberButton";
import { Home } from "lucide-react";

export function SplashOverlay({ onNext }: { onNext: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 flex flex-col items-center justify-between p-10 z-10 pointer-events-none"
    >
      {/* Title — sits in the upper third, above the globe */}
      <motion.div
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5, duration: 1 }}
        className="pointer-events-auto text-center mt-8"
      >
        <Home className="w-12 h-12 text-white mx-auto mb-3" />
        <h1 className="text-5xl md:text-7xl font-display font-black text-white tracking-tighter">
          WELCOME<br />HOME
        </h1>
        <p className="mt-3 text-lg font-sans text-white/70 tracking-widest uppercase">
          Find your true place
        </p>
      </motion.div>

      {/* Spacer so globe has room in the middle */}
      <div />

      {/* Button — anchored to the bottom, below the globe */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.5 }}
        className="pointer-events-auto mb-6"
      >
        <CyberButton onClick={onNext} className="text-lg px-10 py-4">
          Get Started
        </CyberButton>
      </motion.div>
    </motion.div>
  );
}
