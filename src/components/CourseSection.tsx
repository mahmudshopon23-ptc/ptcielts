import React, { useState, useEffect } from "react";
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
  Maximize2,
  Minimize2,
  Volume2,
  PenTool,
  Mic,
  FolderTree,
  Search,
  Sparkles,
  HelpCircle,
  FileCode,
  Download,
  Info,
  Check,
  Bookmark,
  Share2,
  Clock,
  LayoutGrid,
  Link as LinkIcon,
  Edit3,
  X,
  AlertTriangle,
  FileArchive
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { supabase } from "../lib/supabase";

interface CourseSectionProps {
  onBackToDashboard?: () => void;
  candidateName?: string;
  isPremium?: boolean;
  onUpgradeClick?: () => void;
}

/**
 * Extracts Google Drive Folder ID or File ID from any Google Drive URL format
 */
export function extractDriveId(url: string): { id: string; type: "folder" | "file" } | null {
  if (!url) return null;
  const trimmed = url.trim();

  // Pattern 1: Folder link (/folders/ID)
  const folderMatch = trimmed.match(/\/folders\/([a-zA-Z0-9_-]+)/);
  if (folderMatch && folderMatch[1]) {
    return { id: folderMatch[1], type: "folder" };
  }

  // Pattern 2: Embedded folderview (?id=ID)
  const embeddedFolderMatch = trimmed.match(/embeddedfolderview\?id=([a-zA-Z0-9_-]+)/);
  if (embeddedFolderMatch && embeddedFolderMatch[1]) {
    return { id: embeddedFolderMatch[1], type: "folder" };
  }

  // Pattern 3: File link (/file/d/ID)
  const fileMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch && fileMatch[1]) {
    return { id: fileMatch[1], type: "file" };
  }

  // Pattern 4: Query parameter (?id=ID)
  const queryMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (queryMatch && queryMatch[1]) {
    return { id: queryMatch[1], type: "folder" };
  }

  // Pattern 5: Raw alphanumeric ID string (typically 25+ characters)
  if (/^[a-zA-Z0-9_-]{25,}$/.test(trimmed)) {
    return { id: trimmed, type: "folder" };
  }

  return null;
}

/**
 * Generates an embedded in-app viewer URL from the Google Drive link
 */
export function getEmbeddableDriveUrl(originalUrl: string, viewMode: "grid" | "list" = "grid"): string {
  if (!originalUrl) return "";
  const parsed = extractDriveId(originalUrl);
  if (!parsed) return originalUrl;

  if (parsed.type === "folder") {
    return `https://drive.google.com/embeddedfolderview?id=${parsed.id}#${viewMode}`;
  }
  return `https://drive.google.com/file/d/${parsed.id}/preview`;
}

// Structured Curriculum Modules metadata representing the 4-5 folders in the master drive
const courseCurriculum = [
  {
    id: "mod-1",
    moduleNumber: "Module 01",
    title: "IELTS Listening Masterclass",
    icon: Volume2,
    accent: "blue",
    badge: "Audio & Gap-Fill Strategy",
    duration: "4 Hours • 8 Recorded Classes",
    description: "Covers Section 1 to Section 4 question types, active listening prediction, British/Australian accent decoding, and map labeling techniques.",
    topics: ["Form & Note Completion", "Map & Plan Labeling", "Multiple Choice Tracing", "Academic Lecture Flowcharts"]
  },
  {
    id: "mod-2",
    moduleNumber: "Module 02",
    title: "IELTS Reading Breakthrough",
    icon: BookOpen,
    accent: "emerald",
    badge: "Speed & Accuracy Tactics",
    duration: "5 Hours • 10 Recorded Classes",
    description: "Master Skimming & Scanning, True/False/Not Given logic, matching headings, and passage time-management to finish all 3 passages in 55 minutes.",
    topics: ["True / False / Not Given Logic", "Matching Headings & Information", "Summary & Sentence Completion", "Passage Time Allocation"]
  },
  {
    id: "mod-3",
    moduleNumber: "Module 03",
    title: "IELTS Writing Task 1 & Task 2 Workshop",
    icon: PenTool,
    accent: "indigo",
    badge: "Band 8.0+ Model Structures",
    duration: "6 Hours • 12 Video Lectures",
    description: "Detailed breakdown of Report Writing (graphs, charts, processes) and Opinion/Discussion/Problem-Solution essays with advanced cohesive devices and academic vocabulary.",
    topics: ["Task 1 Visual Data Summaries", "Task 2 4-Paragraph Formula", "Coherence & Lexical Resource", "Examiner Error Breakdown"]
  },
  {
    id: "mod-4",
    moduleNumber: "Module 04",
    title: "IELTS Speaking Interview & Fluency",
    icon: Mic,
    accent: "purple",
    badge: "Fluency & Pronunciation",
    duration: "3.5 Hours • 7 Video Sessions",
    description: "Part 1 introductory fluency, Part 2 cue card 1-minute planning framework, and Part 3 abstract discussion techniques with senior British examiners.",
    topics: ["Part 1 Natural Speech Patterns", "Part 2 Cue Card 1-Minute Formula", "Part 3 High-Level Discourse", "Idiomatic Language without Hesitation"]
  },
  {
    id: "mod-5",
    moduleNumber: "Module 05",
    title: "Official Question Banks & Solution PDFs",
    icon: FileText,
    accent: "amber",
    badge: "Printable Materials & Answer Keys",
    duration: "25+ PDF Documents",
    description: "Complete collection of Cambridge practice questions, authentic IELTS exam test papers, printable PDF lecture slides, and detailed answer explanations.",
    topics: ["Authentic Exam Question Papers", "Comprehensive Answer Keys", "Downloadable Slide Decks", "Vocabulary & Collocation Sheets"]
  }
];

export default function CourseSection({ 
  onBackToDashboard, 
  candidateName, 
  isPremium = false, 
  onUpgradeClick 
}: CourseSectionProps) {
  const [loading, setLoading] = useState<boolean>(true);
  const [driveLink, setDriveLink] = useState<string | null>(null);
  const [rowId, setRowId] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isWorkspaceOpen, setIsWorkspaceOpen] = useState<boolean>(true);
  const [iframeLoaded, setIframeLoaded] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [activeTab, setActiveTab] = useState<"player" | "curriculum" | "notes">("player");
  const [searchQuery, setSearchQuery] = useState<string>("");
  
  // Link Edit State
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [inputDriveLink, setInputDriveLink] = useState<string>("");
  const [savingLink, setSavingLink] = useState<boolean>(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  const [studentNotes, setStudentNotes] = useState<string>(() => {
    try {
      return localStorage.getItem("ptc_course_student_notes") || "";
    } catch {
      return "";
    }
  });
  const [savedNotesToast, setSavedNotesToast] = useState<boolean>(false);

  // Save notes locally
  const handleSaveNotes = (value: string) => {
    setStudentNotes(value);
    try {
      localStorage.setItem("ptc_course_student_notes", value);
      setSavedNotesToast(true);
      setTimeout(() => setSavedNotesToast(false), 2000);
    } catch (e) {
      console.warn("Unable to write note to storage", e);
    }
  };

  // Fetch drive_link directly from the Supabase course_links table
  const fetchCourseLink = async () => {
    setLoading(true);
    setErrorMessage(null);

    try {
      const { data, error } = await supabase
        .from("course_links")
        .select("*");

      if (error) {
        console.warn("Supabase course_links query warning:", error);
        setErrorMessage("Unable to connect to course_links table in Supabase.");
        setLoading(false);
        return;
      }

      if (data && data.length > 0) {
        const row = data[0];
        setRowId(row.id || 1);
        const retrievedLink = 
          row.drive_link || 
          row.drive_url || 
          row.link || 
          row.url || 
          row.folder_link || 
          row.folder_url || 
          row.google_drive_link;

        if (retrievedLink && typeof retrievedLink === "string" && retrievedLink.trim() !== "") {
          const clean = retrievedLink.trim();
          setDriveLink(clean);
          setInputDriveLink(clean);
        } else {
          setDriveLink(null);
        }
      } else {
        setDriveLink(null);
      }
    } catch (err: any) {
      console.warn("Unexpected issue in fetchCourseLink:", err);
      setErrorMessage("Could not load course link from Supabase. Please check your internet connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourseLink();
  }, [isPremium]);

  // Update Supabase link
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
      setSaveSuccessMsg("লিংক সফলভাবে ডাটাবেজে আপডেট হয়েছে!");
      setTimeout(() => {
        setIsEditModalOpen(false);
        setSaveSuccessMsg(null);
        setIsWorkspaceOpen(true);
        setIframeLoaded(false);
      }, 1200);
    } catch (err: any) {
      console.error("Failed to update course link in Supabase:", err);
      alert("Error saving link: " + (err.message || "Unknown error"));
    } finally {
      setSavingLink(false);
    }
  };

  const parsedDrive = driveLink ? extractDriveId(driveLink) : null;
  const isZipOrSingleFile = parsedDrive?.type === "file";
  const embedUrl = driveLink ? getEmbeddableDriveUrl(driveLink, viewMode) : "";

  const handleOpenWorkspace = () => {
    setIsWorkspaceOpen(true);
    setIframeLoaded(false);
  };

  const handleOpenExternal = () => {
    if (driveLink) {
      window.open(driveLink, "_blank", "noopener,noreferrer");
    }
  };

  const filteredCurriculum = courseCurriculum.filter(m => 
    m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.topics.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div id="ptc-course-portal" className="max-w-7xl mx-auto py-4 px-3 sm:px-6 font-sans text-left">
      
      {/* ================= 1. BREADCRUMB & HEADER ================= */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/90 rounded-2xl p-5 sm:p-6 mb-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Left Title & Status */}
          <div className="flex items-start space-x-3.5">
            <div className="h-12 w-12 rounded-xl bg-blue-600 dark:bg-blue-500 text-white flex items-center justify-center shadow-xs shrink-0 mt-0.5">
              <GraduationCap className="h-6 w-6 stroke-[2]" />
            </div>
            
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400 tracking-wider uppercase">
                  PTC Academic Academy
                </span>
                <span className="text-slate-300 dark:text-slate-700">•</span>
                {isPremium ? (
                  <span className="inline-flex items-center space-x-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md border border-emerald-200/60 dark:border-emerald-800/60">
                    <ShieldCheck className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                    <span>Full Access Granted</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center space-x-1 text-[11px] font-semibold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded-md border border-amber-200/60 dark:border-amber-800/60">
                    <Lock className="h-3 w-3 text-amber-600 dark:text-amber-400" />
                    <span>Premium Content</span>
                  </span>
                )}
              </div>

              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-0.5">
                IELTS Academic Masterclass &amp; Course Drive
              </h1>
              
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
                Comprehensive IELTS preparation suite containing recorded video lessons, module folders, authentic practice papers, and downloadable class notes.
              </p>
            </div>
          </div>

          {/* Right Action Bar */}
          <div className="flex items-center flex-wrap gap-2.5 pt-2 md:pt-0 self-start md:self-center">
            
            {/* Quick Link Editor Button */}
            <button
              id="course-update-link-btn"
              onClick={() => setIsEditModalOpen(true)}
              className="inline-flex items-center space-x-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-100/70 dark:hover:bg-blue-900/50 px-3.5 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-800/70 transition cursor-pointer"
              title="Change or update Google Drive link"
            >
              <Edit3 className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              <span>Update Drive Link</span>
            </button>

            {isPremium && driveLink && (
              <button
                id="course-open-direct-drive-btn"
                onClick={handleOpenExternal}
                className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 border border-slate-200/80 dark:border-slate-700 transition cursor-pointer"
                title="Open main folder directly in Google Drive"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Open in Drive</span>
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

        {/* Navigation Tabs */}
        <div className="flex items-center space-x-2 mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/80 overflow-x-auto pb-1">
          <button
            onClick={() => setActiveTab("player")}
            className={`inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "player"
                ? "bg-blue-600 text-white shadow-xs font-bold"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <FolderTree className="h-3.5 w-3.5" />
            <span>Course Explorer &amp; Player</span>
          </button>

          <button
            onClick={() => setActiveTab("curriculum")}
            className={`inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "curriculum"
                ? "bg-blue-600 text-white shadow-xs font-bold"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>Curriculum &amp; Modules (5)</span>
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
            <span>Study Notes &amp; Scratchpad</span>
          </button>
        </div>
      </div>

      {/* ================= 2. STATE: NON-PREMIUM (LOCKED PORTAL) ================= */}
      {!isPremium && (
        <div className="space-y-6">
          {/* Main Locked Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl p-6 sm:p-10 shadow-xs relative overflow-hidden text-center">
            <div className="max-w-xl mx-auto flex flex-col items-center">
              
              <div className="h-16 w-16 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200/80 dark:border-amber-800/80 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-5">
                <Lock className="h-8 w-8" />
              </div>

              <span className="text-[11px] font-bold tracking-widest text-amber-700 dark:text-amber-400 uppercase bg-amber-100/70 dark:bg-amber-950 px-3 py-1 rounded-full mb-3">
                Premium Course Enrollment
              </span>

              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight mb-2">
                Unlock Complete Course Library &amp; Video Modules
              </h2>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6 max-w-lg">
                Gain immediate, unrestricted access to the master Google Drive containing all 4-5 module folders, recorded video masterclasses, question banks, and class notes.
              </p>

              {/* What is included checklist */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full text-left mb-8 max-w-lg">
                <div className="flex items-center space-x-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200/70 dark:border-slate-800">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Listening Strategy Masterclass</span>
                </div>
                <div className="flex items-center space-x-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200/70 dark:border-slate-800">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Reading Skimming &amp; Scanning</span>
                </div>
                <div className="flex items-center space-x-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200/70 dark:border-slate-800">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Writing Task 1 &amp; 2 Formula</span>
                </div>
                <div className="flex items-center space-x-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200/70 dark:border-slate-800">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Speaking Band 8+ Interview Prep</span>
                </div>
              </div>

              {onUpgradeClick && (
                <button
                  id="course-upgrade-btn"
                  onClick={onUpgradeClick}
                  className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-8 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold shadow-sm transition-all cursor-pointer"
                >
                  <Zap className="h-4 w-4 fill-current text-amber-300" />
                  <span>Upgrade to Premium to Start Course</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Curriculum Preview Grid */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Course Curriculum Preview
              </h3>
              <span className="text-xs text-slate-500">5 Comprehensive Modules</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {courseCurriculum.map((module) => {
                const IconComponent = module.icon;
                return (
                  <div 
                    key={module.id} 
                    className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-2xs flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[10px] font-mono font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/80 px-2 py-0.5 rounded-md">
                          {module.moduleNumber}
                        </span>
                        <span className="text-[10px] text-slate-400 flex items-center gap-1">
                          <Lock className="h-3 w-3 text-slate-400" />
                          Locked
                        </span>
                      </div>

                      <div className="flex items-center space-x-2.5 mb-2">
                        <div className="h-8 w-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                          <IconComponent className="h-4 w-4" />
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">
                          {module.title}
                        </h4>
                      </div>

                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                        {module.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 text-[11px] text-slate-500 flex items-center justify-between">
                      <span className="font-medium">{module.duration}</span>
                      <span className="text-blue-600 dark:text-blue-400 font-semibold">Preview Details</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================= 3. STATE: PREMIUM UNLOCKED ================= */}
      {isPremium && (
        <div>
          
          {/* TAB 1: PLAYER & WORKSPACE */}
          {activeTab === "player" && (
            <div className="space-y-6">
              
              {/* DIAGNOSTIC NOTICE IF LINK IS A ZIP / SINGLE FILE ARCHIVE */}
              {isZipOrSingleFile && !loading && (
                <div className="bg-amber-50/90 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/70 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="flex items-start space-x-3">
                    <div className="h-10 w-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                      <AlertTriangle className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-black text-amber-900 dark:text-amber-200">
                          গুগল ড্রাইভ লিংক নোটিশ (Google Drive Folder Link Required)
                        </span>
                        <span className="text-[10px] font-semibold bg-amber-200/80 dark:bg-amber-900 text-amber-900 dark:text-amber-100 px-2 py-0.5 rounded-full">
                          Action Recommended
                        </span>
                      </div>
                      <p className="text-xs text-amber-800/90 dark:text-amber-300/90 mt-1 leading-relaxed max-w-3xl">
                        বর্তমান লিংকটি একটি <strong>.zip ফাইল</strong>। গুগল ড্রাইভের সিকিউরিটি পলিসির কারণে জিপ ফাইলের ভেতরের ভিডিও/ফোল্ডারগুলো কোনো কিছু ডাউনলোড না করে সরাসরি এই উইন্ডোতে দেখতে হলে, আপনার গুগল ড্রাইভের <strong>মূল ফোল্ডারটির শেয়ার লিংক (Folder Link)</strong> দিতে হবে।
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 self-end md:self-center shrink-0">
                    <button
                      onClick={() => setIsEditModalOpen(true)}
                      className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs transition cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>ড্রাইভ ফোল্ডার লিংক দিন</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Loading State */}
              {loading && (
                <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-16 text-center shadow-xs flex flex-col items-center justify-center min-h-[420px]">
                  <div className="h-14 w-14 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center border border-blue-200/70 dark:border-blue-800/70 mb-4">
                    <Loader2 className="h-7 w-7 animate-spin" />
                  </div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white mb-1">
                    Connecting to Supabase Master Course Drive...
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
                    Retrieving master folder access token and verifying permissions.
                  </p>
                </div>
              )}

              {/* Error State */}
              {!loading && errorMessage && (
                <div className="bg-white dark:bg-slate-900 border border-red-200/80 dark:border-red-900/40 rounded-3xl p-12 text-center shadow-xs flex flex-col items-center justify-center min-h-[400px]">
                  <div className="h-14 w-14 rounded-2xl bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center mb-4 border border-red-200/70 dark:border-red-800/70">
                    <AlertCircle className="h-7 w-7" />
                  </div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-1">
                    Connection Issue
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mb-6 leading-relaxed">
                    {errorMessage}
                  </p>
                  <button
                    id="course-retry-btn"
                    onClick={fetchCourseLink}
                    className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition cursor-pointer"
                  >
                    <RotateCw className="h-3.5 w-3.5" />
                    <span>Retry Connection</span>
                  </button>
                </div>
              )}

              {/* Empty / Not Configured State */}
              {!loading && !errorMessage && !driveLink && (
                <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-12 text-center shadow-xs flex flex-col items-center justify-center min-h-[400px]">
                  <div className="h-14 w-14 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 flex items-center justify-center mb-4 border border-slate-200/60 dark:border-slate-700/60">
                    <BookOpen className="h-7 w-7" />
                  </div>
                  <h2 className="text-base font-bold text-slate-800 dark:text-slate-200 mb-1">
                    Course Drive Link in Preparation
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md leading-relaxed mb-6">
                    গুগল ড্রাইভ লিংক এখনো যুক্ত করা হয়নি। নিচে ক্লিক করে আপনার গুগল ড্রাইভ ফোল্ডারের লিংকটি যুক্ত করুন।
                  </p>
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => setIsEditModalOpen(true)}
                      className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>গুগল ড্রাইভ লিংক যুক্ত করুন</span>
                    </button>
                    <button
                      id="course-refresh-empty-btn"
                      onClick={fetchCourseLink}
                      className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold transition cursor-pointer"
                    >
                      <RotateCw className="h-3.5 w-3.5" />
                      <span>Check &amp; Reload</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Active Ready State */}
              {!loading && !errorMessage && driveLink && (
                <div className="space-y-6">
                  
                  {/* Overview Hero & Fast Launcher (When Workspace is Closed) */}
                  {!isWorkspaceOpen ? (
                    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xs">
                      <div className="max-w-3xl">
                        
                        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 text-xs font-semibold mb-4 border border-blue-200/60 dark:border-blue-800/60">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                          <span>Connected to Supabase Master Drive</span>
                        </div>

                        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight mb-3">
                          Complete IELTS Course Drive &amp; Video Modules
                        </h2>

                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                          {candidateName ? `Hello ${candidateName}! ` : ""}This master repository contains all 4-5 organized module folders (Listening, Reading, Writing, Speaking &amp; Question Banks). Double-click any folder or video lecture below to learn directly inside this portal.
                        </p>

                        {/* Action Buttons */}
                        <div className="flex flex-wrap items-center gap-3">
                          <button
                            id="course-enter-workspace-btn"
                            onClick={handleOpenWorkspace}
                            className="inline-flex items-center space-x-2.5 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold shadow-sm transition-all duration-200 cursor-pointer"
                          >
                            <Play className="h-4 w-4 fill-current" />
                            <span>Start Course &amp; Open Drive Player</span>
                            <ChevronRight className="h-4 w-4" />
                          </button>

                          <button
                            id="course-open-direct-tab-btn"
                            onClick={handleOpenExternal}
                            className="inline-flex items-center space-x-2 px-5 py-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold transition cursor-pointer"
                          >
                            <ExternalLink className="h-4 w-4 text-slate-500" />
                            <span>Open in Google Drive Tab</span>
                          </button>

                          <button
                            onClick={() => setIsEditModalOpen(true)}
                            className="inline-flex items-center space-x-2 px-4 py-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs sm:text-sm font-bold transition cursor-pointer"
                          >
                            <Edit3 className="h-4 w-4 text-slate-500" />
                            <span>Update Link</span>
                          </button>
                        </div>
                      </div>

                      {/* Fast Feature Info Strip */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
                        <div className="flex items-start space-x-3 p-3 rounded-xl bg-slate-50/70 dark:bg-slate-850 border border-slate-200/60 dark:border-slate-800">
                          <FolderOpen className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                          <div>
                            <div className="text-xs font-bold text-slate-800 dark:text-slate-200">Organized Module Folders</div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Separate subfolders for each module</div>
                          </div>
                        </div>

                        <div className="flex items-start space-x-3 p-3 rounded-xl bg-slate-50/70 dark:bg-slate-850 border border-slate-200/60 dark:border-slate-800">
                          <Video className="h-5 w-5 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                          <div>
                            <div className="text-xs font-bold text-slate-800 dark:text-slate-200">Video Masterclasses</div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Stream video lessons with speed controls</div>
                          </div>
                        </div>

                        <div className="flex items-start space-x-3 p-3 rounded-xl bg-slate-50/70 dark:bg-slate-850 border border-slate-200/60 dark:border-slate-800">
                          <FileText className="h-5 w-5 text-purple-600 dark:text-purple-400 mt-0.5 shrink-0" />
                          <div>
                            <div className="text-xs font-bold text-slate-800 dark:text-slate-200">Printable Question Sets</div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">PDF question papers &amp; lecture notes</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    
                    /* Active In-App Drive Explorer */
                    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm flex flex-col">
                      
                      {/* Explorer Control Bar */}
                      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 bg-slate-50 dark:bg-slate-850 border-b border-slate-200/80 dark:border-slate-800">
                        <div className="flex items-center space-x-2.5">
                          <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span className="text-xs font-bold text-slate-900 dark:text-white">
                            PTC IELTS Master Drive Player
                          </span>
                          <span className="text-[10px] text-slate-400 hidden sm:inline">
                            {isZipOrSingleFile ? "• Preview Mode" : "• Interactive Folder View"}
                          </span>
                        </div>

                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => setIsEditModalOpen(true)}
                            className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 border border-blue-200/60 dark:border-blue-800/60 cursor-pointer"
                            title="Update Drive Link"
                          >
                            <Edit3 className="h-3 w-3" />
                            <span>Change Link</span>
                          </button>

                          <button
                            onClick={() => {
                              setIframeLoaded(false);
                              const iframe = document.getElementById("ptc-course-drive-iframe") as HTMLIFrameElement;
                              if (iframe) iframe.src = iframe.src;
                            }}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-700 transition cursor-pointer"
                            title="Reload Drive Player"
                          >
                            <RotateCw className="h-3.5 w-3.5" />
                          </button>

                          <button
                            onClick={() => setIsFullscreen(!isFullscreen)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-700 transition cursor-pointer"
                            title={isFullscreen ? "Exit Fullscreen" : "Fullscreen View"}
                          >
                            {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                          </button>

                          <button
                            onClick={handleOpenExternal}
                            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-2xs transition cursor-pointer"
                          >
                            <ExternalLink className="h-3 w-3" />
                            <span>Open in Google Drive</span>
                          </button>
                        </div>
                      </div>

                      {/* Navigation Tip Helper */}
                      <div className="px-5 py-2.5 bg-blue-50/70 dark:bg-blue-950/40 border-b border-blue-100 dark:border-blue-900/40 text-[11px] text-blue-900 dark:text-blue-300 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                        <div className="flex items-center space-x-1.5">
                          <Info className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                          <span>
                            <strong>কীভাবে ব্যবহার করবেন:</strong> নিচের ড্রাইভে যে-কোনো মডিউল ফোল্ডার বা ভিডিওতে <strong>ডাবল ক্লিক (Double Click)</strong> করলেই তা পোর্টালের ভেতরে কোনো ডাউনলোড ছাড়াই চালু হয়ে যাবে।
                          </span>
                        </div>
                        <button
                          onClick={() => setIsEditModalOpen(true)}
                          className="font-bold underline text-blue-700 dark:text-blue-300 hover:text-blue-900 cursor-pointer shrink-0 text-[11px]"
                        >
                          ড্রাইভ লিংক পরিবর্তন করুন ↗
                        </button>
                      </div>

                      {/* Iframe View Container */}
                      <div className={`relative w-full bg-slate-950 transition-all duration-300 ${isFullscreen ? "h-[85vh]" : "h-[600px] sm:h-[720px]"}`}>
                        {!iframeLoaded && (
                          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900 text-white z-10">
                            <Loader2 className="h-8 w-8 animate-spin text-blue-500 mb-3" />
                            <span className="text-xs font-medium text-slate-300">Loading Google Drive folder contents...</span>
                          </div>
                        )}
                        <iframe
                          id="ptc-course-drive-iframe"
                          src={embedUrl}
                          title="PTC IELTS Course Drive"
                          className="w-full h-full border-0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                          allowFullScreen
                          onLoad={() => setIframeLoaded(true)}
                        />
                      </div>

                      {/* Footer Toolbar */}
                      <div className="p-4 bg-slate-50 dark:bg-slate-850 border-t border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
                        <div className="flex items-center space-x-2">
                          <ShieldCheck className="h-4 w-4 text-emerald-500" />
                          <span>PTC IELTS Official Curriculum</span>
                        </div>
                        <div className="flex items-center space-x-4">
                          <button
                            onClick={() => setIsWorkspaceOpen(false)}
                            className="text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 font-semibold cursor-pointer"
                          >
                            ← Back to Overview
                          </button>
                          <button
                            onClick={handleOpenExternal}
                            className="text-blue-600 dark:text-blue-400 font-bold hover:underline cursor-pointer"
                          >
                            Open in Google Drive ↗
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Curriculum Guide Accordion / Cards */}
                  <div className="mt-8 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-white">
                          Course Modules &amp; Study Guide
                        </h3>
                        <p className="text-xs text-slate-500">
                          Overview of the 4-5 module folders available inside your Google Drive link
                        </p>
                      </div>
                      <button
                        onClick={() => setActiveTab("curriculum")}
                        className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center space-x-1 cursor-pointer"
                      >
                        <span>View Detailed Syllabus</span>
                        <ChevronRight className="h-3 w-3" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {courseCurriculum.map((module) => {
                        const IconComponent = module.icon;
                        return (
                          <div 
                            key={module.id}
                            className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-2xs hover:border-blue-300 dark:hover:border-blue-600 transition flex flex-col justify-between group cursor-pointer"
                            onClick={() => {
                              setIsWorkspaceOpen(true);
                            }}
                          >
                            <div>
                              <div className="flex items-center justify-between mb-3">
                                <span className="text-[10px] font-mono font-bold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/80 px-2 py-0.5 rounded-md border border-blue-200/60 dark:border-blue-800/60">
                                  {module.moduleNumber}
                                </span>
                                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                                  <CheckCircle2 className="h-3 w-3" />
                                  Unlocked
                                </span>
                              </div>

                              <div className="flex items-center space-x-2.5 mb-2">
                                <div className="h-8 w-8 rounded-lg bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                                  <IconComponent className="h-4 w-4" />
                                </div>
                                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                  {module.title}
                                </h4>
                              </div>

                              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-3 line-clamp-2">
                                {module.description}
                              </p>
                            </div>

                            <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 text-[11px] text-slate-500 flex items-center justify-between">
                              <span>{module.duration}</span>
                              <span className="text-blue-600 dark:text-blue-400 font-bold flex items-center gap-0.5">
                                <span>Open</span>
                                <ChevronRight className="h-3 w-3" />
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: DETAILED CURRICULUM SYLLABUS */}
          {activeTab === "curriculum" && (
            <div className="space-y-6">
              
              {/* Search Bar */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 rounded-2xl">
                <div className="relative w-full sm:w-80">
                  <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search topics, questions, skills..."
                    className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:border-blue-500"
                  />
                </div>

                <div className="text-xs text-slate-500 self-end sm:self-auto">
                  Showing {filteredCurriculum.length} of {courseCurriculum.length} Modules
                </div>
              </div>

              {/* Curriculum Cards */}
              <div className="space-y-4">
                {filteredCurriculum.map((module) => {
                  const IconComponent = module.icon;
                  return (
                    <div 
                      key={module.id}
                      className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-2xs hover:shadow-xs transition"
                    >
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="flex items-start space-x-3.5">
                          <div className="h-10 w-10 rounded-xl bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                            <IconComponent className="h-5 w-5" />
                          </div>

                          <div>
                            <div className="flex items-center space-x-2">
                              <span className="text-[10px] font-mono font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/80 px-2 py-0.5 rounded-md">
                                {module.moduleNumber}
                              </span>
                              <span className="text-xs font-semibold text-slate-500">
                                {module.badge}
                              </span>
                            </div>

                            <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1">
                              {module.title}
                            </h3>

                            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 max-w-2xl leading-relaxed">
                              {module.description}
                            </p>

                            {/* Core Subtopics Covered */}
                            <div className="flex flex-wrap items-center gap-1.5 mt-3.5">
                              {module.topics.map((t, idx) => (
                                <span 
                                  key={idx} 
                                  className="text-[11px] font-medium text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-md"
                                >
                                  • {t}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Action on Right */}
                        <div className="flex md:flex-col items-center md:items-end justify-between gap-2 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100 dark:border-slate-800">
                          <span className="text-xs font-medium text-slate-500">
                            {module.duration}
                          </span>

                          <button
                            onClick={() => {
                              setActiveTab("player");
                              setIsWorkspaceOpen(true);
                            }}
                            className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-2xs transition cursor-pointer"
                          >
                            <Play className="h-3.5 w-3.5 fill-current" />
                            <span>Study in Player</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: STUDY NOTES & SCRATCHPAD */}
          {activeTab === "notes" && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Personal Lesson Notes &amp; Vocabulary Scratchpad
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Your notes are automatically saved locally on this browser so you can reference them while watching video lectures.
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  {savedNotesToast && (
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 animate-in fade-in duration-200">
                      <Check className="h-3.5 w-3.5" />
                      <span>Saved</span>
                    </span>
                  )}
                </div>
              </div>

              <textarea
                value={studentNotes}
                onChange={(e) => handleSaveNotes(e.target.value)}
                placeholder="Type your IELTS grammar notes, vocabulary lists, writing tips, or lecture key points here..."
                rows={12}
                className="w-full p-4 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:border-blue-500 leading-relaxed font-mono"
              />

              <div className="flex items-center justify-between mt-3 text-xs text-slate-400">
                <span>{studentNotes.length} characters written</span>
                <span>Auto-saved to local browser storage</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================= MODAL: UPDATE DRIVE LINK ================= */}
      <AnimatePresence>
        {isEditModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl text-left relative"
            >
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="flex items-center space-x-3 mb-4">
                <div className="h-10 w-10 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                  <LinkIcon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                    গুগল ড্রাইভ লিংক আপডেট করুন
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Update Supabase Master Course Drive URL
                  </p>
                </div>
              </div>

              <div className="space-y-4 my-5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                    Google Drive Folder Link (গুগল ড্রাইভ ফোল্ডারের শেয়ার লিংক)
                  </label>
                  <input
                    type="url"
                    value={inputDriveLink}
                    onChange={(e) => setInputDriveLink(e.target.value)}
                    placeholder="https://drive.google.com/drive/folders/1ABC..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-hidden focus:border-blue-500 font-mono"
                  />
                </div>

                {/* Helpful Instruction box */}
                <div className="bg-blue-50/80 dark:bg-blue-950/50 border border-blue-200/80 dark:border-blue-800/60 rounded-xl p-4 text-xs text-blue-950 dark:text-blue-200 space-y-2">
                  <div className="font-bold flex items-center gap-1.5 text-blue-900 dark:text-blue-300">
                    <Sparkles className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                    <span>কোনো ডাউনলোড ছাড়া ভিডিও সরাসরি চালানোর নিয়ম:</span>
                  </div>
                  <ol className="list-decimal pl-4 space-y-1 text-slate-700 dark:text-slate-300 leading-relaxed">
                    <li>আপনার আসল গুগল ড্রাইভ ফোল্ডারে যান (যেখানে ৪-৫টি ফোল্ডার ও ভিডিও আছে)।</li>
                    <li>ফোল্ডারটির উপর ৩-ডট বা রাইট ক্লিক করে <strong>Share $\rightarrow$ Copy Link</strong> চাপুন।</li>
                    <li>লিংকটি সাধারণ ফোল্ডার ফরম্যাট হওয়া উচিত: <code className="bg-white/80 dark:bg-slate-900 px-1 py-0.5 rounded text-[11px] font-mono text-blue-600 dark:text-blue-400">.../drive/folders/...</code></li>
                    <li>এখানে পেস্ট করে <strong>সেভ করুন</strong> বাটনে চাপুন। সাথে সাথে সব ভিডিও ও ফোল্ডার পোর্টালের ভেতরে কোনো ডাউনলোড ছাড়াই চালু হবে!</li>
                  </ol>
                </div>

                {saveSuccessMsg && (
                  <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center space-x-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>{saveSuccessMsg}</span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end space-x-3 pt-2">
                <button
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                >
                  Cancel
                </button>
                
                <button
                  onClick={handleSaveDriveLink}
                  disabled={savingLink || !inputDriveLink.trim()}
                  className="inline-flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold shadow-xs transition cursor-pointer"
                >
                  {savingLink ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Saving in Database...</span>
                    </>
                  ) : (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Save Link to Database</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
