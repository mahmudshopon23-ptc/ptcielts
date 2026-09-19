import React, { useState } from "react";
import { 
  ArrowLeft, 
  Play, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle2, 
  Maximize2, 
  Minimize2, 
  Lock, 
  Sparkles,
  Video,
  FileText
} from "lucide-react";
import { motion } from "motion/react";
import { OFFICIAL_COURSE_MODULES, CourseLesson, IELTS_FULL_COURSE_COVER_IMAGE } from "../data/courseData";

interface CourseSectionProps {
  onBackToDashboard?: () => void;
  candidateName?: string;
  isPremium?: boolean;
  onUpgradeClick?: () => void;
}

// Course Topic Interface
interface CourseTopic {
  id: string;
  name: string; // e.g. "Writing", "Speaking", "Reading", "Listening", "Fundamentals"
  lessons: CourseLesson[];
}

// Consolidate modules into the 5 core clean topics in chronological order
const COURSE_TOPICS: CourseTopic[] = [
  {
    id: "fundamentals",
    name: "Fundamentals",
    lessons: OFFICIAL_COURSE_MODULES.find(m => m.id === "mod-fundamental")?.lessons || []
  },
  {
    id: "listening",
    name: "Listening",
    lessons: OFFICIAL_COURSE_MODULES.find(m => m.id === "mod-listening")?.lessons || []
  },
  {
    id: "reading",
    name: "Reading",
    lessons: OFFICIAL_COURSE_MODULES.find(m => m.id === "mod-reading")?.lessons || []
  },
  {
    id: "writing",
    name: "Writing",
    lessons: [
      // Task 1 Lessons
      ...OFFICIAL_COURSE_MODULES.find(m => m.id === "mod-writing-task-1")?.lessons.map(l => ({
        ...l,
        title: l.title.startsWith("Task") ? l.title : `Task 1 - ${l.title}`
      })) || [],
      // Task 2 Lessons
      ...OFFICIAL_COURSE_MODULES.find(m => m.id === "mod-writing-task-2")?.lessons.map(l => ({
        ...l,
        title: l.title.startsWith("Task") ? l.title : `Task 2 - ${l.title}`
      })) || []
    ]
  },
  {
    id: "speaking",
    name: "Speaking",
    lessons: OFFICIAL_COURSE_MODULES.find(m => m.id === "mod-speaking")?.lessons || []
  }
];

type ViewLevel = "cover" | "topics" | "player";

export default function CourseSection({ 
  candidateName, 
  isPremium = true, 
  onUpgradeClick 
}: CourseSectionProps) {
  // Navigation level: 'cover' -> 'topics' -> 'player'
  const [currentLevel, setCurrentLevel] = useState<ViewLevel>("cover");
  
  // Selected Topic & Selected Lesson
  const [selectedTopic, setSelectedTopic] = useState<CourseTopic>(COURSE_TOPICS[0]);
  const [selectedLesson, setSelectedLesson] = useState<CourseLesson>(COURSE_TOPICS[0].lessons[0]);
  
  // Player state
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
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

  // Handle Cover Photo Click
  const handleCoverClick = () => {
    if (!isPremium) {
      onUpgradeClick?.();
      return;
    }
    setCurrentLevel("topics");
  };

  // Handle Select Topic Click
  const handleSelectTopic = (topic: CourseTopic) => {
    if (!isPremium) {
      onUpgradeClick?.();
      return;
    }
    setSelectedTopic(topic);
    setSelectedLesson(topic.lessons[0] || COURSE_TOPICS[0].lessons[0]);
    setCurrentLevel("player");
    setIframeKey(prev => prev + 1);
  };

  // Lesson selection within player
  const handleSelectLesson = (lesson: CourseLesson) => {
    setSelectedLesson(lesson);
    setIframeKey(prev => prev + 1);
  };

  // Next / Previous navigation within the current topic
  const currentLessonIndex = selectedTopic.lessons.findIndex(l => l.id === selectedLesson.id);
  const prevLesson = currentLessonIndex > 0 ? selectedTopic.lessons[currentLessonIndex - 1] : null;
  const nextLesson = currentLessonIndex < selectedTopic.lessons.length - 1 ? selectedTopic.lessons[currentLessonIndex + 1] : null;

  // Non-Premium Lock Gate (if opened directly without premium)
  if (!isPremium && currentLevel !== "cover") {
    return (
      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-8 md:p-12 text-center max-w-2xl mx-auto my-12 shadow-sm space-y-6">
        <div className="h-16 w-16 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-2xl flex items-center justify-center mx-auto border border-amber-500/20">
          <Lock className="h-8 w-8" />
        </div>
        <div className="space-y-2">
          <span className="text-xs font-mono font-extrabold uppercase tracking-widest text-amber-600 dark:text-amber-400 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
            PREMIUM PASS REQUIRED
          </span>
          <h3 className="font-serif text-2xl font-black text-stone-900 dark:text-stone-100">
            IELTS Master Course Locked
          </h3>
          <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed max-w-md mx-auto">
            Access full IELTS Academic lecture series, masterclass video sessions, and official practice sheets with your Premium Pass.
          </p>
        </div>
        <div className="flex justify-center">
          <button
            onClick={onUpgradeClick}
            className="px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer inline-flex items-center gap-2"
          >
            <Sparkles className="h-4 w-4" />
            <span>Upgrade to Unlock Course</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div id="course-section-container" className="w-full font-sans text-left min-h-[80vh] flex flex-col">

      {/* ================= LEVEL 1: COURSE CARD GRID (NO EXTRA TEXT, CLEAN CARD SIZING FOR FUTURE COURSES) ================= */}
      {currentLevel === "cover" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="w-full max-w-7xl mx-auto py-6 px-4 sm:px-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div
              onClick={handleCoverClick}
              className="group cursor-pointer rounded-2xl overflow-hidden border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:shadow-xl hover:border-blue-500/50 transition-all duration-300 hover:scale-[1.02]"
            >
              <img
                src={IELTS_FULL_COURSE_COVER_IMAGE}
                alt="IELTS Full Course"
                className="w-full h-auto object-cover block select-none"
                loading="eager"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </motion.div>
      )}

      {/* ================= LEVEL 2: TOPICS VIEW (GLASS SCREEN PER TOPIC, BLUE TITLE, NO CLUTTER) ================= */}
      {currentLevel === "topics" && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25 }}
          className="w-full max-w-6xl mx-auto py-4 px-4 sm:px-6 space-y-6"
        >
          {/* Minimalist Top Back Bar */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => setCurrentLevel("cover")}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </button>
          </div>

          {/* Topics Grid: Pure Blue Topic Word at Top, Glass Screen with Play, Zero Supportive Text */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 pt-2">
            {COURSE_TOPICS.map((topic) => (
              <div 
                key={topic.id}
                onClick={() => handleSelectTopic(topic)}
                className="group flex flex-col cursor-pointer transition-transform duration-300 hover:scale-[1.02]"
              >
                {/* Topic Title in BLUE only */}
                <div className="mb-2.5 text-left">
                  <h3 className="text-xl sm:text-2xl font-black text-blue-600 dark:text-blue-400 tracking-tight">
                    {topic.name}
                  </h3>
                </div>

                {/* Glass Effect Screen */}
                <div className="relative aspect-video w-full rounded-2xl overflow-hidden backdrop-blur-xl bg-slate-900/80 dark:bg-slate-950/80 border border-slate-700/60 dark:border-slate-800 shadow-xl group-hover:border-blue-500/70 group-hover:shadow-blue-500/15 transition-all flex items-center justify-center">
                  {/* Glass Screen Subtle Reflection and Gradients */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-blue-900/25 via-transparent to-slate-800/40 pointer-events-none" />
                  <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />
                  
                  {/* Center Glass Play Indicator */}
                  <div className="relative z-10 w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-blue-600/90 text-white flex items-center justify-center shadow-2xl backdrop-blur-md border border-white/25 group-hover:scale-110 group-hover:bg-blue-600 transition-all duration-300">
                    <Play className="h-6 w-6 sm:h-7 sm:w-7 fill-white ml-0.5" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* ================= LEVEL 3: IMMERSIVE 16:9 THEATER PLAYER (13:9 VIDEO, 3:9 NEXT CLASSES) ================= */}
      {currentLevel === "player" && (
        <motion.div
          initial={{ opacity: 0, scale: 0.99 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="w-full px-2 sm:px-4 lg:px-6 py-2 space-y-3 flex-1 flex flex-col"
        >
          {/* Minimal Top Header: Back Button + Topic in Blue + Lecture Title */}
          <div className="flex items-center justify-between gap-3 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md p-3 rounded-xl border border-slate-200/70 dark:border-slate-800">
            <div className="flex items-center space-x-3 min-w-0">
              <button
                onClick={() => setCurrentLevel("topics")}
                className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer shrink-0"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back</span>
              </button>

              <span className="text-xs font-black text-blue-600 dark:text-blue-400 uppercase tracking-wider shrink-0">
                {selectedTopic.name}
              </span>

              <span className="text-xs text-slate-400 shrink-0">•</span>

              <h2 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 truncate">
                {selectedLesson.title}
              </h2>
            </div>

            {/* Native Fullscreen Toggle */}
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer shrink-0"
              title={isFullscreen ? "Exit Fullscreen" : "Fullscreen Video"}
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>
          </div>

          {/* 16:9 Cinema Layout: 13:9 Video (81.25% width), 3:9 Next Classes (18.75% width) */}
          <div className="flex flex-col lg:flex-row gap-3 sm:gap-4 w-full flex-1 items-stretch">
            
            {/* 13/16 (81.25%) WIDESCREEN IMMERSIVE VIDEO THEATER */}
            <div className="w-full lg:w-[81.25%] flex flex-col">
              <div className="bg-slate-950 rounded-2xl overflow-hidden shadow-2xl border border-slate-800/90 flex flex-col flex-1">
                
                {/* Video Viewer Frame: Near Full Screen Dominant Display */}
                <div 
                  className={`relative w-full bg-slate-950 transition-all duration-300 ${
                    isFullscreen 
                      ? "fixed inset-0 z-50 h-screen w-screen rounded-none" 
                      : "h-[58vh] sm:h-[68vh] lg:h-[78vh] min-h-[460px]"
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

                  {/* Clean Direct Stream */}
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
                <div className="p-3 bg-slate-900 border-t border-slate-800 flex items-center justify-between gap-3">
                  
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

            {/* 3/16 (18.75%) NEXT CLASSES PLAYLIST COLUMN */}
            <div className="w-full lg:w-[18.75%] flex flex-col">
              <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/90 dark:border-slate-800 rounded-2xl p-3 shadow-md flex flex-col h-[400px] lg:h-[calc(78vh+57px)]">
                
                {/* Playlist Header */}
                <div className="pb-2.5 mb-2 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    Next Classes
                  </h4>
                  <span className="text-[10px] font-mono text-slate-400">
                    {selectedTopic.lessons.length}
                  </span>
                </div>

                {/* Lessons List (Scrollable) */}
                <div className="overflow-y-auto space-y-1.5 pr-1 flex-1">
                  {selectedTopic.lessons.map((lesson, idx) => {
                    const isSelected = selectedLesson.id === lesson.id;
                    const isDone = completedLessons.includes(lesson.id);

                    return (
                      <div
                        key={lesson.id}
                        onClick={() => handleSelectLesson(lesson)}
                        className={`p-2 rounded-xl text-xs transition cursor-pointer flex items-center justify-between gap-1.5 ${
                          isSelected
                            ? "bg-blue-50 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 font-bold border border-blue-200/80 dark:border-blue-800/80 shadow-xs"
                            : "hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300 border border-transparent"
                        }`}
                      >
                        <div className="flex items-center space-x-2 min-w-0">
                          {lesson.type === "video" ? (
                            <Video className={`h-3 w-3 shrink-0 ${isSelected ? "text-blue-600" : "text-slate-400"}`} />
                          ) : (
                            <FileText className={`h-3 w-3 shrink-0 ${isSelected ? "text-purple-600" : "text-purple-400"}`} />
                          )}
                          <span className="truncate text-[11px] leading-tight" title={lesson.title}>
                            {lesson.title}
                          </span>
                        </div>

                        {isDone && (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

          </div>
        </motion.div>
      )}

    </div>
  );
}
