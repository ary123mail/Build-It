import { motion } from "framer-motion";

export function NavigationDots({ currentStep, totalSteps, setStep }: { currentStep: number, totalSteps: number, setStep: (step: number) => void }) {
  return (
    <div className="absolute top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 bg-black/50 backdrop-blur-md px-6 py-3 rounded-full border border-white/20">
      {Array.from({ length: totalSteps }).map((_, i) => (
        <button 
          key={i} 
          onClick={() => setStep(i)}
          disabled={i > currentStep + 1}
          className="group relative focus:outline-none"
        >
          <motion.div 
            className={`h-2 rounded-full transition-all duration-300 ${
              i === currentStep 
                ? "w-8 bg-white shadow-[0_0_10px_rgba(255,255,255,0.5)]" 
                : i < currentStep 
                  ? "w-2 bg-white/50" 
                  : "w-2 bg-white/20"
            }`}
          />
        </button>
      ))}
    </div>
  );
}
