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

    // 1. Save to Express backend server store for backup
    try {
      await fetch("/api/supabase/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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
    } catch (err) {
      console.warn("Express server score endpoint save notice:", err);
    }

    // 2. Save to LocalStorage fallback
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
      console.warn("LocalStorage save score error:", e);
    }

    // 3. Save to Supabase test_attempts and mock_results tables
    try {
      // First upsert test_attempts
      const { data: attemptRow } = await supabase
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

      // Insert into mock_results with link to test_attempt
      await supabase
        .from("mock_results")
        .insert({
          user_id: result.user_id,
          attempt_id: attemptRow?.id || null,
          test_id: testId,
          attempt_type: attemptType,
          module: moduleName,
          score: result.score,
          band: parseFloat(result.band) || 0,
          submitted_at: result.submitted_at || new Date().toISOString()
        });

      return true;
    } catch (err: any) {
      console.warn("Supabase result save notice:", err?.message || err);
    }

    return true;
  },

  /**
   * Fetch all mock test module results for a user
   */
  async getMockResults(userId: string, email?: string): Promise<MockResult[]> {
    const userEmail = email || localStorage.getItem("ielts_local_user_email") || "";
    const allResults: MockResult[] = [];
    const seenKeys = new Set<string>();

    // 1. Fetch directly from Supabase table if available
    try {
      const { data, error } = await supabase
        .from("mock_results")
        .select("*")
        .eq("user_id", userId)
        .order("submitted_at", { ascending: false });

      if (!error && data && data.length > 0) {
        for (const item of data) {
          const key = `sb_${item.module}_${item.score}_${item.submitted_at}`;
          if (!seenKeys.has(key)) {
            seenKeys.add(key);
            allResults.push({
              id: item.id,
              user_id: item.user_id,
              module: item.module,
              score: Number(item.score),
              band: String(item.band),
              submitted_at: item.submitted_at,
              attempt_type: item.attempt_type || "individual",
              test_id: item.test_id
            });
          }
        }
      }
    } catch (err: any) {
      console.warn("Supabase mock results fetch notice:", err?.message || err);
    }

    // 2. Fetch from Express Server endpoint
    try {
      const queryEmail = userEmail ? `?email=${encodeURIComponent(userEmail)}` : "";
      const response = await fetch(`/api/supabase/scores/${encodeURIComponent(userId)}${queryEmail}`);
      if (response.ok) {
        const json = await response.json();
        if (json.data && Array.isArray(json.data)) {
          for (const item of json.data) {
            let moduleName: "Listening" | "Reading" | "Writing" | "Speaking" | "FullMock" = "Listening";
            const title = item.test_name || item.testName || "";
            const lowerName = title.toLowerCase();
            if (lowerName.includes("reading")) moduleName = "Reading";
            else if (lowerName.includes("writing")) moduleName = "Writing";
            else if (lowerName.includes("speaking")) moduleName = "Speaking";
            else if (lowerName.includes("full mock")) moduleName = "FullMock";

            const key = `${title}_${item.date}_${item.correct}`;
            if (!seenKeys.has(key)) {
              seenKeys.add(key);
              allResults.push({
                id: item.id || `srv_${Math.random()}`,
                user_id: userId,
                email: item.email || userEmail,
                module: moduleName,
                score: Number(item.correct ?? item.score ?? 0),
                band: String(item.band || "0"),
                testName: title,
                submitted_at: item.created_at || item.submitted_at || item.date || new Date().toISOString(),
                perc: Number(item.perc || 0),
                attempt_type: item.attemptType || "individual"
              });
            }
          }
        }
      }
    } catch (e) {
      console.warn("Express fetch scores notice:", e);
    }

    // 3. LocalStorage fallback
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
            attempt_type: item.attemptType || "individual"
          });
        }
      }
    } catch (e) {
      console.warn("LocalStorage fallback scores parsing notice:", e);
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

    // LocalStorage save
    try {
      localStorage.setItem(storageKey, JSON.stringify(progress));
    } catch (e) {
      console.warn("LocalStorage save progress notice:", e);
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
      console.warn("Express progress save notice:", err);
    }

    // Save to Supabase progress table with unique constraint on (user_id, test_id, attempt_type, module)
    try {
      await supabase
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
    } catch (err) {}

    return true;
  },

  /**
   * Fetch exam state/progress with attempt_type isolation
   */
  async fetchProgress(
    userId: string, 
    testId: number, 
    attemptType: "individual" | "full_mock" = "individual",
    moduleName: string = "reading",
    fullMockId?: number
  ): Promise<ProgressData | null> {
    const userEmail = localStorage.getItem("ielts_local_user_email") || "";
    const mod = moduleName.toLowerCase();
    const defaultTimeLeft = mod === "listening" ? getListeningTestDuration(testId) : 3600;
    const storageKey = `ielts_progress_${attemptType}_${mod}_${testId}_${fullMockId || 0}`;

    // 1. Try Supabase progress table
    try {
      const { data, error } = await supabase
        .from("progress")
        .select("*")
        .eq("user_id", userId)
        .eq("test_id", Number(testId))
        .eq("attempt_type", attemptType)
        .eq("module", mod)
        .maybeSingle();

      if (!error && data) {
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
      }
    } catch (err) {
      console.warn("Supabase fetch progress notice:", err);
    }

    // 2. Try Express Server Endpoint
    try {
      const queryEmail = userEmail ? `&email=${encodeURIComponent(userEmail)}` : "";
      const res = await fetch(`/api/supabase/progress/${encodeURIComponent(userId)}/${testId}?attemptType=${attemptType}&module=${mod}${queryEmail}`);
      if (res.ok) {
        const json = await res.json();
        if (json.data) {
          const data = Array.isArray(json.data) ? json.data[0] : json.data;
          if (data && data.answers) {
            return {
              testId: Number(data.test_id || testId),
              attemptType: data.attempt_type || attemptType,
              module: data.module || mod,
              fullMockId: data.full_mock_id || fullMockId,
              answers: data.answers || {},
              flags: data.flags || {},
              highlights: data.highlights || [],
              qHighlights: data.q_highlights || [],
              timeLeft: data.time_left ?? defaultTimeLeft,
              elapsedTime: data.elapsed_time ?? 0,
              isSubmitted: data.is_submitted ?? false,
              isSimulated: data.is_simulated ?? false
            };
          }
        }
      }
    } catch (e) {
      console.warn("Express fetch progress notice:", e);
    }

    // 3. Fallback to LocalStorage
    try {
      const localProgStr = localStorage.getItem(storageKey) || (mod === "reading" ? localStorage.getItem(`ielts_progress_${testId}`) : null);
      if (localProgStr) {
        return JSON.parse(localProgStr);
      }
    } catch (e) {
      console.warn("LocalStorage fetch progress notice:", e);
    }

    return null;
  }
};
