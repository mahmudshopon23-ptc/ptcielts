/**
 * Leaderboard Scoring & IELTS Band Calculation Engine
 * 
 * Rules:
 * 1. 1 IELTS band score = equivalent number of leaderboard points (e.g. 7.5 band = 7.5 pts).
 * 2. Total Points = Sum of all valid module band scores earned during that month.
 * 3. Primary Ranking = Higher Total Points = Higher Rank.
 * 4. Average Band = Total Points / 4 (Since IELTS always has 4 modules: Listening, Reading, Writing, Speaking). 1 Band = 1 Point.
 * 5. IELTS Band Rounding (Valid values: 1.0 to 9.0 in 0.5 increments):
 *    - Decimal portion < 0.25 -> round DOWN to nearest whole band (e.g. 7.10 -> 7.0, 7.20 -> 7.0)
 *    - Decimal portion >= 0.25 and < 0.75 -> round to .5 (e.g. 7.25 -> 7.5, 7.50 -> 7.5, 7.74 -> 7.5)
 *    - Decimal portion >= 0.75 -> round UP to next whole band (e.g. 7.75 -> 8.0, 7.78 -> 8.0, 8.25 -> 8.5)
 * 6. Tie-breakers:
 *    - 1st: Higher Average Band Score (using raw average for precision)
 *    - 2nd: Higher number of completed valid modules
 *    - 3rd: Earlier achievement (timestamp)
 */

export interface ValidModuleScore {
  attemptId: string;
  userId: string;
  userEmail?: string;
  module: "Listening" | "Reading" | "Writing" | "Speaking" | string;
  band: number;
  testId?: string | number;
  testName?: string;
  isFullMock?: boolean;
  fullMockId?: string | number;
  submittedAt: number; // timestamp in ms
}

export interface MonthlyLeaderboardUser {
  id: string;
  name: string;
  email?: string;
  avatar?: string | null;
  equippedCrown?: string | null;
  targetBand?: string;
  plan?: string;
  month: string; // "YYYY-MM"
  totalPoints: number; // Sum of module band scores
  modulesCompleted: number; // Count of valid modules
  testsCompleted: number; // Count of tests (Full Mock = 1 test, Individual Module = 1 test)
  rawAverageBand: number; // Precise mathematical average
  displayedAverageBand: number; // Rounded to IELTS 0.5 band
  lastUpdatedAt: number; // Timestamp of latest test
  isCurrentUser?: boolean;
  rank?: number;
}

/**
 * Convert a raw numerical average into an IELTS-style rounded band score.
 * 
 * Rounding Logic:
 * - If decimal portion < 0.25 -> round DOWN to nearest whole band.
 * - If decimal portion is 0.25 to < 0.75 -> round to 0.5.
 * - If decimal portion >= 0.75 -> round UP to next whole band.
 */
export function roundToIeltsBand(rawAverage: number): number {
  if (isNaN(rawAverage) || rawAverage <= 0) return 0.0;
  
  const clamped = Math.max(0, Math.min(9, rawAverage));
  const floor = Math.floor(clamped);
  // Mitigate floating point inaccuracies (e.g. 0.749999999999999)
  const decimal = parseFloat((clamped - floor).toFixed(4));

  if (decimal < 0.25) {
    return floor;
  } else if (decimal < 0.75) {
    return floor + 0.5;
  } else {
    return Math.min(9, floor + 1.0);
  }
}

/**
 * Format band score nicely with 1 decimal place (e.g. "7.5", "8.0")
 */
export function formatIeltsBand(band: number): string {
  if (isNaN(band) || band <= 0) return "0.0";
  return band.toFixed(1);
}

/**
 * Format date to YYYY-MM key
 */
export function getMonthKey(date: Date | string | number = new Date()): string {
  const d = new Date(date);
  if (isNaN(d.getTime())) {
    const fallback = new Date();
    return `${fallback.getFullYear()}-${String(fallback.getMonth() + 1).padStart(2, "0")}`;
  }
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

/**
 * Return human-readable month display name (e.g., "September 2026")
 */
export function getMonthDisplayName(monthKey: string): string {
  if (!monthKey || !monthKey.includes("-")) {
    return new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" });
  }
  const [yearStr, monthStr] = monthKey.split("-");
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10) - 1;
  const d = new Date(year, month, 1);
  return d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

/**
 * Parse timestamp safely from different potential date fields
 */
export function parseRecordTimestamp(record: any): number {
  if (!record) return 0;
  const raw = record.submitted_at || record.created_at || record.date || record.submittedAt;
  if (!raw) return 0;
  if (typeof raw === "number") return raw;
  const parsed = new Date(raw).getTime();
  return isNaN(parsed) ? 0 : parsed;
}

/**
 * Extract clean numeric band score from any format (number or string like "7.5", "Band 7.5")
 */
export function parseBandScore(val: any): number {
  if (typeof val === "number" && !isNaN(val)) {
    return Math.max(0, Math.min(9, val));
  }
  if (!val) return 0;
  const str = String(val).replace(/[^0-9.]/g, "");
  const num = parseFloat(str);
  return isNaN(num) ? 0 : Math.max(0, Math.min(9, num));
}

/**
 * Core Leaderboard Ranking Engine
 * 
 * Aggregates candidate module tests for a given month, calculates Total Points and Average Band,
 * and sorts candidates according to the multi-tier rules:
 * 1. Higher Total Points
 * 2. Higher Average Band (raw)
 * 3. Higher Modules Completed
 * 4. Earlier Achievement Timestamp
 */
export function calculateMonthlyLeaderboard(
  candidates: Array<{
    id: string;
    name: string;
    email?: string;
    avatar?: string | null;
    equippedCrown?: string | null;
    targetBand?: string;
    plan?: string;
  }>,
  allRecords: any[],
  targetMonthKey: string = getMonthKey()
): MonthlyLeaderboardUser[] {
  // Deduplication map to prevent double-counting across different tables (e.g. mock_results & scores)
  const processedAttempts = new Set<string>();
  const userScoresMap = new Map<string, ValidModuleScore[]>();

  // Helper to get or init user score list
  const getUserScoresList = (userId: string, email?: string): ValidModuleScore[] => {
    const key = userId || (email ? email.toLowerCase() : "");
    if (!userScoresMap.has(key)) {
      userScoresMap.set(key, []);
    }
    return userScoresMap.get(key)!;
  };

  // 1. Process all raw records
  for (const r of allRecords) {
    if (!r) continue;

    const t = parseRecordTimestamp(r);
    if (!t || t <= 0) continue;

    // Check if record belongs to target calendar month
    const recordMonth = getMonthKey(t);
    if (recordMonth !== targetMonthKey) continue;

    // Validate test status (skip abandoned or incomplete)
    const status = (r.status || "").toLowerCase();
    if (status === "abandoned" || status === "incomplete" || status === "invalid" || status === "draft") {
      continue;
    }

    const userId = r.user_id || r.userId || "";
    const email = (r.email || "").toLowerCase();
    if (!userId && !email) continue;

    const band = parseBandScore(r.band || r.band_score || r.bandScore);
    if (band <= 0) continue; // Skip zero or invalid bands

    // Determine module & full mock status
    const rawModule = (r.module || r.attempt_type || r.test_name || r.testName || "").toLowerCase();
    let moduleName = "Reading";
    if (rawModule.includes("listen")) moduleName = "Listening";
    else if (rawModule.includes("read")) moduleName = "Reading";
    else if (rawModule.includes("writ")) moduleName = "Writing";
    else if (rawModule.includes("speak")) moduleName = "Speaking";

    const isFullMock = rawModule.includes("full-mock") || rawModule.includes("full mock") || Boolean(r.full_mock_id);
    const testId = r.test_id || r.testId || r.attempt_id || r.id || 1;
    const fullMockId = r.full_mock_id || (isFullMock ? testId : undefined);

    // Create unique attempt key for idempotency
    // If attempt_id exists, use attempt_id + module. Otherwise use userId + module + timestamp rounded to minute
    const attemptKey = r.attempt_id 
      ? `att_${r.attempt_id}_${moduleName}`
      : r.id 
      ? `rec_${r.id}_${moduleName}`
      : `ts_${userId || email}_${moduleName}_${Math.floor(t / 60000)}`;

    if (processedAttempts.has(attemptKey)) {
      continue; // Duplicate prevention
    }
    processedAttempts.add(attemptKey);

    const userList = getUserScoresList(userId, email);
    userList.push({
      attemptId: attemptKey,
      userId,
      userEmail: email,
      module: moduleName,
      band,
      testId,
      testName: r.test_name || r.testName || `${moduleName} Test`,
      isFullMock,
      fullMockId,
      submittedAt: t
    });
  }

  // 2. Build candidate leaderboard entries
  const userMap = new Map<string, MonthlyLeaderboardUser>();

  // Add all registered candidates
  for (const c of candidates) {
    if (!c.id && !c.email) continue;
    const key = c.id || (c.email ? c.email.toLowerCase() : "");

    // Get user scores
    const scores = [
      ...(userScoresMap.get(c.id) || []),
      ...(c.email ? (userScoresMap.get(c.email.toLowerCase()) || []) : [])
    ];

    // Remove duplicates if candidate has scores keyed under both id and email
    const uniqueScores: ValidModuleScore[] = [];
    const seenAttempt = new Set<string>();
    for (const s of scores) {
      if (!seenAttempt.has(s.attemptId)) {
        seenAttempt.add(s.attemptId);
        uniqueScores.push(s);
      }
    }

    // Calculate Total Points: Sum of all valid module band scores
    const totalPoints = parseFloat(
      uniqueScores.reduce((acc, curr) => acc + curr.band, 0).toFixed(1)
    );

    const modulesCompleted = uniqueScores.length;

    // Calculate unique tests completed:
    // If individual modules, each is 1 test. If full mock, groups by fullMockId.
    const fullMockIds = new Set<any>();
    let standaloneTestsCount = 0;
    for (const s of uniqueScores) {
      if (s.isFullMock && s.fullMockId) {
        fullMockIds.add(s.fullMockId);
      } else {
        standaloneTestsCount += 1;
      }
    }
    const testsCompleted = standaloneTestsCount + fullMockIds.size;

    // Calculate Raw Average Band: Divide by modules completed (or 0 if none)
    // If user completed all 4 modules, this equals the true overall band; for fewer modules it is the average of completed modules.
    const rawAverageBand = modulesCompleted > 0
      ? parseFloat((totalPoints / modulesCompleted).toFixed(4))
      : 0.0;

    // Convert raw average to valid IELTS band (rounded according to IELTS rules)
    const displayedAverageBand = roundToIeltsBand(rawAverageBand);

    // Find latest submission timestamp
    const lastUpdatedAt = uniqueScores.length > 0
      ? Math.max(...uniqueScores.map(s => s.submittedAt))
      : 0;

    userMap.set(key, {
      id: c.id,
      name: c.name || "IELTS Candidate",
      avatar: c.avatar || null,
      equippedCrown: c.equippedCrown || null,
      targetBand: c.targetBand || "7.5",
      plan: c.plan || "Free Candidate",
      month: targetMonthKey,
      totalPoints,
      modulesCompleted,
      testsCompleted,
      rawAverageBand,
      displayedAverageBand,
      lastUpdatedAt
    });
  }

  // 3. Exclude zero-point users (months where a user has totalPoints = 0, modulesCompleted = 0)
  // An empty month should show the "No Candidates Found For <month>" state
  const activeCandidates = Array.from(userMap.values()).filter(
    (u) => u.totalPoints > 0 || u.modulesCompleted > 0
  );

  // 4. Sort according to Multi-Tier Tie-Breaker Business Logic:
  // Primary: Higher Total Points = Higher Rank
  // 1st Tie-Breaker: Higher Average Band Score (raw precision)
  // 2nd Tie-Breaker: Higher Modules Completed
  // 3rd Tie-Breaker: Earlier Achievement Timestamp (lastUpdatedAt)
  activeCandidates.sort((a, b) => {
    // 1. Primary ranking: Total Points desc
    if (b.totalPoints !== a.totalPoints) {
      return b.totalPoints - a.totalPoints;
    }
    // 2. 1st Tie-Breaker: Raw Average Band desc
    if (b.rawAverageBand !== a.rawAverageBand) {
      return b.rawAverageBand - a.rawAverageBand;
    }
    // 3. 2nd Tie-Breaker: Modules completed desc
    if (b.modulesCompleted !== a.modulesCompleted) {
      return b.modulesCompleted - a.modulesCompleted;
    }
    // 4. 3rd Tie-Breaker: Earlier achievement (asc)
    if (a.lastUpdatedAt && b.lastUpdatedAt && a.lastUpdatedAt !== b.lastUpdatedAt) {
      return a.lastUpdatedAt - b.lastUpdatedAt;
    }
    return 0;
  });

  // Assign sequential ranks (1-indexed)
  activeCandidates.forEach((u, idx) => {
    u.rank = idx + 1;
  });

  return activeCandidates;
}
