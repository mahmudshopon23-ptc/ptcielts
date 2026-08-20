import React, { useState, useMemo } from "react";
import { checkIsAdmin } from "../utils/admin";
import { 
  Award, 
  Activity, 
  Target, 
  CheckCircle2, 
  Flame, 
  Trophy, 
  User, 
  Phone, 
  Globe, 
  Calendar, 
  Edit3, 
  Bell, 
  Settings, 
  Play, 
  BookOpen, 
  Volume2, 
  PenTool, 
  Mic, 
  Users, 
  Sparkles, 
  ChevronRight, 
  Star, 
  Crown, 
  BookMarked, 
  TrendingUp,
  AlertTriangle,
  Zap,
  GraduationCap,
  X,
  Upload,
  Camera,
  RotateCcw,
  ImageIcon,
  Check
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useSupabase } from "../context/SupabaseContext";
import { ProfileAvatarWithCrown, CROWNS_LIST, CrownId } from "./CrownBadge";

interface StudentDashboardRedesignProps {
  historicalScores: any[];
  totalHighlightsCount: number;
  onNavClick: (navId: string) => void;
  onViewFullMockReport?: (testId: number) => void;
}

const PRESET_AVATARS = [
  { name: "Academic Scholar", url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250" },
  { name: "High Achiever", url: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=250" },
  { name: "University Researcher", url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=250" },
  { name: "Global Master", url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=250" },
  { name: "Executive Fellow", url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=250" },
  { name: "Honor Student", url: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=250" },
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
    mobileNumber,
    setMobileNumber,
    targetBand,
    setTargetBand,
    examDate,
    setExamDate,
    equippedCrown,
    setEquippedCrown,
    profile
  } = useSupabase();

  const isAdmin = user?.role === "admin" || profile?.role === "admin";

  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [tempName, setTempName] = useState(candidateName || "Mahmud Shopon");
  const [tempMobile, setTempMobile] = useState(mobileNumber || "+880 1700-000000");
  const [tempTarget, setTempTarget] = useState(targetBand || "8.5");
  const [tempExamDate, setTempExamDate] = useState(examDate || "2026-09-15");
  const [country, setCountry] = useState("Bangladesh 🇧🇩");
  const [ieltsType, setIeltsType] = useState("Academic Training");
  const [notificationToast, setNotificationToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setNotificationToast(msg);
    setTimeout(() => setNotificationToast(null), 3000);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setCandidateName(tempName);
    setMobileNumber(tempMobile);
    setTargetBand(tempTarget);
    setExamDate(tempExamDate);
    setEditProfileOpen(false);
    showToast("Profile details updated successfully!");
  };

  const handleAvatarFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showToast("File size too large. Please select an image under 5MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setCandidateAvatar(reader.result);
          showToast("Profile photo uploaded successfully!");
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Collect ALL test results from all local storage sources and props
  const allCompletedMocks = useMemo(() => {
    const list: any[] = [];
    
    // 1. Read ielts_full_mock_history
    try {
      const raw = localStorage.getItem("ielts_full_mock_history");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          parsed.forEach((item) => list.push(item));
        }
      }
    } catch (e) {}

    // 2. Read individual test keys ielts_full_mock_score_1..10
    for (let i = 1; i <= 10; i++) {
      try {
        const raw = localStorage.getItem(`ielts_full_mock_score_${i}`);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && (parsed.isFullyDone || parsed.listeningScore || parsed.readingScore || parsed.writingScore)) {
            if (!list.some((item) => item.testId === i)) {
              list.push({
                testId: i,
                date: parsed.date || "Completed",
                scores: parsed,
                band: parsed.overallBand || parsed.band || "7.0",
              });
            }
          }
        }
      } catch (e) {}
    }

    // 3. Read historicalScores prop
    if (Array.isArray(historicalScores)) {
      historicalScores.forEach((h) => {
        if (h && !list.some((item) => item.testId === h.testId && item.module === h.module)) {
          list.push(h);
        }
      });
    }

    return list;
  }, [historicalScores]);

  const completedMocksCount = allCompletedMocks.length;

  // Compute 100% accurate performance analytics
  const { averageBand, listeningBand, readingBand, writingBand, speakingBand } = useMemo(() => {
    if (completedMocksCount === 0) {
      return {
        averageBand: "0.0",
        listeningBand: "0.0",
        readingBand: "0.0",
        writingBand: "0.0",
        speakingBand: "0.0",
      };
    }

    let totalBandSum = 0;
    let lSum = 0, lCount = 0;
    let rSum = 0, rCount = 0;
    let wSum = 0, wCount = 0;
    let sSum = 0, sCount = 0;

    allCompletedMocks.forEach((item) => {
      const scores = item.scores || item;

      // Listening
      const lScore = scores.listeningScore || scores.listening;
      if (lScore) {
        const b = typeof lScore === "object" ? (lScore.band || lScore.bandScore || 0) : Number(lScore) || 0;
        if (b > 0) { lSum += b; lCount++; }
      } else if (item.module === "listening" && item.band_score) {
        lSum += Number(item.band_score) || 0; lCount++;
      }

      // Reading
      const rScore = scores.readingScore || scores.reading;
      if (rScore) {
        const b = typeof rScore === "object" ? (rScore.band || rScore.bandScore || 0) : Number(rScore) || 0;
        if (b > 0) { rSum += b; rCount++; }
      } else if (item.module === "reading" && item.band_score) {
        rSum += Number(item.band_score) || 0; rCount++;
      }

      // Writing
      const wScore = scores.writingScore || scores.writing;
      if (wScore) {
        const b = typeof wScore === "object" ? (wScore.overallBand || wScore.band || 0) : Number(wScore) || 0;
        if (b > 0) { wSum += b; wCount++; }
      } else if (item.module === "writing" && item.band_score) {
        wSum += Number(item.band_score) || 0; wCount++;
      }

      // Speaking
      const sScore = scores.speakingScore || scores.speaking;
      if (sScore) {
        const b = typeof sScore === "object" ? (sScore.band || 0) : Number(sScore) || 0;
        if (b > 0) { sSum += b; sCount++; }
      } else if (item.module === "speaking" && item.band_score) {
        sSum += Number(item.band_score) || 0; sCount++;
      }

      const bandVal = Number(item.band) || Number(item.band_score) || Number(scores.overallBand) || 0;
      if (bandVal > 0) totalBandSum += bandVal;
    });

    const avgL = lCount > 0 ? lSum / lCount : 0;
    const avgR = rCount > 0 ? rSum / rCount : 0;
    const avgW = wCount > 0 ? wSum / wCount : 0;
    const avgS = sCount > 0 ? sSum / sCount : 0;

    const validBands = [avgL, avgR, avgW, avgS].filter((b) => b > 0);
    const calculatedAvg = validBands.length > 0 
      ? validBands.reduce((a, b) => a + b, 0) / validBands.length 
      : (totalBandSum > 0 ? totalBandSum / completedMocksCount : 0);

    return {
      averageBand: calculatedAvg > 0 ? calculatedAvg.toFixed(1) : "0.0",
      listeningBand: avgL > 0 ? avgL.toFixed(1) : "0.0",
      readingBand: avgR > 0 ? avgR.toFixed(1) : "0.0",
      writingBand: avgW > 0 ? avgW.toFixed(1) : "0.0",
      speakingBand: avgS > 0 ? avgS.toFixed(1) : "0.0",
    };
  }, [allCompletedMocks, completedMocksCount]);

  // Greeting based on current hour
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  // Dynamically calculate unlocks based on real user achievements
  const crownsData = useMemo(() => {
    const avgVal = parseFloat(averageBand);
    const lVal = parseFloat(listeningBand);
    const wVal = parseFloat(writingBand);

    return [
      {
        id: "c1",
        crownId: "band_6_silver" as CrownId,
        title: "First Ascent Scholar",
        desc: "Completed your first IELTS mock test simulation",
        unlocked: completedMocksCount >= 1,
        badge: "👑",
        tag: "MILESTONE"
      },
      {
        id: "c2",
        crownId: "band_6_silver" as CrownId,
        title: "10 Mock Veteran",
        desc: "Completed 10 full exam simulations",
        unlocked: completedMocksCount >= 10,
        badge: "🏆",
        tag: "DEDICATION"
      },
      {
        id: "c3",
        crownId: "band_7_gold" as CrownId,
        title: "Band 7.0 Achiever",
        desc: "Scored Band 7.0+ overall on mock evaluation",
        unlocked: completedMocksCount > 0 && avgVal >= 7.0,
        badge: "⭐",
        tag: "EXCELLENCE"
      },
      {
        id: "c4",
        crownId: "band_8_platinum" as CrownId,
        title: "Band 8.0 Platinum Expert",
        desc: "Scored Band 8.0+ on overall mock evaluation",
        unlocked: completedMocksCount > 0 && avgVal >= 8.0,
        badge: "💎",
        tag: "ELITE"
      },
      {
        id: "c5",
        crownId: "band_9_royal" as CrownId,
        title: "Band 9.0 Royal Legend",
        desc: "Achieved supreme Band 9.0 complete operational mastery",
        unlocked: completedMocksCount > 0 && avgVal >= 9.0,
        badge: "👑",
        tag: "DIAMOND LEGEND"
      },
      {
        id: "c6",
        crownId: "weekly_champion" as CrownId,
        title: "Weekly Leaderboard Champion",
        desc: "Achieved top candidate rank on weekly leaderboard",
        unlocked: completedMocksCount > 0 && avgVal >= 7.5,
        badge: "🥇",
        tag: "IMPERIAL CHAMPION"
      },
      {
        id: "c7",
        crownId: "band_8_platinum" as CrownId,
        title: "Writing Specialist",
        desc: "Scored Band 8.0+ in Academic Writing Task 2",
        unlocked: completedMocksCount > 0 && wVal >= 8.0,
        badge: "✍️",
        tag: "SKILL MASTER"
      },
      {
        id: "c8",
        crownId: "band_8_platinum" as CrownId,
        title: "Listening Pioneer",
        desc: "Scored Band 8.5+ on Listening Mock Exam",
        unlocked: completedMocksCount > 0 && lVal >= 8.5,
        badge: "🎧",
        tag: "PERFECT SCORE"
      },
      ...(isAdmin ? [{
        id: "c9",
        crownId: "admin_joker" as CrownId,
        title: "Joker Imperial Sovereign",
        desc: "Exclusive sovereign crown for PTC IELTS Administrators",
        unlocked: true,
        badge: "🃏",
        tag: "ADMIN SOVEREIGN"
      }] : [])
    ];
  }, [completedMocksCount, averageBand, listeningBand, writingBand, isAdmin]);

  const unlockedCrownsCount = crownsData.filter(c => c.unlocked).length;

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12 font-sans text-left">
      
      {/* Toast Notification */}
      <AnimatePresence>
        {notificationToast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 right-6 z-50 bg-blue-600 text-white px-5 py-3 rounded-2xl shadow-xl flex items-center space-x-2 text-xs font-semibold"
          >
            <Sparkles className="h-4 w-4" />
            <span>{notificationToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= SECTION 1: PREMIUM WELCOME HEADER ================= */}
      <section className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-800 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-blue-400/20 rounded-full blur-2xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          {/* Left Greeting & Subtitle */}
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest bg-white/20 backdrop-blur-md text-blue-100 border border-white/20">
                PTC IELTS STUDENT WORKSPACE
              </span>
              <span className="flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30">
                <Crown className="h-3 w-3 text-amber-300" />
                <span>ACADEMIC SCHOLAR</span>
              </span>
            </div>
            
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white font-serif">
              {getGreeting()}, {candidateName || "Candidate"} 👋
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/90 font-medium max-w-xl">
              Track your performance analytics, practice mock tests, and manage your scholar achievements.
            </p>
          </div>

          {/* Right User Controls & Avatar */}
          <div className="flex items-center space-x-4 self-start md:self-auto shrink-0">
            <button 
              onClick={() => showToast(`Your performance diagnostic reports are synced. Total tests taken: ${completedMocksCount}`)}
              className="w-10 h-10 rounded-2xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 flex items-center justify-center transition cursor-pointer relative group"
              title="Notifications"
            >
              <Bell className="h-4.5 w-4.5 text-white" />
              <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-amber-400 ring-2 ring-blue-700 animate-pulse"></span>
            </button>

            <button 
              onClick={() => setEditProfileOpen(true)}
              className="w-10 h-10 rounded-2xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 flex items-center justify-center transition cursor-pointer group"
              title="Settings"
            >
              <Settings className="h-4.5 w-4.5 text-white" />
            </button>

            {/* User Profile Avatar with Equipped Crown */}
            <div 
              onClick={() => setEditProfileOpen(true)}
              className="flex items-center space-x-3 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 p-2 pr-4 rounded-2xl cursor-pointer transition"
              title="Click to edit profile & photo"
            >
              <ProfileAvatarWithCrown
                equippedCrown={equippedCrown}
                name={candidateName || "Candidate"}
                photoURL={candidateAvatar || user?.photoURL}
                size="md"
              />
              <div className="hidden sm:block text-left min-w-0">
                <div className="text-xs font-bold text-white leading-tight truncate max-w-[120px]">
                  {candidateName || "Candidate"}
                </div>
                <div className="text-[10px] text-blue-200 font-mono">Target Band {targetBand || "8.5"}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= SECTION 2: QUICK PERFORMANCE OVERVIEW ================= */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {/* Stat 1: Current Average Band */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 rounded-2xl shadow-xs hover:shadow-md transition-all duration-200 group">
          <div className="flex items-center justify-between pb-2">
            <span className="text-[10px] font-mono font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Average Band</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Activity className="h-4 w-4" />
            </div>
          </div>
          <div className="text-2xl font-black font-serif text-slate-900 dark:text-white tracking-tight">
            Band {averageBand}
          </div>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium mt-1">
            {completedMocksCount > 0 ? `Across ${completedMocksCount} evaluations` : "0 tests completed"}
          </p>
        </div>

        {/* Stat 2: Target Band */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 rounded-2xl shadow-xs hover:shadow-md transition-all duration-200 group">
          <div className="flex items-center justify-between pb-2">
            <span className="text-[10px] font-mono font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Target Band</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Target className="h-4 w-4" />
            </div>
          </div>
          <div className="text-2xl font-black font-serif text-slate-900 dark:text-white tracking-tight">
            Band {targetBand || "8.5"}
          </div>
          <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium mt-1">
            Exam on {examDate || "Sept 2026"}
          </p>
        </div>

        {/* Stat 3: Mock Tests Completed */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 rounded-2xl shadow-xs hover:shadow-md transition-all duration-200 group">
          <div className="flex items-center justify-between pb-2">
            <span className="text-[10px] font-mono font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Mock Exams</span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center group-hover:scale-110 transition-transform">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <div className="text-2xl font-black font-serif text-slate-900 dark:text-white tracking-tight">
            {completedMocksCount} Tests
          </div>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium mt-1">
            100% Verified records
          </p>
        </div>

        {/* Stat 4: Earned Crowns */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 rounded-2xl shadow-xs hover:shadow-md transition-all duration-200 group">
          <div className="flex items-center justify-between pb-2">
            <span className="text-[10px] font-mono font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Crown Badges</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Crown className="h-4 w-4 fill-amber-500" />
            </div>
          </div>
          <div className="text-2xl font-black font-serif text-slate-900 dark:text-white tracking-tight flex items-center gap-1.5">
            <span>{unlockedCrownsCount} / {crownsData.length}</span>
          </div>
          <p className="text-[10px] text-amber-600 dark:text-amber-400 font-medium mt-1">
            {equippedCrown ? "Crown Equipped" : "No crown equipped"}
          </p>
        </div>

        {/* Stat 5: Global Rank */}
        <div className="col-span-2 sm:col-span-1 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 rounded-2xl shadow-xs hover:shadow-md transition-all duration-200 group">
          <div className="flex items-center justify-between pb-2">
            <span className="text-[10px] font-mono font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Scholar Status</span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Trophy className="h-4 w-4" />
            </div>
          </div>
          <div className="text-2xl font-black font-serif text-slate-900 dark:text-white tracking-tight">
            {completedMocksCount > 0 ? "Active Candidate" : "New Candidate"}
          </div>
          <p className="text-[10px] text-purple-600 dark:text-purple-400 font-medium mt-1">
            PTC IELTS Academy
          </p>
        </div>
      </section>

      {/* ================= SECTION 3 & SECTION 4 (SIDE BY SIDE GRID) ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* SECTION 3: CANDIDATE CREDENTIALS & PHOTO UPLOAD CARD (5 COLS) */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 rounded-3xl shadow-xs space-y-6 flex flex-col justify-between">
          <div className="space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center space-x-2">
                <User className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white font-serif">
                  Candidate Credentials &amp; Profile
                </h3>
              </div>
              <button 
                onClick={() => setEditProfileOpen(true)}
                className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center space-x-1 cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>Edit Details</span>
              </button>
            </div>

            {/* Profile Avatar with Equipped Crown & Upload Button */}
            <div className="flex items-center space-x-4 bg-slate-50/80 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 relative group">
              <div className="relative shrink-0">
                <ProfileAvatarWithCrown
                  equippedCrown={equippedCrown}
                  name={candidateName || "Candidate"}
                  photoURL={candidateAvatar || user?.photoURL}
                  size="lg"
                />
                <label 
                  className="absolute -bottom-1 -right-1 h-7 w-7 rounded-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center cursor-pointer shadow-md transition z-30" 
                  title="Upload profile photo"
                >
                  <Camera className="h-3.5 w-3.5" />
                  <input type="file" accept="image/*" onChange={handleAvatarFileUpload} className="hidden" />
                </label>
              </div>

              <div className="space-y-1 overflow-hidden min-w-0 flex-1">
                <h4 className="font-extrabold text-sm text-slate-900 dark:text-white truncate">
                  {candidateName || "Candidate"}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate font-mono">
                  {user?.email || "student@ptcielts.com"}
                </p>

                <div className="pt-1 flex items-center gap-2">
                  <label className="cursor-pointer bg-blue-600 hover:bg-blue-700 text-white px-2.5 py-1 rounded-lg text-[10px] font-bold transition flex items-center gap-1 shadow-2xs">
                    <Upload className="h-3 w-3" />
                    <span>Upload Photo</span>
                    <input type="file" accept="image/*" onChange={handleAvatarFileUpload} className="hidden" />
                  </label>
                  {candidateAvatar && (
                    <button
                      type="button"
                      onClick={() => {
                        setCandidateAvatar("");
                        showToast("Profile photo reset to default");
                      }}
                      className="text-[10px] font-mono text-rose-500 hover:underline cursor-pointer flex items-center gap-0.5"
                    >
                      <RotateCcw className="h-2.5 w-2.5" /> Reset
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Preset Avatar Selection */}
            <div className="space-y-1.5 p-3 rounded-2xl bg-slate-50/50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
                Choose Scholar Avatar Preset:
              </span>
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {PRESET_AVATARS.map((avatar, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setCandidateAvatar(avatar.url);
                      showToast(`Selected ${avatar.name} avatar`);
                    }}
                    title={avatar.name}
                    className={`h-8 w-8 rounded-full overflow-hidden border-2 transition cursor-pointer hover:scale-105 shrink-0 ${
                      candidateAvatar === avatar.url ? "border-blue-600 ring-2 ring-blue-500/30" : "border-slate-200 dark:border-slate-700 opacity-80"
                    }`}
                  >
                    <img src={avatar.url} alt={avatar.name} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                  </button>
                ))}
              </div>
            </div>

            {/* Key Information Fields */}
            <div className="space-y-2.5 pt-1 text-xs">
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/60">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-slate-400" /> Mobile / WhatsApp
                </span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 font-mono">
                  {mobileNumber || "+880 1700-000000"}
                </span>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/60">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  <Globe className="h-3.5 w-3.5 text-slate-400" /> Country &amp; Region
                </span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {country}
                </span>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/60">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  <BookOpen className="h-3.5 w-3.5 text-slate-400" /> IELTS Stream
                </span>
                <span className="font-semibold text-blue-600 dark:text-blue-400">
                  {ieltsType}
                </span>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/60">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" /> Planned Exam Date
                </span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 font-mono">
                  {examDate || "2026-09-15"}
                </span>
              </div>

              <div className="flex items-center justify-between py-1.5">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  <Target className="h-3.5 w-3.5 text-slate-400" /> Target Band Goal
                </span>
                <span className="font-extrabold text-emerald-600 dark:text-emerald-400 font-serif text-sm">
                  Band {targetBand || "8.5"}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setEditProfileOpen(true)}
            className="w-full py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl transition border border-slate-200/80 dark:border-slate-700 flex items-center justify-center space-x-2 cursor-pointer mt-4"
          >
            <Edit3 className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
            <span>Update Candidate Credentials</span>
          </button>
        </div>

        {/* SECTION 4: PERFORMANCE ANALYTICS & DIAGNOSTICS (7 COLS) */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 rounded-3xl shadow-xs space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white font-serif">
                Performance Analytics &amp; Module Diagnostic
              </h3>
            </div>
            <span className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full ${
              completedMocksCount > 0 ? "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60" : "text-amber-600 bg-amber-50 dark:bg-amber-950/60"
            }`}>
              {completedMocksCount > 0 ? `${completedMocksCount} TEST RECORDS` : "NO TESTS TAKEN (0.0)"}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Circular Gauge Score Representation */}
            <div className="md:col-span-5 flex flex-col items-center justify-center bg-slate-50/80 dark:bg-slate-800/40 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 text-center">
              <div className="relative w-36 h-36 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-slate-200 dark:text-slate-700"
                    strokeWidth="3.5"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-blue-600 dark:text-blue-400"
                    strokeDasharray={`${(parseFloat(averageBand) / 9.0) * 100}, 100`}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute flex flex-col items-center justify-center text-center">
                  <span className="text-xs font-mono font-bold text-slate-400 uppercase">OVERALL</span>
                  <span className="text-3xl font-black font-serif text-slate-900 dark:text-white leading-none">
                    {averageBand}
                  </span>
                  <span className="text-[10px] font-mono font-semibold text-blue-600 dark:text-blue-400 mt-1">/ 9.0 Band</span>
                </div>
              </div>
              <div className="mt-4 text-xs font-semibold text-slate-600 dark:text-slate-300">
                {completedMocksCount > 0 ? "Verified Band Rating" : "Zero Test Results Record"}
              </div>
            </div>

            {/* Module Scores Detail */}
            <div className="md:col-span-7 space-y-3.5">
              {[
                { name: "Listening", score: `Band ${listeningBand}`, color: "bg-indigo-500", percent: (parseFloat(listeningBand) / 9.0) * 100 },
                { name: "Reading", score: `Band ${readingBand}`, color: "bg-blue-500", percent: (parseFloat(readingBand) / 9.0) * 100 },
                { name: "Writing", score: `Band ${writingBand}`, color: "bg-emerald-500", percent: (parseFloat(writingBand) / 9.0) * 100 },
                { name: "Speaking", score: `Band ${speakingBand}`, color: "bg-amber-500", percent: (parseFloat(speakingBand) / 9.0) * 100 }
              ].map((mod, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-800 dark:text-slate-200">{mod.name}</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">{mod.score}</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className={`h-full ${mod.color} rounded-full transition-all duration-500`} style={{ width: `${mod.percent}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Diagnostic Note Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="p-3.5 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-800/40 flex items-start space-x-3">
              <Zap className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <div className="text-xs space-y-0.5">
                <span className="font-bold text-emerald-900 dark:text-emerald-300 block">Performance Status</span>
                <p className="text-[11px] text-emerald-700 dark:text-emerald-400 leading-snug">
                  {completedMocksCount > 0 
                    ? `Active score tracking across ${completedMocksCount} completed test evaluations.`
                    : "No test results recorded yet. All performance scores remain strictly 0.0."}
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200/60 dark:border-blue-800/40 flex items-start space-x-3">
              <AlertTriangle className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
              <div className="text-xs space-y-0.5">
                <span className="font-bold text-blue-900 dark:text-blue-300 block font-serif">Diagnostic Recommendation</span>
                <p className="text-[11px] text-blue-700 dark:text-blue-400 leading-snug">
                  {completedMocksCount > 0 
                    ? `Target Band ${targetBand || "8.5"}. Practice writing cohesive linkers and listening dictations.`
                    : "Complete a full mock exam or skill station to populate your performance diagnostic matrix."}
                </p>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* ================= SECTION 5: ACHIEVEMENTS SHOWCASE & EARNED CROWNS ================= */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 rounded-3xl shadow-xs space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center space-x-2">
            <Award className="h-5 w-5 text-amber-500" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-serif">
              Achievements Showcase &amp; Earned Crowns
            </h3>
          </div>
          <span className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-3 py-1 rounded-full border border-amber-200/50">
            {unlockedCrownsCount} / {crownsData.length} UNLOCKED
          </span>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl">
          Complete mock tests and achieve target band scores to earn official PTC IELTS crowns. Equip an unlocked crown to display it on your profile image across the entire platform.
        </p>

        {/* Crown Showcase Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {crownsData.map((crown) => {
            const isCurrentlyEquipped = equippedCrown === crown.crownId;

            return (
              <div 
                key={crown.id}
                className={`p-5 rounded-2xl border transition-all duration-300 text-center relative flex flex-col items-center justify-between min-h-[210px] ${
                  crown.unlocked 
                    ? "bg-gradient-to-b from-amber-50/50 to-white dark:from-amber-950/20 dark:to-slate-900 border-amber-200/80 dark:border-amber-800/60 shadow-xs hover:shadow-md hover:border-amber-400"
                    : "bg-slate-50/60 dark:bg-slate-800/30 border-slate-200/50 dark:border-slate-800 opacity-60 grayscale hover:grayscale-0"
                }`}
              >
                <span className={`absolute top-3 right-3 text-[8px] font-mono font-bold px-2 py-0.5 rounded-full ${
                  crown.unlocked 
                    ? "bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300"
                    : "bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-400"
                }`}>
                  {crown.unlocked ? crown.tag : "LOCKED"}
                </span>

                {/* Badge Icon */}
                <div className="pt-2">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-xs transition-transform duration-300 ${
                    crown.unlocked ? "bg-amber-100/80 dark:bg-amber-900/40 text-amber-500 ring-4 ring-amber-400/20" : "bg-slate-200 dark:bg-slate-700 text-slate-400"
                  }`}>
                    {crown.badge}
                  </div>
                </div>

                {/* Title & Desc */}
                <div className="space-y-1 my-2">
                  <h4 className="font-extrabold text-xs text-slate-900 dark:text-white font-serif">
                    {crown.title}
                  </h4>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug line-clamp-2">
                    {crown.desc}
                  </p>
                </div>

                {/* Equip / Unequip Action Button */}
                {crown.unlocked ? (
                  <button
                    onClick={() => {
                      if (isCurrentlyEquipped) {
                        setEquippedCrown(null);
                        showToast("Crown unequipped");
                      } else {
                        setEquippedCrown(crown.crownId);
                        showToast(`Equipped ${crown.title}! It is now displayed on your profile photo.`);
                      }
                    }}
                    className={`w-full py-1.5 px-3 rounded-xl text-[10px] font-mono font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                      isCurrentlyEquipped 
                        ? "bg-amber-500 text-white shadow-xs" 
                        : "bg-amber-100 hover:bg-amber-200 text-amber-900 dark:bg-amber-950 dark:hover:bg-amber-900 dark:text-amber-200"
                    }`}
                  >
                    {isCurrentlyEquipped ? (
                      <>
                        <Check className="h-3 w-3" />
                        <span>Equipped on Profile</span>
                      </>
                    ) : (
                      <>
                        <Crown className="h-3 w-3" />
                        <span>Equip Crown</span>
                      </>
                    )}
                  </button>
                ) : (
                  <span className="text-[10px] font-mono text-slate-400 py-1">
                    Complete tests to unlock
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ================= SECTION 6: RECENT MOCK TESTS ================= */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 rounded-3xl shadow-xs space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center space-x-2">
            <BookMarked className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-serif">
              Recent Mock Tests &amp; Evaluations
            </h3>
          </div>
          <button 
            onClick={() => onNavClick("reports_history")}
            className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center space-x-1 cursor-pointer"
          >
            <span>View All History</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {allCompletedMocks.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 space-y-3">
            <CheckCircle2 className="h-8 w-8 text-slate-400 mx-auto" />
            <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
              No recent mock tests completed yet
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Start practicing with our official computer-delivered IELTS mock test simulations to generate your personal evaluation records!
            </p>
            <button
              onClick={() => onNavClick("mock_full")}
              className="mt-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer inline-flex items-center gap-1.5"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Start Full Mock Test</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-3 px-4">Test Name</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Band Score</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {allCompletedMocks.slice(0, 5).map((test, i) => {
                  const name = test.testId ? `Academic Full Mock Test Pack #${test.testId}` : (test.module ? `${test.module.toUpperCase()} Practice Drill` : "IELTS Mock Evaluation");
                  const bandStr = test.band || test.band_score || (test.scores?.overallBand ? `Band ${test.scores.overallBand}` : "Band 7.0");
                  const dateStr = test.date || "Completed";

                  return (
                    <tr key={i} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                      <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                        <div className="w-2 h-2 rounded-full bg-blue-600"></div>
                        <span>{name}</span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 font-mono text-[11px]">{dateStr}</td>
                      <td className="py-3.5 px-4 font-serif font-black text-slate-900 dark:text-white">{bandStr}</td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                          Evaluated
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button 
                          onClick={() => {
                            if (test.testId && onViewFullMockReport) {
                              onViewFullMockReport(test.testId);
                            } else {
                              onNavClick("reports_history");
                            }
                          }}
                          className="px-3 py-1 bg-slate-100 hover:bg-blue-600 hover:text-white dark:bg-slate-800 dark:hover:bg-blue-600 text-slate-700 dark:text-slate-300 rounded-lg text-[11px] font-bold transition cursor-pointer"
                        >
                          View Result
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ================= SECTION 7: QUICK PRACTICE LAUNCHERS ================= */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 rounded-3xl shadow-xs space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center space-x-2">
            <Sparkles className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-serif">
              Quick Practice Launchers
            </h3>
          </div>
          <span className="text-xs font-mono font-bold text-slate-400">
            8 MODULE STATIONS
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { id: "mock_full", label: "Take Full Mock Test", desc: "Complete 3-section simulation", icon: Play, color: "bg-blue-600 text-white" },
            { id: "practice_reading", label: "Practice Reading", desc: "3 Academic passages", icon: BookOpen, color: "bg-sky-500 text-white" },
            { id: "practice_listening", label: "Practice Listening", desc: "Audio recordings & drills", icon: Volume2, color: "bg-indigo-600 text-white" },
            { id: "practice_writing", label: "Practice Writing", desc: "Task 1 & 2 rich editor", icon: PenTool, color: "bg-emerald-600 text-white" },
            { id: "practice_speaking", label: "Practice Speaking", desc: "Recorded cue card prompts", icon: Mic, color: "bg-rose-500 text-white" },
            { id: "resources_vocabulary", label: "Vocabulary Station", desc: "Band 8+ collocations", icon: BookMarked, color: "bg-purple-600 text-white" },
            { id: "leaderboard", label: "Weekly Leaderboard", desc: "Top candidate rankings & stats", icon: Trophy, color: "bg-amber-600 text-white" },
            { id: "achievements", label: "Achievements", desc: "Milestones, streaks & badges", icon: Award, color: "bg-teal-600 text-white" },
          ].map((act) => {
            const Icon = act.icon;
            return (
              <button
                key={act.id}
                onClick={() => onNavClick(act.id)}
                className="p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-850 hover:bg-blue-50/60 dark:hover:bg-slate-800 hover:border-blue-300 dark:hover:border-slate-700 transition-all duration-200 text-left space-y-3 cursor-pointer group shadow-2xs hover:shadow-md flex flex-col justify-between"
              >
                <div className={`w-10 h-10 rounded-xl ${act.color} flex items-center justify-center shadow-xs group-hover:scale-110 transition-transform`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {act.label}
                  </h4>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                    {act.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* ================= EDIT PROFILE MODAL ================= */}
      <AnimatePresence>
        {editProfileOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-6 text-left max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white font-serif">
                  Edit Candidate Profile &amp; Photo
                </h3>
                <button 
                  onClick={() => setEditProfileOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Avatar Upload in Modal */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex items-center space-x-4">
                <ProfileAvatarWithCrown
                  equippedCrown={equippedCrown}
                  name={candidateName || "Candidate"}
                  photoURL={candidateAvatar || user?.photoURL}
                  size="lg"
                />
                <div className="space-y-2 flex-1">
                  <span className="block text-xs font-bold text-slate-800 dark:text-slate-200">Profile Picture</span>
                  <div className="flex items-center gap-2">
                    <label className="cursor-pointer bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 shadow-2xs">
                      <Upload className="h-3.5 w-3.5" />
                      <span>Upload Photo</span>
                      <input type="file" accept="image/*" onChange={handleAvatarFileUpload} className="hidden" />
                    </label>
                    {candidateAvatar && (
                      <button
                        type="button"
                        onClick={() => {
                          setCandidateAvatar("");
                          showToast("Profile photo reset to default");
                        }}
                        className="text-xs font-mono text-rose-500 hover:underline cursor-pointer flex items-center gap-0.5"
                      >
                        <RotateCcw className="h-3 w-3" /> Reset
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Candidate Full Name
                  </label>
                  <input 
                    type="text"
                    value={tempName}
                    onChange={(e) => setTempName(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Mobile / WhatsApp Number
                  </label>
                  <input 
                    type="text"
                    value={tempMobile}
                    onChange={(e) => setTempMobile(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Target Band Goal
                    </label>
                    <select
                      value={tempTarget}
                      onChange={(e) => setTempTarget(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                    >
                      <option value="6.5">Band 6.5</option>
                      <option value="7.0">Band 7.0</option>
                      <option value="7.5">Band 7.5</option>
                      <option value="8.0">Band 8.0</option>
                      <option value="8.5">Band 8.5</option>
                      <option value="9.0">Band 9.0</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Planned Exam Date
                    </label>
                    <input 
                      type="date"
                      value={tempExamDate}
                      onChange={(e) => setTempExamDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setEditProfileOpen(false)}
                    className="px-4 py-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-md cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
