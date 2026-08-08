import React, { useState } from "react";
import { motion } from "motion/react";
import { Sparkles, Trophy, Award, Crown, Check, Star } from "lucide-react";

export type CrownId = "band_6_silver" | "band_7_gold" | "band_8_platinum" | "band_9_royal" | "weekly_champion" | "admin_joker";

export interface CrownData {
  id: CrownId;
  name: string;
  bandRequirement: string;
  description: string;
  category: "band" | "leaderboard" | "admin";
  tierLevel: number; // 1 to 6
  primaryColor: string; // Tailind gradient or hex
  borderColor: string;
  badgeTag: string;
  glowColor: string;
}

export const CROWNS_LIST: CrownData[] = [
  {
    id: "admin_joker",
    name: "Joker Imperial Sovereign Crown (Admin Exclusive)",
    bandRequirement: "ADMIN SOVEREIGN",
    description: "The ultimate realistic Joker Crown crafted exclusively for PTC IELTS System Administrators. Features multi-curved harlequin arches, emerald green & purple velvet, gold bells, and diamond gem trims.",
    category: "admin",
    tierLevel: 6,
    primaryColor: "from-purple-600 via-emerald-500 to-amber-400",
    borderColor: "border-purple-500 dark:border-emerald-400",
    badgeTag: "ADMIN JOKER",
    glowColor: "rgba(147, 51, 234, 0.85)",
  },
  {
    id: "band_6_silver",
    name: "Band 6.0 - 6.5 Silver Scholar Crown",
    bandRequirement: "Band 6.0+",
    description: "Awarded to candidates achieving a solid Competent Academic user benchmark in IELTS simulations.",
    category: "band",
    tierLevel: 1,
    primaryColor: "from-slate-200 via-slate-400 to-slate-100",
    borderColor: "border-slate-300 dark:border-slate-600",
    badgeTag: "SILVER TIER",
    glowColor: "rgba(203, 213, 225, 0.4)",
  },
  {
    id: "band_7_gold",
    name: "Band 7.0 - 7.5 Gold Master Crown",
    bandRequirement: "Band 7.0+",
    description: "Earned by candidates demonstrating Good Operational Command across all academic modules.",
    category: "band",
    tierLevel: 2,
    primaryColor: "from-amber-300 via-yellow-400 to-amber-500",
    borderColor: "border-amber-400 dark:border-amber-500",
    badgeTag: "GOLD TIER",
    glowColor: "rgba(251, 191, 36, 0.5)",
  },
  {
    id: "band_8_platinum",
    name: "Band 8.0 - 8.5 Platinum Expert Crown",
    bandRequirement: "Band 8.0+",
    description: "Bestowed upon Very Good Academic users who navigate complex arguments with fluency and precision.",
    category: "band",
    tierLevel: 3,
    primaryColor: "from-cyan-100 via-slate-300 to-sky-200",
    borderColor: "border-cyan-300 dark:border-sky-400",
    badgeTag: "PLATINUM TIER",
    glowColor: "rgba(186, 230, 253, 0.6)",
  },
  {
    id: "band_9_royal",
    name: "Band 9.0 Royal Diamond Legend Crown",
    bandRequirement: "Band 9.0",
    description: "The supreme accolade for Expert IELTS candidates possessing complete operational fluency and accuracy.",
    category: "band",
    tierLevel: 4,
    primaryColor: "from-sky-300 via-indigo-400 to-purple-600",
    borderColor: "border-indigo-400 dark:border-purple-500",
    badgeTag: "DIAMOND LEGEND",
    glowColor: "rgba(168, 85, 247, 0.65)",
  },
  {
    id: "weekly_champion",
    name: "Weekly #1 Leaderboard Champion Crown",
    bandRequirement: "#1 Weekly Rank",
    description: "The most gorgeous, imperial crown in PTC IELTS! Exclusively held by the top student of the week.",
    category: "leaderboard",
    tierLevel: 5,
    primaryColor: "from-amber-300 via-rose-400 to-indigo-600",
    borderColor: "border-amber-300 dark:border-amber-400",
    badgeTag: "IMPERIAL CHAMPION",
    glowColor: "rgba(245, 158, 11, 0.8)",
  },
];

interface CrownIconProps {
  id: CrownId;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
  animateSparkles?: boolean;
}

export function CrownIcon({ id, size = "md", className = "", animateSparkles = true }: CrownIconProps) {
  const sizeMap = {
    xs: "w-4 h-4",
    sm: "w-6 h-6",
    md: "w-10 h-10",
    lg: "w-16 h-16",
    xl: "w-24 h-24",
  };

  const currentSize = sizeMap[size];

  if (id === "admin_joker") {
    return (
      <div className={`relative flex items-center justify-center shrink-0 ${currentSize} ${className}`}>
        {/* Animated Purple & Emerald Joker Glowing Backdrop */}
        <motion.div
          animate={{ scale: [1, 1.12, 1], opacity: [0.5, 0.85, 0.5] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 bg-gradient-to-tr from-purple-600 via-emerald-500 to-amber-400 rounded-full blur-md"
        ></motion.div>

        <svg viewBox="0 0 100 100" className="w-full h-full relative z-10 filter drop-shadow-[0_10px_15px_rgba(126,34,206,0.6)]">
          <defs>
            <linearGradient id="jokerPurple" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#c084fc" />
              <stop offset="50%" stopColor="#9333ea" />
              <stop offset="100%" stopColor="#581c87" />
            </linearGradient>
            <linearGradient id="jokerGreen" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6ee7b7" />
              <stop offset="50%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>
            <linearGradient id="jokerGold" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
            <linearGradient id="jokerCrimson" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f43f5e" />
              <stop offset="100%" stopColor="#881337" />
            </linearGradient>
          </defs>

          {/* JESTER HARLEQUIN CURVING HORNS / ARCHES */}
          {/* Left Curving Horn (Emerald Green) */}
          <path
            d="M 28 66 C 18 50 2 35 10 18 C 18 10 28 26 36 48 Z"
            fill="url(#jokerGreen)"
            stroke="#fef08a"
            strokeWidth="1.5"
          />
          {/* Center Tall Peak (Deep Purple & Gold Diamond Pattern) */}
          <path
            d="M 36 66 L 22 36 L 50 6 L 78 36 L 64 66 Z"
            fill="url(#jokerPurple)"
            stroke="#fef08a"
            strokeWidth="2"
          />
          {/* Right Curving Horn (Crimson & Emerald) */}
          <path
            d="M 72 66 C 82 50 98 35 90 18 C 82 10 72 26 64 48 Z"
            fill="url(#jokerCrimson)"
            stroke="#fef08a"
            strokeWidth="1.5"
          />

          {/* Harlequin Diamond Patches on Center Horn */}
          <polygon points="50,16 58,28 50,40 42,28" fill="url(#jokerGold)" stroke="#ffffff" strokeWidth="1" />
          <polygon points="50,42 56,52 50,62 44,52" fill="url(#jokerGreen)" stroke="#ffffff" strokeWidth="1" />

          {/* Golden Base Rim with Inlaid Playing Card Diamond Suit Jewels */}
          <rect x="12" y="66" width="76" height="18" rx="6" fill="url(#jokerGold)" stroke="#ffffff" strokeWidth="2" />
          
          {/* Inlaid Gems */}
          <polygon points="24,71 28,75 24,79 20,75" fill="#9333ea" />
          <polygon points="38,70 43,75 38,80 33,75" fill="#10b981" />
          <polygon points="50,69 56,75 50,81 44,75" fill="#f43f5e" />
          <polygon points="62,70 67,75 62,80 57,75" fill="#10b981" />
          <polygon points="76,71 80,75 76,79 72,75" fill="#9333ea" />

          {/* Golden Bells dangling at the ends of Jester Horns */}
          {/* Left Bell */}
          <circle cx="10" cy="18" r="6.5" fill="url(#jokerGold)" stroke="#ffffff" strokeWidth="1.5" />
          <circle cx="10" cy="18" r="2" fill="#581c87" />
          {/* Center Crown Orb / Bell */}
          <circle cx="50" cy="6" r="8" fill="url(#jokerGold)" stroke="#ffffff" strokeWidth="2" />
          <circle cx="50" cy="6" r="2.5" fill="#be123c" />
          {/* Right Bell */}
          <circle cx="90" cy="18" r="6.5" fill="url(#jokerGold)" stroke="#ffffff" strokeWidth="1.5" />
          <circle cx="90" cy="18" r="2" fill="#047857" />
        </svg>

        {/* Animated Floating Sparkles */}
        {animateSparkles && (
          <>
            <motion.div
              animate={{ scale: [0.8, 1.3, 0.8], opacity: [0.6, 1, 0.6], rotate: [0, 180, 360] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute -top-3 text-emerald-300 drop-shadow-md z-20"
            >
              <Sparkles className="w-5 h-5 fill-emerald-200" />
            </motion.div>
            <motion.div
              animate={{ y: [-3, 3, -3], opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2.5, repeat: Infinity }}
              className="absolute -bottom-1 -left-2 text-purple-300 z-20"
            >
              <Star className="w-4 h-4 fill-purple-300" />
            </motion.div>
          </>
        )}
      </div>
    );
  }

  if (id === "band_6_silver") {
    return (
      <div className={`relative flex items-center justify-center shrink-0 ${currentSize} ${className}`}>
        <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md">
          <defs>
            <linearGradient id="silverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f1f5f9" />
              <stop offset="50%" stopColor="#94a3b8" />
              <stop offset="100%" stopColor="#cbd5e1" />
            </linearGradient>
            <linearGradient id="silverBase" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#64748b" />
              <stop offset="50%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
          </defs>
          {/* Crown Base */}
          <rect x="20" y="72" width="60" height="12" rx="3" fill="url(#silverBase)" />
          {/* Jewels */}
          <circle cx="30" cy="78" r="2.5" fill="#38bdf8" />
          <circle cx="50" cy="78" r="3" fill="#e0f2fe" />
          <circle cx="70" cy="78" r="2.5" fill="#38bdf8" />
          {/* Crown Peaks */}
          <path
            d="M 20 72 L 15 35 L 35 55 L 50 25 L 65 55 L 85 35 L 80 72 Z"
            fill="url(#silverGrad)"
            stroke="#cbd5e1"
            strokeWidth="2"
          />
          {/* Top Orbs */}
          <circle cx="15" cy="33" r="4.5" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1" />
          <circle cx="50" cy="22" r="5.5" fill="#38bdf8" stroke="#ffffff" strokeWidth="1" />
          <circle cx="85" cy="33" r="4.5" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1" />
        </svg>
      </div>
    );
  }

  if (id === "band_7_gold") {
    return (
      <div className={`relative flex items-center justify-center shrink-0 ${currentSize} ${className}`}>
        <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
          <defs>
            <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="40%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
            <linearGradient id="goldBase" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#b45309" />
              <stop offset="50%" stopColor="#fef08a" />
              <stop offset="100%" stopColor="#92400e" />
            </linearGradient>
          </defs>
          {/* Base */}
          <rect x="18" y="72" width="64" height="14" rx="4" fill="url(#goldBase)" stroke="#fbbf24" strokeWidth="1" />
          {/* Rubies */}
          <circle cx="32" cy="79" r="3" fill="#ef4444" />
          <circle cx="50" cy="79" r="3.5" fill="#3b82f6" />
          <circle cx="68" cy="79" r="3" fill="#ef4444" />
          {/* Crown Spikes */}
          <path
            d="M 18 72 L 12 30 L 34 52 L 50 18 L 66 52 L 88 30 L 82 72 Z"
            fill="url(#goldGrad)"
            stroke="#fef08a"
            strokeWidth="1.5"
          />
          {/* Top Jewels */}
          <circle cx="12" cy="28" r="5" fill="#ef4444" stroke="#ffffff" strokeWidth="1" />
          <circle cx="50" cy="15" r="6.5" fill="#fef08a" stroke="#b45309" strokeWidth="1.5" />
          <circle cx="88" cy="28" r="5" fill="#ef4444" stroke="#ffffff" strokeWidth="1" />
        </svg>
        {animateSparkles && (
          <motion.div
            animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute -top-1 -right-1 text-amber-300"
          >
            <Sparkles className="w-3 h-3" />
          </motion.div>
        )}
      </div>
    );
  }

  if (id === "band_8_platinum") {
    return (
      <div className={`relative flex items-center justify-center shrink-0 ${currentSize} ${className}`}>
        <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-xl">
          <defs>
            <linearGradient id="platGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e0f2fe" />
              <stop offset="50%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
            <linearGradient id="platBase" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0369a1" />
              <stop offset="50%" stopColor="#f0f9ff" />
              <stop offset="100%" stopColor="#075985" />
            </linearGradient>
          </defs>
          <rect x="16" y="70" width="68" height="15" rx="5" fill="url(#platBase)" stroke="#7dd3fc" strokeWidth="1.5" />
          {/* Emeralds & Diamonds */}
          <polygon points="30,73 34,78 30,83 26,78" fill="#a7f3d0" />
          <polygon points="50,72 55,78 50,84 45,78" fill="#ffffff" />
          <polygon points="70,73 74,78 70,83 66,78" fill="#a7f3d0" />
          {/* Crown Peaks */}
          <path
            d="M 16 70 L 8 26 L 32 48 L 50 12 L 68 48 L 92 26 L 84 70 Z"
            fill="url(#platGrad)"
            stroke="#bae6fd"
            strokeWidth="2"
          />
          <circle cx="8" cy="24" r="5.5" fill="#ffffff" stroke="#0284c7" strokeWidth="1.5" />
          <circle cx="50" cy="10" r="7" fill="#38bdf8" stroke="#ffffff" strokeWidth="2" />
          <circle cx="92" cy="24" r="5.5" fill="#ffffff" stroke="#0284c7" strokeWidth="1.5" />
        </svg>
        {animateSparkles && (
          <motion.div
            animate={{ opacity: [0.4, 1, 0.4], rotate: [0, 180, 360] }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            className="absolute -top-1 -left-1 text-sky-200"
          >
            <Sparkles className="w-3.5 h-3.5" />
          </motion.div>
        )}
      </div>
    );
  }

  if (id === "band_9_royal") {
    return (
      <div className={`relative flex items-center justify-center shrink-0 ${currentSize} ${className}`}>
        <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-2xl filter">
          <defs>
            <linearGradient id="royalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e0e7ff" />
              <stop offset="35%" stopColor="#818cf8" />
              <stop offset="70%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#4338ca" />
            </linearGradient>
            <linearGradient id="royalBase" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#312e81" />
              <stop offset="50%" stopColor="#a5b4fc" />
              <stop offset="100%" stopColor="#1e1b4b" />
            </linearGradient>
          </defs>
          {/* Purple Velvet Inner Cushion */}
          <path d="M 22 70 Q 50 38 78 70 Z" fill="#4c1d95" opacity="0.8" />
          {/* Base */}
          <rect x="14" y="68" width="72" height="16" rx="5" fill="url(#royalBase)" stroke="#818cf8" strokeWidth="2" />
          {/* Diamonds */}
          <polygon points="30,71 35,76 30,81 25,76" fill="#f0fdf4" />
          <polygon points="50,70 56,76 50,82 44,76" fill="#38bdf8" />
          <polygon points="70,71 75,76 70,81 65,76" fill="#f0fdf4" />
          {/* Arches & Spikes */}
          <path
            d="M 14 68 L 5 22 L 30 46 L 50 8 L 70 46 L 95 22 L 86 68 Z"
            fill="url(#royalGrad)"
            stroke="#c7d2fe"
            strokeWidth="2"
          />
          {/* Big Diamond Stars on Top */}
          <circle cx="5" cy="20" r="6" fill="#f0fdf4" stroke="#4338ca" strokeWidth="1.5" />
          <circle cx="50" cy="6" r="8" fill="#a5b4fc" stroke="#ffffff" strokeWidth="2" />
          <circle cx="95" cy="20" r="6" fill="#f0fdf4" stroke="#4338ca" strokeWidth="1.5" />
        </svg>
        {animateSparkles && (
          <motion.div
            animate={{ scale: [1, 1.3, 1], rotate: [0, 90, 180] }}
            transition={{ duration: 2.5, repeat: Infinity }}
            className="absolute -top-2 text-indigo-300 drop-shadow-md"
          >
            <Star className="w-4 h-4 fill-indigo-200" />
          </motion.div>
        )}
      </div>
    );
  }

  // WEEKLY #1 CHAMPION CROWN - "The Most Gorgeous Badge"
  return (
    <div className={`relative flex items-center justify-center shrink-0 ${currentSize} ${className}`}>
      {/* Animated Glowing Aura Backdrop */}
      <motion.div
        animate={{ scale: [1, 1.15, 1], opacity: [0.6, 0.9, 0.6] }}
        transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
        className="absolute inset-0 bg-gradient-to-tr from-amber-400 via-rose-500 to-indigo-600 rounded-full blur-md"
      ></motion.div>

      <svg viewBox="0 0 100 100" className="w-full h-full relative z-10 filter drop-shadow-[0_10px_15px_rgba(245,158,11,0.5)]">
        <defs>
          <linearGradient id="champGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff7ed" />
            <stop offset="30%" stopColor="#fbbf24" />
            <stop offset="60%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
          <linearGradient id="champVelvet" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#be123c" />
            <stop offset="100%" stopColor="#4c0519" />
          </linearGradient>
          <linearGradient id="champBase" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#78350f" />
            <stop offset="50%" stopColor="#fef08a" />
            <stop offset="100%" stopColor="#78350f" />
          </linearGradient>
        </defs>

        {/* Imperial Red Velvet Cushion Dome */}
        <path d="M 18 68 Q 50 25 82 68 Z" fill="url(#champVelvet)" stroke="#fbbf24" strokeWidth="1" />

        {/* Imperial Gold Base with Gem Inlays */}
        <rect x="12" y="66" width="76" height="18" rx="6" fill="url(#champBase)" stroke="#fef08a" strokeWidth="2" />
        {/* Big Sparkling Sapphire & Ruby Gems */}
        <circle cx="22" cy="75" r="4" fill="#2563eb" stroke="#ffffff" strokeWidth="1" />
        <circle cx="36" cy="75" r="3.5" fill="#f43f5e" stroke="#ffffff" strokeWidth="1" />
        <circle cx="50" cy="75" r="5" fill="#38bdf8" stroke="#fef08a" strokeWidth="1.5" />
        <circle cx="64" cy="75" r="3.5" fill="#f43f5e" stroke="#ffffff" strokeWidth="1" />
        <circle cx="78" cy="75" r="4" fill="#2563eb" stroke="#ffffff" strokeWidth="1" />

        {/* Gorgeous Arched Spikes */}
        <path
          d="M 12 66 L 2 18 L 28 44 L 50 4 L 72 44 L 98 18 L 88 66 Z"
          fill="url(#champGrad)"
          stroke="#fef08a"
          strokeWidth="2"
        />

        {/* Cross Crest & Top Orbs */}
        <circle cx="2" cy="16" r="6" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.5" />
        {/* Center Cross / Star Crest */}
        <g transform="translate(50, 4)">
          <circle cx="0" cy="0" r="8" fill="#fef08a" stroke="#b45309" strokeWidth="2" />
          <path d="M -3 0 L 3 0 M 0 -3 L 0 3" stroke="#be123c" strokeWidth="2.5" strokeLinecap="round" />
        </g>
        <circle cx="98" cy="16" r="6" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.5" />
      </svg>

      {/* Radiant Floating Starbursts */}
      {animateSparkles && (
        <>
          <motion.div
            animate={{ scale: [0.8, 1.4, 0.8], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.8, repeat: Infinity }}
            className="absolute -top-3 text-amber-300 drop-shadow-md z-20"
          >
            <Sparkles className="w-5 h-5 fill-amber-200" />
          </motion.div>
          <motion.div
            animate={{ y: [-2, 2, -2], opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute -bottom-1 -right-2 text-rose-400 z-20"
          >
            <Star className="w-3.5 h-3.5 fill-rose-300" />
          </motion.div>
        </>
      )}
    </div>
  );
}

interface ProfileAvatarWithCrownProps {
  equippedCrown: CrownId | null;
  name: string;
  photoURL?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function ProfileAvatarWithCrown({
  equippedCrown,
  name,
  photoURL,
  size = "md",
  className = "",
}: ProfileAvatarWithCrownProps) {
  const avatarSizes = {
    sm: "h-8 w-8 text-xs",
    md: "h-12 w-12 text-base",
    lg: "h-20 w-20 text-2xl",
  };

  const crownPos = {
    sm: "-top-2.5 -right-1.5 w-4.5 h-4.5",
    md: "-top-4 -right-2 w-7 h-7",
    lg: "-top-6 -right-3 w-11 h-11",
  };

  const crownObj = CROWNS_LIST.find((c) => c.id === equippedCrown);

  const [imgError, setImgError] = useState(false);
  const isValidPhotoUrl = Boolean(
    photoURL && 
    typeof photoURL === "string" && 
    photoURL.length > 5 &&
    (photoURL.startsWith("http://") || photoURL.startsWith("https://") || photoURL.startsWith("data:") || photoURL.startsWith("/"))
  );

  return (
    <div className={`relative inline-block shrink-0 ${className}`}>
      {/* Crown Badge Sitting on Top Right of Avatar */}
      {equippedCrown && crownObj && (
        <motion.div
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 12 }}
          transition={{ type: "spring", stiffness: 400, damping: 18 }}
          className={`absolute z-20 ${crownPos[size]} filter drop-shadow-lg cursor-pointer`}
          title={`Equipped Crown: ${crownObj.name}`}
        >
          <CrownIcon id={equippedCrown} size="sm" animateSparkles={size !== "sm"} />
        </motion.div>
      )}

      {/* Avatar Circle */}
      <div
        className={`${avatarSizes[size]} rounded-full overflow-hidden flex items-center justify-center font-bold font-serif ${
          equippedCrown
            ? "ring-2 ring-amber-400 dark:ring-amber-500 shadow-md"
            : "border border-stone-200 dark:border-stone-700"
        } bg-gradient-to-br from-blue-600 to-indigo-800 text-white relative z-10`}
      >
        {isValidPhotoUrl && !imgError ? (
          <img 
            src={photoURL!} 
            alt={name} 
            className="w-full h-full object-cover" 
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
          />
        ) : (
          <span>{(name || "C")[0].toUpperCase()}</span>
        )}
      </div>
    </div>
  );
}
