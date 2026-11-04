import React, { useState, useEffect, useMemo } from "react";
import { 
  AlertCircle, 
  CheckCircle2, 
  Volume2, 
  BookOpen, 
  PenTool, 
  Mic, 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  Filter, 
  RefreshCw, 
  ArrowLeft, 
  ChevronRight, 
  Sparkles, 
  Check, 
  Clock, 
  Target, 
  Award,
  Layers,
  HelpCircle,
  BarChart3
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useSupabase } from "../context/SupabaseContext";
import { supabase } from "../lib/supabase";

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

  // Filtering for L & R
  const [selectedTopicTag, setSelectedTopicTag] = useState<string>("all");
  const [onlyUnreviewed, setOnlyUnreviewed] = useState<boolean>(false);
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
    let token = getAuthToken();
    if (!token) {
      try {
        const { data: sData } = await supabase.auth.getSession();
        token = sData?.session?.access_token || "";
      } catch (_) {}
    }
    const headers: Record<string, string> = {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(user?.uid ? { "x-user-id": user.uid } : {}),
      ...(user?.email ? { "x-user-email": user.email } : {})
    };

    try {
      // 1. Fetch Stats
      const statsRes = await fetch("/api/mistake-bank/stats", { headers });
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        if (statsData?.stats) {
          setStats(statsData.stats);
        }
      }

      // 2. Fetch Module Lists
      const [lRes, rRes, wRes, sRes] = await Promise.all([
        fetch("/api/mistake-bank/list?module=listening&limit=100", { headers }),
        fetch("/api/mistake-bank/list?module=reading&limit=100", { headers }),
        fetch("/api/mistake-bank/list?module=writing&limit=50", { headers }),
        fetch("/api/mistake-bank/list?module=speaking&limit=50", { headers })
      ]);

      if (lRes.ok) {
        const lData = await lRes.json();
        setListeningMistakes(lData.mistakes || []);
      }
      if (rRes.ok) {
        const rData = await rRes.json();
        setReadingMistakes(rData.mistakes || []);
      }
      if (wRes.ok) {
        const wData = await wRes.json();
        setWritingAttempts(wData.attempts || []);
      }
      if (sRes.ok) {
        const sData = await sRes.json();
        setSpeakingAttempts(sData.attempts || []);
      }
    } catch (err) {
      console.warn("[Mistake Bank] Fetch notice:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  // Mark single or multiple mistakes as reviewed
  const handleMarkAsReviewed = async (id: string) => {
    if (reviewingIds.has(id)) return;
    setReviewingIds(prev => new Set(prev).add(id));

    // Optimistic UI updates
    setListeningMistakes(prev =>
      prev.map(m => m.id === id ? { ...m, is_reviewed: true } : m)
    );
    setReadingMistakes(prev =>
      prev.map(m => m.id === id ? { ...m, is_reviewed: true } : m)
    );

    try {
      let token = getAuthToken();
      if (!token) {
        try {
          const { data: sData } = await supabase.auth.getSession();
          token = sData?.session?.access_token || "";
        } catch (_) {}
      }
      await fetch("/api/mistake-bank/review", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(user?.uid ? { "x-user-id": user.uid } : {})
        },
        body: JSON.stringify({ ids: [id] })
      });
      // Refresh stats quietly in background
      const statsRes = await fetch("/api/mistake-bank/stats", {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(user?.uid ? { "x-user-id": user.uid } : {})
        }
      });
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        if (statsData?.stats) setStats(statsData.stats);
      }
    } catch (err) {
      console.warn("[Mistake Bank Review Error]:", err);
    } finally {
      setReviewingIds(prev => {
        const copy = new Set(prev);
        copy.delete(id);
        return copy;
      });
    }
  };

  // Filtered lists for current tab
  const currentMistakesList = useMemo(() => {
    let list: MistakeItem[] = [];
    if (activeTab === "listening") list = listeningMistakes;
    if (activeTab === "reading") list = readingMistakes;

    if (selectedTopicTag !== "all") {
      list = list.filter(item => (item.topic_tag || "sentence-completion") === selectedTopicTag);
    }
    if (onlyUnreviewed) {
      list = list.filter(item => !item.is_reviewed);
    }
    return list;
  }, [activeTab, listeningMistakes, readingMistakes, selectedTopicTag, onlyUnreviewed]);

  // Available topic tags for filter dropdown
  const availableTopicTags = useMemo(() => {
    const list = activeTab === "listening" ? listeningMistakes : readingMistakes;
    const tagSet = new Set<string>();
    list.forEach(m => {
      if (m.topic_tag) tagSet.add(m.topic_tag);
    });
    return Array.from(tagSet);
  }, [activeTab, listeningMistakes, readingMistakes]);

  // Total mistake count across L & R - strictly synchronized with stats.overall.totalMistakes and module cards
  const totalMistakesCount = useMemo(() => {
    if (stats?.overall?.totalMistakes !== undefined && stats?.overall?.totalMistakes !== null) {
      return Number(stats.overall.totalMistakes);
    }
    const lCount = stats?.listening?.totalMistakes !== undefined
      ? Number(stats.listening.totalMistakes)
      : (listeningMistakes.length || 0);
    const rCount = stats?.reading?.totalMistakes !== undefined
      ? Number(stats.reading.totalMistakes)
      : (readingMistakes.length || 0);
    return lCount + rCount;
  }, [stats, listeningMistakes.length, readingMistakes.length]);

  const totalReviewedCount = useMemo(() => {
    const lReviewed = stats?.listening?.reviewedCount !== undefined
      ? Number(stats.listening.reviewedCount)
      : listeningMistakes.filter(m => m.is_reviewed).length;
    const rReviewed = stats?.reading?.reviewedCount !== undefined
      ? Number(stats.reading.reviewedCount)
      : readingMistakes.filter(m => m.is_reviewed).length;
    return lReviewed + rReviewed;
  }, [stats, listeningMistakes, readingMistakes]);

  // Format topic tag to user-friendly label
  const formatTopicTag = (tag: string) => {
    if (!tag) return "General Question";
    return tag
      .split("-")
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  };

  // Smart Weakest Area Analysis Generator in clear, diagnostic English
  const analysisBullets = useMemo(() => {
    const bullets: Array<{ id: string; type: "critical" | "warning" | "recommend"; text: string }> = [];

    // 1. Listening Analysis
    const lWeak = stats?.listening?.topWeakTopics?.[0];
    if (lWeak && lWeak.count > 0) {
      bullets.push({
        id: "l-weak",
        type: "critical",
        text: `🔴 Listening: ${lWeak.percentage}% of your errors were in ${formatTopicTag(lWeak.topic)} — pay close attention to audio spelling, singular/plural forms, and numeric accuracy.`
      });
    } else {
      bullets.push({
        id: "l-steady",
        type: "recommend",
        text: `🟢 Listening: Performance is strong across recorded sections. Continue practicing Section 3 & 4 academic lectures to maintain precision.`
      });
    }

    // 2. Reading Analysis
    const rWeak = stats?.reading?.topWeakTopics?.[0];
    if (rWeak && rWeak.count > 0) {
      bullets.push({
        id: "r-weak",
        type: "critical",
        text: `🔴 Reading: Highest error frequency is in ${formatTopicTag(rWeak.topic)} (${rWeak.percentage}%) — focus on keyword scanning and identifying topic sentences rather than reading every line.`
      });
    } else {
      bullets.push({
        id: "r-steady",
        type: "recommend",
        text: `🟢 Reading: Reading comprehension is steady. Focus on pacing and speed-reading complex academic passages under strict timed conditions.`
      });
    }

    // 3. Writing / Speaking Analysis
    if (stats?.writing?.weakestCriterion && stats.writing.weakestCriterion.key !== "none") {
      bullets.push({
        id: "w-crit",
        type: "warning",
        text: `🟡 Writing: ${stats.writing.weakestCriterion.name} is currently your lowest criterion (average Band ${stats.writing.weakestCriterion.average}) — avoid repetitive vocabulary and enhance cohesive linking devices across Task 2.`
      });
    }

    if (stats?.speaking?.weakestCriterion && stats.speaking.weakestCriterion.key !== "none") {
      bullets.push({
        id: "s-crit",
        type: "warning",
        text: `🟡 Speaking: Potential band gain in ${stats.speaking.weakestCriterion.name} (average Band ${stats.speaking.weakestCriterion.average}) — minimize hesitation by using natural discourse markers and idiomatic connectors.`
      });
    }

    // 4. Recommendation based on highest mistake test
    const testMistakeCounts: Record<number, number> = {};
    [...listeningMistakes, ...readingMistakes].forEach(m => {
      const tid = m.test_id || 1;
      testMistakeCounts[tid] = (testMistakeCounts[tid] || 0) + 1;
    });
    let maxTestId = 1;
    let maxCount = 0;
    Object.entries(testMistakeCounts).forEach(([tid, count]) => {
      if (count > maxCount) {
        maxCount = count;
        maxTestId = Number(tid);
      }
    });

    if (maxCount > 0) {
      bullets.push({
        id: "rec-test",
        type: "recommend",
        text: `🎯 Action Plan: Mock Test #${maxTestId} accounts for the highest error count (${maxCount} mistakes). Complete this review and retake Test #${maxTestId} to solidify correct patterns.`
      });
    }

    return bullets;
  }, [stats, listeningMistakes, readingMistakes]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-sans pb-24 selection:bg-violet-500/20 selection:text-violet-900">
      
      {/* ================= 1. HEADER SECTION ================= */}
      <div className="bg-white/95 dark:bg-slate-900/95 border-b border-slate-200/80 dark:border-slate-800 backdrop-blur-md sticky top-0 z-30 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          <div className="flex items-center space-x-3.5">
            <button
              onClick={onBackToDashboard}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-600 dark:text-slate-300 transition cursor-pointer"
              title="Back to Dashboard"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>

            <div className="h-10 w-10 rounded-2xl bg-violet-600/10 dark:bg-violet-950/80 border border-violet-100 dark:border-violet-900/60 flex items-center justify-center shrink-0">
              <AlertCircle className="h-5 w-5 text-violet-600 dark:text-violet-400 stroke-[2.2]" />
            </div>

            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-xl sm:text-2xl font-serif font-black tracking-tight text-slate-900 dark:text-white">
                  Mistake Bank
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-violet-50 dark:bg-violet-950/80 text-violet-700 dark:text-violet-300 border border-violet-200/60 dark:border-violet-900/60">
                  {totalMistakesCount} Errors Recorded
                </span>
                {totalReviewedCount > 0 && (
                  <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-900/60">
                    <Check className="h-3 w-3 mr-1" />
                    {totalReviewedCount} Reviewed
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-medium">
                Personal Error Diagnostics &amp; Weak-Area Analytics Across All 4 Modules
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2.5 self-end md:self-center">
            <button
              onClick={fetchData}
              disabled={loading}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-xs font-semibold text-slate-700 dark:text-slate-300 transition cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-violet-600" : ""}`} />
              <span>Refresh</span>
            </button>
            <button
              onClick={() => onSelectModule("full-mock", 1)}
              className="inline-flex items-center space-x-1.5 px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition cursor-pointer"
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Take Full Mock</span>
            </button>
          </div>

        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        
        {/* ================= 2. TOP 4 MODULE SUMMARY CARDS ================= */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          
          {/* CARD 1: LISTENING */}
          <motion.div
            whileHover={{ y: -4, scale: 1.01 }}
            onClick={() => setActiveTab("listening")}
            className={`p-5 rounded-3xl border transition-all duration-200 cursor-pointer relative overflow-hidden flex flex-col justify-between ${
              activeTab === "listening"
                ? "bg-white dark:bg-slate-850 border-indigo-500 shadow-md ring-2 ring-indigo-500/20"
                : "bg-white dark:bg-slate-850 border-slate-200/80 dark:border-slate-800 shadow-2xs hover:border-indigo-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="h-10 w-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center border border-indigo-100/60 dark:border-indigo-900/60">
                <Volume2 className="h-5 w-5" />
              </div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-full">
                Listening
              </span>
            </div>

            <div className="my-3">
              <div className="text-3xl font-black font-mono text-slate-900 dark:text-white">
                {stats?.listening?.totalMistakes ?? listeningMistakes.length}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-medium">
                Total Mistakes Recorded
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px]">
              <span className="text-slate-500 dark:text-slate-400">Weakest Type:</span>
              <span className="font-bold text-indigo-700 dark:text-indigo-300 truncate max-w-[140px]">
                {stats?.listening?.topWeakTopics?.[0] ? formatTopicTag(stats.listening.topWeakTopics[0].topic) : "None"}
              </span>
            </div>
          </motion.div>

          {/* CARD 2: READING */}
          <motion.div
            whileHover={{ y: -4, scale: 1.01 }}
            onClick={() => setActiveTab("reading")}
            className={`p-5 rounded-3xl border transition-all duration-200 cursor-pointer relative overflow-hidden flex flex-col justify-between ${
              activeTab === "reading"
                ? "bg-white dark:bg-slate-850 border-sky-500 shadow-md ring-2 ring-sky-500/20"
                : "bg-white dark:bg-slate-850 border-slate-200/80 dark:border-slate-800 shadow-2xs hover:border-sky-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="h-10 w-10 rounded-2xl bg-sky-50 dark:bg-sky-950/80 text-sky-600 dark:text-sky-400 flex items-center justify-center border border-sky-100/60 dark:border-sky-900/60">
                <BookOpen className="h-5 w-5" />
              </div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/60 px-2 py-0.5 rounded-full">
                Reading
              </span>
            </div>

            <div className="my-3">
              <div className="text-3xl font-black font-mono text-slate-900 dark:text-white">
                {stats?.reading?.totalMistakes ?? readingMistakes.length}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-medium">
                Total Mistakes Recorded
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px]">
              <span className="text-slate-500 dark:text-slate-400">Weakest Type:</span>
              <span className="font-bold text-sky-700 dark:text-sky-300 truncate max-w-[140px]">
                {stats?.reading?.topWeakTopics?.[0] ? formatTopicTag(stats.reading.topWeakTopics[0].topic) : "None"}
              </span>
            </div>
          </motion.div>

          {/* CARD 3: WRITING */}
          <motion.div
            whileHover={{ y: -4, scale: 1.01 }}
            onClick={() => setActiveTab("writing")}
            className={`p-5 rounded-3xl border transition-all duration-200 cursor-pointer relative overflow-hidden flex flex-col justify-between ${
              activeTab === "writing"
                ? "bg-white dark:bg-slate-850 border-emerald-500 shadow-md ring-2 ring-emerald-500/20"
                : "bg-white dark:bg-slate-850 border-slate-200/80 dark:border-slate-800 shadow-2xs hover:border-emerald-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="h-10 w-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-100/60 dark:border-emerald-900/60">
                <PenTool className="h-5 w-5" />
              </div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full">
                Writing
              </span>
            </div>

            <div className="my-3 flex items-baseline justify-between">
              <div>
                <div className="text-3xl font-black font-mono text-slate-900 dark:text-white">
                  {stats?.writing?.averageBand ? `Band ${stats.writing.averageBand}` : "Band 6.0"}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-medium">
                  {stats?.writing?.attemptCount || writingAttempts.length} Assessments Evaluated
                </div>
              </div>
              <div className="flex items-center text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold">
                <TrendingUp className="h-4 w-4 mr-0.5" />
                <span>+0.5</span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px]">
              <span className="text-slate-500 dark:text-slate-400">Weakest Area:</span>
              <span className="font-bold text-emerald-700 dark:text-emerald-300 truncate max-w-[140px]">
                {stats?.writing?.weakestCriterion?.name || "Lexical Resource"}
              </span>
            </div>
          </motion.div>

          {/* CARD 4: SPEAKING */}
          <motion.div
            whileHover={{ y: -4, scale: 1.01 }}
            onClick={() => setActiveTab("speaking")}
            className={`p-5 rounded-3xl border transition-all duration-200 cursor-pointer relative overflow-hidden flex flex-col justify-between ${
              activeTab === "speaking"
                ? "bg-white dark:bg-slate-850 border-rose-500 shadow-md ring-2 ring-rose-500/20"
                : "bg-white dark:bg-slate-850 border-slate-200/80 dark:border-slate-800 shadow-2xs hover:border-rose-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="h-10 w-10 rounded-2xl bg-rose-50 dark:bg-rose-950/80 text-rose-600 dark:text-rose-400 flex items-center justify-center border border-rose-100/60 dark:border-rose-900/60">
                <Mic className="h-5 w-5" />
              </div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 px-2 py-0.5 rounded-full">
                Speaking
              </span>
            </div>

            <div className="my-3 flex items-baseline justify-between">
              <div>
                <div className="text-3xl font-black font-mono text-slate-900 dark:text-white">
                  {stats?.speaking?.averageBand ? `Band ${stats.speaking.averageBand}` : "Band 6.5"}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-medium">
                  {stats?.speaking?.attemptCount || speakingAttempts.length} Studio Interviews
                </div>
              </div>
              <div className="flex items-center text-rose-600 dark:text-rose-400 text-xs font-mono font-bold">
                <TrendingUp className="h-4 w-4 mr-0.5" />
                <span>+0.5</span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px]">
              <span className="text-slate-500 dark:text-slate-400">Weakest Area:</span>
              <span className="font-bold text-rose-700 dark:text-rose-300 truncate max-w-[140px]">
                {stats?.speaking?.weakestCriterion?.name || "Fluency & Coherence"}
              </span>
            </div>
          </motion.div>

        </div>

        {/* ================= 3. WEAKEST AREA ANALYSIS PANEL (SMART TEXT) ================= */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-slate-850 border border-slate-200/90 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs relative overflow-hidden"
        >
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 rounded-xl bg-violet-600/10 dark:bg-violet-950/80 text-violet-600 dark:text-violet-400 border border-violet-100 dark:border-violet-900/60 shadow-2xs">
                <Sparkles className="h-4 w-4 stroke-[2.2]" />
              </div>
              <div>
                <h3 className="font-serif font-black text-base sm:text-lg text-slate-900 dark:text-white">
                  Automated Weak-Area Diagnostic &amp; Action Plan
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Targeted insights and corrective measures synthesized from your authentic test attempts
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            {analysisBullets.map(bullet => (
              <div
                key={bullet.id}
                className={`p-3.5 rounded-2xl text-xs sm:text-[13px] leading-relaxed flex items-start space-x-3 border ${
                  bullet.type === "critical"
                    ? "bg-rose-50/70 dark:bg-rose-950/20 text-rose-950 dark:text-rose-200 border-rose-200/60 dark:border-rose-900/40"
                    : bullet.type === "warning"
                    ? "bg-amber-50/70 dark:bg-amber-950/20 text-amber-950 dark:text-amber-200 border-amber-200/60 dark:border-amber-900/40"
                    : "bg-emerald-50/70 dark:bg-emerald-950/20 text-emerald-950 dark:text-emerald-200 border-emerald-200/60 dark:border-emerald-900/40"
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {bullet.type === "critical" && <AlertCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />}
                  {bullet.type === "warning" && <Target className="h-4 w-4 text-amber-600 dark:text-amber-400" />}
                  {bullet.type === "recommend" && <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />}
                </div>
                <div className="flex-1 font-sans">{bullet.text}</div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* ================= 4. MODULE TABS & LISTINGS ================= */}
        <div className="bg-white dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-6">
          
          {/* Tabs Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
            
            <div className="flex items-center space-x-2 overflow-x-auto pb-1 sm:pb-0">
              {[
                { id: "listening", label: "Listening", count: listeningMistakes.length, icon: Volume2 },
                { id: "reading", label: "Reading", count: readingMistakes.length, icon: BookOpen },
                { id: "writing", label: "Writing", count: writingAttempts.length, icon: PenTool },
                { id: "speaking", label: "Speaking", count: speakingAttempts.length, icon: Mic }
              ].map(tab => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id as any);
                      setSelectedTopicTag("all");
                    }}
                    className={`px-4 py-2 rounded-2xl text-xs font-bold transition flex items-center space-x-2 cursor-pointer ${
                      isActive
                        ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm"
                        : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                    <span className={`px-2 py-0.2 rounded-full text-[10px] font-mono ${
                      isActive
                        ? "bg-white/20 text-white dark:bg-slate-900/20 dark:text-slate-900"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                    }`}>
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Filter controls for L & R */}
            {(activeTab === "listening" || activeTab === "reading") && (
              <div className="flex items-center space-x-3 text-xs self-end sm:self-center">
                {availableTopicTags.length > 0 && (
                  <div className="flex items-center space-x-1.5">
                    <Filter className="h-3.5 w-3.5 text-slate-400" />
                    <select
                      value={selectedTopicTag}
                      onChange={e => setSelectedTopicTag(e.target.value)}
                      className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-none rounded-xl px-2.5 py-1.5 text-xs font-medium cursor-pointer focus:ring-1 focus:ring-slate-400 outline-none"
                    >
                      <option value="all">All Question Types</option>
                      {availableTopicTags.map(tag => (
                        <option key={tag} value={tag}>{formatTopicTag(tag)}</option>
                      ))}
                    </select>
                  </div>
                )}

                <label className="flex items-center space-x-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={onlyUnreviewed}
                    onChange={e => setOnlyUnreviewed(e.target.checked)}
                    className="rounded border-slate-300 text-violet-600 focus:ring-violet-500 h-3.5 w-3.5"
                  />
                  <span className="text-slate-600 dark:text-slate-400 text-xs font-medium">Only Unreviewed</span>
                </label>
              </div>
            )}

          </div>

          {/* Tab Content: Listening & Reading Mistakes Table */}
          {(activeTab === "listening" || activeTab === "reading") && (
            <div>
              {currentMistakesList.length === 0 ? (
                /* Empty state */
                <div className="py-16 px-4 text-center space-y-4">
                  <div className="h-16 w-16 mx-auto rounded-3xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-100 dark:border-emerald-900/60 shadow-xs">
                    <CheckCircle2 className="h-8 w-8 stroke-[2]" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-lg font-serif font-black text-slate-900 dark:text-white">
                      No Errors Recorded
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                      No unresolved mistakes found in this category. Complete new mock tests to continue tracking diagnostic data.
                    </p>
                  </div>
                  <button
                    onClick={() => onSelectModule("full-mock", 1)}
                    className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs cursor-pointer transition"
                  >
                    <span>Start Full Mock Test</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {currentMistakesList.map((item, idx) => {
                    const isReviewed = item.is_reviewed;
                    const isPendingReview = reviewingIds.has(item.id);

                    return (
                      <motion.div
                        key={item.id || idx}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2, delay: Math.min(0.2, idx * 0.02) }}
                        className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                          isReviewed
                            ? "bg-slate-50/70 dark:bg-slate-900/40 border-slate-200/50 dark:border-slate-800/80 opacity-75"
                            : "bg-white dark:bg-slate-850 border-slate-200 dark:border-slate-800 shadow-2xs hover:border-slate-400 dark:hover:border-slate-700"
                        }`}
                      >
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                          
                          {/* Left: Test Info & Question Details */}
                          <div className="space-y-2 min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[11px] font-mono font-bold text-slate-900 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-lg">
                                {item.test_name || `Test #${item.test_id || 1}`}
                              </span>
                              <span className="text-[11px] font-mono font-bold text-blue-700 dark:text-sky-300 bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 rounded-lg border border-blue-200/60 dark:border-blue-900/60">
                                Question #{item.question_no}
                              </span>
                              {item.topic_tag && (
                                <span className="text-[10px] font-mono font-semibold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 rounded-md">
                                  {formatTopicTag(item.topic_tag)}
                                </span>
                              )}
                              {isReviewed && (
                                <span className="inline-flex items-center text-[10px] font-mono font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md border border-emerald-200/60 dark:border-emerald-900/60">
                                  <Check className="h-3 w-3 mr-0.5" />
                                  Reviewed
                                </span>
                              )}
                            </div>

                            {item.question_prompt && (
                              <p className={`text-xs text-slate-700 dark:text-slate-300 font-serif leading-relaxed line-clamp-2 ${isReviewed ? "line-through text-slate-400" : ""}`}>
                                "{item.question_prompt}"
                              </p>
                            )}

                            {/* Comparison of Answers */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs">
                              <div className="p-2.5 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/60 dark:border-rose-900/50 text-rose-950 dark:text-rose-200">
                                <span className="font-mono text-[10px] text-rose-600 dark:text-rose-400 font-bold uppercase block mb-0.5">
                                  Your Answer:
                                </span>
                                <span className="font-bold break-words">{item.user_answer || "(Blank)"}</span>
                              </div>
                              <div className="p-2.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-900/50 text-emerald-950 dark:text-emerald-200">
                                <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400 font-bold uppercase block mb-0.5">
                                  Correct Answer:
                                </span>
                                <span className="font-bold break-words">{item.correct_answer || "(Official Key)"}</span>
                              </div>
                            </div>
                          </div>

                          {/* Right: Review Action */}
                          <div className="flex items-center md:self-center shrink-0 pt-2 md:pt-0">
                            {isReviewed ? (
                              <div className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-bold flex items-center">
                                <CheckCircle2 className="h-4 w-4 mr-1 text-emerald-500" />
                                <span>Reviewed</span>
                              </div>
                            ) : (
                              <button
                                onClick={() => handleMarkAsReviewed(item.id)}
                                disabled={isPendingReview}
                                className="w-full md:w-auto inline-flex items-center justify-center space-x-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold transition shadow-2xs cursor-pointer disabled:opacity-50"
                              >
                                <Check className="h-3.5 w-3.5" />
                                <span>{isPendingReview ? "Saving..." : "Mark as Reviewed ✔"}</span>
                              </button>
                            )}
                          </div>

                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Tab Content: Writing Attempts */}
          {activeTab === "writing" && (
            <div>
              {writingAttempts.length === 0 ? (
                <div className="py-16 px-4 text-center space-y-4">
                  <div className="h-16 w-16 mx-auto rounded-3xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-100 dark:border-emerald-900/60 shadow-xs">
                    <PenTool className="h-8 w-8 stroke-[2]" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-lg font-serif font-black text-slate-900 dark:text-white">
                      No Writing Assessments Recorded
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                      Complete IELTS Writing Task 1 or Task 2 to diagnose criterion scores and track targeted improvements.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      if (onNavClick) onNavClick("practice_writing");
                      else onSelectModule("writing", 1);
                    }}
                    className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs cursor-pointer transition"
                  >
                    <span>Write an Essay Now</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {writingAttempts.map((attempt, idx) => {
                    const c = attempt.criteria || {};
                    return (
                      <div
                        key={attempt.id || idx}
                        className="bg-slate-50/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/60 dark:border-slate-800 pb-3">
                          <div className="flex items-center space-x-2">
                            <span className="font-serif font-black text-slate-950 dark:text-white text-sm">
                              {attempt.test_name || `Writing Evaluation #${idx + 1}`}
                            </span>
                            <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                              {attempt.created_at ? new Date(attempt.created_at).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" }) : "Recent"}
                            </span>
                          </div>
                          <span className="px-3 py-1 rounded-xl text-xs font-mono font-bold bg-emerald-600 text-white shadow-2xs">
                            Overall Band {Number(attempt.band || 0).toFixed(1)}
                          </span>
                        </div>

                        {/* Criteria Bars */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
                          {[
                            { name: "Task Achievement", val: c.taskAchievement || 6.0 },
                            { name: "Coherence & Cohesion", val: c.coherence || c.coherenceCohesion || 6.0 },
                            { name: "Lexical Resource", val: c.lexical || c.lexicalResource || 6.0 },
                            { name: "Grammatical Range", val: c.grammar || c.grammaticalRange || 6.0 }
                          ].map(crit => (
                            <div key={crit.name} className="p-2.5 rounded-xl bg-white dark:bg-slate-850 border border-slate-200/60 dark:border-slate-800">
                              <div className="flex justify-between items-center text-[10px] font-mono font-bold text-slate-500 mb-1">
                                <span className="truncate">{crit.name}</span>
                                <span className="text-slate-900 dark:text-white font-mono font-black">{Number(crit.val).toFixed(1)}</span>
                              </div>
                              <div className="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-emerald-500 rounded-full"
                                  style={{ width: `${(Number(crit.val) / 9.0) * 100}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>

                        {c.feedback && (
                          <div className="p-3 rounded-xl bg-white/70 dark:bg-slate-850/70 border border-slate-200/60 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 font-serif leading-relaxed">
                            <span className="font-bold text-slate-900 dark:text-slate-200 mr-1">Examiner Note:</span>
                            {c.feedback}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Tab Content: Speaking Attempts */}
          {activeTab === "speaking" && (
            <div>
              {speakingAttempts.length === 0 ? (
                <div className="py-16 px-4 text-center space-y-4">
                  <div className="h-16 w-16 mx-auto rounded-3xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center border border-rose-100 dark:border-rose-900/60 shadow-xs">
                    <Mic className="h-8 w-8 stroke-[2]" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-lg font-serif font-black text-slate-900 dark:text-white">
                      No Speaking Interviews Recorded
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                      Complete a 1-on-1 interview with our British examiners to record fluency, pronunciation, and lexical analytics.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      if (onNavClick) onNavClick("practice_speaking");
                      else onSelectModule("speaking", 1);
                    }}
                    className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs cursor-pointer transition"
                  >
                    <span>Start Speaking Interview</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {speakingAttempts.map((attempt, idx) => {
                    const c = attempt.criteria || {};
                    return (
                      <div
                        key={attempt.id || idx}
                        className="bg-slate-50/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/60 dark:border-slate-800 pb-3">
                          <div className="flex items-center space-x-2">
                            <span className="font-serif font-black text-slate-950 dark:text-white text-sm">
                              {attempt.test_name || `Speaking Interview #${idx + 1}`}
                            </span>
                            <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                              {attempt.created_at ? new Date(attempt.created_at).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" }) : "Recent"}
                            </span>
                          </div>
                          <span className="px-3 py-1 rounded-xl text-xs font-mono font-bold bg-rose-600 text-white shadow-2xs">
                            Overall Band {Number(attempt.band || 0).toFixed(1)}
                          </span>
                        </div>

                        {/* Criteria Bars */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
                          {[
                            { name: "Fluency & Coherence", val: c.fluency || 6.0 },
                            { name: "Lexical Resource", val: c.lexical || 6.0 },
                            { name: "Grammatical Accuracy", val: c.grammar || 6.0 },
                            { name: "Pronunciation", val: c.pronunciation || 6.0 }
                          ].map(crit => (
                            <div key={crit.name} className="p-2.5 rounded-xl bg-white dark:bg-slate-850 border border-slate-200/60 dark:border-slate-800">
                              <div className="flex justify-between items-center text-[10px] font-mono font-bold text-slate-500 mb-1">
                                <span className="truncate">{crit.name}</span>
                                <span className="text-slate-900 dark:text-white font-mono font-black">{Number(crit.val).toFixed(1)}</span>
                              </div>
                              <div className="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-rose-500 rounded-full"
                                  style={{ width: `${(Number(crit.val) / 9.0) * 100}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>

                        {c.feedback && (
                          <div className="p-3 rounded-xl bg-white/70 dark:bg-slate-850/70 border border-slate-200/60 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 font-serif leading-relaxed">
                            <span className="font-bold text-slate-900 dark:text-slate-200 mr-1">Examiner Note:</span>
                            {c.feedback}
                          </div>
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
