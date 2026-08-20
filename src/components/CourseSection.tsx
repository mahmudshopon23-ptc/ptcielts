import React, { useState, useEffect } from "react";
import { 
  GraduationCap, 
  ArrowLeft, 
  BookOpen, 
  ExternalLink, 
  Play, 
  Loader2, 
  AlertCircle, 
  RotateCw, 
  FolderOpen, 
  ShieldCheck, 
  Lock, 
  Zap, 
  CheckCircle2,
  Video,
  FileText,
  Headphones,
  Sparkles
} from "lucide-react";
import { motion } from "motion/react";
import { supabase } from "../lib/supabase";

interface CourseSectionProps {
  onBackToDashboard?: () => void;
  candidateName?: string;
  isPremium?: boolean;
  onUpgradeClick?: () => void;
}

export default function CourseSection({ 
  onBackToDashboard, 
  candidateName, 
  isPremium = false,
  onUpgradeClick 
}: CourseSectionProps) {
  const [loading, setLoading] = useState<boolean>(true);
  const [driveLink, setDriveLink] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchCourseLink = async () => {
    // Only fetch if user has premium access
    if (!isPremium) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    try {
      // Fetch drive_link from Supabase course_links table using maybeSingle
      const { data, error } = await supabase
        .from("course_links")
        .select("drive_link")
        .maybeSingle();

      if (error) {
        // If error code is PGRST116 (0 rows or multiple rows)
        if (error.code === "PGRST116") {
          const { data: listData, error: listError } = await supabase
            .from("course_links")
            .select("drive_link")
            .limit(1);

          if (!listError && listData && listData.length > 0 && listData[0]?.drive_link) {
            setDriveLink(listData[0].drive_link.trim());
            setLoading(false);
            return;
          } else if (!listError && (!listData || listData.length === 0)) {
            // Table is empty
            setDriveLink(null);
            setLoading(false);
            return;
          }
        }

        console.warn("Supabase course query error:", error);
        setErrorMessage("Unable to load the course. Please try again later.");
        setLoading(false);
        return;
      }

      if (data && data.drive_link && typeof data.drive_link === "string" && data.drive_link.trim() !== "") {
        setDriveLink(data.drive_link.trim());
      } else {
        // Data is empty or null
        setDriveLink(null);
      }
    } catch (err) {
      console.warn("Unexpected issue in fetchCourseLink:", err);
      setErrorMessage("Unable to load the course. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourseLink();
  }, [isPremium]);

  const handleStartCourse = () => {
    if (driveLink) {
      window.open(driveLink, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div id="ptc-course-container" className="max-w-5xl mx-auto py-6 px-4 sm:px-6 animate-in fade-in duration-300 font-sans text-left">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-200/80 dark:border-slate-800">
        <div className="flex items-center space-x-3.5">
          <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center justify-center shadow-md shadow-blue-500/20 shrink-0">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-slate-100">
                PTC IELTS Course
              </h1>
              {isPremium ? (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300">
                  <ShieldCheck className="w-2.5 h-2.5 mr-1 text-emerald-600 dark:text-emerald-400" />
                  Premium Unlocked
                </span>
              ) : (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300">
                  <Lock className="w-2.5 h-2.5 mr-1 text-amber-600 dark:text-amber-400" />
                  Premium Required
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Structured IELTS video classes, recorded masterclasses, and official study folders
            </p>
          </div>
        </div>

        {/* Header Actions */}
        <div className="flex items-center space-x-2">
          {onBackToDashboard && (
            <button
              id="course-back-to-dashboard-btn"
              onClick={onBackToDashboard}
              className="inline-flex items-center space-x-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:white px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 transition cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Dashboard</span>
            </button>
          )}
        </div>
      </div>

      {/* ================= CASE 1: USER IS NOT PREMIUM (COURSE LOCKED) ================= */}
      {!isPremium && (
        <div className="bg-gradient-to-br from-white via-slate-50 to-amber-50/30 dark:from-slate-900 dark:via-slate-900 dark:to-amber-950/20 border border-amber-200/60 dark:border-amber-900/40 rounded-3xl p-8 sm:p-12 text-center shadow-md relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-64 h-64 bg-amber-400/10 dark:bg-amber-400/5 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-xl mx-auto flex flex-col items-center relative z-10">
            {/* Lock Badge Icon */}
            <div className="h-20 w-20 rounded-3xl bg-gradient-to-tr from-amber-500 to-amber-400 text-white flex items-center justify-center mb-6 shadow-xl shadow-amber-500/20">
              <Lock className="h-10 w-10" />
            </div>

            <span className="px-3 py-1 rounded-full text-[11px] font-bold tracking-wider bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 uppercase mb-3">
              Premium Academic Content
            </span>

            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight mb-3 font-serif">
              Course Access Locked
            </h2>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-8">
              Full access to complete IELTS video masterclasses, downloadable study materials, and module folders is reserved for Premium candidates. Upgrade your account to unlock all classes.
            </p>

            {/* Feature Highlights Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full text-left mb-8">
              <div className="flex items-center space-x-2.5 p-3 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800 shadow-2xs">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Full Video Masterclasses</span>
              </div>
              <div className="flex items-center space-x-2.5 p-3 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800 shadow-2xs">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Band 8.5+ Writing Frameworks</span>
              </div>
              <div className="flex items-center space-x-2.5 p-3 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800 shadow-2xs">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Downloadable Drive Files &amp; PDFs</span>
              </div>
              <div className="flex items-center space-x-2.5 p-3 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800 shadow-2xs">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Speaking Cue Card Strategies</span>
              </div>
            </div>

            {/* Upgrade CTA Button */}
            {onUpgradeClick && (
              <motion.button
                id="course-upgrade-btn"
                whileHover={{ scale: 1.03, boxShadow: "0 12px 28px -6px rgba(37, 99, 235, 0.4)" }}
                whileTap={{ scale: 0.97 }}
                onClick={onUpgradeClick}
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2.5 px-8 py-4 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-black shadow-lg shadow-blue-600/30 transition-all cursor-pointer"
              >
                <Zap className="h-4 w-4 fill-current text-amber-300" />
                <span>Upgrade to Unlock Course</span>
              </motion.button>
            )}
          </div>
        </div>
      )}

      {/* ================= CASE 2: USER IS PREMIUM ================= */}
      {isPremium && (
        <>
          {/* 1. Loading State */}
          {loading && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-16 text-center shadow-sm flex flex-col items-center justify-center min-h-[380px]">
              <div className="relative mb-5">
                <div className="h-16 w-16 rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center border border-blue-200/60 dark:border-blue-800/60">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-600 dark:text-blue-400" />
                </div>
              </div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 mb-1">
                Loading Course...
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
                Connecting to Supabase and retrieving the course folder link.
              </p>
            </div>
          )}

          {/* 2. Error State */}
          {!loading && errorMessage && (
            <div className="bg-white dark:bg-slate-900 border border-red-200/80 dark:border-red-900/40 rounded-3xl p-12 text-center shadow-sm flex flex-col items-center justify-center min-h-[380px]">
              <div className="h-16 w-16 rounded-2xl bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 flex items-center justify-center mb-5 border border-red-200/60 dark:border-red-800/60">
                <AlertCircle className="h-8 w-8" />
              </div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">
                Unable to load the course. Please try again later.
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mb-6 leading-relaxed">
                There was a problem retrieving the course link from the server. Please check your network connection and retry.
              </p>
              <button
                id="course-retry-btn"
                onClick={fetchCourseLink}
                className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition cursor-pointer"
              >
                <RotateCw className="h-4 w-4" />
                <span>Retry Loading</span>
              </button>
            </div>
          )}

          {/* 3. Empty / Not Available State */}
          {!loading && !errorMessage && !driveLink && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-12 text-center shadow-sm flex flex-col items-center justify-center min-h-[380px]">
              <div className="h-16 w-16 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 flex items-center justify-center mb-5 border border-slate-200/60 dark:border-slate-700/60 shadow-inner">
                <BookOpen className="h-8 w-8" />
              </div>
              <h2 className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-200 mb-2">
                Course content is not available yet.
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md leading-relaxed mb-6">
                The course folder link is currently being prepared by the instructors and will appear here shortly.
              </p>
              <button
                id="course-refresh-empty-btn"
                onClick={fetchCourseLink}
                className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold transition cursor-pointer"
              >
                <RotateCw className="h-3.5 w-3.5" />
                <span>Check Again</span>
              </button>
            </div>
          )}

          {/* 4. Ready State -> Clean Portal Banner with "Start Course" opening in new tab */}
          {!loading && !errorMessage && driveLink && (
            <div className="bg-gradient-to-br from-white via-slate-50 to-blue-50/50 dark:from-slate-900 dark:via-slate-900 dark:to-blue-950/30 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-10 shadow-sm relative overflow-hidden">
              {/* Background Glow */}
              <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 dark:bg-blue-400/5 rounded-full blur-3xl pointer-events-none" />

              <div className="max-w-2xl relative z-10">
                {/* Header Tag */}
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-100/80 dark:bg-blue-900/60 text-blue-800 dark:text-blue-300 text-[11px] font-bold mb-4">
                  <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  <span>Verified Google Drive Classes</span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-slate-100 tracking-tight mb-3">
                  Start Your IELTS Masterclass
                </h2>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-8">
                  {candidateName ? `Welcome ${candidateName}! ` : ""}Your premium access grants you direct access to the complete Google Drive course folder containing full recorded video lectures, lesson worksheets, practice sets, and official study materials.
                </p>

                {/* Primary Action Button: "Start Course" */}
                <div className="flex flex-wrap items-center gap-4">
                  <motion.button
                    id="course-start-button"
                    whileHover={{ scale: 1.03, boxShadow: "0 14px 32px -6px rgba(37, 99, 235, 0.4)" }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleStartCourse}
                    className="inline-flex items-center space-x-3 px-8 py-4 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white text-base font-black shadow-xl shadow-blue-600/30 transition-all duration-200 cursor-pointer group"
                  >
                    <Play className="h-5 w-5 fill-current group-hover:scale-110 transition-transform" />
                    <span>Start Course</span>
                    <ExternalLink className="h-4 w-4 opacity-80 group-hover:opacity-100 transition-opacity" />
                  </motion.button>
                </div>
              </div>

              {/* Module Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-10 pt-8 border-t border-slate-200/70 dark:border-slate-800">
                <div className="flex items-center space-x-3 p-3.5 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 shadow-2xs">
                  <div className="h-10 w-10 rounded-xl bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                    <Video className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-200">Video Masterclasses</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">High-definition recorded lectures</div>
                  </div>
                </div>

                <div className="flex items-center space-x-3 p-3.5 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 shadow-2xs">
                  <div className="h-10 w-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-200">PDFs &amp; Worksheets</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">Class notes &amp; template frameworks</div>
                  </div>
                </div>

                <div className="flex items-center space-x-3 p-3.5 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 shadow-2xs">
                  <div className="h-10 w-10 rounded-xl bg-purple-100 dark:bg-purple-950/80 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                    <FolderOpen className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-200">Drive Cloud Storage</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">Instant access from any device</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
