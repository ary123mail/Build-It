import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import React from "react";

interface CyberButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  isLoading?: boolean;
  glow?: boolean;
}

export function CyberButton({
  children,
  variant = "primary",
  isLoading,
  glow = false,
  className = "",
  ...props
}: CyberButtonProps) {
  const baseClasses = "relative px-6 py-3 font-display tracking-widest font-bold uppercase overflow-hidden transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed group rounded-lg";
  
  const variants = {
    primary: "text-white border border-white/40 bg-transparent hover:bg-white/10 hover:border-white",
    secondary: "text-gray-400 border border-gray-600 bg-transparent hover:bg-white/5 hover:text-white hover:border-gray-400",
    danger: "text-white border border-white/40 bg-transparent hover:bg-white/10 hover:border-white",
    ghost: "text-foreground border border-transparent hover:border-white/20 hover:bg-white/5",
  };

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`${baseClasses} ${variants[variant]} ${className}`}
      {...props}
    >
      <span className="relative z-10 flex items-center justify-center gap-2">
        {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
        {children}
      </span>
    </motion.button>
  );
}
