import React from "react";
import { Lock, Sparkles } from "lucide-react";
import OfficialWritingTestsBank from "./OfficialWritingTestsBank";
import OfficialSpeakingTestsBank from "./OfficialSpeakingTestsBank";
import OfficialVocabTestsBank from "./OfficialVocabTestsBank";

interface PracticeStationProps {
  activeNav: string; // e.g. "practice_writing", "practice_speaking", "practice_vocab"
  isPremium?: boolean;
  onUpgradeClick?: () => void;
}

export default function PracticeStation({ activeNav, isPremium, onUpgradeClick }: PracticeStationProps) {
  if (!isPremium) {
    return (
      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-8 md:p-12 text-center max-w-3xl mx-auto my-8 shadow-sm space-y-6">
        <div className="h-16 w-16 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-2xl flex items-center justify-center mx-auto border border-amber-500/20">
          <Lock className="h-8 w-8" />
        </div>
        <div className="space-y-2">
          <span className="text-xs font-mono font-extrabold uppercase tracking-widest text-amber-600 dark:text-amber-400 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
            PREMIUM FEATURE LOCKED
          </span>
          <h3 className="font-serif text-2xl font-black text-stone-900 dark:text-stone-100">
            Resource Station Assets Locked
          </h3>
          <p className="text-sm text-stone-600 dark:text-stone-400 font-serif leading-relaxed max-w-lg mx-auto">
            Resources are locked for Free members. Upgrade to Premium Pass to unlock Writing Practice Tests, Speaking Practice Tests, and 2500 IELTS Vocabulary Resources.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={onUpgradeClick}
            className="px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer inline-flex items-center gap-2"
          >
            <Sparkles className="h-4 w-4" />
            <span>Upgrade to Unlock Resources</span>
          </button>
        </div>
      </div>
    );
  }

  // Extract category key from nav ID (e.g. "practice_writing" -> "writing", "practice_vocab" -> "vocab")
  const categoryKey = activeNav.replace("practice_", "").replace("resources_", "");

  // ================= WRITING MODULE (100 WRITING TESTS PDF) =================
  if (categoryKey === "writing") {
    return (
      <div className="w-full animate-fade-in">
        <OfficialWritingTestsBank />
      </div>
    );
  }

  // ================= SPEAKING MODULE (100 SPEAKING TESTS PDF) =================
  if (categoryKey === "speaking") {
    return (
      <div className="w-full animate-fade-in">
        <OfficialSpeakingTestsBank />
      </div>
    );
  }

  // ================= VOCAB RESOURCES (2500 IELTS VOCABULARY PDF) =================
  if (categoryKey === "vocab" || categoryKey === "vocabulary") {
    return (
      <div className="w-full animate-fade-in">
        <OfficialVocabTestsBank />
      </div>
    );
  }

  // Fallback to Vocab Resources
  return (
    <div className="w-full animate-fade-in">
      <OfficialVocabTestsBank />
    </div>
  );
}
