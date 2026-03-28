import { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, ArrowRight, CornerDownLeft } from "lucide-react";

export interface ProfileAnswers {
  interests: string;
  lifeStage: string;
  vibe: string;
  culturalBackground: string;
  passions: string;
}

interface Props {
  onNext: (answers: ProfileAnswers) => void;
  userName?: string;
}

const STEPS = [
  {
    key: "interests",
    question: (name: string) =>
      name ? `Hey ${name}! 👋 What are your primary interests?` : `Hey there! 👋 What are your primary interests?`,
    placeholder: "e.g. cooking, hiking, live music, tech…",
    chips: ["Cooking", "Hiking", "Sports", "Art", "Music", "Reading", "Gaming", "Travel", "Fitness", "Film", "Nature", "Photography"],
  },
  {
    key: "lifeStage",
    question: () => "What's your current life stage?",
    placeholder: "Describe where you are in life…",
    chips: ["Solo / Single", "Partnered", "Family with Kids", "Empty Nester", "Student", "Retired"],
  },
  {
    key: "vibe",
    question: () => "What's your vibe like?",
    placeholder: "How would others describe you…",
    chips: ["Introvert (Quiet)", "Ambivert (Mixed)", "Extrovert (Social)", "Homebody", "Adventurer", "Creative soul"],
  },
  {
    key: "culturalBackground",
    question: () => "What's your cultural background?",
    placeholder: "Your heritage, ethnicity, or cultural roots…",
    chips: ["South Asian 🇮🇳", "East Asian 🇨🇳", "Southeast Asian 🌏", "Middle Eastern 🌙", "African 🌍", "Latino / Hispanic 🌮", "European 🇪🇺", "Caribbean 🌴", "North American 🇨🇦", "Mixed / Other 🌐"],
  },
  {
    key: "passions",
    question: () => "Last one — what are you most passionate about?",
    placeholder: "Specific hobbies, cultural practices, creative outlets…",
    chips: ["Classical dance", "Bollywood / Latin dance", "Cooking traditional food", "Music & instruments", "Sports & fitness", "Visual arts", "Spirituality & faith", "Language learning", "Film & storytelling", "Gaming"],
  },
];

function Starfield() {
  const stars = useMemo(() =>
    Array.from({ length: 120 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 2 + 0.4,
      opacity: Math.random() * 0.7 + 0.15,
      dur: Math.random() * 5 + 2,
    })), []
  );
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {stars.map((s) => (
        <motion.div
          key={s.id}
          className="absolute rounded-full bg-white"
          style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size }}
          animate={{ opacity: [s.opacity, s.opacity * 0.15, s.opacity] }}
          transition={{ duration: s.dur, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}

const warpVariants = {
  enter: { opacity: 0, y: 60, scale: 0.92, filter: "blur(8px)" },
  center: { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
  exit: { opacity: 0, y: -80, scale: 1.06, filter: "blur(10px)", transition: { duration: 0.4, ease: [0.55, 0, 1, 0.45] } },
};

export function ProfileOverlay({ onNext, userName = "" }: Props) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>(["", "", "", "", ""]);
  const [inputVal, setInputVal] = useState("");
  const [showTyping, setShowTyping] = useState(true);
  const [questionVisible, setQuestionVisible] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const currentStep = STEPS[step];

  useEffect(() => {
    setShowTyping(true);
    setQuestionVisible(false);
    setInputVal("");
    const t = setTimeout(() => {
      setShowTyping(false);
      setQuestionVisible(true);
      setTimeout(() => inputRef.current?.focus(), 300);
    }, 1100);
    return () => clearTimeout(t);
  }, [step]);

  const commitAnswer = (val: string) => {
    const trimmed = val.trim();
    if (!trimmed) return;
    const next = answers.map((a, i) => (i === step ? trimmed : a));
    setAnswers(next);
    if (step < STEPS.length - 1) {
      setStep((s) => s + 1);
    } else {
      onNext({
        interests: next[0],
        lifeStage: next[1],
        vibe: next[2],
        culturalBackground: next[3],
        passions: next[4],
      });
    }
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") commitAnswer(inputVal);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 flex items-center justify-center z-10 p-4"
    >
      <Starfield />

      <div className="relative w-full max-w-lg flex flex-col gap-6">
        <div className="flex justify-center gap-2">
          {STEPS.map((_, i) => (
            <motion.div
              key={i}
              className="rounded-full"
              animate={{
                width: i === step ? 24 : 6,
                backgroundColor: i < step ? "#a78bfa" : i === step ? "#ffffff" : "rgba(255,255,255,0.2)",
              }}
              style={{ height: 6 }}
              transition={{ duration: 0.4 }}
            />
          ))}
        </div>

        <div className="min-h-[80px] flex items-end gap-3">
          <div className="w-9 h-9 rounded-full shrink-0 border border-white/20 bg-white/5 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-violet-300" />
          </div>

          <AnimatePresence mode="wait">
            {showTyping && (
              <motion.div
                key="typing"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white/8 border border-white/10 rounded-2xl rounded-bl-sm px-5 py-3.5 flex gap-1.5 items-center"
              >
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="w-1.5 h-1.5 rounded-full bg-white/50"
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                  />
                ))}
              </motion.div>
            )}

            {questionVisible && (
              <motion.div
                key={`q-${step}`}
                variants={warpVariants}
                initial="enter"
                animate="center"
                exit="exit"
                className="bg-white/8 border border-white/10 backdrop-blur-sm rounded-2xl rounded-bl-sm px-5 py-3.5"
              >
                <p className="text-white font-sans text-base leading-snug">
                  {currentStep.question(userName)}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <AnimatePresence mode="wait">
          {questionVisible && (
            <motion.div
              key={`input-${step}`}
              variants={warpVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="space-y-4"
            >
              <div className="relative">
                <input
                  ref={inputRef}
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  onKeyDown={handleKey}
                  placeholder={currentStep.placeholder}
                  className="w-full bg-white/5 border border-white/15 rounded-2xl pl-5 pr-14 py-4 text-white text-sm placeholder:text-white/25 focus:outline-none focus:border-white/35 font-sans transition-colors"
                />
                <button
                  onClick={() => commitAnswer(inputVal)}
                  disabled={!inputVal.trim()}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-30 flex items-center justify-center transition-all"
                >
                  <CornerDownLeft className="w-4 h-4 text-white" />
                </button>
              </div>

              <div>
                <p className="text-white/55 text-xs font-mono uppercase tracking-widest mb-3 text-center">
                  or pick one
                </p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {currentStep.chips.map((chip) => (
                    <motion.button
                      key={chip}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => commitAnswer(chip)}
                      className="px-3.5 py-1.5 rounded-full border border-white/40 bg-white/12 hover:bg-white/25 hover:border-white/70 text-white text-xs font-sans transition-all shadow-sm"
                    >
                      {chip}
                    </motion.button>
                  ))}
                </div>
              </div>

              {step === STEPS.length - 1 && (
                <div className="text-center">
                  <button
                    onClick={() => commitAnswer("Various")}
                    className="text-white/25 text-xs font-sans hover:text-white/50 transition-colors flex items-center gap-1 mx-auto"
                  >
                    Skip for now <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
