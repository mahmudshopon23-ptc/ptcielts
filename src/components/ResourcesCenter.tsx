import React, { useState } from "react";
import { 
  BookOpen, 
  Lightbulb, 
  Download, 
  CheckCircle2, 
  ArrowUpRight, 
  Search, 
  Info,
  ExternalLink,
  Lock,
  Unlock,
  FolderOpen,
  FileText,
  PenTool,
  Mic,
  BookMarked,
  Layers,
  Sparkles
} from "lucide-react";
import { motion } from "motion/react";
import { cambridgeBooks, studyMaterials, studyTips } from "../data/dashboardData";
import OfficialWritingTestsBank from "./OfficialWritingTestsBank";
import OfficialSpeakingTestsBank from "./OfficialSpeakingTestsBank";
import OfficialVocabTestsBank from "./OfficialVocabTestsBank";
import PremiumResourceLockedState from "./PremiumResourceLockedState";
import { supabase } from "../lib/supabase";

interface ResourcesCenterProps {
  activeNav?: string; // "resources_materials" | "resources_books" | "resources_tips" | "practice_writing" | "practice_speaking" | "practice_vocab"
  isPremium?: boolean;
  onUpgradeClick?: () => void;
  onNavClick?: (navId: string) => void;
}

export default function ResourcesCenter({
  activeNav = "resources_materials",
  isPremium = true,
  onUpgradeClick = () => {},
  onNavClick
}: ResourcesCenterProps) {
  
  const getInitialTab = () => {
    if (activeNav.includes("writing")) return "writing";
    if (activeNav.includes("speaking")) return "speaking";
    if (activeNav.includes("vocab")) return "vocab";
    if (activeNav === "resources_books") return "books";
    if (activeNav === "resources_tips") return "tips";
    return "materials";
  };

  const [currentTab, setCurrentTab] = useState<"materials" | "books" | "writing" | "speaking" | "vocab" | "tips">(getInitialTab());
  const [downloadedIds, setDownloadedIds] = useState<Record<string, boolean>>({});
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  React.useEffect(() => {
    setCurrentTab(getInitialTab());
  }, [activeNav]);

  const handleDownload = async (id: string, isPremiumOption: boolean, directUrl?: string) => {
    if (isPremiumOption && !isPremium) {
      onUpgradeClick();
      return;
    }
    
    setDownloadingId(id);
    
    try {
      let token = "";
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        token = sessionData?.session?.access_token || "";
      } catch (e) {}

      const fetchUrl = directUrl || "/api/resource-pdf?type=writing";
      const headers: Record<string, string> = {};
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const res = await fetch(fetchUrl, { headers });
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          onUpgradeClick();
          return;
        }
        throw new Error(`Download failed with status ${res.status}`);
      }

      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = `${id}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);

      setDownloadedIds(prev => ({ ...prev, [id]: true }));
    } catch (err) {
      console.error("[ResourcesCenter] Authenticated download error:", err);
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-6 text-left animate-fade-in">
      
      {/* ================= HEADER CONTROL & TABS ================= */}
      <div className="pb-4 border-b border-stone-200/60 dark:border-stone-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold tracking-widest bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-sky-400 uppercase">
              Official IELTS Academic Resource Vault
            </span>
            <h2 className="font-serif text-2xl font-black text-stone-900 dark:text-stone-50 mt-1 flex items-center gap-2">
              <FolderOpen className="h-6 w-6 text-blue-600 shrink-0" />
              <span>ACADEMIC STUDY RESOURCES &amp; MASTER WORKBOOKS</span>
            </h2>
          </div>
        </div>

        {/* Unified Tab Switcher */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-1.5 shadow-xs flex flex-wrap items-center gap-1.5">
          
          {/* Tab 1: Downloadable Study Workbooks */}
          <button
            onClick={() => setCurrentTab("materials")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center space-x-1.5 ${
              currentTab === "materials"
                ? "bg-blue-600 text-white shadow-xs"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Study Workbooks ({studyMaterials.length})</span>
          </button>

          {/* Tab 2: Cambridge IELTS Prep Books */}
          <button
            onClick={() => setCurrentTab("books")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center space-x-1.5 ${
              currentTab === "books"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Cambridge Books ({cambridgeBooks.length})</span>
          </button>

          {/* Tab 3: 100 Writing Tests */}
          <button
            onClick={() => setCurrentTab("writing")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center space-x-1.5 ${
              currentTab === "writing"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <PenTool className="h-3.5 w-3.5" />
            <span>100 Writing Tests</span>
          </button>

          {/* Tab 4: 100 Speaking Tests */}
          <button
            onClick={() => setCurrentTab("speaking")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center space-x-1.5 ${
              currentTab === "speaking"
                ? "bg-rose-600 text-white shadow-xs"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <Mic className="h-3.5 w-3.5" />
            <span>100 Speaking Tests</span>
          </button>

          {/* Tab 5: 2500 Vocab */}
          <button
            onClick={() => setCurrentTab("vocab")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center space-x-1.5 ${
              currentTab === "vocab"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <BookMarked className="h-3.5 w-3.5" />
            <span>2500 IELTS Vocab</span>
          </button>

          {/* Tab 6: High Yield Tips */}
          <button
            onClick={() => setCurrentTab("tips")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center space-x-1.5 ${
              currentTab === "tips"
                ? "bg-amber-600 text-white shadow-xs"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <Lightbulb className="h-3.5 w-3.5" />
            <span>Study Tips</span>
          </button>

        </div>
      </div>

      {/* ================= VIEW 1: DOWNLOADABLE STUDY WORKBOOKS ================= */}
      {currentTab === "materials" && (
        <div className="bg-white dark:bg-stone-900 border border-stone-200/70 dark:border-stone-850 rounded-3xl overflow-hidden shadow-3xs">
          <div className="px-6 py-4.5 border-b border-stone-100 dark:border-stone-850 bg-stone-50/50 dark:bg-stone-950/20 flex items-center justify-between">
            <h3 className="font-serif text-sm font-black text-stone-850 dark:text-stone-200">
              Task 1 &amp; Task 2 PDF Templates &amp; Master Handouts ({studyMaterials.length})
            </h3>
            <span className="text-[11px] font-mono text-stone-400">Authentic PDF Downloads</span>
          </div>
          <div className="divide-y divide-stone-100 dark:divide-stone-850">
            {studyMaterials.map((mat) => {
              const isDownloaded = downloadedIds[mat.id];
              const isDownloading = downloadingId === mat.id;
              const directUrl = mat.downloadUrl || mat.previewUrl;
              
              return (
                <div key={mat.id} className="px-6 py-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-stone-50/30 dark:hover:bg-stone-950/15 transition duration-150">
                  <div className="text-left">
                    <span className="px-2 py-0.5 rounded text-[8px] font-mono font-extrabold uppercase tracking-wider bg-stone-100 dark:bg-stone-950 text-stone-500 dark:text-stone-400 border border-stone-200/50 dark:border-stone-800">
                      {mat.category}
                    </span>
                    <h4 className="text-xs font-bold text-stone-900 dark:text-stone-150 mt-2 font-serif leading-snug">{mat.title}</h4>
                    <span className="text-[10px] font-mono text-stone-450 mt-1 block">File Size: {mat.size} • Downloads: {mat.downloads}</span>
                  </div>
                  
                  <div className="shrink-0 flex items-center justify-end space-x-2">
                    {directUrl && (
                      <button
                        onClick={() => handleDownload(mat.id, false, directUrl)}
                        className="p-2 rounded-xl text-stone-600 dark:text-stone-400 hover:text-blue-600 hover:bg-stone-100 dark:hover:bg-stone-800 transition cursor-pointer"
                        title="Download Document"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </button>
                    )}

                    <button
                      onClick={() => handleDownload(mat.id, false, directUrl)}
                      disabled={isDownloaded || isDownloading}
                      className={`px-4 py-2 rounded-xl text-xs font-bold tracking-wider transition font-mono flex items-center gap-1.5 ${
                        isDownloaded 
                          ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
                          : isDownloading
                          ? "bg-stone-100 text-stone-400 dark:bg-stone-850 cursor-wait animate-pulse"
                          : "bg-stone-950 text-white dark:bg-stone-800 hover:bg-blue-600 dark:hover:bg-blue-600 cursor-pointer shadow-3xs"
                      }`}
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>{isDownloaded ? "DOWNLOADED ✓" : isDownloading ? "DOWNLOADING..." : "DOWNLOAD PDF"}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= VIEW 2: CAMBRIDGE PREP BOOKS ================= */}
      {currentTab === "books" && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-stone-900 border border-stone-200/70 dark:border-stone-850 p-6 rounded-3xl shadow-3xs text-left space-y-3">
            <h3 className="font-serif text-lg font-black text-stone-900 dark:text-stone-50 pb-2 border-b border-stone-100 dark:border-stone-850">
              Official Cambridge Academic Prep Catalog
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 font-serif leading-relaxed">
              Official Cambridge Academic practice materials with complete transcripts, audio links, and model speaking recordings.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {cambridgeBooks.map((book) => {
              const isDownloaded = downloadedIds[book.id];
              const isDownloading = downloadingId === book.id;
              const isPremiumOption = book.status === "Premium Option";
              const hasAccess = !isPremiumOption || isPremium;
              const directUrl = book.downloadUrl || book.previewUrl;
              
              return (
                <div 
                  key={book.id} 
                  className="bg-white dark:bg-stone-900 border border-stone-200/60 dark:border-stone-850 p-5 rounded-3xl shadow-3xs flex flex-col justify-between h-54 text-left hover:border-emerald-400/50 dark:hover:border-stone-750 transition duration-200"
                >
                  <div className="space-y-2.5">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-mono font-bold tracking-wider text-stone-400 dark:text-stone-500 uppercase">
                        Published in {book.year}
                      </span>
                      {isPremiumOption ? (
                        <span className="px-2 py-0.5 rounded text-[8px] font-mono font-bold uppercase bg-amber-500/10 text-amber-600 border border-amber-500/20">
                          PREMIUM PASS
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[8px] font-mono font-bold uppercase bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                          FREE ACCESS
                        </span>
                      )}
                    </div>
                    <h3 className="font-serif text-sm font-black text-stone-900 dark:text-stone-50 leading-snug">
                      {book.title}
                    </h3>
                    <p className="text-[11px] text-stone-500 dark:text-stone-450 font-serif">
                      Includes {book.lessons} full academic simulation mocks and speaking reviews.
                    </p>
                  </div>

                  <div className="border-t border-stone-100 dark:border-stone-850 pt-3 flex items-center justify-between text-[10px] font-mono font-bold">
                    <span className="text-stone-400">{book.downloads} downloads</span>
                    
                    <div className="flex items-center space-x-1.5">
                      {directUrl && hasAccess && (
                        <button
                          onClick={() => handleDownload(book.id, isPremiumOption, directUrl)}
                          className="p-1.5 rounded-lg text-stone-500 hover:text-emerald-600 hover:bg-stone-100 dark:hover:bg-stone-800 transition cursor-pointer"
                          title="Open PDF"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </button>
                      )}

                      <button
                        onClick={() => handleDownload(book.id, isPremiumOption, directUrl)}
                        disabled={(isDownloaded || isDownloading) && hasAccess}
                        className={`px-3 py-1.5 rounded-xl text-[9px] font-mono font-bold uppercase tracking-wider transition ${
                          isDownloaded && hasAccess
                            ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
                            : isDownloading
                            ? "bg-stone-100 text-stone-400 dark:bg-stone-850 cursor-wait animate-pulse"
                            : isPremiumOption && !isPremium
                            ? "bg-amber-500 text-white hover:bg-amber-600 cursor-pointer shadow-3xs flex items-center gap-1"
                            : "bg-stone-950 text-white dark:bg-stone-800 hover:bg-emerald-600 dark:hover:bg-emerald-600 cursor-pointer shadow-3xs"
                        }`}
                      >
                        {isPremiumOption && !isPremium ? (
                          <>
                            <Lock className="h-3 w-3 shrink-0" />
                            <span>UNLOCK</span>
                          </>
                        ) : isDownloaded ? (
                          "DOWNLOADED ✓"
                        ) : isDownloading ? (
                          "DOWNLOADING..."
                        ) : (
                          "DOWNLOAD NOW ↓"
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= VIEW 3: 100 WRITING PRACTICE TESTS ================= */}
      {currentTab === "writing" && (
        <div className="w-full">
          {isPremium ? (
            <OfficialWritingTestsBank />
          ) : (
            <PremiumResourceLockedState 
              activeNav="practice_writing" 
              onUpgradeClick={onUpgradeClick} 
              onNavClick={onNavClick} 
            />
          )}
        </div>
      )}

      {/* ================= VIEW 4: 100 SPEAKING PRACTICE TESTS ================= */}
      {currentTab === "speaking" && (
        <div className="w-full">
          {isPremium ? (
            <OfficialSpeakingTestsBank />
          ) : (
            <PremiumResourceLockedState 
              activeNav="practice_speaking" 
              onUpgradeClick={onUpgradeClick} 
              onNavClick={onNavClick} 
            />
          )}
        </div>
      )}

      {/* ================= VIEW 5: 2500 IELTS VOCABULARY BANK ================= */}
      {currentTab === "vocab" && (
        <div className="w-full">
          {isPremium ? (
            <OfficialVocabTestsBank />
          ) : (
            <PremiumResourceLockedState 
              activeNav="practice_vocab" 
              onUpgradeClick={onUpgradeClick} 
              onNavClick={onNavClick} 
            />
          )}
        </div>
      )}

      {/* ================= VIEW 6: TIPS & STRATEGIES ================= */}
      {currentTab === "tips" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {studyTips.map((tip) => (
            <div 
              key={tip.id} 
              className="bg-white dark:bg-stone-900 border border-stone-200/60 dark:border-stone-850 p-5 rounded-3xl shadow-3xs flex flex-col justify-between text-left hover:border-amber-400/50 dark:hover:border-stone-700 transition duration-200"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-baseline">
                  <span className="px-2.5 py-0.5 rounded text-[8px] font-mono font-bold uppercase tracking-widest bg-amber-500/10 text-amber-600 dark:text-amber-450 border border-amber-500/20">
                    {tip.module} STRATEGY
                  </span>
                  <Lightbulb className="h-4.5 w-4.5 text-amber-500 shrink-0" />
                </div>
                <h3 className="font-serif text-sm font-black text-stone-900 dark:text-stone-50 leading-snug">
                  {tip.title}
                </h3>
                <p className="text-[11px] text-stone-500 dark:text-stone-450 font-serif leading-relaxed">
                  {tip.desc}
                </p>
              </div>

              <div className="border-t border-stone-100 dark:border-stone-850 pt-3.5 mt-4 space-y-1 text-left">
                <span className="text-[9px] font-mono font-extrabold uppercase text-amber-600 dark:text-amber-450 tracking-wider">Actionable study step:</span>
                <p className="text-[10px] text-stone-600 dark:text-stone-400 font-serif leading-relaxed italic">
                  "{tip.actionableStep}"
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
