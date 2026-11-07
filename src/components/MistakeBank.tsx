import React, { useState, useEffect, useMemo } from "react";
import { 
  AlertCircle, 
  CheckCircle2, 
  Volume2, 
  BookOpen, 
  PenTool, 
  Mic, 
  Filter, 
  RefreshCw, 
  ArrowLeft, 
  ChevronRight, 
  Check, 
  Layers,
  Sparkles,
  TrendingUp,
  Target,
  Search,
  CheckCheck
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useSupabase } from "../context/SupabaseContext";

interface MistakeBankProps {
  candidateName?: string;
  onSelectModule: (module: "reading" | "writing" | "listening" | "speaking" | "submission-desk" | "full-mock", testId: number) => void;
  onBackToDashboard: () => void;
  onNavClick?: (navId: string) => void;
}

interface MistakeItem {
  id: string;
  user_id: string;
  email?: string;
  module: "listening" | "reading";
  test_id: number;
  test_name: string;
  question_no: string;
  question_prompt: string;
  user_answer: string;
  correct_answer: string;
  topic_tag?: string;
  is_reviewed: boolean;
  created_at: string;
}

interface ModuleAttemptItem {
  id: string;
  user_id: string;
  email?: string;
  module: "writing" | "speaking";
  test_id: number;
  test_name: string;
  band: number;
  criteria: any;
  created_at: string;
}

export default function MistakeBank({
  candidateName = "Candidate",
  onSelectModule,
  onBackToDashboard,
  onNavClick
}: MistakeBankProps) {
  const { user } = useSupabase();

  const [activeTab, setActiveTab] = useState<"listening" | "reading" | "writing" | "speaking">("listening");
  const [loading, setLoading] = useState<boolean>(true);
  const [stats, setStats] = useState<any>(null);
  
  // Lists
  const [listeningMistakes, setListeningMistakes] = useState<MistakeItem[]>([]);
  const [readingMistakes, setReadingMistakes] = useState<MistakeItem[]>([]);
  const [writingAttempts, setWritingAttempts] = useState<ModuleAttemptItem[]>([]);
  const [speakingAttempts, setSpeakingAttempts] = useState<ModuleAttemptItem[]>([]);

  // Filtering & Search
  const [selectedTopicTag, setSelectedTopicTag] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<"all" | "unreviewed" | "reviewed">("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [reviewingIds, setReviewingIds] = useState<Set<string>>(new Set());

  // Auth Bearer token getter
  const getAuthToken = () => {
    try {
      const authRaw = localStorage.getItem("sb-khglrnxrjregrqjlcwib-auth-token") || localStorage.getItem("supabase.auth.token");
      if (authRaw) {
        const parsed = JSON.parse(authRaw);
        return parsed?.access_token || parsed?.currentSession?.access_token || "";
      }
    } catch (_) {}
    return "";
  };

  // Fetch Stats and Lists
  const fetchData = async () => {
    setLoading(true);
    try {
      const token = getAuthToken();
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;
      if (user?.uid) headers["x-user-id"] = user.uid;

      // 1. Fetch Stats
      const statsRes = await fetch("/api/mistake-bank/stats", { headers });
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        if (statsData?.stats) setStats(statsData.stats);
      }

      // 2. Fetch Mistakes & Attempts
      const [lRes, rRes, wRes, sRes] = await Promise.all([
        fetch("/api/mistake-bank/list?module=listening", { headers }),
        fetch("/api/mistake-bank/list?module=reading", { headers }),
        fetch("/api/module-attempts/list?module=writing", { headers }),
        fetch("/api/module-attempts/list?module=speaking", { headers })
      ]);

      if (lRes.ok) {
        const d = await lRes.json();
        if (Array.isArray(d.mistakes)) setListeningMistakes(d.mistakes);
      }
      if (rRes.ok) {
        const d = await rRes.json();
        if (Array.isArray(d.mistakes)) setReadingMistakes(d.mistakes);
      }
      if (wRes.ok) {
        const d = await wRes.json();
        if (Array.isArray(d.attempts)) setWritingAttempts(d.attempts);
      }
      if (sRes.ok) {
        const d = await sRes.json();
        if (Array.isArray(d.attempts)) setSpeakingAttempts(d.attempts);
      }
    } catch (err) {
      console.warn("[Mistake Bank Fetch Notice]:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user?.uid]);

  // Mark single mistake as reviewed
  const handleMarkAsReviewed = async (id: string) => {
    if (reviewingIds.has(id)) return;
    setReviewingIds(prev => new Set(prev).add(id));

    // Optimistic UI update
    setListeningMistakes(prev => prev.map(m => m.id === id ? { ...m, is_reviewed: true } : m));
    setReadingMistakes(prev => prev.map(m => m.id === id ? { ...m, is_reviewed: true } : m));

    try {
      const token = getAuthToken();
      await fetch(`/api/mistake-bank/review/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(user?.uid ? { "x-user-id": user.uid } : {})
        },
        body: JSON.stringify({ isReviewed: true })
      });
    } catch (err) {
      console.warn("[Mistake Review Notice]:", err);
    } finally {
      setReviewingIds(prev => {
        const copy = new Set(prev);
        copy.delete(id);
        return copy;
      });
    }
  };

  // Format topic tag to user-friendly label
  const formatTopicTag = (tag: string) => {
    if (!tag) return "General Question";
    return tag
      .split("-")
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  };

  // Filtered lists for current tab
  const currentMistakesList = useMemo(() => {
    let list: MistakeItem[] = activeTab === "listening" ? listeningMistakes : readingMistakes;

    if (selectedTopicTag !== "all") {
      list = list.filter(item => (item.topic_tag || "general") === selectedTopicTag);
    }
    if (filterStatus === "unreviewed") {
      list = list.filter(item => !item.is_reviewed);
    } else if (filterStatus === "reviewed") {
      list = list.filter(item => item.is_reviewed);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(item => 
        (item.question_prompt && item.question_prompt.toLowerCase().includes(q)) ||
        (item.user_answer && item.user_answer.toLowerCase().includes(q)) ||
        (item.correct_answer && item.correct_answer.toLowerCase().includes(q)) ||
        (item.question_no && item.question_no.includes(q)) ||
        (item.test_name && item.test_name.toLowerCase().includes(q))
      );
    }
    return list;
  }, [activeTab, listeningMistakes, readingMistakes, selectedTopicTag, filterStatus, searchQuery]);

  // Available topic tags for filter dropdown
  const availableTopicTags = useMemo(() => {
    const list = activeTab === "listening" ? listeningMistakes : readingMistakes;
    const tagSet = new Set<string>();
    list.forEach(m => {
      if (m.topic_tag) tagSet.add(m.topic_tag);
    });
    return Array.from(tagSet);
  }, [activeTab, listeningMistakes, readingMistakes]);

  // Total mistake counts
  const totalMistakesCount = useMemo(() => {
    return listeningMistakes.length + readingMistakes.length;
  }, [listeningMistakes.length, readingMistakes.length]);

  const totalReviewedCount = useMemo(() => {
    return listeningMistakes.filter(m => m.is_reviewed).length + readingMistakes.filter(m => m.is_reviewed).length;
  }, [listeningMistakes, readingMistakes]);

  // Top weak topic
  const topWeakArea = useMemo(() => {
    const list = activeTab === "listening" ? listeningMistakes : readingMistakes;
    const counts: Record<string, number> = {};
    list.forEach(m => {
      const t = m.topic_tag || "General";
      counts[t] = (counts[t] || 0) + 1;
    });
    let maxTopic = "";
    let maxVal = 0;
    Object.entries(counts).forEach(([t, v]) => {
      if (v > maxVal) {
        maxVal = v;
        maxTopic = t;
      }
    });
    return maxTopic ? formatTopicTag(maxTopic) : null;
  }, [activeTab, listeningMistakes, readingMistakes]);

  return (
    <div className="w-full min-h-screen bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-stone-100 font-sans pb-24">
      
      {/* ================= TOP CLEAN APP BAR ================= */}
      <div className="bg-white dark:bg-stone-900 border-b border-stone-200/80 dark:border-stone-800 sticky top-0 z-30 shadow-xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          
          <div className="flex items-center space-x-3">
            <button
              onClick={onBackToDashboard}
              className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-600 dark:text-stone-300 transition cursor-pointer"
              title="Back to Dashboard"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-bold font-serif text-stone-950 dark:text-white">
                  Mistake Bank
                </h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                  {totalMistakesCount} Errors
                </span>
                {totalReviewedCount > 0 && (
                  <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    <Check className="h-3 w-3 mr-0.5" />
                    {totalReviewedCount} Reviewed
                  </span>
                )}
              </div>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Automatic error analysis and weak-topic diagnostics
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchData}
              disabled={loading}
              className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-600 dark:text-stone-300 transition cursor-pointer"
              title="Refresh Mistakes"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin text-blue-600" : ""}`} />
            </button>

            <button
              onClick={() => onSelectModule("full-mock", 1)}
              className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Layers className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Take Full Mock</span>
            </button>
          </div>

        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 space-y-6">

        {/* ================= 4 MODULE METRICS BAR (CLEAN & DIRECT) ================= */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { id: "listening", label: "Listening", count: listeningMistakes.length, icon: Volume2, color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-950/40", border: "border-blue-200/70 dark:border-blue-900/50" },
            { id: "reading", label: "Reading", count: readingMistakes.length, icon: BookOpen, color: "text-emerald-600", bg: "bg-emerald-50 dark:bg-emerald-950/40", border: "border-emerald-200/70 dark:border-emerald-900/50" },
            { id: "writing", label: "Writing", count: writingAttempts.length, icon: PenTool, color: "text-indigo-600", bg: "bg-indigo-50 dark:bg-indigo-950/40", border: "border-indigo-200/70 dark:border-indigo-900/50", isAttempt: true },
            { id: "speaking", label: "Speaking", count: speakingAttempts.length, icon: Mic, color: "text-rose-600", bg: "bg-rose-50 dark:bg-rose-950/40", border: "border-rose-200/70 dark:border-rose-900/50", isAttempt: true }
          ].map(mod => {
            const Icon = mod.icon;
            const isSelected = activeTab === mod.id;
            return (
              <button
                key={mod.id}
                onClick={() => {
                  setActiveTab(mod.id as any);
                  setSelectedTopicTag("all");
                  setSearchQuery("");
                }}
                className={`p-4 rounded-2xl border text-left transition cursor-pointer relative ${
                  isSelected
                    ? "bg-white dark:bg-stone-900 border-blue-600 shadow-md ring-2 ring-blue-500/20"
                    : "bg-white dark:bg-stone-900 border-stone-200/80 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700 shadow-2xs"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className={`h-8 w-8 rounded-xl ${mod.bg} ${mod.color} flex items-center justify-center`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="text-[10px] font-mono font-bold uppercase text-stone-400">
                    {mod.isAttempt ? "Submissions" : "Errors"}
                  </span>
                </div>
                <div className="text-2xl font-black font-mono text-stone-950 dark:text-white">
                  {mod.count}
                </div>
                <div className="text-xs font-semibold text-stone-600 dark:text-stone-300 mt-0.5">
                  {mod.label}
                </div>
              </button>
            );
          })}
        </div>

        {/* ================= WEAK SPOT INSIGHT (IF ANY ERRORS) ================= */}
        {topWeakArea && (activeTab === "listening" || activeTab === "reading") && (
          <div className="p-4 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/50 flex items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-xl bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                <Target className="h-4 w-4" />
              </div>
              <div>
                <span className="font-bold text-amber-900 dark:text-amber-200 block">
                  Most Frequent Error Topic: <span className="underline">{topWeakArea}</span>
                </span>
                <span className="text-amber-700/80 dark:text-amber-300/80">
                  Focus on keyword scanning and spelling accuracy for this question type.
                </span>
              </div>
            </div>
            <button
              onClick={() => onSelectModule(activeTab === "listening" ? "listening" : "reading", 1)}
              className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shrink-0 transition cursor-pointer"
            >
              Practice {activeTab === "listening" ? "Listening" : "Reading"}
            </button>
          </div>
        )}

        {/* ================= LISTINGS & CONTROLS ================= */}
        <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200/80 dark:border-stone-800 p-5 sm:p-6 space-y-4 shadow-2xs">
          
          {/* Controls Bar */}
          {(activeTab === "listening" || activeTab === "reading") && (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-4 border-b border-stone-100 dark:border-stone-800">
              
              {/* Search */}
              <div className="relative flex-1 max-w-sm">
                <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search question, prompt, or answer..."
                  className="w-full pl-9 pr-3 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs text-stone-900 dark:text-stone-100 placeholder-stone-400 focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                />
              </div>

              {/* Status and Topic Filters */}
              <div className="flex items-center gap-2 text-xs">
                {availableTopicTags.length > 0 && (
                  <select
                    value={selectedTopicTag}
                    onChange={e => setSelectedTopicTag(e.target.value)}
                    className="px-2.5 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs font-semibold text-stone-700 dark:text-stone-300 cursor-pointer focus:outline-hidden"
                  >
                    <option value="all">All Question Types</option>
                    {availableTopicTags.map(tag => (
                      <option key={tag} value={tag}>{formatTopicTag(tag)}</option>
                    ))}
                  </select>
                )}

                <div className="inline-flex rounded-xl bg-stone-100 dark:bg-stone-800 p-0.5 border border-stone-200 dark:border-stone-700">
                  <button
                    onClick={() => setFilterStatus("all")}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      filterStatus === "all" ? "bg-white dark:bg-stone-900 text-stone-950 dark:text-white shadow-xs" : "text-stone-500"
                    }`}
                  >
                    All
                  </button>
                  <button
                    onClick={() => setFilterStatus("unreviewed")}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      filterStatus === "unreviewed" ? "bg-white dark:bg-stone-900 text-stone-950 dark:text-white shadow-xs" : "text-stone-500"
                    }`}
                  >
                    Unreviewed
                  </button>
                  <button
                    onClick={() => setFilterStatus("reviewed")}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      filterStatus === "reviewed" ? "bg-white dark:bg-stone-900 text-stone-950 dark:text-white shadow-xs" : "text-stone-500"
                    }`}
                  >
                    Reviewed
                  </button>
                </div>
              </div>

            </div>
          )}

          {/* LISTENING & READING CARDS */}
          {(activeTab === "listening" || activeTab === "reading") && (
            <div>
              {currentMistakesList.length === 0 ? (
                <div className="py-12 px-4 text-center space-y-3">
                  <div className="h-12 w-12 mx-auto rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <CheckCircle2 className="h-6 w-6 stroke-[2]" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-stone-900 dark:text-white">
                      No errors in this filter
                    </h4>
                    <p className="text-xs text-stone-500 dark:text-stone-400 max-w-xs mx-auto mt-0.5">
                      {listeningMistakes.length + readingMistakes.length === 0
                        ? "Take any mock test to start automatic error diagnostics."
                        : "Try selecting a different filter or search query."}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {currentMistakesList.map((item, idx) => {
                    const isReviewed = item.is_reviewed;
                    const isPendingReview = reviewingIds.has(item.id);

                    return (
                      <div
                        key={item.id || idx}
                        className={`p-4 rounded-2xl border transition-all ${
                          isReviewed 
                            ? "bg-stone-50/50 dark:bg-stone-950/40 border-stone-200/60 dark:border-stone-850 opacity-70" 
                            : "bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800 shadow-2xs hover:border-stone-300 dark:hover:border-stone-700"
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          
                          <div className="space-y-2 flex-1 min-w-0">
                            
                            {/* Tags Bar */}
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="px-2 py-0.5 rounded-md bg-stone-100 dark:bg-stone-800 text-[10px] font-mono font-bold text-stone-700 dark:text-stone-300">
                                {item.test_name || `Test #${item.test_id || 1}`}
                              </span>
                              <span className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-[10px] font-mono font-bold border border-blue-200/60 dark:border-blue-900/60">
                                Question {item.question_no}
                              </span>
                              {item.topic_tag && (
                                <span className="px-2 py-0.5 rounded-md bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 text-[10px] font-mono font-medium">
                                  {formatTopicTag(item.topic_tag)}
                                </span>
                              )}
                              {isReviewed && (
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-mono font-bold">
                                  <Check className="h-2.5 w-2.5 mr-0.5" />
                                  Reviewed
                                </span>
                              )}
                            </div>

                            {/* Prompt */}
                            {item.question_prompt && (
                              <p className="text-xs text-stone-700 dark:text-stone-300 font-medium leading-relaxed">
                                {item.question_prompt}
                              </p>
                            )}

                            {/* Answer Comparison Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs">
                              <div className="p-2.5 rounded-xl bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200/60 dark:border-rose-900/40 text-rose-950 dark:text-rose-200">
                                <span className="text-[10px] font-mono font-bold uppercase text-rose-600 dark:text-rose-400 block mb-0.5">
                                  Your Answer:
                                </span>
                                <span className="font-bold break-words">{item.user_answer || "(Blank)"}</span>
                              </div>
                              <div className="p-2.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-900/40 text-emerald-950 dark:text-emerald-200">
                                <span className="text-[10px] font-mono font-bold uppercase text-emerald-600 dark:text-emerald-400 block mb-0.5">
                                  Correct Answer:
                                </span>
                                <span className="font-bold break-words">{item.correct_answer || "(Official Key)"}</span>
                              </div>
                            </div>

                          </div>

                          {/* Review Action */}
                          <div className="shrink-0 self-end sm:self-center">
                            {isReviewed ? (
                              <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-bold flex items-center">
                                <CheckCheck className="h-4 w-4 mr-1" />
                                Done
                              </span>
                            ) : (
                              <button
                                onClick={() => handleMarkAsReviewed(item.id)}
                                disabled={isPendingReview}
                                className="px-3 py-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 dark:bg-white dark:hover:bg-stone-100 text-white dark:text-stone-900 text-xs font-semibold transition cursor-pointer disabled:opacity-50 flex items-center gap-1"
                              >
                                <Check className="h-3 w-3" />
                                <span>{isPendingReview ? "Saving..." : "Mark Reviewed"}</span>
                              </button>
                            )}
                          </div>

                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* WRITING ATTEMPTS */}
          {activeTab === "writing" && (
            <div>
              {writingAttempts.length === 0 ? (
                <div className="py-12 px-4 text-center space-y-3">
                  <div className="h-12 w-12 mx-auto rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                    <PenTool className="h-6 w-6 stroke-[2]" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-stone-900 dark:text-white">
                      No Writing Submissions Yet
                    </h4>
                    <p className="text-xs text-stone-500 dark:text-stone-400 max-w-xs mx-auto mt-0.5">
                      Submit an IELTS Writing Task to receive band scoring and criterion breakdowns.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      if (onNavClick) onNavClick("practice_writing");
                      else onSelectModule("writing", 1);
                    }}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition shadow-xs cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <span>Write Essay</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {writingAttempts.map((attempt, idx) => {
                    const c = attempt.criteria || {};
                    return (
                      <div
                        key={attempt.id || idx}
                        className="bg-stone-50/80 dark:bg-stone-900/60 border border-stone-200/80 dark:border-stone-800 rounded-2xl p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between border-b border-stone-200/60 dark:border-stone-800 pb-2.5">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-stone-950 dark:text-white text-xs">
                              {attempt.test_name || `Writing Evaluation #${idx + 1}`}
                            </span>
                            <span className="text-[10px] font-mono text-stone-400">
                              {attempt.created_at ? new Date(attempt.created_at).toLocaleDateString([], { month: "short", day: "numeric" }) : ""}
                            </span>
                          </div>
                          <span className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold bg-indigo-600 text-white">
                            Band {Number(attempt.band || 0).toFixed(1)}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                          {[
                            { name: "Task Achievement", val: c.taskAchievement || 6.0 },
                            { name: "Coherence & Cohesion", val: c.coherence || c.coherenceCohesion || 6.0 },
                            { name: "Lexical Resource", val: c.lexical || c.lexicalResource || 6.0 },
                            { name: "Grammatical Range", val: c.grammar || c.grammaticalRange || 6.0 }
                          ].map(crit => (
                            <div key={crit.name} className="p-2 rounded-xl bg-white dark:bg-stone-850 border border-stone-200/60 dark:border-stone-800">
                              <div className="flex justify-between items-center text-[10px] font-mono text-stone-500 mb-1">
                                <span className="truncate">{crit.name}</span>
                                <span className="font-bold text-stone-900 dark:text-white">{Number(crit.val).toFixed(1)}</span>
                              </div>
                              <div className="h-1 bg-stone-100 dark:bg-stone-800 rounded-full overflow-hidden">
                                <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${(Number(crit.val) / 9) * 100}%` }} />
                              </div>
                            </div>
                          ))}
                        </div>

                        {c.feedback && (
                          <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed bg-white dark:bg-stone-850 p-2.5 rounded-xl border border-stone-200/60 dark:border-stone-800">
                            <strong>Feedback:</strong> {c.feedback}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* SPEAKING ATTEMPTS */}
          {activeTab === "speaking" && (
            <div>
              {speakingAttempts.length === 0 ? (
                <div className="py-12 px-4 text-center space-y-3">
                  <div className="h-12 w-12 mx-auto rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                    <Mic className="h-6 w-6 stroke-[2]" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-stone-900 dark:text-white">
                      No Speaking Interviews Yet
                    </h4>
                    <p className="text-xs text-stone-500 dark:text-stone-400 max-w-xs mx-auto mt-0.5">
                      Practice a speaking mock interview to track fluency, pronunciation, and lexical score breakdowns.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      if (onNavClick) onNavClick("practice_speaking");
                      else onSelectModule("speaking", 1);
                    }}
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition shadow-xs cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <span>Start Interview</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {speakingAttempts.map((attempt, idx) => {
                    const c = attempt.criteria || {};
                    return (
                      <div
                        key={attempt.id || idx}
                        className="bg-stone-50/80 dark:bg-stone-900/60 border border-stone-200/80 dark:border-stone-800 rounded-2xl p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between border-b border-stone-200/60 dark:border-stone-800 pb-2.5">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-stone-950 dark:text-white text-xs">
                              {attempt.test_name || `Speaking Interview #${idx + 1}`}
                            </span>
                            <span className="text-[10px] font-mono text-stone-400">
                              {attempt.created_at ? new Date(attempt.created_at).toLocaleDateString([], { month: "short", day: "numeric" }) : ""}
                            </span>
                          </div>
                          <span className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold bg-rose-600 text-white">
                            Band {Number(attempt.band || 0).toFixed(1)}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                          {[
                            { name: "Fluency & Coherence", val: c.fluency || 6.0 },
                            { name: "Lexical Resource", val: c.lexical || 6.0 },
                            { name: "Grammatical Accuracy", val: c.grammar || 6.0 },
                            { name: "Pronunciation", val: c.pronunciation || 6.0 }
                          ].map(crit => (
                            <div key={crit.name} className="p-2 rounded-xl bg-white dark:bg-stone-850 border border-stone-200/60 dark:border-stone-800">
                              <div className="flex justify-between items-center text-[10px] font-mono text-stone-500 mb-1">
                                <span className="truncate">{crit.name}</span>
                                <span className="font-bold text-stone-900 dark:text-white">{Number(crit.val).toFixed(1)}</span>
                              </div>
                              <div className="h-1 bg-stone-100 dark:bg-stone-800 rounded-full overflow-hidden">
                                <div className="h-full bg-rose-600 rounded-full" style={{ width: `${(Number(crit.val) / 9) * 100}%` }} />
                              </div>
                            </div>
                          ))}
                        </div>

                        {c.feedback && (
                          <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed bg-white dark:bg-stone-850 p-2.5 rounded-xl border border-stone-200/60 dark:border-stone-800">
                            <strong>Feedback:</strong> {c.feedback}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
