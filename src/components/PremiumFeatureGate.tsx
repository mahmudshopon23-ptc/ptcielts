import React from "react";
import { Crown, Sparkles, Check, ArrowRight, ShieldCheck, Lock } from "lucide-react";

interface PremiumFeatureGateProps {
  title: string;
  badge?: string;
  description: string;
  features: string[];
  icon: React.ReactNode;
  onUpgrade: () => void;
  onViewPlans: () => void;
  onBackToDashboard: () => void;
}

export default function PremiumFeatureGate({
  title,
  badge = "PREMIUM FEATURE",
  description,
  features,
  icon,
  onUpgrade,
  onViewPlans,
  onBackToDashboard
}: PremiumFeatureGateProps) {
  return (
    <div className="w-full max-w-4xl mx-auto py-8 sm:py-12 px-4 animate-in fade-in duration-300">
      <div className="relative rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-8 sm:p-12 shadow-2xl overflow-hidden text-center">
        
        {/* Ambient Top Glow */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-48 bg-gradient-to-b from-amber-500/20 via-blue-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-2xl mx-auto space-y-6">
          
          {/* Top Lock & Crown Badge */}
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 text-xs font-bold font-mono uppercase tracking-wider shadow-2xs">
            <Crown className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>{badge}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
          </div>

          {/* Icon Medallion */}
          <div className="relative inline-flex items-center justify-center">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-amber-100 to-amber-50 dark:from-amber-950/80 dark:to-slate-850 border border-amber-200/80 dark:border-amber-800/80 flex items-center justify-center shadow-lg text-amber-600 dark:text-amber-400">
              {icon}
            </div>
            <div className="absolute -bottom-2 -right-2 p-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-slate-700 dark:text-slate-300">
              <Lock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            </div>
          </div>

          {/* Heading */}
          <div className="space-y-2.5">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight font-serif">
              {title}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl mx-auto">
              {description}
            </p>
          </div>

          {/* Feature Highlights Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-left">
            {features.map((feature, idx) => (
              <div 
                key={idx}
                className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-850/80 border border-slate-200/80 dark:border-slate-800 flex items-center space-x-2.5"
              >
                <div className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-snug">
                  {feature}
                </span>
              </div>
            ))}
          </div>

          {/* Action CTAs */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={onUpgrade}
              className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 hover:from-amber-600 hover:to-amber-800 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/25 flex items-center justify-center space-x-2 cursor-pointer transition active:scale-[0.98]"
            >
              <Crown className="w-4 h-4 text-slate-950 fill-current" />
              <span>প্রিমিয়াম আনলক করুন (Unlock Premium)</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onViewPlans}
              className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 font-bold text-sm border border-slate-200 dark:border-slate-700 shadow-2xs flex items-center justify-center space-x-2 cursor-pointer transition"
            >
              <span>সব প্ল্যান দেখুন (View Plans)</span>
            </button>
          </div>

          {/* Back Link */}
          <div className="pt-2">
            <button
              type="button"
              onClick={onBackToDashboard}
              className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition cursor-pointer"
            >
              ← ড্যাশবোর্ডে ফিরে যান (Back to Dashboard)
            </button>
          </div>

          {/* Secure Trust Badge */}
          <div className="pt-4 flex items-center justify-center space-x-2 text-[11px] text-slate-400 dark:text-slate-500 border-t border-slate-100 dark:border-slate-800/80">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>অফিসিয়াল bKash মার্চেন্ট ভেরিফায়েড ইনস্ট্যান্ট অ্যাক্টিভেশন</span>
          </div>

        </div>
      </div>
    </div>
  );
}
