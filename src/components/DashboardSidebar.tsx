import React from "react";
import { 
  Home, 
  LayoutDashboard,
  Layers, 
  Volume2, 
  BookOpen, 
  PenTool, 
  Mic, 
  GraduationCap, 
  FileText, 
  ClipboardList, 
  Activity, 
  Award, 
  FileCheck, 
  Lightbulb, 
  CreditCard, 
  Settings, 
  HelpCircle, 
  LogOut,
  LogIn,
  Sparkles,
  Menu,
  X,
  MessageSquare,
  Trophy,
  BookMarked,
  Lock,
  AlertCircle,
  Compass
} from "lucide-react";
import { motion } from "motion/react";
import SoftwareLogo from "./SoftwareLogo";
import { ProfileAvatarWithCrown } from "./CrownBadge";
import { useSupabase } from "../context/SupabaseContext";

interface DashboardSidebarProps {
  activeNav: string;
  onNavClick: (id: string) => void;
  candidateName: string;
  averageBand: string;
  isPremium: boolean;
  onSignOut: () => void;
  onProfileClick: () => void;
  isAdmin?: boolean;
}

export default function DashboardSidebar({
  activeNav,
  onNavClick,
  candidateName,
  averageBand,
  isPremium,
  onSignOut,
  onProfileClick,
  isAdmin,
}: DashboardSidebarProps) {
  const { equippedCrown, user, candidateAvatar } = useSupabase();
  
  const menuGroups = [
    {
      title: "Core Hub",
      items: [
        { id: "home", label: "Home", icon: Home },
        { id: "dashboard", label: "Student Dashboard", icon: LayoutDashboard },
        { id: "course", label: "Academic Course", icon: GraduationCap },
        { id: "mistake_bank", label: "Mistake Bank", icon: AlertCircle }
      ]
    },
    ...(isAdmin ? [
      {
        title: "Platform Administration",
        items: [
          { id: "admin_payments", label: "Verify bKash Payments", icon: FileCheck }
        ]
      }
    ] : []),
    {
      title: "Mock Test Center",
      items: [
        { id: "mock_full", label: "Full Mock Test (10)", icon: Layers },
        { id: "mock_listening", label: "Listening Mock (10)", icon: Volume2 },
        { id: "mock_reading", label: "Reading Mock (10)", icon: BookOpen },
        { id: "mock_writing", label: "Writing Mock (10)", icon: PenTool },
        { id: "mock_speaking", label: "Speaking Mock (10)", icon: Mic }
      ]
    },
    {
      title: "Resources",
      items: [
        { id: "practice_writing", label: "Writing Practice", icon: PenTool },
        { id: "practice_speaking", label: "Speaking Practice", icon: Mic },
        { id: "practice_vocab", label: "Vocab Resources", icon: BookMarked }
      ]
    },
    {
      title: "Analytics & History",
      items: [
        { id: "reports_history", label: "Test History", icon: ClipboardList },
        { id: "reports_performance", label: "Performance Report", icon: Activity }
      ]
    },
    {
      title: "Leaderboard & Rankings",
      items: [
        { id: "roadmap", label: "AI Study Roadmap", icon: Compass },
        { id: "leaderboard", label: "Monthly Leaderboard", icon: Trophy }
      ]
    },
    {
      title: "Settings & Support",
      items: [
        { id: "achievements", label: "Achievement", icon: Award },
        { id: "subscription", label: "Subscription Plan", icon: CreditCard },
        { id: "settings", label: "System & Settings", icon: Settings },
        { id: "help", label: "Help and FAQ", icon: HelpCircle }
      ]
    }
  ];

  return (
    <div className="flex flex-col h-full bg-white dark:bg-stone-900 border-r border-stone-200/60 dark:border-stone-800/80 p-4 select-none overflow-hidden">
      
      {/* ================= PTC IELTS LOGO BLOCK ================= */}
      <motion.div 
        whileHover={{ scale: 1.02 }}
        onClick={() => onNavClick("home")}
        className="flex items-center space-x-3 px-3 py-2 border-b border-stone-100 dark:border-stone-850 pb-4 shrink-0 cursor-pointer"
      >
        <motion.div 
          whileHover={{ rotate: 8, scale: 1.05 }}
          className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-600 via-sky-500 to-indigo-650 p-[1.5px] shadow-sm flex items-center justify-center overflow-hidden shrink-0"
        >
          <SoftwareLogo className="h-full w-full object-cover rounded-[10px]" />
        </motion.div>
        <div className="min-w-0">
          <span className="text-[10px] font-mono uppercase tracking-widest text-blue-800 dark:text-sky-400 font-extrabold flex items-center gap-1 leading-none">
            <span>PTC IELTS</span>
            <span className="h-1.5 w-1.5 rounded-full bg-sky-400 animate-pulse shrink-0"></span>
          </span>
          <span className="font-serif text-[15px] font-black text-blue-950 dark:text-stone-50 leading-none tracking-tight block mt-1">
            Academic Hub
          </span>
        </div>
      </motion.div>

      {/* ================= STUDENT PROFILE CARD ================= */}
      <motion.div 
        whileHover={{ scale: 1.02, x: 2 }}
        whileTap={{ scale: 0.98 }}
        onClick={onProfileClick}
        className="mx-1 my-3 p-3 rounded-2xl bg-stone-50/80 dark:bg-stone-950/40 border border-stone-200/50 dark:border-stone-800/65 flex items-center space-x-3 cursor-pointer group hover:border-blue-300 dark:hover:border-stone-700 hover:bg-blue-50/10 dark:hover:bg-stone-900/30 transition-all duration-200 shrink-0"
      >
        <ProfileAvatarWithCrown
          equippedCrown={equippedCrown}
          name={candidateName || "IELTS Candidate"}
          photoURL={candidateAvatar || user?.photoURL}
          size="sm"
        />
        <div className="min-w-0 flex-1 text-left">
          <h4 className="text-xs font-bold text-stone-900 dark:text-stone-100 truncate group-hover:text-blue-600 dark:group-hover:text-sky-400 transition-colors">
            {candidateName || "IELTS Candidate"}
          </h4>
          <div className="flex items-center space-x-1.5 mt-0.5">
            <span className="text-[9px] font-mono font-bold text-stone-500 dark:text-stone-400 leading-none">Band {averageBand}</span>
            <span className="h-1 w-1 rounded-full bg-stone-300 dark:bg-stone-600 shrink-0"></span>
            <span className={`text-[8px] font-mono font-extrabold uppercase tracking-wide leading-none ${isPremium ? "text-amber-600 dark:text-amber-450" : "text-blue-600 dark:text-sky-400"}`}>
              {isPremium ? "PREMIUM" : "FREE"}
            </span>
          </div>
        </div>
      </motion.div>

      {/* ================= NAVIGATION GROUPS (SCROLLABLE AREA) ================= */}
      <nav className="flex-1 overflow-y-auto space-y-4 text-left my-1 pr-1 custom-scrollbar scrollbar-thin scrollbar-thumb-stone-200 dark:scrollbar-thumb-stone-800">
        {menuGroups.map((group) => (
          <div key={group.title} className="space-y-1.5">
            <span className="px-3 text-[9px] font-mono font-bold tracking-wider text-stone-400 dark:text-stone-550 uppercase block">
              {group.title}
            </span>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isSelected = activeNav === item.id;
                return (
                  <motion.button
                    key={item.id}
                    whileHover={{ x: 3 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onNavClick(item.id)}
                    className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? "bg-gradient-to-r from-blue-600 via-blue-600 to-sky-600 text-white shadow-md shadow-blue-500/20 font-bold border border-blue-400/30"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-blue-50/60 dark:hover:bg-slate-800/60 font-medium"
                    }`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 transition-transform duration-200 ${isSelected ? "text-white" : "text-slate-400 dark:text-slate-500 group-hover:text-blue-600"}`} />
                    <span className="truncate">{item.label}</span>
                    {item.id === "subscription" && !isPremium && (
                      <span className="ml-auto flex items-center gap-0.5 text-[8px] font-mono font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 px-1.5 py-0.5 rounded-md border border-amber-500/20 animate-pulse">
                        <Sparkles className="h-2 w-2" />
                        PRO
                      </span>
                    )}
                    {item.id.startsWith("practice_") && !isPremium && (
                      <span className="ml-auto flex items-center gap-0.5 text-[8px] font-mono font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 px-1.5 py-0.5 rounded-md border border-amber-500/20">
                        <Lock className="h-2 w-2" />
                        LOCKED
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* ================= LOGOUT / LOGIN BUTTON (PINNED AT BOTTOM) ================= */}
      <div className="border-t border-stone-100 dark:border-stone-850 pt-3 mt-auto shrink-0 text-left">
        {user && !user.isAnonymous ? (
          <motion.button
            whileHover={{ x: 3, scale: 1.01 }}
            whileTap={{ scale: 0.97 }}
            onClick={onSignOut}
            className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 hover:bg-red-100 dark:hover:bg-red-900/40 border border-red-200/60 dark:border-red-800/60 transition cursor-pointer"
          >
            <LogOut className="h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
            <span>Logout Profile</span>
          </motion.button>
        ) : (
          <motion.button
            whileHover={{ x: 3, scale: 1.01 }}
            whileTap={{ scale: 0.97 }}
            onClick={onProfileClick}
            className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 border border-emerald-200/80 dark:border-emerald-800/80 transition cursor-pointer shadow-2xs"
          >
            <LogIn className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>Login or Sign Up</span>
          </motion.button>
        )}
      </div>
    </div>
  );
}
