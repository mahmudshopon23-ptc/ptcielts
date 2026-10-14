import React, { useState, useEffect, useMemo } from "react";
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
  BarChart3,
  HelpCircle,
  ChevronDown,
  ChevronRight,
  Info,
  Clock,
  Layers,
  Search,
  Check
} from "lucide-react";
import { ProfileAvatarWithCrown, CROWNS_LIST, CrownId } from "./CrownBadge";
import { useSupabase } from "../context/SupabaseContext";
import { supabase } from "../lib/supabase";
import { 
  roundToIeltsBand, 
  formatIeltsBand, 
  getMonthKey, 
  getMonthDisplayName, 
  calculateMonthlyLeaderboard,
  MonthlyLeaderboardUser 
} from "../utils/leaderboardScoring";

interface MonthlyLeaderboardProps {
  candidateName?: string;
  candidateAvatar?: string | null;
  targetBand?: string;
  equippedCrown?: CrownId | null;
  historicalScores?: any[];
  onNavClick?: (navId: string) => void;
  onSelectModule?: (module: "reading" | "writing" | "listening" | "speaking" | "submission-desk" | "full-mock", testId: number) => void;
}

export default function MonthlyLeaderboard({
  candidateName = "IELTS Candidate",
  candidateAvatar = null,
  targetBand = "7.5",
  equippedCrown = null,
  historicalScores = [],
  onNavClick,
  onSelectModule
}: MonthlyLeaderboardProps) {
  const { user } = useSupabase();
  const currentMonthKey = useMemo(() => getMonthKey(), []);
  
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonthKey);
  const [availableMonths, setAvailableMonths] = useState<string[]>([currentMonthKey]);
  const [leaderboardUsers, setLeaderboardUsers] = useState<MonthlyLeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showScoringRulesModal, setShowScoringRulesModal] = useState(false);

  const isCurrentMonthActive = selectedMonth === currentMonthKey;

  // Days remaining in current month
  const daysRemainingInMonth = useMemo(() => {
    const now = new Date();
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const diffMs = nextMonth.getTime() - now.getTime();
    return Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
  }, []);

  const fetchMonthlyLeaderboard = async () => {
    try {
      setRefreshing(true);
      const userMap = new Map<string, MonthlyLeaderboardUser>();

      // 1. Fetch live monthly community leaderboard directly from server endpoint
      try {
        const res = await fetch(`/api/community/monthly-leaderboard?month=${selectedMonth}`);
        if (res.ok) {
          const json = await res.json();
          if (json.availableMonths && Array.isArray(json.availableMonths) && json.availableMonths.length > 0) {
            setAvailableMonths(Array.from(new Set([currentMonthKey, ...json.availableMonths])).sort().reverse());
          }
          if (json.leaderboard && Array.isArray(json.leaderboard)) {
            json.leaderboard.forEach((sp: any) => {
              if (!sp.id) return;
              const spName = sp.name || "IELTS Candidate";
              const spAvatar = sp.avatar || null;
              const validSpAvatar = (spAvatar && typeof spAvatar === "string" && spAvatar.length > 5 && (spAvatar.startsWith("http") || spAvatar.startsWith("data:") || spAvatar.startsWith("/"))) ? spAvatar : null;

              // Match signed-in user strictly by id
              const isCurrentUser = Boolean(user && user.uid === sp.id);

              const totalPoints = Number(sp.totalPoints ?? sp.weeklyScore) || 0;
              const modulesCompleted = Number(sp.modulesCompleted ?? sp.weeklyMocksCount) || 0;
              const testsCompleted = Number(sp.testsCompleted ?? sp.weeklyMocksCount) || 0;
              const rawAverageBand = Number(sp.rawAverageBand ?? sp.rawAvg) || (modulesCompleted > 0 ? totalPoints / modulesCompleted : 0);
              const displayedAverageBand = Number(sp.displayedAverageBand) || roundToIeltsBand(rawAverageBand);

              // Exclude candidates with zero points and zero modules completed
              if (totalPoints === 0 && modulesCompleted === 0) return;

              userMap.set(sp.id, {
                id: sp.id,
                name: spName,
                avatar: validSpAvatar,
                equippedCrown: sp.equippedCrown || null,
                targetBand: sp.targetBand || "7.5",
                plan: sp.plan || "Free Candidate",
                month: sp.month || selectedMonth,
                totalPoints,
                modulesCompleted,
                testsCompleted,
                rawAverageBand,
                displayedAverageBand,
                lastUpdatedAt: sp.lastUpdatedAt || 0,
                isCurrentUser
              });
            });
          }
        }
      } catch (apiErr) {
        console.warn("Monthly leaderboard API fetch note:", apiErr);
      }

      // 2. Direct Supabase Query & Client-Side Calculation Fallback
      try {
        const [uRes, pRes, mrRes, scRes, taRes] = await Promise.all([
          supabase.from("users").select("*"),
          supabase.from("profiles").select("*"),
          supabase.from("mock_results").select("*"),
          supabase.from("scores").select("*"),
          supabase.from("test_attempts").select("*")
        ]);

        const candidatesPool: any[] = [];
        const seenCandidates = new Set<string>();

        [...(pRes.data || []), ...(uRes.data || [])].forEach((p: any) => {
          if (!p.id || seenCandidates.has(p.id)) return;
          seenCandidates.add(p.id);
          const pName = p.candidate_name || p.full_name || p.name || "IELTS Candidate";
          const pAvatar = p.avatar_url || p.avatar || p.photo_url || p.picture || null;
          candidatesPool.push({
            id: p.id,
            name: pName,
            avatar: pAvatar,
            equippedCrown: p.equipped_crown || null,
            targetBand: p.target_band || "7.5",
            plan: p.plan || (p.subscription_status === "active" || p.subscription_status === "premium" ? "Premium" : "Free Candidate")
          });
        });

        // Add current logged-in user to candidates pool if not already present
        if (user && !seenCandidates.has(user.uid)) {
          candidatesPool.push({
            id: user.uid,
            name: candidateName || user.displayName || "IELTS Candidate",
            avatar: candidateAvatar || user.photoURL || null,
            equippedCrown: equippedCrown,
            targetBand: targetBand || "7.5",
            plan: "Active Account"
          });
        }

        const allScoresCombined = [
          ...(mrRes.data || []),
          ...(scRes.data || []),
          ...(taRes.data || []),
          ...(historicalScores || [])
        ];

        // Collect available historical months from client scores
        const monthsSet = new Set<string>(availableMonths);
        monthsSet.add(currentMonthKey);
        allScoresCombined.forEach((r: any) => {
          const raw = r.submitted_at || r.created_at || r.date;
          if (raw) {
            const mk = getMonthKey(raw);
            if (mk && /^\d{4}-\d{2}$/.test(mk)) monthsSet.add(mk);
          }
        });
        setAvailableMonths(Array.from(monthsSet).sort().reverse());

        // Run standardized monthly leaderboard calculation engine
        const computed = calculateMonthlyLeaderboard(candidatesPool, allScoresCombined, selectedMonth);

        computed.forEach((c) => {
          const isCurrentUser = Boolean(user && user.uid === c.id);
          const existing = userMap.get(c.id);

          // Exclude zero activity users in fallback
          if (c.totalPoints === 0 && c.modulesCompleted === 0) return;

          if (!existing || (c.totalPoints >= existing.totalPoints && c.modulesCompleted >= existing.modulesCompleted)) {
            userMap.set(c.id, {
              ...c,
              isCurrentUser
            });
          }
        });
      } catch (sbErr) {
        console.warn("Client-side fallback query note:", sbErr);
      }

      // 3. Ensure current user profile is up-to-date if present in leaderboard
      if (user) {
        const curUserEntry = userMap.get(user.uid);
        if (curUserEntry) {
          curUserEntry.isCurrentUser = true;
          if (candidateName && candidateName !== "IELTS Candidate") curUserEntry.name = candidateName;
          if (candidateAvatar) curUserEntry.avatar = candidateAvatar;
          if (equippedCrown) curUserEntry.equippedCrown = equippedCrown;
        }
      }

      // 4. Sort with Official Multi-Tier Business Logic & exclude zero-activity users:
      // Primary: Total Points desc
      // 1st Tie-Breaker: Higher Average Band Score (raw)
      // 2nd Tie-Breaker: Higher Modules Completed
      // 3rd Tie-Breaker: Earlier Achievement (timestamp)
      const list = Array.from(userMap.values()).filter(
        u => u.totalPoints > 0 || u.modulesCompleted > 0
      );
      list.sort((a, b) => {
        if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
        if (b.rawAverageBand !== a.rawAverageBand) return b.rawAverageBand - a.rawAverageBand;
        if (b.modulesCompleted !== a.modulesCompleted) return b.modulesCompleted - a.modulesCompleted;
        if (a.lastUpdatedAt && b.lastUpdatedAt && a.lastUpdatedAt !== b.lastUpdatedAt) {
          return a.lastUpdatedAt - b.lastUpdatedAt;
        }
        return 0;
      });

      // Assign sequential ranks
      list.forEach((u, idx) => {
        u.rank = idx + 1;
      });

      setLeaderboardUsers(list);
    } catch (err) {
      console.error("Error calculating monthly leaderboard:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Mount Realtime listeners for Supabase tables
  useEffect(() => {
    fetchMonthlyLeaderboard();

    let channel: any = null;
    try {
      channel = supabase
        .channel(`monthly_leaderboard_sync_${selectedMonth}`)
        .on("postgres_changes", { event: "*", schema: "public", table: "mock_results" }, () => {
          fetchMonthlyLeaderboard();
        })
        .on("postgres_changes", { event: "*", schema: "public", table: "scores" }, () => {
          fetchMonthlyLeaderboard();
        })
        .on("postgres_changes", { event: "*", schema: "public", table: "test_attempts" }, () => {
          fetchMonthlyLeaderboard();
        })
        .on("postgres_changes", { event: "*", schema: "public", table: "profiles" }, () => {
          fetchMonthlyLeaderboard();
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
  }, [selectedMonth, user, candidateName, candidateAvatar, equippedCrown, targetBand, historicalScores]);

  // Filter users by search query
  const filteredUsers = useMemo(() => {
    if (!searchQuery.trim()) return leaderboardUsers;
    const q = searchQuery.toLowerCase().trim();
    return leaderboardUsers.filter(u => 
      u.name.toLowerCase().includes(q)
    );
  }, [leaderboardUsers, searchQuery]);

  // Current user's standing
  const currentUserStanding = useMemo(() => {
    return leaderboardUsers.find(u => u.isCurrentUser);
  }, [leaderboardUsers]);

  return (
    <div className="space-y-6 text-left animate-fade-in pb-12 font-sans">
      
      {/* TOP USER PROFILE & MONTH SELECTOR BAR */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5">
        
        {/* User Profile & Rank */}
        <div className="flex items-center space-x-4">
          <ProfileAvatarWithCrown
            equippedCrown={(currentUserStanding?.equippedCrown ?? equippedCrown) as any}
            name={currentUserStanding?.name ?? candidateName}
            photoURL={currentUserStanding?.avatar ?? candidateAvatar}
            size="lg"
          />
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-mono font-black px-2.5 py-0.5 rounded-lg bg-blue-600 text-white shadow-2xs">
                RANK #{currentUserStanding?.rank ?? "-"}
              </span>
              <h2 className="font-extrabold text-base sm:text-lg text-slate-900 dark:text-white font-serif">
                {currentUserStanding?.name ?? candidateName}
              </h2>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400 mt-1">
              <span>{currentUserStanding?.plan || "Candidate"}</span>
              {currentUserStanding && (
                <>
                  <span>•</span>
                  <span className="font-bold text-blue-600 dark:text-blue-400">{currentUserStanding.totalPoints} pts</span>
                  <span>•</span>
                  <span className="font-bold text-slate-700 dark:text-slate-300">Band {formatIeltsBand(currentUserStanding.displayedAverageBand)}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Quick Stats + Month Selector & Actions */}
        <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
          {/* Quick Metrics */}
          {currentUserStanding && (
            <div className="hidden sm:flex items-center space-x-2 bg-slate-50 dark:bg-slate-800/60 px-3 py-2 rounded-2xl border border-slate-200/80 dark:border-slate-700 text-xs font-mono">
              <div className="text-center px-2">
                <span className="text-[10px] text-slate-400 block uppercase">Points</span>
                <span className="font-black text-blue-600 dark:text-blue-400">{currentUserStanding.totalPoints}</span>
              </div>
              <div className="h-6 w-px bg-slate-200 dark:bg-slate-700" />
              <div className="text-center px-2">
                <span className="text-[10px] text-slate-400 block uppercase">Avg Band</span>
                <span className="font-bold text-slate-900 dark:text-white">{formatIeltsBand(currentUserStanding.displayedAverageBand)}</span>
              </div>
              <div className="h-6 w-px bg-slate-200 dark:bg-slate-700" />
              <div className="text-center px-2">
                <span className="text-[10px] text-slate-400 block uppercase">Modules</span>
                <span className="font-bold text-slate-900 dark:text-white">{currentUserStanding.modulesCompleted}</span>
              </div>
            </div>
          )}

          {/* Select Month Dropdown */}
          <div className="relative">
            <div className="flex items-center space-x-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl px-3 py-2 text-xs font-mono">
              <Calendar className="h-3.5 w-3.5 text-slate-500 shrink-0" />
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="appearance-none bg-transparent pr-6 text-xs font-mono font-bold text-slate-800 dark:text-slate-100 cursor-pointer focus:outline-hidden"
              >
                {availableMonths.map((m) => (
                  <option key={m} value={m} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                    {getMonthDisplayName(m)}
                  </option>
                ))}
              </select>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Sync Button */}
          <button
            onClick={fetchMonthlyLeaderboard}
            disabled={refreshing}
            className="p-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition cursor-pointer border border-slate-200/80 dark:border-slate-700"
            title="Refresh Leaderboard"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin text-blue-600" : ""}`} />
          </button>
        </div>

      </div>

      {/* SEARCH & FILTERS BAR */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search candidate scholar..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white placeholder-slate-400"
          />
        </div>

        <div className="flex items-center space-x-2 text-xs font-mono text-slate-500 dark:text-slate-400 w-full sm:w-auto justify-end">
          <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            {filteredUsers.length} Candidates Ranked
          </span>
        </div>
      </div>

      {/* LOADING STATE */}
      {loading ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 border border-slate-200/80 dark:border-slate-800 text-center space-y-4">
          <Loader2 className="h-8 w-8 text-blue-600 dark:text-blue-400 animate-spin mx-auto" />
          <p className="text-xs font-bold text-slate-700 dark:text-slate-300 font-mono">
            Calculating monthly candidate rankings using official IELTS band scoring rules...
          </p>
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 border border-slate-200/80 dark:border-slate-800 text-center space-y-4">
          <Users className="h-10 w-10 text-blue-600 dark:text-blue-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white font-serif">
            No Candidates Found For {getMonthDisplayName(selectedMonth)}
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            {searchQuery 
              ? `No candidates match "${searchQuery}". Try clearing your search filter.` 
              : "Be the first registered candidate to complete an IELTS module test this month and take the #1 spot!"}
          </p>
          <button
            onClick={() => onSelectModule?.("full-mock", 1)}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold text-xs shadow hover:bg-blue-700 transition cursor-pointer"
          >
            Start Test Now
          </button>
        </div>
      ) : (
        <>
          {/* TOP 3 PODIUM CARDS (Only shown when not searching) */}
          {!searchQuery && filteredUsers.length >= 2 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              
              {/* 2ND PLACE PODIUM */}
              {filteredUsers[1] && (
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col items-center text-center space-y-3.5 relative overflow-hidden order-2 md:order-1 mt-0 md:mt-4">
                  <div className="absolute top-0 inset-x-0 h-1.5 bg-sky-500 dark:bg-sky-600" />
                  
                  <span className="px-3 py-1 rounded-full text-[10px] font-mono font-black bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
                    RANK #2 • SILVER SCHOLAR
                  </span>

                  <ProfileAvatarWithCrown
                    equippedCrown={filteredUsers[1].equippedCrown as any}
                    name={filteredUsers[1].name}
                    photoURL={filteredUsers[1].avatar}
                    size="lg"
                  />

                  <div>
                    <div className="font-extrabold text-sm text-slate-900 dark:text-white font-serif flex items-center justify-center gap-1.5">
                      <span>{filteredUsers[1].name}</span>
                      {filteredUsers[1].isCurrentUser && (
                        <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-blue-600 text-white">YOU</span>
                      )}
                    </div>
                    <div className="text-[11px] font-mono font-bold text-blue-600 dark:text-blue-400 mt-0.5">
                      {filteredUsers[1].plan || "Verified Scholar"}
                    </div>
                  </div>

                  <div className="w-full bg-slate-50 dark:bg-slate-850/80 rounded-2xl p-3 grid grid-cols-3 gap-2 text-center border border-slate-150 dark:border-slate-800">
                    <div>
                      <div className="text-[9px] font-mono text-slate-400 uppercase">Points</div>
                      <div className="font-mono font-black text-xs text-blue-700 dark:text-blue-300">
                        {filteredUsers[1].totalPoints} pts
                      </div>
                    </div>
                    <div>
                      <div className="text-[9px] font-mono text-slate-400 uppercase">
                        Avg ({filteredUsers[1].modulesCompleted} {filteredUsers[1].modulesCompleted === 1 ? "mod" : "mods"})
                      </div>
                      <div className="font-mono font-bold text-xs text-slate-900 dark:text-white">
                        Band {formatIeltsBand(filteredUsers[1].displayedAverageBand)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[9px] font-mono text-slate-400 uppercase">Modules</div>
                      <div className="font-mono font-bold text-xs text-slate-700 dark:text-slate-300">
                        {filteredUsers[1].modulesCompleted}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 1ST PLACE PODIUM - CHAMPION HIGHLIGHT */}
              {filteredUsers[0] && (
                <div className="bg-gradient-to-b from-blue-600/10 via-blue-500/5 to-white dark:to-slate-900 rounded-3xl p-6 border-2 border-blue-600/70 dark:border-blue-400/60 shadow-lg flex flex-col items-center text-center space-y-3.5 relative overflow-hidden order-1 md:order-2 scale-100 md:scale-105 z-10">
                  <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-amber-400 via-blue-600 to-indigo-700" />
                  
                  <div className="flex items-center space-x-1.5 px-3.5 py-1 rounded-full text-[10px] font-mono font-black bg-blue-600 text-white shadow-xs">
                    <Trophy className="h-3.5 w-3.5 text-amber-300" />
                    <span>RANK #1 • MONTHLY CHAMPION</span>
                  </div>

                  <ProfileAvatarWithCrown
                    equippedCrown={filteredUsers[0].equippedCrown as any}
                    name={filteredUsers[0].name}
                    photoURL={filteredUsers[0].avatar}
                    size="lg"
                  />

                  <div>
                    <div className="font-black text-base text-slate-900 dark:text-white font-serif flex items-center justify-center gap-1.5">
                      <span>{filteredUsers[0].name}</span>
                      {filteredUsers[0].isCurrentUser && (
                        <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-blue-600 text-white">YOU</span>
                      )}
                    </div>
                    <div className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400 mt-0.5">
                      Top Monthly Performer
                    </div>
                  </div>

                  <div className="w-full bg-blue-100/70 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/80 rounded-2xl p-3.5 grid grid-cols-3 gap-2 text-center">
                    <div>
                      <div className="text-[9px] font-mono text-blue-900/60 dark:text-blue-300/60 uppercase font-bold">Points</div>
                      <div className="font-mono font-black text-sm text-blue-950 dark:text-white">
                        {filteredUsers[0].totalPoints} pts
                      </div>
                    </div>
                    <div>
                      <div className="text-[9px] font-mono text-blue-900/60 dark:text-blue-300/60 uppercase font-bold">
                        Avg ({filteredUsers[0].modulesCompleted} {filteredUsers[0].modulesCompleted === 1 ? "mod" : "mods"})
                      </div>
                      <div className="font-mono font-black text-sm text-blue-700 dark:text-sky-300">
                        Band {formatIeltsBand(filteredUsers[0].displayedAverageBand)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[9px] font-mono text-blue-900/60 dark:text-blue-300/60 uppercase font-bold">Modules</div>
                      <div className="font-mono font-black text-sm text-indigo-700 dark:text-indigo-300">
                        {filteredUsers[0].modulesCompleted}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 3RD PLACE PODIUM */}
              {filteredUsers[2] && (
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col items-center text-center space-y-3.5 relative overflow-hidden order-3 md:order-3 mt-0 md:mt-4">
                  <div className="absolute top-0 inset-x-0 h-1.5 bg-indigo-500 dark:bg-indigo-600" />
                  
                  <span className="px-3 py-1 rounded-full text-[10px] font-mono font-black bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                    RANK #3 • BRONZE SCHOLAR
                  </span>

                  <ProfileAvatarWithCrown
                    equippedCrown={filteredUsers[2].equippedCrown as any}
                    name={filteredUsers[2].name}
                    photoURL={filteredUsers[2].avatar}
                    size="lg"
                  />

                  <div>
                    <div className="font-extrabold text-sm text-slate-900 dark:text-white font-serif flex items-center justify-center gap-1.5">
                      <span>{filteredUsers[2].name}</span>
                      {filteredUsers[2].isCurrentUser && (
                        <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-blue-600 text-white">YOU</span>
                      )}
                    </div>
                    <div className="text-[11px] font-mono font-bold text-indigo-600 dark:text-indigo-400 mt-0.5">
                      {filteredUsers[2].plan || "Active Scholar"}
                    </div>
                  </div>

                  <div className="w-full bg-slate-50 dark:bg-slate-850/80 rounded-2xl p-3 grid grid-cols-3 gap-2 text-center border border-slate-150 dark:border-slate-800">
                    <div>
                      <div className="text-[9px] font-mono text-slate-400 uppercase">Points</div>
                      <div className="font-mono font-black text-xs text-indigo-600 dark:text-indigo-400">
                        {filteredUsers[2].totalPoints} pts
                      </div>
                    </div>
                    <div>
                      <div className="text-[9px] font-mono text-slate-400 uppercase">
                        Avg ({filteredUsers[2].modulesCompleted} {filteredUsers[2].modulesCompleted === 1 ? "mod" : "mods"})
                      </div>
                      <div className="font-mono font-bold text-xs text-slate-900 dark:text-white">
                        Band {formatIeltsBand(filteredUsers[2].displayedAverageBand)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[9px] font-mono text-slate-400 uppercase">Modules</div>
                      <div className="font-mono font-bold text-xs text-slate-700 dark:text-slate-300">
                        {filteredUsers[2].modulesCompleted}
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </div>
          )}

          {/* MAIN LEADERBOARD TABLE */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
              <h3 className="font-serif font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
                <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <span>{getMonthDisplayName(selectedMonth)} Standings</span>
              </h3>
              <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-blue-50 dark:bg-blue-950/80 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800 w-fit">
                {filteredUsers.length} SCHOLARS
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[10px] font-mono uppercase tracking-wider text-slate-400 bg-slate-50/50 dark:bg-slate-850">
                    <th className="py-3 px-4">Rank</th>
                    <th className="py-3 px-4">Candidate Scholar</th>
                    <th className="py-3 px-4">Equipped Crown</th>
                    <th className="py-3 px-4 text-center">Modules</th>
                    <th className="py-3 px-4 text-center">Tests</th>
                    <th className="py-3 px-4 text-center">Avg Band (Completed Modules)</th>
                    <th className="py-3 px-4 text-right">Total Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
                  {filteredUsers.map((candidate) => {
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
                                ? "bg-amber-400 text-slate-950 font-black shadow-amber-200/50"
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
                              equippedCrown={candidate.equippedCrown as any}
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
                            <span className="text-slate-400 font-normal">No Crown</span>
                          )}
                        </td>

                        {/* Modules Completed */}
                        <td className="py-4 px-4 text-center font-mono font-bold text-slate-700 dark:text-slate-300">
                          {candidate.modulesCompleted}
                        </td>

                        {/* Tests Completed */}
                        <td className="py-4 px-4 text-center font-mono text-slate-500 dark:text-slate-400">
                          {candidate.testsCompleted}
                        </td>

                        {/* Average Band: Avg Band (X modules) */}
                        <td className="py-4 px-4 text-center font-mono">
                          <span className="font-extrabold text-xs text-blue-800 dark:text-blue-300 block">
                            Band {formatIeltsBand(candidate.displayedAverageBand)}
                          </span>
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-sans block">
                            Avg Band ({candidate.modulesCompleted} {candidate.modulesCompleted === 1 ? "module" : "modules"})
                          </span>
                        </td>

                        {/* Total Points (Primary Ranking Metric) */}
                        <td className="py-4 px-4 text-right font-mono font-extrabold text-sm">
                          <span className={candidate.rank === 1 ? "text-amber-500 font-black text-base" : "text-slate-900 dark:text-white"}>
                            {candidate.totalPoints} pts
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* SCORING RULES MODAL */}
      {showScoringRulesModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 select-none">
          <div className="max-w-xl w-full bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center space-x-2.5">
                <div className="h-9 w-9 rounded-2xl bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                  <Trophy className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-serif font-black text-lg text-slate-900 dark:text-white">
                    Official Scoring & Ranking Logic
                  </h3>
                  <p className="text-[11px] text-slate-500">IELTS Monthly Leaderboard Rules</p>
                </div>
              </div>
              <button
                onClick={() => setShowScoringRulesModal(false)}
                className="h-8 w-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              <div className="p-3.5 rounded-2xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200/80 dark:border-blue-900/60 space-y-1">
                <div className="font-bold text-blue-900 dark:text-blue-200 flex items-center gap-1.5">
                  <Star className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                  <span>1. Total Points = Primary Ranking</span>
                </div>
                <p>
                  1 IELTS band score equals 1 leaderboard point (e.g. Listening 8.0 = 8 points, Reading 7.5 = 7.5 points). Total points is the sum of all valid module band scores earned during that calendar month. Higher Total Points = Higher Rank!
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Target className="h-3.5 w-3.5 text-indigo-500" />
                  <span>2. Average Band Calculation & Rounding</span>
                </div>
                <p>
                  Average Band is calculated from total points divided by the number of completed modules: <code className="font-mono font-bold bg-white dark:bg-slate-900 px-1 py-0.5 rounded border border-slate-300 dark:border-slate-600">Total Points / Modules Completed</code>. If a candidate completed all 4 modules, this equals the overall band; for fewer modules it represents the true average across completed modules.
                </p>
                <p className="pt-1">
                  <strong>Official Rounding Rule:</strong>
                </p>
                <ul className="list-disc list-inside space-y-0.5 pl-1 font-mono text-[11px]">
                  <li>Decimal &lt; .25 &rarr; round DOWN to nearest whole band (e.g. 7.20 &rarr; 7.0)</li>
                  <li>Decimal .25 to &lt; .75 &rarr; round to .5 (e.g. 7.25, 7.30, 7.50, 7.74 &rarr; 7.5)</li>
                  <li>Decimal &gt;= .75 &rarr; round UP to next whole band (e.g. 7.75, 7.78 &rarr; 8.0)</li>
                </ul>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5 text-sky-500" />
                  <span>3. Full Mock vs. Individual Modules</span>
                </div>
                <p>
                  A Full Mock test contains 4 modules (Listening, Reading, Writing, Speaking). All 4 module scores individually contribute to Total Points and Average Band (+4 modules, +1 test completed).
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Award className="h-3.5 w-3.5 text-amber-500" />
                  <span>4. Multi-Tier Tie-Breaker Hierarchy</span>
                </div>
                <p>If two users have the exact same Total Points:</p>
                <ol className="list-decimal list-inside space-y-0.5 pl-1 font-mono text-[11px]">
                  <li><strong>1st Tie-Breaker:</strong> Higher Average Band Score</li>
                  <li><strong>2nd Tie-Breaker:</strong> Higher number of completed valid modules</li>
                  <li><strong>3rd Tie-Breaker:</strong> Earlier achievement timestamp</li>
                </ol>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setShowScoringRulesModal(false)}
                className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-xs hover:bg-blue-700 transition cursor-pointer"
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
