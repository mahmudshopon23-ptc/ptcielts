import React, { useState, useEffect } from "react";
import { 
  Folder, 
  FolderOpen, 
  ArrowLeft, 
  ChevronRight, 
  Play, 
  Video, 
  FileText, 
  Maximize2, 
  Minimize2, 
  ListOrdered, 
  X, 
  ChevronLeft,
  CheckCircle2,
  Sparkles,
  Layers,
  BookOpen,
  Headphones,
  FileCheck,
  Mic,
  PenTool,
  RotateCw,
  Eye,
  EyeOff
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { OFFICIAL_COURSE_MODULES, CourseModule, CourseLesson, IELTS_FULL_COURSE_COVER_IMAGE } from "../data/courseData";

interface CourseSectionProps {
  onBackToDashboard?: () => void;
  candidateName?: string;
  isPremium?: boolean;
  onUpgradeClick?: () => void;
}

type ViewLevel = "root" | "modules" | "player";

export default function CourseSection({ 
  onBackToDashboard, 
  candidateName, 
  isPremium = true, 
  onUpgradeClick 
}: CourseSectionProps) {
  // Navigation level: 'root' (IELTS Full Course folder) -> 'modules' (6 folders) -> 'player' (Video/Lessons)
  const [currentLevel, setCurrentLevel] = useState<ViewLevel>("root");
  
  // Selected Module & Selected Lesson
  const [selectedModule, setSelectedModule] = useState<CourseModule>(OFFICIAL_COURSE_MODULES[0]);
  const [selectedLesson, setSelectedLesson] = useState<CourseLesson>(OFFICIAL_COURSE_MODULES[0].lessons[0]);
  
  // Player state
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showFloatingPlaylist, setShowFloatingPlaylist] = useState<boolean>(true);
  const [iframeKey, setIframeKey] = useState<number>(0);

  // Completed lessons tracking in localStorage
  const [completedLessons, setCompletedLessons] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("ptc_completed_lessons");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const toggleComplete = (lessonId: string) => {
    setCompletedLessons(prev => {
      const next = prev.includes(lessonId) 
        ? prev.filter(id => id !== lessonId) 
        : [...prev, lessonId];
      try {
        localStorage.setItem("ptc_completed_lessons", JSON.stringify(next));
      } catch (e) {
        console.warn(e);
      }
      return next;
    });
  };

  // Select module and go to player
  const handleOpenModule = (mod: CourseModule) => {
    setSelectedModule(mod);
    // Default to the first lesson in this module
    setSelectedLesson(mod.lessons[0] || OFFICIAL_COURSE_MODULES[0].lessons[0]);
    setCurrentLevel("player");
    setIframeKey(prev => prev + 1);
  };

  // Next / Previous navigation within the current module
  const currentLessonIndex = selectedModule.lessons.findIndex(l => l.id === selectedLesson.id);
  const prevLesson = currentLessonIndex > 0 ? selectedModule.lessons[currentLessonIndex - 1] : null;
  const nextLesson = currentLessonIndex < selectedModule.lessons.length - 1 ? selectedModule.lessons[currentLessonIndex + 1] : null;

  const handleSelectLesson = (lesson: CourseLesson) => {
    setSelectedLesson(lesson);
    setIframeKey(prev => prev + 1);
  };

  // Module Icon Helper
  const getModuleIcon = (id: string) => {
    switch (id) {
      case "mod-fundamental":
        return <BookOpen className="h-6 w-6 text-blue-600 dark:text-blue-400" />;
      case "mod-listening":
        return <Headphones className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />;
      case "mod-reading":
        return <FileCheck className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />;
      case "mod-speaking":
        return <Mic className="h-6 w-6 text-purple-600 dark:text-purple-400" />;
      case "mod-writing-task-1":
        return <PenTool className="h-6 w-6 text-amber-600 dark:text-amber-400" />;
      case "mod-writing-task-2":
        return <PenTool className="h-6 w-6 text-rose-600 dark:text-rose-400" />;
      default:
        return <Folder className="h-6 w-6 text-blue-600 dark:text-blue-400" />;
    }
  };

  const totalAllLessons = OFFICIAL_COURSE_MODULES.reduce((acc, m) => acc + m.lessons.length, 0);
  const totalCompletedAll = completedLessons.length;

  return (
    <div id="course-section-container" className="max-w-6xl mx-auto py-6 px-4 sm:px-6 font-sans text-left min-h-[75vh]">
      
      {/* ================= TOP BREADCRUMB & BACK BAR ================= */}
      <div className="flex items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-200/80 dark:border-slate-800">
        
        {/* Breadcrumb Navigation */}
        <div className="flex items-center space-x-2 text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 flex-wrap">
          {onBackToDashboard && (
            <button
              onClick={onBackToDashboard}
              className="hover:text-slate-900 dark:hover:text-white transition flex items-center space-x-1 cursor-pointer"
            >
              <span>Dashboard</span>
            </button>
          )}

          {onBackToDashboard && <ChevronRight className="h-3.5 w-3.5 text-slate-400" />}

          <button
            onClick={() => setCurrentLevel("root")}
            className={`transition cursor-pointer ${
              currentLevel === "root"
                ? "font-bold text-slate-900 dark:text-white"
                : "hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            Courses
          </button>

          {currentLevel !== "root" && (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
              <button
                onClick={() => setCurrentLevel("modules")}
                className={`transition cursor-pointer ${
                  currentLevel === "modules"
                    ? "font-bold text-slate-900 dark:text-white"
                    : "hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                IELTS Full Course
              </button>
            </>
          )}

          {currentLevel === "player" && (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
              <span className="font-bold text-blue-600 dark:text-blue-400 truncate max-w-[200px] sm:max-w-xs">
                {selectedModule.name}
              </span>
            </>
          )}
        </div>

        {/* Back Level Button */}
        {currentLevel !== "root" && (
          <button
            onClick={() => {
              if (currentLevel === "player") {
                setCurrentLevel("modules");
              } else if (currentLevel === "modules") {
                setCurrentLevel("root");
              }
            }}
            className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back</span>
          </button>
        )}
      </div>

      {/* ================= LEVEL 1: ROOT VIEW (IELTS FULL COURSE FOLDER) ================= */}
      {currentLevel === "root" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
          className="space-y-6"
        >
          {/* Header Description */}
          <div className="text-left">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              Academic IELTS Master Courses
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Select the course folder below to view modules and start video lessons.
            </p>
          </div>

          {/* Master Course Folder Card */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
            <div
              id="ielts-full-course-folder-card"
              onClick={() => setCurrentLevel("modules")}
              className="group relative bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xs hover:shadow-xl hover:border-blue-500/60 dark:hover:border-blue-500/50 transition-all duration-300 cursor-pointer flex flex-col justify-between"
            >
              <div>
                {/* Course Poster / Cover Image Thumbnail */}
                <div className="relative w-full h-52 sm:h-64 overflow-hidden bg-slate-950">
                  <img
                    src={IELTS_FULL_COURSE_COVER_IMAGE}
                    alt="IELTS Full Course Official Cover"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent pointer-events-none" />
                  
                  {/* Floating Module Badge & Icon */}
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
                    <div className="h-10 w-10 rounded-xl bg-slate-900/80 backdrop-blur-md border border-white/20 text-white flex items-center justify-center shadow-md">
                      <FolderOpen className="h-5 w-5 stroke-[2]" />
                    </div>
                    
                    <span className="text-[11px] font-bold text-white bg-blue-600/90 backdrop-blur-md border border-blue-400/40 px-3 py-1 rounded-full uppercase tracking-wider shadow-md">
                      6 Modules Included
                    </span>
                  </div>

                  {/* Bottom Image Overlay Title */}
                  <div className="absolute bottom-3 left-4 right-4 text-white pointer-events-none">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-blue-300 font-bold block mb-0.5">
                      Academic Syllabus
                    </span>
                    <h3 className="text-lg sm:text-xl font-black tracking-tight text-white drop-shadow-xs">
                      IELTS Full Course
                    </h3>
                  </div>
                </div>

                {/* Body Content */}
                <div className="p-6 sm:p-7">
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Complete video syllabus covering Fundamentals, Listening, Reading, Speaking, and Writing Task 1 &amp; 2 with official practice sheets and strategies.
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-2 text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                    <div className="flex items-center space-x-1.5 bg-slate-50 dark:bg-slate-850 p-2 rounded-xl border border-slate-100 dark:border-slate-800">
                      <Video className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                      <span>37 Lectures</span>
                    </div>
                    <div className="flex items-center space-x-1.5 bg-slate-50 dark:bg-slate-850 p-2 rounded-xl border border-slate-100 dark:border-slate-800">
                      <FileText className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                      <span>Practice Sheets</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Footer */}
              <div className="p-6 sm:p-7 pt-0 border-t border-slate-100 dark:border-slate-850 flex items-center justify-between mt-2">
                <div className="flex items-center space-x-2 text-xs font-semibold text-slate-500 dark:text-slate-400 pt-4">
                  <Sparkles className="h-4 w-4 text-amber-500" />
                  <span>Masterclass Syllabus</span>
                </div>

                <div className="inline-flex items-center space-x-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 group-hover:translate-x-1 transition-transform pt-4">
                  <span>Open Folder</span>
                  <ChevronRight className="h-4 w-4" />
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* ================= LEVEL 2: 6 MODULES FOLDERS VIEW ================= */}
      {currentLevel === "modules" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
          className="space-y-6"
        >
          {/* Header Banner with Course Image */}
          <div className="relative overflow-hidden rounded-3xl bg-slate-900 border border-slate-800 p-6 sm:p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-md">
            <div className="absolute inset-0 opacity-15 pointer-events-none">
              <img
                src={IELTS_FULL_COURSE_COVER_IMAGE}
                alt=""
                className="w-full h-full object-cover object-center filter blur-xs"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="relative z-10 space-y-2 text-left max-w-xl">
              <div className="inline-flex items-center space-x-2 bg-blue-500/20 border border-blue-400/30 px-3 py-1 rounded-full text-[11px] font-bold text-blue-300">
                <FolderOpen className="h-3.5 w-3.5" />
                <span>IELTS Full Course Syllabus</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                Course Modules &amp; Video Classes
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Choose a module folder below to stream interactive video classes and access downloadable worksheets.
              </p>
            </div>

            <div className="relative z-10 flex flex-col sm:flex-row md:flex-col items-center gap-3 shrink-0">
              <div className="bg-white/10 backdrop-blur-md border border-white/10 px-4 py-2.5 rounded-2xl text-center">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block font-bold">Total Modules</span>
                <span className="text-xl font-black text-white font-mono">6 Modules</span>
              </div>
              <div className="bg-white/10 backdrop-blur-md border border-white/10 px-4 py-2.5 rounded-2xl text-center">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block font-bold">Completed</span>
                <span className="text-xl font-black text-emerald-400 font-mono">{totalCompletedAll}/{totalAllLessons}</span>
              </div>
            </div>
          </div>

          {/* 6 Modules Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {OFFICIAL_COURSE_MODULES.map((module, idx) => {
              const completedInMod = module.lessons.filter(l => completedLessons.includes(l.id)).length;
              const videoCount = module.lessons.filter(l => l.type === "video").length;
              const pdfCount = module.lessons.filter(l => l.type === "pdf").length;

              return (
                <div
                  key={module.id}
                  onClick={() => handleOpenModule(module)}
                  className="group bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 shadow-xs hover:shadow-md hover:border-blue-500/60 dark:hover:border-blue-500/50 transition-all duration-200 cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    {/* Top Folder Icon & Code */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="h-12 w-12 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200/70 dark:border-slate-800 flex items-center justify-center group-hover:scale-105 transition-transform">
                        {getModuleIcon(module.id)}
                      </div>

                      <span className="text-[10px] font-bold font-mono text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                        {module.moduleCode}
                      </span>
                    </div>

                    {/* Title & Description */}
                    <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {module.name}
                    </h3>

                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
                      {module.description}
                    </p>
                  </div>

                  {/* Footer Meta */}
                  <div className="mt-5 pt-3.5 border-t border-slate-100 dark:border-slate-850 flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-2 text-slate-500 dark:text-slate-400 text-[11px] font-medium">
                      <span>{videoCount} Videos</span>
                      {pdfCount > 0 && (
                        <>
                          <span>•</span>
                          <span>{pdfCount} PDFs</span>
                        </>
                      )}
                    </div>

                    <div className="inline-flex items-center space-x-1 font-bold text-blue-600 dark:text-blue-400 group-hover:translate-x-1 transition-transform">
                      <span>Enter</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* ================= LEVEL 3: CLASS PLAYER & FLOATING LESSONS ================= */}
      {currentLevel === "player" && (
        <motion.div
          initial={{ opacity: 0, scale: 0.99 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="space-y-4"
        >
          {/* Active Class Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center space-x-3 min-w-0">
              <span className="text-[10px] font-bold font-mono text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950 px-2 py-1 rounded shrink-0">
                {selectedModule.moduleCode}
              </span>
              <div className="truncate">
                <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                  {selectedLesson.title}
                </h2>
                <p className="text-[11px] text-slate-400">
                  {selectedModule.name}
                </p>
              </div>
            </div>

            {/* Top Player Action Toggles */}
            <div className="flex items-center space-x-2 shrink-0 self-end sm:self-center">
              {/* Toggle Floating Lessons Playlist */}
              <button
                onClick={() => setShowFloatingPlaylist(!showFloatingPlaylist)}
                className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  showFloatingPlaylist
                    ? "bg-blue-600 text-white shadow-xs"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
                }`}
                title="Toggle Lessons Window"
              >
                <ListOrdered className="h-3.5 w-3.5" />
                <span>{showFloatingPlaylist ? "Hide Lessons" : "Show Lessons"}</span>
              </button>

              {/* Fullscreen Player Toggle */}
              <button
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
                title={isFullscreen ? "Exit Fullscreen" : "Fullscreen Video"}
              >
                {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Main Video Theater & Side / Floating Lessons Grid */}
          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            
            {/* VIDEO PLAYER (Span 8 or Span 12 based on playlist state) */}
            <div className={`transition-all duration-300 ${showFloatingPlaylist ? "lg:col-span-8" : "lg:col-span-12"}`}>
              <div className="bg-slate-950 rounded-2xl overflow-hidden shadow-lg border border-slate-800 flex flex-col">
                
                {/* Embedded Video Viewer Frame */}
                <div 
                  className={`relative w-full bg-slate-950 transition-all duration-300 ${
                    isFullscreen 
                      ? "fixed inset-0 z-50 h-screen w-screen rounded-none" 
                      : "h-[420px] sm:h-[500px] md:h-[540px]"
                  }`}
                >
                  {isFullscreen && (
                    <button
                      onClick={() => setIsFullscreen(false)}
                      className="absolute top-4 right-4 z-50 p-2 rounded-xl bg-slate-900/90 text-white hover:bg-slate-800 border border-slate-700 shadow-lg cursor-pointer"
                    >
                      <Minimize2 className="h-5 w-5" />
                    </button>
                  )}

                  {/* Direct clean video stream without external links */}
                  <iframe
                    key={iframeKey}
                    src={`https://drive.google.com/file/d/${selectedLesson.id}/preview`}
                    title={selectedLesson.title}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                    allowFullScreen
                  />
                </div>

                {/* Bottom Video Controls (Previous, Complete, Next) */}
                <div className="p-3.5 bg-slate-900 border-t border-slate-800/80 flex items-center justify-between gap-3">
                  
                  {/* Previous Lesson */}
                  <button
                    disabled={!prevLesson}
                    onClick={() => {
                      if (prevLesson) handleSelectLesson(prevLesson);
                    }}
                    className={`inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                      prevLesson
                        ? "bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                        : "opacity-30 cursor-not-allowed bg-slate-800 text-slate-500"
                    }`}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Previous</span>
                  </button>

                  {/* Mark as Done */}
                  <button
                    onClick={() => toggleComplete(selectedLesson.id)}
                    className={`inline-flex items-center space-x-2 px-4 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                      completedLessons.includes(selectedLesson.id)
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-800 hover:bg-slate-700 text-slate-300"
                    }`}
                  >
                    <CheckCircle2 className={`h-4 w-4 ${completedLessons.includes(selectedLesson.id) ? "text-white" : "text-slate-400"}`} />
                    <span>{completedLessons.includes(selectedLesson.id) ? "Completed" : "Mark as Done"}</span>
                  </button>

                  {/* Next Lesson */}
                  <button
                    disabled={!nextLesson}
                    onClick={() => {
                      if (nextLesson) handleSelectLesson(nextLesson);
                    }}
                    className={`inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                      nextLesson
                        ? "bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
                        : "opacity-30 cursor-not-allowed bg-slate-800 text-slate-500"
                    }`}
                  >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* SIDE / FLOATING LESSONS LIST */}
            {showFloatingPlaylist && (
              <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col max-h-[590px]">
                
                {/* Playlist Header */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center space-x-2">
                    <ListOrdered className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                      {selectedModule.name} Lessons
                    </h3>
                  </div>
                  
                  <span className="text-[10px] font-mono text-slate-400">
                    {selectedModule.lessons.length} items
                  </span>
                </div>

                {/* Lessons Scrollable List */}
                <div className="mt-3 overflow-y-auto space-y-1.5 pr-1 flex-1">
                  {selectedModule.lessons.map((lesson, idx) => {
                    const isSelected = selectedLesson.id === lesson.id;
                    const isDone = completedLessons.includes(lesson.id);

                    return (
                      <div
                        key={lesson.id}
                        onClick={() => handleSelectLesson(lesson)}
                        className={`flex items-center justify-between p-2.5 rounded-xl text-xs transition cursor-pointer ${
                          isSelected
                            ? "bg-blue-50 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 font-bold border border-blue-200/80 dark:border-blue-800/80"
                            : "hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300 border border-transparent"
                        }`}
                      >
                        <div className="flex items-center space-x-2.5 min-w-0">
                          {lesson.type === "video" ? (
                            <Video className={`h-3.5 w-3.5 shrink-0 ${isSelected ? "text-blue-600" : "text-slate-400"}`} />
                          ) : (
                            <FileText className={`h-3.5 w-3.5 shrink-0 ${isSelected ? "text-purple-600" : "text-purple-400"}`} />
                          )}

                          <span className="truncate">{lesson.title}</span>
                        </div>

                        <div className="flex items-center space-x-2 shrink-0 pl-2">
                          {isDone && (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                          )}
                          {lesson.duration && (
                            <span className="text-[10px] text-slate-400 font-normal">
                              {lesson.duration}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}

    </div>
  );
}
