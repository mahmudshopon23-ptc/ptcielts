import React, { useState, useEffect } from "react";
import { useSupabase } from "../../context/SupabaseContext";
import { supabase } from "../../lib/supabase";
import RoadmapSurveyModal from "./RoadmapSurveyModal";
import RoadmapTimeline from "./RoadmapTimeline";
import "./RoadmapDesign.css";

const ROTATING_TIPS = [
  "প্রতিদিন অল্প করে হলেও পড়ুন — নিয়মিত অভ্যাসই আসল শক্তি",
  "মিস্টেক ব্যাংকে আপনার ভুলগুলো জমা থাকবে — রিভিশন করতে ভুলবেন না",
  "রোডম্যাপ তৈরি হলে প্রতি সপ্তাহের টাস্কে টিক দিতে ভুলবেন না"
];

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
  const [tipIndex, setTipIndex] = useState(0);

  // Rotating tips timer for Generating state
  useEffect(() => {
    if (viewState !== "generating") return;
    const interval = setInterval(() => {
      setTipIndex(prev => (prev + 1) % ROTATING_TIPS.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [viewState]);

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
    <div className="w-full min-h-[85vh] flex flex-col justify-start rm-canvas-bg pb-16">
      
      {/* Global Error Banner */}
      {errorNotice && (
        <div className="max-w-[1340px] mx-auto w-full px-4 sm:px-6 lg:px-8 pt-4">
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm font-semibold flex items-center justify-between shadow-xs">
            <div className="flex items-center space-x-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-600 shrink-0" />
              <span>{errorNotice}</span>
            </div>
            <button 
              onClick={() => setErrorNotice(null)}
              className="text-xs font-bold text-rose-600 hover:underline cursor-pointer ml-4"
            >
              বন্ধ করুন
            </button>
          </div>
        </div>
      )}

      {/* STATE: LOADING INITIAL DATA */}
      {viewState === "loading" && (
        <div className="flex-1 flex flex-col items-center justify-center py-28 space-y-4">
          <div className="w-12 h-12 rounded-full border-3 border-blue-200 border-t-blue-600 animate-spin" />
          <p className="text-xs font-mono text-slate-500 uppercase tracking-widest font-bold">
            রোডম্যাপ লোড হচ্ছে...
          </p>
        </div>
      )}

      {/* STATE A: INTRO (NO ROADMAP YET) — Expansive, Human-Designed Royal Blue & White */}
      {viewState === "intro" && (
        <div className="w-full max-w-[1340px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-10">
          
          {/* Hero Banner: Website Primary Blue Gradient */}
          <div className="relative rounded-[32px] rm-hero-gradient text-white p-8 sm:p-12 lg:p-16 shadow-2xl shadow-blue-900/20 overflow-hidden flex flex-col lg:flex-row items-center justify-between gap-10">
            
            {/* Ambient Lighting */}
            <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-white/10 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />

            {/* Left Content */}
            <div className="relative z-10 max-w-2xl space-y-6 text-center lg:text-left">
              
              <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white text-xs font-mono font-bold tracking-wider uppercase shadow-xs">
                <span className="w-2 h-2 rounded-full bg-blue-300 animate-pulse" />
                <span>PERSONALIZED STUDY ROADMAP</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-[1.16]">
                আপনার ব্যক্তিগত IELTS স্টাডি রোডম্যাপ
              </h1>

              <p className="text-base sm:text-lg text-blue-100 font-sans leading-relaxed">
                আপনার পরীক্ষার তারিখ, বর্তমান দক্ষতা এবং মিস্টেক ব্যাংকের দুর্বলতার ওপর ভিত্তি করে ধাপে ধাপে তৈরি হবে একটি সপ্তাহ-ভিত্তিক টাইমলাইন।
              </p>

              {/* High-Contrast White Primary CTA Button */}
              <div className="pt-2 flex flex-col items-center lg:items-start space-y-3">
                <button
                  type="button"
                  onClick={() => setIsSurveyModalOpen(true)}
                  className="w-full sm:w-auto px-10 py-4 bg-white text-blue-700 hover:bg-blue-50 font-black text-base sm:text-lg rounded-2xl shadow-xl hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center space-x-3 cursor-pointer group"
                >
                  <span>Create My Roadmap</span>
                  <svg className="w-5 h-5 transition-transform group-hover:translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </button>

                <div className="text-xs text-blue-200 font-medium">
                  মাত্র ৩ মিনিটে আপনার ব্যক্তিগত স্টাডি প্ল্যান
                </div>
              </div>
            </div>

            {/* Right Diagnostic Graphic Preview: Handcrafted Product Card */}
            <div className="relative z-10 shrink-0 w-full lg:w-96 bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-6 sm:p-7 shadow-2xl text-left space-y-4">
              <div className="flex items-center justify-between border-b border-white/15 pb-3">
                <div className="text-xs font-mono uppercase tracking-wider text-blue-200 font-bold">
                  Roadmap Blueprint
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-bold font-mono">
                  Personalized
                </span>
              </div>

              <div className="space-y-3">
                <div className="p-3 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="text-xl">🎯</span>
                    <div>
                      <div className="text-[11px] text-blue-200">Target Band</div>
                      <div className="text-sm font-bold text-white">Band 7.5 — 8.0+</div>
                    </div>
                  </div>
                  <span className="text-xs font-mono text-blue-200">Weekly Goal</span>
                </div>

                <div className="p-3 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="text-xl">📊</span>
                    <div>
                      <div className="text-[11px] text-blue-200">Diagnostic Weakness</div>
                      <div className="text-sm font-bold text-white">Mistake Bank Synced</div>
                    </div>
                  </div>
                  <span className="text-xs font-mono text-emerald-300 font-bold">50% Focus</span>
                </div>

                <div className="p-3 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="text-xl">📅</span>
                    <div>
                      <div className="text-[11px] text-blue-200">Timeline Scope</div>
                      <div className="text-sm font-bold text-white">Week 1 to Exam Day</div>
                    </div>
                  </div>
                  <span className="text-xs font-mono text-blue-200 font-bold">Autosaved</span>
                </div>
              </div>
            </div>

          </div>

          {/* 3 Pillar Benefit Cards on Pure White */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Benefit 1 */}
            <div className="rounded-3xl bg-white border border-slate-200/90 p-7 sm:p-8 shadow-xs hover:border-blue-300 hover:shadow-md transition-all duration-200 space-y-4">
              <div className="w-13 h-13 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shadow-xs">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
              </div>
              <h3 className="font-serif font-bold text-lg text-slate-900">
                ব্যক্তিগত সপ্তাহ-ভিত্তিক প্ল্যান
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed font-sans">
                আপনার প্রতিদিনের পড়ার সময় অনুযায়ী এমনভাবে টাস্ক সাজানো হবে যেন কোনো চাপ ছাড়াই সিলেবাস সম্পূর্ণ শেষ হয়।
              </p>
            </div>

            {/* Benefit 2 */}
            <div className="rounded-3xl bg-white border border-slate-200/90 p-7 sm:p-8 shadow-xs hover:border-blue-300 hover:shadow-md transition-all duration-200 space-y-4">
              <div className="w-13 h-13 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shadow-xs">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <circle cx="12" cy="12" r="6" />
                  <circle cx="12" cy="12" r="2" fill="currentColor" />
                </svg>
              </div>
              <h3 className="font-serif font-bold text-lg text-slate-900">
                দুর্বলতা অনুযায়ী টার্গেটেড টাস্ক
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed font-sans">
                আপনার মিস্টেক ব্যাংকে যেসব জায়গায় ভুল বেশি হচ্ছে (যেমন TFNG, বানানের ভুল বা রাইটিং), সেগুলোর ওপর ৫০-৬০% ফোকাস রাখা হবে।
              </p>
            </div>

            {/* Benefit 3 */}
            <div className="rounded-3xl bg-white border border-slate-200/90 p-7 sm:p-8 shadow-xs hover:border-blue-300 hover:shadow-md transition-all duration-200 space-y-4">
              <div className="w-13 h-13 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shadow-xs">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="8" r="7" />
                  <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
                </svg>
              </div>
              <h3 className="font-serif font-bold text-lg text-slate-900">
                লাইভ কাউন্টডাউন ও প্রোগ্রেস
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed font-sans">
                পরীক্ষার তারিখ পর্যন্ত দিন গণনা, উইকলি মাইলস্টোন ফুল মক টেস্ট এবং প্রতিটি টাস্ক চেকলিস্টে টিক দিয়ে নিজের অগ্রগতি মাপুন।
              </p>
            </div>

          </div>

        </div>
      )}

      {/* STATE C: GENERATING LOADING (Modern Royal Blue Card) */}
      {viewState === "generating" && (
        <div className="max-w-2xl mx-auto w-full my-auto py-20 px-4">
          <div className="rounded-[32px] bg-white border border-slate-200 p-8 sm:p-12 shadow-xl text-center space-y-6">
            
            {/* Animated Royal Blue Pulsing Loader */}
            <div className="relative w-20 h-20 mx-auto">
              <div className="w-20 h-20 rounded-full bg-blue-50 border-3 border-blue-600 border-t-transparent animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center text-blue-600">
                <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" fill="#2563eb" />
                </svg>
              </div>
            </div>

            {/* Existing text preserved */}
            <div className="space-y-2">
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                আপনার ব্যক্তিগত রোডম্যাপ তৈরি হচ্ছে
                <span className="inline-flex tracking-wider text-blue-600 ml-1">...</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
                আপনার সার্ভে এবং মিস্টেক ব্যাংকের দুর্বলতা অ্যানালিসিস করে জেমিনাই এআই সপ্তাহভিত্তিক স্টাডি প্ল্যান প্রস্তুত করছে। মাত্র কয়েক সেকেন্ড সময় লাগতে পারে।
              </p>
            </div>

            {/* Rotating Bangla tips (purely presentational, one every ~3s) */}
            <div className="pt-5 border-t border-slate-100">
              <div className="inline-flex items-center space-x-2 text-xs font-mono text-blue-600 font-bold uppercase tracking-wider mb-2">
                <span>💡 IELTS PREPARATION TIP</span>
              </div>
              <div className="h-10 flex items-center justify-center">
                <p 
                  key={tipIndex}
                  className="text-xs sm:text-sm text-slate-700 font-medium transition-opacity duration-300 animate-in fade-in"
                >
                  {ROTATING_TIPS[tipIndex]}
                </p>
              </div>
            </div>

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
