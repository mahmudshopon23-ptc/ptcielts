import React, { useState } from "react";
import { Sparkles, ArrowRight, Play, Star, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface HeroBannerProps {
  onStartPractice: () => void;
  onOpenDemo?: () => void;
}

export default function HeroBanner({ onStartPractice, onOpenDemo }: HeroBannerProps) {
  const [showDemoModal, setShowDemoModal] = useState(false);

  const handleDemoClick = () => {
    if (onOpenDemo) {
      onOpenDemo();
    } else {
      setShowDemoModal(true);
    }
  };

  return (
    <section className="pt-16 pb-20 hero-gradient overflow-hidden relative rounded-3xl border border-slate-100 dark:border-slate-800">
      
      {/* Animated Floating Bubbles */}
      <motion.div 
        animate={{ y: [0, -15, 0], opacity: [0.2, 0.5, 0.2] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-5 left-10 w-60 h-60 bg-blue-300/30 dark:bg-blue-900/20 rounded-full blur-3xl pointer-events-none"
      />
      <motion.div 
        animate={{ y: [0, 15, 0], opacity: [0.2, 0.6, 0.2] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-5 right-10 w-80 h-80 bg-indigo-300/30 dark:bg-indigo-900/20 rounded-full blur-3xl pointer-events-none"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        
        {/* AI-Powered Badge */}
        <motion.div 
          initial={{ opacity: 0, y: -10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          whileHover={{ scale: 1.05, rotate: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className="inline-flex items-center gap-2 bg-white/90 dark:bg-slate-850/90 backdrop-blur-md px-5 py-2.5 rounded-full shadow-xs mb-8 border border-blue-100 dark:border-slate-750 cursor-pointer"
        >
          <motion.span 
            animate={{ rotate: [0, 15, -15, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-blue-600 dark:text-sky-400"
          >
            ✨
          </motion.span>
          <span className="text-blue-600 dark:text-sky-400 font-bold text-sm font-sans tracking-wide">
            AI-Powered IELTS Exam Preparation
          </span>
        </motion.div>

        {/* Main Title Headline */}
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, type: "spring" }}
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
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-slate-600 dark:text-slate-300 text-lg sm:text-xl max-w-3xl mx-auto mb-10 leading-relaxed font-sans"
        >
          Master every IELTS skill with an authentic exam interface, instant estimated band scores using official band descriptors, and targeted diagnostic feedback. Practice. Transform. Conquer.
        </motion.p>

        {/* Action Buttons */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-col sm:flex-row justify-center items-center gap-4 mb-14"
        >
          <motion.button 
            whileHover={{ scale: 1.05, y: -2, boxShadow: "0 20px 25px -5px rgba(37, 99, 235, 0.4)" }}
            whileTap={{ scale: 0.98 }}
            onClick={onStartPractice}
            className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all shadow-xl shadow-blue-200 dark:shadow-none cursor-pointer"
          >
            <span>Start Free Practice</span>
            <motion.div
              animate={{ x: [0, 5, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <ArrowRight className="w-5 h-5" />
            </motion.div>
          </motion.button>

          <motion.button 
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleDemoClick}
            className="w-full sm:w-auto bg-white/70 dark:bg-slate-800/80 backdrop-blur-md border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 px-8 py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 hover:bg-white dark:hover:bg-slate-800 transition cursor-pointer shadow-md"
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

      {/* Interactive Watch Demo Video Modal */}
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
                    onStartPractice();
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
    </section>
  );
}
