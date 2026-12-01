import React, { useState } from "react";
import { checkIsAdmin } from "../utils/admin";
import { ProfileAvatarWithCrown } from "./CrownBadge";
import { 
  Home,
  ChevronDown, 
  BookOpen, 
  Volume2, 
  PenTool, 
  Mic, 
  Layers, 
  Award, 
  Activity, 
  Users, 
  Coins, 
  User, 
  Sun, 
  Moon, 
  Menu, 
  X,
  Sparkles,
  Play,
  FileText,
  FileCheck,
  LogOut,
  Target,
  Maximize2,
  Minimize2,
  LayoutDashboard,
  GraduationCap,
  Trophy,
  BookMarked,
  CreditCard,
  AlertCircle,
  Compass,
  Crown,
  Lock
} from "lucide-react";
import SoftwareLogo from "./SoftwareLogo";
import { useSupabase } from "../context/SupabaseContext";

interface TopNavbarProps {
  activeNav: string;
  onNavClick: (id: string) => void;
  onSelectModule: (module: "reading" | "writing" | "listening" | "speaking" | "submission-desk" | "full-mock", testId: number) => void;
  onOpenAuthModal: () => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  isFullscreen?: boolean;
  toggleFullscreen?: () => void;
  isAdmin?: boolean;
  isPremium?: boolean;
  pendingPaymentsCount?: number;
}

export default function TopNavbar({
  activeNav,
  onNavClick,
  onSelectModule,
  onOpenAuthModal,
  darkMode,
  setDarkMode,
  isFullscreen,
  toggleFullscreen,
  isAdmin,
  isPremium,
  pendingPaymentsCount = 0
}: TopNavbarProps) {
  const { user, profile, candidateName, candidateAvatar, equippedCrown, signOut } = useSupabase();
  const isLoggedIn = Boolean(user && !user.isAnonymous);

  const calculatedIsAdmin = Boolean(user && !user.isAnonymous && (profile?.role === "admin" || user?.role === "admin"));
  const effectiveIsPremium = Boolean(isPremium || calculatedIsAdmin);

  const [modulesDropdownOpen, setModulesDropdownOpen] = useState(false);
  const [practiceDropdownOpen, setPracticeDropdownOpen] = useState(false);
  const [dashboardDropdownOpen, setDashboardDropdownOpen] = useState(false);
  const [moreDropdownOpen, setMoreDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeAllDropdowns = () => {
    setModulesDropdownOpen(false);
    setPracticeDropdownOpen(false);
    setDashboardDropdownOpen(false);
    setMoreDropdownOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200/60 dark:border-slate-800/80 transition-all duration-300 shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Left: Brand Logo & Title */}
        <div 
          onClick={() => { onNavClick("home"); closeAllDropdowns(); }}
          className="cursor-pointer shrink-0 flex items-center space-x-2.5 group"
        >
          <div className="h-9 w-9 rounded-xl overflow-hidden ring-1 ring-slate-200/80 dark:ring-slate-700/80 shadow-xs transition-transform duration-200 group-hover:scale-105 flex items-center justify-center bg-white dark:bg-slate-800">
            <SoftwareLogo size="md" />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-sm tracking-tight text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              PTC IELTS
            </span>
            <span className="text-[12px] sm:text-xs font-semibold text-slate-400 tracking-wider uppercase -mt-0.5">
              Academy
            </span>
          </div>
        </div>

        {/* Center: Desktop Floating Navigation Bar */}
        <nav className="hidden lg:flex items-center space-x-1 p-1 bg-slate-100/70 dark:bg-slate-800/60 rounded-full border border-slate-200/60 dark:border-slate-700/60 backdrop-blur-md shadow-xs">
          
          {/* Home Nav Pill */}
          <button
            onClick={() => { onNavClick("home"); closeAllDropdowns(); }}
            className={`px-4 py-1.5 rounded-full transition-all duration-200 cursor-pointer text-xs font-semibold ${
              activeNav === "home"
                ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs border border-slate-200/60 dark:border-slate-700/80 font-bold"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-700/50"
            }`}
          >
            Home
          </button>

          {/* Modules Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setModulesDropdownOpen(!modulesDropdownOpen);
                setPracticeDropdownOpen(false);
                setDashboardDropdownOpen(false);
                setMoreDropdownOpen(false);
              }}
              className={`px-3.5 py-1.5 rounded-full transition-all duration-200 cursor-pointer text-xs font-semibold flex items-center space-x-1 ${
                activeNav.startsWith("mock_") || modulesDropdownOpen
                  ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs border border-slate-200/60 dark:border-slate-700/80 font-bold"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-700/50"
              }`}
            >
              <span>Modules</span>
              <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${modulesDropdownOpen ? "rotate-180 text-blue-600 dark:text-blue-400" : "text-slate-400"}`} />
            </button>

            {modulesDropdownOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setModulesDropdownOpen(false)} />
                <div className="absolute top-10 left-0 w-64 bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl rounded-2xl shadow-2xl border border-slate-200/80 dark:border-slate-800 p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="text-[10px] font-mono font-bold text-slate-400 px-3 py-1.5 uppercase tracking-wider">
                    IELTS Test Modules
                  </div>

                  <button
                    onClick={() => { onNavClick("mock_full"); closeAllDropdowns(); }}
                    className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl hover:bg-blue-50/80 dark:hover:bg-blue-950/40 transition text-left cursor-pointer group"
                  >
                    <div className="h-8 w-8 rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-950/80 dark:text-blue-400 flex items-center justify-center shrink-0 shadow-2xs">
                      <Layers className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="font-bold text-xs text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400">Full Mock Test</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">Complete 3-section simulation</div>
                    </div>
                  </button>

                  <button
                    onClick={() => { onNavClick("mock_listening"); closeAllDropdowns(); }}
                    className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl hover:bg-indigo-50/80 dark:hover:bg-indigo-950/40 transition text-left cursor-pointer group"
                  >
                    <div className="h-8 w-8 rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-950/80 dark:text-indigo-400 flex items-center justify-center shrink-0 shadow-2xs">
                      <Volume2 className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="font-bold text-xs text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">Listening Test</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">Audio recordings &amp; transcriptions</div>
                    </div>
                  </button>

                  <button
                    onClick={() => { onNavClick("mock_reading"); closeAllDropdowns(); }}
                    className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl hover:bg-sky-50/80 dark:hover:bg-sky-950/40 transition text-left cursor-pointer group"
                  >
                    <div className="h-8 w-8 rounded-xl bg-sky-100 text-sky-600 dark:bg-sky-950/80 dark:text-sky-400 flex items-center justify-center shrink-0 shadow-2xs">
                      <BookOpen className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="font-bold text-xs text-slate-900 dark:text-slate-100 group-hover:text-sky-600 dark:group-hover:text-sky-400">Reading Test</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">3 Academic passages &amp; split view</div>
                    </div>
                  </button>

                  <button
                    onClick={() => { onNavClick("mock_writing"); closeAllDropdowns(); }}
                    className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl hover:bg-emerald-50/80 dark:hover:bg-emerald-950/40 transition text-left cursor-pointer group"
                  >
                    <div className="h-8 w-8 rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950/80 dark:text-emerald-400 flex items-center justify-center shrink-0 shadow-2xs">
                      <PenTool className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="font-bold text-xs text-slate-900 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400">Writing Test</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">Task 1 &amp; Task 2 rich editor</div>
                    </div>
                  </button>

                  <button
                    onClick={() => { onNavClick("mock_speaking"); closeAllDropdowns(); }}
                    className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl hover:bg-rose-50/80 dark:hover:bg-rose-950/40 transition text-left cursor-pointer group"
                  >
                    <div className="h-8 w-8 rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-950/80 dark:text-rose-400 flex items-center justify-center shrink-0 shadow-2xs">
                      <Mic className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="font-bold text-xs text-slate-900 dark:text-slate-100 group-hover:text-rose-600 dark:group-hover:text-rose-400">Speaking Test</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">Recorded audio prompts &amp; cue cards</div>
                    </div>
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Resources Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setPracticeDropdownOpen(!practiceDropdownOpen);
                setModulesDropdownOpen(false);
                setDashboardDropdownOpen(false);
                setMoreDropdownOpen(false);
              }}
              className={`px-3.5 py-1.5 rounded-full transition-all duration-200 cursor-pointer text-xs font-semibold flex items-center space-x-1 ${
                activeNav.startsWith("practice_") || activeNav.startsWith("resources_") || practiceDropdownOpen
                  ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs border border-slate-200/60 dark:border-slate-700/80 font-bold"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-700/50"
              }`}
            >
              <span>Resources</span>
              <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${practiceDropdownOpen ? "rotate-180 text-blue-600 dark:text-blue-400" : "text-slate-400"}`} />
            </button>

            {practiceDropdownOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setPracticeDropdownOpen(false)} />
                <div className="absolute top-10 left-0 w-72 bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl rounded-2xl shadow-2xl border border-slate-200/80 dark:border-slate-800 p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="text-[10px] font-mono font-bold text-slate-400 px-3 py-1.5 uppercase tracking-wider">
                    IELTS Academic Resources
                  </div>

                  {/* 1. Writing Practice */}
                  <button
                    onClick={() => { onNavClick("practice_writing"); closeAllDropdowns(); }}
                    className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl hover:bg-emerald-50/80 dark:hover:bg-emerald-950/30 transition text-left cursor-pointer group"
                  >
                    <div className="h-8 w-8 rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950/80 dark:text-emerald-400 flex items-center justify-center shrink-0 shadow-2xs">
                      <PenTool className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-xs text-slate-900 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 flex items-center gap-1.5">
                        <span>Writing Practice</span>
                        {!effectiveIsPremium && (
                          <span className="px-1.5 py-0.5 bg-amber-50 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 rounded-md text-[9px] font-mono font-bold flex items-center gap-0.5 border border-amber-200 dark:border-amber-800">
                            <Crown className="w-2.5 h-2.5" />
                            PRO
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">100+ Recent Writing Test Questions</div>
                    </div>
                  </button>

                  {/* 2. Speaking Practice */}
                  <button
                    onClick={() => { onNavClick("practice_speaking"); closeAllDropdowns(); }}
                    className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl hover:bg-rose-50/80 dark:hover:bg-rose-950/30 transition text-left cursor-pointer group"
                  >
                    <div className="h-8 w-8 rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-950/80 dark:text-rose-400 flex items-center justify-center shrink-0 shadow-2xs">
                      <Mic className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-xs text-slate-900 dark:text-slate-100 group-hover:text-rose-600 dark:group-hover:text-rose-400 flex items-center gap-1.5">
                        <span>Speaking Practice</span>
                        {!effectiveIsPremium && (
                          <span className="px-1.5 py-0.5 bg-amber-50 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 rounded-md text-[9px] font-mono font-bold flex items-center gap-0.5 border border-amber-200 dark:border-amber-800">
                            <Crown className="w-2.5 h-2.5" />
                            PRO
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">100+ Recent Speaking Test Questions</div>
                    </div>
                  </button>

                  {/* 3. Vocab Resources */}
                  <button
                    onClick={() => { onNavClick("practice_vocab"); closeAllDropdowns(); }}
                    className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl hover:bg-blue-50/80 dark:hover:bg-blue-950/30 transition text-left cursor-pointer group"
                  >
                    <div className="h-8 w-8 rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-950/80 dark:text-blue-400 flex items-center justify-center shrink-0 shadow-2xs">
                      <BookMarked className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-xs text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 flex items-center gap-1.5">
                        <span>Vocab Resources</span>
                        {!effectiveIsPremium && (
                          <span className="px-1.5 py-0.5 bg-amber-50 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 rounded-md text-[9px] font-mono font-bold flex items-center gap-0.5 border border-amber-200 dark:border-amber-800">
                            <Crown className="w-2.5 h-2.5" />
                            PRO
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">High-Band Academic Lexical Sets</div>
                    </div>
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Dashboard direct link */}
          <button
            onClick={() => { onNavClick("dashboard"); closeAllDropdowns(); }}
            className={`px-3.5 py-1.5 rounded-full transition-all duration-200 cursor-pointer text-xs font-semibold flex items-center space-x-1.5 ${
              activeNav === "dashboard"
                ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs border border-slate-200/60 dark:border-slate-700/80 font-bold"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-700/50"
            }`}
          >
            <LayoutDashboard className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
            <span>Dashboard</span>
          </button>

          {/* Pricing / Subscription */}
          <button
            onClick={() => { onNavClick("subscription"); closeAllDropdowns(); }}
            className={`px-3.5 py-1.5 rounded-full transition-all duration-200 cursor-pointer text-xs font-semibold ${
              activeNav === "subscription"
                ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs border border-slate-200/60 dark:border-slate-700/80 font-bold"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-700/50"
            }`}
          >
            Pricing
          </button>

          {/* Course direct link - Placed after Pricing and before More */}
          <button
            onClick={() => { onNavClick("course"); closeAllDropdowns(); }}
            className={`px-3.5 py-1.5 rounded-full transition-all duration-200 cursor-pointer text-xs font-semibold flex items-center space-x-1.5 ${
              activeNav === "course" || activeNav === "courses"
                ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs border border-slate-200/60 dark:border-slate-700/80 font-bold"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-700/50"
            }`}
          >
            <GraduationCap className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
            <span>Course</span>
          </button>

          {/* Platform Administration Link for Admins */}
          {calculatedIsAdmin && (
            <button
              onClick={() => { onNavClick("admin_payments"); closeAllDropdowns(); }}
              className={`px-3.5 py-1.5 rounded-full transition-all duration-200 cursor-pointer text-xs font-bold flex items-center space-x-1.5 ${
                activeNav === "admin_payments"
                  ? "bg-amber-500 text-slate-950 shadow-md font-black"
                  : "bg-amber-100 dark:bg-amber-950/90 text-amber-900 dark:text-amber-200 hover:bg-amber-200 dark:hover:bg-amber-900 border border-amber-300/80 dark:border-amber-700"
              }`}
              title="Verify candidate bKash payment requests"
            >
              <FileCheck className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>bKash Admin</span>
              {pendingPaymentsCount > 0 && (
                <span className="px-1.5 py-0.2 bg-red-600 text-white rounded-full text-[9px] font-mono font-bold animate-pulse">
                  {pendingPaymentsCount}
                </span>
              )}
            </button>
          )}

          {/* More Dropdown (Achievements, Leaderboard, Mistake Bank, Roadmap) */}
          <div className="relative">
            <button
              onClick={() => {
                setMoreDropdownOpen(!moreDropdownOpen);
                setModulesDropdownOpen(false);
                setPracticeDropdownOpen(false);
                setDashboardDropdownOpen(false);
              }}
              className={`px-3.5 py-1.5 rounded-full transition-all duration-200 cursor-pointer text-xs font-semibold flex items-center space-x-1 ${
                moreDropdownOpen || activeNav === "achievements" || activeNav === "leaderboard" || activeNav === "mistake_bank" || activeNav === "roadmap"
                  ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs border border-slate-200/60 dark:border-slate-700/80 font-bold"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-700/50"
              }`}
            >
              <span>More</span>
              <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${moreDropdownOpen ? "rotate-180 text-blue-600 dark:text-blue-400" : "text-slate-400"}`} />
            </button>

            {moreDropdownOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setMoreDropdownOpen(false)} />
                <div className="absolute top-10 right-0 w-64 bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl rounded-2xl shadow-2xl border border-slate-200/80 dark:border-slate-800 p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="text-[10px] font-mono font-bold text-slate-400 dark:text-slate-500 px-3 py-1.5 uppercase tracking-wider">
                    Student Resources &amp; Hub
                  </div>

                  {/* 1. Top Option: Achievements */}
                  <button
                    onClick={() => { onNavClick("achievements"); closeAllDropdowns(); }}
                    className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl hover:bg-amber-50/80 dark:hover:bg-amber-950/30 transition text-left cursor-pointer group"
                  >
                    <div className="h-8 w-8 rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-950/80 dark:text-amber-400 flex items-center justify-center shrink-0 shadow-2xs">
                      <Award className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="font-bold text-xs text-slate-900 dark:text-slate-100 group-hover:text-amber-600 dark:group-hover:text-amber-400">Achievements</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">Milestones, streaks &amp; badges</div>
                    </div>
                  </button>

                  {/* 2. Middle Option: Monthly Leaderboard */}
                  <button
                    onClick={() => { onNavClick("leaderboard"); closeAllDropdowns(); }}
                    className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl hover:bg-amber-50/80 dark:hover:bg-amber-950/30 transition text-left cursor-pointer group"
                  >
                    <div className="h-8 w-8 rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-950/80 dark:text-amber-400 flex items-center justify-center shrink-0 shadow-2xs">
                      <Trophy className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="font-bold text-xs text-slate-900 dark:text-slate-100 group-hover:text-amber-600 dark:group-hover:text-amber-400">Monthly Leaderboard</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">Monthly candidate rankings &amp; stats</div>
                    </div>
                  </button>

                  {/* 3. Section: Mistake Bank (Premium Feature - No separator line, No NEW badge) */}
                  <button
                    onClick={() => { onNavClick("mistake_bank"); closeAllDropdowns(); }}
                    className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl hover:bg-rose-50/80 dark:hover:bg-rose-950/30 transition text-left cursor-pointer group"
                  >
                    <div className="h-8 w-8 rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-950/80 dark:text-rose-400 flex items-center justify-center shrink-0 shadow-2xs">
                      <AlertCircle className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="font-bold text-xs text-slate-900 dark:text-slate-100 group-hover:text-rose-600 dark:group-hover:text-rose-400 flex items-center gap-1.5">
                        <span>Mistake Bank</span>
                        {!effectiveIsPremium && (
                          <span className="px-1.5 py-0.5 bg-amber-50 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 rounded-md text-[9px] font-mono font-bold flex items-center gap-0.5 border border-amber-200 dark:border-amber-800">
                            <Crown className="w-2.5 h-2.5" />
                            PRO
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">Review mistakes &amp; diagnostic analytics</div>
                    </div>
                  </button>

                  {/* 4. Section: Roadmap (Premium Feature - No AI badge) */}
                  <button
                    onClick={() => { onNavClick("roadmap"); closeAllDropdowns(); }}
                    className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl hover:bg-amber-50/80 dark:hover:bg-amber-950/30 transition text-left cursor-pointer group"
                  >
                    <div className="h-8 w-8 rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-950/80 dark:text-amber-400 flex items-center justify-center shrink-0 shadow-2xs">
                      <Compass className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="font-bold text-xs text-slate-900 dark:text-slate-100 group-hover:text-amber-600 dark:group-hover:text-amber-400 flex items-center gap-1.5">
                        <span>Roadmap</span>
                        {!effectiveIsPremium && (
                          <span className="px-1.5 py-0.5 bg-amber-50 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 rounded-md text-[9px] font-mono font-bold flex items-center gap-0.5 border border-amber-200 dark:border-amber-800">
                            <Crown className="w-2.5 h-2.5" />
                            PRO
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">Personalized weekly study timeline</div>
                    </div>
                  </button>
                </div>
              </>
            )}
          </div>
        </nav>

        {/* Right Action Controls: Dark mode, Fullscreen, Login & Get Started */}
        <div className="flex items-center space-x-2.5">
          
          {/* Dark Mode Toggle */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            aria-label="Toggle dark mode"
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition-all duration-200 cursor-pointer"
            title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Fullscreen Toggle */}
          {toggleFullscreen && (
            <button
              onClick={toggleFullscreen}
              className="w-9 h-9 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition-all duration-200 cursor-pointer"
              title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>
          )}

          {/* User Account / Auth Actions */}
          {isLoggedIn ? (
            <button
              onClick={() => onNavClick("reports_performance")}
              className="pl-1.5 pr-3.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-750 text-slate-800 dark:text-slate-200 text-xs font-bold transition flex items-center space-x-2 border border-slate-200/80 dark:border-slate-700 shadow-2xs cursor-pointer group"
              title="Candidate Profile & Performance Analytics"
            >
              <ProfileAvatarWithCrown
                equippedCrown={equippedCrown}
                name={candidateName || user?.displayName || "Candidate"}
                photoURL={candidateAvatar || user?.photoURL}
                size="sm"
              />
              <span className="truncate max-w-[110px] group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors font-bold font-sans">
                {candidateName || "Candidate"}
              </span>
            </button>
          ) : (
            <div className="flex items-center space-x-2">
              <button
                onClick={onOpenAuthModal}
                className="text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 px-3 py-1.5 transition-colors cursor-pointer"
              >
                Login
              </button>

              <button
                onClick={onOpenAuthModal}
                className="px-4 py-1.5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold transition-all duration-200 shadow-xs hover:shadow-md hover:scale-[1.02] active:scale-[0.98] cursor-pointer flex items-center space-x-1.5"
              >
                <span>Get Started</span>
              </button>
            </div>
          )}

          {/* Navigation Menu Toggle Button - Always Visible on Far Right Next to User Account Name */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700 transition cursor-pointer shrink-0 shadow-2xs"
            title="Main Options Menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Options Dropdown Section - Always Present & Works in Full Screen Mode */}
      {mobileMenuOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setMobileMenuOpen(false)} />
          <div className="absolute right-4 sm:right-6 lg:right-8 top-16 w-80 bg-white/98 dark:bg-slate-900/98 backdrop-blur-2xl border border-slate-200 dark:border-slate-800 shadow-2xl rounded-2xl p-3 z-50 animate-in fade-in zoom-in-95 duration-150 text-left">
            
            <div className="flex items-center justify-between px-2 py-1.5 border-b border-slate-200/80 dark:border-slate-800 mb-2">
              <span className="text-xs font-bold text-slate-900 dark:text-white tracking-wide flex items-center space-x-2 font-mono">
                <Menu className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <span>Navigation Menu</span>
              </span>
              <button 
                onClick={() => setMobileMenuOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-1 max-h-[75vh] overflow-y-auto pr-1">
              {/* Admin option if Admin */}
              {calculatedIsAdmin && (
                <button
                  onClick={() => { onNavClick("admin_payments"); setMobileMenuOpen(false); }}
                  className="w-full text-left px-3 py-2 text-xs font-bold text-slate-900 dark:text-white bg-amber-100/90 dark:bg-amber-900/50 hover:bg-amber-200/90 dark:hover:bg-amber-900/80 rounded-xl transition flex items-center justify-between cursor-pointer border border-amber-300/80 dark:border-amber-700/80"
                >
                  <div className="flex items-center space-x-2.5">
                    <div className="h-7 w-7 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
                      <FileCheck className="h-4 w-4" />
                    </div>
                    <span>Verify bKash Payments</span>
                  </div>
                  {pendingPaymentsCount > 0 && (
                    <span className="px-2 py-0.5 bg-red-600 text-white rounded-full text-[10px] font-mono font-bold animate-pulse">
                      {pendingPaymentsCount}
                    </span>
                  )}
                </button>
              )}

              {/* Home */}
              <button
                onClick={() => { onNavClick("home"); setMobileMenuOpen(false); }}
                className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-blue-600 dark:hover:text-blue-400 rounded-xl transition flex items-center space-x-2.5 cursor-pointer group"
              >
                <div className="h-7 w-7 rounded-lg bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Home className="h-4 w-4" />
                </div>
                <span>Home</span>
              </button>

              {/* Student Dashboard */}
              <button
                onClick={() => { onNavClick("dashboard"); setMobileMenuOpen(false); }}
                className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-blue-600 dark:hover:text-blue-400 rounded-xl transition flex items-center space-x-2.5 cursor-pointer group"
              >
                <div className="h-7 w-7 rounded-lg bg-indigo-100 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <LayoutDashboard className="h-4 w-4" />
                </div>
                <span>Student Dashboard</span>
              </button>

              {/* Full Academic Mock Test */}
              <button
                onClick={() => { onSelectModule("full-mock", 1); setMobileMenuOpen(false); }}
                className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-blue-600 dark:hover:text-blue-400 rounded-xl transition flex items-center space-x-2.5 cursor-pointer group"
              >
                <div className="h-7 w-7 rounded-lg bg-amber-100 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Layers className="h-4 w-4" />
                </div>
                <span>Full Academic Mock Test</span>
              </button>

              {/* Listening Test Module */}
              <button
                onClick={() => { onSelectModule("listening", 1); setMobileMenuOpen(false); }}
                className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-blue-600 dark:hover:text-blue-400 rounded-xl transition flex items-center space-x-2.5 cursor-pointer group"
              >
                <div className="h-7 w-7 rounded-lg bg-sky-100 dark:bg-sky-950/80 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Volume2 className="h-4 w-4" />
                </div>
                <span>Listening Test Module</span>
              </button>

              {/* Reading Test Module */}
              <button
                onClick={() => { onSelectModule("reading", 1); setMobileMenuOpen(false); }}
                className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-blue-600 dark:hover:text-blue-400 rounded-xl transition flex items-center space-x-2.5 cursor-pointer group"
              >
                <div className="h-7 w-7 rounded-lg bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <BookOpen className="h-4 w-4" />
                </div>
                <span>Reading Test Module</span>
              </button>

              {/* Writing Tasks 1 & 2 */}
              <button
                onClick={() => { onSelectModule("writing", 1); setMobileMenuOpen(false); }}
                className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-blue-600 dark:hover:text-blue-400 rounded-xl transition flex items-center space-x-2.5 cursor-pointer group"
              >
                <div className="h-7 w-7 rounded-lg bg-indigo-100 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <PenTool className="h-4 w-4" />
                </div>
                <span>Writing Tasks 1 &amp; 2</span>
              </button>

              {/* Speaking Simulation Room */}
              <button
                onClick={() => { onSelectModule("speaking", 1); setMobileMenuOpen(false); }}
                className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-blue-600 dark:hover:text-blue-400 rounded-xl transition flex items-center space-x-2.5 cursor-pointer group"
              >
                <div className="h-7 w-7 rounded-lg bg-purple-100 dark:bg-purple-950/80 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Mic className="h-4 w-4" />
                </div>
                <span>Speaking Simulation Room</span>
              </button>

              {/* Writing Practice */}
              <button
                onClick={() => { onNavClick("practice_writing"); setMobileMenuOpen(false); }}
                className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-blue-600 dark:hover:text-blue-400 rounded-xl transition flex items-center space-x-2.5 cursor-pointer group"
              >
                <div className="h-7 w-7 rounded-lg bg-teal-100 dark:bg-teal-950/80 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <PenTool className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span>Writing Practice</span>
                    {!effectiveIsPremium && (
                      <span className="px-1.5 py-0.5 bg-amber-50 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 rounded-md text-[9px] font-mono font-bold flex items-center gap-0.5 border border-amber-200 dark:border-amber-800">
                        <Crown className="w-2.5 h-2.5" />
                        PRO
                      </span>
                    )}
                  </div>
                  <span className="block text-[10px] text-slate-400 font-normal truncate">100+ Recent Writing Test Questions</span>
                </div>
              </button>

              {/* Speaking Practice */}
              <button
                onClick={() => { onNavClick("practice_speaking"); setMobileMenuOpen(false); }}
                className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-blue-600 dark:hover:text-blue-400 rounded-xl transition flex items-center space-x-2.5 cursor-pointer group"
              >
                <div className="h-7 w-7 rounded-lg bg-rose-100 dark:bg-rose-950/80 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Mic className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span>Speaking Practice</span>
                    {!effectiveIsPremium && (
                      <span className="px-1.5 py-0.5 bg-amber-50 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 rounded-md text-[9px] font-mono font-bold flex items-center gap-0.5 border border-amber-200 dark:border-amber-800">
                        <Crown className="w-2.5 h-2.5" />
                        PRO
                      </span>
                    )}
                  </div>
                  <span className="block text-[10px] text-slate-400 font-normal truncate">100+ Recent Speaking Test Questions</span>
                </div>
              </button>

              {/* Vocab Resources */}
              <button
                onClick={() => { onNavClick("practice_vocab"); setMobileMenuOpen(false); }}
                className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-blue-600 dark:hover:text-blue-400 rounded-xl transition flex items-center space-x-2.5 cursor-pointer group"
              >
                <div className="h-7 w-7 rounded-lg bg-cyan-100 dark:bg-cyan-950/80 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <BookMarked className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span>Vocab Resources</span>
                    {!effectiveIsPremium && (
                      <span className="px-1.5 py-0.5 bg-amber-50 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 rounded-md text-[9px] font-mono font-bold flex items-center gap-0.5 border border-amber-200 dark:border-amber-800">
                        <Crown className="w-2.5 h-2.5" />
                        PRO
                      </span>
                    )}
                  </div>
                  <span className="block text-[10px] text-slate-400 font-normal truncate">High-Band Academic Lexical Sets</span>
                </div>
              </button>

              {/* Academic Video Course */}
              <button
                onClick={() => { onNavClick("course"); setMobileMenuOpen(false); }}
                className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-blue-600 dark:hover:text-blue-400 rounded-xl transition flex items-center space-x-2.5 cursor-pointer group"
              >
                <div className="h-7 w-7 rounded-lg bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <GraduationCap className="h-4 w-4" />
                </div>
                <span>Course</span>
              </button>

              {/* Mistake Bank */}
              <button
                onClick={() => { onNavClick("mistake_bank"); setMobileMenuOpen(false); }}
                className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-rose-50 dark:hover:bg-slate-800 hover:text-rose-600 dark:hover:text-rose-400 rounded-xl transition flex items-center space-x-2.5 cursor-pointer group"
              >
                <div className="h-7 w-7 rounded-lg bg-rose-100 dark:bg-rose-950/80 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <AlertCircle className="h-4 w-4" />
                </div>
                <div className="flex items-center gap-1.5">
                  <span>Mistake Bank</span>
                  {!effectiveIsPremium && (
                    <span className="px-1.5 py-0.5 bg-amber-50 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 rounded-md text-[9px] font-mono font-bold flex items-center gap-0.5 border border-amber-200 dark:border-amber-800">
                      <Crown className="w-2.5 h-2.5" />
                      PRO
                    </span>
                  )}
                </div>
              </button>

              {/* AI Study Roadmap */}
              <button
                onClick={() => { onNavClick("roadmap"); setMobileMenuOpen(false); }}
                className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-blue-600 dark:hover:text-blue-400 rounded-xl transition flex items-center space-x-2.5 cursor-pointer group"
              >
                <div className="h-7 w-7 rounded-lg bg-amber-100 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Compass className="h-4 w-4" />
                </div>
                <div className="flex items-center gap-1.5">
                  <span>Study Roadmap</span>
                  {!effectiveIsPremium && (
                    <span className="px-1.5 py-0.5 bg-amber-50 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 rounded-md text-[9px] font-mono font-bold flex items-center gap-0.5 border border-amber-200 dark:border-amber-800">
                      <Crown className="w-2.5 h-2.5" />
                      PRO
                    </span>
                  )}
                </div>
              </button>

              {/* Monthly Leaderboard */}
              <button
                onClick={() => { onNavClick("leaderboard"); setMobileMenuOpen(false); }}
                className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-blue-600 dark:hover:text-blue-400 rounded-xl transition flex items-center space-x-2.5 cursor-pointer group"
              >
                <div className="h-7 w-7 rounded-lg bg-amber-100 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Trophy className="h-4 w-4" />
                </div>
                <span>Monthly Leaderboard</span>
              </button>

              {/* Milestones & Badges */}
              <button
                onClick={() => { onNavClick("achievements"); setMobileMenuOpen(false); }}
                className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-blue-600 dark:hover:text-blue-400 rounded-xl transition flex items-center space-x-2.5 cursor-pointer group"
              >
                <div className="h-7 w-7 rounded-lg bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Award className="h-4 w-4" />
                </div>
                <span>Milestones &amp; Badges</span>
              </button>

              {/* Performance Analytics */}
              <button
                onClick={() => { onNavClick("reports_performance"); setMobileMenuOpen(false); }}
                className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-blue-600 dark:hover:text-blue-400 rounded-xl transition flex items-center space-x-2.5 cursor-pointer group"
              >
                <div className="h-7 w-7 rounded-lg bg-indigo-100 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Activity className="h-4 w-4" />
                </div>
                <span>Performance Analytics</span>
              </button>

              {/* Subscription / Pricing */}
              <button
                onClick={() => { onNavClick("subscription"); setMobileMenuOpen(false); }}
                className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-blue-600 dark:hover:text-blue-400 rounded-xl transition flex items-center space-x-2.5 cursor-pointer group"
              >
                <div className="h-7 w-7 rounded-lg bg-violet-100 dark:bg-violet-950/80 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <CreditCard className="h-4 w-4" />
                </div>
                <span>Subscription Plans</span>
              </button>

              {/* Account: Sign In or Logout */}
              <div className="pt-1.5 border-t border-slate-200/80 dark:border-slate-800 mt-1">
                {isLoggedIn ? (
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      signOut();
                      onNavClick("dashboard");
                    }}
                    className="w-full text-left px-3 py-2 text-xs font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-xl transition flex items-center space-x-2.5 cursor-pointer"
                  >
                    <div className="h-7 w-7 rounded-lg bg-red-100 dark:bg-red-950/80 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
                      <LogOut className="h-4 w-4" />
                    </div>
                    <span>Logout ({candidateName || "User"})</span>
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenAuthModal();
                    }}
                    className="w-full text-left px-3 py-2 text-xs font-bold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-xl transition flex items-center space-x-2.5 cursor-pointer"
                  >
                    <div className="h-7 w-7 rounded-lg bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                      <User className="h-4 w-4" />
                    </div>
                    <span>Sign In / Candidate Account</span>
                  </button>
                )}
              </div>

            </div>
          </div>
        </>
      )}
    </header>
  );
}
