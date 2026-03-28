import { motion, AnimatePresence } from "framer-motion";
import { CyberButton } from "../ui/CyberButton";
import { CyberInput } from "../ui/CyberInput";
import { MapPin, User, Calendar, Loader2, Search } from "lucide-react";
import { useState, useRef } from "react";
import type { GeoLocation } from "@/hooks/use-geocode";
import { useAddressSearch } from "@/hooks/use-address-search";

interface ZipInputOverlayProps {
  onNext: () => void;
  onLocation: (loc: GeoLocation) => void;
  onName?: (name: string) => void;
}

export function ZipInputOverlay({ onNext, onLocation, onName }: ZipInputOverlayProps) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<GeoLocation | null>(null);
  const [name, setName] = useState("");
  const [moveIn, setMoveIn] = useState("");
  const [error, setError] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const { suggestions, searching, search, clear } = useAddressSearch();
  const inputRef = useRef<HTMLInputElement>(null);

  const handleAddressChange = (val: string) => {
    setQuery(val);
    setSelected(null);
    setError("");
    setShowSuggestions(true);
    search(val);
  };

  const handleSelect = (suggestion: { shortName: string; loc: GeoLocation }) => {
    setQuery(suggestion.shortName);
    setSelected(suggestion.loc);
    setShowSuggestions(false);
    clear();
    setError("");
  };

  const handleSubmit = () => {
    if (!selected) {
      setError("Please select an address from the suggestions.");
      return;
    }
    onLocation(selected);
    if (onName && name.trim()) onName(name.trim());
    onNext();
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      className="absolute inset-y-0 right-0 w-full md:w-[420px] flex flex-col justify-center z-10"
    >
      <div className="h-full flex flex-col justify-center p-8 bg-black/70 backdrop-blur-md border-l border-white/10">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-1">Where are you moving?</h2>
          <p className="text-white/50 text-sm">We'll show you your real neighborhood on the map.</p>
        </div>

        <div className="space-y-5">

          {/* Address autocomplete */}
          <div className="relative">
            <label className="block text-xs font-mono uppercase tracking-widest text-white/40 mb-2">
              Address
            </label>
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none" />
              {searching && (
                <Loader2 className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 animate-spin" />
              )}
              {selected && !searching && (
                <MapPin className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-green-400" />
              )}
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => handleAddressChange(e.target.value)}
                onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                placeholder="Start typing your address…"
                autoComplete="off"
                className="w-full bg-black/40 border border-white/15 rounded-xl pl-10 pr-10 py-3 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-white/40 font-sans"
              />
            </div>

            {/* Suggestion dropdown */}
            <AnimatePresence>
              {showSuggestions && suggestions.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="absolute left-0 right-0 mt-1 z-50 rounded-xl overflow-hidden border border-white/10 bg-black/90 backdrop-blur-xl shadow-2xl"
                >
                  {suggestions.map((s, i) => (
                    <button
                      key={i}
                      onMouseDown={() => handleSelect(s)}
                      className="w-full text-left px-4 py-3 text-sm font-sans text-white/80 hover:bg-white/10 hover:text-white border-b border-white/5 last:border-0 transition-colors flex items-start gap-3"
                    >
                      <MapPin className="w-3.5 h-3.5 text-white/30 mt-0.5 shrink-0" />
                      <span className="truncate">{s.shortName}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            {error && (
              <p className="text-red-400 text-xs mt-2">{error}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <CyberInput
              label="First Name"
              placeholder="Your name"
              icon={<User className="w-4 h-4" />}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <CyberInput
              label="Move-in Date"
              placeholder="MM/YYYY"
              icon={<Calendar className="w-4 h-4" />}
              value={moveIn}
              onChange={(e) => setMoveIn(e.target.value)}
            />
          </div>

          <div className="pt-4">
            <CyberButton
              onClick={handleSubmit}
              className="w-full"
              disabled={!selected}
            >
              Show My Neighborhood
            </CyberButton>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
