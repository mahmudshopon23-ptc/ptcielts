import React, { useState, useEffect, useRef, useCallback } from "react";
import { 
  ArrowLeft, 
  Clock, 
  FileText, 
  CheckSquare,
  CheckCircle2,
  Check,
  X,
  AlertTriangle,
  Award,
  BookOpen,
  ClipboardCheck,
  RotateCcw,
  ExternalLink,
  Info,
  User,
  List,
  Calendar,
  IdCard,
  LayoutGrid,
  ChevronRight,
  ShieldCheck,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Lock,
  Crown,
  Sparkles,
  ArrowRight
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { getListeningTestDuration, Question } from "../data/listeningData";
import { checkQuestionAnswer } from "./QuestionPanel";
import Navbar from "./Navbar";
import { supabase } from "../lib/supabase";
import { prepareListeningHtmlForIframe } from "../utils/listeningHtmlPrep";

interface ListeningPanelProps {
  darkMode: boolean;
  onGoBack: () => void;
  setDarkMode?: (val: boolean) => void;
  isFullscreen?: boolean;
  toggleFullscreen?: () => void;
  selectedTestId?: number;
  timeLeft?: number;
  setTimeLeft?: React.Dispatch<React.SetStateAction<number>>;
  isSubmitted?: boolean;
  setIsSubmitted?: (val: boolean) => void;
  setHistoricalScores?: React.Dispatch<React.SetStateAction<any[]>>;
  candidateName?: string;
  onNotesClick?: () => void;
  onReviewClick?: () => void;
  onOptionsClick?: () => void;
  isFullMockMode?: boolean;
  onProceedToReading?: (score: { correct: number; total: number; band: string; perc: number }) => void;
  onProceedToWriting?: (score: { correct: number; total: number; band: string; perc: number }) => void;
  onViewResults?: () => void;
  onOpenPricing?: () => void;
  onSelectTestId?: (id: number) => void;
}

interface QuestionResult {
  q: number;
  user: string;
  correct: string;
  isCorrect: boolean;
}

interface ReportData {
  overall: string;
  band: string;
  part1: string;
  part2: string;
  part3: string;
  part4: string;
  questions: QuestionResult[];
  summaryText: string;
  correctCount: number;
  answeredCount: number;
  skippedCount: number;
  totalQuestions: number;
}

export default function ListeningPanel({ 
  darkMode, 
  onGoBack, 
  setDarkMode,
  isFullscreen = false,
  toggleFullscreen = () => {},
  selectedTestId = 1,
  timeLeft = getListeningTestDuration(selectedTestId),
  setTimeLeft,
  isSubmitted = false,
  setIsSubmitted,
  setHistoricalScores,
  candidateName = "Candidate Academic 01",
  onNotesClick,
  onReviewClick,
  onOptionsClick,
  isFullMockMode = false,
  onProceedToReading,
  onProceedToWriting,
  onViewResults,
  onOpenPricing,
  onSelectTestId
}: ListeningPanelProps) {
  
  const [showSubmitConfirm, setShowSubmitConfirm] = React.useState(false);
  const [showReportModal, setShowReportModal] = React.useState(false);
  const [reportData, setReportData] = React.useState<ReportData | null>(null);
  const [iframeLoaded, setIframeLoaded] = React.useState(false);
  const userDismissedModalRef = React.useRef(false);
  const hasSavedMistakesRef = React.useRef<Record<string, boolean>>({});
  
  const iframeRef = React.useRef<HTMLIFrameElement>(null);

  const testIdNum = Number(selectedTestId) || 1;
  const getTestNumStr = () => {
    if (testIdNum === 100 || testIdNum === 10) return "10";
    if (testIdNum === 90 || testIdNum === 9) return "9";
    if (testIdNum === 80 || testIdNum === 8) return "8";
    if (testIdNum === 70 || testIdNum === 7) return "7";
    if (testIdNum === 60 || testIdNum === 6) return "6";
    if (testIdNum === 50 || testIdNum === 5) return "5";
    if (testIdNum === 40 || testIdNum === 4) return "4";
    if (testIdNum === 30 || testIdNum === 3) return "3";
    if (testIdNum === 20 || testIdNum === 2) return "2";
    return "1";
  };
  const testNumStr = getTestNumStr();
  const storageKey = `ielts_listening_hl_${testNumStr}`;

  // Guarantee listening time is strictly bounded to listening test duration (exact audio + 2m extra, never 60m / 3600s)
  React.useEffect(() => {
    const expectedDuration = getListeningTestDuration(selectedTestId);
    if (!isSubmitted && setTimeLeft && (timeLeft === 3600 || timeLeft > 2400)) {
      setTimeLeft(expectedDuration);
    }
  }, [selectedTestId, isSubmitted, timeLeft, setTimeLeft]);

  // Audio prevention helper for review/explanation mode
  const pauseIframeAudio = React.useCallback(() => {
    try {
      const iframe = iframeRef.current;
      if (!iframe) return;
      const win = iframe.contentWindow;
      const doc = iframe.contentDocument || win?.document;
      if (!doc || !win) return;

      const audios = doc.querySelectorAll('audio');
      audios.forEach((a: any) => {
        try {
          a.pause();
          a.currentTime = 0;
          a.muted = true;
        } catch (e) {}
      });

      try {
        (win as any).HTMLAudioElement.prototype.play = function() {
          return Promise.reject("Audio playback disabled during explanation review");
        };
      } catch (e) {}

      if ((win as any).audioPlayer) {
        try { (win as any).audioPlayer.pause(); } catch (e) {}
      }
    } catch (e) {
      console.error("Error stopping audio:", e);
    }
  }, []);

  React.useEffect(() => {
    if (isSubmitted) {
      if (!userDismissedModalRef.current && !isFullMockMode) {
        setShowReportModal(true);
      }
      if (iframeLoaded) {
        pauseIframeAudio();

        // 1. Recover saved evaluation report and answers for review mode
        try {
          const rawReport = localStorage.getItem(`ielts_listening_report_${testNumStr}`);
          const rawAnswers = localStorage.getItem(`ielts_listening_answers_${testNumStr}`);
          let savedReport = rawReport ? JSON.parse(rawReport) : null;
          let savedAnswers = rawAnswers ? JSON.parse(rawAnswers) : null;

          if (!savedReport) {
            const rawMock = localStorage.getItem(`ielts_full_mock_score_${selectedTestId}`);
            if (rawMock) {
              const mockData = JSON.parse(rawMock);
              const ls = mockData.listeningScore || mockData.listening;
              if (ls && ls.questions && ls.questions.length > 0) {
                savedReport = {
                  overall: `${ls.correct}/${ls.total || 40}`,
                  band: ls.band,
                  part1: "N/A",
                  part2: "N/A",
                  part3: "N/A",
                  part4: "N/A",
                  questions: ls.questions,
                  summaryText: `Candidate scored ${ls.correct} out of ${ls.total || 40} (${ls.perc}%), achieving an IELTS Band ${ls.band}.`,
                  correctCount: ls.correct,
                  answeredCount: (ls.questions || []).filter((q: any) => q.user && !q.user.includes("Unanswered")).length,
                  skippedCount: (ls.questions || []).filter((q: any) => !q.user || q.user.includes("Unanswered")).length,
                  totalQuestions: ls.total || 40
                };
              }
            }
          }

          if (savedAnswers) {
            populateUserAnswersIntoIframe(savedAnswers);
          } else if (savedReport?.questions) {
            const reconstructed: Record<number, string> = {};
            savedReport.questions.forEach((q: any) => {
              if (q.user && !q.user.includes("Unanswered") && !q.user.includes("Skipped")) {
                reconstructed[q.q] = q.user;
              }
            });
            populateUserAnswersIntoIframe(reconstructed);
          }

          if (savedReport && savedReport.questions && savedReport.questions.length > 0) {
            setReportData(savedReport);
            applyServerEvaluationHighlights(savedReport.questions);
            return;
          }
        } catch (e) {
          console.warn("[ListeningPanel] Error restoring saved report:", e);
        }

        performServerEvaluation().then(rep => {
          if (rep) {
            setReportData(rep);
          }
        });
      }
    }
  }, [isSubmitted, iframeLoaded, pauseIframeAudio, isFullMockMode, testNumStr, selectedTestId]);

  // Continuously ensure audio is stopped if in submitted / explanation mode
  React.useEffect(() => {
    if (!isSubmitted) return;
    pauseIframeAudio();
    const interval = setInterval(() => {
      pauseIframeAudio();
    }, 500);
    return () => clearInterval(interval);
  }, [isSubmitted, pauseIframeAudio]);

  const getFormattedDate = () => {
    const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' };
    return new Date().toLocaleDateString('en-GB', options);
  };

  const [htmlContent, setHtmlContent] = useState<string | null>(null);
  const [isLoadingHtml, setIsLoadingHtml] = useState<boolean>(true);
  const [isUpgradeRequired, setIsUpgradeRequired] = useState<boolean>(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);
  const [sanitizedQuestions, setSanitizedQuestions] = useState<Question[]>([]);

  // Secure dynamic fetch for sanitized listening questions (without answers)
  useEffect(() => {
    let isMounted = true;
    async function fetchQuestions() {
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        const token = sessionData?.session?.access_token || "";
        const headers: Record<string, string> = {};
        if (token) headers["Authorization"] = `Bearer ${token}`;

        const res = await fetch(`/api/listening-mock-test/${testNumStr}`, { headers });
        if (res.ok) {
          const data = await res.json();
          if (isMounted && data.questions) {
            setSanitizedQuestions(data.questions);
          }
        }
      } catch (err) {
        console.warn("[Listening Mock] Notice fetching sanitized questions:", err);
      }
    }
    fetchQuestions();
    return () => { isMounted = false; };
  }, [testNumStr]);

  // prepareListeningHtmlForIframe is imported from ../utils/listeningHtmlPrep

  const loadListeningTest = useCallback(async (testNum: string) => {
    setIsLoadingHtml(true);
    setIsUpgradeRequired(false);
    setFetchError(null);

    try {
      // Get current Supabase session token to verify entitlement server-side
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData?.session?.access_token || "";
      const userId = sessionData?.session?.user?.id || "";

      const headers: Record<string, string> = {};
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }
      if (userId) {
        headers["x-user-id"] = userId;
      }

      // Fetch securely through our server proxy with entitlement verification
      const res = await fetch(`/api/listening-test/${testNum}`, { headers });

      if (res.status === 403) {
        console.warn(`[Listening] Test ${testNum} requires active subscription or entitlement.`);
        setIsUpgradeRequired(true);
        setIsLoadingHtml(false);
        return;
      }

      if (!res.ok) {
        throw new Error(`Server returned HTTP ${res.status}`);
      }

      const text = await res.text();
      if (text && (text.includes('question-part') || text.includes('global-audio-player') || text.includes('part-1') || text.includes('cbt-container'))) {
        setHtmlContent(prepareListeningHtmlForIframe(text, testNum));
        setIsLoadingHtml(false);
        setIsUpgradeRequired(false);
      } else {
        throw new Error("Received invalid HTML payload from listening endpoint");
      }
    } catch (err: any) {
      console.error(`[Listening Load] Error loading test ${testNum}:`, err);
      setFetchError(`Could not load listening test (Test ${testNum}). Please check your connection and retry.`);
      setIsLoadingHtml(false);
    }
  }, []);

  useEffect(() => {
    loadListeningTest(testNumStr);
  }, [loadListeningTest, testNumStr]);

  // Local band score calculator matching official IELTS Academic Listening descriptors
  const getListeningBandScore = (score: number, total: number = 40) => {
    const scaled = total === 40 || total === 0 ? score : Math.round((score / total) * 40);
    if (scaled >= 39) return "9.0";
    if (scaled >= 37) return "8.5";
    if (scaled >= 35) return "8.0";
    if (scaled >= 32) return "7.5";
    if (scaled >= 30) return "7.0";
    if (scaled >= 26) return "6.5";
    if (scaled >= 23) return "6.0";
    if (scaled >= 18) return "5.5";
    if (scaled >= 16) return "5.0";
    if (scaled >= 13) return "4.5";
    if (scaled >= 10) return "4.0";
    if (scaled >= 8) return "3.5";
    if (scaled >= 6) return "3.0";
    if (scaled >= 4) return "2.5";
    if (scaled >= 2) return "2.0";
    if (scaled >= 1) return "1.0";
    return "0.0";
  };

  // Helper function to resolve the exact question number (1-40) for any iframe element
  const resolveElementQuestionNumber = (el: HTMLElement): number | null => {
    // 1. Direct ID check (e.g., id="q31", id="q_31", id="question-31")
    const id = el.id || "";
    const idMatch = id.match(/^q_?(\d+)$/i) || id.match(/question[-_]?(\d+)/i);
    if (idMatch) {
      const n = parseInt(idMatch[1], 10);
      if (n >= 1 && n <= 40) return n;
    }

    // 2. Name attribute (e.g., name="q31", name="q_31", name="question-31")
    const name = el.getAttribute("name") || "";
    const nameMatch = name.match(/^q_?(\d+)/i) || name.match(/question[-_]?(\d+)/i);
    if (nameMatch) {
      const n = parseInt(nameMatch[1], 10);
      if (n >= 1 && n <= 40) return n;
    }

    // 3. Data attributes (e.g., data-question="q31", data-question="31", data-q="31")
    const dataQ = el.getAttribute("data-question") || el.getAttribute("data-q") || (el as any).dataset?.question || (el as any).dataset?.q || "";
    const dataMatch = dataQ.match(/(\d+)/);
    if (dataMatch) {
      const n = parseInt(dataMatch[1], 10);
      if (n >= 1 && n <= 40) return n;
    }

    // 4. Placeholder if it is purely digits 1-40 (e.g. placeholder="31")
    const placeholder = el.getAttribute("placeholder") || "";
    if (/^\d{1,2}$/.test(placeholder.trim())) {
      const p = parseInt(placeholder.trim(), 10);
      if (p >= 1 && p <= 40) return p;
    }

    // 5. Parent row / container context
    const parent = el.closest('tr, li, .question-item, .question-block, [data-question], [data-q]');
    if (parent) {
      const parentDataQ = parent.getAttribute("data-question") || parent.getAttribute("data-q") || "";
      const pMatch = parentDataQ.match(/(\d+)/);
      if (pMatch) {
        const n = parseInt(pMatch[1], 10);
        if (n >= 1 && n <= 40) return n;
      }

      // Check first column in table row (e.g. "15 School" or "15")
      const firstCol = parent.querySelector('td:first-child, th:first-child');
      if (firstCol && firstCol !== el) {
        const colText = firstCol.textContent?.trim() || "";
        const colNumMatch = colText.match(/^(\d{1,2})\b/);
        if (colNumMatch) {
          const n = parseInt(colNumMatch[1], 10);
          if (n >= 1 && n <= 40) return n;
        }
      }
    }

    return null;
  };

  // Extract raw user answers from the interactive iframe
  const extractUserAnswersFromIframe = (): Record<number, string> => {
    const iframe = iframeRef.current;
    if (!iframe) return {};
    const win = iframe.contentWindow;
    const doc = iframe.contentDocument || win?.document;
    if (!win || !doc) return {};

    const iframeTableMap: Record<number, { user: string; correct: string }> = {};
    try {
      const rows = doc.querySelectorAll('#result-details table tr');
      rows.forEach((row, idx) => {
        if (idx === 0) return;
        const cols = row.querySelectorAll('td');
        if (cols.length >= 3) {
          const qNum = parseInt(cols[0].textContent || '0', 10);
          const userAns = (cols[1].textContent || '').trim();
          const correctAns = (cols[2].textContent || '').trim();
          if (qNum > 0) {
            iframeTableMap[qNum] = { user: userAns, correct: correctAns };
          }
        }
      });
    } catch (e) {}

    const answers: Record<number, string> = {};
    for (let qNum = 1; qNum <= 40; qNum++) {
      let userAns = "";

      // Radio buttons
      const checkedRadio = doc.querySelector(`input[type="radio"][name="q${qNum}"]:checked, input[type="radio"][name="q_${qNum}"]:checked, input[type="radio"][name="question-${qNum}"]:checked, input[type="radio"][name="question_${qNum}"]:checked`) as HTMLInputElement | null;
      if (checkedRadio && checkedRadio.value) {
        userAns = checkedRadio.value.trim();
      }

      // Multi-select checkboxes
      if (!userAns) {
        const checkedBoxes = Array.from(doc.querySelectorAll(`input[type="checkbox"]:checked`)) as HTMLInputElement[];
        const relevantBoxes = checkedBoxes.filter(cb => {
          const cbName = cb.getAttribute("name") || "";
          const numPart = cbName.replace(/^q_?/, "");
          if (numPart.includes("_")) {
            const nums = numPart.split("_").map(Number);
            return nums.includes(qNum);
          }
          return numPart === String(qNum);
        });
        if (relevantBoxes.length > 0) {
          userAns = relevantBoxes.map(b => b.value.trim()).join(", ");
        }
      }

      // Drop zones
      if (!userAns) {
        const dropZone = doc.querySelector(`.drop-zone[data-question="q${qNum}"], .drop-zone[data-question="${qNum}"], .drop-zone[data-q="${qNum}"]`);
        if (dropZone) {
          const dragItem = dropZone.querySelector('.drag-item');
          if (dragItem) {
            userAns = dragItem.getAttribute('data-value') || dragItem.textContent?.trim() || "";
          }
        }
      }

      // Text input or select
      if (!userAns) {
        const namedInput = doc.querySelector(`#q${qNum}, #q_${qNum}, [name="q${qNum}"], [name="q_${qNum}"], [name="question-${qNum}"], [data-question="q${qNum}"], [data-question="${qNum}"], [placeholder="${qNum}"]`) as HTMLInputElement | HTMLSelectElement | null;
        if (namedInput && namedInput.value) {
          userAns = namedInput.value.trim();
        }
      }

      // Fallback to iframe table map if present
      if (!userAns && iframeTableMap[qNum]) {
        const mapped = iframeTableMap[qNum].user;
        if (mapped && mapped.toLowerCase() !== "no answer" && mapped.toLowerCase() !== "unanswered") {
          userAns = mapped;
        }
      }

      answers[qNum] = userAns;
    }

    return answers;
  };

  // Populates user answers back into iframe inputs (used during review / explanation mode)
  const populateUserAnswersIntoIframe = (answersMap: Record<number, string>) => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!doc) return;

    Object.entries(answersMap).forEach(([k, rawVal]) => {
      const qNum = parseInt(k, 10);
      if (isNaN(qNum) || qNum < 1 || qNum > 40 || !rawVal) return;
      const val = String(rawVal).trim();

      // Check radio
      const radios = Array.from(doc.querySelectorAll(`input[type="radio"][name="q${qNum}"], input[type="radio"][name="q_${qNum}"], input[type="radio"][name="question-${qNum}"], input[type="radio"][name="question_${qNum}"]`)) as HTMLInputElement[];
      radios.forEach((r) => {
        if (r.value.trim().toLowerCase() === val.toLowerCase()) {
          r.checked = true;
        }
      });

      // Check checkboxes
      const checkboxes = Array.from(doc.querySelectorAll(`input[type="checkbox"]`)) as HTMLInputElement[];
      checkboxes.forEach((cb) => {
        const name = cb.getAttribute("name") || "";
        if (name.includes(String(qNum)) && val.toLowerCase().includes(cb.value.trim().toLowerCase())) {
          cb.checked = true;
        }
      });

      // Text input or select
      const input = doc.querySelector(`#q${qNum}, #q_${qNum}, [name="q${qNum}"], [name="q_${qNum}"], [name="question-${qNum}"], [data-question="q${qNum}"], [data-question="${qNum}"], [placeholder="${qNum}"]`) as HTMLInputElement | HTMLSelectElement | null;
      if (input && !input.value) {
        input.value = val;
      }
    });
  };

  // Highlights iframe inputs, selects, and options based on server-verified results
  const applyServerEvaluationHighlights = (tableData: QuestionResult[]) => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!doc) return;

    const allInteractiveElements = doc.querySelectorAll('.answer-input, input[type="text"], select, .drop-zone');
    allInteractiveElements.forEach((el: any) => {
      const qNum = resolveElementQuestionNumber(el);
      if (!qNum || qNum < 1 || qNum > 40) return;

      const qItem = tableData.find(t => t.q === qNum);
      if (!qItem) return;

      const isCorr = qItem.isCorrect;
      const isFilled = qItem.user && !qItem.user.includes("Unanswered") && !qItem.user.includes("Skipped");

      if (!isFilled) {
        el.style.setProperty('background-color', '#fff', 'important');
        el.style.setProperty('border', '1px dashed #cbd5e1', 'important');
        el.style.setProperty('color', '#64748b', 'important');
        if (el.tagName === 'INPUT') el.placeholder = 'Unanswered';
      } else if (isCorr) {
        el.style.setProperty('background-color', '#f0fdf4', 'important');
        el.style.setProperty('border', '2px solid #22c55e', 'important');
        el.style.setProperty('color', '#15803d', 'important');
        el.style.setProperty('font-weight', '700', 'important');
      } else {
        el.style.setProperty('background-color', '#fef2f2', 'important');
        el.style.setProperty('border', '2px solid #ef4444', 'important');
        el.style.setProperty('color', '#b91c1c', 'important');
        el.style.setProperty('font-weight', '700', 'important');
      }

      // Remove previous badges
      const existingBadge = el.parentNode?.querySelector(`.listening-correct-badge-q${qNum}`) || el.parentNode?.querySelector('.listening-correct-badge');
      if (existingBadge) {
        existingBadge.remove();
      }

      if (isCorr) {
        const badge = doc.createElement('span');
        badge.className = `listening-correct-badge listening-correct-badge-q${qNum}`;
        badge.style.cssText = 'display: inline-flex; align-items: center; margin-left: 8px; font-weight: 800; color: #15803d; background-color: #f0fdf4; border: 1px solid #86efac; border-radius: 6px; padding: 2px 8px; font-size: 12px; font-family: monospace; box-shadow: 0 1px 2px rgba(0,0,0,0.05);';
        badge.textContent = '✓ Correct';
        if (el.nextSibling) {
          el.parentNode?.insertBefore(badge, el.nextSibling);
        } else {
          el.parentNode?.appendChild(badge);
        }
      } else if (isFilled && qItem.correct) {
        const badge = doc.createElement('span');
        badge.className = `listening-correct-badge listening-correct-badge-q${qNum}`;
        badge.style.cssText = 'display: inline-flex; align-items: center; gap: 6px; margin-left: 8px; font-weight: 800; font-size: 12px; font-family: monospace;';
        badge.innerHTML = `
          <span style="display:inline-flex;align-items:center;background-color:#fef2f2;color:#dc2626;border:1px solid #fca5a5;border-radius:6px;padding:2px 8px;box-shadow:0 1px 2px rgba(0,0,0,0.05);">✗ Incorrect</span>
          <span style="display:inline-flex;align-items:center;background-color:#f0fdf4;color:#15803d;border:1px solid #86efac;border-radius:6px;padding:2px 8px;box-shadow:0 1px 2px rgba(0,0,0,0.05);">✓ Correct: ${qItem.correct}</span>
        `;
        if (el.nextSibling) {
          el.parentNode?.insertBefore(badge, el.nextSibling);
        } else {
          el.parentNode?.appendChild(badge);
        }
      } else if (qItem.correct) {
        const badge = doc.createElement('span');
        badge.className = `listening-correct-badge listening-correct-badge-q${qNum}`;
        badge.style.cssText = 'display: inline-flex; align-items: center; margin-left: 8px; font-weight: 800; color: #15803d; background-color: #f0fdf4; border: 1px solid #86efac; border-radius: 6px; padding: 2px 8px; font-size: 12px; font-family: monospace; box-shadow: 0 1px 2px rgba(0,0,0,0.05);';
        badge.textContent = `✓ Correct: ${qItem.correct}`;
        if (el.nextSibling) {
          el.parentNode?.insertBefore(badge, el.nextSibling);
        } else {
          el.parentNode?.appendChild(badge);
        }
      }
    });

    const allRadios = doc.querySelectorAll('input[type="radio"]');
    allRadios.forEach((radioInput: any) => {
      const name = radioInput.name || "";
      const numMatch = name.match(/\d+/);
      if (numMatch) {
        const qNum = parseInt(numMatch[0], 10);
        const qItem = tableData.find(t => t.q === qNum);
        if (qItem) {
          const parentLabel = radioInput.closest('label') || radioInput.parentElement;
          const normRadioVal = (radioInput.value || "").trim().toLowerCase();
          const normCorrect = (qItem.correct || "").trim().toLowerCase();
          const isThisOptionCorrect = normRadioVal === normCorrect;
          const isThisOptionChecked = radioInput.checked;

          if (parentLabel) {
            if (isThisOptionCorrect) {
              parentLabel.style.backgroundColor = '#f0fdf4';
              parentLabel.style.borderColor = '#22c55e';
              parentLabel.style.color = '#15803d';
              parentLabel.style.fontWeight = '700';
            } else if (isThisOptionChecked && !qItem.isCorrect) {
              parentLabel.style.backgroundColor = '#fef2f2';
              parentLabel.style.borderColor = '#ef4444';
              parentLabel.style.color = '#b91c1c';
            }
          }
        }
      }
    });
  };

  // Secure server-side evaluation: answers are sent to POST /api/listening-mock-test/:id/submit
  const performServerEvaluation = async (): Promise<ReportData | null> => {
    const iframe = iframeRef.current;
    if (!iframe) return null;
    const win = iframe.contentWindow as any;
    const doc = iframe.contentDocument || win?.document;
    if (!win || !doc) return null;

    try {
      if (!isFullMockMode && typeof win.checkAnswers === "function") {
        win.checkAnswers();
      }
    } catch (err) {
      console.warn("Iframe native checkAnswers warning:", err);
    }

    const nativeModal = doc.getElementById('result-modal');
    if (nativeModal) {
      nativeModal.style.setProperty('display', 'none', 'important');
    }

    let userAnswers = extractUserAnswersFromIframe();
    const answeredCountInIframe = Object.values(userAnswers).filter(Boolean).length;
    if (answeredCountInIframe === 0) {
      try {
        const rawSaved = localStorage.getItem(`ielts_listening_answers_${testNumStr}`);
        if (rawSaved) {
          const parsed = JSON.parse(rawSaved);
          if (parsed && typeof parsed === "object" && Object.keys(parsed).length > 0) {
            userAnswers = parsed;
            populateUserAnswersIntoIframe(userAnswers);
          }
        }
      } catch (e) {}
    }

    try {
      localStorage.setItem(`ielts_listening_answers_${testNumStr}`, JSON.stringify(userAnswers));
    } catch (e) {}

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData?.session?.access_token || "";
      const headers: Record<string, string> = {
        "Content-Type": "application/json"
      };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`/api/listening-mock-test/${testNumStr}/submit`, {
        method: "POST",
        headers,
        body: JSON.stringify({ answers: userAnswers })
      });

      if (res.ok) {
        const data = await res.json();
        const tableData: QuestionResult[] = (data.tableData || data.questions || []).map((q: any) => ({
          q: q.q || q.id,
          user: q.user || "Unanswered (Skipped)",
          correct: q.correct || q.correctAnswer || "",
          isCorrect: !!q.isCorrect
        }));

        if (!isFullMockMode) {
          applyServerEvaluationHighlights(tableData);
        }

        const nextReport: ReportData = {
          overall: data.overall || `${data.correct}/${data.total}`,
          band: data.band || getListeningBandScore(data.correct),
          part1: data.part1 || "0/10",
          part2: data.part2 || "0/10",
          part3: data.part3 || "0/10",
          part4: data.part4 || "0/10",
          questions: tableData,
          summaryText: data.summaryText || `Score: ${data.correct}/40`,
          correctCount: data.correct,
          answeredCount: data.answeredCount ?? tableData.filter(q => !q.user.includes("Unanswered")).length,
          skippedCount: data.skippedCount ?? tableData.filter(q => q.user.includes("Unanswered")).length,
          totalQuestions: data.total || 40
        };

        // Attach server-scored questions with explanations for review
        (nextReport as any).scoredQuestions = data.scoredQuestions;

        // Additive hook for Mistake Bank: Record wrong answers in background (one-time guard per submission)
        try {
          if (!hasSavedMistakesRef.current[testNumStr]) {
            hasSavedMistakesRef.current[testNumStr] = true;
            const wrongAnswers = tableData.filter(item => !item.isCorrect && item.correct);
            if (wrongAnswers.length > 0) {
              const mistakesPayload = wrongAnswers.map(w => ({
                questionNo: String(w.q),
                prompt: `Listening Question ${w.q}`,
                userAnswer: String(w.user),
                correctAnswer: String(w.correct)
              }));

              let userToken = "";
              try {
                const authRaw = localStorage.getItem("sb-khglrnxrjregrqjlcwib-auth-token") || localStorage.getItem("supabase.auth.token");
                if (authRaw) {
                  const parsed = JSON.parse(authRaw);
                  userToken = parsed?.access_token || parsed?.currentSession?.access_token || "";
                }
              } catch (_) {}

              if (!userToken) {
                userToken = sessionData?.session?.access_token || "";
              }

              fetch("/api/mistake-bank/save", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  ...(userToken ? { Authorization: `Bearer ${userToken}` } : {})
                },
                body: JSON.stringify({
                  module: "listening",
                  testId: selectedTestId || 1,
                  testName: `Listening Test ${getTestNumStr()}`,
                  mistakes: mistakesPayload,
                  userId: sessionData?.session?.user?.id || "",
                  userEmail: sessionData?.session?.user?.email || ""
                })
              }).catch(err => console.warn("[Mistake Bank] Listening background save note:", err));
            }
          }
        } catch (_) {}

        try {
          localStorage.setItem(`ielts_listening_report_${testNumStr}`, JSON.stringify(nextReport));
        } catch (e) {}

        setReportData(nextReport);
        return nextReport;
      }
    } catch (err) {
      console.error("[Listening Submit] Server evaluation fetch error:", err);
    }

    // Fallback if server is unreachable
    const fallbackTableData: QuestionResult[] = [];
    for (let q = 1; q <= 40; q++) {
      const u = userAnswers[q] || "";
      fallbackTableData.push({
        q,
        user: u || "Unanswered (Skipped)",
        correct: "Pending Server",
        isCorrect: false
      });
    }
    const fallbackReport: ReportData = {
      overall: "Submitted",
      band: "Pending",
      part1: "N/A",
      part2: "N/A",
      part3: "N/A",
      part4: "N/A",
      questions: fallbackTableData,
      summaryText: "Answers recorded. Connect to server to view final band score.",
      correctCount: 0,
      answeredCount: Object.values(userAnswers).filter(Boolean).length,
      skippedCount: 40 - Object.values(userAnswers).filter(Boolean).length,
      totalQuestions: 40
    };
    setReportData(fallbackReport);
    return fallbackReport;
  };

  // Synchronous adapter for existing callers
  const triggerEvaluation = () => {
    performServerEvaluation();
    return reportData;
  };

  // Listen for audio status changes from within the test iframe
  useEffect(() => {
    const handleAudioMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === 'IELTS_AUDIO_STATUS') {
        setIsAudioPlaying(!!event.data.isPlaying);
      }
    };
    window.addEventListener('message', handleAudioMessage);
    return () => window.removeEventListener('message', handleAudioMessage);
  }, []);

  // When iframe finishes loading, trigger audio playback if active, or evaluate if submitted
  const handleIframeLoad = () => {
    setIframeLoaded(true);
    const iframe = iframeRef.current;
    if (iframe) {
      try {
        const win = iframe.contentWindow as any;
        const doc = iframe.contentDocument || win?.document;
        if (doc) {
          const audioPlayer = (doc.getElementById('global-audio-player') || doc.querySelector('audio')) as HTMLAudioElement;
          if (audioPlayer) {
            audioPlayer.addEventListener('play', () => setIsAudioPlaying(true));
            audioPlayer.addEventListener('pause', () => setIsAudioPlaying(false));
            audioPlayer.addEventListener('ended', () => setIsAudioPlaying(false));

            if (!isSubmitted) {
              if (typeof win.playAudio === 'function') {
                win.playAudio();
              } else {
                audioPlayer.volume = 1;
                audioPlayer.play().then(() => setIsAudioPlaying(true)).catch((err) => {
                  console.log("[Parent Frame Direct Play Request]:", err);
                });
              }
            }
          }
        }
      } catch (e) {
        console.warn("Iframe audio access note:", e);
      }
    }
    if (isSubmitted) {
      pauseIframeAudio();
      setTimeout(() => {
        pauseIframeAudio();
        triggerEvaluation();
        if (!userDismissedModalRef.current && !isFullMockMode) {
          setShowReportModal(true);
        }
      }, 500);
    }
  };

  // Full Mock intermediate screen state
  const [showFullMockNextScreen, setShowFullMockNextScreen] = useState(false);
  const [pendingScorePayload, setPendingScorePayload] = useState<any>(null);

  // Submit test flow with authoritative server scoring
  const handleConfirmSubmit = async () => {
    userDismissedModalRef.current = false;
    setShowSubmitConfirm(false);
    if (isFullMockMode) {
      setShowReportModal(false);
      setShowFullMockNextScreen(true);
    }
    if (setIsSubmitted) {
      setIsSubmitted(true);
    }

    const data = await performServerEvaluation();
    const correctCount = data ? data.correctCount : 0;
    const percentage = Math.round((correctCount / 40) * 100);
    const bandVal = data?.band || getListeningBandScore(correctCount);
    const dateStr = new Date().toLocaleDateString() + " " + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const scoreLog = {
      date: dateStr,
      correct: correctCount,
      band: bandVal,
      perc: percentage,
      testName: `Listening Test ${getTestNumStr()}`,
    };

    if (setHistoricalScores) {
      setHistoricalScores(prev => [scoreLog, ...prev]);
    }

    // Always persist listening score into folder record
    try {
      const testIdKey = selectedTestId || 1;
      const rawExisting = localStorage.getItem(`ielts_full_mock_score_${testIdKey}`);
      let existingObj: any = {};
      if (rawExisting) {
        try { existingObj = JSON.parse(rawExisting); } catch(e) {}
      }
      const listeningObj = {
        correct: correctCount,
        total: 40,
        band: bandVal,
        perc: percentage,
        status: "Done",
        submittedAt: Date.now(),
        questions: data?.questions || [],
        scoredQuestions: (data as any)?.scoredQuestions || []
      };
      const updatedObj = {
        ...existingObj,
        listeningScore: listeningObj,
        listening: listeningObj,
        testId: testIdKey
      };
      localStorage.setItem(`ielts_full_mock_score_${testIdKey}`, JSON.stringify(updatedObj));
    } catch (e) {}

    if (isFullMockMode) {
      const scorePayload = {
        correct: correctCount,
        total: 40,
        band: bandVal,
        perc: percentage,
        questions: data?.questions || [],
        scoredQuestions: (data as any)?.scoredQuestions || []
      };
      setPendingScorePayload(scorePayload);
      setShowReportModal(false);
      setShowFullMockNextScreen(true);
    } else if (data) {
      setShowReportModal(true);
    }
  };

  // Auto-submit when time expires (timeLeft <= 0)
  React.useEffect(() => {
    if (!isSubmitted && timeLeft <= 0 && iframeLoaded) {
      handleConfirmSubmit();
    }
  }, [timeLeft, isSubmitted, iframeLoaded]);

  // Format countdown clock (MM:SS)
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const handleReviewClick = () => {
    try {
      const iframe = iframeRef.current;
      if (iframe) {
        const win = iframe.contentWindow as any;
        if (win && typeof win.checkAnswers === 'function') {
          win.checkAnswers();
          return;
        }
      }
    } catch (e) {
      console.warn("Could not invoke iframe checkAnswers:", e);
    }
    if (onReviewClick) {
      onReviewClick();
    }
  };

  return (
    <div
      className={`h-screen flex flex-col overflow-hidden font-sans ${darkMode ? "bg-stone-900 text-stone-100 dark" : "bg-[#FAF8F5] text-stone-900"}`}
    >
      
      {/* Top Header Bar - 100% Synchronized with Reading Navbar */}
      <Navbar
        timeLeft={timeLeft}
        setTimeLeft={setTimeLeft || (() => {})}
        isSubmitted={isSubmitted}
        onSubmit={() => setShowSubmitConfirm(true)}
        darkMode={darkMode}
        setDarkMode={setDarkMode || (() => {})}
        totalAnswered={reportData?.answeredCount || 0}
        totalQuestions={40}
        onViewResults={isFullMockMode ? undefined : () => {
          userDismissedModalRef.current = false;
          pauseIframeAudio();
          if (onViewResults) {
            onViewResults();
          } else {
            setShowReportModal(true);
          }
        }}
        onBackToMenu={onGoBack}
        candidateName={candidateName}
        onNotesClick={onNotesClick}
        onReviewClick={handleReviewClick}
        onOptionsClick={onOptionsClick}
        isFullscreen={isFullscreen}
        toggleFullscreen={toggleFullscreen}
      />

      {/* Main Container Area - Full Mock Intermediate Submission Overlay or Iframe */}
      {showFullMockNextScreen ? (
        <div className="flex-1 w-full bg-stone-50 dark:bg-stone-950 flex items-center justify-center p-6 text-left">
          <div className="max-w-xl w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-8 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-stone-150 dark:border-stone-800 pb-4">
              <button
                onClick={onGoBack}
                className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-750 text-stone-700 dark:text-stone-300 text-xs font-mono font-bold transition cursor-pointer border border-stone-200 dark:border-stone-700"
                id="listening-go-to-menu-btn"
              >
                <LayoutGrid className="h-4 w-4" />
                <span>Go to Menu</span>
              </button>
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1.5 rounded-lg border border-emerald-200/50">
                Submitted
              </span>
            </div>

            <div className="flex items-center space-x-4">
              <div className="h-12 w-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                <Check className="h-6 w-6 stroke-[3]" />
              </div>
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400 block mb-0.5">
                  Part 1 Completed
                </span>
                <h2 className="font-serif text-2xl font-black text-stone-900 dark:text-stone-100">
                  Listening Test Submitted
                </h2>
              </div>
            </div>

            <div className="p-4 bg-stone-50 dark:bg-stone-950 rounded-2xl border border-stone-200/60 dark:border-stone-800 space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-stone-200/40 dark:border-stone-800">
                <span className="text-stone-500 font-mono text-[10px] uppercase">Candidate Name:</span>
                <span className="font-bold text-stone-800 dark:text-stone-200">{candidateName || "Candidate Academic"}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-stone-200/40 dark:border-stone-800">
                <span className="text-stone-500 font-mono text-[10px] uppercase">Test Module:</span>
                <span className="font-bold text-stone-800 dark:text-stone-200">Listening Comprehension</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-stone-500 font-mono text-[10px] uppercase">Status:</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono uppercase">Submitted Successfully</span>
              </div>
            </div>

            <p className="text-xs text-stone-500 dark:text-stone-400 font-serif leading-relaxed">
              Your listening responses have been locked and stored. Click below to proceed to the <strong>Academic Reading Test</strong> (Part 2). No scores or answers are disclosed until the full test is complete.
            </p>

            <button
              onClick={() => {
                if (onProceedToReading) {
                  onProceedToReading(pendingScorePayload);
                } else if (onProceedToWriting) {
                  onProceedToWriting(pendingScorePayload);
                }
              }}
              className="w-full py-4 bg-gradient-to-r from-blue-700 to-indigo-700 hover:from-blue-800 hover:to-indigo-800 text-white font-mono text-xs font-bold uppercase tracking-wider rounded-xl transition shadow-lg flex items-center justify-center space-x-2 cursor-pointer"
              id="continue-to-reading-btn"
            >
              <span>Continue with Reading</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 w-full h-full bg-white relative">
          {isLoadingHtml ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-stone-50 dark:bg-stone-900 z-10 space-y-4">
              <div className="w-10 h-10 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
              <div className="text-center">
                <p className="text-sm font-bold text-stone-800 dark:text-stone-200 font-mono uppercase tracking-wider">
                  Loading Cambridge IELTS Listening Test {getTestNumStr()}...
                </p>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                  Preparing Audio & Interactive Answer Sheet
                </p>
              </div>
            </div>
          ) : isUpgradeRequired ? (
            <div className="absolute inset-0 flex items-center justify-center bg-stone-900/80 backdrop-blur-sm z-20 p-6">
              <div className="max-w-md w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-8 text-center shadow-2xl">
                <div className="w-16 h-16 bg-amber-500/10 text-amber-500 rounded-2xl flex items-center justify-center mx-auto mb-5 border border-amber-500/20 shadow-inner">
                  <Lock className="w-8 h-8" />
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-semibold mb-3">
                  <Crown className="w-3.5 h-3.5" /> Premium Mock Test
                </div>
                <h3 className="text-xl font-bold text-stone-900 dark:text-white mb-2">
                  Unlock Listening Test {getTestNumStr()}
                </h3>
                <p className="text-sm text-stone-600 dark:text-stone-400 mb-6 leading-relaxed">
                  Tests 2 to 10 include full Cambridge IELTS audio simulation, instant AI grading, and detailed band score breakdowns. Upgrade your plan to gain unlimited access.
                </p>
                <div className="space-y-3">
                  <button
                    onClick={() => {
                      if (onOpenPricing) {
                        onOpenPricing();
                      } else {
                        onGoBack();
                      }
                    }}
                    className="w-full py-3 px-5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-semibold rounded-xl shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>View Pricing & Upgrade</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (onSelectTestId) {
                        onSelectTestId(1);
                      } else {
                        onGoBack();
                      }
                    }}
                    className="w-full py-2.5 px-4 bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 text-xs font-medium rounded-xl transition cursor-pointer"
                  >
                    Switch to Free Test 1
                  </button>
                  <button
                    onClick={onGoBack}
                    className="text-xs text-stone-500 hover:text-stone-700 dark:text-stone-400 dark:hover:text-stone-200 transition py-1 cursor-pointer"
                  >
                    Go Back to Dashboard
                  </button>
                </div>
              </div>
            </div>
          ) : fetchError ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-stone-50 dark:bg-stone-900 z-10 p-6 space-y-4">
              <div className="p-3 bg-red-100 text-red-600 rounded-full dark:bg-red-950 dark:text-red-400">
                <AlertTriangle className="h-8 w-8" />
              </div>
              <p className="text-sm font-semibold text-red-600 dark:text-red-400 text-center">{fetchError}</p>
              <button
                onClick={() => {
                  loadListeningTest(testNumStr);
                }}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-mono text-xs font-bold rounded-xl uppercase tracking-wider transition shadow-md cursor-pointer"
              >
                Retry Loading Test
              </button>
            </div>
          ) : (
            <iframe
              ref={iframeRef}
              srcDoc={htmlContent || ""}
              onLoad={handleIframeLoad}
              className="w-full h-full border-none select-text"
              title="Cambridge IELTS Listening Test"
              allow="autoplay"
              sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-downloads"
            />
          )}
        </div>
      )}

      {/* MODAL 1: SUBMIT CONFIRMATION */}
      {showSubmitConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs select-none">
          <div className="max-w-md w-full rounded-2xl bg-white p-6 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-2xl space-y-5">
            <div className="flex items-start space-x-3.5">
              <div className="rounded-full bg-red-100 p-2.5 text-red-600 dark:bg-red-950/45 dark:text-red-400 shrink-0">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h4 className="font-serif text-lg font-bold text-stone-900 dark:text-stone-50">
                  Submit Listening Answers?
                </h4>
                <p className="text-xs text-stone-500 leading-relaxed dark:text-stone-400">
                  Your listening responses will be locked and evaluated against the answer keys. You'll receive a detailed assessment report and band score instantly.
                </p>
              </div>
            </div>

            <div className="flex justify-end space-x-2.5 pt-2">
              <button
                onClick={() => setShowSubmitConfirm(false)}
                className="rounded-lg border border-stone-200 hover:bg-stone-50 text-xs font-semibold px-4 py-2 text-stone-700 dark:border-stone-750 dark:hover:bg-stone-800 dark:text-stone-300 transition cursor-pointer"
              >
                Cancel Review
              </button>
              <button
                onClick={handleConfirmSubmit}
                className="rounded-lg bg-[#002147] hover:bg-[#00142b] text-white text-xs font-bold px-5 py-2 transition shadow-md border border-[#002147] uppercase font-mono tracking-wider cursor-pointer"
              >
                Confirm Submission
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: BEAUTIFUL ASSESSMENT REPORT */}
      <AnimatePresence>
        {showReportModal && reportData && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-stone-100/90 dark:bg-stone-950/90 select-none p-4 md:p-8 overflow-hidden"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              transition={{ type: "spring", duration: 0.7, bounce: 0.15 }}
              className="w-full max-w-md bg-white dark:bg-stone-900 rounded-3xl shadow-2xl border border-stone-200 dark:border-stone-800 p-6 md:p-8 flex flex-col space-y-6 text-center max-h-[92vh] overflow-y-auto my-auto"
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
                    Listening Test {getTestNumStr()} Report
                  </h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400 font-medium mt-0.5">
                    Candidate: <strong className="text-stone-800 dark:text-stone-200">{candidateName || "Candidate"}</strong>
                  </p>
                </div>
              </div>

              {/* Clean Result Card - Only 3 Essential Pieces of Info: Band Score, Correct Answers, Accuracy */}
              <div className="rounded-2xl bg-[#0052CC] p-6 text-white shadow-xl border-t-4 border-[#C5A059] flex flex-col items-center justify-center space-y-4">
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#E8CD96] flex items-center gap-1.5">
                  <Award className="h-3.5 w-3.5" />
                  <span>Overall Performance</span>
                </span>

                {/* 1. Band Score */}
                <div className="space-y-1">
                  <span className="text-6xl font-black font-serif tracking-tight text-white block">
                    {parseFloat(reportData.band || "8.0").toFixed(1)}
                  </span>
                  <span className="text-[11px] font-mono text-blue-200 uppercase font-semibold tracking-wider block">
                    Band Score
                  </span>
                </div>

                <div className="w-full h-px bg-white/15 my-1" />

                {/* 2. Detailed Performance Metrics Grid */}
                <div className="grid grid-cols-2 w-full gap-2 text-center pt-1">
                  <div className="bg-white/10 rounded-xl p-2.5 border border-white/10">
                    <span className="text-[10px] font-mono uppercase text-blue-200 block font-medium">Correct</span>
                    <span className="text-base font-bold font-mono text-white block mt-0.5">{reportData.correctCount} / {reportData.totalQuestions}</span>
                  </div>
                  <div className="bg-white/10 rounded-xl p-2.5 border border-white/10">
                    <span className="text-[10px] font-mono uppercase text-blue-200 block font-medium">Answers Given</span>
                    <span className="text-base font-bold font-mono text-sky-200 block mt-0.5">{reportData.answeredCount}</span>
                  </div>
                  <div className="bg-white/10 rounded-xl p-2.5 border border-white/10">
                    <span className="text-[10px] font-mono uppercase text-blue-200 block font-medium">Skipped</span>
                    <span className="text-base font-bold font-mono text-amber-300 block mt-0.5">{reportData.skippedCount}</span>
                  </div>
                  <div className="bg-white/10 rounded-xl p-2.5 border border-white/10">
                    <span className="text-[10px] font-mono uppercase text-blue-200 block font-medium">Accuracy</span>
                    <span className="text-base font-bold font-mono text-emerald-300 block mt-0.5">
                      {reportData.totalQuestions ? Math.round((reportData.correctCount / reportData.totalQuestions) * 100) : 0}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center space-x-3 pt-2">
                <button
                  onClick={() => {
                    userDismissedModalRef.current = false;
                    setShowReportModal(false);
                    onGoBack();
                  }}
                  className="flex-1 py-3 px-4 rounded-xl border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-800 dark:text-stone-200 text-xs font-bold font-mono transition cursor-pointer flex items-center justify-center space-x-2"
                  id="listening-modal-go-to-menu-btn"
                >
                  <LayoutGrid className="h-4 w-4" />
                  <span>Go To Menu</span>
                </button>

                <button
                  onClick={() => {
                    userDismissedModalRef.current = true;
                    setShowReportModal(false);
                    pauseIframeAudio();
                    triggerEvaluation();
                  }}
                  className="flex-1 py-3 px-4 rounded-xl bg-[#0052CC] hover:bg-[#0041a3] text-white text-xs font-bold font-mono transition cursor-pointer shadow-md flex items-center justify-center space-x-2"
                  id="listening-modal-explanation-btn"
                >
                  <FileText className="h-4 w-4" />
                  <span>View Explanation</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
