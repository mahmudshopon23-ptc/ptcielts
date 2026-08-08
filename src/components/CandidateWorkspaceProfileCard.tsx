import React from "react";
import { Bookmark, User, Activity } from "lucide-react";
import { motion } from "motion/react";
import { useSupabase } from "../context/SupabaseContext";

interface CandidateWorkspaceProfileCardProps {
  completedMocksCount: number;
  averageBand: string;
  totalHighlightsCount: number;
  onViewPerformanceReport: () => void;
}

export default function CandidateWorkspaceProfileCard({
  completedMocksCount,
  averageBand,
  totalHighlightsCount,
  onViewPerformanceReport,
}: CandidateWorkspaceProfileCardProps) {
  const {
    user,
    candidateName,
    setCandidateName,
    mobileNumber,
    setMobileNumber,
    targetBand,
    setTargetBand,
    examDate,
    setExamDate,
  } = useSupabase();

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="grid grid-cols-1 md:grid-cols-3 gap-6"
    >
      {/* Candidate Workspace Profile Card */}
      <div className="md:col-span-2 bg-white dark:bg-slate-900 border border-blue-100/80 dark:border-slate-800 p-6 rounded-3xl shadow-sm relative overflow-hidden flex flex-col justify-between">
        {/* Top right subtle background accent */}
        <div className="absolute top-[-20%] right-[-10%] w-48 h-48 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="space-y-4 relative z-10 w-full">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center space-x-2">
              <Bookmark className="h-4.5 w-4.5 text-blue-600 dark:text-sky-400" />
              <span className="text-xs font-mono uppercase tracking-wider text-slate-900 dark:text-slate-100 font-extrabold block">
                Candidate Workspace Profile
              </span>
            </div>

            {/* Side info: Logged in account status badge */}
            <div className="flex items-center gap-2 self-start sm:self-auto">
              {user && !user.isAnonymous ? (
                <div className="flex items-center space-x-2 bg-blue-50/80 dark:bg-slate-800/80 border border-blue-200/60 dark:border-slate-700/60 px-3 py-1 rounded-full">
                  <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse shrink-0"></span>
                  <span className="text-[10px] font-mono font-bold text-blue-800 dark:text-sky-300 truncate max-w-[220px]">
                    Logged in: {user.email}
                  </span>
                </div>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200/50 dark:border-slate-700/50">
                  GUEST MODE
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
            {/* Candidate Name Input */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                Candidate Name
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-4 w-4 text-blue-500/80 dark:text-sky-400" />
                </span>
                <input
                  type="text"
                  value={candidateName}
                  onChange={(e) => setCandidateName(e.target.value)}
                  placeholder="Enter candidate registration name..."
                  className="w-full pl-9 pr-3 py-2 bg-slate-50/80 dark:bg-slate-850 border border-slate-200 dark:border-slate-750 rounded-xl text-xs font-semibold text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all"
                />
              </div>
            </div>

            {/* Mobile / WhatsApp Number Input */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                Mobile / WhatsApp Number
              </label>
              <input
                type="tel"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                placeholder="e.g. +8801700000000"
                className="w-full px-3 py-2 bg-slate-50/80 dark:bg-slate-850 border border-slate-200 dark:border-slate-750 rounded-xl text-xs font-mono font-semibold text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all"
              />
            </div>

            {/* Target Band Score Select */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                Target Band Score
              </label>
              <select
                value={targetBand}
                onChange={(e) => setTargetBand(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50/80 dark:bg-slate-850 border border-slate-200 dark:border-slate-750 rounded-xl text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 cursor-pointer"
              >
                <option value="6.0">Band 6.0</option>
                <option value="6.5">Band 6.5</option>
                <option value="7.0">Band 7.0</option>
                <option value="7.5">Band 7.5</option>
                <option value="8.0">Band 8.0</option>
                <option value="8.5">Band 8.5</option>
                <option value="9.0">Band 9.0</option>
              </select>
            </div>

            {/* Estimated Exam Date Picker */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                Estimated Exam Date
              </label>
              <input
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50/80 dark:bg-slate-850 border border-slate-200 dark:border-slate-750 rounded-xl text-xs font-semibold text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 font-mono cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Highlights & Performance Tracker Panel */}
      <div className="bg-white dark:bg-slate-900 border border-blue-100/80 dark:border-slate-800 p-6 rounded-3xl shadow-sm relative overflow-hidden flex flex-col justify-between text-left group">
        <div className="space-y-3 relative z-10">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-900 dark:text-slate-100 font-extrabold flex items-center gap-1.5">
              <Activity className="h-4 w-4 text-blue-600 dark:text-sky-400" />
              Highlights &amp; Performance
            </span>
            <span className="text-[10px] font-mono font-extrabold text-blue-600 dark:text-sky-400 bg-blue-50 dark:bg-slate-800 px-2 py-0.5 rounded-full border border-blue-200/30">
              Band {averageBand}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="p-3 rounded-2xl bg-slate-50/80 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 space-y-0.5">
              <span className="text-[9px] font-mono font-bold text-slate-400 uppercase block">Average Band</span>
              <span className="text-2xl font-serif font-black text-slate-900 dark:text-slate-50 block leading-tight">
                {averageBand}
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50/80 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 space-y-0.5">
              <span className="text-[9px] font-mono font-bold text-slate-400 uppercase block">Evaluated Tests</span>
              <span className="text-2xl font-serif font-black text-slate-900 dark:text-slate-50 block leading-tight">
                {completedMocksCount}
              </span>
            </div>
          </div>

          <div className="flex justify-between items-center text-xs pt-1">
            <span className="text-slate-500 font-serif text-[11px]">Pinned Highlights &amp; Notes:</span>
            <span className="font-mono font-bold text-blue-600 dark:text-sky-400">{totalHighlightsCount} Points</span>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 mt-3">
          <button
            onClick={onViewPerformanceReport}
            className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-xs font-bold font-mono transition shadow-3xs flex items-center justify-center space-x-1.5 cursor-pointer uppercase tracking-wider"
          >
            <Activity className="h-3.5 w-3.5 text-white" />
            <span>View Performance Report</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}
