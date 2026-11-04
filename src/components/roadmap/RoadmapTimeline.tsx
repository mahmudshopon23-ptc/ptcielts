import React, { useState, useMemo } from "react";
import { motion } from "motion/react";
import { 
  Calendar, 
  Target, 
  CheckCircle2, 
  Clock, 
  RotateCw, 
  Edit3, 
  Sparkles, 
  BookOpen, 
  FileText, 
  Award, 
  Coffee, 
  Flag, 
  ChevronRight,
  ShieldCheck,
  AlertCircle
} from "lucide-react";

interface TaskItem {
  id: string;
  type: "course" | "practice" | "mock" | "rest";
  label: string;
  estMinutes: number;
}

interface WeekItem {
  weekNumber: number;
  title: string;
  focusModules: string[];
  goal: string;
  tasks: TaskItem[];
  milestone: string;
}

interface RoadmapContent {
  summary: string;
  totalWeeks: number;
  examDate?: string | null;
  weeks: WeekItem[];
  examWeekAdvice?: string;
}

interface RoadmapTimelineProps {
  roadmap: {
    id: string;
    content: RoadmapContent;
    created_at: string;
  };
  survey: any;
  progressMap: Record<string, boolean>;
  onToggleTask: (taskId: string, done: boolean) => Promise<void>;
  onRegenerate: () => Promise<void>;
  onEditSurvey: () => void;
  isRegenerating: boolean;
  remainingGenerationsToday: number;
}

export default function RoadmapTimeline({
  roadmap,
  survey,
  progressMap,
  onToggleTask,
  onRegenerate,
  onEditSurvey,
  isRegenerating,
  remainingGenerationsToday
}: RoadmapTimelineProps) {
  const content = roadmap.content;
  const weeks = content.weeks || [];

  // Local optimistic task state
  const [localProgress, setLocalProgress] = useState<Record<string, boolean>>(progressMap || {});

  // Sync when parent progress updates
  React.useEffect(() => {
    setLocalProgress(progressMap || {});
  }, [progressMap]);

  // Overall statistics calculation
  const totalTasks = useMemo(() => {
    let count = 0;
    weeks.forEach(w => {
      count += (w.tasks || []).length;
    });
    return count;
  }, [weeks]);

  const completedCount = useMemo(() => {
    let done = 0;
    weeks.forEach(w => {
      (w.tasks || []).forEach(t => {
        if (localProgress[t.id]) done++;
      });
    });
    return done;
  }, [weeks, localProgress]);

  const progressPercentage = useMemo(() => {
    if (totalTasks === 0) return 0;
    return Math.min(100, Math.round((completedCount / totalTasks) * 100));
  }, [completedCount, totalTasks]);

  // Days remaining calculation
  const daysRemaining = useMemo(() => {
    if (!content.examDate) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const exam = new Date(content.examDate);
    const diff = Math.ceil((exam.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  }, [content.examDate]);

  // Determine current active week based on progress or default to Week 1
  const currentActiveWeekNumber = useMemo(() => {
    for (const w of weeks) {
      const allDone = (w.tasks || []).every(t => localProgress[t.id]);
      if (!allDone) return w.weekNumber;
    }
    return weeks[weeks.length - 1]?.weekNumber || 1;
  }, [weeks, localProgress]);

  // Handle task checkbox click with optimistic update
  const handleCheckboxClick = async (taskId: string) => {
    const nextState = !localProgress[taskId];
    setLocalProgress(prev => ({ ...prev, [taskId]: nextState }));
    try {
      await onToggleTask(taskId, nextState);
    } catch (err) {
      // Revert on error
      setLocalProgress(prev => ({ ...prev, [taskId]: !nextState }));
    }
  };

  // Helper for task type icons
  const getTaskIcon = (type: string) => {
    switch (type) {
      case "course":
        return <BookOpen className="h-3.5 w-3.5 text-blue-500" />;
      case "practice":
        return <FileText className="h-3.5 w-3.5 text-emerald-500" />;
      case "mock":
        return <Award className="h-3.5 w-3.5 text-amber-500" />;
      case "rest":
        return <Coffee className="h-3.5 w-3.5 text-indigo-400" />;
      default:
        return <CheckCircle2 className="h-3.5 w-3.5 text-slate-400" />;
    }
  };

  // Helper for module badge colors
  const getModuleBadgeClass = (moduleName: string) => {
    const m = moduleName.toLowerCase();
    if (m.includes("listening")) {
      return "bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800";
    }
    if (m.includes("reading")) {
      return "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800";
    }
    if (m.includes("writing")) {
      return "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800";
    }
    if (m.includes("speaking")) {
      return "bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800";
    }
    return "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700";
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-8 pb-16">
      
      {/* ================= 1. TOP SUMMARY HUD ================= */}
      <div className="relative rounded-3xl bg-gradient-to-br from-[#002147] via-[#052c5c] to-[#0a3871] text-white p-6 sm:p-8 shadow-xl border border-blue-900/40 overflow-hidden">
        
        {/* Decorative Golden Ambient Glow */}
        <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#c5a059]/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-6">
          
          {/* Top Row: Title, Target Band & Countdown */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center space-x-2 text-[11px] font-mono font-bold uppercase tracking-widest text-[#c5a059]">
                <Sparkles className="h-3.5 w-3.5 text-[#c5a059]" />
                <span>Personalized IELTS Master Plan</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-serif font-black tracking-tight text-white mt-1">
                {survey?.full_name ? `${survey.full_name}-এর স্টাডি রোডম্যাপ` : "আপনার স্টাডি রোডম্যাপ"}
              </h1>
            </div>

            <div className="flex items-center gap-3">
              {/* Exam Countdown Badge */}
              {daysRemaining !== null ? (
                <div className="px-4 py-2 bg-white/10 backdrop-blur-md rounded-2xl border border-white/15 flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-[#c5a059]" />
                  <div className="text-left">
                    <div className="text-[10px] font-mono uppercase text-slate-300">Exam Countdown</div>
                    <div className="text-xs font-bold text-white">পরীক্ষা আর {daysRemaining} দিন</div>
                  </div>
                </div>
              ) : (
                <div className="px-4 py-2 bg-white/10 backdrop-blur-md rounded-2xl border border-white/15 flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-[#c5a059]" />
                  <div className="text-left">
                    <div className="text-[10px] font-mono uppercase text-slate-300">Study Track</div>
                    <div className="text-xs font-bold text-white">{content.totalWeeks} সপ্তাহের প্ল্যান</div>
                  </div>
                </div>
              )}

              {/* Target Band Pill */}
              <div className="px-4 py-2 bg-[#c5a059]/20 backdrop-blur-md rounded-2xl border border-[#c5a059]/40 flex items-center space-x-2">
                <Target className="h-4 w-4 text-[#c5a059]" />
                <div className="text-left">
                  <div className="text-[10px] font-mono uppercase text-[#c5a059]">Target Band</div>
                  <div className="text-xs font-black text-white">Band {survey?.target_band || "7.5"}</div>
                </div>
              </div>
            </div>
          </div>

          {/* AI Coach Personal Summary */}
          {content.summary && (
            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-white/10 text-xs sm:text-sm leading-relaxed text-blue-50/95">
              <span className="font-bold text-[#c5a059] block mb-1">
                💡 স্টাডি কোচ নোট:
              </span>
              {content.summary}
            </div>
          )}

          {/* Progress Bar & Percentage */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-slate-300">
              <span>আপনি রোডম্যাপের <strong className="text-white font-bold">{progressPercentage}%</strong> পথ পার করেছেন</span>
              <span className="font-mono text-[11px] text-[#c5a059] font-bold">
                {completedCount} / {totalTasks} টাস্ক সম্পন্ন
              </span>
            </div>

            <div className="w-full bg-slate-950/40 h-2.5 rounded-full overflow-hidden border border-white/10">
              <motion.div
                className="h-full bg-gradient-to-r from-amber-400 via-amber-500 to-emerald-400 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${progressPercentage}%` }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              />
            </div>
          </div>

        </div>

      </div>

      {/* ================= 2. S-CURVE VERTICAL TIMELINE ================= */}
      <div className="relative pt-4">
        
        {/* Curved Timeline Center Spine SVG (Visible on MD screens and above) */}
        <div className="hidden md:block absolute left-1/2 top-10 bottom-10 -translate-x-1/2 w-48 pointer-events-none opacity-40 dark:opacity-20">
          <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 1000">
            <path
              d="M 50,0 Q 85,120 50,240 T 50,480 T 50,720 T 50,960 L 50,1000"
              fill="none"
              stroke="#c5a059"
              strokeWidth="2.5"
              strokeDasharray="6,6"
            />
          </svg>
        </div>

        {/* Mobile Left Spine Line */}
        <div className="md:hidden absolute left-5 top-8 bottom-8 w-0.5 bg-gradient-to-b from-[#c5a059] via-blue-500 to-emerald-500 opacity-30" />

        {/* Weeks Nodes List */}
        <div className="space-y-8 md:space-y-12">
          {weeks.map((week, idx) => {
            const isEven = idx % 2 === 0;
            const isCurrentWeek = week.weekNumber === currentActiveWeekNumber;
            const weekTasks = week.tasks || [];
            const weekTasksDone = weekTasks.every(t => localProgress[t.id]);
            const weekProgressCount = weekTasks.filter(t => localProgress[t.id]).length;

            return (
              <div 
                key={week.weekNumber}
                className={`relative flex flex-col md:flex-row items-center gap-6 ${
                  isEven ? "md:flex-row" : "md:flex-row-reverse"
                }`}
              >
                {/* 1. Timeline Node Anchor */}
                <div className="absolute left-5 md:left-1/2 -translate-x-1/2 z-20 flex flex-col items-center">
                  <div 
                    className={`w-9 h-9 sm:w-11 sm:h-11 rounded-2xl flex items-center justify-center text-xs font-black transition-all shadow-md ${
                      weekTasksDone
                        ? "bg-emerald-600 text-white shadow-emerald-500/20"
                        : isCurrentWeek
                        ? "bg-gradient-to-tr from-[#002147] to-amber-500 text-white ring-4 ring-amber-400/40 shadow-lg shadow-amber-500/30 scale-110"
                        : "bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    {weekTasksDone ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      <span>W{week.weekNumber}</span>
                    )}
                  </div>
                  
                  {isCurrentWeek && (
                    <span className="mt-1 px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase tracking-wider bg-amber-500 text-slate-950 shadow-xs">
                      Active
                    </span>
                  )}
                </div>

                {/* 2. Content Card */}
                <div className={`w-full md:w-[calc(50%-2.5rem)] pl-12 md:pl-0 ${isEven ? "md:pr-2" : "md:pl-2"}`}>
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{ duration: 0.35, delay: idx * 0.05 }}
                    className={`rounded-3xl p-5 sm:p-6 transition-all border shadow-sm ${
                      isCurrentWeek
                        ? "bg-white dark:bg-slate-900 border-amber-400/80 dark:border-amber-500/80 shadow-md shadow-amber-500/5 ring-1 ring-amber-400/30"
                        : weekTasksDone
                        ? "bg-slate-50/80 dark:bg-slate-950/50 border-emerald-200/60 dark:border-emerald-900/40 opacity-90"
                        : "bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800"
                    }`}
                  >
                    
                    {/* Card Header: Week Pill, Focus Modules & Progress */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-mono font-black text-slate-900 dark:text-white uppercase tracking-wider">
                          Week {week.weekNumber}
                        </span>
                        
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {(week.focusModules || []).map(fm => (
                            <span 
                              key={fm}
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border ${getModuleBadgeClass(fm)}`}
                            >
                              {fm}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="text-[10px] font-mono font-bold text-slate-400">
                        {weekProgressCount} / {weekTasks.length} টাস্ক
                      </div>
                    </div>

                    {/* Week Title & Goal */}
                    <div className="py-3 space-y-1">
                      <h3 className="text-base sm:text-lg font-serif font-bold text-slate-900 dark:text-white">
                        {week.title}
                      </h3>
                      {week.goal && (
                        <p className="text-xs text-slate-600 dark:text-slate-300 flex items-start space-x-1.5">
                          <Target className="h-3.5 w-3.5 text-blue-500 shrink-0 mt-0.5" />
                          <span><strong>লক্ষ্য:</strong> {week.goal}</span>
                        </p>
                      )}
                    </div>

                    {/* Task Checklist */}
                    <div className="space-y-2 pt-1 pb-2">
                      {weekTasks.map(task => {
                        const isDone = Boolean(localProgress[task.id]);
                        return (
                          <button
                            key={task.id}
                            type="button"
                            onClick={() => handleCheckboxClick(task.id)}
                            className={`w-full p-2.5 rounded-xl transition text-left cursor-pointer flex items-center justify-between gap-3 border ${
                              isDone
                                ? "bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200/60 dark:border-emerald-900/40 text-emerald-900 dark:text-emerald-200"
                                : "bg-slate-50 dark:bg-slate-950/60 hover:bg-slate-100 dark:hover:bg-slate-800/80 border-slate-200/60 dark:border-slate-800 text-slate-800 dark:text-slate-200"
                            }`}
                          >
                            <div className="flex items-center space-x-2.5 min-w-0">
                              <div className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition ${
                                isDone 
                                  ? "bg-emerald-600 border-emerald-600 text-white" 
                                  : "border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800"
                              }`}>
                                {isDone && <CheckCircle2 className="h-3.5 w-3.5" />}
                              </div>

                              <div className="flex items-center space-x-2 truncate">
                                {getTaskIcon(task.type)}
                                <span className={`text-xs font-medium truncate ${isDone ? "line-through text-slate-400 dark:text-slate-500" : ""}`}>
                                  {task.label}
                                </span>
                              </div>
                            </div>

                            {task.estMinutes > 0 && (
                              <span className="text-[10px] font-mono text-slate-400 shrink-0 flex items-center space-x-1">
                                <Clock className="h-3 w-3" />
                                <span>{task.estMinutes}m</span>
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Weekly Milestone Marker */}
                    {week.milestone && (
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center space-x-1.5 text-[11px] font-medium text-amber-700 dark:text-amber-400">
                        <Flag className="h-3.5 w-3.5 shrink-0" />
                        <span><strong>সাপ্তাহিক মাইলস্টোন:</strong> {week.milestone}</span>
                      </div>
                    )}

                  </motion.div>
                </div>

                {/* Empty opposite side for spacing on MD screens */}
                <div className="hidden md:block md:w-[calc(50%-2.5rem)]" />

              </div>
            );
          })}
        </div>

      </div>

      {/* ================= 3. EXAM WEEK ADVICE CARD ================= */}
      {content.examWeekAdvice && (
        <div className="rounded-3xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 p-6 text-slate-800 dark:text-slate-200 space-y-2">
          <div className="flex items-center space-x-2 text-amber-700 dark:text-amber-400 font-bold text-sm">
            <ShieldCheck className="h-5 w-5" />
            <span>চূড়ান্ত পরীক্ষার সপ্তাহের পরামর্শ (Final Exam Advice)</span>
          </div>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {content.examWeekAdvice}
          </p>
        </div>
      )}

      {/* ================= 4. BOTTOM ACTION BUTTONS ================= */}
      <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
        
        {/* Regenerate Button */}
        <button
          type="button"
          onClick={onRegenerate}
          disabled={isRegenerating || remainingGenerationsToday <= 0}
          className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition flex items-center space-x-2 border cursor-pointer ${
            isRegenerating || remainingGenerationsToday <= 0
              ? "opacity-50 cursor-not-allowed bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700"
              : "bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 shadow-sm"
          }`}
          title="নতুন টেস্টের স্কোর ও মিস্টেক ব্যাংকের তথ্যের ভিত্তিতে রোডম্যাপ রি-জেনারেট করুন"
        >
          <RotateCw className={`h-4 w-4 text-blue-500 ${isRegenerating ? "animate-spin" : ""}`} />
          <span>রোডম্যাপ রিজেনারেট করুন</span>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500">
            আজকে বাকি: {remainingGenerationsToday}/৩
          </span>
        </button>

        {/* Update Answers Button */}
        <button
          type="button"
          onClick={onEditSurvey}
          disabled={isRegenerating}
          className="px-5 py-2.5 rounded-2xl text-xs font-bold bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 shadow-sm transition flex items-center space-x-2 cursor-pointer"
          title="পরীক্ষার তারিখ বা পড়ার সময়ে কোনো পরিবর্তন আসলে সার্ভের উত্তর আপডেট করুন"
        >
          <Edit3 className="h-4 w-4 text-amber-500" />
          <span>উত্তর পরিবর্তন করুন (Update answers)</span>
        </button>

      </div>

    </div>
  );
}
