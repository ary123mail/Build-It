import { useState } from "react";
import { motion } from "framer-motion";
import { UserCircle, ChevronLeft, Save, RefreshCw } from "lucide-react";
import { CyberButton } from "@/components/ui/CyberButton";

interface Profile {
  name: string;
  zip: string;
  bio: string;
  interests: string[];
  language: string;
}

interface Props {
  onBack: () => void;
  profile: Profile;
  onSave: (p: Profile) => void;
}

const INTERESTS = ["Dogs", "Gardening", "Yoga", "Music", "Cooking", "Reading", "Running", "Art", "Tech", "Family", "Coffee", "Travel"];
const LANGUAGES = ["English", "Spanish", "French", "Mandarin", "Arabic", "Portuguese", "Hindi"];

export function EditProfile({ onBack, profile, onSave }: Props) {
  const [form, setForm] = useState<Profile>({ ...profile });
  const [saved, setSaved] = useState(false);

  const toggleInterest = (i: string) => {
    setForm((f) => ({
      ...f,
      interests: f.interests.includes(i) ? f.interests.filter((x) => x !== i) : [...f.interests, i],
    }));
  };

  const handleSave = () => {
    onSave(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 30 }}
      className="absolute inset-y-0 right-0 w-full md:w-[480px] z-10 flex flex-col"
    >
      <div className="glass-panel m-4 mt-6 rounded-2xl flex-1 overflow-hidden flex flex-col">
        <div className="p-4 border-b border-white/10 flex items-center gap-3">
          <button onClick={onBack} className="text-white/60 hover:text-white"><ChevronLeft className="w-5 h-5" /></button>
          <UserCircle className="w-5 h-5 text-white/60" />
          <h3 className="text-white font-display text-lg">Edit Profile</h3>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-5 custom-scrollbar">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-white/10 border-2 border-white/20 flex items-center justify-center text-2xl font-display text-white">
              {form.name ? form.name[0].toUpperCase() : "?"}
            </div>
            <div>
              <p className="text-white font-sans font-medium">{form.name || "Your Name"}</p>
              <p className="text-white/40 text-xs">ZIP {form.zip}</p>
            </div>
          </div>

          <div>
            <label className="text-white/60 text-xs uppercase tracking-widest font-sans block mb-2">Display Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Your name"
              className="w-full bg-black/40 border border-white/20 rounded-xl px-4 py-3 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-white/50 font-sans"
            />
          </div>

          <div>
            <label className="text-white/60 text-xs uppercase tracking-widest font-sans block mb-2">ZIP Code</label>
            <input
              value={form.zip}
              onChange={(e) => setForm((f) => ({ ...f, zip: e.target.value }))}
              placeholder="e.g. 10001"
              className="w-full bg-black/40 border border-white/20 rounded-xl px-4 py-3 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-white/50 font-mono"
            />
          </div>

          <div>
            <label className="text-white/60 text-xs uppercase tracking-widest font-sans block mb-2">Bio</label>
            <textarea
              value={form.bio}
              onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
              placeholder="Tell your neighbours a bit about you..."
              rows={3}
              className="w-full bg-black/40 border border-white/20 rounded-xl px-4 py-3 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-white/50 font-sans resize-none"
            />
          </div>

          <div>
            <label className="text-white/60 text-xs uppercase tracking-widest font-sans block mb-2">Language</label>
            <select
              value={form.language}
              onChange={(e) => setForm((f) => ({ ...f, language: e.target.value }))}
              className="w-full bg-black/40 border border-white/20 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-white/50 font-sans"
            >
              {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>

          <div>
            <label className="text-white/60 text-xs uppercase tracking-widest font-sans block mb-2">Interests</label>
            <div className="flex flex-wrap gap-2">
              {INTERESTS.map((i) => (
                <button
                  key={i}
                  onClick={() => toggleInterest(i)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-all font-sans ${form.interests.includes(i) ? "border-white/60 text-white bg-white/10" : "border-white/15 text-white/40 hover:border-white/30"}`}
                >
                  {i}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-white/5 border border-white/10 p-3">
            <div className="flex items-center gap-2 mb-1">
              <RefreshCw className="w-4 h-4 text-white/40" />
              <p className="text-white/60 text-xs font-sans font-medium">AI Recalibration</p>
            </div>
            <p className="text-white/40 text-xs font-sans">Saving your profile will recalibrate all AI suggestions: matches, activities, groups, local essentials, and safety alerts.</p>
          </div>
        </div>

        <div className="p-4 border-t border-white/10">
          <CyberButton onClick={handleSave} className="w-full">
            {saved ? "✓ Profile Saved & AI Recalibrated" : <><Save className="w-4 h-4 mr-2 inline" /> Save Profile</>}
          </CyberButton>
        </div>
      </div>
    </motion.div>
  );
}
