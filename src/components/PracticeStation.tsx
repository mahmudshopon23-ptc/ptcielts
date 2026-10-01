import React, { useState } from "react";
import { 
  PenTool, 
  Mic, 
  BookMarked, 
  FolderOpen, 
  BookOpen, 
  Sparkles, 
  FileText,
  Layers,
  Award
} from "lucide-react";
import OfficialWritingTestsBank from "./OfficialWritingTestsBank";
import OfficialSpeakingTestsBank from "./OfficialSpeakingTestsBank";
import OfficialVocabTestsBank from "./OfficialVocabTestsBank";
import ResourcesCenter from "./ResourcesCenter";

interface PracticeStationProps {
  activeNav: string; // e.g. "practice_writing", "practice_speaking", "practice_vocab"
  isPremium?: boolean;
  onUpgradeClick?: () => void;
  onNavClick?: (id: string) => void;
}

export default function PracticeStation({ 
  activeNav, 
  isPremium = true, 
  onUpgradeClick = () => {},
  onNavClick
}: PracticeStationProps) {
  
  // Internal tab switcher if user wants to switch between Writing, Speaking, Vocab without re-routing
  const getInitialTab = () => {
    if (activeNav.includes("writing")) return "writing";
    if (activeNav.includes("speaking")) return "speaking";
    if (activeNav.includes("vocab")) return "vocab";
    if (activeNav.includes("materials") || activeNav.includes("books")) return "materials";
    return "writing";
  };

  const [currentTab, setCurrentTab] = useState<"writing" | "speaking" | "vocab" | "materials">(getInitialTab());

  // Keep in sync with incoming activeNav changes
  React.useEffect(() => {
    setCurrentTab(getInitialTab());
  }, [activeNav]);

  return (
    <div className="w-full space-y-6 text-left animate-fade-in">
      
      {/* ================= UNIFIED RESOURCES TAB BAR ================= */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-2 shadow-xs flex flex-wrap items-center gap-1.5">
        
        {/* Tab 1: Writing Resources */}
        <button
          onClick={() => setCurrentTab("writing")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center space-x-2 ${
            currentTab === "writing"
              ? "bg-emerald-600 text-white shadow-xs"
              : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          }`}
        >
          <PenTool className="h-3.5 w-3.5" />
          <span>Writing Resources (100 Tests)</span>
        </button>

        {/* Tab 2: Speaking Resources */}
        <button
          onClick={() => setCurrentTab("speaking")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center space-x-2 ${
            currentTab === "speaking"
              ? "bg-rose-600 text-white shadow-xs"
              : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          }`}
        >
          <Mic className="h-3.5 w-3.5" />
          <span>Speaking Resources (100 Tests)</span>
        </button>

        {/* Tab 3: Vocab Resources */}
        <button
          onClick={() => setCurrentTab("vocab")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center space-x-2 ${
            currentTab === "vocab"
              ? "bg-blue-600 text-white shadow-xs"
              : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          }`}
        >
          <BookMarked className="h-3.5 w-3.5" />
          <span>Vocab Resources (2500 Words)</span>
        </button>

        {/* Tab 4: Study Materials & Cambridge Books */}
        <button
          onClick={() => setCurrentTab("materials")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center space-x-2 ${
            currentTab === "materials"
              ? "bg-indigo-600 text-white shadow-xs"
              : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          }`}
        >
          <FolderOpen className="h-3.5 w-3.5" />
          <span>Study Materials & Books</span>
        </button>

      </div>

      {/* ================= ACTIVE VIEW CONTENT ================= */}
      <div className="w-full">
        {currentTab === "writing" && <OfficialWritingTestsBank />}
        {currentTab === "speaking" && <OfficialSpeakingTestsBank />}
        {currentTab === "vocab" && <OfficialVocabTestsBank />}
        {currentTab === "materials" && (
          <ResourcesCenter 
            activeNav="resources_materials" 
            isPremium={isPremium} 
            onUpgradeClick={onUpgradeClick} 
          />
        )}
      </div>

    </div>
  );
}
