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
  FolderOpen
} from "lucide-react";
import { motion } from "motion/react";
import { cambridgeBooks, studyMaterials, studyTips } from "../data/dashboardData";

interface ResourcesCenterProps {
  activeNav: string; // "resources_materials" | "resources_books" | "resources_tips"
  isPremium: boolean;
  onUpgradeClick: () => void;
}

export default function ResourcesCenter({
  activeNav,
  isPremium,
  onUpgradeClick
}: ResourcesCenterProps) {
  
  const [downloadedIds, setDownloadedIds] = useState<Record<string, boolean>>({});
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const handleDownload = (id: string, isPremiumOption: boolean) => {
    if (isPremiumOption && !isPremium) {
      onUpgradeClick();
      return;
    }
    setDownloadingId(id);
    setTimeout(() => {
      setDownloadingId(null);
      setDownloadedIds(prev => ({ ...prev, [id]: true }));
    }, 1500);
  };

  return (
    <div className="space-y-6 text-left animate-fade-in">
      
      {/* ================= HEADER CONTROL ================= */}
      <div className="pb-4 border-b border-stone-200/50 dark:border-stone-850">
        <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold tracking-widest bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-sky-400 uppercase">
          ACADEMIC MATERIALS
        </span>
        <h2 className="font-serif text-2xl font-black text-stone-900 dark:text-stone-50 mt-1 flex items-center gap-2">
          {activeNav === "resources_materials" && <FolderOpen className="h-6 w-6 text-blue-600 shrink-0" />}
          {activeNav === "resources_books" && <BookOpen className="h-6 w-6 text-emerald-600 shrink-0" />}
          {activeNav === "resources_tips" && <Lightbulb className="h-6 w-6 text-amber-600 shrink-0" />}
          <span>
            {activeNav === "resources_materials" && "DOWNLOADABLE STUDY WORKBOOKS"}
            {activeNav === "resources_books" && "OFFICIAL CAMBRIDGE IELTS PREP BOOKS"}
            {activeNav === "resources_tips" && "HIGH-YIELD SCORE BOOSTING TIPS"}
          </span>
        </h2>
      </div>

      {/* ================= VIEW 1: STUDY MATERIALS ================= */}
      {activeNav === "resources_materials" && (
        <div className="bg-white dark:bg-stone-900 border border-stone-200/50 dark:border-stone-850 rounded-3xl overflow-hidden shadow-3xs">
          <div className="px-6 py-4.5 border-b border-stone-100 dark:border-stone-850 bg-stone-50/50 dark:bg-stone-950/20">
            <h3 className="font-serif text-sm font-black text-stone-850 dark:text-stone-200">Task 1 &amp; Task 2 PDF Templates ({studyMaterials.length})</h3>
          </div>
          <div className="divide-y divide-stone-100 dark:divide-stone-850">
            {studyMaterials.map((mat) => {
              const isDownloaded = downloadedIds[mat.id];
              const isDownloading = downloadingId === mat.id;
              return (
                <div key={mat.id} className="px-6 py-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-stone-50/30 dark:hover:bg-stone-950/15 transition duration-150">
                  <div className="text-left">
                    <span className="px-2 py-0.5 rounded text-[8px] font-mono font-extrabold uppercase tracking-wider bg-stone-100 dark:bg-stone-950 text-stone-500 dark:text-stone-400 border border-stone-200/50 dark:border-stone-800">
                      {mat.category}
                    </span>
                    <h4 className="text-xs font-bold text-stone-900 dark:text-stone-150 mt-2 font-serif leading-snug">{mat.title}</h4>
                    <span className="text-[10px] font-mono text-stone-450 mt-1 block">File Size: {mat.size} • Downloads: {mat.downloads}</span>
                  </div>
                  <div className="shrink-0 flex items-center justify-end">
                    <button
                      onClick={() => handleDownload(mat.id, false)}
                      disabled={isDownloaded || isDownloading}
                      className={`px-4 py-2 rounded-xl text-xs font-bold tracking-wider transition font-mono ${
                        isDownloaded 
                          ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
                          : isDownloading
                          ? "bg-stone-100 text-stone-400 dark:bg-stone-850 cursor-wait animate-pulse"
                          : "bg-stone-950 text-white dark:bg-stone-800 hover:bg-blue-600 dark:hover:bg-blue-600 cursor-pointer shadow-3xs"
                      }`}
                    >
                      {isDownloaded ? "DOWNLOADED ✓" : isDownloading ? "DOWNLOADING..." : "DOWNLOAD PDF ↓"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= VIEW 2: CAMBRIDGE BOOKS ================= */}
      {activeNav === "resources_books" && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-stone-900 border border-stone-200/50 dark:border-stone-850 p-6 rounded-3xl shadow-3xs text-left space-y-4">
            <h3 className="font-serif text-lg font-black text-stone-900 dark:text-stone-50 pb-3 border-b border-stone-100 dark:border-stone-850">
              Official Prep Catalog
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 font-serif leading-relaxed">
              Official Cambridge Academic practice materials are the gold standard for mock testing. We've compiled the full downloadable books series with complete transcripts, audio links, and model speaking recordings.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {cambridgeBooks.map((book) => {
              const isDownloaded = downloadedIds[book.id];
              const isDownloading = downloadingId === book.id;
              const isPremiumOption = book.status === "Premium Option";
              const hasAccess = !isPremiumOption || isPremium;
              
              return (
                <div 
                  key={book.id} 
                  className="bg-white dark:bg-stone-900 border border-stone-200/50 dark:border-stone-850/80 p-5 rounded-2xl shadow-3xs flex flex-col justify-between h-52 text-left hover:border-emerald-400/50 dark:hover:border-stone-750 transition duration-200"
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
                    <button
                      onClick={() => handleDownload(book.id, isPremiumOption)}
                      disabled={(isDownloaded || isDownloading) && hasAccess}
                      className={`px-3 py-1.5 rounded-lg text-[9px] font-mono font-bold uppercase tracking-wider transition ${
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
              );
            })}
          </div>
        </div>
      )}

      {/* ================= VIEW 3: TIPS & STRATEGIES ================= */}
      {activeNav === "resources_tips" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {studyTips.map((tip) => (
            <div 
              key={tip.id} 
              className="bg-white dark:bg-stone-900 border border-stone-200/50 dark:border-stone-850 p-5 rounded-2xl shadow-3xs flex flex-col justify-between text-left hover:border-amber-400/50 dark:hover:border-stone-700 transition duration-200"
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
