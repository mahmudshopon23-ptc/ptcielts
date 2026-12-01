import React, { useState } from "react";
import { Question, Passage } from "../data/mockTestData";
import { 
  X, 
  Check, 
  LayoutGrid, 
  FileText, 
  BookOpen, 
  ClipboardCheck,
  HelpCircle,
  Award
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { checkQuestionAnswer } from "./QuestionPanel";

interface ReadingReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGoToMenu: () => void;
  questions: Question[];
  answers: Record<number, string>;
  candidateName?: string;
  selectedTestId: number;
  passages?: Passage[];
}

export function calcReadingBand(correct: number, total: number = 40): number {
  const scaled = total === 40 || total === 0 ? correct : Math.round((correct / total) * 40);
  if (scaled >= 39) return 9.0;
  if (scaled >= 37) return 8.5;
  if (scaled >= 35) return 8.0;
  if (scaled >= 33) return 7.5;
  if (scaled >= 30) return 7.0;
  if (scaled >= 27) return 6.5;
  if (scaled >= 23) return 6.0;
  if (scaled >= 19) return 5.5;
  if (scaled >= 15) return 5.0;
  if (scaled >= 13) return 4.5;
  if (scaled >= 10) return 4.0;
  if (scaled >= 8) return 3.5;
  if (scaled >= 6) return 3.0;
  if (scaled >= 4) return 2.5;
  if (scaled >= 2) return 2.0;
  if (scaled >= 1) return 1.0;
  return 0.0;
}

export default function ReadingReportModal({
  isOpen,
  onClose,
  onGoToMenu,
  questions = [],
  answers = {},
  candidateName = "Candidate",
  selectedTestId = 1,
}: ReadingReportModalProps) {
  const [showExplanationDrawer, setShowExplanationDrawer] = useState(false);

  if (!isOpen) return null;

  // Calculate scores per passage and overall
  const passage1Qs = questions.filter((q) => q.passage === 1);
  const passage2Qs = questions.filter((q) => q.passage === 2);
  const passage3Qs = questions.filter((q) => q.passage === 3);

  let p1Correct = 0;
  let p1Answered = 0;
  passage1Qs.forEach((q) => {
    const user = answers[q.id];
    const { isAnswered, isCorrect } = checkQuestionAnswer(user, q.correctAnswer);
    if (isAnswered) p1Answered++;
    if (isCorrect) p1Correct++;
  });

  let p2Correct = 0;
  let p2Answered = 0;
  passage2Qs.forEach((q) => {
    const user = answers[q.id];
    const { isAnswered, isCorrect } = checkQuestionAnswer(user, q.correctAnswer);
    if (isAnswered) p2Answered++;
    if (isCorrect) p2Correct++;
  });

  let p3Correct = 0;
  let p3Answered = 0;
  passage3Qs.forEach((q) => {
    const user = answers[q.id];
    const { isAnswered, isCorrect } = checkQuestionAnswer(user, q.correctAnswer);
    if (isAnswered) p3Answered++;
    if (isCorrect) p3Correct++;
  });

  const totalCorrect = p1Correct + p2Correct + p3Correct;
  const totalAnswered = p1Answered + p2Answered + p3Answered;
  const totalQuestions = questions.length || 40;
  const skippedCount = Math.max(0, totalQuestions - totalAnswered);
  const bandScore = calcReadingBand(totalCorrect, totalQuestions);
  const accuracyRate = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

  const testNumberStr = selectedTestId < 10 ? `0${selectedTestId}` : `${selectedTestId}`;

  return (
    <>
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 select-none overflow-y-auto"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="max-w-md w-full rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-2xl p-6 md:p-8 space-y-6 text-center relative overflow-hidden my-auto"
          >
            {/* Header: Logo, Candidate & Test Title */}
            <div className="flex flex-col items-center justify-center space-y-3 border-b border-stone-100 dark:border-stone-800 pb-5">
              <img 
                src="https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/WEB%20LOGO.jpg" 
                alt="PTC IELTS Logo" 
                className="h-14 w-14 rounded-2xl object-cover border border-stone-200 dark:border-stone-700 shadow-sm"
                referrerPolicy="no-referrer"
              />
              <div>
                <h3 className="font-serif text-xl font-black text-stone-900 dark:text-stone-100">
                  Reading Test {testNumberStr} Report
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 font-medium mt-0.5">
                  Candidate: <strong className="text-stone-800 dark:text-stone-200">{candidateName}</strong>
                </p>
              </div>
            </div>

            {/* Clean Result Card - Essential Performance Metrics */}
            <div className="rounded-2xl bg-[#0052CC] p-6 text-white shadow-xl border-t-4 border-[#C5A059] flex flex-col items-center justify-center space-y-4">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#E8CD96] flex items-center gap-1.5">
                <Award className="h-3.5 w-3.5" />
                <span>Overall Performance</span>
              </span>

              {/* 1. Band Score */}
              <div className="space-y-1">
                <span className="text-6xl font-black font-serif tracking-tight text-white block">
                  {bandScore.toFixed(1)}
                </span>
                <span className="text-[11px] font-mono text-blue-200 uppercase font-semibold tracking-wider block">
                  Band Score
                </span>
              </div>

              <div className="w-full h-px bg-white/15 my-1" />

              {/* 2. Detailed Metrics Grid: Correct, Answers Given, Skipped, Accuracy */}
              <div className="grid grid-cols-2 w-full gap-2 text-center pt-1">
                <div className="bg-white/10 rounded-xl p-2.5 border border-white/10">
                  <span className="text-[10px] font-mono uppercase text-blue-200 block font-medium">Correct</span>
                  <span className="text-base font-bold font-mono text-white block mt-0.5">{totalCorrect} / {totalQuestions}</span>
                </div>
                <div className="bg-white/10 rounded-xl p-2.5 border border-white/10">
                  <span className="text-[10px] font-mono uppercase text-blue-200 block font-medium">Answers Given</span>
                  <span className="text-base font-bold font-mono text-sky-200 block mt-0.5">{totalAnswered}</span>
                </div>
                <div className="bg-white/10 rounded-xl p-2.5 border border-white/10">
                  <span className="text-[10px] font-mono uppercase text-blue-200 block font-medium">Skipped</span>
                  <span className="text-base font-bold font-mono text-amber-300 block mt-0.5">{skippedCount}</span>
                </div>
                <div className="bg-white/10 rounded-xl p-2.5 border border-white/10">
                  <span className="text-[10px] font-mono uppercase text-blue-200 block font-medium">Accuracy</span>
                  <span className="text-base font-bold font-mono text-emerald-300 block mt-0.5">{accuracyRate}%</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center space-x-3 pt-2">
              <button
                onClick={onGoToMenu}
                className="flex-1 py-3 px-4 rounded-xl border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-800 dark:text-stone-200 text-xs font-bold font-mono transition cursor-pointer flex items-center justify-center space-x-2"
                id="reading-modal-go-to-menu-btn"
              >
                <LayoutGrid className="h-4 w-4" />
                <span>Go To Menu</span>
              </button>

              <button
                onClick={onClose}
                className="flex-1 py-3 px-4 rounded-xl bg-[#0052CC] hover:bg-[#0041a3] text-white text-xs font-bold font-mono transition cursor-pointer shadow-md flex items-center justify-center space-x-2"
                id="reading-modal-explanation-btn"
              >
                <FileText className="h-4 w-4" />
                <span>View Explanation</span>
              </button>
            </div>

          </motion.div>
        </motion.div>
      </AnimatePresence>

      {/* EXPLANATION SIDE DRAWER - DISABLED TO SHOW EXPLANATIONS IN-TEST */}
      <AnimatePresence>
        {false && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs select-text"
          >
            {/* Click outside to close */}
            <div className="absolute inset-0 cursor-pointer" onClick={() => setShowExplanationDrawer(false)} />

            {/* Drawer content panel */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="relative w-full max-w-2xl h-full bg-white dark:bg-stone-900 shadow-2xl flex flex-col border-l border-stone-200 dark:border-stone-800"
            >
              {/* Drawer Header */}
              <div className="bg-[#0052CC] px-6 py-5 text-white flex items-center justify-between border-b-4 border-[#C5A059] shrink-0">
                <div className="flex items-center space-x-3.5 text-left">
                  <img 
                    src="https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/WEB%20LOGO.jpg" 
                    alt="PTC IELTS Logo" 
                    className="h-10 w-10 rounded-lg object-cover border border-white/20 shadow-sm"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <span className="text-[9px] font-mono tracking-widest text-[#C5A059] uppercase block font-bold">
                      Answer Key Desk
                    </span>
                    <h3 className="font-serif text-lg font-black text-white">
                      Detailed Reading Explanations
                    </h3>
                  </div>
                </div>
                
                <button
                  onClick={() => setShowExplanationDrawer(false)}
                  aria-label="Close dialog"
                  className="p-1.5 rounded-full hover:bg-white/10 text-white/70 hover:text-white transition cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Drawer Content Body (Scrollable) */}
              <div className="p-6 overflow-y-auto space-y-6 flex-1 text-left">
                
                {/* Passage Breakdown Summary */}
                <div className="space-y-2">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-stone-400 flex items-center space-x-1.5">
                    <BookOpen className="h-3.5 w-3.5 text-stone-500" />
                    <span>Passage Performance Summary</span>
                  </h4>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-stone-50 dark:bg-stone-950/40 border border-stone-200 dark:border-stone-800 p-3 rounded-xl text-center">
                      <span className="text-[10px] font-mono text-stone-400 block font-bold">Passage 1</span>
                      <span className="text-base font-bold text-stone-850 dark:text-stone-250 block mt-1">{p1Correct} / {passage1Qs.length || 13}</span>
                    </div>
                    <div className="bg-stone-50 dark:bg-stone-950/40 border border-stone-200 dark:border-stone-800 p-3 rounded-xl text-center">
                      <span className="text-[10px] font-mono text-stone-400 block font-bold">Passage 2</span>
                      <span className="text-base font-bold text-stone-850 dark:text-stone-250 block mt-1">{p2Correct} / {passage2Qs.length || 13}</span>
                    </div>
                    <div className="bg-stone-50 dark:bg-stone-950/40 border border-stone-200 dark:border-stone-800 p-3 rounded-xl text-center">
                      <span className="text-[10px] font-mono text-stone-400 block font-bold">Passage 3</span>
                      <span className="text-base font-bold text-stone-850 dark:text-stone-250 block mt-1">{p3Correct} / {passage3Qs.length || 14}</span>
                    </div>
                  </div>
                </div>

                {/* Table of correct responses */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-stone-400 flex items-center space-x-1.5">
                      <ClipboardCheck className="h-3.5 w-3.5 text-stone-500" />
                      <span>Detailed Response Analysis</span>
                    </h4>
                    <span className="text-[10px] font-mono text-stone-400">
                      Showing {questions.length} questions
                    </span>
                  </div>

                  {questions.length === 0 ? (
                    <div className="border border-stone-250 dark:border-stone-800 rounded-xl p-6 text-center text-xs text-stone-400 italic">
                      No questions found in current test session.
                    </div>
                  ) : (
                    <div className="border rounded-xl divide-y dark:divide-stone-800 border-stone-200 dark:border-stone-800 bg-stone-50/25 dark:bg-stone-950/10 divide-stone-200">
                      {questions.map((q) => {
                        const user = (answers[q.id] || "").trim();
                        const correct = (q.correctAnswer || "").trim();
                        const isCorrect = user.toLowerCase() === correct.toLowerCase();

                        return (
                          <div key={q.id} className="p-3.5 hover:bg-stone-50 dark:hover:bg-stone-850/40 transition space-y-2">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-3">
                                <span className="font-mono text-xs font-black text-stone-400 dark:text-stone-500 w-8">
                                  Q{q.id}
                                </span>
                                <div className="flex flex-col">
                                  <span className="text-[9px] font-mono tracking-wider uppercase text-stone-450 block font-bold">
                                    Your Response
                                  </span>
                                  <span className={`text-sm font-bold font-mono ${isCorrect ? "text-emerald-600 dark:text-emerald-400" : "text-red-500"}`}>
                                    {user ? user : <span className="italic font-sans text-xs text-stone-400 font-normal lowercase">skipped</span>}
                                  </span>
                                </div>
                              </div>
                              
                              <div className="flex items-center space-x-5">
                                <div className="flex flex-col text-right">
                                  <span className="text-[9px] font-mono tracking-wider uppercase text-stone-450 block font-bold">
                                    Correct Key
                                  </span>
                                  <span className="text-sm font-bold font-mono text-emerald-600 dark:text-emerald-400">
                                    {correct}
                                  </span>
                                </div>
                                <div className={`p-1.5 rounded-full ${isCorrect ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400" : "bg-red-50 dark:bg-red-950/30 text-red-500"}`}>
                                  {isCorrect ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
                                </div>
                              </div>
                            </div>

                            {/* Evidence / Explanation text */}
                            {(q.evidence || q.prompt || q.explanation) && (
                              <div className="p-2.5 bg-stone-100/80 dark:bg-stone-950/60 rounded-lg border border-stone-200/60 dark:border-stone-800 text-[11px] text-stone-600 dark:text-stone-400 space-y-1">
                                <div className="flex items-center space-x-1 text-[#C5A059] font-mono text-[10px] font-bold uppercase">
                                  <HelpCircle className="h-3 w-3" />
                                  <span>Text Evidence Locator:</span>
                                </div>
                                <p className="font-serif italic text-stone-700 dark:text-stone-300">
                                  "{q.evidence || q.prompt || "See passage text for locator"}"
                                </p>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

              </div>

              {/* Drawer Footer */}
              <div className="p-5 bg-stone-50 dark:bg-stone-900 border-t border-stone-200 dark:border-stone-800 flex justify-end">
                <button
                  onClick={() => setShowExplanationDrawer(false)}
                  className="rounded-xl bg-[#0052CC] hover:bg-[#0041a3] text-white text-xs font-bold px-6 py-3 transition shadow-md border border-[#0052CC] uppercase font-mono tracking-wider cursor-pointer"
                >
                  Close Explanation
                </button>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
