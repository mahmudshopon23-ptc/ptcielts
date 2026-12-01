import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  ArrowRight, 
  Play, 
  Star, 
  Users, 
  HelpCircle, 
  CheckCircle2, 
  Award, 
  BookOpen, 
  PenTool, 
  Mic, 
  Volume2, 
  Layers, 
  ShieldCheck, 
  Check, 
  ChevronDown, 
  ChevronRight, 
  Mail, 
  Phone, 
  MapPin, 
  CreditCard, 
  Lock, 
  X, 
  Clock, 
  User, 
  TrendingUp,
  BarChart3,
  Globe,
  FileText,
  AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useSupabase } from "../context/SupabaseContext";
import SoftwareLogo from "./SoftwareLogo";
import StudentDeskRealImage from "./StudentDeskRealImage";

interface DashboardHomeProps {
  candidateName: string;
  historicalScores: any[];
  totalHighlightsCount: number;
  averageBand: string;
  mobileNumber?: string;
  targetBand?: string;
  examDate?: string;
  onNavClick: (id: string) => void;
  onSelectModule: (module: "reading" | "writing" | "listening" | "speaking" | "submission-desk" | "full-mock", testId: number) => void;
  isPremium: boolean;
  onUpgradeClick: (plan?: { id: string; name: string; price: number; duration: string }) => void;
  onOpenAuthModal?: () => void;
}

function DashboardHome({
  candidateName,
  historicalScores,
  totalHighlightsCount,
  averageBand,
  mobileNumber = "",
  targetBand = "7.5",
  examDate = "",
  onNavClick,
  onSelectModule,
  isPremium,
  onUpgradeClick,
  onOpenAuthModal,
}: DashboardHomeProps) {
  const { user } = useSupabase();
  const isLoggedIn = Boolean(user && !user.isAnonymous);

  const [showDemoModal, setShowDemoModal] = useState(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const faqItems = [
    {
      q: "How are band scores evaluated?",
      a: "Our scoring system calculates instant estimated band scores based on official public IELTS band descriptors. For Writing and Speaking, you receive structured rubric breakdowns with criteria feedback and model answers."
    },
    {
      q: "Do the mock tests look like the real exam?",
      a: "Our mock test interface matches the official computer-delivered IELTS exam format — featuring side-by-side reading passages, built-in text highlighters, audio controls, and strict countdown timers."
    },
    {
      q: "How does the Speaking module work?",
      a: "The Speaking module provides interactive voice prompts across Part 1, Part 2 cue cards, and Part 3 discussion. You record your audio responses directly, and receive instant rubric estimations and sample Band 9 transcripts."
    },
    {
      q: "Can I track my progress over time?",
      a: "Yes. Progress and completed tests are saved securely on this device (and synced to the cloud for signed-in accounts), with skill breakdowns and historical score tracking in your student dashboard."
    },
    {
      q: "Is there a free plan?",
      a: "Yes! You can start practicing for free immediately with full access to introductory mock test suites and sample skill stations."
    },
    {
      q: "Do you support both Academic and General Training?",
      a: "Our primary mock suites focus on Academic IELTS reading passages, graph data descriptions, and formal essays, which are also ideal for General Training candidates preparing for high band scores."
    }
  ];

  // Fast, lightweight Motion Container Animation Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.04,
        delayChildren: 0.01
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 12 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.25, ease: "easeOut" }
    }
  };

  return (
    <div className="-mx-4 sm:-mx-6 lg:-mx-8 -mt-6 sm:-mt-8 space-y-0 text-left font-sans select-none overflow-x-hidden relative">

      {/* AMBIENT GLOWING SPOTLIGHT (PURE CSS HARDWARE ACCELERATED) */}
      <div className="fixed top-1/4 left-1/2 -translate-x-1/2 pointer-events-none z-0 w-[500px] h-[500px] rounded-full bg-gradient-to-r from-blue-500/10 via-indigo-500/5 to-sky-400/10 blur-3xl opacity-70" />

      {/* 1. HERO SECTION (GOOGLE STITCH EXACT GRADIENT & ANIMATED STYLING) */}
      <section className="pt-16 pb-20 hero-gradient overflow-hidden relative">
        
        {/* Animated Background Floating Bubbles */}
        <motion.div 
          animate={{ y: [0, -20, 0], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-10 left-12 w-72 h-72 bg-blue-300/30 dark:bg-blue-900/20 rounded-full blur-3xl pointer-events-none"
        />
        <motion.div 
          animate={{ y: [0, 20, 0], opacity: [0.3, 0.7, 0.3] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-10 right-12 w-96 h-96 bg-indigo-300/30 dark:bg-indigo-900/20 rounded-full blur-3xl pointer-events-none"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          
          {/* AI-Powered Badge */}
          <motion.div 
            initial={{ opacity: 0, y: -15, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            whileHover={{ scale: 1.06, rotate: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 18 }}
            className="inline-flex items-center gap-2 bg-white/90 dark:bg-slate-850/90 backdrop-blur-md px-5 py-2.5 rounded-full shadow-md mb-8 border border-blue-100 dark:border-slate-750 cursor-pointer"
          >
            <motion.span 
              animate={{ rotate: [0, 15, -15, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="text-blue-600 dark:text-sky-400 text-lg"
            >
              ✨
            </motion.span>
            <span className="text-blue-600 dark:text-sky-400 font-bold text-sm font-sans tracking-wide">
              AI-Powered IELTS Exam Preparation
            </span>
          </motion.div>

          {/* Main Title Headline */}
          <motion.h1 
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, type: "spring" }}
            className="text-5xl sm:text-6xl md:text-7xl font-extrabold text-slate-900 dark:text-white mb-6 leading-tight font-serif tracking-tight"
          >
            Practice Like It's <motion.span 
              animate={{ color: ["#2563eb", "#38bdf8", "#4f46e5", "#2563eb"] }}
              transition={{ duration: 6, repeat: Infinity }}
              className="text-blue-600 dark:text-blue-400 inline-block"
            >
              Test Day
            </motion.span>
          </motion.h1>

          {/* Subtitle Paragraph */}
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-slate-600 dark:text-slate-300 text-lg sm:text-xl max-w-3xl mx-auto mb-10 leading-relaxed font-sans"
          >
            Master every IELTS skill with a authentic exam interface, instant estimated band scores using official band descriptors, and targeted diagnostic feedback. Practice. Transform. Conquer.
          </motion.p>

          {/* Action Buttons */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row justify-center items-center gap-4 mb-14"
          >
            <motion.button 
              whileHover={{ scale: 1.05, y: -3, boxShadow: "0 20px 30px -10px rgba(37, 99, 235, 0.4)" }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onNavClick("mock_full")}
              className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all shadow-xl shadow-blue-200 dark:shadow-none cursor-pointer"
              id="start-free-practice-hero-btn"
            >
              <span>Start Free Practice</span>
              <motion.div
                animate={{ x: [0, 5, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
              >
                <ArrowRight className="w-5 h-5" />
              </motion.div>
            </motion.button>

            <motion.button 
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowDemoModal(true)}
              className="w-full sm:w-auto bg-white/70 dark:bg-slate-800/80 backdrop-blur-md border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 px-8 py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 hover:bg-white dark:hover:bg-slate-800 transition cursor-pointer shadow-md"
              id="watch-demo-hero-btn"
            >
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Play className="w-5 h-5 text-blue-600 dark:text-sky-400 fill-current" />
              </motion.div>
              <span>Watch Demo</span>
            </motion.button>
          </motion.div>

          {/* Student Ratings */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="flex flex-col items-center gap-2"
          >
            <div className="flex text-amber-400 space-x-1.5">
              {[...Array(5)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.4 + i * 0.08, type: "spring", stiffness: 300 }}
                  whileHover={{ rotate: 18, scale: 1.3 }}
                >
                  <Star className="w-5 h-5 fill-current text-amber-400 cursor-pointer" />
                </motion.div>
              ))}
            </div>
            <div className="text-slate-600 dark:text-slate-300 font-medium text-sm">
              <span className="font-bold text-slate-900 dark:text-white">4.9/5</span> from students
            </div>
          </motion.div>

        </div>
      </section>

      {/* 2. STATS SECTION (FLOATING SCORE CARD & 4 GRID CARDS) */}
      <section className="pb-20 bg-white/50 dark:bg-slate-900/50 relative">
        
        {/* Floating Before / After Improvement Card */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          whileHover={{ y: -6, scale: 1.01 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          className="max-w-5xl mx-auto px-4 -mt-10 mb-20 relative z-20 cursor-pointer"
        >
          <div className="bg-white/95 dark:bg-slate-850/95 backdrop-blur-md rounded-3xl shadow-2xl p-6 sm:p-8 border border-slate-100 dark:border-slate-800 flex flex-col md:flex-row items-center divide-y md:divide-y-0 md:divide-x divide-slate-100 dark:divide-slate-800">
            <div className="w-full md:w-1/2 p-4 sm:p-6 text-center md:text-left">
              <p className="text-slate-400 dark:text-slate-450 text-sm font-medium mb-1 uppercase tracking-wider font-mono">
                Average score improvement
              </p>
              <h3 className="text-blue-600 dark:text-sky-400 text-4xl sm:text-5xl font-black mb-1 font-serif tracking-tight">
                +1.5 Bands
              </h3>
              <p className="text-slate-400 dark:text-slate-500 text-xs italic">
                after 30 days of consistent practice
              </p>
            </div>
            <div className="w-full md:w-1/2 p-4 sm:p-6 flex items-center justify-center gap-6 sm:gap-10">
              <div className="text-center">
                <p className="text-[12px] sm:text-xs text-slate-400 font-mono font-bold tracking-widest uppercase mb-1">BEFORE</p>
                <span className="text-4xl sm:text-5xl font-black text-slate-700 dark:text-slate-300 font-mono">5.5</span>
              </div>
              <motion.div
                animate={{ x: [0, 8, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
              >
                <ArrowRight className="w-8 h-8 text-blue-500 dark:text-sky-400 shrink-0" />
              </motion.div>
              <div className="text-center">
                <p className="text-[12px] sm:text-xs text-blue-600 dark:text-sky-400 font-mono font-bold tracking-widest uppercase mb-1">AFTER</p>
                <span className="text-4xl sm:text-5xl font-black text-blue-600 dark:text-sky-400 font-mono">7.0</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* 4 Stats Grid Cards */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            
            <motion.div 
              variants={itemVariants}
              whileHover={{ y: -8, scale: 1.03, boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.08)" }}
              className="bg-white dark:bg-slate-850 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xs transition cursor-pointer"
            >
              <motion.div 
                whileHover={{ rotate: 12, scale: 1.15 }}
                className="bg-blue-600/10 dark:bg-blue-950 w-12 h-12 rounded-2xl flex items-center justify-center text-blue-600 dark:text-sky-400 mb-6"
              >
                <Users className="w-6 h-6" />
              </motion.div>
              <div className="text-4xl font-extrabold text-slate-900 dark:text-white mb-1 font-mono">20+</div>
              <div className="text-slate-500 dark:text-slate-400 font-medium text-sm">Active Students</div>
            </motion.div>

            <motion.div 
              variants={itemVariants}
              whileHover={{ y: -8, scale: 1.03, boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.08)" }}
              className="bg-white dark:bg-slate-850 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xs transition cursor-pointer"
            >
              <motion.div 
                whileHover={{ rotate: 12, scale: 1.15 }}
                className="bg-cyan-500/10 dark:bg-cyan-950 w-12 h-12 rounded-2xl flex items-center justify-center text-cyan-600 dark:text-cyan-400 mb-6"
              >
                <HelpCircle className="w-6 h-6" />
              </motion.div>
              <div className="text-4xl font-extrabold text-slate-900 dark:text-white mb-1 font-mono">400+</div>
              <div className="text-slate-500 dark:text-slate-400 font-medium text-sm">Practice Questions</div>
            </motion.div>

            <motion.div 
              variants={itemVariants}
              whileHover={{ y: -8, scale: 1.03, boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.08)" }}
              className="bg-white dark:bg-slate-850 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xs transition cursor-pointer"
            >
              <motion.div 
                whileHover={{ rotate: 12, scale: 1.15 }}
                className="bg-indigo-600/10 dark:bg-indigo-950 w-12 h-12 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-6"
              >
                <Layers className="w-6 h-6" />
              </motion.div>
              <div className="text-4xl font-extrabold text-slate-900 dark:text-white mb-1 font-mono">10</div>
              <div className="text-slate-500 dark:text-slate-400 font-medium text-sm">Full Mock Tests</div>
            </motion.div>

            <motion.div 
              variants={itemVariants}
              whileHover={{ y: -8, scale: 1.03, boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.08)" }}
              className="bg-white dark:bg-slate-850 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xs transition cursor-pointer"
            >
              <motion.div 
                whileHover={{ rotate: 12, scale: 1.15 }}
                className="bg-emerald-500/10 dark:bg-emerald-950 w-12 h-12 rounded-2xl flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-6"
              >
                <Award className="w-6 h-6" />
              </motion.div>
              <div className="text-4xl font-extrabold text-slate-900 dark:text-white mb-1 font-mono">94%</div>
              <div className="text-slate-500 dark:text-slate-400 font-medium text-sm">Success Rate</div>
            </motion.div>

          </motion.div>
        </div>
      </section>

      {/* 2.5 IELTS TEST MODULES GRID */}
      <section className="py-16 bg-slate-50/70 dark:bg-slate-950/60 border-t border-slate-100 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <p className="text-blue-600 dark:text-sky-400 font-mono font-bold uppercase tracking-widest text-xs mb-3">
              TEST MODULES
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mb-4 font-serif tracking-tight">
              Official IELTS Exam Stations
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
              Standardized examination stations conforming strictly to Cambridge, British Council, and IDP parameters.
            </p>
          </motion.div>

          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {/* 1. Full Mock Test */}
            <motion.div 
              variants={itemVariants}
              whileHover={{ y: -8, scale: 1.02 }}
              onClick={() => onNavClick("mock_full")}
              className="bg-white dark:bg-slate-850 p-7 rounded-3xl border border-slate-100 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 transition-all shadow-xs hover:shadow-lg cursor-pointer group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="bg-blue-600/10 dark:bg-blue-950/80 p-3 rounded-2xl text-blue-600 dark:text-sky-400 group-hover:scale-105 transition-transform">
                    <Layers className="w-6 h-6" />
                  </div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-blue-700 dark:text-sky-300 bg-blue-50 dark:bg-blue-950/60 px-2.5 py-1 rounded-full border border-blue-200/50 dark:border-blue-900/50">
                    10 Full Tests
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 font-serif group-hover:text-blue-600 dark:group-hover:text-sky-400 transition">
                  Full Mock Test
                </h3>
                <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm leading-relaxed mb-6">
                  Complete 3-hour computer-delivered simulation covering Listening, Reading, and Writing with authentic timers.
                </p>
              </div>
              <div className="flex items-center text-xs font-bold text-blue-600 dark:text-sky-400 group-hover:translate-x-1 transition-transform">
                <span>Start Full Mock</span>
                <ChevronRight className="w-4 h-4 ml-1" />
              </div>
            </motion.div>

            {/* 2. Listening Test */}
            <motion.div 
              variants={itemVariants}
              whileHover={{ y: -8, scale: 1.02 }}
              onClick={() => onNavClick("mock_listening")}
              className="bg-white dark:bg-slate-850 p-7 rounded-3xl border border-slate-100 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600 transition-all shadow-xs hover:shadow-lg cursor-pointer group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="bg-indigo-600/10 dark:bg-indigo-950/80 p-3 rounded-2xl text-indigo-600 dark:text-indigo-400 group-hover:scale-105 transition-transform">
                    <Volume2 className="w-6 h-6" />
                  </div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 rounded-full border border-indigo-200/50 dark:border-indigo-900/50">
                    Audio Desk
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 font-serif group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">
                  Listening Test
                </h3>
                <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm leading-relaxed mb-6">
                  High-fidelity British Council audio recordings, interactive question forms, and automatic band scoring.
                </p>
              </div>
              <div className="flex items-center text-xs font-bold text-indigo-600 dark:text-indigo-400 group-hover:translate-x-1 transition-transform">
                <span>Enter Listening Room</span>
                <ChevronRight className="w-4 h-4 ml-1" />
              </div>
            </motion.div>

            {/* 3. Reading Test */}
            <motion.div 
              variants={itemVariants}
              whileHover={{ y: -8, scale: 1.02 }}
              onClick={() => onNavClick("mock_reading")}
              className="bg-white dark:bg-slate-850 p-7 rounded-3xl border border-slate-100 dark:border-slate-800 hover:border-sky-400 dark:hover:border-sky-600 transition-all shadow-xs hover:shadow-lg cursor-pointer group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="bg-sky-600/10 dark:bg-sky-950/80 p-3 rounded-2xl text-sky-600 dark:text-sky-400 group-hover:scale-105 transition-transform">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/60 px-2.5 py-1 rounded-full border border-sky-200/50 dark:border-sky-900/50">
                    Split View
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 font-serif group-hover:text-sky-600 dark:group-hover:text-sky-400 transition">
                  Reading Test
                </h3>
                <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm leading-relaxed mb-6">
                  3 Academic passages, synchronized highlighters, digital sticky notes, and instant question navigation.
                </p>
              </div>
              <div className="flex items-center text-xs font-bold text-sky-600 dark:text-sky-400 group-hover:translate-x-1 transition-transform">
                <span>Enter Reading Desk</span>
                <ChevronRight className="w-4 h-4 ml-1" />
              </div>
            </motion.div>

            {/* 4. Writing Test */}
            <motion.div 
              variants={itemVariants}
              whileHover={{ y: -8, scale: 1.02 }}
              onClick={() => onNavClick("mock_writing")}
              className="bg-white dark:bg-slate-850 p-7 rounded-3xl border border-slate-100 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-600 transition-all shadow-xs hover:shadow-lg cursor-pointer group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="bg-emerald-600/10 dark:bg-emerald-950/80 p-3 rounded-2xl text-emerald-600 dark:text-emerald-400 group-hover:scale-105 transition-transform">
                    <PenTool className="w-6 h-6" />
                  </div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded-full border border-emerald-200/50 dark:border-emerald-900/50">
                    Task 1 &amp; 2
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 font-serif group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition">
                  Writing Test
                </h3>
                <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm leading-relaxed mb-6">
                  Live word counter, official rubric evaluation, sentence-level corrections, and band score predictions.
                </p>
              </div>
              <div className="flex items-center text-xs font-bold text-emerald-600 dark:text-emerald-400 group-hover:translate-x-1 transition-transform">
                <span>Start Writing Tasks</span>
                <ChevronRight className="w-4 h-4 ml-1" />
              </div>
            </motion.div>

            {/* 5. Speaking Test */}
            <motion.div 
              variants={itemVariants}
              whileHover={{ y: -8, scale: 1.02 }}
              onClick={() => onNavClick("mock_speaking")}
              className="bg-white dark:bg-slate-850 p-7 rounded-3xl border border-slate-100 dark:border-slate-800 hover:border-rose-400 dark:hover:border-rose-600 transition-all shadow-xs hover:shadow-lg cursor-pointer group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="bg-rose-600/10 dark:bg-rose-950/80 p-3 rounded-2xl text-rose-600 dark:text-rose-400 group-hover:scale-105 transition-transform">
                    <Mic className="w-6 h-6" />
                  </div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 px-2.5 py-1 rounded-full border border-rose-200/50 dark:border-rose-900/50">
                    Live Interview
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 font-serif group-hover:text-rose-600 dark:group-hover:text-rose-400 transition">
                  Speaking Test
                </h3>
                <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm leading-relaxed mb-6">
                  1-on-1 interview with AI British examiners Sarah, Eleanor &amp; Victoria across all 3 speaking parts.
                </p>
              </div>
              <div className="flex items-center text-xs font-bold text-rose-600 dark:text-rose-400 group-hover:translate-x-1 transition-transform">
                <span>Enter Speaking Room</span>
                <ChevronRight className="w-4 h-4 ml-1" />
              </div>
            </motion.div>

            {/* 6. ONE NEW MODULE CARD: Mistake Bank */}
            <motion.div 
              variants={itemVariants}
              whileHover={{ y: -8, scale: 1.02 }}
              onClick={() => onNavClick("mistake_bank")}
              className="bg-white dark:bg-slate-850 p-7 rounded-3xl border border-slate-100 dark:border-slate-800 hover:border-violet-400 dark:hover:border-violet-600 transition-all shadow-xs hover:shadow-lg cursor-pointer group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="bg-violet-600/10 dark:bg-violet-950/80 p-3 rounded-2xl text-violet-600 dark:text-violet-400 group-hover:scale-105 transition-transform">
                    <AlertCircle className="w-6 h-6 stroke-[2.2]" />
                  </div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300 bg-violet-50 dark:bg-violet-950/60 px-2.5 py-1 rounded-full border border-violet-200/50 dark:border-violet-900/50">
                    Diagnostic Vault
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 font-serif group-hover:text-violet-600 dark:group-hover:text-violet-400 transition flex items-center gap-2">
                  <span>Mistake Bank</span>
                  <span className="w-2 h-2 rounded-full bg-violet-500 animate-pulse" />
                </h3>
                <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm leading-relaxed mb-6 font-serif">
                  Automated diagnosis of incorrect answers, weak-topic pattern tracking, and personal recovery guidance across all 4 modules.
                </p>
              </div>
              <div className="flex items-center text-xs font-bold text-violet-600 dark:text-violet-400 group-hover:translate-x-1 transition-transform">
                <span>Review Identified Errors</span>
                <ChevronRight className="w-4 h-4 ml-1" />
              </div>
            </motion.div>

          </motion.div>
        </div>
      </section>

      {/* 3. FEATURE GRID SECTION (EVERYTHING YOU NEED TO ACE IELTS) */}
      <section className="py-20 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <p className="text-blue-600 dark:text-sky-400 font-mono font-bold uppercase tracking-widest text-xs mb-3">
              FEATURES
            </p>
            <h2 className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white mb-6 font-serif tracking-tight">
              Everything you need to ace IELTS
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-base sm:text-lg max-w-3xl mx-auto leading-relaxed">
              A comprehensive practice toolkit built by exam experts — with instant estimated scoring grounded strictly in official band descriptors.
            </p>
          </motion.div>

          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid md:grid-cols-3 gap-8"
          >
            
            {/* Feature 1 */}
            <motion.div 
              variants={itemVariants}
              whileHover={{ y: -8, scale: 1.02 }}
              className="bg-slate-50 dark:bg-slate-850 p-8 sm:p-10 rounded-3xl border border-slate-100 dark:border-slate-800 hover:border-blue-300 dark:hover:border-slate-700 transition cursor-pointer group"
            >
              <motion.div 
                whileHover={{ rotate: 15, scale: 1.15 }}
                className="bg-indigo-600 w-12 h-12 rounded-2xl flex items-center justify-center text-white mb-8 shadow-md"
              >
                <Award className="w-6 h-6" />
              </motion.div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 font-serif group-hover:text-blue-600 dark:group-hover:text-sky-400 transition">
                Rubric Evaluation
              </h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                Instant estimated band scores and criterion analysis for Writing &amp; Speaking using official IELTS band descriptors.
              </p>
            </motion.div>

            {/* Feature 2 */}
            <motion.div 
              variants={itemVariants}
              whileHover={{ y: -8, scale: 1.02 }}
              className="bg-slate-50 dark:bg-slate-850 p-8 sm:p-10 rounded-3xl border border-slate-100 dark:border-slate-800 hover:border-blue-300 dark:hover:border-slate-700 transition cursor-pointer group"
            >
              <motion.div 
                whileHover={{ rotate: 15, scale: 1.15 }}
                className="bg-cyan-500 w-12 h-12 rounded-2xl flex items-center justify-center text-white mb-8 shadow-md"
              >
                <Layers className="w-6 h-6" />
              </motion.div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 font-serif group-hover:text-blue-600 dark:group-hover:text-sky-400 transition">
                Real Exam Interface
              </h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                Practice in an interface that mirrors the actual IELTS test — same layout, same timer, same pressure.
              </p>
            </motion.div>

            {/* Feature 3 */}
            <motion.div 
              variants={itemVariants}
              whileHover={{ y: -8, scale: 1.02 }}
              className="bg-slate-50 dark:bg-slate-850 p-8 sm:p-10 rounded-3xl border border-slate-100 dark:border-slate-800 hover:border-blue-300 dark:hover:border-slate-700 transition cursor-pointer group"
            >
              <motion.div 
                whileHover={{ rotate: 15, scale: 1.15 }}
                className="bg-blue-600 w-12 h-12 rounded-2xl flex items-center justify-center text-white mb-8 shadow-md"
              >
                <TrendingUp className="w-6 h-6" />
              </motion.div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 font-serif group-hover:text-blue-600 dark:group-hover:text-sky-400 transition">
                Instant Band Score
              </h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                Get your estimated band score immediately after every test, no waiting for human grading.
              </p>
            </motion.div>

            {/* Feature 4 */}
            <motion.div 
              variants={itemVariants}
              whileHover={{ y: -8, scale: 1.02 }}
              className="bg-slate-50 dark:bg-slate-850 p-8 sm:p-10 rounded-3xl border border-slate-100 dark:border-slate-800 hover:border-blue-300 dark:hover:border-slate-700 transition cursor-pointer group"
            >
              <motion.div 
                whileHover={{ rotate: 15, scale: 1.15 }}
                className="bg-emerald-400 w-12 h-12 rounded-2xl flex items-center justify-center text-white mb-8 shadow-md"
              >
                <FileText className="w-6 h-6" />
              </motion.div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 font-serif group-hover:text-blue-600 dark:group-hover:text-sky-400 transition">
                Detailed Explanation
              </h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                Every question comes with correct answers, vocabulary notes, and step-by-step logic.
              </p>
            </motion.div>

            {/* Feature 5 */}
            <motion.div 
              variants={itemVariants}
              whileHover={{ y: -8, scale: 1.02 }}
              className="bg-slate-50 dark:bg-slate-850 p-8 sm:p-10 rounded-3xl border border-slate-100 dark:border-slate-800 hover:border-blue-300 dark:hover:border-slate-700 transition cursor-pointer group"
            >
              <motion.div 
                whileHover={{ rotate: 15, scale: 1.15 }}
                className="bg-indigo-400 w-12 h-12 rounded-2xl flex items-center justify-center text-white mb-8 shadow-md"
              >
                <BarChart3 className="w-6 h-6" />
              </motion.div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 font-serif group-hover:text-blue-600 dark:group-hover:text-sky-400 transition">
                Performance Analytics
              </h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                Track your strengths and weaknesses across all four skills with rich visual analytics.
              </p>
            </motion.div>

            {/* Feature 6 */}
            <motion.div 
              variants={itemVariants}
              whileHover={{ y: -8, scale: 1.02 }}
              className="bg-slate-50 dark:bg-slate-850 p-8 sm:p-10 rounded-3xl border border-slate-100 dark:border-slate-800 hover:border-blue-300 dark:hover:border-slate-700 transition cursor-pointer group"
            >
              <motion.div 
                whileHover={{ rotate: 15, scale: 1.15 }}
                className="bg-teal-500 w-12 h-12 rounded-2xl flex items-center justify-center text-white mb-8 shadow-md"
              >
                <Clock className="w-6 h-6" />
              </motion.div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 font-serif group-hover:text-blue-600 dark:group-hover:text-sky-400 transition">
                Progress Tracking
              </h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                Monitor your band score trajectory and study streak over time to stay motivated.
              </p>
            </motion.div>

          </motion.div>
        </div>
      </section>

      {/* 4. DETAILED FEATURES SECTION (BUILT TO FEEL EXACTLY LIKE THE REAL TEST) */}
      <section className="py-20 bg-slate-50 dark:bg-slate-850 border-t border-slate-100 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          
          {/* Left Column Content */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <p className="text-blue-600 dark:text-sky-400 font-mono font-bold uppercase tracking-widest text-xs mb-3">
              WHY PTC IELTS
            </p>
            <h2 className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white mb-6 font-serif leading-tight">
              Built to feel exactly like <span className="text-blue-600 dark:text-blue-400">the real test</span>
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-base sm:text-lg mb-8 leading-relaxed font-sans">
              We don't just drill questions — we simulate the exam environment, deliver instant estimated band scores using official descriptors, and guide you to your target band with precision.
            </p>

            <div className="space-y-6">
              <motion.div 
                whileHover={{ x: 6 }}
                className="flex gap-4 cursor-pointer"
              >
                <div className="mt-1 bg-blue-100 dark:bg-blue-950 p-1.5 rounded-full text-blue-600 dark:text-sky-400 shrink-0 h-7 w-7 flex items-center justify-center">
                  <Check className="w-4 h-4 stroke-[3]" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white mb-1 font-serif">Official Band Descriptors</h4>
                  <p className="text-slate-500 dark:text-slate-400 text-sm">Evaluations are mapped directly to official IELTS public band descriptors for transparent, consistent feedback.</p>
                </div>
              </motion.div>

              <motion.div 
                whileHover={{ x: 6 }}
                className="flex gap-4 cursor-pointer"
              >
                <div className="mt-1 bg-blue-100 dark:bg-blue-950 p-1.5 rounded-full text-blue-600 dark:text-sky-400 shrink-0 h-7 w-7 flex items-center justify-center">
                  <Check className="w-4 h-4 stroke-[3]" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white mb-1 font-serif">Cambridge-Style Content</h4>
                  <p className="text-slate-500 dark:text-slate-400 text-sm">Passages, audio, and question types mirror real Cambridge IELTS tests for authentic practice.</p>
                </div>
              </motion.div>

              <motion.div 
                whileHover={{ x: 6 }}
                className="flex gap-4 cursor-pointer"
              >
                <div className="mt-1 bg-blue-100 dark:bg-blue-950 p-1.5 rounded-full text-blue-600 dark:text-sky-400 shrink-0 h-7 w-7 flex items-center justify-center">
                  <Check className="w-4 h-4 stroke-[3]" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white mb-1 font-serif">Sentence-Level Feedback</h4>
                  <p className="text-slate-500 dark:text-slate-400 text-sm">Writing feedback breaks down every sentence with grammar corrections and better alternatives.</p>
                </div>
              </motion.div>
            </div>

            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onNavClick("practice_writing")}
              className="mt-10 bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl font-bold flex items-center gap-2 transition shadow-md cursor-pointer text-sm"
            >
              <span>Learn more</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </motion.div>

          {/* Right Column Stacked Cards */}
          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            
            <motion.div 
              whileHover={{ y: -6, scale: 1.02 }}
              className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-lg border border-slate-100 dark:border-slate-800 flex gap-6 items-start cursor-pointer"
            >
              <div className="bg-blue-50 dark:bg-blue-950 p-2.5 rounded-xl text-blue-600 dark:text-sky-400 shrink-0">
                <Mic className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-2 font-serif">
                  Speaking with Voice Recording
                </h4>
                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                  Record yourself, get AI evaluation on fluency, pronunciation, grammar, and vocabulary.
                </p>
              </div>
            </motion.div>

            <motion.div 
              whileHover={{ y: -6, scale: 1.02 }}
              className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-lg border border-slate-100 dark:border-slate-800 flex gap-6 items-start sm:ml-6 cursor-pointer"
            >
              <div className="bg-blue-50 dark:bg-blue-950 p-2.5 rounded-xl text-blue-600 dark:text-sky-400 shrink-0">
                <BarChart3 className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-2 font-serif">
                  Smart Weak-Area Detection
                </h4>
                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                  The system learns your patterns and recommends exactly what to practice next.
                </p>
              </div>
            </motion.div>

            <motion.div 
              whileHover={{ y: -6, scale: 1.02 }}
              className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-lg border border-slate-100 dark:border-slate-800 flex gap-6 items-start cursor-pointer"
            >
              <div className="bg-blue-50 dark:bg-blue-950 p-2.5 rounded-xl text-blue-600 dark:text-sky-400 shrink-0">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-2 font-serif">
                  Study Streaks &amp; Motivation
                </h4>
                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                  Built-in streaks, progress graphs, and milestone badges keep you consistent until test day.
                </p>
              </div>
            </motion.div>

          </motion.div>

        </div>
      </section>

      {/* 5. TRUSTED BY HUNDREDS OF STUDENTS SECTION */}
      <section className="py-20 sm:py-24 bg-gradient-to-b from-white via-slate-50/50 to-white dark:from-slate-900 dark:via-slate-950/60 dark:to-slate-900 border-t border-slate-100 dark:border-slate-800 relative overflow-hidden">
        
        {/* Background ambient lighting */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] sm:w-[900px] h-[600px] sm:h-[900px] bg-blue-500/5 dark:bg-sky-500/5 blur-[120px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          {/* Header */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12 sm:mb-16"
          >
            <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white mb-4 font-serif tracking-tight">
              Trusted by Hundreds of Students
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
              Empowering candidates with authentic computer-delivered IELTS exam simulations and structured preparation.
            </p>
          </motion.div>

          {/* Student at Desk (Real Image with White Background Removed) + 3 Rotating Circular Lines & Orbiting Logos Behind Back */}
          <div className="my-6">
            <StudentDeskRealImage />
          </div>

        </div>
      </section>

      {/* 6. FAQ SECTION (QUESTIONS? WE'VE GOT ANSWERS) */}
      <section className="py-20 bg-slate-50 dark:bg-slate-850 border-t border-slate-100 dark:border-slate-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <p className="text-blue-600 dark:text-sky-400 font-mono font-bold uppercase tracking-widest text-xs mb-3">
              FAQ
            </p>
            <h2 className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white font-serif tracking-tight">
              Questions? We've got answers
            </h2>
          </motion.div>

          <div className="space-y-4">
            {faqItems.map((item, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.06 }}
                whileHover={{ scale: 1.01 }}
                onClick={() => toggleFaq(idx)}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 cursor-pointer shadow-2xs hover:border-blue-400 dark:hover:border-slate-700 transition"
              >
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-800 dark:text-slate-100 text-base font-serif">
                    {item.q}
                  </span>
                  <motion.div
                    animate={{ rotate: activeFaq === idx ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ChevronDown className="w-5 h-5 text-slate-400 shrink-0 ml-4" />
                  </motion.div>
                </div>
                <AnimatePresence>
                  {activeFaq === idx && (
                    <motion.p 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="text-slate-600 dark:text-slate-300 text-sm mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 leading-relaxed font-sans overflow-hidden"
                    >
                      {item.a}
                    </motion.p>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>

        </div>
      </section>

      {/* 7. PRICING & SUBSCRIPTIONS SECTION */}
      <section className="py-14 sm:py-20 bg-slate-50/50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800" id="pricing-plans-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-serif tracking-tight">
              Pricing &amp; Subscriptions
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm sm:text-base mt-2 max-w-lg mx-auto">
              Choose the perfect preparation plan tailored for your target IELTS band score.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 max-w-6xl mx-auto items-stretch">
            
            {/* Plan 1: 1 Month Practice Pass (699 BDT) */}
            <motion.div 
              whileHover={{ y: -6 }}
              transition={{ duration: 0.2 }}
              className="bg-white dark:bg-slate-900 rounded-[28px] p-8 sm:p-9 border border-slate-200/80 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none flex flex-col justify-between transition-all hover:shadow-2xl cursor-pointer"
            >
              <div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                  1 Month Practice Pass
                </h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 mb-6 font-normal">
                  Start your IELTS journey
                </p>

                <div className="flex items-baseline mb-6 font-sans">
                  <span className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
                    ৳699
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 text-sm font-medium ml-1.5">
                    /month
                  </span>
                </div>

                <ul className="space-y-4 my-8">
                  {[
                    "Full Mock Tests: Unlimited complete exam simulations",
                    "Individual Desks: Listening, Reading, Writing & Speaking",
                    "All Resources: Writing, Speaking & Vocabulary Desks",
                    "Real-Time AI Evaluation: Instant band scoring & feedback",
                    "Progress Tracking: Band history & performance metrics",
                    "Weekly Leaderboard: Scholar rankings & badges"
                  ].map((feat, fidx) => (
                    <li key={fidx} className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300 font-medium leading-snug">
                      <Check className="w-5 h-5 text-blue-600 shrink-0 mt-0.5 stroke-[2.5]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button 
                onClick={() => onUpgradeClick({ id: "practice_1_month_699", name: "1 Month Practice Pass", price: 699, duration: "1 Month (30 Days Access)" })}
                className="w-full bg-white dark:bg-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 font-bold py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2 text-sm shadow-xs hover:border-slate-300 dark:hover:border-slate-600 transition-all cursor-pointer group"
              >
                <span>Go Pro</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform text-slate-700 dark:text-slate-300" />
              </button>
            </motion.div>

            {/* Plan 2: 1 Month Complete + Academic Course (999 BDT - MOST POPULAR) */}
            <motion.div 
              whileHover={{ y: -6 }}
              transition={{ duration: 0.2 }}
              className="bg-[#0b63e5] rounded-[28px] p-8 sm:p-9 flex flex-col justify-between relative shadow-2xl shadow-blue-500/30 text-white cursor-pointer"
            >
              {/* Floating MOST POPULAR badge */}
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-white text-blue-600 font-bold text-[11px] font-sans px-4 py-1.5 rounded-full shadow-md flex items-center gap-1.5 uppercase tracking-wider border border-blue-100 z-10 whitespace-nowrap">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                <span>MOST POPULAR</span>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-white tracking-tight">
                  1 Month Complete + Course
                </h3>
                <p className="text-blue-100/90 text-sm mt-1 mb-6 font-normal">
                  For serious test takers
                </p>

                <div className="flex items-baseline mb-6 font-sans">
                  <span className="text-4xl sm:text-5xl font-black text-white tracking-tight">
                    ৳999
                  </span>
                  <span className="text-blue-100/80 text-sm font-medium ml-1.5">
                    /month
                  </span>
                </div>

                <ul className="space-y-4 my-8">
                  {[
                    "Full IELTS Academic Course: Video masterclasses",
                    "All Practice Features: Everything from 699 ৳ package",
                    "Full Mock Tests: Unlimited Academic mocks",
                    "Individual Desks: Listening, Reading, Writing & Speaking",
                    "All Resources: Writing, Speaking & Vocabulary Desks",
                    "Real-Time AI Evaluation: Instant scoring & Leaderboard"
                  ].map((feat, fidx) => (
                    <li key={fidx} className="flex items-start gap-3 text-sm text-white font-medium leading-snug">
                      <Check className="w-5 h-5 text-white shrink-0 mt-0.5 stroke-[2.5]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button 
                onClick={() => onUpgradeClick({ id: "complete_1_month_999", name: "1 Month Complete + Course", price: 999, duration: "1 Month (30 Days Access)" })}
                className="w-full bg-white hover:bg-blue-50 text-blue-600 font-bold py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2 text-sm shadow-md transition-all cursor-pointer group"
              >
                <span>Go Pro</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform text-blue-600" />
              </button>
            </motion.div>

            {/* Plan 3: 3 Months Complete Scholar (2199 BDT - BEST VALUE) */}
            <motion.div 
              whileHover={{ y: -6 }}
              transition={{ duration: 0.2 }}
              className="bg-white dark:bg-slate-900 rounded-[28px] p-8 sm:p-9 border border-slate-200/80 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none flex flex-col justify-between transition-all hover:shadow-2xl cursor-pointer"
            >
              <div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                  3 Months Complete Scholar
                </h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 mb-6 font-normal">
                  Maximum support &amp; results
                </p>

                <div className="flex items-baseline mb-6 font-sans">
                  <span className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
                    ৳2199
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 text-sm font-medium ml-1.5">
                    /3 months
                  </span>
                </div>

                <ul className="space-y-4 my-8">
                  {[
                    "90 Days Extended Validity: 3 full months access",
                    "Academic Course: Full IELTS Academic Video Course",
                    "Full Mock Tests: Unlimited mock exams & section tests",
                    "All Resources: Writing, Speaking & Vocabulary Desks",
                    "Real-Time AI Evaluation: Instant scoring & Leaderboard",
                    "Priority 24/7 Dedicated Support for preparation"
                  ].map((feat, fidx) => (
                    <li key={fidx} className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300 font-medium leading-snug">
                      <Check className="w-5 h-5 text-blue-600 shrink-0 mt-0.5 stroke-[2.5]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button 
                onClick={() => onUpgradeClick({ id: "complete_3_months_2199", name: "3 Months Complete Scholar", price: 2199, duration: "3 Months (90 Days Access)" })}
                className="w-full bg-white dark:bg-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 font-bold py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2 text-sm shadow-xs hover:border-slate-300 dark:hover:border-slate-600 transition-all cursor-pointer group"
              >
                <span>Go Pro</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform text-slate-700 dark:text-slate-300" />
              </button>
            </motion.div>

          </div>

        </div>
      </section>

      {/* 8. FOOTER SECTION */}
      <footer className="pt-16 pb-12 bg-white dark:bg-slate-950 border-t border-slate-100 dark:border-slate-850 text-left transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-10 lg:gap-12 mb-12">
          
          {/* Column 1: Brand & Contact */}
          <div className="space-y-4">
            <SoftwareLogo size="md" />
            
            <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed max-w-sm">
              Practice. Transform. Conquer. Your complete AI-powered IELTS preparation platform — practice like it&apos;s test day.
            </p>

            <div className="space-y-2 text-xs text-slate-500 dark:text-slate-400 font-sans pt-1">
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0" />
                <span>ieltsptcofficial@gmail.com</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0" />
                <span>+8801854290006</span>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0" />
                <span>Uttara, Dhaka, Bangladesh</span>
              </div>
            </div>
          </div>

          {/* Column 2: Platform */}
          <div>
            <h5 className="font-bold text-slate-900 dark:text-white mb-4 text-sm font-sans">Platform</h5>
            <ul className="space-y-2.5 text-xs text-slate-500 dark:text-slate-400">
              <li>
                <button 
                  onClick={() => { window.scrollTo({ top: 0, behavior: "smooth" }); onSelectModule("full-mock", 1); }} 
                  className="hover:text-blue-600 dark:hover:text-sky-400 transition cursor-pointer"
                >
                  Mock Tests
                </button>
              </li>
              <li>
                <button 
                  onClick={() => { window.scrollTo({ top: 0, behavior: "smooth" }); onNavClick("dashboard"); }} 
                  className="hover:text-blue-600 dark:hover:text-sky-400 transition cursor-pointer"
                >
                  Dashboard
                </button>
              </li>
              <li>
                <button 
                  onClick={() => { window.scrollTo({ top: 0, behavior: "smooth" }); onNavClick("leaderboard"); }} 
                  className="hover:text-blue-600 dark:hover:text-sky-400 transition cursor-pointer"
                >
                  Leaderboard
                </button>
              </li>
              <li>
                <button 
                  onClick={() => { window.scrollTo({ top: 0, behavior: "smooth" }); onNavClick("achievements"); }} 
                  className="hover:text-blue-600 dark:hover:text-sky-400 transition cursor-pointer"
                >
                  Achievements
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Resources */}
          <div>
            <h5 className="font-bold text-slate-900 dark:text-white mb-4 text-sm font-sans">Resources</h5>
            <ul className="space-y-2.5 text-xs text-slate-500 dark:text-slate-400">
              <li>
                <button 
                  onClick={() => { window.scrollTo({ top: 0, behavior: "smooth" }); onNavClick("practice_writing"); }} 
                  className="hover:text-blue-600 dark:hover:text-sky-400 transition cursor-pointer"
                >
                  Writing Practice
                </button>
              </li>
              <li>
                <button 
                  onClick={() => { window.scrollTo({ top: 0, behavior: "smooth" }); onNavClick("practice_speaking"); }} 
                  className="hover:text-blue-600 dark:hover:text-sky-400 transition cursor-pointer"
                >
                  Speaking Practice
                </button>
              </li>
              <li>
                <button 
                  onClick={() => { window.scrollTo({ top: 0, behavior: "smooth" }); onNavClick("practice_vocab"); }} 
                  className="hover:text-blue-600 dark:hover:text-sky-400 transition cursor-pointer"
                >
                  Vocab Resources
                </button>
              </li>
              <li>
                <button 
                  onClick={() => { window.scrollTo({ top: 0, behavior: "smooth" }); onNavClick("course"); }} 
                  className="hover:text-blue-600 dark:hover:text-sky-400 transition cursor-pointer"
                >
                  Academic Course
                </button>
              </li>
              <li>
                <button 
                  onClick={() => { window.scrollTo({ top: 0, behavior: "smooth" }); onNavClick("reports_performance"); }} 
                  className="hover:text-blue-600 dark:hover:text-sky-400 transition cursor-pointer"
                >
                  AI Feedback
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Company */}
          <div>
            <h5 className="font-bold text-slate-900 dark:text-white mb-4 text-sm font-sans">Company</h5>
            <ul className="space-y-2.5 text-xs text-slate-500 dark:text-slate-400">
              <li>
                <button 
                  onClick={() => { window.scrollTo({ top: 0, behavior: "smooth" }); onNavClick("help"); }} 
                  className="hover:text-blue-600 dark:hover:text-sky-400 transition cursor-pointer"
                >
                  About
                </button>
              </li>
              <li>
                <button 
                  onClick={() => { window.scrollTo({ top: 0, behavior: "smooth" }); onNavClick("help"); }} 
                  className="hover:text-blue-600 dark:hover:text-sky-400 transition cursor-pointer"
                >
                  Contact
                </button>
              </li>
              <li>
                <button 
                  onClick={() => { window.scrollTo({ top: 0, behavior: "smooth" }); onNavClick("help"); }} 
                  className="hover:text-blue-600 dark:hover:text-sky-400 transition cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button 
                  onClick={() => { window.scrollTo({ top: 0, behavior: "smooth" }); onNavClick("help"); }} 
                  className="hover:text-blue-600 dark:hover:text-sky-400 transition cursor-pointer"
                >
                  Terms of Service
                </button>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Copyright Bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 border-t border-slate-100 dark:border-slate-850 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-slate-400 dark:text-slate-500 text-xs font-mono">
            © 2026 PTC IELTS. All rights reserved.
          </div>
          <div className="flex items-center gap-3">
            <a 
              href="mailto:ieltsptcofficial@gmail.com" 
              className="w-8 h-8 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-500 hover:bg-blue-600 hover:text-white transition"
              title="Email Us"
            >
              <Mail className="w-3.5 h-3.5" />
            </a>
            <a 
              href="https://www.facebook.com/ieltsptcofficial" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="w-8 h-8 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-500 hover:bg-blue-600 hover:text-white transition"
              title="Official Facebook Page"
              aria-label="Official Facebook Page"
            >
              <Globe className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </footer>

      {/* DEMO VIDEO MODAL */}
      <AnimatePresence>
        {showDemoModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-55 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="w-full max-w-3xl bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 dark:border-slate-800 relative text-left"
            >
              <button
                onClick={() => setShowDemoModal(false)}
                aria-label="Close dialog"
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="flex items-center space-x-2.5 mb-4">
                <Play className="h-5 w-5 text-blue-600" />
                <h3 className="font-serif font-bold text-lg text-slate-900 dark:text-white">
                  Computer-Delivered IELTS Exam Interface Preview
                </h3>
              </div>

              <div className="aspect-video bg-slate-950 rounded-2xl overflow-hidden relative flex flex-col items-center justify-center text-white p-8 text-center border border-slate-800">
                <motion.div 
                  animate={{ scale: [1, 1.15, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="h-16 w-16 rounded-full bg-blue-600/30 border border-blue-400 flex items-center justify-center text-blue-400 mb-4"
                >
                  <Play className="h-8 w-8 fill-current ml-1" />
                </motion.div>
                <h4 className="font-serif font-bold text-xl mb-2">Authentic Cambridge Exam Simulation</h4>
                <p className="text-xs text-slate-300 max-w-md leading-relaxed mb-6 font-sans">
                  Experience real split-screen reading passage view, highlighters, digital sticky notes, synchronized audio waveforms, and instant band evaluation.
                </p>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setShowDemoModal(false);
                    onNavClick("mock_full");
                  }}
                  className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs font-mono uppercase tracking-wider transition cursor-pointer shadow-lg shadow-blue-600/30"
                >
                  Launch Free Test 1 Demo Desk
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}

export default React.memo(DashboardHome);
