import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Compass, 
  Sparkles, 
  Calendar, 
  Target, 
  ArrowRight, 
  RotateCw, 
  Award, 
  CheckCircle2, 
  AlertCircle,
  Clock,
  BookOpen
} from "lucide-react";
import { useSupabase } from "../../context/SupabaseContext";
import { supabase } from "../../lib/supabase";
import RoadmapSurveyModal from "./RoadmapSurveyModal";
import RoadmapTimeline from "./RoadmapTimeline";

export default function RoadmapView() {
  const { user, candidateName, profile, setTargetBand } = useSupabase();

  // Component States
  // state: "loading" | "intro" (A) | "generating" (C) | "timeline" (D)
  const [viewState, setViewState] = useState<"loading" | "intro" | "generating" | "timeline">("loading");
  const [isSurveyModalOpen, setIsSurveyModalOpen] = useState(false); // (B)

  const [surveyData, setSurveyData] = useState<any>(null);
  const [roadmapData, setRoadmapData] = useState<any>(null);
  const [progressMap, setProgressMap] = useState<Record<string, boolean>>({});
  const [remainingGenerations, setRemainingGenerations] = useState(3);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [isRegenerating, setIsRegenerating] = useState(false);

  // Helper to get Bearer auth header (robust with refresh and storage fallbacks)
  const getAuthHeaders = async () => {
    try {
      const { data: sData } = await supabase.auth.getSession();
      if (sData?.session?.access_token) {
        return { "Authorization": `Bearer ${sData.session.access_token}` };
      }
    } catch (_) {}

    try {
      const { data: rData } = await supabase.auth.refreshSession();
      if (rData?.session?.access_token) {
        return { "Authorization": `Bearer ${rData.session.access_token}` };
      }
    } catch (_) {}

    try {
      const authRaw = localStorage.getItem("sb-khglrnxrjregrqjlcwib-auth-token") || localStorage.getItem("supabase.auth.token");
      if (authRaw) {
        const parsed = JSON.parse(authRaw);
        const tok = parsed?.access_token || parsed?.currentSession?.access_token;
        if (tok) return { "Authorization": `Bearer ${tok}` };
      }
    } catch (_) {}

    return {};
  };

  // 1. Fetch initial roadmap data
  const fetchRoadmapData = async () => {
    try {
      const headers = await getAuthHeaders();
      if (!headers.Authorization) {
        setViewState("intro");
        return;
      }

      const res = await fetch("/api/roadmap/data", { headers });
      if (!res.ok) {
        setViewState("intro");
        return;
      }

      const data = await res.json();
      if (data.success) {
        setSurveyData(data.survey);
        setRoadmapData(data.roadmap);
        setProgressMap(data.progress || {});
        setRemainingGenerations(data.remainingGenerationsToday ?? 3);

        if (data.roadmap && data.roadmap.content && Array.isArray(data.roadmap.content.weeks)) {
          setViewState("timeline");
        } else {
          setViewState("intro");
        }
      } else {
        setViewState("intro");
      }
    } catch (err) {
      console.warn("[RoadmapView] Data fetch notice:", err);
      setViewState("intro");
    }
  };

  useEffect(() => {
    fetchRoadmapData();
  }, [user]);

  // 2. Handle Survey Completion -> Save & Auto-generate (Seamless Flow)
  const handleSurveyComplete = async (submittedSurvey: any) => {
    setErrorNotice(null);
    setIsSurveyModalOpen(false);
    setViewState("generating");

    try {
      const headers = await getAuthHeaders();
      
      // Step 1: Save survey
      const saveRes = await fetch("/api/onboarding/save", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...headers
        },
        body: JSON.stringify(submittedSurvey)
      });

      if (!saveRes.ok) {
        const sErr = await saveRes.json();
        throw new Error(sErr.error || "সার্ভে সংরক্ষণ করতে সমস্যা হয়েছে।");
      }

      const savedJson = await saveRes.json();
      setSurveyData(savedJson.survey);

      // Sync target band in context (strictly non-fatal)
      if (submittedSurvey.target_band && setTargetBand) {
        try {
          setTargetBand(submittedSurvey.target_band);
        } catch (syncErr) {
          console.warn("[RoadmapView] Target band sync non-fatal:", syncErr);
        }
      }

      // Step 2: Auto-generate roadmap immediately
      const genRes = await fetch("/api/roadmap/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...headers
        }
      });

      if (!genRes.ok) {
        const gErr = await genRes.json();
        throw new Error(gErr.error || "রোডম্যাপ তৈরি করতে সমস্যা হয়েছে।");
      }

      const genJson = await genRes.json();
      setRoadmapData(genJson.roadmap);
      setRemainingGenerations(genJson.remainingGenerationsToday ?? 2);
      setViewState("timeline");

    } catch (err: any) {
      console.error("[RoadmapView] Generation error:", err);
      setErrorNotice(err.message || "রোডম্যাপ তৈরি করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।");
      setViewState(roadmapData ? "timeline" : "intro");
    }
  };

  // 3. Handle Regenerate
  const handleRegenerate = async () => {
    if (remainingGenerations <= 0 || isRegenerating) return;
    setIsRegenerating(true);
    setErrorNotice(null);

    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/roadmap/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...headers
        }
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "রিজেনারেট করতে সমস্যা হয়েছে।");
      }

      const data = await res.json();
      setRoadmapData(data.roadmap);
      setRemainingGenerations(data.remainingGenerationsToday ?? 0);
    } catch (err: any) {
      setErrorNotice(err.message || "রিজেনারেট করতে সমস্যা হয়েছে।");
    } finally {
      setIsRegenerating(false);
    }
  };

  // 4. Handle Task Checkbox Toggle
  const handleToggleTask = async (taskId: string, done: boolean) => {
    // Update local state map
    setProgressMap(prev => ({ ...prev, [taskId]: done }));

    try {
      const headers = await getAuthHeaders();
      await fetch("/api/roadmap/progress", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...headers
        },
        body: JSON.stringify({ taskId, done })
      });
    } catch (err) {
      console.warn("[RoadmapView] Task sync notice:", err);
    }
  };

  return (
    <div className="w-full min-h-[80vh] flex flex-col justify-start">
      
      {/* Global Error Banner */}
      {errorNotice && (
        <div className="max-w-4xl mx-auto w-full mb-6 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorNotice}</span>
          </div>
          <button 
            onClick={() => setErrorNotice(null)}
            className="text-xs underline hover:no-underline cursor-pointer ml-4"
          >
            বন্ধ করুন
          </button>
        </div>
      )}

      {/* STATE: LOADING */}
      {viewState === "loading" && (
        <div className="flex-1 flex flex-col items-center justify-center py-24 space-y-4">
          <RotateCw className="h-8 w-8 text-blue-600 animate-spin" />
          <p className="text-xs font-mono text-slate-500 uppercase tracking-widest">
            রোডম্যাপ লোড হচ্ছে...
          </p>
        </div>
      )}

      {/* STATE A: INTRO (NO ROADMAP YET) */}
      {viewState === "intro" && (
        <div className="max-w-4xl mx-auto w-full py-6 sm:py-10 space-y-8 animate-in fade-in duration-300">
          
          {/* Hero Banner */}
          <div className="relative rounded-[32px] bg-gradient-to-br from-[#002147] via-[#052c5c] to-[#0a3871] text-white p-8 sm:p-12 shadow-2xl border border-blue-900/50 overflow-hidden text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-8">
            
            {/* Ambient Background Gold Glow */}
            <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-[#c5a059]/15 blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-xl space-y-4">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#c5a059]/20 border border-[#c5a059]/40 text-[#c5a059] text-[11px] font-mono font-bold uppercase tracking-wider">
                <Compass className="h-3.5 w-3.5" />
                <span>AI Study Roadmap</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-black tracking-tight text-white leading-tight">
                আপনার ব্যক্তিগত IELTS স্টাডি রোডম্যাপ
              </h1>

              <p className="text-sm sm:text-base text-blue-100/90 leading-relaxed">
                আপনার পরীক্ষার তারিখ, বর্তমান দক্ষতা এবং মিস্টেক ব্যাংকের দুর্বলতার ওপর ভিত্তি করে এআই তৈরি করবে ধাপে ধাপে একটি সপ্তাহ-ভিত্তিক টাইমলাইন।
              </p>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setIsSurveyModalOpen(true)}
                  className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-[#c5a059] via-amber-500 to-[#c5a059] hover:from-amber-400 hover:to-amber-500 text-slate-950 rounded-2xl font-black text-sm transition-all shadow-xl shadow-amber-500/20 flex items-center justify-center space-x-2 cursor-pointer group"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Create My Roadmap</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
                <div className="text-[11px] text-[#c5a059] font-medium mt-2">
                  মাত্র ৩ মিনিটে আপনার ব্যক্তিগত স্টাডি প্ল্যান
                </div>
              </div>
            </div>

            {/* Visual Icon Badge */}
            <div className="relative z-10 shrink-0 hidden sm:flex items-center justify-center w-36 h-36 rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl">
              <Compass className="h-20 w-20 text-[#c5a059] animate-pulse" />
            </div>

          </div>

          {/* 3 Value Pillars */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            
            <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-[#c5a059] flex items-center justify-center">
                <Calendar className="h-6 w-6" />
              </div>
              <h3 className="font-serif font-bold text-base text-slate-900 dark:text-white">
                ব্যক্তিগত সপ্তাহ-ভিত্তিক প্ল্যান
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                আপনার প্রতিদিনের পড়ার সময় অনুযায়ী এমনভাবে টাস্ক সাজানো হবে যেন কোনো চাপ ছাড়াই সিলেবাস সম্পূর্ণ শেষ হয়।
              </p>
            </div>

            <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-sky-400 flex items-center justify-center">
                <Target className="h-6 w-6" />
              </div>
              <h3 className="font-serif font-bold text-base text-slate-900 dark:text-white">
                দুর্বলতা অনুযায়ী টার্গেটেড টাস্ক
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                আপনার মিস্টেক ব্যাংকে যেসব জায়গায় ভুল বেশি হচ্ছে (যেমন TFNG, বানানের ভুল বা রাইটিং), সেগুলোর ওপর ৫০-৬০% ফোকাস রাখা হবে।
              </p>
            </div>

            <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Award className="h-6 w-6" />
              </div>
              <h3 className="font-serif font-bold text-base text-slate-900 dark:text-white">
                লাইভ কাউন্টডাউন ও প্রোগ্রেস
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                পরীক্ষার তারিখ পর্যন্ত দিন গণনা, উইকলি মাইলস্টোন ফুল মক টেস্ট এবং প্রতিটি টাস্ক চেকলিস্টে টিক দিয়ে নিজের অগ্রগতি মাপুন।
              </p>
            </div>

          </div>

        </div>
      )}

      {/* STATE C: GENERATING LOADING STATE */}
      {viewState === "generating" && (
        <div className="flex-1 flex flex-col items-center justify-center py-24 space-y-6 text-center max-w-md mx-auto">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-[#002147] via-blue-600 to-[#c5a059] flex items-center justify-center text-white shadow-2xl animate-pulse">
              <Compass className="h-12 w-12 text-[#c5a059] animate-spin" style={{ animationDuration: "8s" }} />
            </div>
            <Sparkles className="absolute -top-2 -right-2 h-7 w-7 text-amber-400 animate-bounce" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-serif font-black text-slate-900 dark:text-white">
              আপনার ব্যক্তিগত রোডম্যাপ তৈরি হচ্ছে...
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              আপনার সার্ভে এবং মিস্টেক ব্যাংকের দুর্বলতা অ্যানালিসিস করে জেমিনাই এআই সপ্তাহভিত্তিক স্টাডি প্ল্যান প্রস্তুত করছে। মাত্র কয়েক সেকেন্ড সময় লাগতে পারে।
            </p>
          </div>
        </div>
      )}

      {/* STATE D: ROADMAP TIMELINE */}
      {viewState === "timeline" && roadmapData && (
        <RoadmapTimeline
          roadmap={roadmapData}
          survey={surveyData}
          progressMap={progressMap}
          onToggleTask={handleToggleTask}
          onRegenerate={handleRegenerate}
          onEditSurvey={() => setIsSurveyModalOpen(true)}
          isRegenerating={isRegenerating}
          remainingGenerationsToday={remainingGenerations}
        />
      )}

      {/* STATE B: SURVEY MODAL */}
      <RoadmapSurveyModal
        isOpen={isSurveyModalOpen}
        onClose={() => setIsSurveyModalOpen(false)}
        onComplete={handleSurveyComplete}
        initialData={surveyData}
        currentUserEmail={user?.email || ""}
        currentUserName={candidateName || profile?.full_name || user?.displayName || ""}
      />

    </div>
  );
}
