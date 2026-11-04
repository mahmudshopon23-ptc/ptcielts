import React, { useState, useMemo, useRef, useEffect } from "react";
import "./RoadmapDesign.css";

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
  const [justCompletedWeek, setJustCompletedWeek] = useState<number | null>(null);

  const activeNodeRef = useRef<HTMLDivElement | null>(null);

  // Sync when parent progress updates
  useEffect(() => {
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

  // Determine current active week based on progress: first week with incomplete tasks, fallback W1
  const currentActiveWeekNumber = useMemo(() => {
    for (const w of weeks) {
      const allDone = (w.tasks || []).length > 0 && (w.tasks || []).every(t => localProgress[t.id]);
      if (!allDone) return w.weekNumber;
    }
    return weeks[weeks.length - 1]?.weekNumber || 1;
  }, [weeks, localProgress]);

  // Auto-scroll to current week node on mount
  useEffect(() => {
    if (activeNodeRef.current) {
      const timer = setTimeout(() => {
        activeNodeRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 400);
      return () => clearTimeout(timer);
    }
  }, []);

  // Handle task checkbox click with optimistic update & check for week completion
  const handleCheckboxClick = async (taskId: string, weekNumber: number) => {
    const nextState = !localProgress[taskId];
    const updatedMap = { ...localProgress, [taskId]: nextState };
    setLocalProgress(updatedMap);

    // Check if this action completes the week
    const targetWeek = weeks.find(w => w.weekNumber === weekNumber);
    if (targetWeek && nextState) {
      const isNowDone = (targetWeek.tasks || []).every(t => updatedMap[t.id]);
      if (isNowDone) {
        setJustCompletedWeek(weekNumber);
        setTimeout(() => setJustCompletedWeek(null), 1200);
      }
    }

    try {
      await onToggleTask(taskId, nextState);
    } catch (err) {
      // Revert on error
      setLocalProgress(prev => ({ ...prev, [taskId]: !nextState }));
    }
  };

  return (
    <div className="w-full max-w-[1300px] mx-auto space-y-8 pb-20 px-2 sm:px-4">
      
      {/* ================= 1. STICKY TOP HEADER HUD (Clean White & Royal Blue) ================= */}
      <div className="sticky top-2 z-40 rounded-2xl bg-white/95 backdrop-blur-md text-slate-900 p-4 sm:p-6 shadow-sm border border-slate-200/90 transition-all">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          
          {/* Left: Title + Candidate Name */}
          <div>
            <div className="flex items-center space-x-2 text-[11px] font-bold uppercase tracking-widest text-blue-600">
              <svg className="w-4 h-4 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
              </svg>
              <span>Personalized IELTS Master Plan</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 mt-0.5">
              {survey?.full_name ? `${survey.full_name}-এর স্টাডি রোডম্যাপ` : "আপনার স্টাডি রোডম্যাপ"}
            </h1>
          </div>

          {/* Right: Circular Progress, Target Band, Countdown */}
          <div className="flex items-center gap-3 flex-wrap">
            
            {/* Circular Progress Meter */}
            <div className="flex items-center space-x-3 px-4 py-2 rounded-xl bg-slate-50 border border-slate-200">
              <div className="relative w-10 h-10 shrink-0">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="#e2e8f0"
                    strokeWidth="3.5"
                  />
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="#2563eb"
                    strokeWidth="3.5"
                    strokeDasharray={`${progressPercentage}, 100`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-blue-700">
                  {progressPercentage}%
                </div>
              </div>
              <div className="text-left hidden sm:block">
                <div className="text-[10px] font-semibold uppercase text-slate-500">অগ্রগতি (Progress)</div>
                <div className="text-xs font-bold text-slate-900">
                  {completedCount} / {totalTasks} টাস্ক সম্পন্ন
                </div>
              </div>
            </div>

            {/* Target Band Chip */}
            <div className="px-4 py-2 rounded-xl bg-blue-50 border border-blue-200 flex items-center space-x-1.5 text-xs font-bold text-blue-700">
              <svg className="w-4 h-4 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <circle cx="12" cy="12" r="6" />
                <circle cx="12" cy="12" r="2" fill="currentColor" />
              </svg>
              <span>Target Band {survey?.target_band || "7.5"}</span>
            </div>

            {/* Exam Countdown Chip */}
            {daysRemaining !== null && (
              <div className="px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 flex items-center space-x-1.5 text-xs font-bold text-slate-800">
                <svg className="w-4 h-4 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                <span>পরীক্ষা আর {daysRemaining} দিন</span>
              </div>
            )}

          </div>

        </div>
      </div>

      {/* ================= 2. স্টাডি কোচ নোট CARD ================= */}
      {content.summary && (
        <div className="rounded-2xl bg-white border border-slate-200 border-l-4 border-l-blue-600 p-5 sm:p-6 shadow-xs flex items-start space-x-4">
          <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0 text-blue-600 shadow-xs mt-0.5">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
              <path d="M6 12v5c3 3 9 3 12 0v-5" />
            </svg>
          </div>
          <div className="space-y-1 min-w-0">
            <span className="font-bold text-xs uppercase tracking-wider text-blue-700 block">
              💡 স্টাডি কোচ নোট:
            </span>
            <p className="text-sm sm:text-base leading-relaxed text-slate-700">
              {content.summary}
            </p>
          </div>
        </div>
      )}

      {/* ================= 3. STRUCTURAL MILESTONE JOURNEY TIMELINE ================= */}
      <div className="relative pt-6">
        
        {/* Desktop Central Spine (Continuous vibrant blue track) */}
        <div className="hidden md:block absolute left-1/2 top-8 bottom-8 -translate-x-1/2 w-1 pointer-events-none z-0 bg-gradient-to-b from-blue-600 via-blue-400 to-indigo-200 rounded-full opacity-40" />

        {/* Mobile Left Spine */}
        <div className="md:hidden absolute left-6 top-8 bottom-8 -translate-x-1/2 w-1 pointer-events-none z-0 bg-gradient-to-b from-blue-600 via-blue-400 to-indigo-200 rounded-full opacity-40" />

        {/* Weeks Nodes & Cards List */}
        <div className="space-y-10 md:space-y-12 relative z-10">
          {weeks.map((week, idx) => {
            const isEven = idx % 2 === 0;
            const isCurrentWeek = week.weekNumber === currentActiveWeekNumber;
            const weekTasks = week.tasks || [];
            const weekTasksDone = weekTasks.length > 0 && weekTasks.every(t => localProgress[t.id]);
            const weekProgressCount = weekTasks.filter(t => localProgress[t.id]).length;
            const isLocked = !weekTasksDone && !isCurrentWeek && week.weekNumber > currentActiveWeekNumber;

            return (
              <div 
                key={week.weekNumber}
                className={`relative flex flex-col md:flex-row items-center gap-6 ${
                  isEven ? "md:flex-row" : "md:flex-row-reverse"
                }`}
              >
                {/* 1. Week Node Anchor */}
                <div 
                  ref={isCurrentWeek ? activeNodeRef : undefined}
                  className="absolute left-6 md:left-1/2 -translate-x-1/2 z-20 flex flex-col items-center"
                >
                  {/* Active Week Floating Pill */}
                  {isCurrentWeek && (
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-blue-600 text-white text-[11px] font-bold whitespace-nowrap shadow-md flex items-center space-x-1.5 z-30">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                      <span>এখানে আছেন</span>
                    </div>
                  )}

                  {/* Node Medallion: 3 States (Completed, Active, Locked/Future) */}
                  <div 
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xs font-mono font-black transition-all shadow-md relative ${
                      weekTasksDone
                        ? "bg-emerald-500 text-white shadow-emerald-500/20 ring-4 ring-emerald-50"
                        : isCurrentWeek
                        ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30 ring-4 ring-blue-100 scale-105"
                        : "bg-white border-2 border-slate-300 text-slate-400"
                    }`}
                  >
                    {weekTasksDone ? (
                      <div className="relative flex items-center justify-center">
                        <svg className="w-6 h-6 stroke-white" viewBox="0 0 24 24" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </div>
                    ) : isLocked ? (
                      <div className="flex flex-col items-center">
                        <svg className="w-3.5 h-3.5 mb-0.5 stroke-slate-400" viewBox="0 0 24 24" fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                        <span className="text-[9px]">W{week.weekNumber}</span>
                      </div>
                    ) : (
                      <span>W{week.weekNumber}</span>
                    )}
                  </div>
                </div>

                {/* 2. Content Card (Spacious structural layout) */}
                <div className={`w-full md:w-[calc(50%-3rem)] pl-16 md:pl-0 ${isEven ? "md:pr-6" : "md:pl-6"}`}>
                  <div
                    className={`relative rounded-2xl p-6 sm:p-7 transition-all border shadow-sm ${
                      weekTasksDone
                        ? "bg-white border-slate-200 border-l-4 border-l-emerald-500"
                        : isCurrentWeek
                        ? "bg-white border-blue-500 ring-2 ring-blue-500/10 shadow-lg shadow-blue-500/5"
                        : "bg-white border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    
                    {/* Confetti Burst upon completing a week */}
                    {justCompletedWeek === week.weekNumber && (
                      <div className="absolute top-2 right-6 pointer-events-none z-30">
                        {[...Array(9)].map((_, cIdx) => (
                          <span
                            key={cIdx}
                            className="rm-confetti-piece"
                            style={{
                              backgroundColor: cIdx % 3 === 0 ? "#2563eb" : cIdx % 3 === 1 ? "#10b981" : "#6366f1",
                              "--cx": `${(cIdx - 4) * 16}px`,
                              "--cy": `${-25 - (cIdx % 3) * 15}px`,
                              "--cr": `${cIdx * 40}deg`
                            } as any}
                          />
                        ))}
                      </div>
                    )}

                    {/* Card Header: Week Badge, Focus Modules & Progress */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                      <div className="flex items-center space-x-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${
                          weekTasksDone
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : isCurrentWeek
                            ? "bg-blue-600 text-white"
                            : "bg-slate-100 text-slate-700"
                        }`}>
                          WEEK {week.weekNumber}
                        </span>
                        
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {(week.focusModules || []).map(fm => (
                            <span 
                              key={fm}
                              className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-blue-50 text-blue-700 border border-blue-100"
                            >
                              {fm}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="text-xs font-bold text-slate-500">
                        {weekProgressCount} / {weekTasks.length} টাস্ক
                      </div>
                    </div>

                    {/* Week Title & Goal */}
                    <div className="py-3.5 space-y-2">
                      <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                        {week.title}
                      </h3>
                      {week.goal && (
                        <div className="text-xs sm:text-sm text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100 flex items-start space-x-2">
                          <span className="text-blue-600 font-bold shrink-0">🎯</span>
                          <span><strong>লক্ষ্য:</strong> {week.goal}</span>
                        </div>
                      )}
                    </div>

                    {/* Task Checklist */}
                    <div className="space-y-2.5 pt-1 pb-1">
                      {weekTasks.map(task => {
                        const isDone = Boolean(localProgress[task.id]);
                        return (
                          <button
                            key={task.id}
                            type="button"
                            onClick={() => handleCheckboxClick(task.id, week.weekNumber)}
                            className={`w-full p-3 rounded-xl transition text-left cursor-pointer flex items-center justify-between gap-3 border ${
                              isDone
                                ? "bg-slate-50 border-slate-200 text-slate-500"
                                : "bg-white hover:bg-blue-50/40 hover:border-blue-200 border-slate-200 text-slate-800"
                            }`}
                          >
                            <div className="flex items-center space-x-3 min-w-0">
                              {/* Custom 22px Royal Blue Checkbox */}
                              <div className={`w-[22px] h-[22px] rounded-md border-2 flex items-center justify-center shrink-0 transition ${
                                isDone 
                                  ? "bg-blue-600 border-blue-600 text-white rm-checkbox-pop" 
                                  : "border-slate-300 bg-white"
                              }`}>
                                {isDone && (
                                  <svg className="w-3.5 h-3.5 stroke-current" viewBox="0 0 24 24" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="20 6 9 17 4 12" />
                                  </svg>
                                )}
                              </div>

                              <span className={`text-xs sm:text-sm font-semibold truncate ${
                                isDone ? "line-through text-slate-400" : "text-slate-800"
                              }`}>
                                {task.label}
                              </span>
                            </div>

                            {task.estMinutes > 0 && (
                              <span className="text-xs font-mono px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-600 shrink-0 font-bold">
                                {task.estMinutes}m
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Milestone Footer: Soft Blue Gradient */}
                    {week.milestone && (
                      <div className="bg-gradient-to-r from-blue-50/80 to-indigo-50/60 border-t border-blue-100 rounded-b-2xl px-5 py-3 -mx-6 -mb-6 sm:-mx-7 sm:-mb-7 mt-4 flex items-center space-x-2.5 text-xs font-semibold text-blue-900">
                        <svg className="w-4 h-4 text-blue-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="12" cy="8" r="7" />
                          <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
                        </svg>
                        <span><strong>সাপ্তাহিক মাইলস্টোন:</strong> {week.milestone}</span>
                      </div>
                    )}

                  </div>
                </div>

                {/* Empty opposite side for balanced staggered layout on MD screens */}
                <div className="hidden md:block md:w-[calc(50%-3rem)]" />

              </div>
            );
          })}
        </div>

      </div>

      {/* ================= 4. FINAL EXAM WEEK ADVICE CARD (Royal Blue Gradient) ================= */}
      {content.examWeekAdvice && (
        <div className="rounded-3xl bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-950 text-white p-6 sm:p-8 space-y-3 shadow-xl border border-blue-700/50 relative overflow-hidden">
          <div className="absolute top-2 right-6 text-white/10 text-7xl font-serif font-black select-none pointer-events-none">
            “
          </div>
          <div className="flex items-center space-x-2.5 text-blue-200 font-bold text-sm sm:text-base">
            <svg className="w-5 h-5 text-blue-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            <span>চূড়ান্ত পরীক্ষার সপ্তাহের পরামর্শ (Final Exam Advice)</span>
          </div>
          <p className="text-xs sm:text-sm leading-relaxed text-blue-50/90 relative z-10 font-medium">
            {content.examWeekAdvice}
          </p>
        </div>
      )}

      {/* ================= 5. BOTTOM ACTION BUTTONS ================= */}
      <div className="pt-6 flex flex-col sm:flex-row items-center justify-center gap-4">
        
        {/* Regenerate Button: Primary Royal Blue Button */}
        <button
          type="button"
          onClick={onRegenerate}
          disabled={isRegenerating || remainingGenerationsToday <= 0}
          className="rm-btn-primary px-7 py-3.5 text-xs sm:text-sm font-bold flex items-center space-x-2.5 cursor-pointer shadow-lg shadow-blue-600/20"
          title="নতুন টেস্টের স্কোর ও মিস্টেক ব্যাংকের তথ্যের ভিত্তিতে রোডম্যাপ রি-জেনারেট করুন"
        >
          <svg className={`w-4 h-4 text-white ${isRegenerating ? "animate-spin" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
          </svg>
          <span>রোডম্যাপ রিজেনারেট করুন</span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/20 text-white font-bold">
            আজকে বাকি: {remainingGenerationsToday}/৩
          </span>
        </button>

        {/* Update Answers Button: Clean Secondary White Button */}
        <button
          type="button"
          onClick={onEditSurvey}
          disabled={isRegenerating}
          className="rm-btn-secondary px-7 py-3.5 text-xs sm:text-sm font-bold flex items-center space-x-2 cursor-pointer shadow-xs"
          title="পরীক্ষার তারিখ বা পড়ার সময়ে কোনো পরিবর্তন আসলে সার্ভের উত্তর আপডেট করুন"
        >
          <svg className="w-4 h-4 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
          </svg>
          <span>উত্তর পরিবর্তন করুন (Update answers)</span>
        </button>

      </div>

    </div>
  );
}
