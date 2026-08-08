import { supabase } from "../lib/supabase";

export interface MockResult {
  id?: string;
  user_id: string;
  email?: string;
  module: "Listening" | "Reading" | "Writing" | "Speaking";
  score: number;
  band: string;
  testName?: string;
  submitted_at?: string;
  perc?: number;
}

export interface ProgressData {
  testId: number;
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

    // 1. First, save to Express backend server store for persistent server file backup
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
          perc: result.perc ?? Math.round((result.score / 40) * 100)
        })
      });
    } catch (err) {
      console.warn("Express server score endpoint save warning:", err);
    }

    // 2. Save to LocalStorage fallback
    try {
      const localScoresStr = localStorage.getItem("ielts_local_scores") || "[]";
      const localScores = JSON.parse(localScoresStr);
      const isDup = localScores.some(
        (cs: any) => cs.testName === testTitle && cs.date === dateStr && cs.correct === result.score
      );
      if (!isDup) {
        localScores.push({
          testName: testTitle,
          date: dateStr,
          correct: result.score,
          band: String(result.band),
          perc: result.perc ?? Math.round((result.score / 40) * 100)
        });
        localStorage.setItem("ielts_local_scores", JSON.stringify(localScores));
      }
    } catch (e) {
      console.warn("LocalStorage save score error:", e);
    }

    // 3. Save to Supabase table if database is connected
    try {
      const { error } = await supabase
        .from("mock_results")
        .insert({
          user_id: result.user_id,
          module: result.module,
          score: result.score,
          band: parseFloat(result.band) || 0,
          submitted_at: result.submitted_at || new Date().toISOString()
        });

      if (!error) return true;
    } catch (err: any) {
      console.warn("Supabase mock_results table save bypassed:", err?.message || err);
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

    // 1. Fetch from Express Server endpoint (which reads from server file store + Supabase)
    try {
      const queryEmail = userEmail ? `?email=${encodeURIComponent(userEmail)}` : "";
      const response = await fetch(`/api/supabase/scores/${encodeURIComponent(userId)}${queryEmail}`);
      if (response.ok) {
        const json = await response.json();
        if (json.data && Array.isArray(json.data)) {
          for (const item of json.data) {
            let moduleName: "Listening" | "Reading" | "Writing" | "Speaking" = "Listening";
            const title = item.test_name || item.testName || "";
            const lowerName = title.toLowerCase();
            if (lowerName.includes("reading")) moduleName = "Reading";
            else if (lowerName.includes("writing")) moduleName = "Writing";
            else if (lowerName.includes("speaking")) moduleName = "Speaking";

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
                perc: Number(item.perc || 0)
              });
            }
          }
        }
      }
    } catch (e) {
      console.warn("Failed fetching scores from Express server endpoint:", e);
    }

    // 2. Fetch directly from Supabase table if available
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
              submitted_at: item.submitted_at
            });
          }
        }
      }
    } catch (err: any) {
      console.warn("Exception querying mock results from Supabase:", err?.message || err);
    }

    // 3. Merge with local storage scores
    try {
      const localScoresStr = localStorage.getItem("ielts_local_scores") || "[]";
      const localScores = JSON.parse(localScoresStr);
      for (const item of localScores) {
        let moduleName: "Listening" | "Reading" | "Writing" | "Speaking" = "Listening";
        const title = item.testName || "";
        const lowerName = title.toLowerCase();
        if (lowerName.includes("reading")) moduleName = "Reading";
        else if (lowerName.includes("writing")) moduleName = "Writing";
        else if (lowerName.includes("speaking")) moduleName = "Speaking";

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
            submitted_at: item.date ? new Date(item.date).toISOString() : new Date().toISOString()
          });
        }
      }
    } catch (e) {
      console.warn("LocalStorage fallback scores parsing failed:", e);
    }

    return allResults;
  },

  /**
   * Save exam state/progress
   */
  async saveProgress(userId: string, progress: ProgressData): Promise<boolean> {
    const userEmail = localStorage.getItem("ielts_local_user_email") || "";

    // LocalStorage save
    try {
      localStorage.setItem(`ielts_progress_${progress.testId}`, JSON.stringify(progress));
    } catch (e) {
      console.warn("LocalStorage save progress failed:", e);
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
      console.warn("Express progress save warning:", err);
    }

    // Save to Supabase
    try {
      await supabase
        .from("progress")
        .upsert({
          user_id: userId,
          test_id: Number(progress.testId),
          answers: progress.answers,
          flags: progress.flags,
          highlights: progress.highlights,
          q_highlights: progress.qHighlights,
          time_left: progress.timeLeft,
          elapsed_time: progress.elapsedTime,
          is_submitted: progress.isSubmitted,
          is_simulated: progress.isSimulated,
          updated_at: new Date().toISOString()
        }, { onConflict: "user_id,test_id" });
    } catch (err) {}

    return true;
  },

  /**
   * Fetch exam state/progress
   */
  async fetchProgress(userId: string, testId: number): Promise<ProgressData | null> {
    const userEmail = localStorage.getItem("ielts_local_user_email") || "";

    // 1. Try Express Server Endpoint
    try {
      const queryEmail = userEmail ? `?email=${encodeURIComponent(userEmail)}` : "";
      const res = await fetch(`/api/supabase/progress/${encodeURIComponent(userId)}/${testId}${queryEmail}`);
      if (res.ok) {
        const json = await res.json();
        if (json.data) {
          const data = Array.isArray(json.data) ? json.data[0] : json.data;
          if (data && data.answers) {
            return {
              testId: Number(data.test_id || testId),
              answers: data.answers || {},
              flags: data.flags || {},
              highlights: data.highlights || [],
              qHighlights: data.q_highlights || [],
              timeLeft: data.time_left ?? 3600,
              elapsedTime: data.elapsed_time ?? 0,
              isSubmitted: data.is_submitted ?? false,
              isSimulated: data.is_simulated ?? false
            };
          }
        }
      }
    } catch (e) {
      console.warn("Express fetch progress error:", e);
    }

    // 2. Try Supabase
    try {
      const { data, error } = await supabase
        .from("progress")
        .select("*")
        .eq("user_id", userId)
        .eq("test_id", Number(testId))
        .maybeSingle();

      if (!error && data) {
        return {
          testId: Number(data.test_id),
          answers: data.answers || {},
          flags: data.flags || {},
          highlights: data.highlights || [],
          qHighlights: data.q_highlights || [],
          timeLeft: data.time_left ?? 3600,
          elapsedTime: data.elapsed_time ?? 0,
          isSubmitted: data.is_submitted ?? false,
          isSimulated: data.is_simulated ?? false
        };
      }
    } catch (err) {
      console.warn("Supabase fetch progress error:", err);
    }

    // 3. Fallback to LocalStorage
    try {
      const localProgStr = localStorage.getItem(`ielts_progress_${testId}`);
      if (localProgStr) {
        return JSON.parse(localProgStr);
      }
    } catch (e) {
      console.warn("LocalStorage fetch progress fallback failed:", e);
    }

    return null;
  }
};
