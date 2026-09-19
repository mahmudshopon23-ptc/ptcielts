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
  FileText
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useSupabase } from "../context/SupabaseContext";
import SoftwareLogo from "./SoftwareLogo";

interface DashboardHomeProps {
  candidateName: string;
  historicalScores: any[];
  totalHighlightsCount: number;
  averageBand: string;
  mobileNumber?: string;
  targetBand?: string;
  examDate?: string;
  onNavClick: (id: string) => void;
  onSelectModule: (module: "reading" | "writing" | "listening" | "speaking" | "submission-desk", testId: number) => void;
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
                <p className="text-[10px] text-slate-400 font-mono font-bold tracking-widest uppercase mb-1">BEFORE</p>
                <span className="text-4xl sm:text-5xl font-black text-slate-700 dark:text-slate-300 font-mono">5.5</span>
              </div>
              <motion.div
                animate={{ x: [0, 8, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
              >
                <ArrowRight className="w-8 h-8 text-blue-500 dark:text-sky-400 shrink-0" />
              </motion.div>
              <div className="text-center">
                <p className="text-[10px] text-blue-600 dark:text-sky-400 font-mono font-bold tracking-widest uppercase mb-1">AFTER</p>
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

      {/* 5. TESTIMONIALS SECTION (LOVED BY STUDENTS WORLDWIDE) */}
      <section className="py-20 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <p className="text-blue-600 dark:text-sky-400 font-mono font-bold uppercase tracking-widest text-xs mb-3">
              TESTIMONIALS
            </p>
            <h2 className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white mb-4 font-serif tracking-tight">
              Loved by students worldwide
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-base sm:text-lg">
              Real results from real students who practiced their way to their target band.
            </p>
          </motion.div>

          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid md:grid-cols-3 gap-8"
          >
            
            {/* Testimonial 1 */}
            <motion.div 
              variants={itemVariants}
              whileHover={{ y: -10, scale: 1.03 }}
              className="bg-white dark:bg-slate-850 p-8 sm:p-10 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xl relative flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="text-amber-400 mb-6 text-lg space-x-1">★★★★★</div>
                <p className="text-slate-600 dark:text-slate-300 mb-8 leading-relaxed italic text-sm">
                  "The AI writing feedback felt more detailed than my actual tutor. It pointed out grammar issues I never noticed and suggested better sentence structures."
                </p>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-base">A</div>
                  <div>
                    <h5 className="font-bold text-slate-900 dark:text-white text-sm">Aisha Rahman</h5>
                    <p className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">BD Bangladesh • Band 7.5</p>
                  </div>
                </div>
                <span className="text-3xl font-black text-blue-600 dark:text-sky-400 font-mono">7.5</span>
              </div>
            </motion.div>

            {/* Testimonial 2 */}
            <motion.div 
              variants={itemVariants}
              whileHover={{ y: -10, scale: 1.03 }}
              className="bg-white dark:bg-slate-850 p-8 sm:p-10 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xl relative flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="text-amber-400 mb-6 text-lg space-x-1">★★★★★</div>
                <p className="text-slate-600 dark:text-slate-300 mb-8 leading-relaxed italic text-sm">
                  "The mock tests are identical to the real exam. By test day I felt zero anxiety because I'd already done this 50 times. Scored 8.0 overall."
                </p>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-base">J</div>
                  <div>
                    <h5 className="font-bold text-slate-900 dark:text-white text-sm">James Chen</h5>
                    <p className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">SG Singapore • Band 8.0</p>
                  </div>
                </div>
                <span className="text-3xl font-black text-blue-500 dark:text-sky-400 font-mono">8.0</span>
              </div>
            </motion.div>

            {/* Testimonial 3 */}
            <motion.div 
              variants={itemVariants}
              whileHover={{ y: -10, scale: 1.03 }}
              className="bg-white dark:bg-slate-850 p-8 sm:p-10 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xl relative flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="text-amber-400 mb-6 text-lg space-x-1">★★★★★</div>
                <p className="text-slate-600 dark:text-slate-300 mb-8 leading-relaxed italic text-sm">
                  "Speaking practice with voice recording and instant AI evaluation was a game-changer. My fluency improved dramatically in just three weeks."
                </p>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-base">M</div>
                  <div>
                    <h5 className="font-bold text-slate-900 dark:text-white text-sm">Maria Santos</h5>
                    <p className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">PH Philippines • Band 7.0</p>
                  </div>
                </div>
                <span className="text-3xl font-black text-blue-600 dark:text-sky-400 font-mono">7.0</span>
              </div>
            </motion.div>

          </motion.div>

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

      {/* 7. PRICING SECTION (PTC IELTS PREMIUM PLANS) */}
      <section className="py-20 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800" id="pricing-plans-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col lg:flex-row justify-between lg:items-end mb-12 gap-6"
          >
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-amber-500">🏆</span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono font-bold uppercase tracking-widest">
                  PTC IELTS PREMIUM PLANS
                </span>
              </div>
              <h2 className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white mb-3 font-serif tracking-tight">
                Unlock Unlimited Mock Tests &amp; Prep Desks
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm sm:text-base max-w-2xl">
                Choose a subscription plan to claim complete full-length IELTS Academic simulations, real-time scoreboards, and direct database persistence.
              </p>
            </div>

            <div className="hidden lg:flex items-center gap-2 border border-amber-200/80 bg-amber-50 dark:bg-amber-950/30 px-4 py-2 rounded-xl shrink-0">
              <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span className="text-[10px] font-mono font-bold text-amber-700 dark:text-amber-300 uppercase tracking-widest">
                SECURE CHECKOUT
              </span>
            </div>
          </motion.div>

          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-3 gap-7 max-w-6xl mx-auto items-stretch"
          >
            
            {/* Plan 1: 1 Month Practice Pass (699 BDT) */}
            <motion.div 
              variants={itemVariants}
              whileHover={{ y: -8, scale: 1.015 }}
              className="bg-slate-50 dark:bg-slate-850 p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between cursor-pointer transition-shadow hover:shadow-xl"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xl font-black text-blue-950 dark:text-sky-300 font-serif">1 Month Practice Pass</h4>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 bg-slate-200/60 dark:bg-slate-800 px-2.5 py-1 rounded-full">
                    30 Days
                  </span>
                </div>
                <p className="text-slate-400 text-xs mb-6 font-medium">Full Mock &amp; Individual Practice</p>
                <div className="text-5xl font-black text-slate-900 dark:text-white mb-6 flex items-baseline font-mono">
                  699 <span className="text-xl ml-2 font-serif">৳ <span className="text-xs font-sans font-normal text-slate-400 ml-1 uppercase">BDT</span></span>
                </div>
                <p className="text-slate-500 dark:text-slate-400 text-xs mb-8 leading-relaxed">
                  Full length mock tests, section practice desks, instant AI band score evaluation, all study resources &amp; analytics.
                </p>

                <div className="space-y-3.5 mb-8">
                  <div className="flex gap-2.5 items-start text-xs text-slate-700 dark:text-slate-300">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span><strong>Full Mock Tests:</strong> Unlimited complete exam simulations</span>
                  </div>
                  <div className="flex gap-2.5 items-start text-xs text-slate-700 dark:text-slate-300">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span><strong>Individual Desks:</strong> Listening, Reading, Writing &amp; Speaking</span>
                  </div>
                  <div className="flex gap-2.5 items-start text-xs text-slate-700 dark:text-slate-300">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span><strong>All Resources:</strong> Writing, Speaking &amp; Vocabulary Desks</span>
                  </div>
                  <div className="flex gap-2.5 items-start text-xs text-slate-700 dark:text-slate-300">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span><strong>Real-Time AI Evaluation:</strong> Instant band scoring &amp; feedback</span>
                  </div>
                  <div className="flex gap-2.5 items-start text-xs text-slate-700 dark:text-slate-300">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span><strong>Progress Tracking:</strong> Band history &amp; performance metrics</span>
                  </div>
                  <div className="flex gap-2.5 items-start text-xs text-slate-700 dark:text-slate-300">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span><strong>Weekly Leaderboard:</strong> Scholar rankings &amp; badges</span>
                  </div>
                </div>
              </div>

              <motion.button 
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onUpgradeClick({ id: "practice_1_month_699", name: "1 Month Practice Pass", price: 699, duration: "1 Month (30 Days Access)" })}
                className="w-full bg-slate-200/80 dark:bg-slate-800 hover:bg-blue-600 hover:text-white text-blue-950 dark:text-slate-100 py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 text-xs font-mono uppercase tracking-wider transition cursor-pointer"
              >
                <CreditCard className="w-4 h-4" />
                <span>UPGRADE FOR 699 ৳</span>
              </motion.button>
            </motion.div>

            {/* Plan 2: 1 Month Complete + Academic Course (999 BDT - MOST POPULAR) */}
            <motion.div 
              variants={itemVariants}
              whileHover={{ y: -10, scale: 1.025 }}
              className="pricing-card-active p-8 rounded-3xl flex flex-col justify-between relative shadow-2xl border-2 border-blue-500 dark:border-sky-400 cursor-pointer"
            >
              <motion.div 
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-blue-600 text-[10px] font-mono font-black px-4 py-1.5 rounded-full uppercase tracking-widest text-white shadow-lg border border-blue-400/40"
              >
                MOST POPULAR
              </motion.div>
              
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xl font-black mb-1 text-white font-serif">1 Month Complete + Course</h4>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-sky-200 bg-blue-800/60 px-2.5 py-1 rounded-full border border-blue-400/20">
                    30 Days
                  </span>
                </div>
                <p className="text-sky-200/70 text-xs mb-6 font-medium">Complete Package + Academic Course</p>
                <div className="text-5xl font-black text-white mb-6 flex items-baseline font-mono">
                  999 <span className="text-xl ml-2 font-serif">৳ <span className="text-xs font-sans font-normal text-sky-200/60 ml-1 uppercase">BDT</span></span>
                </div>
                <p className="text-slate-300 text-xs mb-8 leading-relaxed">
                  Everything included in the 699 ৳ Practice Pass <strong className="text-sky-300 font-semibold">PLUS Full IELTS Academic Video Course</strong> masterclasses.
                </p>

                <div className="space-y-3.5 mb-8">
                  <div className="flex gap-2.5 items-start text-xs text-white font-medium bg-blue-500/20 p-2.5 rounded-xl border border-blue-400/30">
                    <Sparkles className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                    <span><strong>Academic Course:</strong> Full IELTS Academic Video Course with masterclass lessons</span>
                  </div>
                  <div className="flex gap-2.5 items-start text-xs text-slate-200">
                    <Check className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                    <span><strong>All Practice Features:</strong> Everything from 699 ৳ package</span>
                  </div>
                  <div className="flex gap-2.5 items-start text-xs text-slate-200">
                    <Check className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                    <span><strong>Full Mock Tests:</strong> Unlimited full-length Academic mocks</span>
                  </div>
                  <div className="flex gap-2.5 items-start text-xs text-slate-200">
                    <Check className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                    <span><strong>Individual Desks:</strong> Listening, Reading, Writing &amp; Speaking</span>
                  </div>
                  <div className="flex gap-2.5 items-start text-xs text-slate-200">
                    <Check className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                    <span><strong>All Resources:</strong> Writing, Speaking &amp; Vocabulary Desks</span>
                  </div>
                  <div className="flex gap-2.5 items-start text-xs text-slate-200">
                    <Check className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                    <span><strong>Real-Time AI Evaluation:</strong> Instant scoring &amp; Leaderboard</span>
                  </div>
                </div>
              </div>

              <motion.button 
                whileHover={{ scale: 1.04, boxShadow: "0 10px 25px -5px rgba(37, 99, 235, 0.6)" }}
                whileTap={{ scale: 0.96 }}
                onClick={() => onUpgradeClick({ id: "complete_1_month_999", name: "1 Month Complete + Course", price: 999, duration: "1 Month (30 Days Access)" })}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 text-xs font-mono uppercase tracking-wider transition cursor-pointer shadow-lg shadow-blue-600/40"
              >
                <CreditCard className="w-4 h-4" />
                <span>UPGRADE FOR 999 ৳</span>
              </motion.button>
            </motion.div>

            {/* Plan 3: 3 Months Complete Scholar (2199 BDT - BEST VALUE) */}
            <motion.div 
              variants={itemVariants}
              whileHover={{ y: -8, scale: 1.015 }}
              className="bg-slate-50 dark:bg-slate-850 p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between cursor-pointer transition-shadow hover:shadow-xl relative"
            >
              <div className="absolute -top-3 right-6 bg-amber-500 text-[10px] font-mono font-bold px-3 py-1 rounded-full uppercase tracking-widest text-white shadow-md">
                3 MONTHS ACCESS
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xl font-black text-blue-900 dark:text-sky-300 font-serif">3 Months Complete Scholar</h4>
                </div>
                <p className="text-slate-400 text-xs mb-6 font-medium">90 Days Full Access with Big Savings</p>
                <div className="text-5xl font-black text-slate-900 dark:text-white mb-6 flex items-baseline font-mono">
                  2199 <span className="text-xl ml-2 font-serif">৳ <span className="text-xs font-sans font-normal text-slate-400 ml-1 uppercase">BDT</span></span>
                </div>
                <p className="text-slate-500 dark:text-slate-400 text-xs mb-8 leading-relaxed">
                  The complete package for 90 days. Includes the full IELTS Academic Course, all tests, AI evaluations &amp; dedicated support.
                </p>

                <div className="space-y-3.5 mb-8">
                  <div className="flex gap-2.5 items-start text-xs text-slate-700 dark:text-slate-300">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span><strong>90 Days Extended Validity:</strong> 3 full months uninterrupted access</span>
                  </div>
                  <div className="flex gap-2.5 items-start text-xs text-slate-700 dark:text-slate-300">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span><strong>Academic Course:</strong> Full IELTS Academic Video Course</span>
                  </div>
                  <div className="flex gap-2.5 items-start text-xs text-slate-700 dark:text-slate-300">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span><strong>Full Mock Tests:</strong> Unlimited mock exams &amp; section tests</span>
                  </div>
                  <div className="flex gap-2.5 items-start text-xs text-slate-700 dark:text-slate-300">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span><strong>All Resources:</strong> Writing, Speaking &amp; Vocabulary Desks</span>
                  </div>
                  <div className="flex gap-2.5 items-start text-xs text-slate-700 dark:text-slate-300">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span><strong>Real-Time AI Evaluation:</strong> Instant scoring &amp; Leaderboard</span>
                  </div>
                  <div className="flex gap-2.5 items-start text-xs text-slate-700 dark:text-slate-300">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span><strong>Priority 24/7 Dedicated Support</strong> for exam preparation</span>
                  </div>
                </div>
              </div>

              <motion.button 
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onUpgradeClick({ id: "complete_3_months_2199", name: "3 Months Complete Scholar", price: 2199, duration: "3 Months (90 Days Access)" })}
                className="w-full bg-slate-200/80 dark:bg-slate-800 hover:bg-blue-600 hover:text-white text-blue-950 dark:text-slate-100 py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 text-xs font-mono uppercase tracking-wider transition cursor-pointer"
              >
                <CreditCard className="w-4 h-4" />
                <span>UPGRADE FOR 2199 ৳</span>
              </motion.button>
            </motion.div>

          </motion.div>

        </div>
      </section>

      {/* 8. FOOTER SECTION (GOOGLE STITCH EXACT FOOTER) */}
      <footer className="pt-20 pb-12 bg-white dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 text-left">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          
          {/* Column 1: Brand & Slogan */}
          <div className="space-y-6">
            <SoftwareLogo size="md" />
            
            <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm leading-relaxed">
              Practice. Transform. Conquer. Your complete AI-powered IELTS preparation platform — practice like it's test day.
            </p>

            <div className="space-y-2.5 text-xs text-slate-500 dark:text-slate-400 font-sans">
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0" />
                <span>ieltsptcofficial@gmail.com</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0" />
                <span>+8801854290006</span>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0" />
                <span>Uttara Dhaka , Bangladesh</span>
              </div>
            </div>
          </div>

          {/* Column 2: Platform Links */}
          <div>
            <h5 className="font-bold text-slate-900 dark:text-white mb-6 font-serif text-sm">Platform</h5>
            <ul className="space-y-3 text-xs text-slate-500 dark:text-slate-400">
              <li><button onClick={() => onNavClick("mock_full")} className="hover:text-blue-600 dark:hover:text-sky-400 transition cursor-pointer">Mock Tests</button></li>
              <li><button onClick={() => onNavClick("practice_writing")} className="hover:text-blue-600 dark:hover:text-sky-400 transition cursor-pointer">Writing Practice</button></li>
              <li><button onClick={() => onNavClick("practice_speaking")} className="hover:text-blue-600 dark:hover:text-sky-400 transition cursor-pointer">Speaking Practice</button></li>
              <li><button onClick={() => onNavClick("practice_vocab")} className="hover:text-blue-600 dark:hover:text-sky-400 transition cursor-pointer">Vocab Resources</button></li>
            </ul>
          </div>

          {/* Column 3: Resources */}
          <div>
            <h5 className="font-bold text-slate-900 dark:text-white mb-6 font-serif text-sm">Resources</h5>
            <ul className="space-y-3 text-xs text-slate-500 dark:text-slate-400">
              <li><button onClick={() => onNavClick("resources_vocabulary")} className="hover:text-blue-600 dark:hover:text-sky-400 transition cursor-pointer">Vocabulary</button></li>
              <li><button onClick={() => onNavClick("resources_grammar")} className="hover:text-blue-600 dark:hover:text-sky-400 transition cursor-pointer">Grammar</button></li>
              <li><button onClick={() => onNavClick("reports_performance")} className="hover:text-blue-600 dark:hover:text-sky-400 transition cursor-pointer">AI Feedback</button></li>
              <li><button onClick={() => onNavClick("reports_performance")} className="hover:text-blue-600 dark:hover:text-sky-400 transition cursor-pointer">Dashboard</button></li>
              <li><button onClick={() => onNavClick("subscription")} className="hover:text-blue-600 dark:hover:text-sky-400 transition cursor-pointer">Pricing</button></li>
            </ul>
          </div>

          {/* Column 4: Company */}
          <div>
            <h5 className="font-bold text-slate-900 dark:text-white mb-6 font-serif text-sm">Company</h5>
            <ul className="space-y-3 text-xs text-slate-500 dark:text-slate-400">
              <li><button onClick={() => onNavClick("help")} className="hover:text-blue-600 dark:hover:text-sky-400 transition cursor-pointer">About</button></li>
              <li><button onClick={() => onNavClick("help")} className="hover:text-blue-600 dark:hover:text-sky-400 transition cursor-pointer">Contact</button></li>
            </ul>
          </div>

        </div>

        {/* Bottom Copyright Bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 border-t border-slate-100 dark:border-slate-850 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-slate-400 dark:text-slate-500 text-xs font-mono">
            © 2026 PTC IELTS. All rights reserved.
          </div>
          <div className="flex gap-3">
            <motion.a 
              whileHover={{ scale: 1.2, rotate: 8 }}
              href="https://facebook.com" target="_blank" rel="noreferrer" className="w-9 h-9 bg-slate-100 dark:bg-slate-850 rounded-full flex items-center justify-center text-slate-500 hover:bg-blue-600 hover:text-white transition cursor-pointer"
            >
              <Globe className="w-4 h-4" />
            </motion.a>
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
