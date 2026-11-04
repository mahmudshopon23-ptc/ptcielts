import { supabase } from "../lib/supabase";
import { getListeningTestDuration } from "../data/listeningData";

export interface MockResult {
  id?: string;
  user_id: string;
  email?: string;
  module: "Listening" | "Reading" | "Writing" | "Speaking" | "FullMock";
  score: number;
  band: string;
  testName?: string;
  submitted_at?: string;
  perc?: number;
  attempt_type?: "individual" | "full_mock";
  test_id?: number;
  full_mock_id?: number;
}

export interface ProgressData {
  testId: number;
  attemptType?: "individual" | "full_mock";
  module?: string;
  fullMockId?: number | null;
  answers: Record<string, string>;
  flags: Record<string, boolean>;
  highlights: any[];
  qHighlights: any[];
  timeLeft: number;
  elapsedTime: number;
  isSubmitted: boolean;
  isSimulated: boolean;
}

/**
 * Checks if an ID is a valid Supabase Auth UUID (not a guest identifier).
 */
export function isSupabaseUuid(id?: string | null): boolean {
  if (!id) return false;
  if (id === "guest_user" || id.startsWith("ptc_guest_") || id.startsWith("guest_")) return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
}

/**
 * Checks if there is an active Supabase Auth session matching this user ID.
 * Direct writes to tables with RLS (e.g. progress, mock_results, test_attempts)
 * will fail if the client session does not match auth.uid().
 */
async function canAccessSupabaseAsUser(userId?: string | null): Promise<boolean> {
  if (!isSupabaseUuid(userId)) return false;
  try {
    const { data: { session } } = await supabase.auth.getSession();
    return Boolean(session?.user && session.user.id === userId);
  } catch {
    return false;
  }
}

export const resultsService = {
  /**
   * Save a completed mock test module result
   */
  async saveMockResult(result: MockResult): Promise<boolean> {
    const userEmail = result.email || localStorage.getItem("ielts_local_user_email") || "";
    const testTitle = result.testName || `IELTS Academic - ${result.module} Practice`;
    const dateStr = result.submitted_at 
      ? new Date(result.submitted_at).toLocaleDateString()
      : new Date().toLocaleDateString();

    const attemptType = result.attempt_type || "individual";
    const moduleName = result.module || "Listening";
    const testId = result.test_id || 1;
    const isRealAuth = await canAccessSupabaseAsUser(result.user_id);

    // 1. Save to LocalStorage fallback / cache
    try {
      const localScoresStr = localStorage.getItem("ielts_local_scores") || "[]";
      const localScores = JSON.parse(localScoresStr);
      const isDup = localScores.some(
        (cs: any) => cs.testName === testTitle && cs.date === dateStr && cs.correct === result.score && cs.attemptType === attemptType
      );
      if (!isDup) {
        localScores.push({
          testName: testTitle,
          date: dateStr,
          correct: result.score,
          band: String(result.band),
          perc: result.perc ?? Math.round((result.score / 40) * 100),
          attemptType,
          testId
        });
        localStorage.setItem("ielts_local_scores", JSON.stringify(localScores));
      }
    } catch (e) {
      console.error("LocalStorage save score error:", e);
    }

    // 2. Save to Express backend server store for backup (for authenticated users)
    try {
      let token = "";
      try {
        const { data: sData } = await supabase.auth.getSession();
        token = sData?.session?.access_token || "";
      } catch (_) {}

      if (token && isRealAuth) {
        await fetch("/api/supabase/score", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({
            userId: result.user_id,
            email: userEmail,
            testName: testTitle,
            date: dateStr,
            correct: result.score,
            band: String(result.band),
            perc: result.perc ?? Math.round((result.score / 40) * 100),
            attemptType,
            testId,
            fullMockId: result.full_mock_id || null
          })
        });
      }
    } catch (err) {
      // Background endpoint error logging
      console.error("Express server backup score endpoint error:", err);
    }

    // 3. Save to Supabase test_attempts and mock_results tables for real signed-in users
    if (isRealAuth) {
      try {
        // First check if an attempt was already recorded (e.g. by server endpoint) within the last 15 seconds
        const fifteenSecAgo = new Date(Date.now() - 15000).toISOString();
        const { data: existingAttempts } = await supabase
          .from("test_attempts")
          .select("id")
          .eq("user_id", result.user_id)
          .eq("module", moduleName.toLowerCase())
          .eq("test_id", testId)
          .gte("submitted_at", fifteenSecAgo)
          .limit(1);

        let attemptId = existingAttempts && existingAttempts.length > 0 ? existingAttempts[0].id : null;
        let insertErr: any = null;

        if (!attemptId) {
          const { data: attemptRow, error: attemptErr } = await supabase
            .from("test_attempts")
            .insert({
              user_id: result.user_id,
              test_id: testId,
              attempt_type: attemptType,
              module: moduleName.toLowerCase(),
              full_mock_id: result.full_mock_id || null,
              status: "submitted",
              score: result.score,
              band: String(result.band),
              submitted_at: result.submitted_at || new Date().toISOString()
            })
            .select("id")
            .maybeSingle();

          insertErr = attemptErr;
          if (attemptErr) {
            console.error("Supabase test_attempts insert error:", attemptErr.message || attemptErr);
          }
          attemptId = attemptRow?.id || null;
        }

        // Insert into mock_results with link to test_attempt
        const { error: mockErr } = await supabase
          .from("mock_results")
          .insert({
            user_id: result.user_id,
            attempt_id: attemptId || null,
            test_id: testId,
            attempt_type: attemptType,
            module: moduleName,
            score: result.score,
            band: parseFloat(result.band) || 0,
            submitted_at: result.submitted_at || new Date().toISOString()
          });

        if (mockErr) {
          console.error("Supabase mock_results insert error:", mockErr.message || mockErr);
        }

        if (insertErr || mockErr) {
          return false;
        }

        return true;
      } catch (err: any) {
        console.error("Supabase result save error:", err?.message || err);
        return false;
      }
    }

    return true;
  },

  /**
   * Fetch all mock test module results for a user
   * Reads from Supabase first for signed-in users, falls back to localStorage for guests
   */
  async getMockResults(userId: string, email?: string): Promise<MockResult[]> {
    const userEmail = email || localStorage.getItem("ielts_local_user_email") || "";
    const isRealAuth = await canAccessSupabaseAsUser(userId);

    // 1. For signed-in users: Query Supabase mock_results table FIRST
    if (isRealAuth) {
      try {
        const { data, error } = await supabase
          .from("mock_results")
          .select("*")
          .eq("user_id", userId)
          .order("submitted_at", { ascending: false });

        if (error) {
          console.error("Supabase mock_results query error:", error.message || error);
        } else if (data) {
          // Map and return Supabase records directly
          return data.map(item => ({
            id: item.id,
            user_id: item.user_id,
            module: item.module,
            score: Number(item.score),
            band: String(item.band),
            submitted_at: item.submitted_at,
            attempt_type: item.attempt_type || "individual",
            test_id: item.test_id,
            testName: item.test_name || (item.module === "FullMock" ? `Academic Full Mock Pack ${item.test_id || 1}` : `IELTS Academic - ${item.module} Practice`),
            perc: typeof item.score === "number" ? Math.round((item.score / 40) * 100) : undefined
          }));
        }
      } catch (err: any) {
        console.error("Supabase mock_results fetch error:", err?.message || err);
      }
    }

    // 2. Fallback to LocalStorage ONLY when there is no signed-in user or if Supabase query failed
    const allResults: MockResult[] = [];
    const seenKeys = new Set<string>();

    try {
      const localScoresStr = localStorage.getItem("ielts_local_scores") || "[]";
      const localScores = JSON.parse(localScoresStr);
      for (const item of localScores) {
        let moduleName: "Listening" | "Reading" | "Writing" | "Speaking" | "FullMock" = "Listening";
        const title = item.testName || "";
        const lowerName = title.toLowerCase();
        if (lowerName.includes("reading")) moduleName = "Reading";
        else if (lowerName.includes("writing")) moduleName = "Writing";
        else if (lowerName.includes("speaking")) moduleName = "Speaking";
        else if (lowerName.includes("full mock")) moduleName = "FullMock";

        const key = `${title}_${item.date}_${item.correct}`;
        if (!seenKeys.has(key)) {
          seenKeys.add(key);
          allResults.push({
            id: `local_${Math.random()}`,
            user_id: userId,
            email: userEmail,
            module: moduleName,
            score: Number(item.correct || 0),
            band: String(item.band || "0"),
            testName: title,
            submitted_at: item.date ? new Date(item.date).toISOString() : new Date().toISOString(),
            attempt_type: item.attemptType || "individual",
            perc: item.perc
          });
        }
      }
    } catch (e) {
      console.error("LocalStorage fallback scores parsing error:", e);
    }

    return allResults;
  },

  /**
   * Save exam state/progress with attempt_type isolation
   */
  async saveProgress(userId: string, progress: ProgressData): Promise<boolean> {
    const userEmail = localStorage.getItem("ielts_local_user_email") || "";
    const attemptType = progress.attemptType || "individual";
    const mod = (progress.module || "reading").toLowerCase();
    const storageKey = `ielts_progress_${attemptType}_${mod}_${progress.testId}_${progress.fullMockId || 0}`;
    const isRealAuth = await canAccessSupabaseAsUser(userId);

    // LocalStorage save for fallback/cache
    try {
      localStorage.setItem(storageKey, JSON.stringify(progress));
    } catch (e) {
      console.error("LocalStorage save progress error:", e);
    }

    // Save to Express server endpoint
    try {
      await fetch("/api/supabase/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          email: userEmail,
          testId: progress.testId,
          attemptType,
          module: mod,
          fullMockId: progress.fullMockId || null,
          answers: progress.answers,
          flags: progress.flags,
          highlights: progress.highlights,
          qHighlights: progress.qHighlights,
          timeLeft: progress.timeLeft,
          elapsedTime: progress.elapsedTime,
          isSubmitted: progress.isSubmitted,
          isSimulated: progress.isSimulated
        })
      });
    } catch (err) {
      console.error("Express progress save error:", err);
    }

    // Save to Supabase progress table for signed-in users
    if (isRealAuth) {
      try {
        const { error } = await supabase
          .from("progress")
          .upsert({
            user_id: userId,
            test_id: Number(progress.testId),
            attempt_type: attemptType,
            module: mod,
            full_mock_id: progress.fullMockId || null,
            answers: progress.answers,
            flags: progress.flags,
            highlights: progress.highlights,
            q_highlights: progress.qHighlights,
            time_left: progress.timeLeft,
            elapsed_time: progress.elapsedTime,
            is_submitted: progress.isSubmitted,
            is_simulated: progress.isSimulated,
            updated_at: new Date().toISOString()
          }, { onConflict: "user_id,test_id,attempt_type,module" });

        if (error) {
          console.error("Supabase progress save error:", error.message || error);
          return false;
        }

        return true;
      } catch (err: any) {
        console.error("Supabase progress upsert exception:", err?.message || err);
        return false;
      }
    }

    return true;
  },

  /**
   * Fetch exam state/progress with attempt_type isolation
   * Reads from Supabase first for signed-in users, falls back to localStorage for guests
   */
  async fetchProgress(
    userId: string, 
    testId: number, 
    attemptType: "individual" | "full_mock" = "individual",
    moduleName: string = "reading",
    fullMockId?: number
  ): Promise<ProgressData | null> {
    const mod = moduleName.toLowerCase();
    const defaultTimeLeft = mod === "listening" ? getListeningTestDuration(testId) : 3600;
    const storageKey = `ielts_progress_${attemptType}_${mod}_${testId}_${fullMockId || 0}`;
    const isRealAuth = await canAccessSupabaseAsUser(userId);

    // 1. For signed-in users: Read from Supabase progress table FIRST
    if (isRealAuth) {
      try {
        const { data, error } = await supabase
          .from("progress")
          .select("*")
          .eq("user_id", userId)
          .eq("test_id", Number(testId))
          .eq("attempt_type", attemptType)
          .eq("module", mod)
          .maybeSingle();

        if (error) {
          console.error("Supabase fetch progress error:", error.message || error);
        } else if (data) {
          return {
            testId: Number(data.test_id),
            attemptType: data.attempt_type as "individual" | "full_mock",
            module: data.module,
            fullMockId: data.full_mock_id,
            answers: data.answers || {},
            flags: data.flags || {},
            highlights: data.highlights || [],
            qHighlights: data.q_highlights || [],
            timeLeft: data.time_left ?? defaultTimeLeft,
            elapsedTime: data.elapsed_time ?? 0,
            isSubmitted: data.is_submitted ?? false,
            isSimulated: data.is_simulated ?? false
          };
        } else {
          // Signed-in user has no progress for this test in Supabase
          return null;
        }
      } catch (err: any) {
        console.error("Supabase fetch progress exception:", err?.message || err);
      }
    }

    // 2. Fallback to LocalStorage ONLY when there is no signed-in user (or on failure)
    try {
      const localProgStr = localStorage.getItem(storageKey) || (mod === "reading" ? localStorage.getItem(`ielts_progress_${testId}`) : null);
      if (localProgStr) {
        return JSON.parse(localProgStr);
      }
    } catch (e) {
      console.error("LocalStorage fetch progress error:", e);
    }

    return null;
  }
};
