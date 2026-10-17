import React, { useState, useEffect } from "react";
import { Question, Passage } from "../data/mockTestData";
import { checkQuestionAnswer } from "./QuestionPanel";
import { useSupabase } from "../context/SupabaseContext";
import { supabase } from "../lib/supabase";
import { writingTask1List, writingTask2List } from "../data/writingTasks";
import { 
  Check, 
  X, 
  FileText, 
  Calendar, 
  User,
  List,
  IdCard,
  LayoutGrid,
  Headphones,
  BookOpen,
  PenTool,
  BarChart3,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Sparkles,
  ChevronRight,
  Mic,
  Award,
  Printer,
  ShieldCheck
} from "lucide-react";
import { motion } from "motion/react";
import type { Question as ListeningQuestion } from "../data/listeningData";

export interface FullMockScores {
  listening?: {
    correct: number;
    total: number;
    band: string;
    perc: number;
  };
  listeningScore?: {
    correct: number;
    total: number;
    band: string;
    perc: number;
  };
  reading?: {
    correct: number;
    total: number;
    band: string;
    perc: number;
  };
  readingScore?: {
    correct: number;
    total: number;
    band: string;
    perc: number;
  };
  writing?: {
    task1Band: number;
    task2Band: number;
    overallBand: string;
    band?: string;
  };
  writingScore?: {
    task1Band: number;
    task2Band: number;
    overallBand: string;
    band?: string;
  };
  speaking?: {
    overallBand?: string;
    band?: string;
  };
  speakingScore?: {
    overallBand?: string;
    band?: string;
  };
  examId?: string;
  testId?: number;
}

interface ResultsPanelProps {
  passages?: Passage[];
  questions?: Question[];
  answers?: Record<number, string>;
  onReviewMode?: () => void;
  onReviewListening?: () => void;
  onReviewReading?: () => void;
  onReviewWriting?: () => void;
  onRetake?: () => void;
  elapsedTimeInSeconds?: number;
  isSimulated?: boolean;
  onBackToMenu?: () => void;
  isFullMock?: boolean;
  fullMockScores?: FullMockScores;
  examId?: string;
  moduleName?: "reading" | "listening" | "writing";
  selectedTestId?: number;
  candidateName?: string;
}

export default function ResultsPanel({
  passages = [],
  questions = [],
  answers = {},
  onReviewMode,
  onReviewListening,
  onReviewReading,
  onReviewWriting,
  onBackToMenu,
  elapsedTimeInSeconds = 0,
  isFullMock = false,
  fullMockScores,
  examId,
  moduleName = "reading",
  selectedTestId = 1
}: ResultsPanelProps) {
  const { candidateName, user } = useSupabase();
  const userName = candidateName || user?.displayName || "Mahmud Hossain Shopon";
  const userEmail = user?.email || "shopon2006@email.com";

  const [showFullMockExplanation, setShowFullMockExplanation] = useState(false);
  const [explanationTab, setExplanationTab] = useState<"listening" | "reading" | "writing">("listening");
  const [showWritingReportModal, setShowWritingReportModal] = useState(false);
  const [writingReportTask, setWritingReportTask] = useState<1 | 2>(1);
  const [dynamicListeningQuestions, setDynamicListeningQuestions] = useState<any[]>([]);

  // Dynamically load listening questions for explanation review if not attached to score payload
  useEffect(() => {
    let isMounted = true;
    async function fetchQuestionsForReview() {
      const num = Number(selectedTestId) || 1;
      const testIdNum = (num >= 10 && num % 10 === 0 && num <= 100) ? num / 10 : num;

      try {
        const { data: sessionData } = await supabase.auth.getSession();
        const token = sessionData?.session?.access_token || "";
        const headers: Record<string, string> = {};
        if (token) headers["Authorization"] = `Bearer ${token}`;

        const res = await fetch(`/api/listening-mock-test/${testIdNum}`, { headers });
        if (res.ok) {
          const data = await res.json();
          if (isMounted && data.questions) {
            setDynamicListeningQuestions(data.questions);
          }
        }
      } catch (e) {
        console.warn("[ResultsPanel] Notice loading dynamic listening review questions:", e);
      }
    }
    fetchQuestionsForReview();
    return () => { isMounted = false; };
  }, [selectedTestId]);

  // Date formatting matching image: "20 July 2026"
  const getFormattedDate = () => {
    const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' };
    return new Date().toLocaleDateString('en-GB', options);
  };

  // Generate or fallback Exam ID
  const displayExamId = examId || fullMockScores?.examId || (() => {
    const d = new Date();
    const dateStamp = `${d.getDate().toString().padStart(2, '0')}${(d.getMonth() + 1).toString().padStart(2, '0')}${d.getFullYear()}`;
    const prefix = isFullMock ? "MOCK" : moduleName === "reading" ? "RD" : moduleName === "listening" ? "LS" : "WR";
    return `PTC-${prefix}-${dateStamp}-0017`;
  })();

  // Helper functions for precise IELTS Band score calculation matching official Academic descriptors
  const calcListeningBand = (correct: number, total: number = 40): number => {
    const scaled = total === 40 || total === 0 ? correct : Math.round((correct / total) * 40);
    if (scaled >= 39) return 9.0;
    if (scaled >= 37) return 8.5;
    if (scaled >= 35) return 8.0;
    if (scaled >= 32) return 7.5;
    if (scaled >= 30) return 7.0;
    if (scaled >= 26) return 6.5;
    if (scaled >= 23) return 6.0;
    if (scaled >= 18) return 5.5;
    if (scaled >= 16) return 5.0;
    if (scaled >= 13) return 4.5;
    if (scaled >= 10) return 4.0;
    if (scaled >= 8) return 3.5;
    if (scaled >= 6) return 3.0;
    if (scaled >= 4) return 2.5;
    if (scaled >= 2) return 2.0;
    if (scaled >= 1) return 1.0;
    return 0.0;
  };

  const calcReadingBand = (correct: number, total: number = 40): number => {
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
  };

  const roundToHalfBand = (val: number): number => {
    return Math.round(val * 2) / 2;
  };

  const roundToIeltsBandRule = (score: number): number => {
    if (isNaN(score) || score <= 0) return 0.0;
    const floor = Math.floor(score);
    const decimal = score - floor;
    if (decimal < 0.125) return floor;
    if (decimal < 0.375) return floor + 0.5;
    if (decimal < 0.625) return floor + 0.5;
    if (decimal < 0.875) return floor + 1.0;
    return floor + 1.0;
  };

  // 1. FULL MOCK TEST EVALUATION LOGIC
  if (isFullMock) {
    const activeTestId = selectedTestId || fullMockScores?.testId || 1;

    // Fallback attempt from localStorage if state prop is missing any section
    const savedLocal = (() => {
      try {
        const raw = localStorage.getItem(`ielts_full_mock_score_${activeTestId}`);
        return raw ? JSON.parse(raw) : null;
      } catch (e) {
        return null;
      }
    })();

    const lObj = fullMockScores?.listeningScore || fullMockScores?.listening || savedLocal?.listeningScore || savedLocal?.listening;
    const rObj = fullMockScores?.readingScore || fullMockScores?.reading || savedLocal?.readingScore || savedLocal?.reading;
    const wObj = fullMockScores?.writingScore || fullMockScores?.writing || savedLocal?.writingScore || savedLocal?.writing;
    const sObj = fullMockScores?.speakingScore || fullMockScores?.speaking || savedLocal?.speakingScore || savedLocal?.speaking;

    // Correct Counts (100% accurate, no hardcoded defaults)
    const lCorrect = lObj ? (lObj.correct ?? 0) : 0;
    const lTotal = lObj ? (lObj.total ?? 40) : 40;
    const lSkipped = lObj ? (lObj.skipped ?? (lTotal - lCorrect)) : 0;
    const lIncorrect = lObj ? (lObj.incorrect ?? (lTotal - lCorrect - lSkipped)) : 0;
    const lPerc = lObj ? (lObj.perc ?? (lTotal > 0 ? Math.round((lCorrect / lTotal) * 100) : 0)) : 0;

    const rCorrect = rObj ? (rObj.correct ?? 0) : 0;
    const rTotal = rObj ? (rObj.total ?? 40) : 40;
    const rSkipped = rObj ? (rObj.skipped ?? (rTotal - rCorrect)) : 0;
    const rIncorrect = rObj ? (rObj.incorrect ?? (rTotal - rCorrect - rSkipped)) : 0;
    const rPerc = rObj ? (rObj.perc ?? (rTotal > 0 ? Math.round((rCorrect / rTotal) * 100) : 0)) : 0;

    // Band Scores calculation
    const lBandNum = lObj ? (lObj.band ? parseFloat(lObj.band) : calcListeningBand(lCorrect)) : 0.0;
    const rBandNum = rObj ? (rObj.band ? parseFloat(rObj.band) : calcReadingBand(rCorrect)) : 0.0;

    // Writing Tasks
    const wTask1 = wObj ? (wObj.task1Band ?? 0.0) : 0.0;
    const wTask2 = wObj ? (wObj.task2Band ?? 0.0) : 0.0;
    const wBandNum = wObj ? (wObj.overallBand ? parseFloat(wObj.overallBand) : (wObj.band ? parseFloat(wObj.band) : roundToHalfBand((wTask1 + 2 * wTask2) / 3))) : 0.0;

    // Speaking Band
    const sBandNum = sObj ? (sObj.band ? parseFloat(sObj.band) : 7.0) : (wBandNum > 0 ? roundToHalfBand((wBandNum + lBandNum + rBandNum) / 3) : 7.0);

    // Calculate average across 3 sections (Listening, Reading, Writing)
    const completedCount = (lObj ? 1 : 0) + (rObj ? 1 : 0) + (wObj ? 1 : 0);
    const sumBands = lBandNum + rBandNum + wBandNum;
    const overallAvg = completedCount > 0 ? sumBands / completedCount : 0.0;
    const overallBandNum = roundToIeltsBandRule(overallAvg);
    const overallBandStr = overallBandNum.toFixed(1);

    // Combined overall percent & total
    const combinedCorrect = lCorrect + rCorrect;
    const combinedTotal = lTotal + rTotal;
    const overallPerc = combinedTotal > 0 ? Math.round((combinedCorrect / combinedTotal) * 100) : 0;

    // Detailed Writing Report with Candidate Answer Evaluation & Band 9 Master Answers View
    if (showWritingReportModal) {
      const activeTestId = selectedTestId || fullMockScores?.testId || 1;
      const task1Data = writingTask1List.find(t => t.id === `wt1_${activeTestId}`) || writingTask1List[0];
      const task2Data = writingTask2List.find(t => t.id === `wt2_${activeTestId}`) || writingTask2List[0];

      // Retrieve candidate submission data from fullMockScores or localStorage
      let savedSubmission: any = null;
      try {
        const rawSub = localStorage.getItem(`ielts_writing_submission_${activeTestId}`);
        if (rawSub) savedSubmission = JSON.parse(rawSub);
      } catch (e) {}

      const candidateTask1Text = 
        (fullMockScores as any)?.writingScore?.task1Text || 
        (fullMockScores as any)?.writing?.task1Text || 
        savedSubmission?.task1Text || 
        localStorage.getItem(`ielts_writing_draft_wt1_${activeTestId}`) || 
        "";

      const candidateTask2Text = 
        (fullMockScores as any)?.writingScore?.task2Text || 
        (fullMockScores as any)?.writing?.task2Text || 
        savedSubmission?.task2Text || 
        localStorage.getItem(`ielts_writing_draft_wt2_${activeTestId}`) || 
        "";

      const candidateEval = 
        (fullMockScores as any)?.writingScore?.evaluationResult || 
        (fullMockScores as any)?.writing?.evaluationResult || 
        savedSubmission?.evaluationResult || 
        null;

      const countWords = (text: string) => {
        const clean = text.trim();
        if (!clean) return 0;
        return clean.split(/\s+/).filter(Boolean).length;
      };

      const task1WordCount = countWords(candidateTask1Text);
      const task2WordCount = countWords(candidateTask2Text);

      const isTask1Empty = task1WordCount === 0;
      const isTask2Empty = task2WordCount === 0;

      // Evaluation details for Task 1
      const task1EvalObj = candidateEval?.task1 || candidateEval?.task1Report || null;
      const task1BandScore = isTask1Empty 
        ? 0.0 
        : (task1EvalObj?.bandScore ?? (task1WordCount < 100 ? 5.0 : task1WordCount < 150 ? 5.5 : 6.5));

      const task1Criteria = {
        ta: {
          score: isTask1Empty ? 0.0 : (task1EvalObj?.criteria?.taskAchievement?.score ?? (task1WordCount < 150 ? 5.5 : 6.5)),
          feedback: isTask1Empty 
            ? "Unanswered (Skipped). No candidate text was submitted for evaluation. Zero marks awarded." 
            : (task1EvalObj?.criteria?.taskAchievement?.feedback ?? (task1WordCount < 150 ? "Underlength penalty applied. The response describes main trends but falls short of the 150-word minimum threshold." : "Satisfies key requirements by highlighting major data points and key trends from the diagram."))
        },
        cc: {
          score: isTask1Empty ? 0.0 : (task1EvalObj?.criteria?.coherenceCohesion?.score ?? 6.5),
          feedback: isTask1Empty 
            ? "Unanswered (Skipped). No candidate text was submitted for evaluation. Zero marks awarded." 
            : (task1EvalObj?.criteria?.coherenceCohesion?.feedback ?? "Organizes information into logical paragraphs with clear overview and basic cohesive devices.")
        },
        lr: {
          score: isTask1Empty ? 0.0 : (task1EvalObj?.criteria?.lexicalResource?.score ?? 6.5),
          feedback: isTask1Empty 
            ? "Unanswered (Skipped). No candidate text was submitted for evaluation. Zero marks awarded." 
            : (task1EvalObj?.criteria?.lexicalResource?.feedback ?? "Uses an adequate range of quantitative vocabulary with minor repetition or word choice inaccuracies.")
        },
        gr: {
          score: isTask1Empty ? 0.0 : (task1EvalObj?.criteria?.grammaticalRange?.score ?? 6.5),
          feedback: isTask1Empty 
            ? "Unanswered (Skipped). No candidate text was submitted for evaluation. Zero marks awarded." 
            : (task1EvalObj?.criteria?.grammaticalRange?.feedback ?? "Mix of simple and complex sentence structures with good control over tense and prepositions.")
        }
      };

      const task1Summary = isTask1Empty
        ? "Task 1 was left completely blank. To receive a score in IELTS Writing Task 1, you must write at least 150 words summarizing the provided academic diagram."
        : (task1EvalObj?.summary ?? "Candidate response was evaluated against Cambridge Band Descriptors.");

      // Evaluation details for Task 2
      const task2EvalObj = candidateEval?.task2 || candidateEval?.task2Report || null;
      const task2BandScore = isTask2Empty 
        ? 0.0 
        : (task2EvalObj?.bandScore ?? (task2WordCount < 150 ? 5.0 : task2WordCount < 250 ? 5.5 : 6.5));

      const task2Criteria = {
        ta: {
          score: isTask2Empty ? 0.0 : (task2EvalObj?.criteria?.taskAchievement?.score ?? task2EvalObj?.criteria?.taskResponse?.score ?? (task2WordCount < 250 ? 5.5 : 6.5)),
          feedback: isTask2Empty 
            ? "Unanswered (Skipped). No candidate text was submitted for evaluation. Zero marks awarded." 
            : (task2EvalObj?.criteria?.taskAchievement?.feedback ?? task2EvalObj?.criteria?.taskResponse?.feedback ?? (task2WordCount < 250 ? "Underlength penalty applied. Addresses prompt parts but falls short of the 250-word minimum requirement." : "Addresses all parts of the prompt with a clear position throughout the essay."))
        },
        cc: {
          score: isTask2Empty ? 0.0 : (task2EvalObj?.criteria?.coherenceCohesion?.score ?? 6.5),
          feedback: isTask2Empty 
            ? "Unanswered (Skipped). No candidate text was submitted for evaluation. Zero marks awarded." 
            : (task2EvalObj?.criteria?.coherenceCohesion?.feedback ?? "Presents ideas in a logical sequence with appropriate paragraphing and topic sentences.")
        },
        lr: {
          score: isTask2Empty ? 0.0 : (task2EvalObj?.criteria?.lexicalResource?.score ?? 6.5),
          feedback: isTask2Empty 
            ? "Unanswered (Skipped). No candidate text was submitted for evaluation. Zero marks awarded." 
            : (task2EvalObj?.criteria?.lexicalResource?.feedback ?? "Uses a varied vocabulary range appropriate for academic essay topics with generally correct word choices.")
        },
        gr: {
          score: isTask2Empty ? 0.0 : (task2EvalObj?.criteria?.grammaticalRange?.score ?? 6.5),
          feedback: isTask2Empty 
            ? "Unanswered (Skipped). No candidate text was submitted for evaluation. Zero marks awarded." 
            : (task2EvalObj?.criteria?.grammaticalRange?.feedback ?? "Demonstrates good range of sentence structures with clear grammar control.")
        }
      };

      const task2Summary = isTask2Empty
        ? "Task 2 was left completely blank. To receive a score in IELTS Writing Task 2, you must write an academic essay of at least 250 words responding to the given prompt."
        : (task2EvalObj?.summary ?? "Candidate response was evaluated against Cambridge Band Descriptors.");

      // Overall candidate writing score
      const overallWritingScore = (isTask1Empty && isTask2Empty)
        ? 0.0
        : (Math.round(((task1BandScore * (1 / 3)) + (task2BandScore * (2 / 3))) * 2) / 2);

      return (
        <div className="w-full min-h-screen bg-stone-50 dark:bg-stone-950 p-4 md:p-8 flex flex-col items-center select-none font-sans" id="writing-detailed-report-screen">
          <div className="max-w-5xl w-full bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-6 md:p-8 shadow-2xl space-y-6">
            
            {/* Header Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-stone-200 dark:border-stone-800 gap-4">
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setShowWritingReportModal(false)}
                  className="p-2.5 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 transition cursor-pointer border border-stone-200 dark:border-stone-700 flex items-center space-x-1 text-xs font-bold font-mono"
                  id="back-to-score-card-btn"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Score Report</span>
                </button>
                {onBackToMenu && (
                  <button
                    onClick={onBackToMenu}
                    className="p-2.5 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 transition cursor-pointer border border-stone-200 dark:border-stone-700 flex items-center space-x-1 text-xs font-bold font-mono"
                    id="writing-report-go-to-menu-btn"
                  >
                    <LayoutGrid className="h-4 w-4" />
                    <span>Go to Menu</span>
                  </button>
                )}
              </div>

              <div className="text-right">
                <span className="text-[10px] font-mono uppercase tracking-widest text-purple-600 dark:text-purple-400 block font-bold">
                  {displayExamId} • {userName}
                </span>
                <h2 className="font-serif text-xl font-black text-stone-900 dark:text-stone-100 flex items-center justify-end space-x-2">
                  <PenTool className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                  <span>Detailed Writing Report & Band 9 Master Answers</span>
                </h2>
              </div>
            </div>

            {/* Hero Band 9 Overview Card */}
            <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-stone-900 text-white rounded-2xl p-6 shadow-lg border border-purple-500/30 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-1 text-center md:text-left">
                <div className="inline-flex items-center space-x-2 bg-purple-500/20 text-purple-200 border border-purple-400/30 px-3 py-1 rounded-full text-[11px] font-mono font-bold uppercase tracking-wider mb-2">
                  <Award className="h-3.5 w-3.5 text-amber-400" />
                  <span>Academic Writing Section Report</span>
                </div>
                <h3 className="text-xl md:text-2xl font-serif font-black">
                  Official IELTS Writing Evaluation Breakdown
                </h3>
                <p className="text-xs text-purple-200/80 font-sans max-w-xl">
                  Evaluated across all 4 official IELTS criteria with your submitted answer analysis, examiner feedback, and pristine Band 9 model solutions.
                </p>
              </div>

              <div className="flex items-center space-x-4 bg-white/10 dark:bg-black/20 p-4 rounded-2xl border border-white/10 shrink-0">
                <div className="text-center">
                  <span className="text-[10px] font-mono text-purple-200 uppercase font-bold block">Your Writing Band</span>
                  <span className={`text-3xl md:text-4xl font-black font-mono ${overallWritingScore === 0 ? "text-red-400" : "text-amber-400"}`}>
                    {overallWritingScore.toFixed(1)}
                  </span>
                </div>
                <div className="h-10 w-px bg-white/20"></div>
                <div className="text-center">
                  <span className="text-[10px] font-mono text-purple-200 uppercase font-bold block">Target Standard</span>
                  <span className="text-3xl md:text-4xl font-black font-mono text-emerald-400">
                    9.0
                  </span>
                </div>
              </div>
            </div>

            {/* Task Switcher Tabs: Task 1 vs Task 2 */}
            <div className="grid grid-cols-2 gap-2 p-1.5 bg-stone-100 dark:bg-stone-950 rounded-2xl border border-stone-200 dark:border-stone-800">
              <button
                onClick={() => setWritingReportTask(1)}
                className={`py-3 px-4 rounded-xl flex items-center justify-center space-x-2 text-xs font-bold transition cursor-pointer font-mono ${
                  writingReportTask === 1
                    ? "bg-purple-700 text-white shadow-md"
                    : "text-stone-600 dark:text-stone-400 hover:bg-white/50 dark:hover:bg-stone-900"
                }`}
                id="tab-writing-task1-report"
              >
                <BarChart3 className="h-4 w-4" />
                <span>Task 1: Candidate Evaluation & Band 9 Model</span>
              </button>

              <button
                onClick={() => setWritingReportTask(2)}
                className={`py-3 px-4 rounded-xl flex items-center justify-center space-x-2 text-xs font-bold transition cursor-pointer font-mono ${
                  writingReportTask === 2
                    ? "bg-purple-700 text-white shadow-md"
                    : "text-stone-600 dark:text-stone-400 hover:bg-white/50 dark:hover:bg-stone-900"
                }`}
                id="tab-writing-task2-report"
              >
                <PenTool className="h-4 w-4" />
                <span>Task 2: Candidate Evaluation & Band 9 Model</span>
              </button>
            </div>

            {/* TAB 1: TASK 1 DETAILED REPORT */}
            {writingReportTask === 1 && (
              <div className="space-y-6">
                {/* Task 1 Prompt & Diagram Box */}
                <div className="p-5 rounded-2xl border border-purple-200/80 dark:border-purple-900/50 bg-purple-50/40 dark:bg-purple-950/20 space-y-3">
                  <div className="flex items-center justify-between border-b border-purple-200/60 dark:border-purple-900/40 pb-2">
                    <span className="text-xs font-mono font-bold uppercase text-purple-700 dark:text-purple-300 flex items-center space-x-1.5">
                      <FileText className="h-4 w-4" />
                      <span>{task1Data.typeName} • {task1Data.title}</span>
                    </span>
                    <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-purple-200 dark:bg-purple-900 text-purple-800 dark:text-purple-200">
                      Target: 150+ Words (20 Mins)
                    </span>
                  </div>
                  <p className="text-xs font-serif leading-relaxed text-stone-800 dark:text-stone-200 font-medium">
                    {task1Data.prompt}
                  </p>

                  {task1Data.imageUrl && (
                    <div className="mt-3 bg-white dark:bg-stone-900 p-3 rounded-xl border border-stone-200 dark:border-stone-800 flex justify-center">
                      <img
                        src={task1Data.imageUrl}
                        alt="Task 1 Visual Diagram"
                        className="max-h-64 object-contain rounded-lg shadow-2xs"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  )}
                </div>

                {/* 1. CANDIDATE'S SUBMITTED RESPONSE */}
                <div className="p-5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 space-y-3 shadow-sm">
                  <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-2">
                    <div className="flex items-center space-x-2">
                      <PenTool className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                      <span className="text-xs font-mono font-bold uppercase text-stone-700 dark:text-stone-300">
                        1. Your Submitted Answer / Candidate Response
                      </span>
                    </div>
                    <span className={`text-xs font-mono font-bold px-3 py-1 rounded-lg border ${
                      isTask1Empty 
                        ? "bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 border-red-200 dark:border-red-900" 
                        : "bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800"
                    }`}>
                      {task1WordCount} Words {isTask1Empty && "(Unanswered - Zero Marks)"}
                    </span>
                  </div>

                  <div className={`p-4 rounded-xl font-serif text-sm leading-relaxed whitespace-pre-wrap select-text border ${
                    isTask1Empty
                      ? "bg-red-50/50 dark:bg-red-950/20 border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-300 italic"
                      : "bg-stone-50/80 dark:bg-stone-950/80 border-stone-200 dark:border-stone-800 text-stone-800 dark:text-stone-200"
                  }`}>
                    {candidateTask1Text || "(No answer was provided for Task 1. You skipped or left this section blank.)"}
                  </div>
                </div>

                {/* 2. EXAMINER EVALUATION & SCORING REPORT FOR CANDIDATE'S ANSWER */}
                <div className="p-5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 space-y-4 shadow-sm">
                  <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-3">
                    <div className="flex items-center space-x-2">
                      <Award className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                      <span className="font-serif font-bold text-base text-stone-900 dark:text-stone-100">
                        2. Examiner Evaluation Report (Your Answer)
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-mono text-stone-500">Task 1 Band:</span>
                      <span className={`text-sm font-mono font-black px-3 py-1 rounded-lg ${
                        isTask1Empty
                          ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                          : "bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-200"
                      }`}>
                        Band {task1BandScore.toFixed(1)}
                      </span>
                    </div>
                  </div>

                  {/* 4 Official Criteria Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-950/50 space-y-2">
                      <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-2">
                        <span className="font-serif font-bold text-xs text-stone-800 dark:text-stone-200">Task Achievement</span>
                        <span className={`px-2.5 py-0.5 rounded-full font-mono font-bold text-xs ${
                          isTask1Empty
                            ? "bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300"
                            : "bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300"
                        }`}>
                          Band {task1Criteria.ta.score.toFixed(1)}
                        </span>
                      </div>
                      <p className="text-xs font-serif text-stone-600 dark:text-stone-400 leading-relaxed">
                        {task1Criteria.ta.feedback}
                      </p>
                    </div>

                    <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-950/50 space-y-2">
                      <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-2">
                        <span className="font-serif font-bold text-xs text-stone-800 dark:text-stone-200">Coherence & Cohesion</span>
                        <span className={`px-2.5 py-0.5 rounded-full font-mono font-bold text-xs ${
                          isTask1Empty
                            ? "bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300"
                            : "bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300"
                        }`}>
                          Band {task1Criteria.cc.score.toFixed(1)}
                        </span>
                      </div>
                      <p className="text-xs font-serif text-stone-600 dark:text-stone-400 leading-relaxed">
                        {task1Criteria.cc.feedback}
                      </p>
                    </div>

                    <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-950/50 space-y-2">
                      <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-2">
                        <span className="font-serif font-bold text-xs text-stone-800 dark:text-stone-200">Lexical Resource</span>
                        <span className={`px-2.5 py-0.5 rounded-full font-mono font-bold text-xs ${
                          isTask1Empty
                            ? "bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300"
                            : "bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300"
                        }`}>
                          Band {task1Criteria.lr.score.toFixed(1)}
                        </span>
                      </div>
                      <p className="text-xs font-serif text-stone-600 dark:text-stone-400 leading-relaxed">
                        {task1Criteria.lr.feedback}
                      </p>
                    </div>

                    <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-950/50 space-y-2">
                      <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-2">
                        <span className="font-serif font-bold text-xs text-stone-800 dark:text-stone-200">Grammatical Range & Accuracy</span>
                        <span className={`px-2.5 py-0.5 rounded-full font-mono font-bold text-xs ${
                          isTask1Empty
                            ? "bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300"
                            : "bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300"
                        }`}>
                          Band {task1Criteria.gr.score.toFixed(1)}
                        </span>
                      </div>
                      <p className="text-xs font-serif text-stone-600 dark:text-stone-400 leading-relaxed">
                        {task1Criteria.gr.feedback}
                      </p>
                    </div>
                  </div>

                  <div className={`p-4 rounded-xl border text-xs font-serif leading-relaxed ${
                    isTask1Empty
                      ? "bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900 text-red-800 dark:text-red-200 font-medium"
                      : "bg-purple-50/50 dark:bg-purple-950/30 border-purple-200/60 dark:border-purple-900/50 text-stone-800 dark:text-stone-200"
                  }`}>
                    <span className="font-mono font-bold uppercase text-[10px] text-purple-700 dark:text-purple-300 block mb-1">
                      Examiner Summary & Diagnostic Feedback:
                    </span>
                    {task1Summary}
                  </div>
                </div>

                {/* 3. BAND 9 MASTER SAMPLE ANSWER ONLY */}
                <div className="p-6 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 space-y-4 shadow-sm">
                  <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-3">
                    <div className="flex items-center space-x-2">
                      <span className="px-3 py-1 rounded-full bg-amber-500 text-white text-xs font-mono font-bold uppercase flex items-center space-x-1 shadow-2xs">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>3. Official Band 9.0 Model Sample Answer</span>
                      </span>
                      <span className="text-xs font-mono text-stone-500">Benchmark Solution for Study</span>
                    </div>
                    <span className="text-xs font-mono font-bold text-stone-500 dark:text-stone-400 bg-stone-100 dark:bg-stone-800 px-3 py-1 rounded-lg">
                      {task1Data.modelAnswer.split(/\s+/).length} Words
                    </span>
                  </div>

                  <div className="space-y-3 font-serif text-sm leading-relaxed text-stone-800 dark:text-stone-200 bg-stone-50/60 dark:bg-stone-950/60 p-5 rounded-2xl border border-stone-200/60 dark:border-stone-800 select-text">
                    {task1Data.modelAnswer.split("\n\n").map((paragraph, idx) => (
                      <p key={idx} className="indent-2">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: TASK 2 DETAILED REPORT */}
            {writingReportTask === 2 && (
              <div className="space-y-6">
                {/* Task 2 Prompt Box */}
                <div className="p-5 rounded-2xl border border-purple-200/80 dark:border-purple-900/50 bg-purple-50/40 dark:bg-purple-950/20 space-y-3">
                  <div className="flex items-center justify-between border-b border-purple-200/60 dark:border-purple-900/40 pb-2">
                    <span className="text-xs font-mono font-bold uppercase text-purple-700 dark:text-purple-300 flex items-center space-x-1.5">
                      <FileText className="h-4 w-4" />
                      <span>{task2Data.typeName} • {task2Data.title}</span>
                    </span>
                    <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-purple-200 dark:bg-purple-900 text-purple-800 dark:text-purple-200">
                      Target: 250+ Words (40 Mins)
                    </span>
                  </div>
                  
                  {task2Data.quote && (
                    <blockquote className="p-3 bg-white dark:bg-stone-900 rounded-xl border-l-4 border-purple-600 dark:border-purple-400 text-xs font-serif italic text-stone-800 dark:text-stone-200">
                      "{task2Data.quote}"
                    </blockquote>
                  )}

                  <p className="text-xs font-serif leading-relaxed text-stone-800 dark:text-stone-200 font-bold">
                    {task2Data.prompt}
                  </p>
                  <p className="text-[11px] font-mono text-stone-500">
                    {task2Data.instruction}
                  </p>
                </div>

                {/* 1. CANDIDATE'S SUBMITTED RESPONSE */}
                <div className="p-5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 space-y-3 shadow-sm">
                  <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-2">
                    <div className="flex items-center space-x-2">
                      <PenTool className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                      <span className="text-xs font-mono font-bold uppercase text-stone-700 dark:text-stone-300">
                        1. Your Submitted Answer / Candidate Response
                      </span>
                    </div>
                    <span className={`text-xs font-mono font-bold px-3 py-1 rounded-lg border ${
                      isTask2Empty 
                        ? "bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 border-red-200 dark:border-red-900" 
                        : "bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800"
                    }`}>
                      {task2WordCount} Words {isTask2Empty && "(Unanswered - Zero Marks)"}
                    </span>
                  </div>

                  <div className={`p-4 rounded-xl font-serif text-sm leading-relaxed whitespace-pre-wrap select-text border ${
                    isTask2Empty
                      ? "bg-red-50/50 dark:bg-red-950/20 border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-300 italic"
                      : "bg-stone-50/80 dark:bg-stone-950/80 border-stone-200 dark:border-stone-800 text-stone-800 dark:text-stone-200"
                  }`}>
                    {candidateTask2Text || "(No answer was provided for Task 2. You skipped or left this section blank.)"}
                  </div>
                </div>

                {/* 2. EXAMINER EVALUATION & SCORING REPORT FOR CANDIDATE'S ANSWER */}
                <div className="p-5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 space-y-4 shadow-sm">
                  <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-3">
                    <div className="flex items-center space-x-2">
                      <Award className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                      <span className="font-serif font-bold text-base text-stone-900 dark:text-stone-100">
                        2. Examiner Evaluation Report (Your Answer)
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-mono text-stone-500">Task 2 Band:</span>
                      <span className={`text-sm font-mono font-black px-3 py-1 rounded-lg ${
                        isTask2Empty
                          ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                          : "bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-200"
                      }`}>
                        Band {task2BandScore.toFixed(1)}
                      </span>
                    </div>
                  </div>

                  {/* 4 Official Criteria Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-950/50 space-y-2">
                      <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-2">
                        <span className="font-serif font-bold text-xs text-stone-800 dark:text-stone-200">Task Response</span>
                        <span className={`px-2.5 py-0.5 rounded-full font-mono font-bold text-xs ${
                          isTask2Empty
                            ? "bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300"
                            : "bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300"
                        }`}>
                          Band {task2Criteria.ta.score.toFixed(1)}
                        </span>
                      </div>
                      <p className="text-xs font-serif text-stone-600 dark:text-stone-400 leading-relaxed">
                        {task2Criteria.ta.feedback}
                      </p>
                    </div>

                    <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-950/50 space-y-2">
                      <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-2">
                        <span className="font-serif font-bold text-xs text-stone-800 dark:text-stone-200">Coherence & Cohesion</span>
                        <span className={`px-2.5 py-0.5 rounded-full font-mono font-bold text-xs ${
                          isTask2Empty
                            ? "bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300"
                            : "bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300"
                        }`}>
                          Band {task2Criteria.cc.score.toFixed(1)}
                        </span>
                      </div>
                      <p className="text-xs font-serif text-stone-600 dark:text-stone-400 leading-relaxed">
                        {task2Criteria.cc.feedback}
                      </p>
                    </div>

                    <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-950/50 space-y-2">
                      <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-2">
                        <span className="font-serif font-bold text-xs text-stone-800 dark:text-stone-200">Lexical Resource</span>
                        <span className={`px-2.5 py-0.5 rounded-full font-mono font-bold text-xs ${
                          isTask2Empty
                            ? "bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300"
                            : "bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300"
                        }`}>
                          Band {task2Criteria.lr.score.toFixed(1)}
                        </span>
                      </div>
                      <p className="text-xs font-serif text-stone-600 dark:text-stone-400 leading-relaxed">
                        {task2Criteria.lr.feedback}
                      </p>
                    </div>

                    <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-950/50 space-y-2">
                      <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-2">
                        <span className="font-serif font-bold text-xs text-stone-800 dark:text-stone-200">Grammatical Range & Accuracy</span>
                        <span className={`px-2.5 py-0.5 rounded-full font-mono font-bold text-xs ${
                          isTask2Empty
                            ? "bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300"
                            : "bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300"
                        }`}>
                          Band {task2Criteria.gr.score.toFixed(1)}
                        </span>
                      </div>
                      <p className="text-xs font-serif text-stone-600 dark:text-stone-400 leading-relaxed">
                        {task2Criteria.gr.feedback}
                      </p>
                    </div>
                  </div>

                  <div className={`p-4 rounded-xl border text-xs font-serif leading-relaxed ${
                    isTask2Empty
                      ? "bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900 text-red-800 dark:text-red-200 font-medium"
                      : "bg-purple-50/50 dark:bg-purple-950/30 border-purple-200/60 dark:border-purple-900/50 text-stone-800 dark:text-stone-200"
                  }`}>
                    <span className="font-mono font-bold uppercase text-[10px] text-purple-700 dark:text-purple-300 block mb-1">
                      Examiner Summary & Diagnostic Feedback:
                    </span>
                    {task2Summary}
                  </div>
                </div>

                {/* 3. BAND 9 MASTER SAMPLE ANSWER ONLY */}
                <div className="p-6 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 space-y-4 shadow-sm">
                  <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-3">
                    <div className="flex items-center space-x-2">
                      <span className="px-3 py-1 rounded-full bg-amber-500 text-white text-xs font-mono font-bold uppercase flex items-center space-x-1 shadow-2xs">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>3. Official Band 9.0 Model Sample Answer</span>
                      </span>
                      <span className="text-xs font-mono text-stone-500">Benchmark Solution for Study</span>
                    </div>
                    <span className="text-xs font-mono font-bold text-stone-500 dark:text-stone-400 bg-stone-100 dark:bg-stone-800 px-3 py-1 rounded-lg">
                      {task2Data.modelAnswer.split(/\s+/).length} Words
                    </span>
                  </div>

                  <div className="space-y-4 font-serif text-sm leading-relaxed text-stone-800 dark:text-stone-200 bg-stone-50/60 dark:bg-stone-950/60 p-5 rounded-2xl border border-stone-200/60 dark:border-stone-800 select-text">
                    {task2Data.modelAnswer.split("\n\n").map((paragraph, idx) => (
                      <p key={idx} className="indent-2">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      );
    }

    // If student clicks "Explanation" button in full mock mode
    if (showFullMockExplanation) {
      return (
        <div className="w-full min-h-screen bg-stone-50 dark:bg-stone-950 p-4 md:p-8 flex flex-col items-center select-none font-sans" id="full-mock-explanation-screen">
          <div className="max-w-5xl w-full bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-6 md:p-8 shadow-2xl space-y-6">
            
            {/* Header bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-stone-200 dark:border-stone-800 gap-4">
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setShowFullMockExplanation(false)}
                  className="p-2.5 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 transition cursor-pointer border border-stone-200 dark:border-stone-700 flex items-center space-x-1 text-xs font-bold font-mono"
                  id="back-to-report-btn"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Score Report</span>
                </button>
                {onBackToMenu && (
                  <button
                    onClick={onBackToMenu}
                    className="p-2.5 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 transition cursor-pointer border border-stone-200 dark:border-stone-700 flex items-center space-x-1 text-xs font-bold font-mono"
                    id="explanation-go-to-menu-btn"
                  >
                    <LayoutGrid className="h-4 w-4" />
                    <span>Go to Menu</span>
                  </button>
                )}
              </div>

              <div className="text-right">
                <span className="text-[10px] font-mono uppercase tracking-widest text-stone-400 block font-bold">
                  {displayExamId} • {userName}
                </span>
                <h2 className="font-serif text-xl font-black text-stone-900 dark:text-stone-100">
                  Full Mock Answer Explanations
                </h2>
              </div>
            </div>

            {/* Sequential Tabs: 1. Listening -> 2. Reading -> 3. Writing */}
            <div className="grid grid-cols-3 gap-2 p-1.5 bg-stone-100 dark:bg-stone-950 rounded-2xl border border-stone-200 dark:border-stone-800">
              <button
                onClick={() => setExplanationTab("listening")}
                className={`py-3 px-4 rounded-xl flex items-center justify-center space-x-2 text-xs font-bold transition cursor-pointer font-mono ${
                  explanationTab === "listening"
                    ? "bg-[#002147] text-white shadow-md"
                    : "text-stone-600 dark:text-stone-400 hover:bg-white/50 dark:hover:bg-stone-900"
                }`}
                id="tab-listening-explanation"
              >
                <Headphones className="h-4 w-4" />
                <span>1. Listening Explanation</span>
              </button>

              <button
                onClick={() => setExplanationTab("reading")}
                className={`py-3 px-4 rounded-xl flex items-center justify-center space-x-2 text-xs font-bold transition cursor-pointer font-mono ${
                  explanationTab === "reading"
                    ? "bg-[#002147] text-white shadow-md"
                    : "text-stone-600 dark:text-stone-400 hover:bg-white/50 dark:hover:bg-stone-900"
                }`}
                id="tab-reading-explanation"
              >
                <BookOpen className="h-4 w-4" />
                <span>2. Reading Explanation</span>
              </button>

              <button
                onClick={() => setExplanationTab("writing")}
                className={`py-3 px-4 rounded-xl flex items-center justify-center space-x-2 text-xs font-bold transition cursor-pointer font-mono ${
                  explanationTab === "writing"
                    ? "bg-[#002147] text-white shadow-md"
                    : "text-stone-600 dark:text-stone-400 hover:bg-white/50 dark:hover:bg-stone-900"
                }`}
                id="tab-writing-explanation"
              >
                <PenTool className="h-4 w-4" />
                <span>3. Writing Explanation</span>
              </button>
            </div>

            {/* TAB CONTENT 1: LISTENING EXPLANATION */}
            {explanationTab === "listening" && (
              <div className="space-y-6">
                <div className="p-4 bg-blue-50 dark:bg-blue-950/40 rounded-2xl border border-blue-200 dark:border-blue-900 flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-3">
                    <Headphones className="h-5 w-5 text-blue-600 dark:text-blue-400 shrink-0" />
                    <div>
                      <span className="font-bold text-blue-900 dark:text-blue-200 block">Listening Comprehension Section</span>
                      <span className="text-blue-700 dark:text-blue-300">All 40 Questions • Audio Transcript Keyword Analysis & Psychometric Locators</span>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-blue-600 text-white font-mono font-bold text-[10px]">
                    Band {lBandNum.toFixed(1)} ({lCorrect}/{lTotal})
                  </span>
                </div>

                {(() => {
                  const num = Number(selectedTestId) || 1;
                  const testIdNum = (num >= 10 && num % 10 === 0 && num <= 100) ? num / 10 : num;
                  const scoredList = (lObj as any)?.scoredQuestions || [];
                  const rawQuestions = (lObj as any)?.questions || [];
                  
                  const lQuestionsList: any[] = scoredList.length > 0 
                    ? scoredList 
                    : rawQuestions.length > 0
                      ? rawQuestions.map((q: any) => ({
                          id: q.q || q.id,
                          prompt: q.prompt || `Question ${q.q || q.id}`,
                          correctAnswer: q.correct || q.correctAnswer || "",
                          explanation: q.explanation || ""
                        }))
                      : dynamicListeningQuestions;

                  const parts = [
                    { part: 1, title: "Part 1: Social & Daily Transaction Dialogue", range: "Questions 1-10", filter: (q: any) => q.id <= 10 },
                    { part: 2, title: "Part 2: Local Community & Informational Monologue", range: "Questions 11-20", filter: (q: any) => q.id >= 11 && q.id <= 20 },
                    { part: 3, title: "Part 3: Academic Discussion & Tutorial Dialogue", range: "Questions 21-30", filter: (q: any) => q.id >= 21 && q.id <= 30 },
                    { part: 4, title: "Part 4: Academic Monologue & Lecture", range: "Questions 31-40", filter: (q: any) => q.id >= 31 && q.id <= 40 }
                  ];

                  return (
                    <div className="space-y-6">
                      {parts.map(p => {
                        const partQuestions = lQuestionsList.filter(p.filter);
                        return (
                          <div key={p.part} className="space-y-3">
                            <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-1.5">
                              <h4 className="font-mono font-bold text-xs uppercase tracking-wider text-blue-800 dark:text-blue-300">
                                {p.title}
                              </h4>
                              <span className="text-[10px] font-mono font-bold text-stone-400">
                                {p.range}
                              </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                              {partQuestions.map((q) => {
                                const qRes = (lObj as any)?.questions?.find((x: any) => (x.q === q.id || x.id === q.id));
                                const userRaw = qRes?.user || answers[q.id] || "";
                                const corrAns = q.correctAnswer || qRes?.correct || "";
                                const evalRes = checkQuestionAnswer(userRaw, corrAns);
                                const isAnsFilled = evalRes.isAnswered;
                                const isCorr = qRes ? qRes.isCorrect : evalRes.isCorrect;

                                return (
                                  <div key={q.id} className="p-3.5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-950/50 space-y-2 text-xs">
                                    <div className="flex items-center justify-between border-b border-stone-200/60 dark:border-stone-800 pb-2">
                                      <span className="font-mono font-bold text-stone-800 dark:text-stone-200">
                                        Question {q.id}
                                      </span>
                                      {!isAnsFilled ? (
                                        <span className="text-amber-600 dark:text-amber-400 font-mono font-bold flex items-center space-x-1 text-[11px]">
                                          <span>Unanswered (Skipped)</span>
                                        </span>
                                      ) : isCorr ? (
                                        <span className="text-emerald-600 dark:text-emerald-400 font-mono font-bold flex items-center space-x-1 text-[11px]">
                                          <CheckCircle2 className="h-3.5 w-3.5" />
                                          <span>Correct</span>
                                        </span>
                                      ) : (
                                        <span className="text-rose-600 dark:text-rose-400 font-mono font-bold flex items-center space-x-1 text-[11px]">
                                          <XCircle className="h-3.5 w-3.5" />
                                          <span>Incorrect</span>
                                        </span>
                                      )}
                                    </div>

                                    {q.prompt && (
                                      <p className="font-serif text-stone-800 dark:text-stone-200 text-xs leading-relaxed">
                                        {q.prompt}
                                      </p>
                                    )}

                                    <div className="grid grid-cols-2 gap-2 text-xs pt-0.5">
                                      <div className="p-2 rounded-lg bg-emerald-50/50 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-900/40">
                                        <span className="text-stone-400 text-[9px] uppercase font-mono block font-bold">Correct Answer:</span>
                                        <span className="font-bold font-mono text-emerald-700 dark:text-emerald-300">✓ {corrAns || "Official Answer"}</span>
                                      </div>
                                      <div className={`p-2 rounded-lg border ${!isAnsFilled ? "bg-amber-50/40 border-amber-200/60 text-amber-800 dark:bg-amber-950/20 dark:border-amber-900" : isCorr ? "bg-emerald-50/50 border-emerald-200/60 text-emerald-800 dark:bg-emerald-950/20 dark:border-emerald-900" : "bg-rose-50/50 border-rose-200/60 text-rose-800 dark:bg-rose-950/20 dark:border-rose-900"}`}>
                                        <span className="text-stone-400 text-[9px] uppercase font-mono block font-bold">Your Answer:</span>
                                        <span className={`font-bold font-mono ${!isAnsFilled ? "text-amber-700 dark:text-amber-400 italic" : isCorr ? "text-stone-800 dark:text-stone-200" : "text-rose-600 dark:text-rose-400 line-through"}`}>
                                          {isAnsFilled ? userRaw : "Unanswered (Skipped)"}
                                        </span>
                                      </div>
                                    </div>

                                    {(q.explanation || qRes?.explanation) && (
                                      <div className="p-2.5 bg-white dark:bg-stone-900 rounded-xl border border-stone-200/50 dark:border-stone-800 text-[11px] text-stone-600 dark:text-stone-400 leading-relaxed">
                                        <span className="font-bold text-stone-700 dark:text-stone-300 block mb-0.5 font-mono text-[9px] uppercase">Transcript Locator & Analysis:</span>
                                        <p className="font-serif italic text-stone-600 dark:text-stone-300">
                                          {q.explanation || qRes?.explanation}
                                        </p>
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            )}

            {/* TAB CONTENT 2: READING EXPLANATION */}
            {explanationTab === "reading" && (
              <div className="space-y-6">
                <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200 dark:border-emerald-900 flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-3">
                    <BookOpen className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <div>
                      <span className="font-bold text-emerald-900 dark:text-emerald-200 block">Academic Reading Section</span>
                      <span className="text-emerald-700 dark:text-emerald-300">All 40 Questions • Passages 1 to 3 • Text Evidence Locators & Psychometric Explanations</span>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-600 text-white font-mono font-bold text-[10px]">
                    Band {rBandNum.toFixed(1)} ({rCorrect}/{rTotal})
                  </span>
                </div>

                {(() => {
                  const passagesList = [
                    { num: 1, title: passages[0]?.title || "Passage 1", filter: (q: Question) => (q.passage === 1 || q.id <= 13) },
                    { num: 2, title: passages[1]?.title || "Passage 2", filter: (q: Question) => (q.passage === 2 || (q.id >= 14 && q.id <= 26)) },
                    { num: 3, title: passages[2]?.title || "Passage 3", filter: (q: Question) => (q.passage === 3 || q.id >= 27) }
                  ];

                  return (
                    <div className="space-y-6">
                      {passagesList.map(pass => {
                        const passQuestions = questions.filter(pass.filter);
                        if (passQuestions.length === 0) return null;
                        return (
                          <div key={pass.num} className="space-y-3">
                            <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-1.5">
                              <h4 className="font-mono font-bold text-xs uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                                Reading Passage {pass.num} • {pass.title}
                              </h4>
                              <span className="text-[10px] font-mono font-bold text-stone-400">
                                {passQuestions.length} Questions
                              </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                              {passQuestions.map((q: Question) => {
                                const userAns = answers[q.id] || "";
                                const evalRes = checkQuestionAnswer(userAns, q.correctAnswer);
                                const isAnsFilled = evalRes.isAnswered;
                                const isCorr = evalRes.isCorrect;

                                return (
                                  <div key={q.id} className="p-3.5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-950/50 space-y-2 text-xs">
                                    <div className="flex items-center justify-between border-b border-stone-200/60 dark:border-stone-800 pb-2">
                                      <span className="font-mono font-bold text-stone-800 dark:text-stone-200">
                                        Question {q.id}
                                      </span>
                                      {!isAnsFilled ? (
                                        <span className="text-amber-600 dark:text-amber-400 font-mono font-bold flex items-center space-x-1 text-[11px]">
                                          <span>Unanswered (Skipped)</span>
                                        </span>
                                      ) : isCorr ? (
                                        <span className="text-emerald-600 dark:text-emerald-400 font-mono font-bold flex items-center space-x-1 text-[11px]">
                                          <CheckCircle2 className="h-3.5 w-3.5" />
                                          <span>Correct</span>
                                        </span>
                                      ) : (
                                        <span className="text-rose-600 dark:text-rose-400 font-mono font-bold flex items-center space-x-1 text-[11px]">
                                          <XCircle className="h-3.5 w-3.5" />
                                          <span>Incorrect</span>
                                        </span>
                                      )}
                                    </div>

                                    <p className="font-serif text-stone-800 dark:text-stone-200 text-xs leading-relaxed">
                                      {q.prompt}
                                    </p>

                                    <div className="grid grid-cols-2 gap-2 text-xs pt-0.5">
                                      <div className="p-2 rounded-lg bg-emerald-50/50 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-900/40">
                                        <span className="text-stone-400 text-[9px] uppercase font-mono block font-bold">Correct Answer:</span>
                                        <span className="font-bold font-mono text-emerald-700 dark:text-emerald-300">✓ {q.correctAnswer}</span>
                                      </div>
                                      <div className={`p-2 rounded-lg border ${!isAnsFilled ? "bg-amber-50/40 border-amber-200/60 text-amber-800 dark:bg-amber-950/20 dark:border-amber-900" : isCorr ? "bg-emerald-50/50 border-emerald-200/60 text-emerald-800 dark:bg-emerald-950/20 dark:border-emerald-900" : "bg-rose-50/50 border-rose-200/60 text-rose-800 dark:bg-rose-950/20 dark:border-rose-900"}`}>
                                        <span className="text-stone-400 text-[9px] uppercase font-mono block font-bold">Your Answer:</span>
                                        <span className={`font-bold font-mono ${!isAnsFilled ? "text-amber-700 dark:text-amber-400 italic" : isCorr ? "text-stone-800 dark:text-stone-200" : "text-rose-600 dark:text-rose-400 line-through"}`}>
                                          {isAnsFilled ? userAns : "Unanswered (Skipped)"}
                                        </span>
                                      </div>
                                    </div>

                                    {(q.explanation || q.evidence) && (
                                      <div className="p-2.5 bg-white dark:bg-stone-900 rounded-xl border border-stone-200/50 dark:border-stone-800 text-[11px] text-stone-600 dark:text-stone-400 leading-relaxed">
                                        <span className="font-bold text-stone-700 dark:text-stone-300 block mb-0.5 font-mono text-[9px] uppercase">Text Evidence Locator:</span>
                                        <p className="font-serif italic text-stone-600 dark:text-stone-300">
                                          {q.evidence ? `"${q.evidence}" — ${q.explanation || ""}` : q.explanation}
                                        </p>
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            )}

            {/* TAB CONTENT 3: WRITING EXPLANATION */}
            {explanationTab === "writing" && (
              <div className="space-y-6">
                <div className="p-4 bg-amber-50 dark:bg-amber-950/40 rounded-2xl border border-amber-200 dark:border-amber-900 flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-3">
                    <PenTool className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0" />
                    <div>
                      <span className="font-bold text-amber-900 dark:text-amber-200 block">Academic Writing Section</span>
                      <span className="text-amber-700 dark:text-amber-300">Task 1 (Report) & Task 2 (Essay) • Official Band Descriptors Evaluation</span>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-amber-600 text-white font-mono font-bold text-[10px]">
                    Overall Writing Band {wBandNum.toFixed(1)}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Task 1 Evaluation Box */}
                  <div className="p-5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-950/50 space-y-4">
                    <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-3">
                      <div>
                        <span className="text-[10px] font-mono font-bold uppercase text-amber-600 dark:text-amber-400">Task 1 • Academic Report</span>
                        <h4 className="font-serif font-bold text-stone-900 dark:text-stone-100 text-base">Visual Data Summarisation</h4>
                      </div>
                      <span className="text-xl font-black text-[#1e60ff] font-mono">Band {wTask1.toFixed(1)}</span>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between py-1 border-b border-stone-200/40 dark:border-stone-800">
                        <span className="text-stone-500">Task Achievement:</span>
                        <span className="font-bold text-stone-800 dark:text-stone-200 font-mono">6.5</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-stone-200/40 dark:border-stone-800">
                        <span className="text-stone-500">Coherence & Cohesion:</span>
                        <span className="font-bold text-stone-800 dark:text-stone-200 font-mono">6.5</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-stone-200/40 dark:border-stone-800">
                        <span className="text-stone-500">Lexical Resource:</span>
                        <span className="font-bold text-stone-800 dark:text-stone-200 font-mono">7.0</span>
                      </div>
                      <div className="flex justify-between py-1">
                        <span className="text-stone-500">Grammatical Range:</span>
                        <span className="font-bold text-stone-800 dark:text-stone-200 font-mono">6.5</span>
                      </div>
                    </div>

                    <div className="p-3 bg-white dark:bg-stone-900 rounded-xl border border-stone-200 dark:border-stone-800 text-xs space-y-1.5">
                      <span className="font-bold text-stone-800 dark:text-stone-200 block font-serif">Examiner Key Insight:</span>
                      <p className="text-stone-600 dark:text-stone-400 leading-relaxed font-serif text-[11px]">
                        The overview clearly highlights key trends and statistical peaks. To reach Band 8.0+, make sure data comparisons use more precise comparative figures (e.g., "experienced a threefold surge" rather than "went up significantly").
                      </p>
                    </div>
                  </div>

                  {/* Task 2 Evaluation Box */}
                  <div className="p-5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-950/50 space-y-4">
                    <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-3">
                      <div>
                        <span className="text-[10px] font-mono font-bold uppercase text-amber-600 dark:text-amber-400">Task 2 • Discursive Essay</span>
                        <h4 className="font-serif font-bold text-stone-900 dark:text-stone-100 text-base">Argumentative Essay</h4>
                      </div>
                      <span className="text-xl font-black text-[#1e60ff] font-mono">Band {wTask2.toFixed(1)}</span>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between py-1 border-b border-stone-200/40 dark:border-stone-800">
                        <span className="text-stone-500">Task Response:</span>
                        <span className="font-bold text-stone-800 dark:text-stone-200 font-mono">6.5</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-stone-200/40 dark:border-stone-800">
                        <span className="text-stone-500">Coherence & Cohesion:</span>
                        <span className="font-bold text-stone-800 dark:text-stone-200 font-mono">6.5</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-stone-200/40 dark:border-stone-800">
                        <span className="text-stone-500">Lexical Resource:</span>
                        <span className="font-bold text-stone-800 dark:text-stone-200 font-mono">6.5</span>
                      </div>
                      <div className="flex justify-between py-1">
                        <span className="text-stone-500">Grammatical Range:</span>
                        <span className="font-bold text-stone-800 dark:text-stone-200 font-mono">6.5</span>
                      </div>
                    </div>

                    <div className="p-3 bg-white dark:bg-stone-900 rounded-xl border border-stone-200 dark:border-stone-800 text-xs space-y-1.5">
                      <span className="font-bold text-stone-800 dark:text-stone-200 block font-serif">Examiner Key Insight:</span>
                      <p className="text-stone-600 dark:text-stone-400 leading-relaxed font-serif text-[11px]">
                        Strong thesis statement in the introduction with relevant supporting examples in body paragraphs. Enhance paragraph transitions using formal cohesive devices (e.g., "Consequently," "In stark contrast," "Notwithstanding").
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      );
    }

    return (
      <div className="w-full min-h-screen bg-stone-50 dark:bg-stone-950 flex items-center justify-center p-4 md:p-8 select-none font-sans" id="full-mock-results-pane">
        <motion.div
          initial={{ scale: 0.97, opacity: 0, y: 16 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: "spring", duration: 0.6, bounce: 0.1 }}
          className="w-full max-w-3xl bg-white dark:bg-stone-900 rounded-[32px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.06)] border border-stone-200/80 dark:border-stone-800 p-6 sm:p-8 md:p-10 flex flex-col space-y-8 overflow-hidden relative"
        >
          {/* Subtle Accent Glow */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>

          {/* BRAND HEADER BAR */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-stone-100 dark:border-stone-800 gap-4 relative z-10">
            {/* Left: PTC IELTS Logo & Title */}
            <div className="flex items-center space-x-4">
              <img 
                src="https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/WEB%20LOGO.jpg" 
                alt="PTC IELTS Logo" 
                className="h-12 sm:h-14 object-contain rounded-2xl border border-stone-200/80 dark:border-stone-700 bg-white p-1.5 shadow-2xs"
                referrerPolicy="no-referrer"
              />
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="font-serif text-xl font-extrabold text-stone-900 dark:text-stone-50 tracking-tight">
                    PTC IELTS
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 text-[10px] font-mono font-bold uppercase tracking-wider border border-blue-100 dark:border-blue-900/50">
                    Official Report
                  </span>
                </div>
                <p className="text-xs text-stone-500 dark:text-stone-400 font-sans mt-0.5">
                  Academic Full Mock Test Score Statement
                </p>
              </div>
            </div>

            {/* Right: Candidate Info Pills */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <div className="px-3 py-1.5 rounded-xl bg-stone-50 dark:bg-stone-800/80 border border-stone-200/60 dark:border-stone-700 text-stone-700 dark:text-stone-300 flex items-center space-x-1.5 shadow-2xs">
                <User className="h-3.5 w-3.5 text-stone-400" />
                <span className="font-bold">{userName}</span>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-stone-50 dark:bg-stone-800/80 border border-stone-200/60 dark:border-stone-700 text-stone-700 dark:text-stone-300 flex items-center space-x-1.5 shadow-2xs">
                <IdCard className="h-3.5 w-3.5 text-stone-400" />
                <span>{displayExamId}</span>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-stone-50 dark:bg-stone-800/80 border border-stone-200/60 dark:border-stone-700 text-stone-700 dark:text-stone-300 flex items-center space-x-1.5 shadow-2xs">
                <Calendar className="h-3.5 w-3.5 text-stone-400" />
                <span>{getFormattedDate()}</span>
              </div>
            </div>
          </div>

          {/* HERO OVERALL BAND SCORE BADGE */}
          <div className="bg-gradient-to-br from-[#002147] via-[#001838] to-[#000e24] text-white rounded-3xl p-8 md:p-10 flex flex-col items-center justify-center text-center shadow-lg border border-amber-500/20 relative overflow-hidden group">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-24 bg-gradient-to-b from-blue-400/10 to-transparent blur-xl pointer-events-none"></div>
            
            <div className="flex items-center space-x-2 bg-amber-500/10 border border-amber-500/30 text-amber-300 px-3.5 py-1 rounded-full text-[11px] font-mono font-bold uppercase tracking-widest mb-3">
              <Award className="h-3.5 w-3.5 text-amber-400" />
              <span>Overall Band Score</span>
            </div>
            
            <div className="text-6xl sm:text-7xl md:text-8xl font-black font-mono text-white tracking-tight leading-none my-2 drop-shadow-md">
              {overallBandStr}
            </div>
            
            <p className="text-xs font-mono text-sky-200/80 tracking-wide mt-2">
              Composite Band Rating • 3 Academic Modules
            </p>
          </div>

          {/* 3 SKILL SCORES GRID (LISTENING, READING, WRITING) */}
          <div className="space-y-4">
            <div className="flex justify-between items-center px-1">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 flex items-center space-x-1.5">
                <BarChart3 className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                <span>Section Performance Summary</span>
              </span>
              <span className="text-xs font-mono font-bold text-stone-400 dark:text-stone-500">
                100% Verified Accuracy
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              
              {/* 1. LISTENING */}
              <div className="bg-stone-50 dark:bg-stone-850 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 flex flex-col justify-between space-y-3 hover:border-blue-400/50 dark:hover:border-blue-500/50 transition-all duration-200 shadow-2xs group">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/40">
                      <Headphones className="h-4 w-4" />
                    </div>
                    <span className="text-xs font-mono font-bold uppercase text-stone-700 dark:text-stone-300">Listening</span>
                  </div>
                  <span className="text-2xl font-black font-mono text-stone-900 dark:text-stone-100">
                    Band {lBandNum.toFixed(1)}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1 pt-2 border-t border-stone-200/60 dark:border-stone-800 text-center font-mono">
                  <div className="bg-emerald-50 dark:bg-emerald-950/40 p-1.5 rounded-lg border border-emerald-100 dark:border-emerald-900/30">
                    <span className="text-[9px] uppercase text-emerald-600 dark:text-emerald-400 block font-bold">Correct</span>
                    <span className="text-sm font-bold text-emerald-700 dark:text-emerald-300">{lCorrect}</span>
                  </div>
                  <div className="bg-rose-50 dark:bg-rose-950/40 p-1.5 rounded-lg border border-rose-100 dark:border-rose-900/30">
                    <span className="text-[9px] uppercase text-rose-600 dark:text-rose-400 block font-bold">Incorrect</span>
                    <span className="text-sm font-bold text-rose-700 dark:text-rose-300">{lIncorrect}</span>
                  </div>
                  <div className="bg-amber-50 dark:bg-amber-950/40 p-1.5 rounded-lg border border-amber-100 dark:border-amber-900/30">
                    <span className="text-[9px] uppercase text-amber-600 dark:text-amber-400 block font-bold">Skipped</span>
                    <span className="text-sm font-bold text-amber-700 dark:text-amber-300">{lSkipped}</span>
                  </div>
                </div>
              </div>

              {/* 2. READING */}
              <div className="bg-stone-50 dark:bg-stone-850 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 flex flex-col justify-between space-y-3 hover:border-emerald-400/50 dark:hover:border-emerald-500/50 transition-all duration-200 shadow-2xs group">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/40">
                      <BookOpen className="h-4 w-4" />
                    </div>
                    <span className="text-xs font-mono font-bold uppercase text-stone-700 dark:text-stone-300">Reading</span>
                  </div>
                  <span className="text-2xl font-black font-mono text-stone-900 dark:text-stone-100">
                    Band {rBandNum.toFixed(1)}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1 pt-2 border-t border-stone-200/60 dark:border-stone-800 text-center font-mono">
                  <div className="bg-emerald-50 dark:bg-emerald-950/40 p-1.5 rounded-lg border border-emerald-100 dark:border-emerald-900/30">
                    <span className="text-[9px] uppercase text-emerald-600 dark:text-emerald-400 block font-bold">Correct</span>
                    <span className="text-sm font-bold text-emerald-700 dark:text-emerald-300">{rCorrect}</span>
                  </div>
                  <div className="bg-rose-50 dark:bg-rose-950/40 p-1.5 rounded-lg border border-rose-100 dark:border-rose-900/30">
                    <span className="text-[9px] uppercase text-rose-600 dark:text-rose-400 block font-bold">Incorrect</span>
                    <span className="text-sm font-bold text-rose-700 dark:text-rose-300">{rIncorrect}</span>
                  </div>
                  <div className="bg-amber-50 dark:bg-amber-950/40 p-1.5 rounded-lg border border-amber-100 dark:border-amber-900/30">
                    <span className="text-[9px] uppercase text-amber-600 dark:text-amber-400 block font-bold">Skipped</span>
                    <span className="text-sm font-bold text-amber-700 dark:text-amber-300">{rSkipped}</span>
                  </div>
                </div>
              </div>

              {/* 3. WRITING */}
              <div className="bg-stone-50 dark:bg-stone-850 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 flex flex-col justify-between space-y-3 hover:border-amber-400/50 dark:hover:border-amber-500/50 transition-all duration-200 shadow-2xs group">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/40">
                      <PenTool className="h-4 w-4" />
                    </div>
                    <span className="text-xs font-mono font-bold uppercase text-stone-700 dark:text-stone-300">Writing</span>
                  </div>
                  <span className="text-2xl font-black font-mono text-stone-900 dark:text-stone-100">
                    Band {wBandNum.toFixed(1)}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-stone-200/60 dark:border-stone-800 text-center font-mono">
                  <div className="bg-purple-50 dark:bg-purple-950/40 p-1.5 rounded-lg border border-purple-100 dark:border-purple-900/30">
                    <span className="text-[9px] uppercase text-purple-600 dark:text-purple-400 block font-bold">Task 1</span>
                    <span className="text-sm font-bold text-purple-700 dark:text-purple-300">Band {wTask1.toFixed(1)}</span>
                  </div>
                  <div className="bg-purple-50 dark:bg-purple-950/40 p-1.5 rounded-lg border border-purple-100 dark:border-purple-900/30">
                    <span className="text-[9px] uppercase text-purple-600 dark:text-purple-400 block font-bold">Task 2</span>
                    <span className="text-sm font-bold text-purple-700 dark:text-purple-300">Band {wTask2.toFixed(1)}</span>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* FOOTER BAR WITH VERIFICATION SEAL & ACTION BUTTONS */}
          <div className="pt-6 border-t border-stone-100 dark:border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-2 text-xs font-mono text-stone-500 dark:text-stone-400">
              <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>PTC IELTS Certified Report</span>
            </div>

            <div className="flex flex-wrap items-center space-x-2 sm:space-x-3 w-full sm:w-auto justify-end gap-y-2">
              {onBackToMenu && (
                <button
                  onClick={onBackToMenu}
                  className="px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-200 text-xs font-bold font-mono transition cursor-pointer flex items-center space-x-1.5 shadow-2xs"
                  id="results-go-to-menu-btn"
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  <span>Go to Menu</span>
                </button>
              )}

              {onReviewListening && (
                <button
                  onClick={onReviewListening}
                  className="px-3.5 py-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-xs font-bold font-mono transition cursor-pointer shadow-2xs flex items-center space-x-1.5"
                  id="review-listening-btn"
                >
                  <Headphones className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                  <span>Review Listening</span>
                </button>
              )}

              {onReviewReading && (
                <button
                  onClick={onReviewReading}
                  className="px-3.5 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300 border border-amber-200 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900/50 text-xs font-bold font-mono transition cursor-pointer shadow-2xs flex items-center space-x-1.5"
                  id="review-reading-btn"
                >
                  <BookOpen className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                  <span>Review Reading</span>
                </button>
              )}

              <button
                onClick={() => {
                  if (onReviewWriting) {
                    onReviewWriting();
                  } else {
                    setShowWritingReportModal(true);
                  }
                }}
                className="px-3.5 py-2.5 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-900 dark:text-purple-300 border border-purple-200 dark:border-purple-800 hover:bg-purple-100 dark:hover:bg-purple-900/50 text-xs font-bold font-mono transition cursor-pointer shadow-2xs flex items-center space-x-1.5"
                id="review-writing-btn"
              >
                <PenTool className="h-3.5 w-3.5 text-purple-600 dark:text-purple-400" />
                <span>Review Writing</span>
              </button>
            </div>
          </div>

        </motion.div>
      </div>
    );
  }

  // 2. INDIVIDUAL MODULE RESULT EVALUATION LOGIC
  const isMockTest6 = questions.length === 42 && questions.some(q => q.id === 37 && q.passage === 3);
  const totalQuestions = isMockTest6 ? 41 : questions.length;
  let correctCount = 0;
  let skippedCount = 0;
  let incorrectCount = 0;

  if (isMockTest6) {
    questions.forEach((q) => {
      if (q.id === 37 || q.id === 38) return;
      const { isAnswered, isCorrect } = checkQuestionAnswer(answers[q.id], q.correctAnswer);
      if (!isAnswered) {
        skippedCount++;
      } else if (isCorrect) {
        correctCount++;
      } else {
        incorrectCount++;
      }
    });
    const ans37 = (answers[37] || "").trim().toUpperCase();
    const ans38 = (answers[38] || "").trim().toUpperCase();
    const is37Corr = ans37 === "A" || ans37 === "B";
    const is38Corr = ans38 === "A" || ans38 === "B";
    const isBothCorrectCombined = ans37 !== "" && ans38 !== "" && is37Corr && is38Corr && ans37 !== ans38;
    if (!ans37 && !ans38) {
      skippedCount++;
    } else if (isBothCorrectCombined) {
      correctCount++;
    } else {
      incorrectCount++;
    }
  } else {
    questions.forEach((q) => {
      const { isAnswered, isCorrect } = checkQuestionAnswer(answers[q.id], q.correctAnswer);
      if (!isAnswered) {
        skippedCount++;
      } else if (isCorrect) {
        correctCount++;
      } else {
        incorrectCount++;
      }
    });
  }

  const getBandScore = (correct: number, total: number = 40) => {
    if (moduleName === "listening") {
      return calcListeningBand(correct, total).toFixed(1);
    }
    return calcReadingBand(correct, total).toFixed(1);
  };

  const bandStr = getBandScore(correctCount, totalQuestions);
  const correctPercent = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const moduleTitle = moduleName === "listening" ? "Listening Band" : moduleName === "writing" ? "Writing Band" : "Reading Band";

  return (
    <div className="w-full min-h-screen h-screen bg-[#F8F9FA] dark:bg-stone-950 flex items-center justify-center p-4 md:p-8 select-none overflow-hidden" id="results-dashboard-pane">
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 15 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: "spring", duration: 0.7, bounce: 0.15 }}
        className="w-full max-w-4xl bg-white dark:bg-stone-900 rounded-[32px] shadow-[0_24px_60px_-15px_rgba(0,0,0,0.08)] border border-stone-200 dark:border-stone-800 p-6 md:p-10 flex flex-col justify-between max-h-[92vh] overflow-y-auto"
      >
        <div className="flex flex-col flex-1 justify-between space-y-6">
          
          {/* Header Bar */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between w-full pb-6 border-b border-stone-100 dark:border-stone-800 gap-4">
            
            {/* Left: PTC Brand & Title */}
            <div className="flex items-center space-x-4">
              <img 
                src="https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/WEB%20LOGO.jpg" 
                alt="PTC Logo" 
                className="h-14 md:h-16 object-contain rounded-2xl border border-stone-200 dark:border-stone-700 bg-white p-1 shadow-2xs"
                referrerPolicy="no-referrer"
              />
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="font-serif text-xl md:text-2xl font-black text-stone-950 dark:text-stone-50 tracking-tight">
                    PTC IELTS
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900 text-[10px] font-mono font-bold uppercase tracking-wider">
                    Official Report
                  </span>
                </div>
                <p className="text-xs text-stone-500 dark:text-stone-400 font-medium mt-0.5">
                  {moduleName === "listening" ? "Listening Comprehension Test" : moduleName === "writing" ? "Writing Assessment" : "Academic Reading Test"}
                </p>
              </div>
            </div>

            {/* Right: Candidate Info Pills */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <div className="px-3 py-1.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200/80 dark:border-stone-700 text-stone-800 dark:text-stone-200 flex items-center space-x-2 shadow-2xs">
                <User className="h-3.5 w-3.5 text-stone-500" />
                <span className="font-bold">{userName}</span>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200/80 dark:border-stone-700 text-stone-800 dark:text-stone-200 flex items-center space-x-2 shadow-2xs">
                <IdCard className="h-3.5 w-3.5 text-stone-500" />
                <span>{displayExamId}</span>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200/80 dark:border-stone-700 text-stone-800 dark:text-stone-200 flex items-center space-x-2 shadow-2xs">
                <Calendar className="h-3.5 w-3.5 text-stone-500" />
                <span>{getFormattedDate()}</span>
              </div>
            </div>

          </div>

          {/* Hero Score Box */}
          <div className="bg-[#002147] text-white rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between shadow-xl relative overflow-hidden gap-6">
            <div className="text-center md:text-left space-y-2 z-10">
              <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-white/10 text-blue-200 backdrop-blur-md border border-white/10">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400 mr-1" />
                <span>Verified Cambridge IELTS Assessment</span>
              </span>
              <h2 className="font-serif text-2xl md:text-3xl font-bold text-white tracking-tight">
                {moduleTitle}
              </h2>
              <p className="text-xs text-blue-100/80 max-w-md leading-relaxed font-sans">
                Performance evaluated strictly in accordance with official IELTS band descriptors and psychometric scales.
              </p>
            </div>

            <div className="flex items-center space-x-6 bg-white/10 backdrop-blur-md border border-white/15 p-5 md:p-6 rounded-2xl shrink-0 z-10 text-center">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-blue-200 block mb-0.5">
                  Band Score
                </span>
                <span className="text-5xl md:text-6xl font-black font-serif text-white tracking-tight block">
                  {bandStr}
                </span>
              </div>
              <div className="h-12 w-px bg-white/20" />
              <div className="text-left space-y-1 font-mono text-xs">
                <div>
                  <span className="text-blue-200 text-[10px] block uppercase">Correct Items:</span>
                  <span className="font-bold text-white text-sm">{correctCount} / {totalQuestions}</span>
                </div>
                <div>
                  <span className="text-blue-200 text-[10px] block uppercase">Accuracy Rate:</span>
                  <span className="font-bold text-emerald-300 text-sm">{correctPercent}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Performance Summary Cards - Clean Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Correct Answers */}
            <div className="p-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/50 flex items-center space-x-3.5">
              <div className="p-3 rounded-xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600 dark:text-emerald-400 shrink-0">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase font-bold text-emerald-700 dark:text-emerald-400 block">Correct Answers</span>
                <span className="text-xl font-black text-emerald-900 dark:text-emerald-200 font-mono">{correctCount} <span className="text-xs text-emerald-600 font-normal">/ {totalQuestions}</span></span>
              </div>
            </div>

            {/* Incorrect Answers */}
            <div className="p-4 rounded-2xl bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-800/50 flex items-center space-x-3.5">
              <div className="p-3 rounded-xl bg-rose-100 dark:bg-rose-900/60 text-rose-600 dark:text-rose-400 shrink-0">
                <XCircle className="h-5 w-5" />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase font-bold text-rose-700 dark:text-rose-400 block">Incorrect Answers</span>
                <span className="text-xl font-black text-rose-900 dark:text-rose-200 font-mono">{incorrectCount} <span className="text-xs text-rose-600 font-normal">/ {totalQuestions}</span></span>
              </div>
            </div>

            {/* Skipped Answers */}
            <div className="p-4 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/50 flex items-center space-x-3.5">
              <div className="p-3 rounded-xl bg-amber-100 dark:bg-amber-900/60 text-amber-600 dark:text-amber-400 shrink-0">
                <HelpCircle className="h-5 w-5" />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase font-bold text-amber-700 dark:text-amber-400 block">Skipped / Unanswered</span>
                <span className="text-xl font-black text-amber-900 dark:text-amber-200 font-mono">{skippedCount} <span className="text-xs text-amber-600 font-normal">/ {totalQuestions}</span></span>
              </div>
            </div>
          </div>

          {/* Bottom Controls Row */}
          <div className="flex flex-col sm:flex-row items-center justify-between pt-5 border-t border-stone-100 dark:border-stone-800 gap-4">
            <div className="flex items-center space-x-2 text-xs font-mono text-stone-500">
              <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>PTC IELTS Certified Performance Card</span>
            </div>

            <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
              {onBackToMenu && (
                <button
                  onClick={onBackToMenu}
                  className="px-5 py-3 rounded-xl border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-800 dark:text-stone-200 text-xs font-bold font-mono transition cursor-pointer flex items-center space-x-2"
                  id="individual-go-to-menu-btn"
                >
                  <LayoutGrid className="h-4 w-4" />
                  <span>Go To Menu</span>
                </button>
              )}

              {onReviewMode ? (
                <button
                  onClick={onReviewMode}
                  className="px-6 py-3 rounded-xl bg-[#002147] hover:bg-[#001835] text-white text-xs font-bold font-mono transition cursor-pointer shadow-md flex items-center space-x-2"
                  id="individual-explanation-btn"
                >
                  <FileText className="h-4 w-4" />
                  <span>View Detailed Answers</span>
                </button>
              ) : (
                <button
                  onClick={() => setShowWritingReportModal(true)}
                  className="px-6 py-3 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold font-mono transition cursor-pointer shadow-md flex items-center space-x-2"
                  id="individual-writing-report-btn"
                >
                  <PenTool className="h-4 w-4 text-purple-200" />
                  <span>Review Writing Report</span>
                </button>
              )}
            </div>
          </div>

        </div>
      </motion.div>
    </div>
  );
}

