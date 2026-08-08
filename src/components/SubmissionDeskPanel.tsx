import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ArrowLeft, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  FolderOpen, 
  Sparkles, 
  Layers, 
  Clock, 
  Sliders, 
  ToggleLeft, 
  FileCheck, 
  Clipboard, 
  Database, 
  BookOpen, 
  Bookmark, 
  RefreshCw 
} from "lucide-react";
import SoftwareLogo from "./SoftwareLogo";

interface SubmissionDeskPanelProps {
  darkMode: boolean;
  onGoBack: () => void;
}

interface AcademicDoc {
  id: string;
  name: string;
  type: string;
  requiredWords: number;
  wordCount: number;
  signed: boolean;
  isOpenForSubmission: boolean;
  dueDate: string;
}

export default function SubmissionDeskPanel({ darkMode, onGoBack }: SubmissionDeskPanelProps) {
  // Test selection target: 2 = Test Two, 3 = Test Three
  const [selectedTestNum, setSelectedTestNum] = useState<2 | 3>(3);

  // Active Desk tab
  const [activeDesk, setActiveDesk] = useState<"this" | "other">("this");

  // Class status: false = active class, true = class finished
  const [classFinished, setClassFinished] = useState(false);

  // Omission playground state
  const [omitFirstItem, setOmitFirstItem] = useState(true);

  // Documents list state
  const [documents, setDocuments] = useState<AcademicDoc[]>([
    {
      id: "doc-1",
      name: "Enrollment Admission Agreement.pdf",
      type: "Enrollment",
      requiredWords: 150,
      wordCount: 162,
      signed: true,
      isOpenForSubmission: true,
      dueDate: "July 24, 2026",
    },
    {
      id: "doc-2",
      name: "IELTS Speaking Consent Verification.docx",
      type: "Consent Form",
      requiredWords: 250,
      wordCount: 120, // Too short! Invalid initially
      signed: true,
      isOpenForSubmission: true,
      dueDate: "July 28, 2026",
    },
    {
      id: "doc-3",
      name: "Submission Date Extension Waiver.pdf",
      type: "Waiver",
      requiredWords: 100,
      wordCount: 105,
      signed: false, // Not signed! Invalid initially
      isOpenForSubmission: false, // Closed initially
      dueDate: "July 12, 2026 (Passed)",
    }
  ]);

  // Selected document index
  const [selectedDocId, setSelectedDocId] = useState<string>("doc-1");

  const selectedDoc = documents.find(d => d.id === selectedDocId) || documents[0];

  // List of attached verification items for the omission playground
  const baseAttachments = [
    "IELTS_Result_Sheet_V1.pdf",
    "Passport_Identification_Page.jpg",
    "PTC_Tuition_Receipt.png",
    "Academic_Reference_Letter.pdf"
  ];

  // Derive final attachments list based on omission settings
  const finalAttachments = omitFirstItem ? baseAttachments.slice(1) : baseAttachments;

  // Toggle switch handlers for the selected document properties
  const handleToggleOpen = () => {
    setDocuments(prev => prev.map(d => d.id === selectedDoc.id ? { ...d, isOpenForSubmission: !d.isOpenForSubmission } : d));
  };

  const handleToggleSigned = () => {
    setDocuments(prev => prev.map(d => d.id === selectedDoc.id ? { ...d, signed: !d.signed } : d));
  };

  const handleWordCountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10) || 0;
    setDocuments(prev => prev.map(d => d.id === selectedDoc.id ? { ...d, wordCount: val } : d));
  };

  // Determine if selected document is valid based on logic criteria
  const isDocValid = selectedDoc.wordCount >= selectedDoc.requiredWords && selectedDoc.signed;

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-200 ${darkMode ? "bg-stone-950 text-stone-100" : "bg-[#FAF8F5] text-stone-900"}`} id="submission-desk-wrapper">
      
      {/* HEADER BAR */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-stone-200 dark:border-stone-850 bg-white dark:bg-stone-900 shadow-xs shrink-0">
        <div className="flex items-center space-x-4">
          <button
            onClick={onGoBack}
            className="p-2.5 rounded-xl border border-stone-200 hover:bg-stone-50 dark:border-stone-800 dark:hover:bg-stone-850 transition cursor-pointer text-stone-600 dark:text-stone-300"
            title="Back to Dashboard"
            id="back-btn"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          
          <div className="flex items-center space-x-3">
            <div className="h-9 w-9 shrink-0 flex items-center justify-center bg-[#002147]/5 dark:bg-amber-400/10 rounded-lg">
              <SoftwareLogo className="h-6 w-auto" />
            </div>
            <div>
              <span className="text-[10px] font-mono tracking-widest text-[#C5A059] uppercase block font-bold">
                PTC Academic Desk
              </span>
              <h1 className="font-serif text-sm font-bold text-stone-950 dark:text-stone-100">
                Document Submission & Validation Desk
              </h1>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <span className="text-xs font-mono font-medium bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 px-3 py-1.5 rounded-lg border border-stone-200 dark:border-stone-700">
            Active Desk: {activeDesk === "this" ? "Workspace 1 (This Desk)" : "Workspace 2 (Other Desk)"}
          </span>
          <button
            onClick={onGoBack}
            className="px-4 py-2 bg-[#002147] hover:bg-[#001530] dark:bg-amber-400 dark:hover:bg-amber-500 text-white dark:text-stone-950 rounded-xl text-xs font-bold transition cursor-pointer"
          >
            Exit Workspace
          </button>
        </div>
      </header>

      {/* MAIN LAYOUT */}
      <div className="flex-1 overflow-y-auto p-6 max-w-7xl mx-auto w-full space-y-6">
        
        {/* TOP STATUS BARS - LITERAL EXPRESSIONS BOARD */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* COLUMN 1: CLASSROOM CURRICULUM CONTROLLER */}
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 shadow-xs relative overflow-hidden flex flex-col justify-between">
            <div className="absolute top-0 right-0 h-20 w-20 bg-[#C5A059]/5 rounded-full blur-xl"></div>
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-mono tracking-widest text-indigo-600 dark:text-indigo-400 font-bold uppercase">
                  Classroom Status
                </span>
                <span className={`h-2 w-2 rounded-full ${classFinished ? "bg-green-500 animate-pulse" : "bg-blue-500 animate-pulse"}`} />
              </div>
              <h2 className="font-serif text-lg font-bold text-stone-900 dark:text-white">
                Academic Curriculum
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-2 font-serif leading-relaxed">
                Complete the corresponding validation protocols to certify your documentation literacy module. Click to toggle this part of the class status.
              </p>
            </div>

            <div className="mt-5 pt-3 border-t border-stone-100 dark:border-stone-800 flex flex-col space-y-2">
              <button
                onClick={() => setClassFinished(prev => !prev)}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center space-x-2 ${
                  classFinished 
                    ? "bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 border border-stone-200 dark:border-stone-700"
                    : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs"
                }`}
              >
                <BookOpen className="h-4 w-4 shrink-0" />
                <span>Finish this part of the class.</span>
              </button>
              
              <div className="text-center py-1">
                <span className="text-[11px] font-mono font-semibold text-indigo-700 dark:text-indigo-300">
                  {classFinished ? "Status: Part of the Class Completed ✔" : "Status: Class Session in Progress..."}
                </span>
              </div>
            </div>
          </div>

          {/* COLUMN 2: WORKSPACE DESK ALLOCATIONS */}
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 shadow-xs relative overflow-hidden flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-mono tracking-widest text-amber-600 dark:text-amber-400 font-bold uppercase">
                  Desk Allocation
                </span>
                <Layers className="h-4 w-4 text-amber-500" />
              </div>
              <h2 className="font-serif text-lg font-bold text-stone-900 dark:text-white">
                IELTS Desk Coordinator
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-2 font-serif leading-relaxed">
                Review documents allocated to your designated submission workspace desk. Toggle desks to verify submission allocations.
              </p>
            </div>

            <div className="mt-5 pt-3 border-t border-stone-100 dark:border-stone-800">
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setActiveDesk("this")}
                  className={`py-2 px-3 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                    activeDesk === "this"
                      ? "bg-[#002147] text-white dark:bg-amber-400 dark:text-stone-950"
                      : "bg-stone-50 dark:bg-stone-850 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-150 dark:border-stone-800"
                  }`}
                >
                  This Desk
                </button>
                <button
                  onClick={() => setActiveDesk("other")}
                  className={`py-2 px-3 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                    activeDesk === "other"
                      ? "bg-[#002147] text-white dark:bg-amber-400 dark:text-stone-950"
                      : "bg-stone-50 dark:bg-stone-850 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-150 dark:border-stone-800"
                  }`}
                >
                  The Other Desk
                </button>
              </div>

              <div className="mt-4 p-2.5 rounded-xl bg-amber-500/5 border border-amber-500/10 text-center">
                <span className="text-[11px] font-mono font-black text-amber-800 dark:text-amber-300">
                  {activeDesk === "this" ? (
                    <span>&ldquo;This desk you have a submission.&rdquo;</span>
                  ) : (
                    <span>&ldquo;The other desk one.&rdquo;</span>
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* COLUMN 3: TEST PARAMETERS TARGET */}
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 shadow-xs relative overflow-hidden flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-mono tracking-widest text-[#C5A059] font-bold uppercase">
                  Test Target Scope
                </span>
                <Sliders className="h-4 w-4 text-[#C5A059]" />
              </div>
              <h2 className="font-serif text-lg font-bold text-stone-900 dark:text-white">
                Test Target Matrix
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-2 font-serif leading-relaxed">
                Determine the scope of documentation matching according to the specific Cambridge IELTS reference test number.
              </p>
            </div>

            <div className="mt-5 pt-3 border-t border-stone-100 dark:border-stone-800">
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setSelectedTestNum(2)}
                  className={`py-2 px-3 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                    selectedTestNum === 2
                      ? "bg-[#002147] text-white dark:bg-amber-400 dark:text-stone-950"
                      : "bg-stone-50 dark:bg-stone-850 hover:bg-stone-100 text-stone-700 dark:text-stone-300 border border-stone-150"
                  }`}
                >
                  Test Two
                </button>
                <button
                  onClick={() => setSelectedTestNum(3)}
                  className={`py-2 px-3 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                    selectedTestNum === 3
                      ? "bg-[#002147] text-white dark:bg-amber-400 dark:text-stone-950"
                      : "bg-stone-50 dark:bg-stone-850 hover:bg-stone-100 text-stone-700 dark:text-stone-300 border border-stone-150"
                  }`}
                >
                  Test Three
                </button>
              </div>

              <div className="mt-4 p-2.5 rounded-xl bg-sky-500/5 border border-sky-500/10 text-center">
                <span className="text-[11px] font-mono font-black text-sky-800 dark:text-sky-300">
                  {selectedTestNum === 3 ? (
                    <span>&ldquo;The test is three.&rdquo;</span>
                  ) : (
                    <span>&ldquo;With the test two.&rdquo;</span>
                  )}
                </span>
              </div>
            </div>
          </div>

        </div>

        {/* PRIMARY SPLIT: DOCUMENT VIEWER & VALIDATION PROTOCOLS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* LEFT: DOCUMENT SELECTOR LIST */}
          <div className="lg:col-span-1 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 shadow-xs flex flex-col">
            <div className="flex items-center space-x-2 pb-4 border-b border-stone-100 dark:border-stone-800 mb-4">
              <FolderOpen className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              <h3 className="font-serif text-sm font-bold text-stone-900 dark:text-stone-100">
                Documents Under Review
              </h3>
            </div>

            <div className="space-y-3 flex-1 overflow-y-auto max-h-[360px] pr-1">
              {documents.map((doc) => {
                const isActive = doc.id === selectedDocId;
                const isDocValidCurrently = doc.wordCount >= doc.requiredWords && doc.signed;
                return (
                  <button
                    key={doc.id}
                    onClick={() => setSelectedDocId(doc.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition cursor-pointer flex flex-col space-y-2 relative group ${
                      isActive
                        ? "bg-[#002147]/5 dark:bg-amber-400/10 border-[#002147] dark:border-amber-400 shadow-3xs"
                        : "bg-stone-50 dark:bg-stone-850 hover:bg-stone-100 dark:hover:bg-stone-800 border-stone-200 dark:border-stone-800"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-2">
                        <Bookmark className={`h-4 w-4 shrink-0 ${isActive ? "text-[#C5A059]" : "text-stone-400"}`} />
                        <span className="text-xs font-bold text-stone-900 dark:text-white group-hover:text-[#002147] dark:group-hover:text-amber-300">
                          {doc.name}
                        </span>
                      </div>
                      <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${isDocValidCurrently ? "bg-green-500" : "bg-red-500"}`} />
                    </div>

                    <div className="flex justify-between items-center text-[10px] font-mono text-stone-500 dark:text-stone-400 pt-1">
                      <span>Type: {doc.type}</span>
                      <span className="font-bold">Words: {doc.wordCount}/{doc.requiredWords}</span>
                    </div>

                    <div className="flex justify-between items-center text-[10px] font-mono pt-1">
                      <span className={doc.isOpenForSubmission ? "text-green-600 dark:text-green-400 font-bold" : "text-stone-400 font-bold"}>
                        {doc.isOpenForSubmission ? "● Open" : "● Closed"}
                      </span>
                      <span className="text-stone-400">Due: {doc.dueDate}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 p-3 rounded-xl bg-stone-50 dark:bg-stone-950/40 border border-stone-150 dark:border-stone-850">
              <span className="text-[10px] font-mono block text-stone-400">LOG TRACKER EXPRESSION:</span>
              <p className="text-xs font-serif font-black text-indigo-700 dark:text-indigo-300 mt-1">
                &ldquo;We will be seeing this one of the documents.&rdquo;
              </p>
            </div>
          </div>

          {/* CENTER & RIGHT: ACTIVE DOCUMENT EDITOR & VALIDATION STATUS */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* DOCUMENT SPECIFICATION PROTOCOL */}
            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 shadow-xs">
              <div className="flex items-center justify-between pb-3 border-b border-stone-100 dark:border-stone-800 mb-4">
                <div className="flex items-center space-x-2">
                  <FileCheck className="h-5 w-5 text-[#C5A059]" />
                  <h3 className="font-serif text-sm font-bold text-stone-900 dark:text-stone-100">
                    Active Document Desk: {selectedDoc.name}
                  </h3>
                </div>
                <span className="text-xs font-mono bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 px-2.5 py-1 rounded">
                  {selectedDoc.type}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* DOCUMENT EDIT CONTROLS */}
                <div className="space-y-4">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-stone-400 block font-bold">
                    Edit Document Attributes
                  </span>

                  {/* Open for submission switch */}
                  <div className="flex items-center justify-between p-3 rounded-xl bg-stone-50 dark:bg-stone-850/40 border border-stone-200 dark:border-stone-800">
                    <div>
                      <span className="text-xs font-bold text-stone-800 dark:text-stone-200 block">Open for Submission</span>
                      <span className="text-[10px] text-stone-400">Permit candidates to upload/make changes</span>
                    </div>
                    <button
                      onClick={handleToggleOpen}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        selectedDoc.isOpenForSubmission ? "bg-emerald-500" : "bg-stone-300 dark:bg-stone-700"
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                          selectedDoc.isOpenForSubmission ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  {/* Sign Document switch */}
                  <div className="flex items-center justify-between p-3 rounded-xl bg-stone-50 dark:bg-stone-850/40 border border-stone-200 dark:border-stone-800">
                    <div>
                      <span className="text-xs font-bold text-stone-800 dark:text-stone-200 block">Signature Affixed</span>
                      <span className="text-[10px] text-stone-400">Digitally certify document ownership</span>
                    </div>
                    <button
                      onClick={handleToggleSigned}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        selectedDoc.signed ? "bg-emerald-500" : "bg-stone-300 dark:bg-stone-700"
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                          selectedDoc.signed ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  {/* Word Count Simulator */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-stone-700 dark:text-stone-300">Document Word Count</span>
                      <span className="font-mono bg-stone-100 dark:bg-stone-800 px-2 py-0.5 rounded">
                        {selectedDoc.wordCount} / {selectedDoc.requiredWords} (Required)
                      </span>
                    </div>
                    <input
                      type="range"
                      min="50"
                      max="350"
                      value={selectedDoc.wordCount}
                      onChange={handleWordCountChange}
                      className="w-full h-1.5 bg-stone-200 dark:bg-stone-800 rounded-lg appearance-none cursor-pointer accent-indigo-600 dark:accent-amber-400"
                    />
                    <div className="flex justify-between text-[10px] text-stone-400 font-mono">
                      <span>50 words</span>
                      <span>350 words</span>
                    </div>
                  </div>

                </div>

                {/* DOCUMENT SUBMISSION DEADLINE METRIC */}
                <div className="flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-stone-400 block font-bold">
                      Submission Protocol Status
                    </span>
                    <div className="p-4 rounded-xl border border-dashed border-stone-200 dark:border-stone-800 space-y-3 bg-stone-50/40 dark:bg-stone-900/40">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-stone-500">Submission Date:</span>
                        <span className="font-bold text-stone-800 dark:text-stone-200">{selectedDoc.dueDate}</span>
                      </div>
                      
                      <div className="p-2.5 rounded-lg bg-indigo-500/5 border border-indigo-500/10 text-center">
                        <span className="text-xs font-serif font-bold text-indigo-700 dark:text-indigo-400 leading-normal block">
                          {selectedDoc.isOpenForSubmission ? (
                            <span>&ldquo;The document to be submitted by the submission date.&rdquo;</span>
                          ) : (
                            <span>&ldquo;The document is not open for submission.&rdquo;</span>
                          )}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* ACTIVE VERIFICATION CARD */}
                  <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950/20 space-y-3">
                    <div className="flex items-center space-x-2 text-xs font-mono font-bold text-stone-700 dark:text-stone-300">
                      <Clipboard className="h-4 w-4 text-[#C5A059]" />
                      <span>Validation Result</span>
                    </div>

                    <div className="flex items-center space-x-2.5">
                      {isDocValid ? (
                        <CheckCircle className="h-5 w-5 text-green-500 shrink-0" />
                      ) : (
                        <XCircle className="h-5 w-5 text-red-500 shrink-0" />
                      )}
                      <div>
                        <span className={`text-xs font-bold ${isDocValid ? "text-green-600 dark:text-green-400" : "text-red-500"}`}>
                          {isDocValid ? "VALIDATION PASSED" : "VALIDATION FAILED"}
                        </span>
                        <span className="text-[10px] text-stone-400 block">
                          {isDocValid ? "Signature present & word limit met" : "Signature missing or insufficient words"}
                        </span>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-lg bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-center">
                      <span className={`text-[11px] font-mono font-black ${isDocValid ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400"}`}>
                        {isDocValid ? (
                          <span>&ldquo;Your submission is valid.&rdquo;</span>
                        ) : (
                          <span>&ldquo;The document is not valid.&rdquo;</span>
                        )}
                      </span>
                    </div>
                  </div>

                </div>

              </div>

            </div>

          </div>

        </div>

        {/* BOTTOM SECTION: OMISSION PLAYGROUND & DATA VERIFICATION */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* OMISSION & KEEP IN ORDER ATTACHMENT LIST */}
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 shadow-xs flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-stone-100 dark:border-stone-800 mb-3">
                <div className="flex items-center space-x-2">
                  <Layers className="h-5 w-5 text-[#C5A059]" />
                  <h3 className="font-serif text-sm font-bold text-stone-900 dark:text-stone-100">
                    Omission &amp; Submission Sequencing
                  </h3>
                </div>
                <span className="text-[10px] font-mono bg-amber-500/10 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded">
                  Playground Mode
                </span>
              </div>
              
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 font-serif leading-relaxed">
                Demonstrate the IELTS criteria regarding multiple attachments. Adjust the toggle below to examine how omissions impact submission order.
              </p>
            </div>

            <div className="flex items-center justify-between p-3.5 bg-stone-50 dark:bg-stone-850/40 rounded-xl border border-stone-200 dark:border-stone-800">
              <div>
                <span className="text-xs font-bold text-stone-800 dark:text-stone-200 block">Omit First Attachment File</span>
                <span className="text-[10px] text-stone-400">Strictly exclude the first item from the compilation</span>
              </div>
              <button
                onClick={() => setOmitFirstItem(prev => !prev)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  omitFirstItem ? "bg-amber-500" : "bg-stone-300 dark:bg-stone-700"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                    omitFirstItem ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {/* ATTACHMENT BOX LIST */}
            <div className="space-y-2">
              <span className="text-[10px] font-mono text-stone-400 block font-bold">
                ATTACHED FILES SEQUENCE ({finalAttachments.length} total)
              </span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                
                {/* Visualizer for first item if omitted */}
                {!omitFirstItem ? (
                  <div className="p-2.5 rounded-lg border border-indigo-200 dark:border-indigo-900/40 bg-indigo-50/50 dark:bg-indigo-950/20 flex items-center justify-between">
                    <span className="text-xs font-bold font-mono text-indigo-700 dark:text-indigo-300">
                      1. {baseAttachments[0]}
                    </span>
                    <span className="text-[9px] font-mono bg-indigo-100 dark:bg-indigo-950 px-1.5 py-0.5 rounded font-bold text-indigo-600 dark:text-indigo-400">
                      The first one
                    </span>
                  </div>
                ) : (
                  <div className="p-2.5 rounded-lg border border-red-200/50 dark:border-red-950/20 bg-red-500/5 flex items-center justify-between opacity-50 border-dashed">
                    <span className="text-xs font-mono text-red-500 line-through">
                      1. {baseAttachments[0]}
                    </span>
                    <span className="text-[9px] font-mono bg-red-100 dark:bg-red-950 px-1.5 py-0.5 rounded font-bold text-red-600">
                      Omitted
                    </span>
                  </div>
                )}

                {finalAttachments.map((item, idx) => {
                  const sequenceNum = omitFirstItem ? idx + 2 : idx + 2;
                  return (
                    <div key={item} className="p-2.5 rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 flex items-center justify-between">
                      <span className="text-xs font-mono text-stone-700 dark:text-stone-300">
                        {sequenceNum}. {item}
                      </span>
                      <span className="text-[9px] font-mono bg-stone-100 dark:bg-stone-800 px-1.5 py-0.5 rounded text-stone-500">
                        {idx === 0 && omitFirstItem ? "The remaining one" : "Kept in Order"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* CRITERIA DIALOG BOX */}
            <div className="p-4 bg-[#FAF8F5] dark:bg-stone-950/40 border border-stone-200 dark:border-stone-850 rounded-xl space-y-2">
              <span className="text-[10px] font-mono block text-stone-400">ACTIVE RULE CONSTRAINTS:</span>
              <div className="space-y-1">
                <p className="text-xs font-serif font-black text-amber-800 dark:text-amber-400">
                  {omitFirstItem ? (
                    <span>&ldquo;Only the first one will be omitted.&rdquo;</span>
                  ) : (
                    <span>&ldquo;The first one.&rdquo;</span>
                  )}
                </p>
                <p className="text-xs font-serif font-black text-stone-800 dark:text-stone-300">
                  &ldquo;If the first one is omitted, the rest of the items will be kept in order.&rdquo;
                </p>
                {omitFirstItem && (
                  <p className="text-xs font-serif font-black text-indigo-700 dark:text-indigo-400">
                    &ldquo;The remaining one.&rdquo;
                  </p>
                )}
              </div>
            </div>

          </div>

          {/* VERIFICATION SOURCE PROTOCOL LOGS */}
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center space-x-2 pb-3 border-b border-stone-100 dark:border-stone-800 mb-3">
                <Database className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="font-serif text-sm font-bold text-stone-900 dark:text-stone-100">
                  Data Verification Sources
                </h3>
              </div>
              
              <p className="text-xs text-stone-500 dark:text-stone-400 font-serif leading-relaxed">
                Academic documentation submissions are validated continuously from multi-dimensional verification pipelines. Review active telemetry indicators.
              </p>

              <div className="space-y-3 pt-2">
                
                {/* Telemetry 1 */}
                <div className="p-3 rounded-xl border border-stone-150 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-950/30 flex items-center space-x-3">
                  <div className="h-8 w-8 rounded-lg bg-indigo-500/5 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
                    <CheckCircle className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-stone-400 uppercase tracking-widest block font-bold">Verification Stream A</span>
                    <span className="text-xs font-serif font-black text-stone-800 dark:text-stone-200 mt-0.5 block">
                      &ldquo;And from the verification of the data.&rdquo;
                    </span>
                  </div>
                </div>

                {/* Telemetry 2 */}
                <div className="p-3 rounded-xl border border-stone-150 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-950/30 flex items-center space-x-3">
                  <div className="h-8 w-8 rounded-lg bg-emerald-500/5 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                    <Database className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-stone-400 uppercase tracking-widest block font-bold">Verification Stream B</span>
                    <span className="text-xs font-serif font-black text-stone-800 dark:text-stone-200 mt-0.5 block">
                      &ldquo;And from the data.&rdquo;
                    </span>
                  </div>
                </div>

              </div>

            </div>

            <div className="pt-4 mt-4 border-t border-stone-100 dark:border-stone-800 text-center flex items-center justify-center space-x-2">
              <span className="text-[10px] font-mono text-stone-400">STATUS LOG TELEMETRY SYNCED LIVE</span>
              <span className="h-2 w-2 rounded-full bg-green-500 animate-ping"></span>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
