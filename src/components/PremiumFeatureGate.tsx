import React from "react";
import { Crown, Sparkles, ArrowRight, Lock } from "lucide-react";

interface PremiumFeatureGateProps {
  title: string;
  badge?: string;
  description?: string;
  features?: string[];
  icon?: React.ReactNode;
  onUpgrade: () => void;
  onBackToDashboard: () => void;
}

export default function PremiumFeatureGate({
  title,
  badge = "PRO FEATURE",
  description = "This feature requires an active Premium subscription. Upgrade to access full diagnostic analytics and personalized tools.",
  onUpgrade,
  onBackToDashboard
}: PremiumFeatureGateProps) {
  return (
    <div className="w-full min-h-[70vh] flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-6 sm:p-8 shadow-xl text-center overflow-hidden">
        
        {/* Subtle Ambient Glow */}
        <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-48 h-24 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 space-y-4">
          
          {/* Lock Medallion */}
          <div className="inline-flex h-12 w-12 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/80 items-center justify-center text-amber-600 dark:text-amber-400 mx-auto shadow-2xs">
            <Lock className="w-6 h-6 stroke-[2.2]" />
          </div>

          {/* Badge & Title */}
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 text-[10px] font-mono font-bold uppercase tracking-wider">
              <Crown className="w-3 h-3" />
              <span>{badge}</span>
            </div>

            <h3 className="text-xl font-bold font-serif text-stone-900 dark:text-white tracking-tight">
              {title}
            </h3>

            <p className="text-xs text-stone-500 dark:text-stone-400 max-w-xs mx-auto leading-relaxed">
              {description}
            </p>
          </div>

          {/* Action CTA: Upgrade Now ONLY */}
          <div className="pt-2 flex flex-col gap-2">
            <button
              type="button"
              onClick={onUpgrade}
              className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-md flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Upgrade Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Back link */}
          <div className="pt-1">
            <button
              type="button"
              onClick={onBackToDashboard}
              className="text-[11px] text-stone-400 hover:text-blue-600 dark:hover:text-blue-400 transition cursor-pointer"
            >
              ← Back to Dashboard
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
