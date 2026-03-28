import React from "react";
import { motion } from "framer-motion";

interface CyberInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: React.ReactNode;
}

export const CyberInput = React.forwardRef<HTMLInputElement, CyberInputProps>(
  ({ label, icon, className = "", ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1 w-full">
        <label className="text-xs font-display text-white/70 tracking-wider uppercase">
          {label}
        </label>
        <div className="relative group">
          {icon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50 group-focus-within:text-white transition-colors">
              {icon}
            </div>
          )}
          <input
            ref={ref}
            className={`
              w-full bg-white/5 border border-white/20 rounded-lg px-4 py-3
              text-white placeholder:text-white/40 font-sans
              focus:outline-none focus:border-white/50
              transition-all duration-300 backdrop-blur-sm
              ${icon ? "pl-10" : ""}
              ${className}
            `}
            {...props}
          />
        </div>
      </div>
    );
  }
);

CyberInput.displayName = "CyberInput";
