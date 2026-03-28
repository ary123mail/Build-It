import { motion } from "framer-motion";
import { CyberButton } from "../ui/CyberButton";
import { Send, Sparkles } from "lucide-react";
import { useState, useEffect } from "react";

export function MessageOverlay({ onNext }: { onNext: () => void }) {
  const [message, setMessage] = useState("");
  const fullText = "Hi Sarah! I just moved to the neighborhood and noticed we both like hiking and fitness. Would you be open to exploring some local trails this weekend?";
  const [typingIndex, setTypingIndex] = useState(0);

  useEffect(() => {
    if (typingIndex < fullText.length) {
      const timeout = setTimeout(() => {
        setMessage(prev => prev + fullText[typingIndex]);
        setTypingIndex(prev => prev + 1);
      }, 30);
      return () => clearTimeout(timeout);
    }
  }, [typingIndex]);

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="absolute inset-0 flex items-center justify-center p-4 z-10"
    >
      <div className="glass-panel w-full max-w-lg rounded-2xl overflow-hidden">
        <div className="bg-white/5 p-4 border-b border-white/20 flex items-center justify-between">
           <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-black border border-white/30 overflow-hidden">
               <img src="/images/avatar-sarah.png" alt="Target" className="w-full h-full object-cover opacity-80" />
             </div>
             <div>
               <p className="text-xs text-white/70 font-display tracking-widest uppercase">Say hello to</p>
               <p className="font-bold text-white">Sarah Chen</p>
             </div>
           </div>
           <Sparkles className="text-white/50 w-6 h-6" />
        </div>
        
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-2 mb-2 text-xs text-white/70 font-display">
            <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
            AI ASSIST DRAFTING
          </div>
          <textarea 
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full h-32 bg-black/50 border border-white/30 rounded-lg p-4 text-white font-sans text-sm focus:outline-none focus:border-white/50 resize-none"
          />
          
          <div className="flex justify-end gap-4 pt-4">
            <CyberButton variant="ghost" onClick={onNext}>Skip</CyberButton>
            <CyberButton onClick={onNext}>
              <Send className="w-4 h-4 mr-2" /> Send Message
            </CyberButton>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
