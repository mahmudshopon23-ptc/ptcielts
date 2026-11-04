import React, { useState, useEffect, useRef } from "react";
import Navbar from "./components/Navbar";
import { useSupabase } from "./context/SupabaseContext";
import { supabase } from "./lib/supabase";
import Dashboard from "./components/Dashboard";
import InstructionScreen from "./components/InstructionScreen";
import PassagePanel from "./components/PassagePanel";
import QuestionPanel from "./components/QuestionPanel";
import QuestionNav from "./components/QuestionNav";
import ResultsPanel from "./components/ResultsPanel";
import ReadingReportModal from "./components/ReadingReportModal";
import { READING_TEST_URLS, Passage, Question } from "./data/mockTestData";
import { 
  getListeningTestDuration, 
  getListeningFormattedDuration, 
  READING_TEST_DURATION,
  LISTENING_TEST_DURATIONS 
} from "./data/listeningData";

// Pure skeleton structure before dynamic fetch completes
const defaultFallbackTest: { passages: Passage[]; questions: Question[] } = {
  passages: [],
  questions: []
};

export function getTestData(_testId: number) {
  return defaultFallbackTest;
}

import { HelpCircle, AlertTriangle, Check, X, Award, Eye, CheckSquare, RefreshCw, ChevronRight, Send, FileText, ClipboardList, Trash2, ZoomIn, Contrast, Type, Settings, Flag, ArrowRight, LayoutGrid, Users, LogOut } from "lucide-react";
import WritingPanel from "./components/WritingPanel";
import ListeningPanel from "./components/ListeningPanel";
import SpeakingPanel from "./components/SpeakingPanel";
import SubmissionDeskPanel from "./components/SubmissionDeskPanel";
import WhatsAppButton from "./components/WhatsAppButton";
import { playSwitchSound, playSubmitSound } from "./utils/audio";

// Memory storage cache as a safe fallback for environments where localStorage is blocked / restricted (e.g., cross-origin iframes)
const memoryStorage: Record<string, string> = {};

const safeGetItem = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch (e) {
    return memoryStorage[key] || null;
  }
};

const safeSetItem = (key: string, value: string): void => {
  try {
    localStorage.setItem(key, value);
  } catch (e) {
    memoryStorage[key] = value;
  }
};

const safeParseJson = (key: string, fallback: any): any => {
  const saved = safeGetItem(key);
  if (!saved) return fallback;
  try {
    return JSON.parse(saved);
  } catch (e) {
    return fallback;
  }
};

export default function App() {
  // 1. Mock Test Selector State
  const [selectedTestId, setSelectedTestId] = useState<number>(() => {
    return parseInt(safeGetItem("ielts_selected_test_id") || "1", 10) || 1;
  });

  // 2. Core Persistent States from safeStorage and Supabase
  const { 
    user, 
    candidateName, 
    setCandidateName, 
    saveScore, 
    fetchScores, 
    saveProgress, 
    fetchProgress,
    signOut
  } = useSupabase();
  const [mode, setMode] = useState<"dashboard" | "instructions" | "exam" | "results">("dashboard");
  const [activeModule, setActiveModule] = useState<"reading" | "writing" | "listening" | "speaking" | "submission-desk" | "full-mock" | null>(null);

  const [dynamicTestData, setDynamicTestData] = useState<Record<number, { passages: any[]; questions: any[] }>>({});

  useEffect(() => {
    let isMounted = true;
    
    // Unnecessary fetch fix: do NOT fetch full test data on initial dashboard load or when not in reading/full-mock
    if (mode === "dashboard" || !activeModule || (activeModule !== "reading" && activeModule !== "full-mock")) {
      return;
    }

    // If questions are already loaded in state, no need to refetch
    if (dynamicTestData[selectedTestId]?.questions?.length > 0) {
      return;
    }

    const loadTest = async () => {
      try {
        let token = "";
        try {
          const { data: sessionData } = await supabase.auth.getSession();
          token = sessionData?.session?.access_token || "";
        } catch (e) {}

        const headers: Record<string, string> = { "Accept": "application/json" };
        if (token) {
          headers["Authorization"] = `Bearer ${token}`;
        }

        const res = await fetch(`/api/reading-test/${selectedTestId}`, { headers });
        if (res.status === 401 || res.status === 403) {
          if (isMounted && selectedTestId > 1) {
            setMode("dashboard");
            setActiveModule(null);
          }
          return;
        }

        if (res.ok) {
          const data = await res.json();
          if (isMounted && data.questions) {
            setDynamicTestData(prev => ({
              ...prev,
              [selectedTestId]: {
                passages: data.passages || [],
                questions: data.questions || []
              }
            }));
          }
        }
      } catch (err) {
        console.warn(`[Reading Test] Dynamic fetch error for test ${selectedTestId}:`, err);
      }
    };

    loadTest();

    return () => {
      isMounted = false;
    };
  }, [selectedTestId, mode, activeModule, dynamicTestData]);

  const currentTestData = dynamicTestData[selectedTestId] || getTestData(selectedTestId);
  const { passages, questions } = currentTestData;
  const [answers, setAnswers] = useState<Record<string, string>>(() => {
    return safeParseJson("ielts_answers_v2", {});
  });
  const [flags, setFlags] = useState<Record<string, boolean>>(() => {
    return safeParseJson("ielts_flags_v2", {});
  });
  const [highlights, setHighlights] = useState<any[]>(() => {
    return safeParseJson("ielts_highlights_v2", []);
  });
  
  const [timeLeftRecord, setTimeLeftRecord] = useState<Record<number, number>>(() => {
    const raw = safeParseJson("ielts_time_left_record", { 1: 3600, 2: 3600, 3: 3600, 4: 3600, 5: 3600, 6: 3600, 7: 3600, 8: 3600, 9: 3600, 10: 3600 });
    const clean: Record<number, number> = {};
    Object.entries(raw || {}).forEach(([k, v]) => {
      const id = Number(k);
      const val = Number(v);
      if (!isNaN(id)) {
        // Reading test duration is strictly 60 minutes (3600s) everywhere
        clean[id] = (val <= 0 || val === 1800) ? 3600 : val;
      }
    });
    return Object.keys(clean).length > 0 ? clean : { 1: 3600, 2: 3600, 3: 3600, 4: 3600, 5: 3600, 6: 3600, 7: 3600, 8: 3600, 9: 3600, 10: 3600 };
  });
  const [listeningTimeLeftRecord, setListeningTimeLeftRecord] = useState<Record<number, number>>(() => {
    const raw = safeParseJson("ielts_listening_time_left_record", null);
    const defaults: Record<number, number> = {
      1: getListeningTestDuration(1),
      2: getListeningTestDuration(2),
      3: getListeningTestDuration(3),
      4: getListeningTestDuration(4),
      5: getListeningTestDuration(5),
      6: getListeningTestDuration(6),
      7: getListeningTestDuration(7),
      8: getListeningTestDuration(8),
      9: getListeningTestDuration(9),
      10: getListeningTestDuration(10)
    };
    if (!raw) return defaults;
    const clean: Record<number, number> = {};
    Object.entries(raw).forEach(([k, v]) => {
      const id = Number(k);
      const val = Number(v);
      if (!isNaN(id)) {
        // If old legacy 1800 or 3600 (from reading) was stored or val is > 2400 or invalid, upgrade to exact audio duration + 2 min extra
        clean[id] = (val <= 0 || val === 1800 || val === 3600 || val > 2400) ? getListeningTestDuration(id) : val;
      }
    });
    return { ...defaults, ...clean };
  });
  const [examEndTimestampRecord, setExamEndTimestampRecord] = useState<Record<string, number>>(() => {
    return safeParseJson("ielts_exam_end_timestamps", {});
  });
  const [isSubmittedRecord, setIsSubmittedRecord] = useState<Record<number, boolean>>(() => {
    return safeParseJson("ielts_is_submitted_record", { 1: false, 2: false });
  });
  const [listeningIsSubmittedRecord, setListeningIsSubmittedRecord] = useState<Record<number, boolean>>(() => {
    return safeParseJson("ielts_listening_is_submitted_record", { 1: false, 2: false });
  });
  const [elapsedTimeRecord, setElapsedTimeRecord] = useState<Record<number, number>>(() => {
    return safeParseJson("ielts_elapsed_seconds_record", { 1: 0, 2: 0 });
  });
  const [isSimulatedRecord, setIsSimulatedRecord] = useState<Record<number, boolean>>(() => {
    return safeParseJson("ielts_is_simulated_record", { 1: false, 2: false });
  });

  const [reviewModeSource, setReviewModeSource] = useState<"full-mock" | null>(() => {
    return safeParseJson("ielts_review_mode_source", null);
  });

  const isSubmitted = activeModule === "listening"
    ? (listeningIsSubmittedRecord[selectedTestId] ?? false)
    : (isSubmittedRecord[selectedTestId] ?? false);

  const setIsSubmitted = (val: any) => {
    if (activeModule === "listening") {
      setListeningIsSubmittedRecord((prev) => {
        const current = prev[selectedTestId] ?? false;
        const nextVal = typeof val === "function" ? val(current) : val;
        return { ...prev, [selectedTestId]: nextVal };
      });
    } else {
      setIsSubmittedRecord((prev) => {
        const current = prev[selectedTestId] ?? false;
        const nextVal = typeof val === "function" ? val(current) : val;
        return { ...prev, [selectedTestId]: nextVal };
      });
    }
  };

  const isSimulated = isSimulatedRecord[selectedTestId] ?? false;
  const setIsSimulated = (val: any) => {
    setIsSimulatedRecord((prev) => {
      const current = prev[selectedTestId] ?? false;
      const nextVal = typeof val === "function" ? val(current) : val;
      return { ...prev, [selectedTestId]: nextVal };
    });
  };

  // Lifted and modal UI states
  const [fontSize, setFontSize] = useState<number>(18);
  const [showNotesModal, setShowNotesModal] = useState<boolean>(false);
  const [showReviewModal, setShowReviewModal] = useState<boolean>(false);
  const [showOptionsModal, setShowOptionsModal] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState<boolean>(false);

  const toggleFullscreen = () => {
    if (!isFullscreen) {
      setIsFullscreen(true);
      if (document.documentElement && typeof document.documentElement.requestFullscreen === "function") {
        document.documentElement.requestFullscreen()
          .then(() => {
            setIsNativeFullscreen(true);
          })
          .catch((err) => {
            console.warn("Native fullscreen request failed (safe fallback active):", err.message);
            setIsNativeFullscreen(false);
          });
      }
    } else {
      setIsFullscreen(false);
      setIsNativeFullscreen(false);
      if (document.fullscreenElement && typeof document.exitFullscreen === "function") {
        document.exitFullscreen().catch((err) => {
          console.warn("Native exit fullscreen failed:", err.message);
        });
      }
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      const isNative = !!document.fullscreenElement;
      setIsNativeFullscreen(isNative);
      if (!isNative && isFullscreen) {
        setIsFullscreen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isFullscreen) {
        setIsFullscreen(false);
        setIsNativeFullscreen(false);
        if (document.fullscreenElement && typeof document.exitFullscreen === "function") {
          document.exitFullscreen().catch(() => {});
        }
      }
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isFullscreen]);

  const startMock24hSession = (folderId: number) => {
    const existingKey = `ielts_24h_mock_${folderId}_start`;
    if (!safeGetItem(existingKey)) {
      safeSetItem(existingKey, Date.now().toString());
    }
  };

  const elapsedTimeInSeconds = elapsedTimeRecord[selectedTestId] ?? 0;
  const setElapsedTimeInSeconds = (val: any) => {
    setElapsedTimeRecord((prev) => {
      const current = prev[selectedTestId] ?? 0;
      const nextVal = typeof val === "function" ? val(current) : val;
      return { ...prev, [selectedTestId]: nextVal };
    });
  };

  // Adapters for active sub-components
  const activeAnswers = (() => {
    const active: Record<number, string> = {};
    questions.forEach((q) => {
      active[q.id] = answers[`${selectedTestId}_${q.id}`] || "";
    });
    return active;
  })();

  const handleSetAnswers = (val: any) => {
    setAnswers((prev) => {
      const next = { ...prev };
      const currentActive: Record<number, string> = {};
      questions.forEach((q) => {
        currentActive[q.id] = prev[`${selectedTestId}_${q.id}`] || "";
      });
      const updated = typeof val === "function" ? val(currentActive) : val;
      Object.keys(updated).forEach((qId) => {
        next[`${selectedTestId}_${qId}`] = updated[parseInt(qId, 10)];
      });
      return next;
    });
  };

  const activeFlags = (() => {
    const active: Record<number, boolean> = {};
    questions.forEach((q) => {
      active[q.id] = flags[`${selectedTestId}_${q.id}`] || false;
    });
    return active;
  })();

  const handleSetFlags = (val: any) => {
    setFlags((prev) => {
      const next = { ...prev };
      const currentActive: Record<number, boolean> = {};
      questions.forEach((q) => {
        currentActive[q.id] = prev[`${selectedTestId}_${q.id}`] || false;
      });
      const updated = typeof val === "function" ? val(currentActive) : val;
      Object.keys(updated).forEach((qId) => {
        next[`${selectedTestId}_${qId}`] = updated[parseInt(qId, 10)];
      });
      return next;
    });
  };

  const activeHighlights = highlights.filter((h) => h.testId === selectedTestId);
  const handleSetHighlights = (val: any) => {
    setHighlights((prev) => {
      const currentActive = prev.filter((h) => h.testId === selectedTestId);
      const updated = typeof val === "function" ? val(currentActive) : val;
      const filtered = prev.filter((h) => h.testId !== selectedTestId);
      const updatedWithId = updated.map((h: any) => ({ ...h, testId: selectedTestId }));
      return [...filtered, ...updatedWithId];
    });
  };

  // Question-side highlights state and adapter
  const [qHighlights, setQHighlights] = useState<any[]>(() => {
    return safeParseJson("ielts_q_highlights_v2", []);
  });

  const activeQHighlights = qHighlights.filter((qh) => qh.testId === selectedTestId);
  const handleSetQHighlights = (val: any) => {
    setQHighlights((prev) => {
      const currentActive = prev.filter((qh) => qh.testId === selectedTestId);
      const updated = typeof val === "function" ? val(currentActive) : val;
      const filtered = prev.filter((qh) => qh.testId !== selectedTestId);
      const updatedWithId = updated.map((qh: any) => ({ ...qh, testId: selectedTestId }));
      return [...filtered, ...updatedWithId];
    });
  };

  // Drag-resizable split divider state & handlers
  const [passageWidth, setPassageWidth] = useState<number>(50); // percentage, default 50%
  const isDraggingRef = useRef(false);
  const [isDesktop, setIsDesktop] = useState(() => typeof window !== "undefined" ? window.innerWidth >= 1024 : true);

  useEffect(() => {
    const handleResize = () => {
      setIsDesktop(window.innerWidth >= 1024);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    isDraggingRef.current = true;
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
    document.body.style.cursor = "col-resize";
    document.body.classList.add("select-none");
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDraggingRef.current) return;
    const container = document.getElementById("main-split-container");
    if (container) {
      const rect = container.getBoundingClientRect();
      const relativeX = e.clientX - rect.left;
      const percentage = (relativeX / rect.width) * 100;
      const clamped = Math.max(25, Math.min(75, percentage));
      setPassageWidth(clamped);
    }
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
    document.removeEventListener("mousemove", handleMouseMove);
    document.removeEventListener("mouseup", handleMouseUp);
    document.body.style.cursor = "";
    document.body.classList.remove("select-none");
  };

  useEffect(() => {
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, []);

  const [historicalScores, setHistoricalScores] = useState<any[]>(() => {
    const val = safeParseJson("ielts_history_scores", []);
    return Array.isArray(val) ? val : [];
  });
  const [darkMode, setDarkMode] = useState(() => {
    return safeGetItem("ielts_dark_mode") === "true";
  });

  // Check if App is being rendered inside a nested iframe of the same app
  const isNestedIframe = (() => {
    if (typeof window !== "undefined" && window.self !== window.parent) {
      try {
        if (window.parent.document.getElementById("app-root-wrapper")) {
          return true;
        }
      } catch (e) {
        // Cross-origin iframe parent (e.g. AI Studio preview host wrapper) - allowed
      }
    }
    return false;
  })();

  // 3. Transient UI states
  const [isFullMockMode, setIsFullMockMode] = useState<boolean>(false);
  const [fullMockScores, setFullMockScores] = useState<{
    readingScore?: { correct: number; total: number; band: string; perc: number };
    listeningScore?: { correct: number; total: number; band: string; perc: number };
    writingScore?: { task1Band: number; task2Band: number; overallBand: string };
  }>({});

  const timeLeft = activeModule === "listening"
    ? ((listeningTimeLeftRecord[selectedTestId] !== undefined && listeningTimeLeftRecord[selectedTestId] >= 0 && listeningTimeLeftRecord[selectedTestId] <= 2400 && listeningTimeLeftRecord[selectedTestId] !== 1800 && listeningTimeLeftRecord[selectedTestId] !== 3600)
        ? listeningTimeLeftRecord[selectedTestId]
        : getListeningTestDuration(selectedTestId))
    : (timeLeftRecord[selectedTestId] !== undefined && timeLeftRecord[selectedTestId] >= 0 && timeLeftRecord[selectedTestId] !== 1800
        ? timeLeftRecord[selectedTestId]
        : 3600);

  const setTimeLeft = (val: any) => {
    if (activeModule === "listening") {
      setListeningTimeLeftRecord((prev) => {
        const cur = prev[selectedTestId];
        const current = (cur !== undefined && cur >= 0 && cur <= 2400 && cur !== 1800 && cur !== 3600) ? cur : getListeningTestDuration(selectedTestId);
        const nextVal = typeof val === "function" ? val(current) : val;
        return { ...prev, [selectedTestId]: Math.max(0, nextVal) };
      });
    } else {
      setTimeLeftRecord((prev) => {
        const cur = prev[selectedTestId];
        const current = (cur !== undefined && cur >= 0 && cur !== 1800) ? cur : 3600;
        const nextVal = typeof val === "function" ? val(current) : val;
        return { ...prev, [selectedTestId]: Math.max(0, nextVal) };
      });
    }
  };

  const [activePassageIdx, setActivePassageIdx] = useState(0);
  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);
  const [focusMode, setFocusMode] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [showReadingReportModal, setShowReadingReportModal] = useState(false);
  const [selectedEvidenceQuestionId, setSelectedEvidenceQuestionId] = useState<number | null>(null);
  const hasSavedReadingMistakesRef = useRef<Record<string, boolean>>({});

  // 4. Write updates back to safeStorage on state changes
  useEffect(() => {
    safeSetItem("ielts_selected_test_id", selectedTestId.toString());
  }, [selectedTestId]);

  useEffect(() => {
    safeSetItem("ielts_candidate_name", candidateName);
  }, [candidateName]);

  useEffect(() => {
    safeSetItem("ielts_mode", mode);
  }, [mode]);

  useEffect(() => {
    safeSetItem("ielts_answers_v2", JSON.stringify(answers));
  }, [answers]);

  useEffect(() => {
    safeSetItem("ielts_flags_v2", JSON.stringify(flags));
  }, [flags]);

  useEffect(() => {
    safeSetItem("ielts_highlights_v2", JSON.stringify(highlights));
  }, [highlights]);

  useEffect(() => {
    safeSetItem("ielts_q_highlights_v2", JSON.stringify(qHighlights));
  }, [qHighlights]);

  useEffect(() => {
    safeSetItem("ielts_time_left_record", JSON.stringify(timeLeftRecord));
  }, [timeLeftRecord]);

  useEffect(() => {
    safeSetItem("ielts_listening_time_left_record", JSON.stringify(listeningTimeLeftRecord));
  }, [listeningTimeLeftRecord]);

  useEffect(() => {
    safeSetItem("ielts_exam_end_timestamps", JSON.stringify(examEndTimestampRecord));
  }, [examEndTimestampRecord]);

  useEffect(() => {
    safeSetItem("ielts_is_submitted_record", JSON.stringify(isSubmittedRecord));
  }, [isSubmittedRecord]);

  useEffect(() => {
    safeSetItem("ielts_listening_is_submitted_record", JSON.stringify(listeningIsSubmittedRecord));
  }, [listeningIsSubmittedRecord]);

  useEffect(() => {
    safeSetItem("ielts_is_simulated_record", JSON.stringify(isSimulatedRecord));
  }, [isSimulatedRecord]);

  useEffect(() => {
    safeSetItem("ielts_elapsed_seconds_record", JSON.stringify(elapsedTimeRecord));
  }, [elapsedTimeRecord]);

  useEffect(() => {
    safeSetItem("ielts_history_scores", JSON.stringify(historicalScores));
  }, [historicalScores]);

  useEffect(() => {
    safeSetItem("ielts_dark_mode", darkMode ? "true" : "false");
  }, [darkMode]);

  useEffect(() => {
    safeSetItem("ielts_active_module", activeModule || "");
  }, [activeModule]);

  // 4. Dark Mode standard dynamic class hydration
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  // Supabase Synchronization Effects
  // 1. Sync historical scores on login (reads from Supabase first for signed-in users)
  useEffect(() => {
    let active = true;
    const syncOnLogin = async () => {
      if (user && !user.isAnonymous) {
        try {
          const cloudScores = await fetchScores();
          if (!active) return;
          // Set signed-in user's scores directly from Supabase mock_results
          setHistoricalScores(cloudScores);
        } catch (error) {
          console.error("Error fetching scores from Supabase on login:", error);
        }
      } else {
        // Fall back to localStorage only when there is no signed-in user
        try {
          const localScoresStr = localStorage.getItem("ielts_local_scores") || "[]";
          const parsed = JSON.parse(localScoresStr);
          if (active) setHistoricalScores(parsed);
        } catch (e) {
          if (active) setHistoricalScores([]);
        }
      }
    };
    
    syncOnLogin();
    return () => {
      active = false;
    };
  }, [user]);

  // 2. Sync active test progress on login
  useEffect(() => {
    let active = true;
    const syncProgressOnLogin = async () => {
      if (user && selectedTestId) {
        try {
          // Sync Reading progress explicitly
          const readingProgress = await fetchProgress(selectedTestId, "individual", "reading");
          if (!active) return;
          if (readingProgress) {
            setAnswers((prev) => {
              const merged = { ...prev };
              Object.entries(readingProgress.answers).forEach(([key, val]) => {
                merged[key] = val;
              });
              return merged;
            });
            setFlags((prev) => {
              const merged = { ...prev };
              Object.entries(readingProgress.flags).forEach(([key, val]) => {
                merged[key] = val;
              });
              return merged;
            });
            setHighlights((prev) => {
              const filtered = prev.filter(h => h.testId !== selectedTestId);
              return [...filtered, ...readingProgress.highlights];
            });
            setQHighlights((prev) => {
              const filtered = prev.filter(h => h.testId !== selectedTestId);
              return [...filtered, ...readingProgress.qHighlights];
            });
            setTimeLeftRecord((prev) => ({
              ...prev,
              [selectedTestId]: (readingProgress.timeLeft && readingProgress.timeLeft > 0 && readingProgress.timeLeft !== 1800)
                ? readingProgress.timeLeft
                : 3600
            }));
            setIsSubmittedRecord((prev) => ({
              ...prev,
              [selectedTestId]: readingProgress.isSubmitted
            }));
            setElapsedTimeRecord((prev) => ({
              ...prev,
              [selectedTestId]: readingProgress.elapsedTime
            }));
            setIsSimulatedRecord((prev) => ({
              ...prev,
              [selectedTestId]: readingProgress.isSimulated
            }));
          }

          // Sync Listening progress separately
          const listeningProgress = await fetchProgress(selectedTestId, "individual", "listening");
          if (!active) return;
          if (listeningProgress) {
            setListeningTimeLeftRecord((prev) => ({
              ...prev,
              [selectedTestId]: (listeningProgress.timeLeft && listeningProgress.timeLeft > 0 && listeningProgress.timeLeft <= 2400 && listeningProgress.timeLeft !== 1800 && listeningProgress.timeLeft !== 3600)
                ? listeningProgress.timeLeft
                : getListeningTestDuration(selectedTestId)
            }));
            if (typeof listeningProgress.isSubmitted === "boolean") {
              setListeningIsSubmittedRecord((prev) => ({
                ...prev,
                [selectedTestId]: listeningProgress.isSubmitted
              }));
            }
          }
        } catch (error) {
          console.error("Error syncing progress on login:", error);
        }
      }
    };
    
    syncProgressOnLogin();
    return () => {
      active = false;
    };
  }, [user, selectedTestId]);

  // 3. Debounced autosave progress to Firestore
  useEffect(() => {
    if (!user) return;
    
    const activeTestAnswers: Record<string, string> = {};
    const activeTestFlags: Record<string, boolean> = {};
    
    Object.entries(answers).forEach(([key, val]) => {
      if (key.startsWith(`${selectedTestId}_`)) {
        activeTestAnswers[key] = val as string;
      }
    });
    Object.entries(flags).forEach(([key, val]) => {
      if (key.startsWith(`${selectedTestId}_`)) {
        activeTestFlags[key] = val as boolean;
      }
    });
    
    const progress = {
      testId: selectedTestId,
      module: "reading",
      attemptType: (isFullMockMode ? "full_mock" : "individual") as "individual" | "full_mock",
      answers: activeTestAnswers,
      flags: activeTestFlags,
      highlights: highlights.filter(h => h.testId === selectedTestId),
      qHighlights: qHighlights.filter(h => h.testId === selectedTestId),
      timeLeft: timeLeftRecord[selectedTestId] ?? 3600,
      elapsedTime: elapsedTimeRecord[selectedTestId] ?? 0,
      isSubmitted: isSubmittedRecord[selectedTestId] ?? false,
      isSimulated: isSimulatedRecord[selectedTestId] ?? false
    };

    const delayDebounce = setTimeout(() => {
      saveProgress(progress).catch(err => console.error("Error autosaving progress to cloud:", err));
    }, 4000);

    return () => clearTimeout(delayDebounce);
  }, [
    user,
    selectedTestId,
    answers,
    flags,
    highlights,
    qHighlights,
    timeLeftRecord,
    elapsedTimeRecord,
    isSubmittedRecord,
    isSimulatedRecord
  ]);

  // 5. Timer countdown loop while in exam mode (continuous, unpauseable per IELTS specifications)
  useEffect(() => {
    if (mode !== "exam" || isSubmitted || !activeModule) return;

    const testKey = `${activeModule}_${selectedTestId}`;
    const totalDuration = activeModule === "listening" ? getListeningTestDuration(selectedTestId) : 3600;
    
    // Ensure an end timestamp exists
    let endTime = examEndTimestampRecord[testKey];
    if (!endTime || endTime <= Date.now()) {
      const curRemaining = activeModule === "listening"
        ? (listeningTimeLeftRecord[selectedTestId] ?? totalDuration)
        : (timeLeftRecord[selectedTestId] ?? totalDuration);

      if (curRemaining > 0 && curRemaining <= totalDuration) {
        endTime = Date.now() + curRemaining * 1000;
      } else {
        endTime = Date.now() + totalDuration * 1000;
      }
      setExamEndTimestampRecord((prev) => ({ ...prev, [testKey]: endTime }));
    }

    const timer = setInterval(() => {
      const now = Date.now();
      const currentEndTime = examEndTimestampRecord[testKey] || endTime;
      const calculatedRemaining = Math.max(0, Math.ceil((currentEndTime - now) / 1000));

      if (calculatedRemaining <= 0) {
        clearInterval(timer);
        setTimeLeft(0);
        // Forced submit on time expiration
        if (activeModule === "reading") {
          handleDirectSubmit(true);
        } else if (activeModule === "listening") {
          setIsSubmitted(true);
        }
      } else {
        setTimeLeft(calculatedRemaining);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [mode, isSubmitted, selectedTestId, activeModule, examEndTimestampRecord]);

  // Synchronized navigation actions to prevent circular update loops and infinite re-renders
  const handleSelectPassage = (passageIdx: number) => {
    setActivePassageIdx(passageIdx);
    if (passageIdx === 0) {
      setActiveQuestionIdx(0);
    } else if (passageIdx === 1) {
      setActiveQuestionIdx(13);
    } else if (passageIdx === 2) {
      setActiveQuestionIdx(26);
    }
    playSwitchSound();
  };

  const handleSelectQuestion = (questionIdx: number) => {
    setActiveQuestionIdx(questionIdx);
    const questionNumber = questionIdx + 1;
    if (questionNumber >= 1 && questionNumber <= 13) {
      setActivePassageIdx(0);
    } else if (questionNumber >= 14 && questionNumber <= 26) {
      setActivePassageIdx(1);
    } else if (questionNumber >= 27 && questionNumber <= 40) {
      setActivePassageIdx(2);
    }
    playSwitchSound();
  };

  // Count how many questions have answers supplied
  const countAnswered = () => {
    let count = 0;
    questions.forEach((q) => {
      if ((activeAnswers[q.id] || "").trim().length > 0) {
        count++;
      }
    });
    return count;
  };

  const getBandScoreStr = (correct: number) => {
    if (correct >= 39) return "9.0";
    if (correct >= 37) return "8.5";
    if (correct >= 35) return "8.0";
    if (correct >= 33) return "7.5";
    if (correct >= 30) return "7.0";
    if (correct >= 27) return "6.5";
    if (correct >= 23) return "6.0";
    if (correct >= 19) return "5.5";
    if (correct >= 15) return "5.0";
    if (correct >= 13) return "4.5";
    if (correct >= 10) return "4.0";
    if (correct >= 8) return "3.5";
    if (correct >= 6) return "3.0";
    if (correct >= 4) return "2.5";
    if (correct >= 2) return "2.0";
    if (correct >= 1) return "1.0";
    return "0.0";
  };

  // Submission executor
  const handleDirectSubmit = async (forcedByTimer = false) => {
    setShowSubmitConfirm(false);
    playSubmitSound();
    
    // Submit answers to server-side authenticated scoring endpoint
    let correct = 0;
    let totalPossible = questions.length || 40;
    let bandValue = "0.0";
    let percentage = 0;
    let serverScoredQuestions: any[] = [];
    let serverEvaluation: any = null;

    try {
      let token = "";
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        token = sessionData?.session?.access_token || "";
      } catch (e) {}

      const headers: Record<string, string> = {
        "Content-Type": "application/json"
      };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`/api/reading-test/${selectedTestId}/submit`, {
        method: "POST",
        headers,
        body: JSON.stringify({ answers: activeAnswers })
      });

      if (res.ok) {
        const data = await res.json();
        correct = data.correct;
        totalPossible = data.total;
        bandValue = data.band;
        percentage = data.percentage;
        serverScoredQuestions = data.scoredQuestions || [];
        serverEvaluation = data.evaluation || null;

        // Update state with scored questions (containing explanations, evidence, correct answers)
        if (data.scoredQuestions && data.scoredQuestions.length > 0) {
          setDynamicTestData(prev => ({
            ...prev,
            [selectedTestId]: {
              passages: data.passages || prev[selectedTestId]?.passages || [],
              questions: data.scoredQuestions
            }
          }));
        }
      } else {
        totalPossible = questions.length || 40;
        bandValue = getBandScoreStr(correct);
        percentage = Math.round((correct / totalPossible) * 100);
      }
    } catch (err) {
      console.error("[Reading Submit] Server scoring error:", err);
      totalPossible = questions.length || 40;
      bandValue = getBandScoreStr(correct);
      percentage = Math.round((correct / totalPossible) * 100);
    }
    const dateStr = new Date().toLocaleDateString() + " " + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const submissionIso = new Date().toISOString();

    const newScoreLog = {
      date: dateStr,
      correct,
      band: bandValue,
      perc: percentage,
      testName: `IELTS Academic - Reading Practice Test ${selectedTestId}`,
      testId: selectedTestId || 1,
      attemptType: isFullMockMode ? "full_mock" as const : "individual" as const,
    };

    setHistoricalScores((prev) => [newScoreLog, ...prev]);

    // Ensure reading test creates an attempt row in test_attempts (user_id, module='reading', test_id, band, score, submitted_at)
    if (user && user.uid && !user.isAnonymous) {
      try {
        supabase
          .from("test_attempts")
          .insert({
            user_id: user.uid,
            test_id: selectedTestId || 1,
            attempt_type: isFullMockMode ? "full_mock" : "individual",
            module: "reading",
            status: "submitted",
            score: correct,
            band: String(bandValue),
            submitted_at: submissionIso
          })
          .then(({ error: attErr }) => {
            if (attErr) console.warn("[Reading Submit] test_attempts direct insert notice:", attErr);
          })
          .catch((e) => console.warn("[Reading Submit] test_attempts insert catch:", e));
      } catch (e) {
        console.warn("[Reading Submit] test_attempts error:", e);
      }

      saveScore(newScoreLog).catch(e => console.error("Cloud save score error:", e));
    }

    // Additive hook for Mistake Bank: Record wrong reading answers in background (one-time guard per submission)
    try {
      const testKey = String(selectedTestId || 1);
      if (!hasSavedReadingMistakesRef.current[testKey]) {
        hasSavedReadingMistakesRef.current[testKey] = true;

        const readingQuestions = serverScoredQuestions.length > 0 
          ? serverScoredQuestions 
          : (currentTestData?.questions || []);
        const wrongReadingMistakes: any[] = [];
        readingQuestions.forEach((q: any) => {
          const evalItem = serverEvaluation ? serverEvaluation[q.id] : null;
          const isCorrect = evalItem ? Boolean(evalItem.isCorrect) : false;
          const uAns = String(evalItem?.userAnswer !== undefined ? evalItem.userAnswer : (activeAnswers[q.id] || "")).trim();
          const cAns = String(evalItem?.correctAnswer || q.correctAnswer || "").trim();

          if (!isCorrect && cAns) {
            wrongReadingMistakes.push({
              questionNo: String(q.id),
              prompt: String(q.question || q.prompt || `Reading Question ${q.id}`).slice(0, 500),
              userAnswer: uAns || "Unanswered (Skipped)",
              correctAnswer: cAns,
              topicTag: q.type || null
            });
          }
        });

        if (wrongReadingMistakes.length > 0) {
          let userToken = "";
          try {
            const authRaw = safeGetItem("sb-khglrnxrjregrqjlcwib-auth-token") || safeGetItem("supabase.auth.token");
            if (authRaw) {
              const parsed = JSON.parse(authRaw);
              userToken = parsed?.access_token || parsed?.currentSession?.access_token || "";
            }
          } catch (_) {}

          if (!userToken && typeof window !== "undefined") {
            try {
              const raw = localStorage.getItem("sb-khglrnxrjregrqjlcwib-auth-token") || localStorage.getItem("supabase.auth.token");
              if (raw) {
                const parsed = JSON.parse(raw);
                userToken = parsed?.access_token || parsed?.currentSession?.access_token || "";
              }
            } catch (_) {}
          }

          if (!userToken) {
            try {
              const { data: sData } = await supabase.auth.getSession();
              userToken = sData?.session?.access_token || "";
            } catch (_) {}
          }

          fetch("/api/mistake-bank/save", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(userToken ? { Authorization: `Bearer ${userToken}` } : {})
            },
            body: JSON.stringify({
              module: "reading",
              testId: selectedTestId || 1,
              testName: `Reading Test ${selectedTestId || 1}`,
              mistakes: wrongReadingMistakes,
              userId: user?.id || (user as any)?.uid || "",
              userEmail: user?.email || ""
            })
          }).catch(err => console.warn("[Mistake Bank] Reading background save note:", err));
        }
      }
    } catch (_) {}

    const rObj = {
      correct,
      total: totalPossible,
      band: bandValue,
      perc: percentage,
      status: "Done",
      submittedAt: Date.now(),
      answers: { ...activeAnswers },
      scoredQuestions: (currentTestData?.questions || [])
    };

    // Save reading answers to localStorage explicitly
    try {
      safeSetItem(`ielts_reading_answers_${selectedTestId}`, JSON.stringify(activeAnswers));
    } catch (e) {}

    // Always persist reading score into folder test record
    try {
      const existingRaw = safeGetItem(`ielts_full_mock_score_${selectedTestId}`);
      let existingObj: any = {};
      if (existingRaw) {
        try { existingObj = JSON.parse(existingRaw); } catch(e) {}
      }
      const updatedMockScore = {
        ...existingObj,
        ...fullMockScores,
        readingScore: rObj,
        reading: rObj,
        testId: selectedTestId
      };
      setFullMockScores(updatedMockScore);
      safeSetItem(`ielts_full_mock_score_${selectedTestId}`, JSON.stringify(updatedMockScore));
    } catch (e) {}

    setIsSubmitted(true);
    setIsSubmittedRecord(prev => ({ ...prev, [selectedTestId]: true }));

    if (isFullMockMode) {
      setMode("full-mock-reading-submitted");
    } else {
      setShowReadingReportModal(true);
    }
  };

  const handleSimulateSubmit = () => {
    setShowSubmitConfirm(false);

    // Determine random authentic score
    const targetCorrectCount = Math.floor(Math.random() * 9) + 25; // 25 to 33 correct answers (Bands 6.0 - 7.5)
    const blankCount = Math.floor(Math.random() * 4) + 2; // 2 to 5 blank answers
    
    // Shuffle copy of questions
    const shuffledQs = [...questions].sort(() => Math.random() - 0.5);
    
    const correctIds = new Set(shuffledQs.slice(0, targetCorrectCount).map(q => q.id));
    const blankIds = new Set(shuffledQs.slice(targetCorrectCount, targetCorrectCount + blankCount).map(q => q.id));
    
    setAnswers((prev) => {
      const next = { ...prev };
      questions.forEach((q) => {
        const key = `${selectedTestId}_${q.id}`;
        if (correctIds.has(q.id)) {
          next[key] = q.correctAnswer;
        } else if (blankIds.has(q.id)) {
          next[key] = "";
        } else {
          // Put a wrong answer
          if (q.type === "TFNG") {
            next[key] = q.correctAnswer === "TRUE" ? "FALSE" : "TRUE";
          } else if (q.type === "MULTIPLE_CHOICE") {
            const wrongOptions = ["A", "B", "C", "D"].filter(opt => opt !== q.correctAnswer);
            next[key] = wrongOptions[Math.floor(Math.random() * wrongOptions.length)];
          } else {
            next[key] = "Synonym distraction";
          }
        }
      });
      return next;
    });

    setIsSimulated(true);
    const randomElapsed = Math.floor(Math.random() * 1200) + 2200; // 2200 to 3400 seconds
    setElapsedTimeInSeconds(randomElapsed);
    setIsSubmitted(true);

    const bandValue = getBandScoreStr(targetCorrectCount);
    const percentage = Math.round((targetCorrectCount / questions.length) * 100);
    const dateStr = new Date().toLocaleDateString() + " " + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + " (Simulated)";

    const newScoreLog = {
      date: dateStr,
      correct: targetCorrectCount,
      band: bandValue,
      perc: percentage,
      testName: `IELTS Academic - Reading Practice Test ${selectedTestId} (Simulated)`,
    };

    setHistoricalScores((prev) => [newScoreLog, ...prev]);
    if (user && user.uid && !user.isAnonymous) {
      try {
        supabase
          .from("test_attempts")
          .insert({
            user_id: user.uid,
            test_id: selectedTestId || 1,
            attempt_type: isFullMockMode ? "full_mock" : "individual",
            module: "reading",
            status: "submitted",
            score: targetCorrectCount,
            band: String(bandValue),
            submitted_at: new Date().toISOString()
          })
          .catch(e => console.warn(e));
      } catch (e) {}

      saveScore(newScoreLog).catch(e => console.error("Cloud save score error:", e));
    }
    if (isFullMockMode) {
      setMode("full-mock-reading-submitted");
    } else {
      setShowReadingReportModal(true);
    }
  };

  const handleRetake = () => {
    // Clear responses for the active test
    setAnswers((prev) => {
      const next = { ...prev };
      questions.forEach((q) => {
        delete next[`${selectedTestId}_${q.id}`];
      });
      return next;
    });
    setFlags((prev) => {
      const next = { ...prev };
      questions.forEach((q) => {
        delete next[`${selectedTestId}_${q.id}`];
      });
      return next;
    });
    setHighlights((prev) => prev.filter((h) => h.testId !== selectedTestId));
    setQHighlights((prev) => prev.filter((h) => h.testId !== selectedTestId));
    setExamEndTimestampRecord((prev) => {
      const next = { ...prev };
      delete next[`reading_${selectedTestId}`];
      delete next[`listening_${selectedTestId}`];
      return next;
    });
    setTimeLeftRecord((prev) => ({ ...prev, [selectedTestId]: 3600 }));
    setListeningTimeLeftRecord((prev) => ({ ...prev, [selectedTestId]: getListeningTestDuration(selectedTestId) }));
    hasSavedReadingMistakesRef.current[String(selectedTestId)] = false;
    setIsSubmitted(false);
    setIsSimulated(false);
    setElapsedTimeInSeconds(0);
    setActivePassageIdx(0);
    setActiveQuestionIdx(0);
    setFocusMode(false);
    setShowReadingReportModal(false);
    setMode("dashboard");
    setActiveModule(null);
  };

  const handleGoBackToMenu = () => {
    setShowReadingReportModal(false);
    setActivePassageIdx(0);
    setActiveQuestionIdx(0);
    setFocusMode(false);
    setReviewModeSource(null);
    try { safeSetItem("ielts_review_mode_source", "null"); } catch (e) {}

    // Go back to main dashboard
    setMode("dashboard");
    setActiveModule(null);
  };

  return (
    <div className={`bg-stone-50 ${mode === "exam" && activeModule === "reading" ? "h-screen overflow-hidden" : "min-h-screen"} flex flex-col dark:bg-stone-900 transition-colors duration-200 ${darkMode ? "dark" : ""} ${isFullscreen && !isNativeFullscreen ? "simulated-fullscreen" : ""}`} id="app-root-wrapper">
      
      {/* 1. LOBBY VIEW (UNIVERSAL MASTER DASHBOARD) */}
      {activeModule === null && (
        <Dashboard
          candidateName={candidateName}
          setCandidateName={setCandidateName}
          onSelectModule={(module, testId) => {
            setSelectedTestId(testId);
            
            const checkIsCompleted = (modType: string, tId: number): boolean => {
              try {
                if (modType === "reading") {
                  if (isSubmittedRecord && isSubmittedRecord[tId]) return true;
                  const subRecRaw = safeGetItem("ielts_is_submitted_record");
                  if (subRecRaw) {
                    const parsedRec = JSON.parse(subRecRaw);
                    if (parsedRec && parsedRec[tId]) return true;
                  }
                } else if (modType === "listening") {
                  if (listeningIsSubmittedRecord && listeningIsSubmittedRecord[tId]) return true;
                  const subRecRaw = safeGetItem("ielts_listening_is_submitted_record");
                  if (subRecRaw) {
                    const parsedRec = JSON.parse(subRecRaw);
                    if (parsedRec && parsedRec[tId]) return true;
                  }
                }
                const fullMockRaw = safeGetItem(`ielts_full_mock_score_${tId}`);
                if (fullMockRaw) {
                  const parsed = JSON.parse(fullMockRaw);
                  if (modType === "full") {
                    if (parsed.isFullyDone || parsed.overallBand || (parsed.listeningScore && parsed.readingScore && parsed.writingScore)) return true;
                  } else if (modType === "listening") {
                    if (parsed.listeningScore || parsed.listening) return true;
                  } else if (modType === "reading") {
                    if (parsed.readingScore || parsed.reading) return true;
                  } else if (modType === "writing") {
                    if (parsed.writingScore || parsed.writing) return true;
                  }
                }
                if (modType === "writing") {
                  const writingSub = safeGetItem(`ielts_writing_submission_${tId}`);
                  if (writingSub) return true;
                }
                const localScoresRaw = safeGetItem("ielts_local_scores");
                if (localScoresRaw) {
                  const scoresArr = JSON.parse(localScoresRaw);
                  if (Array.isArray(scoresArr)) {
                    const found = scoresArr.some((s: any) => {
                      if (!s || !s.testName) return false;
                      const name = String(s.testName).toLowerCase();
                      if (modType === "listening") return name.includes("listening") && (name.includes(`${tId}`) || name.includes(`#${tId}`));
                      if (modType === "reading") return name.includes("reading") && (name.includes(`${tId}`) || name.includes(`#${tId}`));
                      if (modType === "writing") return name.includes("writing") && (name.includes(`${tId}`) || name.includes(`#${tId}`));
                      if (modType === "speaking") return name.includes("speaking") && (name.includes(`${tId}`) || name.includes(`#${tId}`));
                      return false;
                    });
                    if (found) return true;
                  }
                }
              } catch (e) {
                console.error("Error checking test completion:", e);
              }
              return false;
            };

            if (module === "full-mock") {
              const isDone = checkIsCompleted("full", testId);
              if (isDone) {
                setIsFullMockMode(true);
                const saved = safeGetItem(`ielts_full_mock_score_${testId}`);
                let loadedScores: any = {};
                if (saved) {
                  try { loadedScores = JSON.parse(saved); } catch (e) {}
                }
                setFullMockScores(loadedScores);
                setActiveModule("full-mock");
                setMode("full-mock-results");
                return;
              }

              setIsFullMockMode(true);
              startMock24hSession(testId);
              setFullMockScores({});
              setIsSubmitted(false);
              setIsSubmittedRecord(prev => ({ ...prev, [testId]: false }));
              setListeningIsSubmittedRecord(prev => ({ ...prev, [testId]: false }));
              setAnswers(prev => {
                const next = { ...prev };
                questions.forEach((q) => {
                  delete next[`${testId}_${q.id}`];
                });
                return next;
              });
              setListeningTimeLeftRecord(prev => ({ ...prev, [testId]: getListeningTestDuration(testId) }));
              setTimeLeftRecord(prev => ({ ...prev, [testId]: 3600 }));
              setActiveModule("listening");
              setMode("instructions");
            } else if (module === "full-mock-results" || module === "full-mock-report") {
              setIsFullMockMode(true);
              const saved = safeGetItem(`ielts_full_mock_score_${testId}`);
              let loadedScores: any = {};
              if (saved) {
                try {
                  loadedScores = JSON.parse(saved);
                } catch (e) {}
              }
              if (!loadedScores || !loadedScores.isFullyDone) {
                try {
                  const historyRaw = safeGetItem("ielts_full_mock_history");
                  if (historyRaw) {
                    const history = JSON.parse(historyRaw);
                    const found = history.find((item: any) => item.testId === testId);
                    if (found && found.scores) {
                      loadedScores = found.scores;
                    }
                  }
                } catch (e) {}
              }
              if (!loadedScores || Object.keys(loadedScores).length === 0) {
                loadedScores = fullMockScores || {};
              }
              setFullMockScores(loadedScores);
              setActiveModule("full-mock");
              setMode("full-mock-results");
            } else {
              setIsFullMockMode(false);
              setActiveModule(module as any);
              const isDone = checkIsCompleted(module, testId);
              if (isDone) {
                setIsSubmitted(true);
                if (module === "listening") {
                  setListeningIsSubmittedRecord(prev => ({ ...prev, [testId]: true }));
                } else {
                  setIsSubmittedRecord(prev => ({ ...prev, [testId]: true }));
                }
                setMode("exam");
                if (module === "reading") {
                  setShowReadingReportModal(true);
                }
              } else {
                setIsSubmitted(false);
                if (module === "listening") {
                  setListeningIsSubmittedRecord(prev => ({ ...prev, [testId]: false }));
                  setListeningTimeLeftRecord(prev => {
                    const current = prev[testId];
                    if (!current || current === 1800 || current === 3600 || current > 2400) {
                      return { ...prev, [testId]: getListeningTestDuration(testId) };
                    }
                    return prev;
                  });
                } else if (module === "reading") {
                  setIsSubmittedRecord(prev => ({ ...prev, [testId]: false }));
                  setTimeLeftRecord(prev => {
                    const current = prev[testId];
                    if (!current || current === 1800) {
                      return { ...prev, [testId]: 3600 };
                    }
                    return prev;
                  });
                }
                if (module === "listening" || module === "reading" || module === "writing") {
                  setMode("instructions");
                } else {
                  setMode("exam");
                }
              }
            }
          }}
          historicalScores={historicalScores}
          totalHighlightsCount={activeHighlights.length}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          selectedTestId={selectedTestId}
          setSelectedTestId={setSelectedTestId}
          isFullscreen={isFullscreen}
          toggleFullscreen={toggleFullscreen}
        />
      )}

      {/* 2. WRITING MODULE PANEL */}
      {activeModule === "writing" && mode === "exam" && (
        <WritingPanel
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          isFullscreen={isFullscreen}
          toggleFullscreen={toggleFullscreen}
          onOptionsClick={() => setShowOptionsModal(true)}
          onGoBack={handleGoBackToMenu}
          selectedTestId={selectedTestId}
          isFullMockMode={isFullMockMode}
          onFinishFullMock={(writingScores) => {
            const savedLocalRaw = safeGetItem(`ielts_full_mock_score_${selectedTestId}`);
            let localData: any = {};
            if (savedLocalRaw) {
              try { localData = JSON.parse(savedLocalRaw); } catch(e) {}
            }

            const listeningData = fullMockScores.listeningScore || fullMockScores.listening || localData.listeningScore || localData.listening || null;
            const readingData = fullMockScores.readingScore || fullMockScores.reading || localData.readingScore || localData.reading || null;

            const dateStamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
            const randomDigits = Math.floor(100000 + Math.random() * 900000);
            const examId = localData.examId || `PTC-EXAM-${dateStamp}-${randomDigits}`;

            const completeFullScores = {
              listeningScore: listeningData,
              listening: listeningData,
              readingScore: readingData,
              reading: readingData,
              writingScore: writingScores,
              writing: writingScores,
              isFullyDone: true,
              examId,
              testId: selectedTestId
            };

            setFullMockScores(completeFullScores);

            try {
              safeSetItem(`ielts_full_mock_score_${selectedTestId}`, JSON.stringify(completeFullScores));
              
              const historyKey = "ielts_full_mock_history";
              const existingRaw = safeGetItem(historyKey) || "[]";
              const existing = JSON.parse(existingRaw);
              const filtered = existing.filter((item: any) => item.testId !== selectedTestId);
              const newRecord = {
                testId: selectedTestId,
                examId,
                date: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }),
                scores: completeFullScores
              };
              safeSetItem(historyKey, JSON.stringify([newRecord, ...filtered]));
            } catch (e) {
              console.warn("Error persisting full mock score:", e);
            }

            setActiveModule("full-mock");
            setMode("full-mock-results");
          }}
        />
      )}

      {/* 3. LISTENING MODULE PANEL */}
      {activeModule === "listening" && mode === "exam" && (
        <ListeningPanel
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          isFullscreen={isFullscreen}
          toggleFullscreen={toggleFullscreen}
          selectedTestId={selectedTestId}
          timeLeft={timeLeft}
          setTimeLeft={setTimeLeft}
          onNotesClick={() => setShowNotesModal(true)}
          onReviewClick={() => setShowReviewModal(true)}
          onOptionsClick={() => setShowOptionsModal(true)}
          isSubmitted={isSubmitted}
          setIsSubmitted={setIsSubmitted}
          setHistoricalScores={setHistoricalScores}
          candidateName={candidateName}
          onGoBack={handleGoBackToMenu}
          onOpenPricing={handleGoBackToMenu}
          onSelectTestId={(id) => setSelectedTestId(id)}
          isFullMockMode={isFullMockMode}
          onProceedToReading={(scores) => {
            const nextFull = {
              ...fullMockScores,
              listeningScore: scores,
              listening: scores,
              testId: selectedTestId
            };
            setFullMockScores(nextFull);
            try {
              safeSetItem(`ielts_full_mock_score_${selectedTestId}`, JSON.stringify(nextFull));
            } catch (e) {}

            setIsSubmitted(false);
            setIsSubmittedRecord(prev => ({ ...prev, [selectedTestId]: false }));
            setAnswers(prev => {
              const next = { ...prev };
              questions.forEach((q) => {
                delete next[`${selectedTestId}_${q.id}`];
              });
              return next;
            });
            setTimeLeftRecord(prev => ({ ...prev, [selectedTestId]: 3600 }));
            setActiveModule("reading");
            setMode("instructions");
          }}
          onViewResults={() => {
            if (isFullMockMode || reviewModeSource === "full-mock" || Boolean(fullMockScores?.listeningScore || fullMockScores?.readingScore)) {
              setMode("full-mock-results");
            } else {
              setMode("results");
            }
          }}
        />
      )}

      {/* 4. SPEAKING MODULE PANEL */}
      {activeModule === "speaking" && (
        <SpeakingPanel
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          candidateName={candidateName}
          onGoBack={handleGoBackToMenu}
          selectedTestId={selectedTestId}
          onOptionsClick={() => setShowOptionsModal(true)}
        />
      )}

      {/* 4b. DOCUMENT SUBMISSION & VALIDATION DESK PANEL */}
      {activeModule === "submission-desk" && (
        <SubmissionDeskPanel
          darkMode={darkMode}
          onGoBack={handleGoBackToMenu}
        />
      )}

      {/* 5. INSTRUCTIONS SCREEN (READING, LISTENING & WRITING) */}
      {mode === "instructions" && (activeModule === "reading" || activeModule === "listening" || activeModule === "writing") && (
        <InstructionScreen
          candidateName={candidateName || "Candidate Academic 01"}
          setCandidateName={setCandidateName}
          activeModule={activeModule}
          isFullMockMode={isFullMockMode}
          selectedTestId={selectedTestId}
          onConfirm={() => {
            if (activeModule === "listening") {
              const cur = listeningTimeLeftRecord[selectedTestId];
              const lDur = (cur !== undefined && cur > 0 && cur <= 2400 && cur !== 1800 && cur !== 3600) ? cur : getListeningTestDuration(selectedTestId);
              const endT = Date.now() + lDur * 1000;
              setExamEndTimestampRecord(prev => ({ ...prev, [`listening_${selectedTestId}`]: endT }));
              setListeningTimeLeftRecord(prev => ({
                ...prev,
                [selectedTestId]: lDur
              }));
              setListeningIsSubmittedRecord(prev => ({
                ...prev,
                [selectedTestId]: false
              }));
            } else if (activeModule === "reading") {
              const cur = timeLeftRecord[selectedTestId];
              const rDur = (cur !== undefined && cur > 0 && cur !== 1800) ? cur : 3600;
              const endT = Date.now() + rDur * 1000;
              setExamEndTimestampRecord(prev => ({ ...prev, [`reading_${selectedTestId}`]: endT }));
              setTimeLeftRecord(prev => ({
                ...prev,
                [selectedTestId]: rDur
              }));
              setIsSubmittedRecord(prev => ({
                ...prev,
                [selectedTestId]: false
              }));
            }
            setMode("exam");
          }}
          onCancel={handleGoBackToMenu}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
        />
      )}

      {/* 6. SIMULATED SPLIT-SCREEN EXAM ENGINE (READING STAGE Only) */}
      {mode === "exam" && activeModule === "reading" && (
        <>
          <Navbar
            activePassage={activePassageIdx}
            setActivePassage={handleSelectPassage}
            timeLeft={timeLeft}
            setTimeLeft={setTimeLeft}
            isSubmitted={isSubmitted}
            onSubmit={() => setShowSubmitConfirm(true)}
            darkMode={darkMode}
            setDarkMode={setDarkMode}
            totalAnswered={countAnswered()}
            totalQuestions={questions.length}
            onViewResults={() => {
              if (reviewModeSource === "full-mock" || isFullMockMode || Boolean(fullMockScores?.listeningScore || fullMockScores?.readingScore)) {
                setMode("full-mock-results");
              } else {
                setShowReadingReportModal(true);
              }
            }}
            onBackToMenu={handleGoBackToMenu}
            candidateName={candidateName}
            onNotesClick={() => setShowNotesModal(true)}
            onReviewClick={() => setShowReviewModal(true)}
            onOptionsClick={() => setShowOptionsModal(true)}
            isFullscreen={isFullscreen}
            toggleFullscreen={toggleFullscreen}
          />

          {/* Part Heading Instruction Banner spanning 100% width */}
          <div className="bg-stone-100 dark:bg-stone-950 border-b border-stone-250 dark:border-stone-850 px-6 py-2.5 flex flex-col justify-center shrink-0">
            <div className="max-w-[1600px] mx-auto w-full">
              <h2 className="text-base font-bold text-stone-800 dark:text-stone-200">
                Part {activePassageIdx + 1}
              </h2>
              <p className="text-xs text-stone-600 dark:text-stone-400 mt-0.5">
                You should spend about 20 minutes on Questions {activePassageIdx === 0 ? "1–13" : activePassageIdx === 1 ? "14–26" : "27–40"}, which are based on Reading Passage {activePassageIdx + 1} below.
              </p>
            </div>
          </div>

          {/* Core split panel */}
          <main id="main-split-container" className="flex-1 overflow-hidden relative flex flex-col lg:flex-row w-full select-text">
            
            {/* Split A: Reading Passage Panel */}
            <div
              className="h-full flex flex-col"
              style={{
                width: focusMode ? "100%" : (isDesktop ? `${passageWidth}%` : "100%"),
              }}
            >
              <PassagePanel
                passages={passages}
                activePassageIdx={activePassageIdx}
                highlights={activeHighlights}
                setHighlights={handleSetHighlights}
                focusMode={focusMode}
                setFocusMode={setFocusMode}
                isSubmitted={isSubmitted}
                onSelectEvidence={(qId) => setSelectedEvidenceQuestionId(qId)}
                evidenceQuestions={questions.filter((q) => q.passage === activePassageIdx + 1)}
                questions={questions}
                answers={activeAnswers}
                setAnswers={handleSetAnswers}
                qHighlights={activeQHighlights}
                fontSize={fontSize}
              />
            </div>

            {/* Resizable Divider/Splitter */}
            {!focusMode && isDesktop && (
              <div
                onMouseDown={handleMouseDown}
                className="w-1 cursor-col-resize h-full bg-stone-200 dark:bg-stone-850 hover:bg-[#002147] dark:hover:bg-amber-500 transition-colors duration-200 relative group flex items-center justify-center shrink-0 z-20"
                id="resizable-splitter"
                title="Drag to resize panels"
              >
                {/* Drag Handle Indicator */}
                <div className="absolute top-1/2 -translate-y-1/2 w-4 h-8 flex items-center justify-center bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-md shadow-sm opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-30">
                  <div className="flex space-x-0.5">
                    <span className="w-0.5 h-3 bg-stone-400 dark:bg-stone-600 rounded-full" />
                    <span className="w-0.5 h-3 bg-stone-400 dark:bg-stone-600 rounded-full" />
                  </div>
                </div>
              </div>
            )}

            {/* Split B: Question Submission cards Panel */}
            {!focusMode && (
              <div
                className="h-full border-t border-stone-200 dark:border-stone-800 lg:border-t-0 flex flex-col"
                style={{
                  width: isDesktop ? `${100 - passageWidth}%` : "100%",
                }}
              >
                <QuestionPanel
                  questions={questions}
                  passages={passages}
                  activeQuestionIdx={activeQuestionIdx}
                  setActiveQuestionIdx={handleSelectQuestion}
                  activePassageIdx={activePassageIdx}
                  answers={activeAnswers}
                  setAnswers={handleSetAnswers}
                  isSubmitted={isSubmitted}
                  qHighlights={activeQHighlights}
                  setQHighlights={handleSetQHighlights}
                  fontSize={fontSize}
                />
              </div>
            )}
          </main>

          {/* Bottom Grid Navigators strip info */}
          <QuestionNav
            questions={questions}
            activeQuestionIdx={activeQuestionIdx}
            setActiveQuestionIdx={handleSelectQuestion}
            answers={activeAnswers}
            isSubmitted={isSubmitted}
            activePassageIdx={activePassageIdx}
            onSelectPassage={handleSelectPassage}
          />
        </>
      )}

      {/* 7. RESULTS PERFORMANCE BLUEPRINT VIEW (READING STAGE Only) */}
      {mode === "results" && activeModule === "reading" && !isFullMockMode && isSubmitted && !selectedEvidenceQuestionId && (
        <ResultsPanel
          passages={passages}
          questions={questions}
          answers={activeAnswers}
          onReviewMode={() => {
            // Keep Submitted = true, reopen exam view to inspect correct explanations
            setActiveQuestionIdx(0);
            setActivePassageIdx(0);
            setMode("exam");
          }}
          onRetake={handleRetake}
          elapsedTimeInSeconds={elapsedTimeInSeconds}
          isSimulated={isSimulated}
          onBackToMenu={handleGoBackToMenu}
        />
      )}

      {/* 7a. FULL MOCK READING SUBMITTED INTERMEDIATE SCREEN */}
      {mode === "full-mock-reading-submitted" && (
        <div className="min-h-screen bg-stone-50 dark:bg-stone-950 flex items-center justify-center p-6 text-left font-sans" id="full-mock-reading-finish-screen">
          <div className="max-w-xl w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-8 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-stone-150 dark:border-stone-800 pb-4">
              <button
                onClick={handleGoBackToMenu}
                className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-750 text-stone-700 dark:text-stone-300 text-xs font-mono font-bold transition cursor-pointer border border-stone-200 dark:border-stone-700"
                id="reading-go-to-menu-btn"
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
                  Part 2 Completed
                </span>
                <h2 className="font-serif text-2xl font-black text-stone-900 dark:text-stone-100">
                  Reading Test Submitted
                </h2>
              </div>
            </div>

            <div className="p-4 bg-stone-50 dark:bg-stone-950 rounded-2xl border border-stone-200/60 dark:border-stone-800 space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-stone-200/40 dark:border-stone-800">
                <span className="text-stone-500 font-mono text-[10px] uppercase">Part 1 - Listening:</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono uppercase">Submitted</span>
              </div>
              <div className="flex justify-between py-1 border-b border-stone-200/40 dark:border-stone-800">
                <span className="text-stone-500 font-mono text-[10px] uppercase">Part 2 - Reading:</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono uppercase">Submitted</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-stone-500 font-mono text-[10px] uppercase">Part 3 - Writing:</span>
                <span className="font-bold text-amber-600 dark:text-amber-400 font-mono uppercase">Next Up</span>
              </div>
            </div>

            <p className="text-xs text-stone-500 dark:text-stone-400 font-serif leading-relaxed">
              Your reading responses have been stored securely. Click below to continue directly to <strong>Writing Tasks 1 & 2</strong> (Part 3).
            </p>

            <button
              onClick={() => {
                setIsSubmitted(false);
                setIsSubmittedRecord(prev => ({ ...prev, [selectedTestId]: false }));
                setActiveModule("writing");
                setMode("instructions");
              }}
              className="w-full py-4 bg-gradient-to-r from-blue-700 to-indigo-700 hover:from-blue-800 hover:to-indigo-800 text-white font-mono text-xs font-bold uppercase tracking-wider rounded-xl transition shadow-lg flex items-center justify-center space-x-2 cursor-pointer"
              id="continue-to-writing-btn"
            >
              <span>Continue with Writing</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* 7b. FULL MOCK TEST COMPLETE SCORE CARD RESULTS VIEW */}
      {(mode === "full-mock-results" || (mode === "results" && (isFullMockMode || reviewModeSource === "full-mock" || Boolean(fullMockScores?.listeningScore || fullMockScores?.readingScore)))) && (
        <ResultsPanel
          passages={passages}
          questions={questions}
          answers={activeAnswers}
          isFullMock={true}
          fullMockScores={fullMockScores}
          selectedTestId={selectedTestId}
          candidateName={candidateName}
          onReviewListening={() => {
            setReviewModeSource("full-mock");
            try { safeSetItem("ielts_review_mode_source", JSON.stringify("full-mock")); } catch (e) {}
            setIsFullMockMode(false);
            setListeningIsSubmittedRecord(prev => ({ ...prev, [selectedTestId]: true }));
            setIsSubmitted(true);
            setActiveModule("listening");
            setMode("exam");
          }}
          onReviewReading={() => {
            setReviewModeSource("full-mock");
            try { safeSetItem("ielts_review_mode_source", JSON.stringify("full-mock")); } catch (e) {}
            setIsFullMockMode(false);
            try {
              const savedR = safeGetItem(`ielts_reading_answers_${selectedTestId}`);
              if (savedR) {
                const parsed = JSON.parse(savedR);
                if (parsed && typeof parsed === "object") {
                  setAnswers(prev => {
                    const next = { ...prev };
                    Object.entries(parsed).forEach(([qId, val]) => {
                      next[`${selectedTestId}_${qId}`] = String(val);
                    });
                    return next;
                  });
                }
              }
            } catch (e) {}
            setIsSubmittedRecord(prev => ({ ...prev, [selectedTestId]: true }));
            setIsSubmitted(true);
            setActiveModule("reading");
            setMode("exam");
          }}
          onRetake={() => {
            setReviewModeSource(null);
            try { safeSetItem("ielts_review_mode_source", "null"); } catch (e) {}
            setIsFullMockMode(false);
            handleRetake();
          }}
          onBackToMenu={() => {
            setReviewModeSource(null);
            try { safeSetItem("ielts_review_mode_source", "null"); } catch (e) {}
            handleGoBackToMenu();
          }}
        />
      )}

      {/* 7c. SINGLE-MODULE RESULTS VIEW FALLBACK (prevents any blank/white screen if mode === 'results') */}
      {mode === "results" && !isFullMockMode && reviewModeSource !== "full-mock" && !Boolean(fullMockScores?.listeningScore || fullMockScores?.readingScore) && (
        <ResultsPanel
          passages={passages}
          questions={questions}
          answers={activeAnswers}
          isFullMock={false}
          moduleName={activeModule === "listening" ? "listening" : "reading"}
          selectedTestId={selectedTestId}
          candidateName={candidateName}
          onReviewMode={() => {
            setActiveQuestionIdx(0);
            setActivePassageIdx(0);
            setMode("exam");
          }}
          onRetake={handleRetake}
          elapsedTimeInSeconds={elapsedTimeInSeconds}
          isSimulated={isSimulated}
          onBackToMenu={handleGoBackToMenu}
        />
      )}

      {/* CONFIRMATION SUBMIT DIALOG */}
      {showSubmitConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs select-none">
          <div className="max-w-md w-full rounded-2xl bg-white p-6 dark:bg-stone-900 border border-stone-250 dark:border-stone-800 shadow-2xl space-y-5">
            <div className="flex items-start space-x-3">
              <div className="rounded-full bg-amber-100 p-2 text-[#002147] dark:bg-amber-950/45 dark:text-amber-400 shrink-0">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h4 className="font-serif text-lg font-bold text-stone-900 dark:text-stone-50">
                  Ready to Submit Answers?
                </h4>
                <p className="text-xs text-stone-500 leading-relaxed dark:text-stone-400">
                  You have completed <strong>{countAnswered()}</strong> out of <strong>{questions.length}</strong> questions. Once confirmed, your answers will be evaluated and can no longer be revised.
                </p>
              </div>
            </div>

            <div className="flex justify-end space-x-2.5 pt-2">
              <button
                onClick={() => setShowSubmitConfirm(false)}
                className="rounded-lg border border-stone-200 hover:bg-stone-50 text-xs font-semibold px-4 py-2 text-stone-700 dark:border-stone-750 dark:hover:bg-stone-800 dark:text-stone-300 transition"
              >
                Cancel Review
              </button>
              <button
                onClick={() => handleDirectSubmit(false)}
                className="rounded-lg bg-[#002147] hover:bg-[#00142b] text-white text-xs font-bold px-5 py-2 transition shadow-md border border-[#002147] uppercase font-mono tracking-wider cursor-pointer"
                id="modal-confirm-submit-btn"
              >
                Confirm Submission
              </button>
            </div>
          </div>
        </div>
      )}

      {/* OVERLAY MODAL C: SECTION 15 INTERACTIVE QUESTION POPUP */}
      {selectedEvidenceQuestionId !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs select-none"
          onClick={() => setSelectedEvidenceQuestionId(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-4 text-xs animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            {(() => {
              const q = questions.find((item) => item.id === selectedEvidenceQuestionId);
              if (!q) return null;
              const userAns = (activeAnswers[q.id] || "").trim();
              const isCorrectAtReview = userAns.toLowerCase() === q.correctAnswer.toLowerCase();

              return (
                <>
                  <div className="flex items-center justify-between border-b pb-2 dark:border-stone-800">
                    <div>
                      <span className="text-[10px] font-mono tracking-wider uppercase font-bold text-[#C5A059]">Evidence Marker Profile</span>
                      <h4 className="font-serif text-lg font-black text-stone-900 dark:text-stone-100 italic mt-0.5">
                        Question {q.id} Explanations
                      </h4>
                    </div>
                    <button
                      onClick={() => setSelectedEvidenceQuestionId(null)}
                      className="rounded-full p-1.5 text-stone-400 hover:bg-stone-50 hover:text-stone-600 dark:hover:bg-stone-800 dark:text-stone-500 transition"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="bg-stone-50 dark:bg-stone-950/60 p-3 rounded-lg border border-stone-100 dark:border-stone-800">
                    <span className="text-[9px] font-mono tracking-wider uppercase text-stone-400 block font-bold">Question Prompt Statement</span>
                    <p className="text-stone-700 dark:text-stone-300 font-sans font-medium mt-0.5 leading-relaxed">{q.prompt}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-stone-50 dark:bg-stone-950/30 p-3.5 rounded-lg border border-stone-100 dark:border-stone-850">
                      <span className="text-[9px] font-mono uppercase text-stone-400 block font-bold">Your Response Response</span>
                      <span className={`text-sm font-bold font-mono inline-flex items-center mt-1 uppercase ${isCorrectAtReview ? "text-green-600" : "text-red-500"}`}>
                        {userAns ? (
                          <>
                            {isCorrectAtReview ? <Check className="h-4 w-4 mr-1 text-green-500" /> : <X className="h-4 w-4 mr-1 text-red-500" />}
                            <span>{userAns}</span>
                          </>
                        ) : (
                          <span className="text-stone-400 italic font-sans lowercase">Skipped response</span>
                        )}
                      </span>
                    </div>

                    <div className="bg-stone-50 dark:bg-stone-950/30 p-3.5 rounded-lg border border-stone-100 dark:border-stone-850">
                      <span className="text-[9px] font-mono uppercase text-stone-400 block font-bold">Correct Keys Code</span>
                      <span className="text-sm font-bold font-mono text-green-600 mt-1 block uppercase dark:text-green-400">{q.correctAnswer}</span>
                    </div>
                  </div>

                  <div className="bg-[#002147]/5 p-3.5 rounded-lg border border-[#002147]/15 dark:bg-amber-950/20">
                    <span className="text-[9px] font-mono uppercase text-[#002147] block font-bold dark:text-amber-500 mb-1">Clue Text Evidence</span>
                    <p className="text-stone-600 dark:text-stone-300 italic leading-relaxed">"{q.evidence}"</p>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[9px] font-mono uppercase text-stone-400 block font-bold">Analytical Verification</span>
                    <p className="text-stone-600 dark:text-stone-350 leading-relaxed font-sans">{q.explanation}</p>
                  </div>

                  <div className="pt-3 border-t dark:border-stone-800 flex justify-end">
                    <button
                      onClick={() => setSelectedEvidenceQuestionId(null)}
                      className="rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 dark:bg-stone-800 dark:hover:bg-stone-750 dark:text-stone-300 text-xs font-semibold px-4 py-2 transition"
                    >
                      Dismiss Dialog
                    </button>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* 1. IELTS Options/Settings Modal */}
      {showOptionsModal && (
        <div className="fixed inset-0 z-55 flex items-center justify-center bg-black/55 backdrop-blur-xs select-none p-4" id="ielts-options-modal">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 p-6 shadow-2xl border border-stone-200 dark:border-stone-800 animate-scale-up">
            <div className="flex items-center justify-between border-b border-stone-150 dark:border-stone-800 pb-3.5 mb-5">
              <h3 className="font-serif text-lg font-bold tracking-tight text-stone-900 dark:text-white">
                Options
              </h3>
              <button
                onClick={() => setShowOptionsModal(false)}
                className="text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 transition p-1 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              {/* Submission Button */}
              <button
                onClick={() => {
                  setShowOptionsModal(false);
                  if (isSubmitted) {
                    setMode("results");
                  } else {
                    setShowSubmitConfirm(true);
                  }
                }}
                className="w-full flex items-center justify-between bg-red-600 hover:bg-red-700 text-white font-sans font-bold text-xs px-4 py-3.5 rounded-xl transition cursor-pointer shadow-sm hover:shadow-md animate-fade-in"
              >
                <span className="flex items-center space-x-2.5">
                  <Send className="h-4 w-4 shrink-0" />
                  <span>Go to submission page</span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0" />
              </button>

              {/* Contrast (Theme Toggle) */}
              <button
                onClick={() => {
                  setDarkMode(!darkMode);
                }}
                className="w-full flex items-center justify-between bg-stone-50 hover:bg-stone-100 dark:bg-stone-850 dark:hover:bg-stone-800 border border-stone-200 dark:border-stone-750 font-sans font-semibold text-xs text-stone-800 dark:text-stone-100 px-4 py-3.5 rounded-xl transition cursor-pointer"
              >
                <span className="flex items-center space-x-2.5">
                  <Contrast className="h-4 w-4 shrink-0 text-[#C5A059]" />
                  <span>Contrast ({darkMode ? "Dark Mode" : "Light Mode"})</span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-stone-400" />
              </button>

              {/* Text Size Slider/Cycle */}
              <div className="bg-stone-50 dark:bg-stone-850 border border-stone-200 dark:border-stone-750 p-4 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="flex items-center space-x-2.5 font-sans font-semibold text-xs text-stone-800 dark:text-stone-100">
                    <Type className="h-4 w-4 shrink-0 text-[#C5A059]" />
                    <span>Text size</span>
                  </span>
                  <span className="text-xs font-mono font-bold bg-[#002147]/10 dark:bg-amber-500/10 text-[#002147] dark:text-amber-400 px-2 py-0.5 rounded">
                    {fontSize}px
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5 pt-1">
                  {[16, 18, 20, 22].map((sz) => (
                    <button
                      key={sz}
                      onClick={() => setFontSize(sz)}
                      className={`py-1.5 text-[11px] font-bold rounded-lg border transition cursor-pointer ${
                        fontSize === sz
                          ? "bg-[#002147] border-[#002147] text-white dark:bg-amber-400 dark:border-amber-400 dark:text-stone-950"
                          : "bg-white border-stone-200 hover:border-stone-300 dark:bg-stone-900 dark:border-stone-700 text-stone-600 dark:text-stone-300 dark:hover:border-stone-600"
                      }`}
                    >
                      {sz === 16 ? "Small" : sz === 18 ? "Normal" : sz === 20 ? "Large" : "XL"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Logout Section */}
              <button
                onClick={async () => {
                  setShowOptionsModal(false);
                  await signOut();
                  handleGoBackToMenu();
                }}
                className="w-full flex items-center justify-between bg-stone-100 hover:bg-red-50 dark:bg-stone-850 dark:hover:bg-red-950/40 border border-stone-200 dark:border-stone-750 font-sans font-bold text-xs text-stone-700 hover:text-red-600 dark:text-stone-300 dark:hover:text-red-400 px-4 py-3.5 rounded-xl transition cursor-pointer group"
              >
                <span className="flex items-center space-x-2.5">
                  <LogOut className="h-4 w-4 shrink-0 text-stone-500 group-hover:text-red-600 dark:group-hover:text-red-400" />
                  <span>Logout / Exit Account ({candidateName || (user?.isAnonymous ? "Guest Candidate" : "User")})</span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-stone-400 group-hover:text-red-500" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Study Notes Sidebar/Modal */}
      {showNotesModal && (() => {
        const activePassageNotes = highlights.filter((h) => h.testId === selectedTestId && h.note?.trim());
        const activeQuestionNotes = qHighlights.filter((qh) => qh.testId === selectedTestId && qh.note?.trim());
        const totalNotesCount = activePassageNotes.length + activeQuestionNotes.length;

        return (
          <div className="fixed inset-0 z-55 flex items-center justify-end bg-black/45 backdrop-blur-xs p-0" id="ielts-notes-modal">
            {/* Backdrop close */}
            <div className="absolute inset-0" onClick={() => setShowNotesModal(false)} />
            
            <div className="relative w-full max-w-md h-full bg-stone-50 dark:bg-stone-900 shadow-2xl border-l border-stone-200 dark:border-stone-850 flex flex-col animate-slide-left text-stone-900 dark:text-stone-100">
              {/* Header */}
              <div className="p-5 border-b border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900/60 flex items-center justify-between shrink-0">
                <div className="flex items-center space-x-2">
                  <FileText className="h-5 w-5 text-[#C5A059]" />
                  <div>
                    <h3 className="font-serif text-base font-bold text-stone-900 dark:text-white">Study Notes Catalog</h3>
                    <p className="text-[10px] text-stone-500 font-sans uppercase tracking-wider font-semibold">{totalNotesCount} active note annotations</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowNotesModal(false)}
                  className="text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 transition p-1.5 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {totalNotesCount === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
                    <div className="h-12 w-12 rounded-full bg-stone-100 dark:bg-stone-850 flex items-center justify-center text-stone-400">
                      <FileText className="h-6 w-6" />
                    </div>
                    <p className="text-sm font-semibold text-stone-700 dark:text-stone-300">No notes written yet</p>
                    <p className="text-xs text-stone-400 max-w-xs">Select any word or passage text in the left panel to highlight it and attach custom translation, clues, or analytical annotations.</p>
                  </div>
                ) : (
                  <>
                    {/* Passage Notes section */}
                    {activePassageNotes.length > 0 && (
                      <div className="space-y-3">
                        <h4 className="text-[10px] font-mono font-extrabold uppercase tracking-widest text-[#C5A059] border-b border-stone-200 dark:border-stone-800 pb-1">Passage Highlights Notes</h4>
                        <div className="space-y-2.5">
                          {activePassageNotes.map((note) => (
                            <div 
                              key={note.id} 
                              onClick={() => {
                                // Jump to the note
                                if (note.passageId !== undefined) {
                                  handleSelectPassage(note.passageId - 1);
                                }
                                setShowNotesModal(false);
                                setTimeout(() => {
                                  const el = document.querySelector(`[data-paragraph-id="${note.paragraphId}"]`);
                                  if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
                                }, 150);
                              }}
                              className="group p-3.5 rounded-xl border border-stone-200/80 hover:border-[#C5A059]/55 bg-white dark:bg-stone-950 dark:border-stone-800 dark:hover:border-[#C5A059]/40 transition cursor-pointer shadow-2xs hover:shadow-xs text-left"
                            >
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-[9px] font-mono font-bold bg-[#002147]/10 dark:bg-amber-500/10 text-[#002147] dark:text-amber-400 px-1.5 py-0.5 rounded">
                                  Passage {note.passageId || 1} • Paragraph {note.paragraphId}
                                </span>
                                <ArrowRight className="h-3 w-3 text-stone-300 group-hover:text-[#C5A059] transition-transform group-hover:translate-x-0.5" />
                              </div>
                              <p className="text-xs text-stone-500 font-serif line-clamp-2 italic mb-2 dark:text-stone-400">
                                "{note.text}"
                              </p>
                              <div className="bg-amber-500/[0.04] p-2.5 rounded-lg border border-amber-500/10">
                                <span className="block text-[8px] font-mono font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 mb-0.5">Annotation Note:</span>
                                <p className="text-xs font-serif font-medium leading-relaxed text-stone-800 dark:text-stone-200 whitespace-pre-wrap">{note.note}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Question Notes section */}
                    {activeQuestionNotes.length > 0 && (
                      <div className="space-y-3 pt-2">
                        <h4 className="text-[10px] font-mono font-extrabold uppercase tracking-widest text-[#C5A059] border-b border-stone-200 dark:border-stone-800 pb-1">Question Highlights Notes</h4>
                        <div className="space-y-2.5">
                          {activeQuestionNotes.map((note) => (
                            <div 
                              key={note.id} 
                              onClick={() => {
                                handleSelectQuestion(note.questionId - 1);
                                setShowNotesModal(false);
                                setTimeout(() => {
                                  const el = document.getElementById(`question-card-id-${note.questionId}`);
                                  if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
                                }, 150);
                              }}
                              className="group p-3.5 rounded-xl border border-stone-200/80 hover:border-[#C5A059]/55 bg-white dark:bg-stone-950 dark:border-stone-800 dark:hover:border-[#C5A059]/40 transition cursor-pointer shadow-2xs hover:shadow-xs text-left"
                            >
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-[9px] font-mono font-bold bg-[#002147]/10 dark:bg-amber-500/10 text-[#002147] dark:text-amber-400 px-1.5 py-0.5 rounded">
                                  Question {note.questionId}
                                </span>
                                <ArrowRight className="h-3 w-3 text-stone-300 group-hover:text-[#C5A059] transition-transform group-hover:translate-x-0.5" />
                              </div>
                              <p className="text-xs text-stone-500 font-sans line-clamp-2 italic mb-2 dark:text-stone-400">
                                "{note.text}"
                              </p>
                              <div className="bg-amber-500/[0.04] p-2.5 rounded-lg border border-amber-500/10">
                                <span className="block text-[8px] font-mono font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 mb-0.5">Annotation Note:</span>
                                <p className="text-xs font-serif font-medium leading-relaxed text-stone-800 dark:text-stone-200 whitespace-pre-wrap">{note.note}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* 3. Review Answers Status Modal */}
      {showReviewModal && (() => {
        const totalCount = questions.length;
        const answeredCount = countAnswered();
        const percent = Math.round((answeredCount / totalCount) * 100);

        return (
          <div className="fixed inset-0 z-55 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4" id="ielts-review-modal">
            <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 p-6 shadow-2xl border border-stone-200 dark:border-stone-800 animate-scale-up flex flex-col max-h-[85vh]">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-stone-150 dark:border-stone-800 pb-4 mb-4 shrink-0">
                <div className="flex items-center space-x-2.5">
                  <ClipboardList className="h-5 w-5 text-[#C5A059]" />
                  <div>
                    <h3 className="font-serif text-lg font-bold text-stone-900 dark:text-white">Review Answers Status</h3>
                    <p className="text-xs text-stone-500 dark:text-stone-400">Review status of your 40 reading test answers before submission</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowReviewModal(false)}
                  className="text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 transition p-1.5 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Progress Summary section */}
              <div className="bg-stone-50 dark:bg-stone-950/40 p-4 rounded-xl mb-4 border border-stone-150 dark:border-stone-850 shrink-0 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                <div className="md:col-span-2">
                  <div className="flex justify-between items-center mb-1.5 text-xs font-semibold">
                    <span className="text-stone-700 dark:text-stone-300">Test Completion Progress</span>
                    <span className="font-mono text-stone-900 dark:text-white">{answeredCount} of {totalCount} answered ({percent}%)</span>
                  </div>
                  <div className="w-full bg-stone-200 dark:bg-stone-800 h-2.5 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-full transition-all duration-300" style={{ width: `${percent}%` }} />
                  </div>
                </div>
                <div className="flex justify-end md:justify-end items-center">
                  <button
                    onClick={() => {
                      setShowReviewModal(false);
                      setShowSubmitConfirm(true);
                    }}
                    disabled={isSubmitted}
                    className="w-full md:w-auto bg-[#002147] hover:bg-[#00142b] disabled:bg-stone-200 disabled:text-stone-400 text-white dark:bg-amber-400 dark:hover:bg-amber-500 dark:text-stone-950 font-bold text-xs px-4 py-2.5 rounded-lg transition cursor-pointer"
                  >
                    Submit Test Now
                  </button>
                </div>
              </div>

              {/* Grid Content */}
              <div className="flex-1 overflow-y-auto pr-1">
                <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2.5 p-1">
                  {questions.map((q) => {
                    const ansValue = activeAnswers[q.id];
                    const hasAnswer = ansValue && ansValue.trim().length > 0;
                    const isFlagged = flags[q.id];

                    return (
                      <button
                        key={q.id}
                        onClick={() => {
                          handleSelectQuestion(q.id - 1);
                          setShowReviewModal(false);
                          setTimeout(() => {
                            const el = document.getElementById(`question-card-id-${q.id}`);
                            if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
                          }, 150);
                        }}
                        className={`group relative flex flex-col items-center justify-center p-3 rounded-xl border text-center transition cursor-pointer ${
                          hasAnswer
                            ? "bg-emerald-50/65 border-emerald-300/80 dark:bg-emerald-950/15 dark:border-emerald-900/60"
                            : "bg-white border-stone-200 dark:bg-stone-950 dark:border-stone-850 hover:border-stone-400"
                        }`}
                      >
                        {/* Question number */}
                        <span className="text-[10px] font-mono font-extrabold text-stone-400 dark:text-stone-550 group-hover:text-stone-800 dark:group-hover:text-stone-200 transition">
                          Q.{q.id}
                        </span>

                        {/* Answer badge / state placeholder */}
                        <div className="mt-1 h-5 flex items-center justify-center max-w-full overflow-hidden">
                          {hasAnswer ? (
                            <span className="text-[10px] font-bold font-sans text-emerald-700 dark:text-emerald-400 truncate max-w-full bg-emerald-100/40 dark:bg-emerald-900/30 px-1 py-0.5 rounded">
                              {ansValue}
                            </span>
                          ) : (
                            <span className="text-[9px] text-stone-350 dark:text-stone-700 italic">
                              blank
                            </span>
                          )}
                        </div>

                        {/* Flag Indicator */}
                        {isFlagged && (
                          <span className="absolute top-1 right-1">
                            <Flag className="h-2.5 w-2.5 fill-amber-500 text-amber-500 animate-pulse" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Legend footer */}
              <div className="mt-4 pt-3 border-t border-stone-150 dark:border-stone-800 shrink-0 flex items-center justify-between text-[11px] text-stone-500 dark:text-stone-400">
                <div className="flex space-x-4">
                  <span className="flex items-center"><span className="w-2.5 h-2.5 rounded bg-emerald-100 dark:bg-emerald-950/20 border border-emerald-300 dark:border-emerald-900 mr-1.5" />Answered</span>
                  <span className="flex items-center"><span className="w-2.5 h-2.5 rounded bg-white dark:bg-stone-950 border border-stone-250 dark:border-stone-850 mr-1.5" />Unanswered</span>
                  <span className="flex items-center"><Flag className="h-3 w-3 fill-amber-500 text-amber-500 mr-1.5" />Flagged</span>
                </div>
                <button
                  onClick={() => setShowReviewModal(false)}
                  className="rounded-lg bg-stone-100 hover:bg-stone-250 text-stone-700 dark:bg-stone-800 dark:hover:bg-stone-750 dark:text-stone-300 text-xs font-semibold px-4.5 py-2 transition cursor-pointer"
                >
                  Dismiss Review
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Floating WhatsApp Support Button - Only visible when outside active test */}
      {activeModule === null && <WhatsAppButton />}

      {/* Reading Performance Report Modal */}
      <ReadingReportModal
        isOpen={showReadingReportModal}
        onClose={() => setShowReadingReportModal(false)}
        onGoToMenu={() => {
          setShowReadingReportModal(false);
          handleGoBackToMenu();
        }}
        questions={questions}
        answers={activeAnswers}
        candidateName={candidateName}
        selectedTestId={selectedTestId}
        passages={passages}
      />

    </div>
  );
}
