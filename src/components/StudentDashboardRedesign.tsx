import React, { useState, useMemo, useEffect } from "react";
import { 
  Award, 
  Activity, 
  Target, 
  CheckCircle2, 
  Flame, 
  Trophy, 
  User, 
  Calendar, 
  Edit3, 
  Play, 
  BookOpen, 
  Volume2, 
  PenTool, 
  Mic, 
  Sparkles, 
  ChevronRight, 
  ChevronDown,
  Star, 
  Crown, 
  BookMarked, 
  TrendingUp,
  Upload, 
  Camera, 
  Check, 
  Clock,
  ArrowUpRight,
  Laptop,
  Layers,
  FileText,
  ShieldCheck,
  Zap,
  X,
  History
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useSupabase } from "../context/SupabaseContext";
import { evaluateProfileEntitlement } from "../lib/billing";
import { supabase } from "../lib/supabase";
import { roundToIeltsBand, formatIeltsBand } from "../utils/leaderboardScoring";

interface StudentDashboardRedesignProps {
  historicalScores: any[];
  totalHighlightsCount: number;
  onNavClick: (navId: string) => void;
  onViewFullMockReport?: (testId: number) => void;
}

const PRESET_AVATARS = [
  { name: "Academic Scholar", url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=600" },
  { name: "High Achiever", url: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=600" },
  { name: "University Researcher", url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=600" },
  { name: "Global Master", url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=600" },
  { name: "Executive Fellow", url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=600" },
  { name: "Honor Student", url: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=600" },
];

export default function StudentDashboardRedesign({
  historicalScores = [],
  totalHighlightsCount,
  onNavClick,
  onViewFullMockReport,
}: StudentDashboardRedesignProps) {
  const {
    user,
    candidateName,
    setCandidateName,
    candidateAvatar,
    setCandidateAvatar,
    targetBand,
    setTargetBand,
    examDate,
    setExamDate,
    profile
  } = useSupabase();

  const isRealUser = Boolean(user && !user.isAnonymous);

  const entitlement = isRealUser ? evaluateProfileEntitlement(profile) : null;
  const calculatedIsAdmin = Boolean(isRealUser && (entitlement?.isAdmin || user?.role === "admin"));
  const isUserPremium = calculatedIsAdmin || Boolean(entitlement?.isPremium);
  const rawPlan = (entitlement?.hasActiveSubscription ? entitlement.plan : "").toLowerCase();

  const getPlanDisplayName = () => {
    if (calculatedIsAdmin) return "PTC Admin All-Access";
    if (!entitlement?.hasActiveSubscription) {
      return entitlement?.isExpired ? "Subscription Expired" : "Free Student Tier";
    }
    if (rawPlan.includes("2199") || rawPlan.includes("scholar") || rawPlan.includes("3_month")) {
      return "3 Months Complete Scholar";
    }
    if (rawPlan.includes("999") || rawPlan.includes("complete_1_month")) {
      return "1 Month Complete + Course";
    }
    if (rawPlan.includes("699") || rawPlan.includes("practice_1_month")) {
      return "1 Month Practice Pass";
    }
    if (entitlement.plan && entitlement.plan.toLowerCase() !== "free") {
      return entitlement.plan;
    }
    return "PTC Premium Plan";
  };

  // User's chosen target band (persisted in ptc_target_band, default 7.5)
  const [localTargetBand, setLocalTargetBand] = useState<string>(() => {
    try {
      return localStorage.getItem("ptc_target_band") || localStorage.getItem("ielts_target_band") || targetBand || "7.5";
    } catch (e) {
      return targetBand || "7.5";
    }
  });

  const chosenTargetBand = localTargetBand || targetBand || "7.5";

  // Sync if targetBand from context changes
  useEffect(() => {
    if (targetBand && targetBand !== localTargetBand) {
      setLocalTargetBand(targetBand);
    }
  }, [targetBand]);

  const handleSelectTargetBand = (val: string) => {
    setLocalTargetBand(val);
    setTempTarget(val);
    try {
      localStorage.setItem("ptc_target_band", val);
      localStorage.setItem("ielts_target_band", val);
    } catch (e) {
      console.warn(e);
    }
    if (setTargetBand) {
      setTargetBand(val);
    }
  };

  // Profile Edit Modal State
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [tempName, setTempName] = useState(candidateName || profile?.full_name || user?.displayName || "Student Candidate");
  const [tempTarget, setTempTarget] = useState(chosenTargetBand);
  const [tempExamDate, setTempExamDate] = useState(examDate || "2026-11-20");
  const [notificationToast, setNotificationToast] = useState<string | null>(null);

  // Selected Day on Calendar (defaults to latest test day if available, or today)
  const [selectedDay, setSelectedDay] = useState<number>(29);

  // Accordion Expandable Sections on Left
  const [expandedSection, setExpandedSection] = useState<string | null>("devices");

  // Supabase live database test attempts
  const [cloudAttempts, setCloudAttempts] = useState<any[]>([]);

  // Fetch authentic database records from test_attempts table for this logged in candidate
  useEffect(() => {
    let isMounted = true;
    if (isRealUser && user) {
      Promise.resolve(
        supabase
          .from("test_attempts")
          .select("*")
          .eq("user_id", user.uid)
          .order("submitted_at", { ascending: false })
      )
        .then((res: any) => {
          if (!isMounted) return;
          if (res?.data) {
            setCloudAttempts(res.data);
          }
        })
        .catch((err: any) => {
          console.warn("Supabase fetch notice in StudentDashboard:", err);
        });
    }
    return () => {
      isMounted = false;
    };
  }, [user, isRealUser]);

  // Consolidate 100% REAL authentic test history (test_attempts is single source of truth)
  const realRecentTests = useMemo(() => {
    const list: any[] = [];

    // 1. Single source of truth for logged-in candidates: test_attempts only
    if (isRealUser && cloudAttempts && cloudAttempts.length > 0) {
      cloudAttempts.forEach((att: any) => {
        const mod = String(att.module || "mock").toLowerCase();
        const modCapitalized = mod.charAt(0).toUpperCase() + mod.slice(1);
        const name = att.attempt_type === "full_mock"
          ? `Full Mock Test #${att.test_id || 1}`
          : `IELTS Academic - ${modCapitalized} Practice`;

        // Extract authentic band score from test_attempts (ensuring writing and all module bands are correctly read)
        let extractedBand = 0;
        const rawBand = parseFloat(String(att.band ?? ""));
        const rawScore = parseFloat(String(att.score ?? ""));
        const rawBandScore = parseFloat(String(att.band_score ?? ""));

        if (!isNaN(rawBand) && rawBand > 0) {
          extractedBand = rawBand;
        } else if (!isNaN(rawScore) && rawScore > 0 && rawScore <= 9) {
          extractedBand = rawScore;
        } else if (!isNaN(rawBandScore) && rawBandScore > 0 && rawBandScore <= 9) {
          extractedBand = rawBandScore;
        } else if (!isNaN(rawBand)) {
          extractedBand = rawBand;
        } else if (!isNaN(rawScore) && rawScore <= 9) {
          extractedBand = rawScore;
        }

        list.push({
          id: att.id ? String(att.id) : `att_${Math.random()}`,
          testName: name,
          module: modCapitalized,
          score: extractedBand,
          date: att.submitted_at 
            ? new Date(att.submitted_at).toLocaleDateString([], { month: "short", day: "numeric" })
            : "Recent",
          submitted_at: att.submitted_at,
          testId: att.test_id || 1
        });
      });
      return list;
    }

    if (isRealUser) {
      return list;
    }

    // 2. Only for guest/unauthenticated candidates: fallback to localStorage
    try {
      for (let i = 1; i <= 10; i++) {
        const key = `ielts_full_mock_score_${i}`;
        const item = localStorage.getItem(key);
        if (item) {
          const parsed = JSON.parse(item);
          if (parsed.overall || parsed.band) {
            list.push({
              id: `local_fm_${i}`,
              testName: `Full Mock Test #${i}`,
              module: "FullMock",
              score: Number(parsed.overall || parsed.band || 0),
              date: parsed.timestamp ? new Date(parsed.timestamp).toLocaleDateString([], { month: "short", day: "numeric" }) : "Recent",
              submitted_at: parsed.timestamp ? new Date(parsed.timestamp).toISOString() : undefined,
              testId: i
            });
          }
        }
      }
    } catch (_) {}

    return list;
  }, [isRealUser, cloudAttempts]);

  // Sync default selectedDay to the date of the most recent completed test
  useEffect(() => {
    if (realRecentTests.length > 0 && realRecentTests[0]?.submitted_at) {
      const d = new Date(realRecentTests[0].submitted_at).getDate();
      if (!isNaN(d)) {
        setSelectedDay(d);
      }
    }
  }, [realRecentTests]);

  // Calculate 100% authentic latest band per module for 4 skills (Listening, Reading, Writing, Speaking)
  // Filtering out any 0.0 or invalid incomplete draft tests
  const skillsBandScores = useMemo(() => {
    let latestListening: number | null = null;
    let latestReading: number | null = null;
    let latestWriting: number | null = null;
    let latestSpeaking: number | null = null;

    realRecentTests.forEach((t) => {
      const mod = (t.module || "").toLowerCase();
      const name = (t.testName || "").toLowerCase();
      const score = Number(t.score);
      const validScore = isNaN(score) ? 0 : score;
      if (validScore <= 0) return; // Skip 0 or invalid bands

      if ((mod.includes("listening") || name.includes("listening")) && latestListening === null) {
        latestListening = validScore;
      } else if ((mod.includes("reading") || name.includes("reading")) && latestReading === null) {
        latestReading = validScore;
      } else if ((mod.includes("writing") || name.includes("writing")) && latestWriting === null) {
        latestWriting = validScore;
      } else if ((mod.includes("speaking") || name.includes("speaking")) && latestSpeaking === null) {
        latestSpeaking = validScore;
      }
    });

    const validCompletedTests = realRecentTests.filter((t) => {
      const sc = Number(t.score);
      return !isNaN(sc) && sc > 0;
    });

    return {
      listening: latestListening !== null ? latestListening : 0,
      reading: latestReading !== null ? latestReading : 0,
      writing: latestWriting !== null ? latestWriting : 0,
      speaking: latestSpeaking !== null ? latestSpeaking : 0,
      listeningStr: (latestListening !== null ? latestListening : 0).toFixed(1),
      readingStr: (latestReading !== null ? latestReading : 0).toFixed(1),
      writingStr: (latestWriting !== null ? latestWriting : 0).toFixed(1),
      speakingStr: (latestSpeaking !== null ? latestSpeaking : 0).toFixed(1),
      totalTestsCount: validCompletedTests.length
    };
  }, [realRecentTests]);

  // Method 2: Real 4-Skills Latest Overall Band Score with official IELTS 0.5 rounding rule
  const realOverallAverageBand = useMemo(() => {
    const activeSkills = [
      skillsBandScores.listening,
      skillsBandScores.reading,
      skillsBandScores.writing,
      skillsBandScores.speaking
    ].filter((b) => b > 0);

    if (activeSkills.length > 0) {
      const sum = activeSkills.reduce((a, b) => a + b, 0);
      const rawAvg = sum / activeSkills.length;
      return formatIeltsBand(roundToIeltsBand(rawAvg));
    }

    // Fallback if no specific module label matched but has valid tests (> 0)
    const validScores = realRecentTests
      .map((t) => Number(t.score))
      .filter((s) => !isNaN(s) && s > 0);

    if (validScores.length > 0) {
      const sum = validScores.reduce((a, b) => a + b, 0);
      const rawAvg = sum / validScores.length;
      return formatIeltsBand(roundToIeltsBand(rawAvg));
    }

    return "0.0";
  }, [skillsBandScores, realRecentTests]);


  // Band 9.0 Tracker progress percentage (current average / target band) * 100 capped at 100
  const targetBandNum = useMemo(() => {
    const parsed = parseFloat(chosenTargetBand);
    return isNaN(parsed) || parsed <= 0 ? 7.5 : parsed;
  }, [chosenTargetBand]);

  const band9ProgressPercentage = useMemo(() => {
    const avgNum = parseFloat(realOverallAverageBand) || 0;
    return targetBandNum > 0 ? Math.min(100, Math.round((avgNum / targetBandNum) * 100)) : 0;
  }, [realOverallAverageBand, targetBandNum]);

  // Dynamic calendar week days (Monday - Saturday)
  const calendarDays = useMemo(() => {
    const today = new Date();
    const currentDayOfWeek = today.getDay(); // 0: Sun, 1: Mon...
    const mondayOffset = currentDayOfWeek === 0 ? -6 : 1 - currentDayOfWeek;
    const monday = new Date(today);
    monday.setDate(today.getDate() + mondayOffset);

    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const list: { day: string; date: number }[] = [];
    for (let i = 0; i < 6; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      list.push({
        day: dayNames[d.getDay()],
        date: d.getDate()
      });
    }
    return list;
  }, []);

  // Filter activities for the selected calendar day
  const dayActivities = useMemo(() => {
    return realRecentTests.filter((test) => {
      if (!test.submitted_at) return false;
      const tDate = new Date(test.submitted_at);
      return tDate.getDate() === selectedDay;
    });
  }, [realRecentTests, selectedDay]);

  const showToast = (msg: string) => {
    setNotificationToast(msg);
    setTimeout(() => setNotificationToast(null), 3000);
  };

  // Save profile changes
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (setCandidateName) setCandidateName(tempName);
    if (setTargetBand) setTargetBand(tempTarget);
    setLocalTargetBand(tempTarget);
    try {
      localStorage.setItem("ptc_target_band", tempTarget);
      localStorage.setItem("ielts_target_band", tempTarget);
    } catch (err) {
      console.warn(err);
    }
    if (setExamDate) setExamDate(tempExamDate);
    setEditProfileOpen(false);
    showToast("Profile credentials updated successfully! ✨");
  };

  const handleCustomAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast("File size too large. Please select an image under 5MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      const result = uploadEvent.target?.result as string;
      if (result && setCandidateAvatar) {
        setCandidateAvatar(result);
        showToast("Profile avatar updated! 📸");
      }
    };
    reader.readAsDataURL(file);
  };

  const displayAvatar = candidateAvatar || user?.photoURL || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=600";
  const displayName = candidateName || profile?.full_name || user?.displayName || "Student Candidate";


  return (
    <div className="w-full min-h-screen py-4 sm:py-6 px-2 sm:px-4 lg:px-6 font-sans text-slate-900 dark:text-slate-100 selection:bg-blue-500/20">
      
      {/* Toast Notification */}
      <AnimatePresence>
        {notificationToast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 right-6 z-50 bg-slate-900 text-white dark:bg-white dark:text-slate-900 px-5 py-3 rounded-2xl shadow-2xl flex items-center space-x-2.5 text-xs font-bold border border-slate-700"
          >
            <Sparkles className="h-4 w-4 text-sky-400" />
            <span>{notificationToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= MAIN CONTAINER WITH BLUISH AURA GRADIENT VIBE (REPLACING YELLOWISH IN IMAGE) ================= */}
      <div className="w-full max-w-[1600px] mx-auto rounded-[36px] sm:rounded-[44px] bg-gradient-to-br from-[#f0f6ff] via-[#e8f1fd] to-[#f4f8fe] dark:from-slate-950 dark:via-[#0b1329] dark:to-slate-950 border border-blue-100/70 dark:border-slate-800/80 p-5 sm:p-8 lg:p-10 shadow-2xl shadow-blue-500/5 relative overflow-hidden space-y-8">
        
        {/* Soft Ambient Bluish Glow Radial Accents */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-400/15 dark:bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-sky-400/15 dark:bg-sky-600/10 rounded-full blur-3xl pointer-events-none" />

        {/* ================= TOP SECTION: GREETING & AUTHENTIC STATS ================= */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          
          {/* Left Greeting & Status Metrics */}
          <div className="space-y-4">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-black tracking-tight text-slate-900 dark:text-white">
              Welcome in, <span className="text-blue-600 dark:text-sky-400">{displayName.split(" ")[0]}</span>
            </h1>

            {/* Horizontal Metric Indicators for 4 Skills (Band Scores) */}
            <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600 dark:text-slate-400">
              
              {/* Metric 1: Listening */}
              <div className="space-y-1">
                <span className="text-[11px] font-mono text-slate-500">Listening</span>
                <div className="px-3.5 py-1.5 rounded-full bg-slate-900 text-white dark:bg-slate-800 font-bold text-xs shadow-xs">
                  Band {skillsBandScores.listeningStr}
                </div>
              </div>

              {/* Metric 2: Reading */}
              <div className="space-y-1">
                <span className="text-[11px] font-mono text-slate-500">Reading</span>
                <div className="px-3.5 py-1.5 rounded-full bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-sky-300 font-bold text-xs border border-blue-200/60 dark:border-blue-800/60">
                  Band {skillsBandScores.readingStr}
                </div>
              </div>

              {/* Metric 3: Writing */}
              <div className="space-y-1">
                <span className="text-[11px] font-mono text-slate-500">Writing</span>
                <div className="px-3.5 py-1.5 rounded-full bg-white/80 dark:bg-slate-900/80 text-slate-800 dark:text-slate-200 font-bold text-xs border border-slate-200/80 dark:border-slate-800 shadow-2xs">
                  Band {skillsBandScores.writingStr}
                </div>
              </div>

              {/* Metric 4: Speaking */}
              <div className="space-y-1">
                <span className="text-[11px] font-mono text-slate-500">Speaking</span>
                <div className="px-3.5 py-1.5 rounded-full bg-white/80 dark:bg-slate-900/80 text-slate-800 dark:text-slate-200 font-bold text-xs border border-slate-200/80 dark:border-slate-800 shadow-2xs">
                  Band {skillsBandScores.speakingStr}
                </div>
              </div>

              {/* Metric 5: Active Plan Badge */}
              <div className="space-y-1">
                <span className="text-[11px] font-mono text-slate-500">Active Plan</span>
                <button
                  type="button"
                  onClick={() => onNavClick("subscription")}
                  className={`px-3.5 py-1.5 rounded-full font-bold text-xs shadow-xs cursor-pointer flex items-center gap-1.5 transition ${
                    isUserPremium
                      ? "bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-black shadow-amber-500/20 hover:brightness-105"
                      : "bg-white/80 dark:bg-slate-900/80 text-blue-600 dark:text-sky-400 border border-slate-200/80 dark:border-slate-800 hover:bg-blue-50"
                  }`}
                  title="View Subscription Details"
                >
                  {isUserPremium && <Crown className="w-3.5 h-3.5 fill-slate-950 shrink-0" />}
                  <span>{getPlanDisplayName()}</span>
                </button>
              </div>

            </div>
          </div>

          {/* Right Top Stats: Real Average Band, Real Mocks Completed, Target Score */}
          <div className="flex items-center space-x-6 sm:space-x-10 self-start lg:self-center">
            
            {/* Stat 1: Overall Band Score */}
            <div className="text-left">
              <div className="text-3xl sm:text-4xl lg:text-5xl font-serif font-black text-slate-900 dark:text-white">
                {realOverallAverageBand}
              </div>
              <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                Overall Band
              </div>
            </div>

            {/* Stat 2: Real Tests Completed Count */}
            <div className="text-left">
              <div className="text-3xl sm:text-4xl lg:text-5xl font-serif font-black text-slate-900 dark:text-white">
                {skillsBandScores.totalTestsCount}
              </div>
              <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                Tests Taken
              </div>
            </div>

            {/* Stat 3: Target Band */}
            <div className="text-left">
              <div className="text-3xl sm:text-4xl lg:text-5xl font-serif font-black text-slate-900 dark:text-white">
                {chosenTargetBand}
              </div>
              <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                Target Band
              </div>
            </div>

          </div>

        </div>

        {/* ================= 3-COLUMN BENTO GRID ================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start relative z-10">
          
          {/* ================= LEFT COLUMN: AVATAR CARD & ACCORDION (4 COLS) ================= */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* 1. STUDENT AVATAR CARD */}
            <div className="relative rounded-[32px] overflow-hidden bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xl group">
              
              <div className="relative w-full h-80 sm:h-96 bg-slate-200 dark:bg-slate-950 overflow-hidden">
                <img
                  src={displayAvatar}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

                {/* Edit Photo Button */}
                <button
                  onClick={() => setEditProfileOpen(true)}
                  className="absolute top-4 right-4 p-2.5 rounded-2xl bg-black/40 backdrop-blur-md text-white hover:bg-black/60 transition cursor-pointer border border-white/20 shadow-lg"
                  title="Upload / Change Avatar Image"
                >
                  <Camera className="h-4 w-4" />
                </button>

                {/* Bottom Student Info Overlay */}
                <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-3 text-white">
                  <div className="space-y-0.5 min-w-0">
                    <h3 className="text-xl sm:text-2xl font-serif font-black truncate leading-tight">
                      {displayName}
                    </h3>
                    <p className="text-xs text-slate-300 truncate">
                      IELTS Academic Candidate
                    </p>
                  </div>

                  <div className="px-3.5 py-2 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 text-white font-mono font-bold text-xs sm:text-sm shadow-xl shrink-0">
                    Band {targetBand || "8.0"}
                  </div>
                </div>
              </div>

            </div>

            {/* 1b. MEMBERSHIP & ACTIVE PLAN CARD */}
            <div className="p-4 rounded-[28px] bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between gap-3">
              <div className="flex items-center space-x-3 min-w-0">
                <div className={`h-11 w-11 rounded-2xl flex items-center justify-center shrink-0 shadow-xs ${
                  isUserPremium 
                    ? "bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 ring-2 ring-amber-300/60" 
                    : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                }`}>
                  {isUserPremium ? <Crown className="h-5 w-5 fill-slate-950" /> : <ShieldCheck className="h-5 w-5" />}
                </div>
                <div className="min-w-0 text-left">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-mono uppercase font-bold tracking-wider text-slate-400">
                      Membership Plan
                    </span>
                    {isUserPremium ? (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-full bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 text-[9px] font-bold font-mono">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-1.5 py-0.2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 text-[9px] font-bold font-mono">
                        Free Tier
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {getPlanDisplayName()}
                  </h4>
                </div>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => onNavClick("subscription")}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition shadow-xs cursor-pointer flex items-center gap-1.5 ${
                    isUserPremium
                      ? "bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800"
                      : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
                  }`}
                >
                  {isUserPremium ? (
                    <span>Manage</span>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                      <span>Upgrade</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* 2. ACCORDION / EXPANDABLE STATIONS */}
            <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-[32px] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-3">
              
              {/* Item 1: Full Mock Center */}
              <div className="border-b border-slate-100 dark:border-slate-800/80 pb-3">
                <button
                  onClick={() => setExpandedSection(expandedSection === "mock" ? null : "mock")}
                  className="w-full flex items-center justify-between text-left text-xs font-bold text-slate-800 dark:text-slate-200 hover:text-blue-600 dark:hover:text-sky-400 transition cursor-pointer py-1"
                >
                  <div className="flex items-center space-x-2.5">
                    <Layers className="h-4 w-4 text-blue-600 dark:text-sky-400" />
                    <span>Official 10 Full Mock Tests</span>
                  </div>
                  <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${expandedSection === "mock" ? "rotate-180" : ""}`} />
                </button>
                {expandedSection === "mock" && (
                  <div className="pt-2 pl-6 text-[11px] text-slate-500 dark:text-slate-400 space-y-1.5">
                    <p>Standardized 3-hour authentic Cambridge examination.</p>
                    <button
                      onClick={() => onNavClick("mock_full")}
                      className="text-blue-600 dark:text-sky-400 font-bold hover:underline cursor-pointer flex items-center gap-1"
                    >
                      <span>Launch Full Mock #1</span>
                      <ChevronRight className="h-3 w-3" />
                    </button>
                  </div>
                )}
              </div>

              {/* Item 2: Devices / Academic Course */}
              <div className="border-b border-slate-100 dark:border-slate-800/80 pb-3">
                <button
                  onClick={() => setExpandedSection(expandedSection === "devices" ? null : "devices")}
                  className="w-full flex items-center justify-between text-left text-xs font-bold text-slate-800 dark:text-slate-200 hover:text-blue-600 dark:hover:text-sky-400 transition cursor-pointer py-1"
                >
                  <div className="flex items-center space-x-2.5">
                    <Laptop className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                    <span>Study Station & Devices</span>
                  </div>
                  <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${expandedSection === "devices" ? "rotate-180" : ""}`} />
                </button>

                {expandedSection === "devices" && (
                  <div className="pt-3 flex items-center space-x-3 bg-slate-50 dark:bg-slate-950/60 p-3 rounded-2xl border border-slate-200/60 dark:border-slate-800/60">
                    <div className="w-10 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-mono text-[10px] font-bold">
                      PTC
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                        Academic Portal Pro
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Item 3: Writing Tests */}
              <div className="border-b border-slate-100 dark:border-slate-800/80 pb-3">
                <button
                  onClick={() => onNavClick("practice_writing")}
                  className="w-full flex items-center justify-between text-left text-xs font-bold text-slate-800 dark:text-slate-200 hover:text-blue-600 dark:hover:text-sky-400 transition cursor-pointer py-1"
                >
                  <div className="flex items-center space-x-2.5">
                    <PenTool className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    <span>10 Writing Practice Tests</span>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </button>
              </div>

              {/* Item 4: Speaking 1-on-1 Studio */}
              <div>
                <button
                  onClick={() => onNavClick("mock_speaking")}
                  className="w-full flex items-center justify-between text-left text-xs font-bold text-slate-800 dark:text-slate-200 hover:text-blue-600 dark:hover:text-sky-400 transition cursor-pointer py-1"
                >
                  <div className="flex items-center space-x-2.5">
                    <Mic className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                    <span>Speaking Studio (Examiner Gabriel)</span>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </button>
              </div>

            </div>

          </div>

          {/* ================= MIDDLE COLUMN: 4 SKILLS PROGRESS, BAND 9 TRACKER & CALENDAR (5 COLS) ================= */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Top 2 Bento Cards: 4 Skills Progress & Band 9.0 Target Tracker */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              
              {/* CARD 1: 4 SKILLS PROGRESS (L, R, W, S BAND SCORES OUT OF 9.0) */}
              <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-[32px] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-sm flex flex-col justify-between space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Skill Band Progress
                  </span>
                  <button 
                    onClick={() => onNavClick("reports_performance")}
                    className="p-1 text-slate-400 hover:text-blue-600 transition cursor-pointer"
                    title="View Performance Analytics"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-0.5">
                  <div className="text-2xl sm:text-3xl font-serif font-black text-slate-900 dark:text-white">
                    {realOverallAverageBand}
                  </div>
                  <div className="text-[10.5px] font-mono text-slate-400">
                    Skill Average out of Band 9.0
                  </div>
                </div>

                {/* Vertical Pill Bar Chart for 4 Skills (L, R, W, S) */}
                <div className="flex items-end justify-between gap-2 pt-2 h-20">
                  
                  {/* Listening (L) */}
                  <div className="flex flex-col items-center space-y-1.5 flex-1">
                    <div 
                      className="w-3 sm:w-4 bg-slate-900 dark:bg-slate-100 rounded-full transition-all duration-500" 
                      style={{ height: `${Math.max(16, (Number(skillsBandScores.listening) / 9.0) * 64)}px` }}
                      title={`Listening: Band ${skillsBandScores.listeningStr || skillsBandScores.listening}`}
                    />
                    <span className="text-[10px] font-mono text-slate-500 font-bold">L</span>
                  </div>

                  {/* Reading (R) - Active Highlighted Bar */}
                  <div className="flex flex-col items-center space-y-1.5 flex-1 relative">
                    <div className="absolute -top-7 px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-sky-300 text-[8.5px] font-mono font-bold whitespace-nowrap shadow-xs">
                      Band {skillsBandScores.readingStr || skillsBandScores.reading}
                    </div>
                    <div 
                      className="w-3 sm:w-4 bg-blue-500 rounded-full shadow-xs shadow-blue-500/30 transition-all duration-500" 
                      style={{ height: `${Math.max(16, (Number(skillsBandScores.reading) / 9.0) * 64)}px` }}
                      title={`Reading: Band ${skillsBandScores.readingStr || skillsBandScores.reading}`}
                    />
                    <span className="text-[10px] font-mono text-blue-600 dark:text-sky-400 font-bold">R</span>
                  </div>

                  {/* Writing (W) */}
                  <div className="flex flex-col items-center space-y-1.5 flex-1">
                    <div 
                      className="w-3 sm:w-4 bg-slate-900 dark:bg-slate-100 rounded-full transition-all duration-500" 
                      style={{ height: `${Math.max(16, (Number(skillsBandScores.writing) / 9.0) * 64)}px` }}
                      title={`Writing: Band ${skillsBandScores.writingStr || skillsBandScores.writing}`}
                    />
                    <span className="text-[10px] font-mono text-slate-500 font-bold">W</span>
                  </div>

                  {/* Speaking (S) */}
                  <div className="flex flex-col items-center space-y-1.5 flex-1">
                    <div 
                      className="w-3 sm:w-4 bg-slate-900 dark:bg-slate-100 rounded-full transition-all duration-500" 
                      style={{ height: `${Math.max(16, (Number(skillsBandScores.speaking) / 9.0) * 64)}px` }}
                      title={`Speaking: Band ${skillsBandScores.speakingStr || skillsBandScores.speaking}`}
                    />
                    <span className="text-[10px] font-mono text-slate-500 font-bold">S</span>
                  </div>

                </div>

              </div>

              {/* CARD 2: BAND 9.0 TARGET PROGRESS TRACKER (CIRCULAR PROGRESS GAUGE) */}
              <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-[32px] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-sm flex flex-col justify-between space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Band 9.0 Tracker
                  </span>
                  <button 
                    onClick={() => onNavClick("reports_score")}
                    className="p-1 text-slate-400 hover:text-blue-600 transition cursor-pointer"
                    title="View Full Scorecards"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>

                {/* Circular Gauge Display */}
                <div className="relative flex items-center justify-center py-1">
                  
                  {/* Gauge SVG Ring */}
                  <svg className="w-28 h-28 transform -rotate-90" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      className="stroke-slate-200 dark:stroke-slate-800 stroke-[5] fill-none stroke-dasharray-[2,4]"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      className="stroke-blue-500 stroke-[6] fill-none stroke-linecap-round transition-all duration-1000 ease-out"
                      strokeDasharray="251.2"
                      strokeDashoffset={251.2 - (251.2 * band9ProgressPercentage) / 100}
                    />
                  </svg>

                  {/* Centered Band Display */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-xl sm:text-2xl font-serif font-black text-slate-900 dark:text-white">
                      {realOverallAverageBand}
                    </span>
                    <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest">
                      out of 9.0
                    </span>
                  </div>

                </div>

                {/* Target Subtitle & Tracker marker */}
                <div className="text-center pt-0.5">
                  <div className="text-[10px] font-mono text-blue-600 dark:text-sky-400 font-bold bg-blue-50 dark:bg-blue-950/80 px-2.5 py-1 rounded-full border border-blue-200/60 dark:border-blue-800/60 inline-flex items-center gap-1">
                    <span>Target: Band {chosenTargetBand}</span>
                  </div>
                </div>

                {/* Clickable tracker scale values */}
                <div className="flex items-center justify-between gap-1 pt-1">
                  {["6.0", "6.5", "7.0", "7.5", "8.0", "8.5", "9.0"].map((b) => {
                    const isSelected = chosenTargetBand === b;
                    return (
                      <button
                        key={b}
                        type="button"
                        onClick={() => handleSelectTargetBand(b)}
                        className={`flex-1 py-1 text-[10px] font-mono font-bold rounded-lg transition-all cursor-pointer ${
                          isSelected
                            ? "bg-blue-600 text-white shadow-xs"
                            : "bg-slate-100 hover:bg-slate-200 text-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300"
                        }`}
                        title={`Set Target Band to ${b}`}
                      >
                        {b}
                      </button>
                    );
                  })}
                </div>

              </div>

            </div>

            {/* BOTTOM WIDE BENTO: CALENDAR & SCHEDULE */}
            <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-[32px] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
              
              {/* Month Header */}
              <div className="flex items-center justify-between text-xs font-bold border-b border-slate-100 dark:border-slate-800 pb-3">
                <span className="text-slate-400 font-mono text-[11px]">
                  {new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1).toLocaleDateString([], { month: "long" })}
                </span>
                <span className="text-slate-900 dark:text-white font-serif text-sm">
                  {new Date().toLocaleDateString([], { month: "long", year: "numeric" })}
                </span>
                <span className="text-slate-400 font-mono text-[11px]">
                  {new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1).toLocaleDateString([], { month: "long" })}
                </span>
              </div>

              {/* Day Headers */}
              <div className="grid grid-cols-6 gap-2 text-center text-xs">
                {calendarDays.map((item) => (
                  <button
                    key={item.date}
                    onClick={() => setSelectedDay(item.date)}
                    className={`p-2 rounded-2xl transition cursor-pointer ${
                      selectedDay === item.date
                        ? "bg-slate-900 text-white dark:bg-blue-600 shadow-md font-bold"
                        : "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    <div className="text-[10px] font-mono">{item.day}</div>
                    <div className="text-xs sm:text-sm font-bold mt-0.5">{item.date}</div>
                  </button>
                ))}
              </div>

              {/* Timeline Time Slots with Authentic Activity */}
              <div className="space-y-3 pt-2 text-xs">
                {dayActivities.length > 0 ? (
                  dayActivities.map((test, index) => {
                    const timeLabel = test.submitted_at 
                      ? new Date(test.submitted_at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
                      : "";
                    const isFull = test.module === "FullMock" || test.testName.toLowerCase().includes("full mock");

                    return (
                      <div key={test.id || index} className="flex items-center space-x-4">
                        <span className="w-16 font-mono text-[10.5px] text-slate-400 shrink-0">{timeLabel}</span>
                        <div className={`flex-1 p-2.5 rounded-2xl flex items-center justify-between shadow-2xs border ${
                          isFull 
                            ? "bg-slate-900 dark:bg-slate-950 text-white border-slate-800" 
                            : "bg-blue-50 dark:bg-blue-950/60 text-slate-800 dark:text-slate-200 border-blue-200/70 dark:border-blue-900/60"
                        }`}>
                          <div className="min-w-0 pr-2">
                            <div className="font-bold text-xs truncate">{test.testName}</div>
                            <div className="text-[9.5px] text-slate-400 dark:text-slate-400 truncate">
                              Completed • {test.date}
                            </div>
                          </div>
                          <span className={`px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold ${
                            isFull ? "bg-blue-600 text-white" : "bg-blue-600/10 text-blue-700 dark:text-sky-300"
                          }`}>
                            Band {Number(test.score || 0).toFixed(1)}
                          </span>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="py-6 px-4 text-center bg-slate-50 dark:bg-slate-950/40 rounded-2xl border border-slate-100 dark:border-slate-800/60">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      No test activities recorded for this date.
                    </p>
                  </div>
                )}
              </div>

            </div>

          </div>

          {/* ================= RIGHT COLUMN: READINESS & DARK RECENT TESTS HISTORY (3.5 COLS) ================= */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* 1. READINESS CARD */}
            <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-[32px] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Target Readiness
                </span>
                <span className="text-xl sm:text-2xl font-serif font-black text-slate-900 dark:text-white">
                  {band9ProgressPercentage}%
                </span>
              </div>

              {/* Segmented Percentage Progress Bars */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[10px] font-mono text-slate-400">
                  <span>L {skillsBandScores.listeningStr}</span>
                  <span>R {skillsBandScores.readingStr}</span>
                  <span>W {skillsBandScores.writingStr}</span>
                  <span>S {skillsBandScores.speakingStr}</span>
                </div>
                <div className="flex gap-1.5 h-7">
                  <div className="flex-1 bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-sky-300 font-mono font-bold text-[10px] rounded-xl flex items-center justify-center border border-blue-200 dark:border-blue-900">
                    Band {realOverallAverageBand}
                  </div>
                  <div className="flex-1 bg-slate-900 dark:bg-slate-800 text-white rounded-xl" />
                  <div className="flex-1 bg-slate-200 dark:bg-slate-800 rounded-xl" />
                </div>
              </div>
            </div>

            {/* 2. DARK RECENT TESTS HISTORY CARD (OBSIDIAN THEME WITH SMOOTH SCROLLING) */}
            <div className="bg-slate-900 dark:bg-slate-950 border border-slate-800 rounded-[32px] p-5 sm:p-6 shadow-2xl text-white space-y-4">
              
              {/* Header: Recent Tests Count */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center space-x-2">
                  <History className="h-4 w-4 text-sky-400" />
                  <span className="text-xs font-bold text-slate-200">
                    Recent Test History
                  </span>
                </div>
                <span className="text-xs font-serif font-bold text-slate-300 font-mono">
                  {realRecentTests.length} Tests
                </span>
              </div>

              {/* Scrollable List of Real Tests from Database */}
              <div className="max-h-[280px] overflow-y-auto pr-1 space-y-2.5 custom-scrollbar">
                {realRecentTests.length > 0 ? (
                  realRecentTests.map((test) => {
                    const isFull = test.module === "FullMock" || test.testName.toLowerCase().includes("full mock");
                    const isListening = test.testName.toLowerCase().includes("listening");
                    const isReading = test.testName.toLowerCase().includes("reading");
                    const isWriting = test.testName.toLowerCase().includes("writing");
                    const isSpeaking = test.testName.toLowerCase().includes("speaking");

                    const Icon = isFull ? Layers : isListening ? Volume2 : isReading ? BookOpen : isWriting ? PenTool : Mic;

                    return (
                      <div
                        key={test.id}
                        onClick={() => {
                          if (isFull && onViewFullMockReport) {
                            onViewFullMockReport(test.testId || 1);
                          } else {
                            onNavClick("reports_history");
                          }
                        }}
                        className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-800/60 hover:bg-slate-800 transition cursor-pointer border border-slate-700/40 group"
                      >
                        <div className="flex items-center space-x-2.5 min-w-0 pr-2">
                          <div className="p-1.5 rounded-lg bg-slate-700/60 text-sky-400 shrink-0 group-hover:bg-blue-600 group-hover:text-white transition">
                            <Icon className="h-3.5 w-3.5" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-slate-100 truncate">
                              {test.testName}
                            </div>
                            <div className="text-[9.5px] font-mono text-slate-400 truncate">
                              {test.date}
                            </div>
                          </div>
                        </div>

                        {/* Real Band Score Badge */}
                        <div className="px-2.5 py-1 rounded-xl bg-blue-500/20 border border-blue-500/40 text-sky-300 font-mono text-[11px] font-bold shrink-0 flex items-center gap-1">
                          <Check className="h-3 w-3 text-emerald-400 stroke-[3]" />
                          <span>Band {test.score !== undefined && test.score !== null ? Number(test.score).toFixed(1) : "0.0"}</span>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="py-6 text-center text-slate-400 space-y-2">
                    <p className="text-xs">No mock tests recorded yet.</p>
                    <button
                      onClick={() => onNavClick("mock_full")}
                      className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition cursor-pointer"
                    >
                      Start Mock Test 1
                    </button>
                  </div>
                )}
              </div>

            </div>

          </div>

        </div>

      </div>

      {/* ================= EDIT PROFILE & AVATAR MODAL ================= */}
      {editProfileOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-5 text-left"
          >
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-serif text-lg font-black text-slate-900 dark:text-white">
                Customize Student Profile & Avatar
              </h3>
              <button
                onClick={() => setEditProfileOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Custom Photo Upload */}
            <div className="space-y-3">
              <label className="block text-xs font-mono font-bold text-slate-500 uppercase tracking-wider">
                Upload Custom Photo
              </label>
              <div className="flex items-center space-x-4">
                <img
                  src={displayAvatar}
                  alt="Preview"
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-blue-500 shadow-md shrink-0"
                />
                <label className="flex-1 py-2.5 px-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 text-center text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer transition">
                  <Upload className="h-4 w-4 inline mr-2 text-blue-500" />
                  <span>Choose Image File (JPG / PNG)</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleCustomAvatarUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Preset Avatars */}
            <div className="space-y-2">
              <label className="block text-xs font-mono font-bold text-slate-500 uppercase tracking-wider">
                Or Pick a Preset Avatar
              </label>
              <div className="grid grid-cols-6 gap-2">
                {PRESET_AVATARS.map((av, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      if (setCandidateAvatar) setCandidateAvatar(av.url);
                      showToast(`Selected ${av.name}`);
                    }}
                    className={`rounded-xl overflow-hidden border-2 transition cursor-pointer hover:scale-105 ${
                      candidateAvatar === av.url ? "border-blue-600 ring-2 ring-blue-500/30" : "border-transparent"
                    }`}
                  >
                    <img src={av.url} alt={av.name} className="w-full h-12 object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* Form Inputs */}
            <form onSubmit={handleSaveProfile} className="space-y-3 pt-2">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-blue-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Target Band
                  </label>
                  <select
                    value={tempTarget}
                    onChange={(e) => setTempTarget(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-blue-500"
                  >
                    {["6.0", "6.5", "7.0", "7.5", "8.0", "8.5", "9.0"].map((b) => (
                      <option key={b} value={b}>Band {b}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Target Exam Date
                  </label>
                  <input
                    type="date"
                    value={tempExamDate}
                    onChange={(e) => setTempExamDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-3">
                <button
                  type="button"
                  onClick={() => setEditProfileOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition cursor-pointer shadow-md"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

    </div>
  );
}
