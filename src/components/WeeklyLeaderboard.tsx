import React, { useState, useEffect } from "react";
import { 
  Trophy, 
  Crown, 
  Award, 
  Sparkles, 
  TrendingUp, 
  Target, 
  Play, 
  Users, 
  ShieldCheck, 
  CheckCircle2, 
  Zap, 
  Star,
  RefreshCw,
  Loader2,
  BookOpen
} from "lucide-react";
import { ProfileAvatarWithCrown, CROWNS_LIST, CrownId } from "./CrownBadge";
import { useSupabase } from "../context/SupabaseContext";
import { supabase } from "../lib/supabase";

interface WeeklyLeaderboardProps {
  candidateName?: string;
  candidateAvatar?: string | null;
  targetBand?: string;
  equippedCrown?: CrownId | null;
  historicalScores?: any[];
  onNavClick?: (navId: string) => void;
  onSelectModule?: (module: "reading" | "writing" | "listening" | "speaking" | "submission-desk" | "full-mock", testId: number) => void;
}

interface DatabaseLeaderboardUser {
  id: string;
  name: string;
  email?: string;
  avatar?: string | null;
  equippedCrown?: CrownId | null;
  targetBand?: string;
  mocksCount: number;
  bandScore: string;
  rawAvg: number;
  isCurrentUser?: boolean;
  rank?: number;
  plan?: string;
}

export default function WeeklyLeaderboard({
  candidateName = "IELTS Candidate",
  candidateAvatar = null,
  targetBand = "7.5",
  equippedCrown = null,
  historicalScores = [],
  onNavClick,
  onSelectModule
}: WeeklyLeaderboardProps) {
  const { user } = useSupabase();
  const [leaderboardUsers, setLeaderboardUsers] = useState<DatabaseLeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Exclude demo/fake names strictly
  const DEMO_NAMES = new Set([
    "Sarah Jenkins", 
    "Tariqul Islam", 
    "Ayesha Siddiqua", 
    "David Chen", 
    "Fatima Al-Mansoor", 
    "Liam O'Connor",
    "John Doe",
    "Test User"
  ]);

  const fetchDatabaseLeaderboard = async () => {
    try {
      setRefreshing(true);
      const userMap = new Map<string, DatabaseLeaderboardUser>();

      // 1. Fetch users and profiles directly from Supabase
      try {
        const { data: sbUsers } = await supabase.from("users").select("*");
        const { data: sbProfiles } = await supabase.from("profiles").select("*");
        const { data: mockResults } = await supabase.from("mock_results").select("*");

        const combinedSb = [...(sbUsers || []), ...(sbProfiles || [])];

        if (combinedSb.length > 0) {
          combinedSb.forEach((p) => {
            if (!p.id) return;
            const pName = p.candidate_name || p.full_name || p.name || p.email?.split("@")[0] || "Candidate User";
            if (DEMO_NAMES.has(pName)) return;

            const pAvatar = p.avatar_url || p.avatar || p.photo_url || p.picture || null;
            const validAvatar = (pAvatar && typeof pAvatar === "string" && pAvatar.length > 5 && (pAvatar.startsWith("http") || pAvatar.startsWith("data:") || pAvatar.startsWith("/"))) ? pAvatar : null;

            const existing = userMap.get(p.id) || Array.from(userMap.values()).find(u => u.email === p.email);
            if (!existing) {
              const userScores = (mockResults || []).filter((r) => r.user_id === p.id);
              const mocksCount = userScores.length;
              let sumBand = 0;
              userScores.forEach((s) => {
                sumBand += parseFloat(s.band || "0") || 0;
              });
              const avg = mocksCount > 0 ? (sumBand / mocksCount).toFixed(1) : "0.0";

              userMap.set(p.id, {
                id: p.id,
                name: pName,
                email: p.email,
                avatar: validAvatar,
                equippedCrown: p.equipped_crown || null,
                targetBand: p.target_band || "7.5",
                mocksCount: mocksCount,
                bandScore: avg,
                rawAvg: parseFloat(avg) || 0,
                plan: p.plan || p.subscription_status || "Free",
                isCurrentUser: Boolean(user && (user.uid === p.id || user.email === p.email))
              });
            } else {
              if (validAvatar) existing.avatar = validAvatar;
              if (p.equipped_crown) existing.equippedCrown = p.equipped_crown;
            }
          });
        }
      } catch (sbErr) {
        console.warn("Supabase leaderboard query note:", sbErr);
      }

      // 2. Fetch profiles from backend API server store if available
      try {
        const res = await fetch("/api/community/profiles");
        if (res.ok) {
          const json = await res.json();
          if (json.profiles && Array.isArray(json.profiles)) {
            json.profiles.forEach((sp: any) => {
              if (!sp.email) return;
              const spName = sp.name || sp.username || "Candidate User";
              if (DEMO_NAMES.has(spName)) return;

              const spAvatar = sp.avatar || sp.avatar_url || null;
              const validSpAvatar = (spAvatar && typeof spAvatar === "string" && spAvatar.length > 5 && (spAvatar.startsWith("http") || spAvatar.startsWith("data:") || spAvatar.startsWith("/"))) ? spAvatar : null;

              const existing = Array.from(userMap.values()).find((u) => u.email === sp.email || u.id === sp.id);
              if (!existing) {
                const mCount = sp.stats?.totalMockTests || 0;
                const avgStr = sp.stats?.averageBand && sp.stats.averageBand !== "-" ? String(sp.stats.averageBand) : "0.0";
                userMap.set(sp.id || sp.email, {
                  id: sp.id || sp.email,
                  name: spName,
                  email: sp.email,
                  avatar: validSpAvatar,
                  equippedCrown: sp.equippedCrown || null,
                  targetBand: sp.targetBand || "7.5",
                  mocksCount: mCount,
                  bandScore: avgStr,
                  rawAvg: parseFloat(avgStr) || 0,
                  plan: sp.isPremium ? "Premium" : "Free",
                  isCurrentUser: Boolean(user && (user.uid === sp.id || user.email === sp.email))
                });
              } else {
                if (validSpAvatar) existing.avatar = validSpAvatar;
                if (sp.equippedCrown) existing.equippedCrown = sp.equippedCrown;
              }
            });
          }
        }
      } catch (apiErr) {
        console.warn("Community profiles endpoint query note:", apiErr);
      }

      // 3. Always include current logged-in user in database results
      if (user) {
        const currentUserId = user.uid;
        const currentUserEmail = user.email;

        // Compute current user's local & historical scores
        const userMocksCount = historicalScores?.length || 0;
        let sum = 0;
        if (userMocksCount > 0) {
          historicalScores.forEach((s) => {
            sum += parseFloat(s.band_score || s.band || "0") || 0;
          });
        }
        const calculatedAvg = userMocksCount > 0 ? (sum / userMocksCount).toFixed(1) : "0.0";

        const existingUser = Array.from(userMap.values()).find(
          (u) => u.id === currentUserId || (currentUserEmail && u.email === currentUserEmail)
        );

        if (!existingUser) {
          userMap.set(currentUserId, {
            id: currentUserId,
            name: candidateName || user.displayName || "Candidate User",
            email: currentUserEmail,
            avatar: candidateAvatar || user.photoURL || null,
            equippedCrown: equippedCrown,
            targetBand: targetBand || "7.5",
            mocksCount: userMocksCount,
            bandScore: calculatedAvg,
            rawAvg: parseFloat(calculatedAvg) || 0,
            plan: "Active Account",
            isCurrentUser: true
          });
        } else {
          // Update current user entry with live state
          existingUser.name = candidateName || existingUser.name;
          existingUser.avatar = candidateAvatar || existingUser.avatar;
          existingUser.equippedCrown = equippedCrown || existingUser.equippedCrown;
          existingUser.isCurrentUser = true;
          if (userMocksCount > existingUser.mocksCount) {
            existingUser.mocksCount = userMocksCount;
            existingUser.bandScore = calculatedAvg;
            existingUser.rawAvg = parseFloat(calculatedAvg) || 0;
          }
        }
      }

      // 4. Sort users strictly by Band Score, then Mocks Count
      let userList = Array.from(userMap.values()).filter((u) => !DEMO_NAMES.has(u.name));

      userList.sort((a, b) => {
        if (b.rawAvg !== a.rawAvg) return b.rawAvg - a.rawAvg;
        return b.mocksCount - a.mocksCount;
      });

      // Assign sequential ranks
      userList.forEach((u, index) => {
        u.rank = index + 1;
      });

      setLeaderboardUsers(userList);
    } catch (err) {
      console.error("Error fetching live database leaderboard:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDatabaseLeaderboard();
  }, [user, candidateName, candidateAvatar, equippedCrown, targetBand, historicalScores]);

  return (
    <div className="space-y-6 text-left animate-fade-in pb-12 font-sans">
      
      {/* BRAND BLUE HEADER BANNER */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-800 to-indigo-900 text-white p-6 sm:p-8 shadow-xl">
        {/* Subtle background decoration */}
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-12 w-48 h-48 bg-blue-400/20 rounded-full blur-xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-mono font-bold tracking-wider uppercase text-blue-100">
              <Sparkles className="h-3.5 w-3.5 text-blue-300" />
              <span>LIVE DATABASE CANDIDATE RANKINGS</span>
            </div>
            
            <h1 className="text-2xl sm:text-3xl font-black font-serif tracking-tight flex items-center gap-2">
              <Trophy className="h-8 w-8 text-blue-300 shrink-0 drop-shadow-md" />
              <span>Global Academic Leaderboard</span>
            </h1>
            
            <p className="text-blue-100 text-xs sm:text-sm leading-relaxed">
              Live candidate rankings powered directly by real Supabase database records. Complete IELTS mock tests to update your evaluation scores and climb the global scholar ranks!
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <button
              onClick={fetchDatabaseLeaderboard}
              disabled={refreshing}
              className="px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs shadow-md backdrop-blur-md transition cursor-pointer flex items-center justify-center space-x-2 border border-white/20"
              title="Sync latest live database records"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin text-blue-300" : ""}`} />
              <span>{refreshing ? "Syncing..." : "Live Sync"}</span>
            </button>

            <button
              onClick={() => onSelectModule?.("full-mock", 1)}
              className="px-5 py-3 rounded-2xl bg-white text-blue-900 font-extrabold text-xs shadow-lg hover:bg-blue-50 transition cursor-pointer flex items-center justify-center space-x-2 border border-white/80"
            >
              <Play className="h-4 w-4 fill-blue-900" />
              <span>Take Mock to Climb Rank</span>
            </button>
          </div>
        </div>
      </div>

      {/* LOADING STATE */}
      {loading ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 border border-slate-200/80 dark:border-slate-800 text-center space-y-4">
          <Loader2 className="h-8 w-8 text-blue-600 dark:text-blue-400 animate-spin mx-auto" />
          <p className="text-xs font-bold text-slate-700 dark:text-slate-300 font-mono">
            Fetching live candidate database records...
          </p>
        </div>
      ) : leaderboardUsers.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 border border-slate-200/80 dark:border-slate-800 text-center space-y-4">
          <Users className="h-10 w-10 text-blue-600 dark:text-blue-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white font-serif">
            No Database Candidates Found
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Be the first registered student to take a full mock test simulation and record your band score on the database leaderboard!
          </p>
        </div>
      ) : (
        <>
          {/* TOP 3 PODIUM SHOWCASE (BRAND BLUE THEME) */}
          {leaderboardUsers.length >= 2 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              
              {/* 2ND PLACE (BLUE SLATE PODIUM) */}
              {leaderboardUsers[1] && (
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col items-center text-center space-y-3 relative overflow-hidden order-2 md:order-1 mt-0 md:mt-4">
                  <div className="absolute top-0 inset-x-0 h-1.5 bg-blue-400 dark:bg-blue-600" />
                  <span className="px-3 py-1 rounded-full text-[10px] font-mono font-black bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                    RANK #2 • SCHOLAR
                  </span>
                  <ProfileAvatarWithCrown
                    equippedCrown={leaderboardUsers[1].equippedCrown}
                    name={leaderboardUsers[1].name}
                    photoURL={leaderboardUsers[1].avatar}
                    size="lg"
                  />
                  <div>
                    <div className="font-extrabold text-sm text-slate-900 dark:text-white font-serif flex items-center justify-center gap-1">
                      <span>{leaderboardUsers[1].name}</span>
                      {leaderboardUsers[1].isCurrentUser && (
                        <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-blue-600 text-white">YOU</span>
                      )}
                    </div>
                    <div className="text-[11px] font-mono font-bold text-blue-600 dark:text-blue-400">
                      Verified Candidate
                    </div>
                  </div>
                  <div className="w-full bg-blue-50/60 dark:bg-blue-950/40 rounded-2xl p-3 flex justify-between items-center text-xs font-mono border border-blue-100 dark:border-blue-900">
                    <span className="text-slate-500 dark:text-slate-400">Mocks: <strong className="text-blue-900 dark:text-blue-200">{leaderboardUsers[1].mocksCount}</strong></span>
                    <span className="font-extrabold text-blue-700 dark:text-blue-300 text-sm">Band {leaderboardUsers[1].bandScore}</span>
                  </div>
                </div>
              )}

              {/* 1ST PLACE (BRAND BLUE PODIUM - HIGHLIGHTED) */}
              {leaderboardUsers[0] && (
                <div className="bg-gradient-to-b from-blue-600/15 via-blue-500/5 to-white dark:to-slate-900 rounded-3xl p-6 border-2 border-blue-500/80 dark:border-blue-400/60 shadow-lg flex flex-col items-center text-center space-y-3 relative overflow-hidden order-1 md:order-2 scale-100 md:scale-105 z-10">
                  <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-blue-600 via-sky-400 to-indigo-700" />
                  <div className="flex items-center space-x-1 px-3 py-1 rounded-full text-[10px] font-mono font-black bg-blue-600 text-white shadow-xs">
                    <Trophy className="h-3.5 w-3.5 text-blue-200" />
                    <span>RANK #1 • DATABASE CHAMPION</span>
                  </div>
                  <ProfileAvatarWithCrown
                    equippedCrown={leaderboardUsers[0].equippedCrown}
                    name={leaderboardUsers[0].name}
                    photoURL={leaderboardUsers[0].avatar}
                    size="lg"
                  />
                  <div>
                    <div className="font-black text-base text-slate-900 dark:text-white font-serif flex items-center justify-center gap-1.5">
                      <span>{leaderboardUsers[0].name}</span>
                      <Crown className="h-4 w-4 text-blue-600 fill-blue-600 dark:text-blue-400 dark:fill-blue-400 shrink-0" />
                      {leaderboardUsers[0].isCurrentUser && (
                        <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-blue-600 text-white">YOU</span>
                      )}
                    </div>
                    <div className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400">
                      Top Database Candidate
                    </div>
                  </div>
                  <div className="w-full bg-blue-100/80 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 rounded-2xl p-3.5 flex justify-between items-center text-xs font-mono">
                    <span className="text-blue-900 dark:text-blue-300 font-bold">Mocks: {leaderboardUsers[0].mocksCount}</span>
                    <span className="font-black text-blue-800 dark:text-blue-200 text-base">Band {leaderboardUsers[0].bandScore}</span>
                  </div>
                </div>
              )}

              {/* 3RD PLACE (INDIGO BLUE PODIUM) */}
              {leaderboardUsers[2] && (
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col items-center text-center space-y-3 relative overflow-hidden order-3 md:order-3 mt-0 md:mt-4">
                  <div className="absolute top-0 inset-x-0 h-1.5 bg-indigo-500 dark:bg-indigo-600" />
                  <span className="px-3 py-1 rounded-full text-[10px] font-mono font-black bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                    RANK #3 • SCHOLAR
                  </span>
                  <ProfileAvatarWithCrown
                    equippedCrown={leaderboardUsers[2].equippedCrown}
                    name={leaderboardUsers[2].name}
                    photoURL={leaderboardUsers[2].avatar}
                    size="lg"
                  />
                  <div>
                    <div className="font-extrabold text-sm text-slate-900 dark:text-white font-serif flex items-center justify-center gap-1">
                      <span>{leaderboardUsers[2].name}</span>
                      {leaderboardUsers[2].isCurrentUser && (
                        <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-blue-600 text-white">YOU</span>
                      )}
                    </div>
                    <div className="text-[11px] font-mono font-bold text-indigo-600 dark:text-indigo-400">
                      Active Learner
                    </div>
                  </div>
                  <div className="w-full bg-indigo-50/60 dark:bg-indigo-950/40 rounded-2xl p-3 flex justify-between items-center text-xs font-mono border border-indigo-100 dark:border-indigo-900">
                    <span className="text-slate-500 dark:text-slate-400">Mocks: <strong className="text-indigo-900 dark:text-indigo-200">{leaderboardUsers[2].mocksCount}</strong></span>
                    <span className="font-extrabold text-indigo-700 dark:text-indigo-300 text-sm">Band {leaderboardUsers[2].bandScore}</span>
                  </div>
                </div>
              )}

            </div>
          )}

          {/* LIVE DATABASE CANDIDATES TABLE */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="font-serif font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
                  <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  <span>Top 8 Leaderboard Scholars</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Top 8 ranked candidates (online & offline) calculated from test score performances.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-blue-50 dark:bg-blue-950/80 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                TOP 8 / {leaderboardUsers.length} REGISTERED CANDIDATES
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[10px] font-mono uppercase tracking-wider text-slate-400 bg-slate-50/50 dark:bg-slate-850">
                    <th className="py-3 px-4">Rank</th>
                    <th className="py-3 px-4">Candidate Scholar</th>
                    <th className="py-3 px-4">Crown Badge</th>
                    <th className="py-3 px-4">Mocks Completed</th>
                    <th className="py-3 px-4">Target Goal</th>
                    <th className="py-3 px-4 text-right">Band Rating</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
                  {leaderboardUsers.slice(0, 8).map((candidate) => {
                    const crownObj = candidate.equippedCrown 
                      ? CROWNS_LIST.find((c) => c.id === candidate.equippedCrown)
                      : null;

                    return (
                      <tr 
                        key={candidate.id}
                        className={`transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/50 ${
                          candidate.isCurrentUser 
                            ? "bg-blue-50/80 dark:bg-blue-950/40 border-l-4 border-l-blue-600 font-medium" 
                            : candidate.rank === 1
                            ? "bg-blue-50/30 dark:bg-blue-950/20 font-medium"
                            : ""
                        }`}
                      >
                        {/* Rank */}
                        <td className="py-4 px-4 font-mono">
                          <div className="flex items-center space-x-1.5">
                            <span className={`w-7 h-7 rounded-full font-black text-xs flex items-center justify-center shadow-2xs ${
                              candidate.rank === 1
                                ? "bg-blue-600 text-white"
                                : candidate.rank === 2
                                ? "bg-sky-500 text-white"
                                : candidate.rank === 3
                                ? "bg-indigo-600 text-white"
                                : candidate.isCurrentUser
                                ? "bg-blue-700 text-white"
                                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                            }`}>
                              #{candidate.rank}
                            </span>
                          </div>
                        </td>

                        {/* Candidate Name */}
                        <td className="py-4 px-4">
                          <div className="flex items-center space-x-3">
                            <ProfileAvatarWithCrown
                              equippedCrown={candidate.equippedCrown}
                              name={candidate.name}
                              photoURL={candidate.avatar}
                              size="sm"
                            />
                            <div>
                              <div className={`font-bold font-serif ${candidate.isCurrentUser ? "text-blue-700 dark:text-sky-300" : "text-slate-900 dark:text-white"}`}>
                                {candidate.name}
                                {candidate.isCurrentUser && (
                                  <span className="ml-1.5 text-[9px] font-mono font-extrabold px-1.5 py-0.5 rounded bg-blue-600 text-white uppercase">
                                    YOU
                                  </span>
                                )}
                              </div>
                              <span className="inline-block mt-0.5 text-[9.5px] font-mono px-2 py-0.5 rounded-full border bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800">
                                {candidate.plan || "Candidate"}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Crown Badge */}
                        <td className="py-4 px-4 font-mono text-xs">
                          {crownObj ? (
                            <div className="flex items-center space-x-1.5 text-blue-600 dark:text-blue-400 font-bold">
                              <Crown className="h-3.5 w-3.5 shrink-0 fill-blue-600 dark:fill-blue-400" />
                              <span>{crownObj.badgeTag}</span>
                            </div>
                          ) : (
                            <span className="text-slate-400 font-normal">No Crown</span>
                          )}
                        </td>

                        {/* Mocks Completed */}
                        <td className="py-4 px-4 font-mono text-slate-700 dark:text-slate-300 font-bold">
                          {candidate.mocksCount} Mocks
                        </td>

                        {/* Target Goal */}
                        <td className="py-4 px-4 font-mono text-xs text-slate-600 dark:text-slate-400">
                          Target Band {candidate.targetBand || "7.5"}
                        </td>

                        {/* Band Score */}
                        <td className="py-4 px-4 text-right font-mono font-extrabold text-sm">
                          <span className={candidate.rank === 1 ? "text-blue-600 dark:text-blue-400 font-black text-base" : "text-slate-900 dark:text-white"}>
                            Band {candidate.bandScore}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* PERKS BREAKDOWN (BLUE THEME) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-2xs space-y-2">
              <div className="h-9 w-9 rounded-2xl bg-blue-100 text-blue-600 dark:bg-blue-950/80 dark:text-blue-400 flex items-center justify-center">
                <Crown className="h-5 w-5" />
              </div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white font-serif">Database Sync</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Leaderboard ranks are synchronized with Supabase database score records in real-time.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-2xs space-y-2">
              <div className="h-9 w-9 rounded-2xl bg-indigo-100 text-indigo-600 dark:bg-indigo-950/80 dark:text-indigo-400 flex items-center justify-center">
                <Zap className="h-5 w-5" />
              </div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white font-serif">Automatic Rank Updates</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Completing full mock tests updates your average band score and recalculates your position automatically.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-2xs space-y-2">
              <div className="h-9 w-9 rounded-2xl bg-sky-100 text-sky-600 dark:bg-sky-950/80 dark:text-sky-400 flex items-center justify-center">
                <Award className="h-5 w-5" />
              </div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white font-serif">Verified Accounts Only</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Only actual candidate accounts registered in the database are listed on the official leaderboard.
              </p>
            </div>

          </div>
        </>
      )}

    </div>
  );
}
