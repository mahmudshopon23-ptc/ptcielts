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
  Calendar,
  Flame,
  BarChart3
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
  weeklyMocksCount: number;
  weeklyAvgBand: string;
  weeklyScore: number; // Weekly Mocks Completed × Average Band Score
  totalMocksCount: number;
  overallAvgBand: string;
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

  // Exclude demo/test placeholder names strictly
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

  const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;

  const parseScoreTime = (s: any): number => {
    const raw = s.created_at || s.submitted_at || s.date;
    if (!raw) return 0;
    const t = new Date(raw).getTime();
    return isNaN(t) ? 0 : t;
  };

  const fetchDatabaseLeaderboard = async () => {
    try {
      setRefreshing(true);
      const userMap = new Map<string, DatabaseLeaderboardUser>();
      const now = Date.now();

      // 1. Fetch users, profiles, and score records directly from Supabase
      try {
        const { data: sbUsers } = await supabase.from("users").select("*");
        const { data: sbProfiles } = await supabase.from("profiles").select("*");
        const { data: mockResults } = await supabase.from("mock_results").select("*");
        const { data: scoresTable } = await supabase.from("scores").select("*");

        const combinedSb = [...(sbUsers || []), ...(sbProfiles || [])];
        const allSbScores = [...(mockResults || []), ...(scoresTable || [])];

        if (combinedSb.length > 0) {
          combinedSb.forEach((p) => {
            if (!p.id) return;
            const pName = p.candidate_name || p.full_name || p.name || p.email?.split("@")[0] || "Candidate User";
            if (DEMO_NAMES.has(pName)) return;

            const pAvatar = p.avatar_url || p.avatar || p.photo_url || p.picture || null;
            const validAvatar = (pAvatar && typeof pAvatar === "string" && pAvatar.length > 5 && (pAvatar.startsWith("http") || pAvatar.startsWith("data:") || pAvatar.startsWith("/"))) ? pAvatar : null;

            const existing = userMap.get(p.id) || Array.from(userMap.values()).find(u => u.email === p.email);
            if (!existing) {
              const userScores = allSbScores.filter((r) => r.user_id === p.id || (p.email && r.email === p.email));
              
              // Filter tests submitted within the current 7-day window
              const weeklyScores = userScores.filter(s => {
                const t = parseScoreTime(s);
                return t > 0 && (now - t) <= ONE_WEEK_MS;
              });

              const weeklyCount = weeklyScores.length;
              let weeklySumBand = 0;
              weeklyScores.forEach((s) => {
                weeklySumBand += parseFloat(s.band || "0") || 0;
              });
              const weeklyAvg = weeklyCount > 0 ? (weeklySumBand / weeklyCount).toFixed(1) : "0.0";
              const weeklyPoints = parseFloat((weeklyCount * parseFloat(weeklyAvg)).toFixed(1));

              // Total overall tests
              const totalCount = userScores.length;
              let totalSumBand = 0;
              userScores.forEach((s) => {
                totalSumBand += parseFloat(s.band || "0") || 0;
              });
              const totalAvg = totalCount > 0 ? (totalSumBand / totalCount).toFixed(1) : "0.0";

              userMap.set(p.id, {
                id: p.id,
                name: pName,
                email: p.email,
                avatar: validAvatar,
                equippedCrown: p.equipped_crown || null,
                targetBand: p.target_band || "7.5",
                weeklyMocksCount: weeklyCount,
                weeklyAvgBand: weeklyAvg,
                weeklyScore: weeklyPoints,
                totalMocksCount: totalCount,
                overallAvgBand: totalAvg,
                rawAvg: weeklyCount > 0 ? parseFloat(weeklyAvg) : parseFloat(totalAvg) || 0,
                plan: p.plan || p.subscription_status || "Free Candidate",
                isCurrentUser: Boolean(user && (user.uid === p.id || user.email === p.email))
              });
            } else {
              if (validAvatar) existing.avatar = validAvatar;
              if (p.equipped_crown) existing.equippedCrown = p.equipped_crown;
            }
          });
        }
      } catch (sbErr) {
        console.warn("Supabase leaderboard direct query note:", sbErr);
      }

      // 2. Fetch profiles from backend weekly-leaderboard API endpoint
      try {
        const res = await fetch("/api/community/weekly-leaderboard");
        if (res.ok) {
          const json = await res.json();
          if (json.leaderboard && Array.isArray(json.leaderboard)) {
            json.leaderboard.forEach((sp: any) => {
              if (!sp.email && !sp.id) return;
              const spName = sp.name || "Candidate User";
              if (DEMO_NAMES.has(spName)) return;

              const spAvatar = sp.avatar || null;
              const validSpAvatar = (spAvatar && typeof spAvatar === "string" && spAvatar.length > 5 && (spAvatar.startsWith("http") || spAvatar.startsWith("data:") || spAvatar.startsWith("/"))) ? spAvatar : null;

              const existing = Array.from(userMap.values()).find((u) => (sp.email && u.email === sp.email) || u.id === sp.id);
              if (!existing) {
                userMap.set(sp.id || sp.email, {
                  id: sp.id || sp.email,
                  name: spName,
                  email: sp.email,
                  avatar: validSpAvatar,
                  equippedCrown: sp.equippedCrown || null,
                  targetBand: sp.targetBand || "7.5",
                  weeklyMocksCount: sp.weeklyMocksCount || 0,
                  weeklyAvgBand: sp.weeklyAvgBand || "0.0",
                  weeklyScore: sp.weeklyScore || 0,
                  totalMocksCount: sp.totalMocksCount || 0,
                  overallAvgBand: sp.overallAvgBand || "0.0",
                  rawAvg: sp.rawAvg || 0,
                  plan: sp.plan || "Free Candidate",
                  isCurrentUser: Boolean(user && (user.uid === sp.id || user.email === sp.email))
                });
              } else {
                if (validSpAvatar) existing.avatar = validSpAvatar;
                if (sp.equippedCrown) existing.equippedCrown = sp.equippedCrown;
                if (sp.weeklyScore > existing.weeklyScore) {
                  existing.weeklyScore = sp.weeklyScore;
                  existing.weeklyMocksCount = sp.weeklyMocksCount;
                  existing.weeklyAvgBand = sp.weeklyAvgBand;
                }
              }
            });
          }
        }
      } catch (apiErr) {
        console.warn("Weekly leaderboard API fetch note:", apiErr);
      }

      // 3. Always ensure current logged-in user is properly calculated with live state
      if (user) {
        const currentUserId = user.uid;
        const currentUserEmail = user.email;

        // Filter current user's weekly tests from historical scores
        const weeklyUserScores = (historicalScores || []).filter(s => {
          const t = parseScoreTime(s);
          return t > 0 && (now - t) <= ONE_WEEK_MS;
        });

        const userWeeklyCount = weeklyUserScores.length;
        let sumWeekly = 0;
        weeklyUserScores.forEach(s => {
          sumWeekly += parseFloat(s.band_score || s.band || "0") || 0;
        });
        const userWeeklyAvg = userWeeklyCount > 0 ? (sumWeekly / userWeeklyCount).toFixed(1) : "0.0";
        const userWeeklyPoints = parseFloat((userWeeklyCount * parseFloat(userWeeklyAvg)).toFixed(1));

        // Overall total
        const totalUserCount = historicalScores?.length || 0;
        let sumTotal = 0;
        (historicalScores || []).forEach(s => {
          sumTotal += parseFloat(s.band_score || s.band || "0") || 0;
        });
        const userTotalAvg = totalUserCount > 0 ? (sumTotal / totalUserCount).toFixed(1) : "0.0";

        const existingUser = Array.from(userMap.values()).find(
          (u) => u.id === currentUserId || (currentUserEmail && u.email === currentUserEmail)
        );

        if (!existingUser) {
          userMap.set(currentUserId, {
            id: currentUserId,
            name: candidateName || user.displayName || "IELTS Candidate",
            email: currentUserEmail,
            avatar: candidateAvatar || user.photoURL || null,
            equippedCrown: equippedCrown,
            targetBand: targetBand || "7.5",
            weeklyMocksCount: userWeeklyCount,
            weeklyAvgBand: userWeeklyAvg,
            weeklyScore: userWeeklyPoints,
            totalMocksCount: totalUserCount,
            overallAvgBand: userTotalAvg,
            rawAvg: userWeeklyCount > 0 ? parseFloat(userWeeklyAvg) : parseFloat(userTotalAvg) || 0,
            plan: "Active Account",
            isCurrentUser: true
          });
        } else {
          existingUser.name = candidateName || existingUser.name;
          existingUser.avatar = candidateAvatar || existingUser.avatar;
          existingUser.equippedCrown = equippedCrown || existingUser.equippedCrown;
          existingUser.isCurrentUser = true;
          if (userWeeklyPoints > existingUser.weeklyScore || userWeeklyCount > existingUser.weeklyMocksCount) {
            existingUser.weeklyMocksCount = userWeeklyCount;
            existingUser.weeklyAvgBand = userWeeklyAvg;
            existingUser.weeklyScore = userWeeklyPoints;
            existingUser.rawAvg = parseFloat(userWeeklyAvg) || 0;
          }
        }
      }

      // 4. Rank sorting algorithm:
      // Priority 1: Weekly Score (Weekly Mocks Completed × Average Band Score)
      // Priority 2 (Tie-Breaker): Higher Average Band Score
      // Priority 3: Higher Weekly Mocks Count
      // Priority 4: Total Mocks Count
      let userList = Array.from(userMap.values()).filter((u) => !DEMO_NAMES.has(u.name));

      userList.sort((a, b) => {
        // 1. Performance Points
        if (b.weeklyScore !== a.weeklyScore) return b.weeklyScore - a.weeklyScore;
        // 2. Average Band
        if (b.rawAvg !== a.rawAvg) return b.rawAvg - a.rawAvg;
        // 3. Weekly Mocks Count
        if (b.weeklyMocksCount !== a.weeklyMocksCount) return b.weeklyMocksCount - a.weeklyMocksCount;
        // 4. Total Mocks Count
        return b.totalMocksCount - a.totalMocksCount;
      });

      // Assign sequential ranks
      userList.forEach((u, index) => {
        u.rank = index + 1;
      });

      setLeaderboardUsers(userList);
    } catch (err) {
      console.error("Error fetching live weekly leaderboard:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Mount Realtime listeners for Supabase tables
  useEffect(() => {
    fetchDatabaseLeaderboard();

    let channel: any = null;
    try {
      channel = supabase
        .channel("weekly_leaderboard_realtime_sync")
        .on("postgres_changes", { event: "*", schema: "public", table: "mock_results" }, () => {
          fetchDatabaseLeaderboard();
        })
        .on("postgres_changes", { event: "*", schema: "public", table: "scores" }, () => {
          fetchDatabaseLeaderboard();
        })
        .on("postgres_changes", { event: "*", schema: "public", table: "test_attempts" }, () => {
          fetchDatabaseLeaderboard();
        })
        .on("postgres_changes", { event: "*", schema: "public", table: "profiles" }, () => {
          fetchDatabaseLeaderboard();
        })
        .on("postgres_changes", { event: "*", schema: "public", table: "users" }, () => {
          fetchDatabaseLeaderboard();
        })
        .subscribe();
    } catch (e) {
      console.warn("Supabase Realtime subscription note:", e);
    }

    return () => {
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [user, candidateName, candidateAvatar, equippedCrown, targetBand, historicalScores]);

  return (
    <div className="space-y-6 text-left animate-fade-in pb-12 font-sans">
      
      {/* PRESTIGIOUS ACADEMIC BLUE HEADER BANNER */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#002147] via-blue-900 to-indigo-950 text-white p-6 sm:p-8 shadow-xl border border-blue-800/40">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-blue-400/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-12 w-48 h-48 bg-indigo-400/10 rounded-full blur-xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-mono font-bold tracking-wider uppercase text-blue-200">
              <Sparkles className="h-3.5 w-3.5 text-blue-300" />
              <span>LIVE WEEKLY SCHOLAR LEADERBOARD</span>
            </div>
            
            <h1 className="text-2xl sm:text-3xl font-black font-serif tracking-tight flex items-center gap-2.5">
              <Trophy className="h-8 w-8 text-amber-400 shrink-0 drop-shadow-md" />
              <span>Weekly Academic Leaderboard</span>
            </h1>
            
            <p className="text-blue-100 text-xs sm:text-sm leading-relaxed">
              Rankings are calculated dynamically from tests completed this week:{" "}
              <strong className="text-white font-mono bg-blue-950/60 px-2 py-0.5 rounded border border-blue-700/50">
                Weekly Score = Weekly Mocks × Average Band
              </strong>
              . Complete more mock simulations and maintain high band scores to climb to Top 1!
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
              className="px-5 py-3 rounded-2xl bg-white text-[#002147] font-extrabold text-xs shadow-lg hover:bg-blue-50 transition cursor-pointer flex items-center justify-center space-x-2 border border-white/80"
            >
              <Play className="h-4 w-4 fill-[#002147]" />
              <span>Take Mock Test</span>
            </button>
          </div>
        </div>
      </div>

      {/* FORMULA HIGHLIGHT BANNER */}
      <div className="bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/60 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-3 text-xs">
          <div className="h-8 w-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
            <BarChart3 className="h-4 w-4" />
          </div>
          <div>
            <span className="font-bold text-slate-900 dark:text-slate-100">Weighted Performance Model:</span>
            <span className="text-slate-600 dark:text-slate-300 ml-1.5">
              Active candidates with higher test frequency & consistent band performance lead the leaderboard.
            </span>
          </div>
        </div>
        <div className="flex items-center space-x-2 text-xs font-mono shrink-0">
          <span className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 font-bold">
            7-Day Active Window
          </span>
        </div>
      </div>

      {/* LOADING STATE */}
      {loading ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 border border-slate-200/80 dark:border-slate-800 text-center space-y-4">
          <Loader2 className="h-8 w-8 text-blue-600 dark:text-blue-400 animate-spin mx-auto" />
          <p className="text-xs font-bold text-slate-700 dark:text-slate-300 font-mono">
            Calculating live weekly candidate rankings from database...
          </p>
        </div>
      ) : leaderboardUsers.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 border border-slate-200/80 dark:border-slate-800 text-center space-y-4">
          <Users className="h-10 w-10 text-blue-600 dark:text-blue-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white font-serif">
            No Active Candidates This Week
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Be the first registered candidate to complete a mock test simulation this week and take the #1 spot on the leaderboard!
          </p>
        </div>
      ) : (
        <>
          {/* TOP 3 PODIUM CARDS */}
          {leaderboardUsers.length >= 2 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              
              {/* 2ND PLACE PODIUM */}
              {leaderboardUsers[1] && (
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col items-center text-center space-y-3.5 relative overflow-hidden order-2 md:order-1 mt-0 md:mt-4">
                  <div className="absolute top-0 inset-x-0 h-1.5 bg-blue-400 dark:bg-blue-600" />
                  
                  <span className="px-3 py-1 rounded-full text-[10px] font-mono font-black bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                    RANK #2 • SCHOLAR
                  </span>

                  {/* Profile Avatar displaying user's equipped achievement crown if equipped */}
                  <ProfileAvatarWithCrown
                    equippedCrown={leaderboardUsers[1].equippedCrown}
                    name={leaderboardUsers[1].name}
                    photoURL={leaderboardUsers[1].avatar}
                    size="lg"
                  />

                  <div>
                    <div className="font-extrabold text-sm text-slate-900 dark:text-white font-serif flex items-center justify-center gap-1.5">
                      <span>{leaderboardUsers[1].name}</span>
                      {leaderboardUsers[1].isCurrentUser && (
                        <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-blue-600 text-white">YOU</span>
                      )}
                    </div>
                    <div className="text-[11px] font-mono font-bold text-blue-600 dark:text-blue-400 mt-0.5">
                      {leaderboardUsers[1].plan || "Verified Candidate"}
                    </div>
                  </div>

                  <div className="w-full bg-slate-50 dark:bg-slate-850/80 rounded-2xl p-3 grid grid-cols-3 gap-2 text-center border border-slate-150 dark:border-slate-800">
                    <div>
                      <div className="text-[9px] font-mono text-slate-400 uppercase">Mocks</div>
                      <div className="font-mono font-bold text-xs text-slate-900 dark:text-white">
                        {leaderboardUsers[1].weeklyMocksCount}
                      </div>
                    </div>
                    <div>
                      <div className="text-[9px] font-mono text-slate-400 uppercase">Avg Band</div>
                      <div className="font-mono font-bold text-xs text-blue-700 dark:text-blue-300">
                        {leaderboardUsers[1].weeklyAvgBand}
                      </div>
                    </div>
                    <div>
                      <div className="text-[9px] font-mono text-slate-400 uppercase">Score</div>
                      <div className="font-mono font-black text-xs text-indigo-600 dark:text-indigo-400">
                        {leaderboardUsers[1].weeklyScore} pts
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 1ST PLACE PODIUM - HIGHLIGHTED */}
              {leaderboardUsers[0] && (
                <div className="bg-gradient-to-b from-blue-600/10 via-blue-500/5 to-white dark:to-slate-900 rounded-3xl p-6 border-2 border-blue-600/70 dark:border-blue-400/60 shadow-lg flex flex-col items-center text-center space-y-3.5 relative overflow-hidden order-1 md:order-2 scale-100 md:scale-105 z-10">
                  <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-blue-600 via-sky-400 to-indigo-700" />
                  
                  <div className="flex items-center space-x-1 px-3.5 py-1 rounded-full text-[10px] font-mono font-black bg-blue-600 text-white shadow-xs">
                    <Trophy className="h-3.5 w-3.5 text-amber-300" />
                    <span>RANK #1 • WEEKLY LEADER</span>
                  </div>

                  {/* Profile Avatar displaying user's equipped achievement crown if equipped */}
                  <ProfileAvatarWithCrown
                    equippedCrown={leaderboardUsers[0].equippedCrown}
                    name={leaderboardUsers[0].name}
                    photoURL={leaderboardUsers[0].avatar}
                    size="lg"
                  />

                  <div>
                    <div className="font-black text-base text-slate-900 dark:text-white font-serif flex items-center justify-center gap-1.5">
                      <span>{leaderboardUsers[0].name}</span>
                      {leaderboardUsers[0].isCurrentUser && (
                        <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-blue-600 text-white">YOU</span>
                      )}
                    </div>
                    <div className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400 mt-0.5">
                      Top Weekly Performer
                    </div>
                  </div>

                  <div className="w-full bg-blue-100/70 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/80 rounded-2xl p-3.5 grid grid-cols-3 gap-2 text-center">
                    <div>
                      <div className="text-[9px] font-mono text-blue-900/60 dark:text-blue-300/60 uppercase font-bold">Mocks</div>
                      <div className="font-mono font-black text-sm text-blue-950 dark:text-white">
                        {leaderboardUsers[0].weeklyMocksCount}
                      </div>
                    </div>
                    <div>
                      <div className="text-[9px] font-mono text-blue-900/60 dark:text-blue-300/60 uppercase font-bold">Avg Band</div>
                      <div className="font-mono font-black text-sm text-blue-700 dark:text-sky-300">
                        {leaderboardUsers[0].weeklyAvgBand}
                      </div>
                    </div>
                    <div>
                      <div className="text-[9px] font-mono text-blue-900/60 dark:text-blue-300/60 uppercase font-bold">Score</div>
                      <div className="font-mono font-black text-sm text-indigo-700 dark:text-indigo-300">
                        {leaderboardUsers[0].weeklyScore} pts
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 3RD PLACE PODIUM */}
              {leaderboardUsers[2] && (
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col items-center text-center space-y-3.5 relative overflow-hidden order-3 md:order-3 mt-0 md:mt-4">
                  <div className="absolute top-0 inset-x-0 h-1.5 bg-indigo-500 dark:bg-indigo-600" />
                  
                  <span className="px-3 py-1 rounded-full text-[10px] font-mono font-black bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                    RANK #3 • SCHOLAR
                  </span>

                  {/* Profile Avatar displaying user's equipped achievement crown if equipped */}
                  <ProfileAvatarWithCrown
                    equippedCrown={leaderboardUsers[2].equippedCrown}
                    name={leaderboardUsers[2].name}
                    photoURL={leaderboardUsers[2].avatar}
                    size="lg"
                  />

                  <div>
                    <div className="font-extrabold text-sm text-slate-900 dark:text-white font-serif flex items-center justify-center gap-1.5">
                      <span>{leaderboardUsers[2].name}</span>
                      {leaderboardUsers[2].isCurrentUser && (
                        <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-blue-600 text-white">YOU</span>
                      )}
                    </div>
                    <div className="text-[11px] font-mono font-bold text-indigo-600 dark:text-indigo-400 mt-0.5">
                      {leaderboardUsers[2].plan || "Active Learner"}
                    </div>
                  </div>

                  <div className="w-full bg-slate-50 dark:bg-slate-850/80 rounded-2xl p-3 grid grid-cols-3 gap-2 text-center border border-slate-150 dark:border-slate-800">
                    <div>
                      <div className="text-[9px] font-mono text-slate-400 uppercase">Mocks</div>
                      <div className="font-mono font-bold text-xs text-slate-900 dark:text-white">
                        {leaderboardUsers[2].weeklyMocksCount}
                      </div>
                    </div>
                    <div>
                      <div className="text-[9px] font-mono text-slate-400 uppercase">Avg Band</div>
                      <div className="font-mono font-bold text-xs text-indigo-700 dark:text-indigo-300">
                        {leaderboardUsers[2].weeklyAvgBand}
                      </div>
                    </div>
                    <div>
                      <div className="text-[9px] font-mono text-slate-400 uppercase">Score</div>
                      <div className="font-mono font-black text-xs text-indigo-600 dark:text-indigo-400">
                        {leaderboardUsers[2].weeklyScore} pts
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </div>
          )}

          {/* TOP 8 CANDIDATES TABLE */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-serif font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
                  <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  <span>Top 8 Weekly Scholars</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Ranked by combined Weekly Mock Tests & Average Band Scores.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-blue-50 dark:bg-blue-950/80 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800 w-fit">
                TOP 8 / {leaderboardUsers.length} REGISTERED SCHOLARS
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[10px] font-mono uppercase tracking-wider text-slate-400 bg-slate-50/50 dark:bg-slate-850">
                    <th className="py-3 px-4">Rank</th>
                    <th className="py-3 px-4">Candidate Scholar</th>
                    <th className="py-3 px-4">Equipped Crown</th>
                    <th className="py-3 px-4">Weekly Mocks</th>
                    <th className="py-3 px-4">Average Band</th>
                    <th className="py-3 px-4 text-right">Weekly Score (XP)</th>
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

                        {/* Candidate Name & Avatar */}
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

                        {/* Equipped Crown from Achievements */}
                        <td className="py-4 px-4 font-mono text-xs">
                          {crownObj ? (
                            <div className="flex items-center space-x-1.5 text-blue-600 dark:text-blue-400 font-bold">
                              <Crown className="h-3.5 w-3.5 shrink-0 fill-blue-600 dark:fill-blue-400" />
                              <span>{crownObj.badgeTag}</span>
                            </div>
                          ) : (
                            <span className="text-slate-400 font-normal">No Crown Equipped</span>
                          )}
                        </td>

                        {/* Weekly Mocks Completed */}
                        <td className="py-4 px-4 font-mono text-slate-700 dark:text-slate-300 font-bold">
                          {candidate.weeklyMocksCount} Mocks
                        </td>

                        {/* Average Band */}
                        <td className="py-4 px-4 font-mono font-extrabold text-xs text-slate-800 dark:text-slate-200">
                          Band {candidate.weeklyAvgBand}
                        </td>

                        {/* Weekly Performance Score */}
                        <td className="py-4 px-4 text-right font-mono font-extrabold text-sm">
                          <span className={candidate.rank === 1 ? "text-blue-600 dark:text-blue-400 font-black text-base" : "text-slate-900 dark:text-white"}>
                            {candidate.weeklyScore} pts
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* PERKS BREAKDOWN */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-2xs space-y-2">
              <div className="h-9 w-9 rounded-2xl bg-blue-100 text-blue-600 dark:bg-blue-950/80 dark:text-blue-400 flex items-center justify-center">
                <BarChart3 className="h-5 w-5" />
              </div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white font-serif">Dual-Factor Performance</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Rank is weighted by both your weekly test activity and your average band score.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-2xs space-y-2">
              <div className="h-9 w-9 rounded-2xl bg-indigo-100 text-indigo-600 dark:bg-indigo-950/80 dark:text-indigo-400 flex items-center justify-center">
                <Zap className="h-5 w-5" />
              </div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white font-serif">Supabase Realtime Sync</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Every mock test submission and equipped crown updates live across the leaderboard instantly.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-2xs space-y-2">
              <div className="h-9 w-9 rounded-2xl bg-sky-100 text-sky-600 dark:bg-sky-950/80 dark:text-sky-400 flex items-center justify-center">
                <Award className="h-5 w-5" />
              </div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white font-serif">Achievement Crown Integration</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Crowns equipped from your Achievements profile are displayed on your leaderboard avatar.
              </p>
            </div>

          </div>
        </>
      )}

    </div>
  );
}
