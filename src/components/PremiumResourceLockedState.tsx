import React from "react";
import { 
  Lock, 
  Sparkles, 
  CheckCircle2, 
  ArrowRight, 
  ShieldCheck, 
  Zap, 
  Crown,
  PenTool,
  Mic,
  BookMarked
} from "lucide-react";
import { motion } from "motion/react";

interface PremiumResourceLockedStateProps {
  activeNav: string;
  onUpgradeClick: () => void;
  onNavClick?: (navId: string) => void;
}

export default function PremiumResourceLockedState({
  activeNav,
  onUpgradeClick,
  onNavClick
}: PremiumResourceLockedStateProps) {
  
  const getResourceDetails = () => {
    switch (activeNav) {
      case "practice_writing":
        return {
          icon: PenTool,
          tag: "Official Writing Bank",
          title: "100 Official IELTS Writing Practice Tests",
          description: "Full repository of 100 Real Exam Cambridge & IDP Task 1 (Academic Reports & General Letters) and Task 2 Essay prompts with Band 9.0 model structures.",
          highlights: [
            "100 Complete Real Exam Writing Prompts (Task 1 & Task 2)",
            "Comprehensive Chart, Map, Process & Graph Analysis Guides",
            "High-Scoring Opinion, Discussion & Problem-Solution Essay Samples",
            "Lexical Resource & Complex Grammatical Collocation Toolkits"
          ]
        };
      case "practice_speaking":
        return {
          icon: Mic,
          tag: "Official Speaking Bank",
          title: "100 Official IELTS Speaking Practice Tests",
          description: "Full collection of 100 Official Speaking Tests covering Part 1 Warm-up, Part 2 Cue Cards with bullet points, and Part 3 In-depth Discussion topics.",
          highlights: [
            "100 Complete Real Exam Speaking Test Sets (Parts 1, 2 & 3)",
            "300+ Cue Card Topics with Band 8.5+ Idiomatic Expressions",
            "Part 3 Analytical Abstract Questions & Strategy Formulations",
            "Pronunciation, Fluency & Coherence Scoring Criteria Breakdowns"
          ]
        };
      case "practice_vocab":
      default:
        return {
          icon: BookMarked,
          tag: "Official Vocab Masterbank",
          title: "2,500 High-Yield Academic IELTS Vocabulary",
          description: "Exclusive curated collection of 2,500 high-frequency academic vocabulary words, synonyms, collocations, and contextual sentence templates.",
          highlights: [
            "2,500 Essential Band 7.5 to 9.0 Vocabulary & Phrases",
            "15+ High-Yield Academic Themes (Environment, AI, Society, Economy)",
            "Precision Collocations to eliminate Band 6 lexical repetition",
            "Direct Application in Writing Task 2 & Speaking Part 3 Answers"
          ]
        };
    }
  };

  const details = getResourceDetails();
  const IconComponent = details.icon;

  return (
    <div className="w-full min-h-[85vh] bg-white flex items-center justify-center p-6 sm:p-10 select-none">
      <motion.div 
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="max-w-2xl w-full bg-white rounded-3xl border border-slate-200/90 shadow-xl shadow-slate-100/70 p-8 sm:p-12 text-center relative overflow-hidden"
      >
        {/* Subtle Decorative Background Glow */}
        <div className="absolute -top-24 -right-24 w-60 h-60 bg-gradient-to-br from-amber-200/40 via-blue-200/20 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-60 h-60 bg-gradient-to-tr from-blue-200/30 via-amber-100/20 to-transparent rounded-full blur-3xl pointer-events-none" />

        {/* Icon & Lock Badge */}
        <div className="relative inline-flex items-center justify-center mb-6">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-500 via-amber-600 to-amber-700 p-0.5 shadow-lg shadow-amber-500/25 flex items-center justify-center text-white">
            <div className="w-full h-full bg-amber-50 rounded-[14px] flex items-center justify-center">
              <IconComponent className="h-9 w-9 text-amber-600" />
            </div>
          </div>
          <div className="absolute -bottom-2 -right-2 bg-slate-900 text-amber-400 p-2 rounded-xl shadow-md border border-amber-400/40">
            <Lock className="h-4 w-4" />
          </div>
        </div>

        {/* Tag & Title */}
        <div className="space-y-3 mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-mono font-bold uppercase tracking-wider">
            <Crown className="h-3.5 w-3.5 text-amber-600" />
            <span>Premium Subscriber Content</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-serif font-black text-slate-950 tracking-tight">
            {details.title}
          </h2>

          <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
            {details.description}
          </p>
        </div>

        {/* Syllabus / Highlights Card */}
        <div className="bg-slate-50/80 rounded-2xl border border-slate-200/80 p-5 mb-8 text-left space-y-2.5">
          <span className="text-[11px] font-mono font-extrabold uppercase tracking-wider text-slate-500 block mb-1">
            What's Included in this Premium Asset:
          </span>
          {details.highlights.map((highlight, index) => (
            <div key={index} className="flex items-start gap-2.5 text-xs text-slate-700 font-medium">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{highlight}</span>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onUpgradeClick}
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white text-sm font-bold shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Sparkles className="h-4 w-4 text-amber-300" />
            <span>Unlock All Resources with Subscription</span>
            <ArrowRight className="h-4 w-4" />
          </motion.button>

          {onNavClick && (
            <button
              onClick={() => onNavClick("subscription")}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold transition cursor-pointer"
            >
              View All Plans & Pricing
            </button>
          )}
        </div>

        {/* Trust & Guarantee Footnote */}
        <div className="mt-6 pt-6 border-t border-slate-100 flex flex-wrap items-center justify-center gap-4 text-[11px] font-mono text-slate-400">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            Instant PDF Access After Activation
          </span>
          <span>•</span>
          <span className="flex items-center gap-1.5">
            <Zap className="h-3.5 w-3.5 text-amber-500" />
            Includes 10 Full Mocks & AI Scoring
          </span>
        </div>

      </motion.div>
    </div>
  );
}
