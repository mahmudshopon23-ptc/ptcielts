import React, { useState } from "react";
import { checkIsAdmin } from "../utils/admin";
import { 
  Award, 
  Settings, 
  HelpCircle, 
  ChevronDown, 
  CheckCircle2, 
  User, 
  Sun, 
  Moon, 
  Trash2, 
  Info, 
  Compass,
  Lock,
  Sparkles,
  Trophy,
  Crown,
  Check,
  Star,
  Zap,
  TrendingUp,
  ShieldCheck
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { faqList } from "../data/dashboardData";
import { useSupabase } from "../context/SupabaseContext";
import { CrownIcon, ProfileAvatarWithCrown, CROWNS_LIST, CrownId } from "./CrownBadge";

interface HelpCenterProps {
  activeNav: string; // "achievements" | "settings" | "help"
  candidateName: string;
  setCandidateName: (val: string) => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  isPremium: boolean;
  averageBand?: string;
  historicalScoresCount?: number;
}

export default function HelpCenter({
  activeNav,
  candidateName,
  setCandidateName,
  darkMode,
  setDarkMode,
  isPremium,
  averageBand = "0.0",
  historicalScoresCount = 0
}: HelpCenterProps) {
  
  const { equippedCrown, setEquippedCrown, user, profile, targetBand } = useSupabase();
  const [equipToast, setEquipToast] = useState<string | null>(null);

  const isAdmin = user?.role === "admin" || profile?.role === "admin";

  // Settings Form States
  const [tempName, setTempName] = useState(candidateName);
  const [saveSuccess, setSaveSuccess] = useState(false);
  
  // FAQ accordion state
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(null);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setCandidateName(tempName);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  const handleEquipCrown = (id: CrownId) => {
    if (id === "admin_joker" && !isAdmin) {
      setEquipToast("🔒 The Joker Crown is exclusively reserved for verified Admin accounts (mahmudshoponbd@gmail.com / admin).");
      setTimeout(() => setEquipToast(null), 4000);
      return;
    }

    if (!isAdmin) {
      const evaluatedScore = parseFloat(averageBand || "0.0");
      let minRequired = 6.0;
      if (id === "band_6_silver") minRequired = 6.0;
      else if (id === "band_7_gold") minRequired = 7.0;
      else if (id === "band_8_platinum") minRequired = 8.0;
      else if (id === "band_9_royal") minRequired = 9.0;
      else if (id === "weekly_champion") minRequired = 8.0;

      if (historicalScoresCount === 0 || evaluatedScore < minRequired) {
        setEquipToast(`🔒 Crown Locked: You need an evaluated score of Band ${minRequired.toFixed(1)}+ on your performance report to claim this crown. Complete a mock test first!`);
        setTimeout(() => setEquipToast(null), 4000);
        return;
      }
    }

    if (equippedCrown === id) {
      setEquippedCrown(null);
      setEquipToast("Crown unequipped from your profile.");
    } else {
      setEquippedCrown(id);
      const crownObj = CROWNS_LIST.find(c => c.id === id);
      setEquipToast(`Equipped "${crownObj?.name || 'Crown'}" on your profile!`);
    }
    setTimeout(() => setEquipToast(null), 3000);
  };

  const handleResetLocalStorage = () => {
    if (confirm("This will clear your local mock test choice history. Proceed?")) {
      localStorage.removeItem("ielts_guest_unlocked_id");
      localStorage.removeItem("ielts_guest_free_mock_used");
      alert("Local choice storage cleared.");
    }
  };

  return (
    <div className="space-y-6 text-left animate-fade-in">
      
      {/* ================= HEADER CONTROL ================= */}
      <div className="pb-4 border-b border-stone-200/50 dark:border-stone-850">
        <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold tracking-widest bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-sky-400 uppercase">
          {activeNav === "achievements" && "PERSONAL MILESTONES"}
          {activeNav === "settings" && "SYSTEM SETUP"}
          {activeNav === "help" && "FAQ & ACADEMIC SUPPORT"}
        </span>
        <h2 className="font-serif text-2xl font-black text-stone-900 dark:text-stone-50 mt-1 flex items-center gap-2">
          {activeNav === "achievements" && <Award className="h-6 w-6 text-blue-600 shrink-0" />}
          {activeNav === "settings" && <Settings className="h-6 w-6 text-emerald-600 shrink-0" />}
          {activeNav === "help" && <HelpCircle className="h-6 w-6 text-amber-600 shrink-0" />}
          <span>
            {activeNav === "achievements" && "STUDENT ACADEMIC MILESTONES"}
            {activeNav === "settings" && "WORKSPACE SYSTEM SETTINGS"}
            {activeNav === "help" && "HELP DESK & COMMON QUESTIONS"}
          </span>
        </h2>
      </div>

      {/* ================= VIEW 1: ACHIEVEMENTS & CROWNS ================= */}
      {activeNav === "achievements" && (
        <div className="space-y-8">
          
          {/* Equip Toast Banner */}
          <AnimatePresence>
            {equipToast && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="p-4 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-amber-900 dark:text-amber-200 text-xs font-bold font-mono flex items-center justify-between shadow-md"
              >
                <div className="flex items-center space-x-3">
                  <Crown className="w-5 h-5 text-amber-500 animate-bounce" />
                  <span>{equipToast}</span>
                </div>
                <button onClick={() => setEquipToast(null)} className="text-amber-600 dark:text-amber-400 hover:opacity-80">
                  ✕
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ================= LIVE PROFILE EQUIPPED CROWN CARD ================= */}
          <div className="bg-gradient-to-br from-blue-950 via-[#002147] to-stone-900 border-2 border-amber-400/40 dark:border-amber-500/30 p-6 md:p-8 rounded-3xl text-white shadow-xl relative overflow-hidden">
            {/* Ambient Background Glow */}
            <div className="absolute -top-12 -right-12 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
            
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
              <div className="flex items-center space-x-5 text-left w-full md:w-auto">
                <ProfileAvatarWithCrown
                  equippedCrown={equippedCrown}
                  name={candidateName || "IELTS Candidate"}
                  photoURL={user?.photoURL}
                  size="lg"
                />
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase tracking-widest bg-amber-400/20 text-amber-300 border border-amber-400/30 flex items-center gap-1">
                      <Crown className="w-3 h-3 text-amber-400" />
                      <span>{equippedCrown ? CROWNS_LIST.find(c => c.id === equippedCrown)?.badgeTag : "NO CROWN EQUIPPED"}</span>
                    </span>
                    <span className="text-[10px] font-mono text-stone-300">Band {targetBand || "7.5"} Target</span>
                  </div>
                  <h3 className="font-serif text-xl font-black text-white mt-1">
                    {candidateName || "IELTS Candidate"}
                  </h3>
                  <p className="text-xs text-stone-300 font-serif mt-1 max-w-md leading-relaxed">
                    {equippedCrown 
                      ? `Equipped: "${CROWNS_LIST.find(c => c.id === equippedCrown)?.name}". Displayed proudly across your workspace and leaderboard profile.`
                      : "Choose a Crown badge below to equip it on your candidate avatar profile card."}
                  </p>
                </div>
              </div>

              {equippedCrown && (
                <button
                  onClick={() => handleEquipCrown(equippedCrown)}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-red-500/20 border border-white/20 text-stone-200 text-xs font-bold transition flex items-center space-x-2 cursor-pointer font-mono shrink-0"
                >
                  <span>UNEQUIP CROWN</span>
                </button>
              )}
            </div>
          </div>

          {/* ================= SECTION A: THE 4 IELTS BAND CROWNS ================= */}
          <div className="space-y-4 text-left">
            <div className="flex items-center justify-between border-b border-stone-200/60 dark:border-stone-850 pb-3">
              <div>
                <h3 className="font-serif text-lg font-black text-stone-900 dark:text-stone-50 flex items-center gap-2">
                  <Crown className="h-5 w-5 text-amber-500" />
                  <span>IELTS Band Milestone Crowns</span>
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 font-serif mt-0.5">
                  Four tier crowns sortable by band score position. Claim and equip them to showcase your academic mastery.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {CROWNS_LIST.filter(c => c.category === "band").map((crown) => {
                const isEquipped = equippedCrown === crown.id;

                return (
                  <motion.div
                    key={crown.id}
                    whileHover={{ y: -4, scale: 1.02 }}
                    className={`bg-white dark:bg-stone-900 border rounded-2xl p-5 flex flex-col justify-between text-left relative transition duration-300 ${
                      isEquipped
                        ? "border-amber-400 dark:border-amber-500 ring-2 ring-amber-400/20 dark:ring-amber-500/20 shadow-md"
                        : "border-stone-200 dark:border-stone-850 hover:border-blue-400/50 shadow-3xs"
                    }`}
                  >
                    <div className="space-y-3">
                      {/* Top Badge Tag & Crown Icon */}
                      <div className="flex justify-between items-start">
                        <span className="px-2 py-0.5 rounded text-[8px] font-mono font-bold uppercase tracking-wider bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-700">
                          {crown.badgeTag}
                        </span>
                        <span className="text-[10px] font-mono font-bold text-amber-600 dark:text-amber-400">
                          {crown.bandRequirement}
                        </span>
                      </div>

                      {/* Crown Visual Render */}
                      <div className="py-3 flex justify-center items-center">
                        <CrownIcon id={crown.id} size="lg" />
                      </div>

                      <div>
                        <h4 className="font-serif text-sm font-black text-stone-900 dark:text-stone-100">
                          {crown.name}
                        </h4>
                        <p className="text-[11px] text-stone-500 dark:text-stone-400 font-serif leading-relaxed mt-1">
                          {crown.description}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-stone-100 dark:border-stone-850">
                      <button
                        onClick={() => handleEquipCrown(crown.id)}
                        className={`w-full py-2 px-3 rounded-xl text-xs font-bold font-mono transition flex items-center justify-center space-x-1.5 cursor-pointer uppercase ${
                          isEquipped
                            ? "bg-amber-500 text-stone-950 font-extrabold shadow-3xs"
                            : "bg-stone-100 dark:bg-stone-800 hover:bg-amber-400 hover:text-stone-950 text-stone-800 dark:text-stone-200"
                        }`}
                      >
                        {isEquipped ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>EQUIPPED</span>
                          </>
                        ) : (
                          <>
                            <Crown className="w-3.5 h-3.5" />
                            <span>EQUIP CROWN</span>
                          </>
                        )}
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* ================= SECTION B: THE MOST GORGEOUS BADGE - WEEKLY CHAMPION ================= */}
          {(() => {
            const champCrown = CROWNS_LIST.find(c => c.id === "weekly_champion")!;
            const isEquipped = equippedCrown === "weekly_champion";

            return (
              <div className="bg-gradient-to-r from-amber-500/10 via-rose-500/10 to-indigo-500/10 border-2 border-amber-400 dark:border-amber-500/60 p-6 md:p-8 rounded-3xl text-left shadow-lg relative overflow-hidden">
                <div className="flex flex-col lg:flex-row items-center justify-between gap-6 relative z-10">
                  <div className="flex items-center space-x-6">
                    <div className="p-3 bg-white dark:bg-stone-900 rounded-2xl border border-amber-300 dark:border-amber-500/40 shadow-md">
                      <CrownIcon id="weekly_champion" size="xl" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase tracking-widest bg-amber-500 text-stone-950 flex items-center gap-1 shadow-2xs">
                          <Sparkles className="w-3 h-3 fill-amber-950" />
                          <span>THE MOST GORGEOUS BADGE</span>
                        </span>
                        <span className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400">
                          Weekly #1 Leaderboard
                        </span>
                      </div>
                      <h3 className="font-serif text-2xl font-black text-stone-900 dark:text-stone-50">
                        {champCrown.name}
                      </h3>
                      <p className="text-xs text-stone-600 dark:text-stone-300 font-serif max-w-xl leading-relaxed">
                        {champCrown.description} Featuring multi-tiered imperial gold arches, ruby gems, glowing aura, and animated starlight particles.
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleEquipCrown("weekly_champion")}
                    className={`px-6 py-3.5 rounded-2xl text-xs font-black font-mono tracking-wider transition flex items-center space-x-2 cursor-pointer uppercase shrink-0 shadow-md ${
                      isEquipped
                        ? "bg-amber-400 text-stone-950 border-2 border-amber-300"
                        : "bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-400 hover:from-amber-400 hover:to-amber-300 text-stone-950"
                    }`}
                  >
                    <Trophy className="w-4 h-4 fill-stone-950" />
                    <span>{isEquipped ? "EQUIPPED ON PROFILE ✓" : "CLAIM CHAMPION CROWN & EQUIP"}</span>
                  </button>
                </div>
              </div>
            );
          })()}

          {/* ================= SECTION B2: ADMIN EXCLUSIVE JOKER CROWN ================= */}
          {(() => {
            const jokerCrown = CROWNS_LIST.find(c => c.id === "admin_joker")!;
            const isEquipped = equippedCrown === "admin_joker";

            return (
              <div className="bg-gradient-to-r from-purple-950 via-stone-900 to-emerald-950 border-2 border-purple-500/60 p-6 md:p-8 rounded-3xl text-left shadow-xl relative overflow-hidden text-white">
                <div className="absolute -top-12 -right-12 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>
                <div className="flex flex-col lg:flex-row items-center justify-between gap-6 relative z-10">
                  <div className="flex items-center space-x-6">
                    <div className="p-3 bg-stone-950 rounded-2xl border border-purple-500/40 shadow-xl shrink-0">
                      <CrownIcon id="admin_joker" size="xl" />
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex items-center space-x-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase tracking-widest bg-purple-600 text-white flex items-center gap-1 shadow-2xs">
                          <Crown className="w-3 h-3 text-emerald-300" />
                          <span>ADMIN EXCLUSIVE CROWN</span>
                        </span>
                        <span className={`text-xs font-mono font-bold ${isAdmin ? "text-emerald-400" : "text-amber-400"}`}>
                          {isAdmin ? "UNLOCKED FOR ADMIN" : "LOCKED 🔒 (ADMIN ONLY)"}
                        </span>
                      </div>
                      <h3 className="font-serif text-2xl font-black text-white">
                        {jokerCrown.name}
                      </h3>
                      <p className="text-xs text-stone-300 font-serif max-w-xl leading-relaxed">
                        {jokerCrown.description} Realistic imperial Joker colors with deep purple velvet, emerald arches, golden bells, and card suit diamond gems.
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleEquipCrown("admin_joker")}
                    className={`px-6 py-3.5 rounded-2xl text-xs font-black font-mono tracking-wider transition flex items-center space-x-2 cursor-pointer uppercase shrink-0 shadow-lg ${
                      isEquipped
                        ? "bg-purple-500 text-white border-2 border-purple-300 ring-2 ring-purple-400/40"
                        : isAdmin
                        ? "bg-gradient-to-r from-purple-600 via-emerald-500 to-amber-400 hover:from-purple-500 hover:to-emerald-400 text-stone-950 font-black"
                        : "bg-stone-800/80 text-stone-400 border border-stone-700 hover:border-purple-500/50"
                    }`}
                  >
                    <Crown className="w-4 h-4" />
                    <span>
                      {isEquipped
                        ? "EQUIPPED ON PROFILE ✓"
                        : isAdmin
                        ? "EQUIP ADMIN JOKER CROWN"
                        : "ADMIN EXCLUSIVE CROWN 🔒"}
                    </span>
                  </button>
                </div>
              </div>
            );
          })()}

          {/* ================= SECTION C: WEEKLY ACADEMIC LEADERBOARD ================= */}
          <div className="bg-white dark:bg-stone-900 border border-stone-200/50 dark:border-stone-850 p-6 rounded-3xl shadow-3xs text-left space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100 dark:border-stone-850">
              <div>
                <h3 className="font-serif text-lg font-black text-stone-900 dark:text-stone-50 flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-amber-500" />
                  <span>Weekly Academic Leaderboard</span>
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 font-serif mt-0.5">
                  Top performing students of the week across listening, reading, writing, and speaking mock tests.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-[9.5px] font-mono font-bold bg-blue-100/80 dark:bg-blue-950 text-blue-700 dark:text-sky-400 uppercase">
                WEEK 29 RANKINGS
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-stone-200 dark:border-stone-800 text-[10px] font-mono uppercase text-stone-400">
                    <th className="py-3 px-3">Rank</th>
                    <th className="py-3 px-3">Candidate Scholar</th>
                    <th className="py-3 px-3">Equipped Crown</th>
                    <th className="py-3 px-3">Tests Done</th>
                    <th className="py-3 px-3 text-right">Target / Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-stone-850 text-xs">
                  {/* #1 Leaderboard Champion */}
                  <tr className="bg-amber-500/5 dark:bg-amber-500/10 font-bold">
                    <td className="py-3.5 px-3">
                      <span className="w-6 h-6 rounded-full bg-amber-400 text-stone-950 font-black text-[11px] flex items-center justify-center font-mono shadow-2xs">
                        #1
                      </span>
                    </td>
                    <td className="py-3.5 px-3 font-serif text-stone-900 dark:text-stone-50">
                      <div className="flex items-center space-x-3">
                        <ProfileAvatarWithCrown
                          equippedCrown="weekly_champion"
                          name="Mahmud Hossain Shopon"
                          size="sm"
                        />
                        <div>
                          <div className="font-extrabold">Mahmud Hossain Shopon</div>
                          <div className="text-[9px] font-mono text-amber-600 dark:text-amber-400">Weekly Top Scholar</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 font-mono text-[11px] text-amber-600 dark:text-amber-400 font-extrabold flex items-center gap-1 mt-2">
                      <Crown className="w-3.5 h-3.5" />
                      <span>Imperial Champion Crown</span>
                    </td>
                    <td className="py-3.5 px-3 font-mono text-[11px] text-stone-600 dark:text-stone-300">
                      18 Mocks
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-sm font-extrabold text-amber-600 dark:text-amber-400">
                      Band 9.0
                    </td>
                  </tr>

                  {/* #2 */}
                  <tr>
                    <td className="py-3.5 px-3">
                      <span className="w-6 h-6 rounded-full bg-slate-200 dark:bg-stone-800 text-stone-800 dark:text-stone-200 font-bold text-[11px] flex items-center justify-center font-mono">
                        #2
                      </span>
                    </td>
                    <td className="py-3.5 px-3 font-serif text-stone-900 dark:text-stone-100">
                      <div className="flex items-center space-x-3">
                        <ProfileAvatarWithCrown
                          equippedCrown="band_8_platinum"
                          name="Sarah Jenkins"
                          size="sm"
                        />
                        <span>Sarah Jenkins</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 font-mono text-[10px] text-sky-600 dark:text-sky-400 font-bold">
                      Platinum Crown
                    </td>
                    <td className="py-3.5 px-3 font-mono text-[11px] text-stone-500">
                      15 Mocks
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-xs font-bold text-stone-800 dark:text-stone-200">
                      Band 8.5
                    </td>
                  </tr>

                  {/* #3 */}
                  <tr>
                    <td className="py-3.5 px-3">
                      <span className="w-6 h-6 rounded-full bg-amber-700/20 text-amber-700 dark:text-amber-400 font-bold text-[11px] flex items-center justify-center font-mono">
                        #3
                      </span>
                    </td>
                    <td className="py-3.5 px-3 font-serif text-stone-900 dark:text-stone-100">
                      <div className="flex items-center space-x-3">
                        <ProfileAvatarWithCrown
                          equippedCrown="band_8_platinum"
                          name="Tariqul Islam"
                          size="sm"
                        />
                        <span>Tariqul Islam</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 font-mono text-[10px] text-sky-600 dark:text-sky-400 font-bold">
                      Platinum Crown
                    </td>
                    <td className="py-3.5 px-3 font-mono text-[11px] text-stone-500">
                      14 Mocks
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-xs font-bold text-stone-800 dark:text-stone-200">
                      Band 8.0
                    </td>
                  </tr>

                  {/* #4 */}
                  <tr>
                    <td className="py-3.5 px-3">
                      <span className="w-6 h-6 rounded-full bg-stone-100 dark:bg-stone-850 text-stone-500 font-bold text-[11px] flex items-center justify-center font-mono">
                        #4
                      </span>
                    </td>
                    <td className="py-3.5 px-3 font-serif text-stone-900 dark:text-stone-100">
                      <div className="flex items-center space-x-3">
                        <ProfileAvatarWithCrown
                          equippedCrown="band_7_gold"
                          name="Ayesha Siddiqua"
                          size="sm"
                        />
                        <span>Ayesha Siddiqua</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 font-mono text-[10px] text-amber-600 dark:text-amber-400 font-bold">
                      Gold Crown
                    </td>
                    <td className="py-3.5 px-3 font-mono text-[11px] text-stone-500">
                      12 Mocks
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-xs font-bold text-stone-800 dark:text-stone-200">
                      Band 7.5
                    </td>
                  </tr>

                  {/* #5 - CURRENT USER */}
                  <tr className="bg-blue-50/50 dark:bg-blue-950/20">
                    <td className="py-3.5 px-3">
                      <span className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold text-[11px] flex items-center justify-center font-mono">
                        #5
                      </span>
                    </td>
                    <td className="py-3.5 px-3 font-serif font-bold text-blue-950 dark:text-sky-300">
                      <div className="flex items-center space-x-3">
                        <ProfileAvatarWithCrown
                          equippedCrown={equippedCrown}
                          name={candidateName || "IELTS Candidate"}
                          photoURL={user?.photoURL}
                          size="sm"
                        />
                        <div>
                          <div>{candidateName || "IELTS Candidate"} (You)</div>
                          <div className="text-[9px] font-mono text-blue-600 dark:text-sky-400">Current User Workspace</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 font-mono text-[10px] text-blue-600 dark:text-sky-400 font-bold">
                      {equippedCrown ? CROWNS_LIST.find(c => c.id === equippedCrown)?.badgeTag : "No Crown"}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-[11px] text-stone-500">
                      10 Mocks
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-xs font-bold text-blue-700 dark:text-sky-400">
                      Band {targetBand || "7.5"}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* ================= VIEW 2: SETTINGS ================= */}
      {activeNav === "settings" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-stone-900 border border-stone-200/50 dark:border-stone-850 p-6 rounded-3xl shadow-3xs text-left">
              <h3 className="font-serif text-lg font-black text-stone-900 dark:text-stone-50 pb-4 border-b border-stone-100 dark:border-stone-850 mb-5">
                Profile Customization
              </h3>

              <form onSubmit={handleSaveSettings} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-stone-800 dark:text-stone-200 flex items-center gap-1">
                    <User className="h-4 w-4 text-stone-400" />
                    <span>Candidate Registered Name</span>
                  </label>
                  <input 
                    type="text" 
                    value={tempName} 
                    onChange={(e) => setTempName(e.target.value)}
                    placeholder="Enter your registered IELTS candidate name"
                    className="w-full p-2.5 bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-850 rounded-xl text-xs font-bold focus:outline-hidden focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-950 transition text-stone-900 dark:text-stone-100"
                  />
                </div>

                {saveSuccess && (
                  <div className="flex items-center space-x-2 text-emerald-600 dark:text-emerald-400 text-xs font-bold font-mono">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Candidate Name Updated Successfully!</span>
                  </div>
                )}

                <button 
                  type="submit" 
                  className="px-5 py-2.5 rounded-xl bg-stone-950 hover:bg-blue-600 text-white text-xs font-bold transition shadow-3xs cursor-pointer font-mono uppercase"
                >
                  SAVE PROFILE CHANGES
                </button>
              </form>
            </div>

            <div className="bg-white dark:bg-stone-900 border border-stone-200/50 dark:border-stone-850 p-6 rounded-3xl shadow-3xs text-left space-y-4">
              <h3 className="font-serif text-sm font-black text-stone-900 dark:text-stone-50">Local Choices Cache</h3>
              <p className="text-[11px] text-stone-500 dark:text-stone-400 font-serif leading-relaxed">
                If you are practicing as a guest user, we save your temporary selection choices to your browser's local storage. You can clear this cache to reset practice attempts choice flags:
              </p>
              <button 
                onClick={handleResetLocalStorage}
                className="px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-bold hover:bg-red-500 hover:text-white transition cursor-pointer font-mono"
              >
                CLEAR PRACTICE CHOICE CACHE
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-stone-900 border border-stone-200/50 dark:border-stone-850 p-6 rounded-3xl shadow-3xs text-left space-y-5">
            <h3 className="font-serif text-sm font-black text-stone-900 dark:text-stone-50 pb-3 border-b border-stone-100 dark:border-stone-850">
              System Configuration
            </h3>

            {/* Dark Mode toggle */}
            <div className="flex items-center justify-between p-3 bg-stone-50 dark:bg-stone-950 border border-stone-100 dark:border-stone-850 rounded-2xl">
              <span className="text-xs font-bold text-stone-800 dark:text-stone-200">Workspace theme dark</span>
              <button 
                onClick={() => setDarkMode(!darkMode)}
                className="p-2 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-200 hover:bg-stone-50"
              >
                {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>

            <div className="p-4 bg-stone-50 dark:bg-stone-950/60 border border-stone-100 dark:border-stone-850 rounded-2xl flex items-start space-x-3 text-stone-500 text-[10px] font-serif leading-relaxed">
              <Info className="h-4.5 w-4.5 text-stone-400 mt-0.5 shrink-0" />
              <span>
                These setup variables control layout renderings and responsive behaviors across the canvas wrapper components.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ================= VIEW 3: HELP FAQ ================= */}
      {activeNav === "help" && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-stone-900 border border-stone-200/50 dark:border-stone-850 p-6 rounded-3xl shadow-3xs text-left space-y-4">
            <h3 className="font-serif text-lg font-black text-stone-900 dark:text-stone-50 pb-3 border-b border-stone-100 dark:border-stone-850">
              PTC IELTS Help Desk FAQ
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 font-serif leading-relaxed">
              Got questions about test computing, essay evaluations, speaking cues, or score rounding formulas? Review our responsive FAQ database below:
            </p>
          </div>

          <div className="space-y-3 max-w-3xl mx-auto">
            {faqList.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div 
                  key={idx} 
                  className="bg-white dark:bg-stone-900 border border-stone-200/50 dark:border-stone-850 rounded-2xl overflow-hidden text-left"
                >
                  <button 
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full px-5 py-4 flex justify-between items-center text-xs font-bold text-stone-900 dark:text-stone-150 transition cursor-pointer hover:bg-stone-50/50 dark:hover:bg-stone-950/40"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown className={`h-4 w-4 text-stone-400 shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
                  </button>
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: "auto" }}
                        exit={{ height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5 pt-1 text-[11px] text-stone-500 dark:text-stone-400 font-serif leading-relaxed border-t border-stone-50 dark:border-stone-850">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
}
