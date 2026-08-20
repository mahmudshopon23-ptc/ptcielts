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
  Sparkles,
  ShieldCheck,
  Lock,
  Zap,
  CheckCircle2
} from "lucide-react";
import { motion } from "motion/react";
import { supabase } from "../lib/supabase";

interface CourseSectionProps {
  onBackToDashboard?: () => void;
  candidateName?: string;
  isPremium?: boolean;
  onUpgradeClick?: () => void;
}

/**
 * Helper to convert standard Google Drive folder/file links into embeddable preview URLs if possible.
 */
function getEmbeddableDriveUrl(originalUrl: string): string {
  if (!originalUrl) return "";
  const trimmed = originalUrl.trim();

  // 1. Google Drive Folder: /drive/folders/{folderId} or id={folderId}
  const folderMatch = trimmed.match(/\/folders\/([a-zA-Z0-9_-]+)/);
  if (folderMatch && folderMatch[1]) {
    return `https://drive.google.com/embeddedfolderview?id=${folderMatch[1]}#grid`;
  }

  const queryFolderMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (queryFolderMatch && queryFolderMatch[1] && (trimmed.includes("drive.google.com/drive") || trimmed.includes("embeddedfolderview"))) {
    return `https://drive.google.com/embeddedfolderview?id=${queryFolderMatch[1]}#grid`;
  }

  // 2. Google Drive File: /file/d/{fileId}/view -> /file/d/{fileId}/preview
  const fileMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch && fileMatch[1]) {
    return `https://drive.google.com/file/d/${fileMatch[1]}/preview`;
  }

  // Fallback to original URL
  return trimmed;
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
  const [isCourseStarted, setIsCourseStarted] = useState<boolean>(false);
  const [iframeLoaded, setIframeLoaded] = useState<boolean>(false);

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
            // Table is simply empty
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
        // Data is empty or null - course content not available yet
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

  const embedUrl = driveLink ? getEmbeddableDriveUrl(driveLink) : "";

  const handleStartCourse = () => {
    setIsCourseStarted(true);
    setIframeLoaded(false);
  };

  const handleOpenExternal = () => {
    if (driveLink) {
      window.open(driveLink, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div id="ptc-course-container" className="max-w-6xl mx-auto py-6 px-4 sm:px-6 animate-in fade-in duration-300 font-sans text-left">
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
              Structured lectures, comprehensive video classes, and official study resources
            </p>
          </div>
        </div>

        {/* Header Actions */}
        <div className="flex items-center space-x-2">
          {isPremium && driveLink && (
            <button
              id="course-open-drive-top-btn"
              onClick={handleOpenExternal}
              className="inline-flex items-center space-x-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-600/50 shadow-2xs transition cursor-pointer"
              title="Open Google Drive link in new window"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Google Drive</span>
            </button>
          )}

          {onBackToDashboard && (
            <button
              id="course-back-to-dashboard-btn"
              onClick={onBackToDashboard}
              className="inline-flex items-center space-x-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 transition cursor-pointer"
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
          {/* Subtle background blur accent */}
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
              Full access to structured IELTS video courses, Google Drive masterclasses, and lecture materials is reserved for Premium candidates. Upgrade your account to unlock all classes.
            </p>

            {/* Feature bullets */}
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

            {/* Upgrade CTA */}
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
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-16 text-center shadow-sm flex flex-col items-center justify-center min-h-[420px]">
              <div className="relative mb-5">
                <div className="h-16 w-16 rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center border border-blue-200/60 dark:border-blue-800/60">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-600 dark:text-blue-400" />
                </div>
              </div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 mb-1">
                Loading Course...
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
                Fetching course resources and curriculum from the database.
              </p>
            </div>
          )}

          {/* 2. Error State */}
          {!loading && errorMessage && (
            <div className="bg-white dark:bg-slate-900 border border-red-200/80 dark:border-red-900/40 rounded-3xl p-12 text-center shadow-sm flex flex-col items-center justify-center min-h-[420px]">
              <div className="h-16 w-16 rounded-2xl bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 flex items-center justify-center mb-5 border border-red-200/60 dark:border-red-800/60">
                <AlertCircle className="h-8 w-8" />
              </div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">
                Unable to load the course. Please try again later.
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mb-6 leading-relaxed">
                There was a problem retrieving the course links from the server. Please check your network connection and retry.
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
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-12 text-center shadow-sm flex flex-col items-center justify-center min-h-[420px]">
              <div className="h-16 w-16 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 flex items-center justify-center mb-5 border border-slate-200/60 dark:border-slate-700/60 shadow-inner">
                <BookOpen className="h-8 w-8" />
              </div>
              <h2 className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-200 mb-2">
                Course content is not available yet.
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md leading-relaxed mb-6">
                The course syllabus and Google Drive materials are currently being prepared by the instructors and will appear here shortly.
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

          {/* 4. Ready State & Course Display */}
          {!loading && !errorMessage && driveLink && (
            <div className="space-y-6">
              {/* Welcome Card & Start Course Action Banner */}
              {!isCourseStarted ? (
                <div className="bg-gradient-to-br from-white via-slate-50 to-blue-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-blue-950/30 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-10 shadow-sm relative overflow-hidden">
                  {/* Background decorative accent */}
                  <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/5 dark:bg-blue-400/5 rounded-full blur-3xl pointer-events-none" />

                  <div className="max-w-2xl relative z-10">
                    <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-100/80 dark:bg-blue-900/60 text-blue-800 dark:text-blue-300 text-[11px] font-bold mb-4">
                      <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                      <span>Verified Google Drive Curriculum</span>
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-slate-100 tracking-tight mb-3">
                      Start Your IELTS Masterclass
                    </h2>

                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-8">
                      {candidateName ? `Welcome ${candidateName}! ` : ""}Access complete video lectures, practice PDF worksheets, speaking cue cards, writing band 9 samples, and listening audio files directly connected from our official Google Drive repository.
                    </p>

                    <div className="flex flex-wrap items-center gap-3.5">
                      {/* Primary Start Course Button */}
                      <button
                        id="course-start-button"
                        onClick={handleStartCourse}
                        className="inline-flex items-center space-x-2.5 px-7 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white text-sm font-bold shadow-lg shadow-blue-600/25 transition-all duration-200 cursor-pointer group"
                      >
                        <Play className="h-4 w-4 fill-current group-hover:scale-110 transition-transform" />
                        <span>Start Course</span>
                      </button>

                      {/* Direct Open in New Tab Button */}
                      <button
                        id="course-open-direct-tab-btn"
                        onClick={handleOpenExternal}
                        className="inline-flex items-center space-x-2 px-5 py-3.5 rounded-2xl bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 border border-slate-200/90 dark:border-slate-700 text-xs sm:text-sm font-bold shadow-2xs transition-all duration-200 cursor-pointer"
                      >
                        <ExternalLink className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                        <span>Open in Google Drive</span>
                      </button>
                    </div>
                  </div>

                  {/* Highlights bar */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-8 pt-8 border-t border-slate-200/70 dark:border-slate-800">
                    <div className="flex items-center space-x-3 p-3 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/50 dark:border-slate-700/50">
                      <div className="h-8 w-8 rounded-xl bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                        <BookOpen className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-800 dark:text-slate-200">Full Modules</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">Listening, Reading, Writing, Speaking</div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 p-3 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/50 dark:border-slate-700/50">
                      <div className="h-8 w-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                        <FolderOpen className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-800 dark:text-slate-200">Drive Cloud Storage</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">Instant updates &amp; downloadable PDFs</div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 p-3 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/50 dark:border-slate-700/50">
                      <div className="h-8 w-8 rounded-xl bg-purple-100 dark:bg-purple-950/80 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                        <Sparkles className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-800 dark:text-slate-200">Band 8.0+ Techniques</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">Expert strategies and mock analysis</div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* Active Course Viewer Layout */
                <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl overflow-hidden shadow-md flex flex-col">
                  {/* Viewer Top Toolbar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-slate-50 dark:bg-slate-850 border-b border-slate-200/80 dark:border-slate-800">
                    <div className="flex items-center space-x-2.5">
                      <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        Interactive Course Workspace
                      </span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => {
                          setIframeLoaded(false);
                          const iframe = document.getElementById("course-drive-iframe") as HTMLIFrameElement;
                          if (iframe) iframe.src = iframe.src;
                        }}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-700 transition cursor-pointer"
                        title="Reload player"
                      >
                        <RotateCw className="h-3.5 w-3.5" />
                      </button>

                      <button
                        id="course-open-in-tab-active-btn"
                        onClick={handleOpenExternal}
                        className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition cursor-pointer"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>Open in Google Drive</span>
                      </button>
                    </div>
                  </div>

                  {/* Informative helper note for browser security */}
                  <div className="px-5 py-2.5 bg-blue-50/60 dark:bg-blue-950/30 border-b border-blue-100 dark:border-blue-900/40 text-[11px] text-blue-800 dark:text-blue-300 flex items-center justify-between">
                    <span>
                      💡 <strong>Tip:</strong> If Google Drive restricts embedded playback in your browser due to Google account permissions, click <strong>"Open in Google Drive"</strong> above.
                    </span>
                    <button
                      onClick={handleOpenExternal}
                      className="font-bold underline ml-2 text-blue-700 dark:text-blue-300 hover:text-blue-900 cursor-pointer shrink-0"
                    >
                      Launch in new tab ↗
                    </button>
                  </div>

                  {/* Iframe View Container */}
                  <div className="relative w-full h-[650px] sm:h-[750px] bg-slate-950">
                    {!iframeLoaded && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900 text-white z-10">
                        <Loader2 className="h-8 w-8 animate-spin text-blue-500 mb-3" />
                        <span className="text-xs font-medium text-slate-300">Connecting to Google Drive course content...</span>
                      </div>
                    )}
                    <iframe
                      id="course-drive-iframe"
                      src={embedUrl}
                      title="PTC IELTS Course"
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                      allowFullScreen
                      onLoad={() => setIframeLoaded(true)}
                    />
                  </div>

                  {/* Viewer Footer */}
                  <div className="p-4 bg-slate-50 dark:bg-slate-850 border-t border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
                    <div className="flex items-center space-x-2">
                      <ShieldCheck className="h-4 w-4 text-emerald-500" />
                      <span>PTC IELTS Official Curriculum</span>
                    </div>
                    <div className="flex items-center space-x-4">
                      <button
                        onClick={() => setIsCourseStarted(false)}
                        className="text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 font-semibold cursor-pointer"
                      >
                        Course Overview
                      </button>
                      <button
                        onClick={handleOpenExternal}
                        className="text-blue-600 dark:text-blue-400 font-bold hover:underline cursor-pointer"
                      >
                        Open Drive Folder ↗
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
