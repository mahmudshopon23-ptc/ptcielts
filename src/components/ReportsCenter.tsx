import React, { useState, useEffect, useMemo } from "react";
import { roundToIeltsBand, formatIeltsBand } from "../utils/leaderboardScoring";
import { 
  Award, 
  Activity, 
  ClipboardList, 
  FileCheck, 
  Calendar, 
  HelpCircle, 
  ChevronRight, 
  Sparkles, 
  Info,
  Sliders,
  Play
} from "lucide-react";
import { motion } from "motion/react";
import StudentDashboardRedesign from "./StudentDashboardRedesign";
import { useSupabase } from "../context/SupabaseContext";
import { supabase } from "../lib/supabase";

interface ReportsCenterProps {
  activeNav: string; // "reports_history" | "reports_performance" | "reports_score" | "reports_progress"
  historicalScores: any[];
  totalHighlightsCount: number;
  onViewFullMockReport?: (testId: number) => void;
  onNavClick?: (navId: string) => void;
}

export default function ReportsCenter({
  activeNav,
  historicalScores,
  totalHighlightsCount,
  onViewFullMockReport,
  onNavClick
}: ReportsCenterProps) {
  const { user } = useSupabase();
  const isRealUser = Boolean(user && !user.isAnonymous);

  // Cloud state for signed-in user
  const [cloudMocks, setCloudMocks] = useState<any[]>([]);
  const [cloudProgress, setCloudProgress] = useState<any[]>([]);

  useEffect(() => {
    let isMounted = true;
    if (isRealUser && user) {
      Promise.all([
        supabase
          .from("mock_results")
          .select("*")
          .eq("user_id", user.uid)
          .order("submitted_at", { ascending: false }),
        supabase
          .from("progress")
          .select("*")
          .eq("user_id", user.uid)
          .order("updated_at", { ascending: false })
      ]).then(([resMocks, resProg]) => {
        if (!isMounted) return;
        if (resMocks.error) {
          console.error("Supabase mock_results fetch error in ReportsCenter:", resMocks.error.message || resMocks.error);
        } else if (resMocks.data) {
          setCloudMocks(resMocks.data);
        }
        if (resProg.error) {
          console.error("Supabase progress fetch error in ReportsCenter:", resProg.error.message || resProg.error);
        } else if (resProg.data) {
          setCloudProgress(resProg.data);
        }
      }).catch(err => {
        console.error("Supabase data fetch exception in ReportsCenter:", err);
      });
    }
    return () => { isMounted = false; };
  }, [user, isRealUser]);

  // Read saved Full Mock Test history: Supabase first for signed-in users, localStorage fallback for guest
  const fullMockHistory = (() => {
    if (isRealUser && cloudMocks.length > 0) {
      const fullMocksFromCloud = cloudMocks.filter(
        (m) => m.attempt_type === "full_mock" || m.module === "FullMock"
      );
      if (fullMocksFromCloud.length > 0) {
        return fullMocksFromCloud.map((item) => ({
          testId: item.test_id || 1,
          examId: `EXAM-${item.test_id || 1}`,
          date: item.submitted_at ? new Date(item.submitted_at).toLocaleDateString() : "Recently",
          band: String(item.band || "7.0"),
          scores: {
            listeningScore: { correct: item.score || 30 },
            readingScore: { correct: item.score || 30 },
            writingScore: { task1Band: item.band || 6.5, task2Band: item.band || 7.0 }
          }
        }));
      }
    }

    if (!isRealUser) {
      try {
        const raw = localStorage.getItem("ielts_full_mock_history");
        return raw ? JSON.parse(raw) : [];
      } catch (e) {
        return [];
      }
    }
    return [];
  })();

  // Display individual module runs: Supabase first for signed-in users, localStorage for guests
  const displayScores = (() => {
    if (isRealUser && cloudMocks.length > 0) {
      return cloudMocks.map((item) => ({
        test_id: item.test_id,
        module: item.module,
        testName: item.test_name || `Mock Test ${item.test_id || 1} - Academic ${item.module || 'Practice'}`,
        correct_answers: item.score,
        correct: item.score,
        band_score: String(item.band),
        band: String(item.band),
        created_at: item.submitted_at,
        date: item.submitted_at ? new Date(item.submitted_at).toLocaleDateString() : "Recently"
      }));
    }
    return historicalScores;
  })();
  
  // Band Score Calculator local states
  const [listeningRaw, setListeningRaw] = useState(30); // 30/40 is Band 7.0
  const [readingRaw, setReadingRaw] = useState(33); // 33/40 is Band 7.5
  const [writingEst, setWritingEst] = useState(6.5);
  const [speakingEst, setSpeakingEst] = useState(7.0);
  const [calculatedResult, setCalculatedResult] = useState<any>(null);

  // Dynamic band score calculation logic
  const calculateOverallBand = (lRaw: number, rRaw: number, wBand: number, sBand: number) => {
    const getListeningBand = (raw: number) => {
      if (raw >= 39) return 9.0;
      if (raw >= 37) return 8.5;
      if (raw >= 35) return 8.0;
      if (raw >= 32) return 7.5;
      if (raw >= 30) return 7.0;
      if (raw >= 26) return 6.5;
      if (raw >= 23) return 6.0;
      if (raw >= 20) return 5.5;
      if (raw >= 16) return 5.0;
      if (raw >= 13) return 4.5;
      if (raw >= 10) return 4.0;
      if (raw >= 6) return 3.5;
      if (raw >= 4) return 3.0;
      if (raw >= 2) return 2.5;
      if (raw >= 1) return 2.0;
      return 1.0;
    };

    const getReadingBand = (raw: number) => {
      if (raw >= 39) return 9.0;
      if (raw >= 37) return 8.5;
      if (raw >= 35) return 8.0;
      if (raw >= 33) return 7.5;
      if (raw >= 30) return 7.0;
      if (raw >= 27) return 6.5;
      if (raw >= 23) return 6.0;
      if (raw >= 20) return 5.5;
      if (raw >= 15) return 5.0;
      if (raw >= 13) return 4.5;
      if (raw >= 10) return 4.0;
      if (raw >= 6) return 3.5;
      if (raw >= 4) return 3.0;
      if (raw >= 2) return 2.5;
      if (raw >= 1) return 2.0;
      return 1.0;
    };

    const lBand = getListeningBand(lRaw);
    const rBand = getReadingBand(rRaw);
    const average = (lBand + rBand + wBand + sBand) / 4;
    const decimal = average - Math.floor(average);
    let rounded = Math.floor(average);
    
    if (decimal >= 0.75) {
      rounded += 1.0;
    } else if (decimal >= 0.25) {
      rounded += 0.5;
    }
    
    return {
      listening: lBand,
      reading: rBand,
      writing: wBand,
      speaking: sBand,
      average: average.toFixed(2),
      overall: rounded.toFixed(1)
    };
  };

  useEffect(() => {
    const res = calculateOverallBand(listeningRaw, readingRaw, writingEst, speakingEst);
    setCalculatedResult(res);
  }, [listeningRaw, readingRaw, writingEst, speakingEst]);

  // General computed stats (Method 2: 4-Skills Latest Overall Band Score + Official IELTS Rounding)
  const { averageBand, completedMocks } = useMemo(() => {
    if (!displayScores || displayScores.length === 0) {
      return { averageBand: "0.0", completedMocks: 0 };
    }

    const validScores = displayScores.filter((s: any) => {
      const b = parseFloat(String(s.band_score ?? s.band ?? s.score ?? "0"));
      return !isNaN(b) && b > 0;
    });

    if (validScores.length === 0) {
      return { averageBand: "0.0", completedMocks: 0 };
    }

    // Find latest valid score for each of the 4 skills (Listening, Reading, Writing, Speaking)
    let latestListening: number | null = null;
    let latestReading: number | null = null;
    let latestWriting: number | null = null;
    let latestSpeaking: number | null = null;

    validScores.forEach((s: any) => {
      const mod = String(s.module || s.attempt_type || s.test_name || "").toLowerCase();
      const b = parseFloat(String(s.band_score ?? s.band ?? s.score ?? "0"));
      if (isNaN(b) || b <= 0) return;

      if (mod.includes("listen") && latestListening === null) {
        latestListening = b;
      } else if (mod.includes("read") && latestReading === null) {
        latestReading = b;
      } else if (mod.includes("writ") && latestWriting === null) {
        latestWriting = b;
      } else if (mod.includes("speak") && latestSpeaking === null) {
        latestSpeaking = b;
      }
    });

    const activeSkills = [latestListening, latestReading, latestWriting, latestSpeaking].filter(
      (val): val is number => val !== null && val > 0
    );

    let rawAvg = 0;
    if (activeSkills.length > 0) {
      rawAvg = activeSkills.reduce((acc, curr) => acc + curr, 0) / activeSkills.length;
    } else {
      rawAvg = validScores.reduce((acc, s: any) => {
        const b = parseFloat(String(s.band_score ?? s.band ?? s.score ?? "0"));
        return acc + b;
      }, 0) / validScores.length;
    }

    const rounded = roundToIeltsBand(rawAvg);
    return {
      averageBand: formatIeltsBand(rounded),
      completedMocks: validScores.length
    };
  }, [displayScores]);

  if (activeNav === "reports_performance") {
    return (
      <StudentDashboardRedesign 
        historicalScores={displayScores}
        totalHighlightsCount={totalHighlightsCount}
        onNavClick={onNavClick || (() => {})}
        onViewFullMockReport={onViewFullMockReport}
      />
    );
  }

  return (
    <div className="space-y-6 text-left animate-fade-in">
      
      {/* ================= HEADER CONTROL ================= */}
      <div className="pb-4 border-b border-stone-200/50 dark:border-stone-850">
        <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold tracking-widest bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-sky-400 uppercase">
          ANALYTICS LEDGER
        </span>
        <h2 className="font-serif text-2xl font-black text-stone-900 dark:text-stone-50 mt-1 flex items-center gap-2">
          {activeNav === "reports_history" && <ClipboardList className="h-6 w-6 text-blue-600 shrink-0" />}
          {activeNav === "reports_performance" && <Activity className="h-6 w-6 text-emerald-600 shrink-0" />}
          {activeNav === "reports_score" && <Award className="h-6 w-6 text-amber-600 shrink-0" />}
          {activeNav === "reports_progress" && <FileCheck className="h-6 w-6 text-indigo-600 shrink-0" />}
          <span>
            {activeNav === "reports_history" && "STUDENT TEST HISTORY"}
            {activeNav === "reports_performance" && "DIAGNOSTIC PERFORMANCE"}
            {activeNav === "reports_score" && "IELTS BAND SCORE CALCULATOR"}
            {activeNav === "reports_progress" && "PRACTICE PROGRESS & STREAKS"}
          </span>
        </h2>
      </div>

      {/* ================= VIEW 1: TEST HISTORY ================= */}
      {activeNav === "reports_history" && (
        <div className="space-y-6">
          {/* Section A: Full Mock Test Reports */}
          {fullMockHistory.length > 0 && (
            <div className="bg-white dark:bg-stone-900 border border-stone-200/50 dark:border-stone-850 rounded-3xl overflow-hidden shadow-3xs">
              <div className="px-6 py-4 border-b border-stone-100 dark:border-stone-850 bg-blue-50/40 dark:bg-blue-950/20 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <FileCheck className="h-4 w-4 text-blue-600 dark:text-sky-400" />
                  <h3 className="font-serif text-sm font-black text-stone-900 dark:text-stone-100">Full Mock Test Reports ({fullMockHistory.length})</h3>
                </div>
                <span className="text-[10px] font-mono font-bold uppercase text-blue-600 bg-blue-100/50 dark:bg-blue-900/40 px-2 py-0.5 rounded-full">
                  Listening + Reading + Writing
                </span>
              </div>
              <div className="divide-y divide-stone-100 dark:divide-stone-850">
                {fullMockHistory.map((item: any, idx: number) => {
                  const lObj = item.scores?.listeningScore || item.scores?.listening;
                  const rObj = item.scores?.readingScore || item.scores?.reading;
                  const wObj = item.scores?.writingScore || item.scores?.writing;

                  const lCorrect = lObj?.correct ?? 28;
                  const rCorrect = rObj?.correct ?? 30;
                  const wTask1 = wObj?.task1Band ?? 6.5;
                  const wTask2 = wObj?.task2Band ?? 7.0;

                  return (
                    <div key={idx} className="px-6 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-stone-50/50 dark:hover:bg-stone-950/30 transition">
                      <div className="flex items-start space-x-4">
                        <div className="h-12 w-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-black font-mono text-base shrink-0 shadow-sm">
                          M{item.testId}
                        </div>
                        <div className="text-left space-y-1">
                          <div className="flex items-center space-x-2">
                            <h4 className="text-sm font-bold text-stone-900 dark:text-stone-100 font-serif">Full Mock Test Pack {item.testId}</h4>
                            <span className="text-[9px] font-mono text-stone-400 font-semibold">{item.examId}</span>
                          </div>
                          <p className="text-[11px] font-mono text-stone-500 dark:text-stone-400">Completed on {item.date}</p>
                          
                          {/* Module Pills */}
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <span className="text-[10px] font-mono bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200/30 px-2 py-0.5 rounded-md font-bold">
                              🎧 Listening: {lCorrect}/40
                            </span>
                            <span className="text-[10px] font-mono bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-sky-400 border border-blue-200/30 px-2 py-0.5 rounded-md font-bold">
                              📖 Reading: {rCorrect}/40
                            </span>
                            <span className="text-[10px] font-mono bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200/30 px-2 py-0.5 rounded-md font-bold">
                              ✍️ Writing: T1 ({wTask1}) • T2 ({wTask2})
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between md:justify-end space-x-4">
                        <button
                          onClick={() => onViewFullMockReport && onViewFullMockReport(item.testId)}
                          className="px-4 py-2.5 bg-[#002147] hover:bg-[#00142b] text-white text-xs font-mono font-bold rounded-xl transition flex items-center space-x-1.5 cursor-pointer shadow-xs"
                          id={`view-full-mock-report-btn-${item.testId}`}
                        >
                          <span>View Full Report</span>
                          <ChevronRight className="h-3.5 w-3.5 text-amber-400" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Section B: Individual Module Test History */}
          {displayScores.length === 0 && fullMockHistory.length === 0 ? (
            <div className="p-12 bg-white dark:bg-stone-900 border border-stone-200/50 dark:border-stone-850 rounded-3xl flex flex-col items-center text-center space-y-4 shadow-3xs">
              <div className="p-4 bg-stone-50 dark:bg-stone-950 rounded-full border border-stone-100 dark:border-stone-850 text-stone-400">
                <ClipboardList className="h-8 w-8" />
              </div>
              <div className="space-y-1">
                <h4 className="font-serif text-lg font-black text-stone-900 dark:text-stone-100">No mock score records found</h4>
                <p className="text-xs text-stone-500 dark:text-stone-400 font-serif max-w-md">
                  You haven't completed any full mock tests yet. Take a simulated IELTS exam to generate detailed performance analyses here.
                </p>
              </div>
            </div>
          ) : displayScores.length > 0 && (
            <div className="bg-white dark:bg-stone-900 border border-stone-200/50 dark:border-stone-850 rounded-3xl overflow-hidden shadow-3xs">
              <div className="px-6 py-4 border-b border-stone-100 dark:border-stone-850 bg-stone-50/50 dark:bg-stone-950/20">
                <h3 className="font-serif text-sm font-black text-stone-850 dark:text-stone-200">Individual Module Mock Test Runs ({completedMocks})</h3>
              </div>
              <div className="divide-y divide-stone-100 dark:divide-stone-850">
                {displayScores.map((score, idx) => {
                  const testNum = score.test_id || score.testId || (score.testName ? (score.testName.match(/\d+/) || [idx + 1])[0] : idx + 1);
                  const title = score.testName || `Mock Test ${testNum} - Academic ${score.module || 'Practice'}`;
                  const correctCount = score.correct_answers ?? score.correct ?? 0;
                  const dateDisplay = score.created_at ? new Date(score.created_at).toLocaleDateString() : (score.date || "Completed");
                  const bandDisplay = score.band_score || score.band || "0.0";
                  return (
                    <div key={idx} className="px-6 py-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-stone-50/30 dark:hover:bg-stone-950/15 transition duration-150">
                      <div className="flex items-center space-x-4">
                        <div className="h-10 w-10 rounded-xl bg-blue-100 dark:bg-blue-950/60 border border-blue-200/10 text-blue-700 dark:text-sky-400 flex items-center justify-center font-bold font-mono text-sm shrink-0">
                          MT{testNum}
                        </div>
                        <div className="text-left">
                          <h4 className="text-xs font-bold text-stone-900 dark:text-stone-150">{title}</h4>
                          <div className="flex items-center space-x-2 mt-0.5 text-[10px] font-mono text-stone-550">
                            <span>Correct Answers: <strong>{correctCount} / 40</strong></span>
                            <span className="h-1 w-1 rounded-full bg-stone-300 dark:bg-stone-600 shrink-0"></span>
                            <span>Completed on {dateDisplay}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-end space-x-4">
                        <div className="text-right">
                          <span className="px-3.5 py-1 rounded-full text-xs font-bold font-mono bg-blue-500 text-white dark:bg-blue-500 shadow-3xs">
                            Band {bandDisplay}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================= VIEW 2: PERFORMANCE REPORT ================= */}
      {activeNav === "reports_performance" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white dark:bg-stone-900 border border-stone-200/50 dark:border-stone-850 p-6 rounded-3xl shadow-3xs space-y-5">
              <h3 className="font-serif text-lg font-black text-stone-900 dark:text-stone-50 pb-3 border-b border-stone-100 dark:border-stone-850">
                Skills Band Distribution
              </h3>
              
              {[
                { name: "Academic Listening", band: completedMocks > 0 ? averageBand : "0.0", progress: completedMocks > 0 ? `${parseFloat(averageBand) * 11}%` : "0%", color: "bg-blue-500", rating: completedMocks > 0 ? "Evaluated User" : "New Account" },
                { name: "Academic Reading", band: averageBand, progress: completedMocks > 0 ? `${parseFloat(averageBand) * 11}%` : "0%", color: "bg-teal-500", rating: completedMocks > 0 ? "Evaluated User" : "New Account" },
                { name: "Academic Writing", band: completedMocks > 0 ? averageBand : "0.0", progress: completedMocks > 0 ? `${parseFloat(averageBand) * 11}%` : "0%", color: "bg-indigo-500", rating: completedMocks > 0 ? "Evaluated User" : "New Account" },
                { name: "Academic Speaking", band: completedMocks > 0 ? averageBand : "0.0", progress: completedMocks > 0 ? `${parseFloat(averageBand) * 11}%` : "0%", color: "bg-rose-500", rating: completedMocks > 0 ? "Evaluated User" : "New Account" }
              ].map((item, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="flex justify-between items-baseline text-xs">
                    <span className="font-bold text-stone-850 dark:text-stone-200">{item.name}</span>
                    <div className="flex items-center space-x-2">
                      <span className="font-serif font-black text-stone-900 dark:text-stone-100">Band {item.band}</span>
                      <span className="text-[10px] font-mono text-stone-400">({item.rating})</span>
                    </div>
                  </div>
                  <div className="h-2 w-full bg-stone-100 dark:bg-stone-950 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${item.color} transition-all duration-300`} style={{ width: item.progress }}></div>
                  </div>
                </div>
              ))}
            </div>

            {/* Critical advice card */}
            <div className="bg-white dark:bg-stone-900 border border-stone-200/50 dark:border-stone-850 p-6 rounded-3xl shadow-3xs space-y-3">
              <h4 className="font-serif text-sm font-black text-stone-900 dark:text-stone-50">Expert Feedback &amp; Improvements</h4>
              <p className="text-[11px] text-stone-500 dark:text-stone-400 font-serif leading-relaxed">
                Your strong scanning capabilities are highly evident in reading. However, we highly suggest practicing cohesive transitions to push your writing Task 2 essays into Band 7.5+ bounds. Focus on linking paragraphs using contrastive markers (e.g., "In spite of this", "Notwithstanding").
              </p>
            </div>
          </div>

          <div className="bg-gradient-to-b from-blue-950 to-slate-950 text-white p-6 rounded-3xl border border-slate-900 flex flex-col justify-between h-96 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-56 h-56 bg-radial-gradient from-blue-500/10 to-transparent blur-2xl"></div>
            <div className="space-y-4">
              <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold tracking-widest bg-blue-500/20 border border-blue-400/30 text-sky-300 uppercase">
                RATINGS MATRIX
              </span>
              <h3 className="font-serif text-xl font-black leading-tight">Average Band Evaluation</h3>
              <p className="text-[11px] text-stone-300 font-serif leading-relaxed">
                Your estimated IELTS Academic band score across all practice activities:
              </p>
            </div>
            <div className="py-6 text-center">
              <span className="text-6xl font-serif font-black tracking-tight text-white">{averageBand}</span>
              <span className="text-[11px] font-mono text-stone-400 block mt-2">Overall Rounded Band Score</span>
            </div>
            <p className="text-[9px] text-stone-450 font-serif leading-relaxed">
              Target Band is set to 8.5. Keep taking full mock simulation exams to maintain streak metrics.
            </p>
          </div>
        </div>
      )}

      {/* ================= VIEW 3: SCORE CALCULATOR ================= */}
      {activeNav === "reports_score" && calculatedResult && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white dark:bg-stone-900 border border-stone-200/50 dark:border-stone-850 p-6 rounded-3xl shadow-3xs space-y-6">
            <h3 className="font-serif text-lg font-black text-stone-900 dark:text-stone-50 pb-3 border-b border-stone-100 dark:border-stone-850">
              Interactive Band Configurator
            </h3>
            
            <div className="space-y-5">
              {/* Listening Raw Score Input */}
              <div className="space-y-2">
                <div className="flex justify-between items-baseline">
                  <label className="text-xs font-bold text-stone-800 dark:text-stone-200">Listening Correct Items (Academic)</label>
                  <span className="text-xs font-mono font-bold text-blue-600 dark:text-sky-400">{listeningRaw} / 40 items → Band {calculatedResult.listening.toFixed(1)}</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="40" 
                  value={listeningRaw} 
                  onChange={(e) => setListeningRaw(parseInt(e.target.value))}
                  className="w-full accent-blue-500 h-1.5 bg-stone-100 dark:bg-stone-950 rounded-lg cursor-pointer"
                />
              </div>

              {/* Reading Raw Score Input */}
              <div className="space-y-2">
                <div className="flex justify-between items-baseline">
                  <label className="text-xs font-bold text-stone-800 dark:text-stone-200">Reading Correct Items (Academic)</label>
                  <span className="text-xs font-mono font-bold text-blue-600 dark:text-sky-400">{readingRaw} / 40 items → Band {calculatedResult.reading.toFixed(1)}</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="40" 
                  value={readingRaw} 
                  onChange={(e) => setReadingRaw(parseInt(e.target.value))}
                  className="w-full accent-blue-500 h-1.5 bg-stone-100 dark:bg-stone-950 rounded-lg cursor-pointer"
                />
              </div>

              {/* Writing Estimated Band Dropdown */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2 text-left">
                  <label className="text-xs font-bold text-stone-800 dark:text-stone-200">Writing Estimated Band</label>
                  <select 
                    value={writingEst} 
                    onChange={(e) => setWritingEst(parseFloat(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-800 text-xs font-bold bg-white dark:bg-stone-950 text-stone-900 dark:text-stone-100 focus:outline-hidden"
                  >
                    {[9.0, 8.5, 8.0, 7.5, 7.0, 6.5, 6.0, 5.5, 5.0, 4.5, 4.0, 3.5, 3.0].map((val) => (
                      <option key={val} value={val}>Band {val.toFixed(1)}</option>
                    ))}
                  </select>
                </div>

                {/* Speaking Estimated Band Dropdown */}
                <div className="space-y-2 text-left">
                  <label className="text-xs font-bold text-stone-800 dark:text-stone-200">Speaking Estimated Band</label>
                  <select 
                    value={speakingEst} 
                    onChange={(e) => setSpeakingEst(parseFloat(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-800 text-xs font-bold bg-white dark:bg-stone-950 text-stone-900 dark:text-stone-100 focus:outline-hidden"
                  >
                    {[9.0, 8.5, 8.0, 7.5, 7.0, 6.5, 6.0, 5.5, 5.0, 4.5, 4.0, 3.5, 3.0].map((val) => (
                      <option key={val} value={val}>Band {val.toFixed(1)}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Rounding rules details */}
            <div className="p-4 bg-stone-50 dark:bg-stone-950 border border-stone-100 dark:border-stone-850 rounded-2xl flex items-start space-x-3 text-stone-500">
              <Info className="h-4.5 w-4.5 text-stone-400 mt-0.5 shrink-0" />
              <p className="text-[10px] font-serif leading-relaxed">
                <strong>IELTS Rounding Rule:</strong> The overall band score is calculated by taking the average of the four sections and rounding to the nearest half or whole band. If the average ends in .25 or .75, it rounds up to the next .5 or whole band respectively. If it ends in .125, it rounds down.
              </p>
            </div>
          </div>

          {/* Calculator Output Display */}
          <div className="bg-gradient-to-b from-slate-900 to-indigo-950 text-white p-6 rounded-3xl border border-indigo-950 flex flex-col justify-between h-[26rem] relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-radial-gradient from-blue-500/15 to-transparent blur-3xl"></div>
            <div className="space-y-4">
              <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold tracking-widest bg-blue-500/20 border border-blue-400/30 text-sky-300 uppercase">
                CALCULATED OUTPUT
              </span>
              <h3 className="font-serif text-xl font-black leading-tight">Computed Score</h3>
              <p className="text-[11px] text-stone-300 font-serif leading-relaxed">
                Your estimated IELTS Academic score based on standard rounding formulas:
              </p>
            </div>

            <div className="py-6 text-center space-y-1">
              <span className="text-6xl font-serif font-black tracking-tight text-white">{calculatedResult.overall}</span>
              <span className="text-[11px] font-mono text-sky-400 block">Overall Rounded Band</span>
              <span className="text-[9px] font-mono text-stone-500 block">Section Average: {calculatedResult.average}</span>
            </div>

            <div className="border-t border-white/10 pt-4 grid grid-cols-4 gap-1 text-center font-mono text-[9px] text-stone-400">
              <div className="space-y-0.5">
                <span>LIS</span>
                <span className="text-white block font-bold">B {calculatedResult.listening.toFixed(1)}</span>
              </div>
              <div className="space-y-0.5">
                <span>REA</span>
                <span className="text-white block font-bold">B {calculatedResult.reading.toFixed(1)}</span>
              </div>
              <div className="space-y-0.5">
                <span>WRI</span>
                <span className="text-white block font-bold">B {calculatedResult.writing.toFixed(1)}</span>
              </div>
              <div className="space-y-0.5">
                <span>SPE</span>
                <span className="text-white block font-bold">B {calculatedResult.speaking.toFixed(1)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= VIEW 4: PROGRESS STREAK ================= */}
      {activeNav === "reports_progress" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-stone-900 border border-stone-200/50 dark:border-stone-850 p-6 rounded-3xl shadow-3xs space-y-5">
            <h3 className="font-serif text-lg font-black text-stone-900 dark:text-stone-50 pb-3 border-b border-stone-100 dark:border-stone-850">
              Study Streak Metrics
            </h3>
            
            <div className="flex items-center space-x-5 p-5 bg-orange-500/5 border border-orange-500/25 rounded-2xl">
              <div className="h-14 w-14 bg-gradient-to-tr from-orange-400 to-rose-500 text-white text-2xl font-black rounded-full flex items-center justify-center shadow-md">
                🔥
              </div>
              <div className="text-left space-y-1">
                <h4 className="text-xs font-bold text-stone-900 dark:text-stone-100">5 Days Consecutive Streak</h4>
                <p className="text-[10px] text-stone-500 dark:text-stone-400 font-serif leading-relaxed">
                  Excellent consistency! Keep reviewing Cambridge study tip folders and practicing drills daily to maintain your rating multiplier.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 text-center font-mono text-[10px] text-stone-500">
              <div className="p-3 bg-stone-50 dark:bg-stone-950 border border-stone-100 dark:border-stone-850 rounded-xl">
                <span>Practice Runs</span>
                <span className="text-lg font-black text-stone-900 dark:text-stone-100 block mt-1">{completedMocks} Sessions</span>
              </div>
              <div className="p-3 bg-stone-50 dark:bg-stone-950 border border-stone-100 dark:border-stone-850 rounded-xl">
                <span>Active Pins</span>
                <span className="text-lg font-black text-stone-900 dark:text-stone-100 block mt-1">{totalHighlightsCount} items</span>
              </div>
              <div className="p-3 bg-stone-50 dark:bg-stone-950 border border-stone-100 dark:border-stone-850 rounded-xl">
                <span>Saved Progress</span>
                <span className="text-lg font-black text-stone-900 dark:text-stone-100 block mt-1">
                  {isRealUser ? `${cloudProgress.length} Modules` : 'Local'}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-stone-900 border border-stone-200/50 dark:border-stone-850 p-6 rounded-3xl shadow-3xs space-y-4 text-left flex flex-col justify-between">
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold tracking-wider text-stone-400 uppercase">Milestones unlocked</span>
              <h4 className="font-serif text-lg font-black text-stone-900 dark:text-stone-50">Prep Milestones</h4>
            </div>
            
            <div className="space-y-3.5 py-2 flex-1">
              {[
                { name: "Academic Hub Access", desc: "Successfully registered on PTC IELTS Hub", status: "Completed", color: "text-emerald-600 bg-emerald-500/5 border-emerald-500/10" },
                { name: "First Mock Complete", desc: "Unlock and score a complete reading mock", status: "Completed", color: "text-emerald-600 bg-emerald-500/5 border-emerald-500/10" },
                { name: "Highlights Legend", desc: "Log over 15 text annotations", status: "In Progress", color: "text-blue-600 bg-blue-500/5 border-blue-500/10" }
              ].map((m, idx) => (
                <div key={idx} className="p-3 bg-stone-50/50 dark:bg-stone-950/10 border border-stone-100 dark:border-stone-850 rounded-xl flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-stone-850 dark:text-stone-200">{m.name}</span>
                    <span className="text-[9px] text-stone-500 dark:text-stone-450 block font-serif">{m.desc}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded font-mono text-[8px] font-bold border uppercase tracking-wider shrink-0 ${m.color}`}>
                    {m.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
