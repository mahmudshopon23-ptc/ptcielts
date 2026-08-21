import React, { useState, useEffect, useMemo } from "react";
import { 
  GraduationCap, 
  ArrowLeft, 
  BookOpen, 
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
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Maximize2,
  Minimize2,
  Volume2,
  PenTool,
  Mic,
  FolderTree,
  Search,
  Sparkles,
  Bookmark,
  Check,
  Edit3,
  X,
  Tv,
  ListOrdered,
  FileCheck2,
  Layout,
  Share2,
  Download,
  AlertTriangle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { supabase } from "../lib/supabase";
import { OFFICIAL_COURSE_MODULES, CourseModule, CourseLesson } from "../data/courseData";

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
  // Navigation & View states
  const [activeTab, setActiveTab] = useState<"player" | "explorer" | "notes">("player");
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filterType, setFilterType] = useState<"all" | "video" | "pdf">("all");

  // Selection states
  const [selectedModuleId, setSelectedModuleId] = useState<string>(OFFICIAL_COURSE_MODULES[0].id);
  const [selectedLesson, setSelectedLesson] = useState<CourseLesson>(OFFICIAL_COURSE_MODULES[0].lessons[0]);
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({
    "mod-fundamental": true,
    "mod-listening": true,
    "mod-reading": true,
    "mod-speaking": true,
    "mod-writing-task-1": true,
    "mod-writing-task-2": true,
  });

  // Player iframe loading state
  const [iframeLoading, setIframeLoading] = useState<boolean>(true);

  // Completed lessons tracking
  const [completedLessons, setCompletedLessons] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("ptc_course_completed_lessons");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Student personal notes per lesson
  const [lessonNotes, setLessonNotes] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem("ptc_course_lesson_notes");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [activeNoteText, setActiveNoteText] = useState<string>("");
  const [noteSavedToast, setNoteSavedToast] = useState<boolean>(false);

  // Supabase Drive link state (for the master raw explorer)
  const [driveLink, setDriveLink] = useState<string | null>(null);
  const [rowId, setRowId] = useState<number | null>(null);
  const [loadingLink, setLoadingLink] = useState<boolean>(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [inputDriveLink, setInputDriveLink] = useState<string>("");
  const [savingLink, setSavingLink] = useState<boolean>(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  // Sync active lesson note when lesson changes
  useEffect(() => {
    setActiveNoteText(lessonNotes[selectedLesson.id] || "");
    setIframeLoading(true);
  }, [selectedLesson.id]);

  // Fetch Supabase master drive link
  const fetchCourseLink = async () => {
    setLoadingLink(true);
    try {
      const { data, error } = await supabase.from("course_links").select("*");
      if (!error && data && data.length > 0) {
        const row = data[0];
        setRowId(row.id || 1);
        const link = row.drive_link || row.drive_url || row.url;
        if (link) {
          setDriveLink(link.trim());
          setInputDriveLink(link.trim());
        }
      }
    } catch (e) {
      console.warn("Could not fetch master link:", e);
    } finally {
      setLoadingLink(false);
    }
  };

  useEffect(() => {
    fetchCourseLink();
  }, []);

  // Toggle Module Accordion
  const toggleModule = (modId: string) => {
    setExpandedModules(prev => ({ ...prev, [modId]: !prev[modId] }));
  };

  // Toggle Lesson Completion
  const toggleLessonCompletion = (lessonId: string) => {
    setCompletedLessons(prev => {
      const exists = prev.includes(lessonId);
      const updated = exists ? prev.filter(id => id !== lessonId) : [...prev, lessonId];
      try {
        localStorage.setItem("ptc_course_completed_lessons", JSON.stringify(updated));
      } catch (e) {
        console.warn(e);
      }
      return updated;
    });
  };

  // Save Note for Current Lesson
  const handleSaveCurrentNote = (text: string) => {
    setActiveNoteText(text);
    const updated = { ...lessonNotes, [selectedLesson.id]: text };
    setLessonNotes(updated);
    try {
      localStorage.setItem("ptc_course_lesson_notes", JSON.stringify(updated));
      setNoteSavedToast(true);
      setTimeout(() => setNoteSavedToast(false), 2000);
    } catch (e) {
      console.warn(e);
    }
  };

  // Calculate overall course progress
  const allLessonsFlat = useMemo(() => {
    return OFFICIAL_COURSE_MODULES.flatMap(m => m.lessons.map(l => ({ ...l, moduleId: m.id, moduleName: m.name })));
  }, []);

  const totalLessonsCount = allLessonsFlat.length;
  const completedCount = completedLessons.length;
  const progressPercentage = Math.round((completedCount / (totalLessonsCount || 1)) * 100);

  // Flattened playlist navigation (Next / Previous)
  const currentLessonIndex = allLessonsFlat.findIndex(l => l.id === selectedLesson.id);
  const prevLesson = currentLessonIndex > 0 ? allLessonsFlat[currentLessonIndex - 1] : null;
  const nextLesson = currentLessonIndex < allLessonsFlat.length - 1 ? allLessonsFlat[currentLessonIndex + 1] : null;

  const handleSelectLesson = (lesson: CourseLesson, modId: string) => {
    setSelectedLesson(lesson);
    setSelectedModuleId(modId);
    setIframeLoading(true);
  };

  // Save updated Google Drive link to Supabase
  const handleSaveDriveLink = async () => {
    if (!inputDriveLink.trim()) return;
    setSavingLink(true);
    setSaveSuccessMsg(null);

    try {
      const trimmed = inputDriveLink.trim();
      if (rowId) {
        const { error } = await supabase
          .from("course_links")
          .update({ drive_link: trimmed })
          .eq("id", rowId);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("course_links")
          .upsert([{ id: 1, drive_link: trimmed }]);
        if (error) throw error;
      }

      setDriveLink(trimmed);
      setSaveSuccessMsg("ড্রাইভ লিংক সফলভাবে ডাটাবেজে আপডেট হয়েছে!");
      setTimeout(() => {
        setIsEditModalOpen(false);
        setSaveSuccessMsg(null);
      }, 1200);
    } catch (err: any) {
      alert("Error saving link: " + (err.message || "Unknown"));
    } finally {
      setSavingLink(false);
    }
  };

  // Filtered module list based on search and type filter
  const filteredModules = useMemo(() => {
    if (!searchQuery.trim() && filterType === "all") return OFFICIAL_COURSE_MODULES;

    return OFFICIAL_COURSE_MODULES.map(mod => {
      const matchingLessons = mod.lessons.filter(lesson => {
        const matchesSearch = !searchQuery.trim() || 
          lesson.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          mod.name.toLowerCase().includes(searchQuery.toLowerCase());
        
        const matchesType = filterType === "all" || lesson.type === filterType;
        return matchesSearch && matchesType;
      });

      return {
        ...mod,
        lessons: matchingLessons
      };
    }).filter(mod => mod.lessons.length > 0);
  }, [searchQuery, filterType]);

  // Current active module metadata
  const currentModule = OFFICIAL_COURSE_MODULES.find(m => m.id === selectedModuleId) || OFFICIAL_COURSE_MODULES[0];

  return (
    <div id="ptc-course-portal" className="max-w-7xl mx-auto py-4 px-3 sm:px-6 font-sans text-left">
      
      {/* ================= 1. TOP HEADER & PROGRESS ================= */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 mb-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Left Title & Status */}
          <div className="flex items-start space-x-3.5">
            <div className="h-12 w-12 rounded-xl bg-blue-600 dark:bg-blue-500 text-white flex items-center justify-center shadow-xs shrink-0 mt-0.5">
              <GraduationCap className="h-6 w-6 stroke-[2]" />
            </div>
            
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400 tracking-wider uppercase">
                  PTC IELTS Academic Academy
                </span>
                <span className="text-slate-300 dark:text-slate-700">•</span>
                {isPremium ? (
                  <span className="inline-flex items-center space-x-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md border border-emerald-200/60 dark:border-emerald-800/60">
                    <ShieldCheck className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                    <span>Full LMS Access Unlocked</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center space-x-1 text-[11px] font-semibold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded-md border border-amber-200/60 dark:border-amber-800/60">
                    <Lock className="h-3 w-3 text-amber-600 dark:text-amber-400" />
                    <span>Premium Course</span>
                  </span>
                )}
              </div>

              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight mt-0.5">
                IELTS Academic Masterclass &amp; Video LMS
              </h1>
              
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
                Watch all video lectures, download practice worksheets, and master IELTS Listening, Reading, Speaking &amp; Writing without leaving the website.
              </p>
            </div>
          </div>

          {/* Right Action Bar */}
          <div className="flex items-center flex-wrap gap-2.5 pt-2 md:pt-0 self-start md:self-center">
            {isPremium && (
              <button
                onClick={() => setIsEditModalOpen(true)}
                className="inline-flex items-center space-x-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-100/70 dark:hover:bg-blue-900/50 px-3.5 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-800/70 transition cursor-pointer"
                title="Change or update Google Drive master link"
              >
                <Edit3 className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                <span>Update Master Link</span>
              </button>
            )}

            {onBackToDashboard && (
              <button
                id="course-back-to-dashboard-btn"
                onClick={onBackToDashboard}
                className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white px-3.5 py-2 rounded-xl bg-slate-100/80 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 transition cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Dashboard</span>
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar & View Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/80">
          
          {/* Navigation Tabs */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-1 sm:pb-0">
            <button
              onClick={() => setActiveTab("player")}
              className={`inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === "player"
                  ? "bg-blue-600 text-white shadow-xs font-bold"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <Tv className="h-3.5 w-3.5" />
              <span>In-App Course Player</span>
            </button>

            <button
              onClick={() => setActiveTab("notes")}
              className={`inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === "notes"
                  ? "bg-blue-600 text-white shadow-xs font-bold"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span>Study Notes ({Object.keys(lessonNotes).length})</span>
            </button>

            <button
              onClick={() => setActiveTab("explorer")}
              className={`inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === "explorer"
                  ? "bg-blue-600 text-white shadow-xs font-bold"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <FolderTree className="h-3.5 w-3.5" />
              <span>Google Drive Raw Explorer</span>
            </button>
          </div>

          {/* Course Completion Meter */}
          {isPremium && (
            <div className="flex items-center space-x-3 bg-slate-50 dark:bg-slate-850 px-3.5 py-1.5 rounded-xl border border-slate-200/60 dark:border-slate-800 shrink-0">
              <div className="text-right">
                <div className="text-[11px] font-bold text-slate-800 dark:text-slate-200">
                  {completedCount} of {totalLessonsCount} Completed
                </div>
                <div className="text-[10px] text-slate-400 font-medium">
                  {progressPercentage}% Total Progress
                </div>
              </div>
              <div className="w-20 bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ================= 2. LOCKED STATE (NON-PREMIUM) ================= */}
      {!isPremium && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl p-6 sm:p-10 shadow-xs text-center max-w-2xl mx-auto">
          <div className="h-16 w-16 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200/80 dark:border-amber-800/80 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-5 mx-auto">
            <Lock className="h-8 w-8" />
          </div>

          <span className="text-[11px] font-bold tracking-widest text-amber-700 dark:text-amber-400 uppercase bg-amber-100/70 dark:bg-amber-950 px-3 py-1 rounded-full mb-3 inline-block">
            Premium Course Enrollment Required
          </span>

          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight mb-2">
            Unlock Full In-App Video Classes &amp; Materials
          </h2>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
            Get complete in-app video lectures, downloadable PDFs, and practice worksheets for all 6 modules (Listening, Reading, Writing Task 1 &amp; 2, Speaking, and Fundamentals).
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left mb-8">
            <div className="flex items-center space-x-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200/70 dark:border-slate-800">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">In-App Streaming (No Download)</span>
            </div>
            <div className="flex items-center space-x-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200/70 dark:border-slate-800">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">37 Video Classes &amp; Practice PDFs</span>
            </div>
            <div className="flex items-center space-x-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200/70 dark:border-slate-800">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Progress Tracker &amp; Auto-Save Notes</span>
            </div>
            <div className="flex items-center space-x-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200/70 dark:border-slate-800">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Band 8.0+ Exam Strategy</span>
            </div>
          </div>

          {onUpgradeClick && (
            <button
              id="course-upgrade-btn"
              onClick={onUpgradeClick}
              className="inline-flex items-center space-x-2 px-8 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold shadow-sm transition-all cursor-pointer"
            >
              <Zap className="h-4 w-4 fill-current text-amber-300" />
              <span>Upgrade to Premium to Start Learning</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>
      )}

      {/* ================= 3. UNLOCKED: IN-APP COURSE PLAYER WORKSPACE ================= */}
      {isPremium && activeTab === "player" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT 8 COLS: VIDEO / PDF THEATER PLAYER */}
          <div className="lg:col-span-8 space-y-4">
            
            {/* Player Card */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm flex flex-col">
              
              {/* Player Top Meta Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 bg-slate-50 dark:bg-slate-850 border-b border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center space-x-2.5 min-w-0">
                  <span className="text-[10px] font-bold text-blue-700 dark:text-blue-300 bg-blue-100/70 dark:bg-blue-950 px-2 py-0.5 rounded-md uppercase shrink-0">
                    {currentModule.moduleCode}
                  </span>
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                    {selectedLesson.title}
                  </h3>
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  <button
                    onClick={() => {
                      setIframeLoading(true);
                      const iframe = document.getElementById("ptc-lesson-iframe") as HTMLIFrameElement;
                      if (iframe) iframe.src = iframe.src;
                    }}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-750 transition cursor-pointer"
                    title="Reload Player"
                  >
                    <RotateCw className="h-3.5 w-3.5" />
                  </button>

                  <button
                    onClick={() => setIsFullscreen(!isFullscreen)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-750 transition cursor-pointer"
                    title={isFullscreen ? "Exit Fullscreen" : "Fullscreen Player"}
                  >
                    {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>

              {/* Direct In-App Streaming Viewer (No Google Drive Redirect!) */}
              <div className={`relative w-full bg-slate-950 transition-all duration-300 ${isFullscreen ? "fixed inset-0 z-50 h-screen w-screen" : "h-[400px] sm:h-[480px] md:h-[520px]"}`}>
                
                {isFullscreen && (
                  <button
                    onClick={() => setIsFullscreen(false)}
                    className="absolute top-4 right-4 z-50 p-2 rounded-xl bg-slate-900/90 text-white hover:bg-slate-800 border border-slate-700 shadow-lg cursor-pointer"
                  >
                    <Minimize2 className="h-5 w-5" />
                  </button>
                )}

                {iframeLoading && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950 text-white z-10">
                    <Loader2 className="h-8 w-8 animate-spin text-blue-500 mb-3" />
                    <span className="text-xs font-medium text-slate-300">
                      Loading {selectedLesson.type === "video" ? "Video Class" : "Worksheet PDF"} inside website...
                    </span>
                  </div>
                )}

                {/* GOOGLE DRIVE PREVIEW EMBED - DIRECT IN-APP HTML5 MEDIA */}
                <iframe
                  id="ptc-lesson-iframe"
                  src={`https://drive.google.com/file/d/${selectedLesson.id}/preview`}
                  title={selectedLesson.title}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  allowFullScreen
                  onLoad={() => setIframeLoading(false)}
                />
              </div>

              {/* Player Bottom Control & Navigation Bar */}
              <div className="p-4 bg-slate-50/80 dark:bg-slate-850 border-t border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
                
                {/* Complete Toggle */}
                <button
                  onClick={() => toggleLessonCompletion(selectedLesson.id)}
                  className={`inline-flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    completedLessons.includes(selectedLesson.id)
                      ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs"
                      : "bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100"
                  }`}
                >
                  <CheckCircle2 className={`h-4 w-4 ${completedLessons.includes(selectedLesson.id) ? "text-white" : "text-slate-400"}`} />
                  <span>{completedLessons.includes(selectedLesson.id) ? "Completed (ক্লাস শেষ হয়েছে)" : "Mark as Completed"}</span>
                </button>

                {/* Previous & Next Buttons */}
                <div className="flex items-center space-x-2">
                  <button
                    disabled={!prevLesson}
                    onClick={() => {
                      if (prevLesson) handleSelectLesson(prevLesson, prevLesson.moduleId);
                    }}
                    className={`inline-flex items-center space-x-1 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                      prevLesson 
                        ? "bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 cursor-pointer"
                        : "opacity-40 cursor-not-allowed bg-slate-100 dark:bg-slate-800 text-slate-400"
                    }`}
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    <span>Previous Lesson</span>
                  </button>

                  <button
                    disabled={!nextLesson}
                    onClick={() => {
                      if (nextLesson) handleSelectLesson(nextLesson, nextLesson.moduleId);
                    }}
                    className={`inline-flex items-center space-x-1 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                      nextLesson 
                        ? "bg-blue-600 hover:bg-blue-700 text-white shadow-xs cursor-pointer"
                        : "opacity-40 cursor-not-allowed bg-slate-100 dark:bg-slate-800 text-slate-400"
                    }`}
                  >
                    <span>Next Lesson</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* In-Class Scratchpad / Note Writer */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <Bookmark className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                    Personal Lecture Notes &amp; Vocabulary
                  </h4>
                </div>
                {noteSavedToast && (
                  <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md">
                    Auto-saved!
                  </span>
                )}
              </div>

              <textarea
                value={activeNoteText}
                onChange={(e) => handleSaveCurrentNote(e.target.value)}
                placeholder={`Write down important tips, rules, or vocabulary for "${selectedLesson.title}" here... (Auto-saved)`}
                rows={3}
                className="w-full text-xs p-3 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-slate-100 placeholder-slate-400"
              />
            </div>
          </div>

          {/* RIGHT 4 COLS: INTERACTIVE COURSE PLAYLIST & MODULES */}
          <div className="lg:col-span-4 space-y-4">
            
            {/* Playlist Container Card */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col max-h-[820px]">
              
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center space-x-2">
                  <ListOrdered className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                    Course Curriculum Playlist
                  </h3>
                </div>
                <span className="text-[11px] text-slate-500 font-medium">
                  {totalLessonsCount} items
                </span>
              </div>

              {/* Search & Filter Bar */}
              <div className="mt-3 space-y-2">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search classes, letters, topics..."
                    className="w-full pl-8.5 pr-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-800 dark:text-slate-200"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* Filter Pills */}
                <div className="flex items-center space-x-1.5 text-[10px] font-semibold">
                  <button
                    onClick={() => setFilterType("all")}
                    className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                      filterType === "all"
                        ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    All ({totalLessonsCount})
                  </button>
                  <button
                    onClick={() => setFilterType("video")}
                    className={`px-2.5 py-1 rounded-md transition cursor-pointer flex items-center space-x-1 ${
                      filterType === "video"
                        ? "bg-blue-600 text-white"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    <Video className="h-3 w-3" />
                    <span>Videos</span>
                  </button>
                  <button
                    onClick={() => setFilterType("pdf")}
                    className={`px-2.5 py-1 rounded-md transition cursor-pointer flex items-center space-x-1 ${
                      filterType === "pdf"
                        ? "bg-blue-600 text-white"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    <FileText className="h-3 w-3" />
                    <span>PDF Sheets</span>
                  </button>
                </div>
              </div>

              {/* Accordion Module List (Scrollable) */}
              <div className="mt-3 overflow-y-auto space-y-2.5 pr-1 flex-1">
                {filteredModules.length === 0 ? (
                  <div className="text-center py-8 text-xs text-slate-400">
                    No lectures found matching "{searchQuery}"
                  </div>
                ) : (
                  filteredModules.map((mod) => {
                    const isExpanded = expandedModules[mod.id] ?? true;
                    const modCompletedCount = mod.lessons.filter(l => completedLessons.includes(l.id)).length;

                    return (
                      <div 
                        key={mod.id}
                        className="border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-hidden bg-slate-50/50 dark:bg-slate-850/50"
                      >
                        {/* Module Header Toggle */}
                        <button
                          onClick={() => toggleModule(mod.id)}
                          className="w-full flex items-center justify-between p-3 text-left hover:bg-slate-100/80 dark:hover:bg-slate-800 transition cursor-pointer"
                        >
                          <div className="flex items-center space-x-2 min-w-0">
                            <span className="text-[10px] font-bold font-mono text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950 px-1.5 py-0.5 rounded">
                              {mod.moduleCode}
                            </span>
                            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                              {mod.name}
                            </span>
                          </div>

                          <div className="flex items-center space-x-1.5 shrink-0">
                            <span className="text-[10px] text-slate-400 font-medium">
                              {modCompletedCount}/{mod.lessons.length}
                            </span>
                            <ChevronDown className={`h-3.5 w-3.5 text-slate-400 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                          </div>
                        </button>

                        {/* Module Lessons List */}
                        {isExpanded && (
                          <div className="p-1.5 space-y-1 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
                            {mod.lessons.map((lesson) => {
                              const isSelected = selectedLesson.id === lesson.id;
                              const isCompleted = completedLessons.includes(lesson.id);

                              return (
                                <div
                                  key={lesson.id}
                                  onClick={() => handleSelectLesson(lesson, mod.id)}
                                  className={`flex items-center justify-between p-2.5 rounded-lg text-xs transition-all cursor-pointer ${
                                    isSelected
                                      ? "bg-blue-50 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 font-bold border border-blue-200/80 dark:border-blue-800/80"
                                      : "hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300 border border-transparent"
                                  }`}
                                >
                                  <div className="flex items-center space-x-2.5 min-w-0">
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        toggleLessonCompletion(lesson.id);
                                      }}
                                      className="shrink-0 p-0.5 text-slate-300 hover:text-emerald-500 cursor-pointer"
                                      title={isCompleted ? "Mark incomplete" : "Mark completed"}
                                    >
                                      {isCompleted ? (
                                        <CheckCircle2 className="h-4 w-4 text-emerald-500 fill-emerald-50" />
                                      ) : (
                                        <div className="h-3.5 w-3.5 rounded-full border border-slate-300 dark:border-slate-600" />
                                      )}
                                    </button>

                                    <div className="truncate">
                                      <div className="flex items-center space-x-1.5">
                                        {lesson.type === "video" ? (
                                          <Video className="h-3 w-3 text-blue-500 shrink-0" />
                                        ) : (
                                          <FileText className="h-3 w-3 text-purple-500 shrink-0" />
                                        )}
                                        <span className="truncate">{lesson.title}</span>
                                      </div>
                                    </div>
                                  </div>

                                  <div className="flex items-center space-x-1.5 shrink-0 pl-2">
                                    {lesson.duration && (
                                      <span className="text-[10px] text-slate-400 font-normal">
                                        {lesson.duration}
                                      </span>
                                    )}
                                    {isSelected && (
                                      <span className="h-1.5 w-1.5 rounded-full bg-blue-600 animate-pulse" />
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= 4. STUDY NOTES TAB ================= */}
      {isPremium && activeTab === "notes" && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Saved Class Notes &amp; Summaries
              </h3>
              <p className="text-xs text-slate-500">
                All personal lecture notes you took while watching video masterclasses
              </p>
            </div>
            <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950 px-3 py-1 rounded-lg">
              {Object.keys(lessonNotes).filter(k => lessonNotes[k]?.trim()).length} Notes Saved
            </span>
          </div>

          {Object.keys(lessonNotes).filter(k => lessonNotes[k]?.trim()).length === 0 ? (
            <div className="text-center py-12">
              <Bookmark className="h-8 w-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
              <p className="text-xs text-slate-500">You haven't written any notes yet.</p>
              <p className="text-[11px] text-slate-400 mt-1">Open any video lesson in the In-App Player to write notes below the video.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {allLessonsFlat
                .filter(lesson => lessonNotes[lesson.id]?.trim())
                .map(lesson => (
                  <div 
                    key={lesson.id}
                    className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-850 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950 px-2 py-0.5 rounded">
                          {lesson.moduleName}
                        </span>
                        <button
                          onClick={() => {
                            setSelectedLesson(lesson);
                            setSelectedModuleId(lesson.moduleId);
                            setActiveTab("player");
                          }}
                          className="text-xs text-blue-600 font-bold hover:underline cursor-pointer flex items-center space-x-1"
                        >
                          <span>Play Class</span>
                          <ChevronRight className="h-3 w-3" />
                        </button>
                      </div>

                      <h4 className="text-xs font-bold text-slate-900 dark:text-white mb-2">
                        {lesson.title}
                      </h4>

                      <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-relaxed bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-200/60 dark:border-slate-800">
                        {lessonNotes[lesson.id]}
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {/* ================= 5. MASTER GOOGLE DRIVE RAW EXPLORER TAB ================= */}
      {isPremium && activeTab === "explorer" && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs flex flex-col">
          <div className="p-4 bg-slate-50 dark:bg-slate-850 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <FolderTree className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                Google Drive Raw Master Folder Explorer
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setIsEditModalOpen(true)}
                className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 cursor-pointer"
              >
                <Edit3 className="h-3 w-3" />
                <span>Change Link</span>
              </button>
              {driveLink && (
                <a
                  href={driveLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                >
                  <ExternalLink className="h-3 w-3" />
                  <span>Open Drive Tab</span>
                </a>
              )}
            </div>
          </div>

          <div className="h-[600px] bg-slate-950">
            <iframe
              src={`https://drive.google.com/embeddedfolderview?id=1BHWs15dXZZBAel13dP1A8jKkTJTjoIZF#grid`}
              title="Google Drive Folder Explorer"
              className="w-full h-full border-0"
              allowFullScreen
            />
          </div>
        </div>
      )}

      {/* ================= 6. UPDATE GOOGLE DRIVE LINK MODAL ================= */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-xl relative text-left">
            <button
              onClick={() => setIsEditModalOpen(false)}
              className="absolute right-4 top-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center space-x-3 mb-4">
              <div className="h-10 w-10 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Edit3 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Update Master Google Drive Link
                </h3>
                <p className="text-xs text-slate-500">
                  Enter your Google Drive folder link to sync with Supabase
                </p>
              </div>
            </div>

            {saveSuccessMsg && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-800 dark:text-emerald-200 flex items-center space-x-2">
                <Check className="h-4 w-4 text-emerald-600" />
                <span>{saveSuccessMsg}</span>
              </div>
            )}

            <div className="space-y-3 mb-6">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Google Drive URL
              </label>
              <input
                type="text"
                value={inputDriveLink}
                onChange={(e) => setInputDriveLink(e.target.value)}
                placeholder="https://drive.google.com/drive/folders/..."
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
              />
            </div>

            <div className="flex items-center justify-end space-x-3">
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                disabled={savingLink || !inputDriveLink.trim()}
                onClick={handleSaveDriveLink}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs flex items-center space-x-2 cursor-pointer disabled:opacity-50"
              >
                {savingLink && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Save Link to Database</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
