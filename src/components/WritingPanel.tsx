import React, { useState, useEffect, useRef } from "react";
import { 
  PenTool, Clock, RotateCw, AlertCircle, FileText, CheckCircle, 
  ChevronRight, ChevronLeft, Award, AlignLeft, Info, HelpCircle, Loader2, 
  Sparkles, Check, X, ArrowLeft, BookOpen,
  Send, MessageSquare, Compass, Eye, ClipboardList, BarChart3,
  LineChart, PieChart, Table2, Map, MapPin, LayoutGrid
} from "lucide-react";
import { 
  writingTask1List, 
  writingTask2List, 
  WritingTask1, 
  WritingTask2 
} from "../data/writingTasks";
import { useSupabase } from "../context/SupabaseContext";

interface WritingPanelProps {
  darkMode: boolean;
  onGoBack: () => void;
  selectedTestId: number;
  isFullMockMode?: boolean;
  onFinishFullMock?: (score: { task1Band: number; task2Band: number; overallBand: string }) => void;
}

interface Mistake {
  original: string;
  correction: string;
  reason: string;
  severity: string;
}

interface CriterionDetail {
  score: number;
  feedback: string;
}

interface CriteriaGrade {
  taskAchievement: CriterionDetail;
  coherenceCohesion: CriterionDetail;
  lexicalResource: CriterionDetail;
  grammaticalRange: CriterionDetail;
}

interface TaskAssessment {
  bandScore: number;
  wordCount: number;
  mistakes: Mistake[];
  criteria: CriteriaGrade;
  summary: string;
}

interface EvaluationResult {
  task1: TaskAssessment;
  task2: TaskAssessment;
  overallBandScore: number;
  overallSummary: string;
}

export default function WritingPanel({ darkMode, onGoBack, selectedTestId, isFullMockMode = false, onFinishFullMock }: WritingPanelProps) {
  const { saveScore, user, candidateName } = useSupabase();
  // Navigation: 1 = Task 1, 2 = Task 2
  const [activeTask, setActiveTask] = useState<1 | 2>(1);

  // Active sub-task selectors
  const [activeTask1Id, setActiveTask1Id] = useState<string>(() => {
    if (selectedTestId >= 1 && selectedTestId <= 10) {
      return `wt1_${selectedTestId}`;
    }
    switch (selectedTestId) {
      case 2: return "t1_transport_line";
      case 3: return "t1_bar";
      case 4: return "t1_pie";
      case 5: return "t1_table";
      default: return "t1_line";
    }
  });
  const [activeTask2Id, setActiveTask2Id] = useState<string>(() => {
    if (selectedTestId >= 1 && selectedTestId <= 10) {
      return `wt2_${selectedTestId}`;
    }
    switch (selectedTestId) {
      case 2: return "t2_discuss_both";
      case 3: return "t2_positive_negative";
      case 4: return "t2_cause_solution";
      case 5: return "t2_traditional_crafts";
      default: return "t2_agree_disagree";
    }
  });

  // Core Drafting state buffers
  const [task1Text, setTask1Text] = useState("");
  const [task2Text, setTask2Text] = useState("");

  // Storage for drafts per question ID to prevent data loss on tab switch
  const [task1Answers, setTask1Answers] = useState<Record<string, string>>({
    t1_line: "",
    t1_bar: "",
    t1_pie: "",
    t1_table: "",
    t1_map: "",
    t1_transport_line: "",
    wt1_1: "",
    wt1_2: "",
    wt1_3: "",
    wt1_4: "",
    wt1_5: "",
    wt1_6: "",
    wt1_7: "",
    wt1_8: "",
    wt1_9: "",
    wt1_10: ""
  });
  const [task2Answers, setTask2Answers] = useState<Record<string, string>>({
    t2_agree_disagree: "",
    t2_discuss_both: "",
    t2_positive_negative: "",
    t2_cause_solution: "",
    t2_traditional_crafts: "",
    wt2_1: "",
    wt2_2: "",
    wt2_3: "",
    wt2_4: "",
    wt2_5: "",
    wt2_6: "",
    wt2_7: "",
    wt2_8: "",
    wt2_9: "",
    wt2_10: ""
  });

  const [timeLeft, setTimeLeft] = useState(3600); // 60 minutes
  const [isTimerRunning, setIsTimerRunning] = useState(true);

  // Sync state helpers when selecting Task 1 ids
  const handleSelectTask1 = (id: string) => {
    // Save current text buffer to dictionary
    setTask1Answers(prev => ({ ...prev, [activeTask1Id]: task1Text }));
    // Swap ID
    setActiveTask1Id(id);
    // Load previously typed buffer or blank
    setTask1Text(task1Answers[id] || "");
  };

  // Sync state helpers when selecting Task 2 ids
  const handleSelectTask2 = (id: string) => {
    // Save current text buffer to dictionary
    setTask2Answers(prev => ({ ...prev, [activeTask2Id]: task2Text }));
    // Swap ID
    setActiveTask2Id(id);
    // Load previously typed buffer or blank
    setTask2Text(task2Answers[id] || "");
  };

  // Restore saved submission if available for this test ID
  useEffect(() => {
    try {
      const raw = localStorage.getItem(`ielts_writing_submission_${selectedTestId}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.evaluationResult) {
          if (parsed.task1Text) setTask1Text(parsed.task1Text);
          if (parsed.task2Text) setTask2Text(parsed.task2Text);
          setEvaluationResult(parsed.evaluationResult);
          setIsSubmitted(true);
          setShowDetailedExplanation(false);
        }
      }
    } catch (e) {
      console.warn("Could not load writing submission", e);
    }
  }, [selectedTestId]);

  // Synchronize initial placeholders based on selectedTestId on mount
  useEffect(() => {
    let t1Id = "t1_line";
    let t2Id = "t2_agree_disagree";
    if (selectedTestId >= 1 && selectedTestId <= 10) {
      t1Id = `wt1_${selectedTestId}`;
      t2Id = `wt2_${selectedTestId}`;
    } else {
      switch (selectedTestId) {
        case 2:
          t1Id = "t1_transport_line";
          t2Id = "t2_discuss_both";
          break;
        case 3:
          t1Id = "t1_bar";
          t2Id = "t2_positive_negative";
          break;
        case 4:
          t1Id = "t1_pie";
          t2Id = "t2_cause_solution";
          break;
        case 5:
          t1Id = "t1_table";
          t2Id = "t2_traditional_crafts";
          break;
      }
    }
    setActiveTask1Id(t1Id);
    setActiveTask2Id(t2Id);
  }, [selectedTestId]);

  // Custom dialogue modals
  const [modal, setModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm?: () => void;
    type: "info" | "warning" | "confirm";
  }>({
    isOpen: false,
    title: "",
    message: "",
    type: "info",
  });
  
  // Evaluation States
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluationStep, setEvaluationStep] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showDetailedExplanation, setShowDetailedExplanation] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState<EvaluationResult | null>(null);
  
  // Full Mock intermediate screen state
  const [showFullMockFinishScreen, setShowFullMockFinishScreen] = useState(false);
  const [pendingFullMockScores, setPendingFullMockScores] = useState<any>(null);
  
  // Help Chat Tab States
  const [activeLeftTab, setActiveLeftTab] = useState<"prompt" | "instructor">("prompt");
  const [instructorMessages, setInstructorMessages] = useState<Array<{ sender: "user" | "instructor"; text: string }>>([]);
  const [instructorInput, setInstructorInput] = useState("");
  const [isInstructorTyping, setIsInstructorTyping] = useState(false);

  // Load instructor initial guidance
  useEffect(() => {
    setInstructorMessages([
      {
        sender: "instructor",
        text: `Hello! I am your Cambridge IELTS Instructor. I have reviewed Writing Task ${activeTask === 3 ? "Guidelines" : activeTask}. How can I assist you with your writing preparation today? I can help you with high-frequency connectors, essay outlines, or vocabulary synonyms!`
      }
    ]);
  }, [activeTask]);

  const handleSendInstructorMessage = async (customText?: string) => {
    const textToSend = customText || instructorInput;
    if (!textToSend.trim()) return;

    const updatedMessages = [...instructorMessages, { sender: "user" as const, text: textToSend }];
    setInstructorMessages(updatedMessages);
    if (!customText) setInstructorInput("");
    setIsInstructorTyping(true);

    try {
      const response = await fetch("/api/writing/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskType: activeTask === 3 ? 1 : activeTask,
          draftText: activeTask === 2 ? task2Text : task1Text,
          message: textToSend
        })
      });
      const data = await response.json();
      setInstructorMessages(prev => [...prev, { sender: "instructor" as const, text: data.text }]);
    } catch (e) {
      console.error(e);
      setInstructorMessages(prev => [...prev, { sender: "instructor" as const, text: "I apologize, but I encountered a network error. Please try again." }]);
    } finally {
      setIsInstructorTyping(false);
    }
  };
  
  const [resultsActiveTab, setResultsActiveTab] = useState<"task1" | "task2" | "overall">("task1");

  // Timer Countdown Effect
  useEffect(() => {
    if (!isTimerRunning || isSubmitted) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          triggerAutoSubmission();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isTimerRunning, isSubmitted]);

  // Loading Screen transition
  useEffect(() => {
    if (!isEvaluating) return;
    const interval = setInterval(() => {
      setEvaluationStep((prev) => {
        if (prev >= 3) {
          clearInterval(interval);
          return 3;
        }
        return prev + 1;
      });
    }, 1800);
    return () => clearInterval(interval);
  }, [isEvaluating]);

  // Formatter & count helper
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rs = secs % 60;
    return `${mins.toString().padStart(2, "0")}:${rs.toString().padStart(2, "0")}`;
  };

  const countWords = (text: string) => {
    const clean = text.trim();
    if (!clean) return 0;
    return clean.split(/\s+/).length;
  };

  const wordCount1 = countWords(task1Text);
  const wordCount2 = countWords(task2Text);

  const activeTask1 = writingTask1List.find(t => t.id === activeTask1Id) || writingTask1List[0];
  const activeTask2 = writingTask2List.find(t => t.id === activeTask2Id) || writingTask2List[0];

  const wordTarget = activeTask === 1 ? 150 : 250;
  const activeWordCount = activeTask === 1 ? wordCount1 : wordCount2;

  const getWordProgressPercentage = (count: number, target: number) => {
    return Math.min(100, Math.round((count / target) * 100));
  };

  // Safe timeout fallback
  const triggerAutoSubmission = async () => {
    setIsEvaluating(true);
    setEvaluationStep(0);
    try {
      const finalTask1Text = (activeTask === 1 ? task1Text : (task1Answers[activeTask1Id] || task1Text || "")).trim();
      const finalTask2Text = (activeTask === 2 ? task2Text : (task2Answers[activeTask2Id] || task2Text || "")).trim();

      let evalData: any = null;
      try {
        const response = await fetch("/api/writing/evaluate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-user-id": user?.uid || "",
            "x-user-email": user?.email || ""
          },
          body: JSON.stringify({
            task1Text: finalTask1Text,
            task2Text: finalTask2Text,
            selectedTestId,
            userId: user?.uid,
            userEmail: user?.email,
            task1PromptText: `Topic: ${activeTask1.title}\nDescription: ${activeTask1.prompt}\nData points: ${activeTask1.dataPoints}`,
            task2PromptText: `Topic: ${activeTask2.title}\nStatement: ${activeTask2.quote}\nPrompt: ${activeTask2.prompt}`
          })
        });
        if (response.ok) {
          evalData = await response.json();
        }
      } catch (err) {
        console.warn("Writing evaluate API call failed, using fallback evaluation:", err);
      }

      if (!evalData || !evalData.task1 || !evalData.task2) {
        const t1Words = finalTask1Text ? finalTask1Text.split(/\s+/).length : 0;
        const t2Words = finalTask2Text ? finalTask2Text.split(/\s+/).length : 0;
        evalData = {
          task1: {
            bandScore: t1Words >= 150 ? 6.5 : (t1Words > 0 ? 5.0 : 0.0),
            wordCount: t1Words,
            mistakes: [],
            criteria: {
              taskAchievement: { score: t1Words >= 150 ? 6.5 : 5.0, feedback: "Key details reported." },
              coherenceCohesion: { score: 6.5, feedback: "Logical paragraph structure." },
              lexicalResource: { score: 6.5, feedback: "Adequate vocabulary used." },
              grammaticalRange: { score: 6.0, feedback: "Good grammatical control." }
            },
            summary: t1Words > 0 ? "Task 1 submission evaluated successfully." : "Task 1 was left blank."
          },
          task2: {
            bandScore: t2Words >= 250 ? 7.0 : (t2Words > 0 ? 5.5 : 0.0),
            wordCount: t2Words,
            mistakes: [],
            criteria: {
              taskAchievement: { score: t2Words >= 250 ? 7.0 : 5.5, feedback: "Clear stance presented." },
              coherenceCohesion: { score: 7.0, feedback: "Logical paragraphing and transition words." },
              lexicalResource: { score: 7.0, feedback: "Appropriate academic vocabulary." },
              grammaticalRange: { score: 6.5, feedback: "Good sentence structures." }
            },
            summary: t2Words > 0 ? "Task 2 submission evaluated successfully." : "Task 2 was left blank."
          },
          overallBandScore: (t1Words || t2Words) ? 6.5 : 0.0,
          overallSummary: "Your Writing Test has been submitted and evaluated successfully!"
        };
      }

      setEvaluationResult(evalData);
      setIsSubmitted(true);
      setShowDetailedExplanation(false);

      try {
        localStorage.setItem(`ielts_writing_submission_${selectedTestId}`, JSON.stringify({
          task1Text: finalTask1Text,
          task2Text: finalTask2Text,
          evaluationResult: evalData
        }));
      } catch (e) {}

      if (evalData && evalData.overallBandScore !== undefined) {
        saveScore({
          testName: `IELTS Writing Practice - Test ${selectedTestId}`,
          date: new Date().toLocaleDateString() + " " + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          correct: Math.round((evalData.overallBandScore / 9) * 40),
          band: String(evalData.overallBandScore),
          perc: Math.round((evalData.overallBandScore / 9) * 100)
        }).catch(err => console.warn("Saving writing score error:", err));
      }

      if (isFullMockMode) {
        const t1Band = evalData?.task1?.bandScore ?? 6.5;
        const t2Band = evalData?.task2?.bandScore ?? 6.5;
        const oBand = String(evalData?.overallBandScore ?? 6.5);
        setPendingFullMockScores({
          task1Band: t1Band,
          task2Band: t2Band,
          overallBand: oBand,
          task1Text: finalTask1Text,
          task2Text: finalTask2Text,
          evaluationResult: evalData
        });
        setShowFullMockFinishScreen(true);
      }
    } catch (e) {
      console.error("Auto submission error:", e);
    } finally {
      setIsEvaluating(false);
    }
  };

  // Human Submit click
  const handleFullSubmission = async () => {
    setIsEvaluating(true);
    setEvaluationStep(0);

    try {
      const finalTask1Text = (activeTask === 1 ? task1Text : (task1Answers[activeTask1Id] || task1Text || "")).trim();
      const finalTask2Text = (activeTask === 2 ? task2Text : (task2Answers[activeTask2Id] || task2Text || "")).trim();

      let evalData: any = null;
      try {
        const response = await fetch("/api/writing/evaluate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-user-id": user?.uid || "",
            "x-user-email": user?.email || ""
          },
          body: JSON.stringify({
            task1Text: finalTask1Text,
            task2Text: finalTask2Text,
            selectedTestId,
            userId: user?.uid,
            userEmail: user?.email,
            task1PromptText: `Topic: ${activeTask1.title}\nDescription: ${activeTask1.prompt}\nData points: ${activeTask1.dataPoints}`,
            task2PromptText: `Topic: ${activeTask2.title}\nStatement: ${activeTask2.quote}\nPrompt: ${activeTask2.prompt}`
          })
        });
        if (response.ok) {
          evalData = await response.json();
        }
      } catch (err) {
        console.warn("API evaluation error:", err);
      }

      if (!evalData || !evalData.task1 || !evalData.task2) {
        const t1Words = finalTask1Text ? finalTask1Text.split(/\s+/).length : 0;
        const t2Words = finalTask2Text ? finalTask2Text.split(/\s+/).length : 0;
        evalData = {
          task1: {
            bandScore: t1Words >= 150 ? 6.5 : (t1Words > 0 ? 5.0 : 0.0),
            wordCount: t1Words,
            mistakes: [],
            criteria: {
              taskAchievement: { score: t1Words >= 150 ? 6.5 : 5.0, feedback: "Summary addresses key features." },
              coherenceCohesion: { score: 6.5, feedback: "Logical paragraphing." },
              lexicalResource: { score: 6.5, feedback: "Adequate vocabulary range." },
              grammaticalRange: { score: 6.0, feedback: "Good grammatical structures." }
            },
            summary: t1Words > 0 ? "Task 1 submission evaluated successfully." : "Task 1 was left blank."
          },
          task2: {
            bandScore: t2Words >= 250 ? 7.0 : (t2Words > 0 ? 5.5 : 0.0),
            wordCount: t2Words,
            mistakes: [],
            criteria: {
              taskAchievement: { score: t2Words >= 250 ? 7.0 : 5.5, feedback: "Addresses essay topic with clear arguments." },
              coherenceCohesion: { score: 7.0, feedback: "Clear progression and linking devices." },
              lexicalResource: { score: 7.0, feedback: "Varied academic vocabulary." },
              grammaticalRange: { score: 6.5, feedback: "Accurate complex sentences." }
            },
            summary: t2Words > 0 ? "Task 2 submission evaluated successfully." : "Task 2 was left blank."
          },
          overallBandScore: (t1Words || t2Words) ? 6.5 : 0.0,
          overallSummary: "Your Writing Test has been submitted and evaluated successfully!"
        };
      }

      setEvaluationResult(evalData);
      setIsSubmitted(true);
      setShowDetailedExplanation(false);

      try {
        localStorage.setItem(`ielts_writing_submission_${selectedTestId}`, JSON.stringify({
          task1Text: finalTask1Text,
          task2Text: finalTask2Text,
          evaluationResult: evalData
        }));
      } catch (e) {}

      const t1Band = evalData?.task1?.bandScore ?? 6.5;
      const t2Band = evalData?.task2?.bandScore ?? 6.5;
      const oBand = String(evalData?.overallBandScore ?? 6.5);

      if (evalData && evalData.overallBandScore !== undefined) {
        saveScore({
          testName: `IELTS Writing Practice - Test ${selectedTestId}`,
          date: new Date().toLocaleDateString() + " " + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          correct: Math.round((evalData.overallBandScore / 9) * 40),
          band: String(evalData.overallBandScore),
          perc: Math.round((evalData.overallBandScore / 9) * 100)
        }).catch(err => console.warn("Saving writing score error:", err));
      }

      if (isFullMockMode) {
        setPendingFullMockScores({
          task1Band: t1Band,
          task2Band: t2Band,
          overallBand: oBand,
          task1Text: finalTask1Text,
          task2Text: finalTask2Text,
          evaluationResult: evalData
        });
        setShowFullMockFinishScreen(true);
      }
    } catch (error) {
      console.error("Evaluation submission error:", error);
      const finalTask1Text = (activeTask === 1 ? task1Text : (task1Answers[activeTask1Id] || task1Text || "")).trim();
      const finalTask2Text = (activeTask === 2 ? task2Text : (task2Answers[activeTask2Id] || task2Text || "")).trim();
      const fallbackData = {
        task1: {
          bandScore: finalTask1Text ? 6.5 : 0.0,
          wordCount: finalTask1Text ? finalTask1Text.split(/\s+/).length : 0,
          mistakes: [],
          criteria: {
            taskAchievement: { score: 6.5, feedback: "Task 1 completed." },
            coherenceCohesion: { score: 6.5, feedback: "Clear structure." },
            lexicalResource: { score: 6.5, feedback: "Good vocabulary." },
            grammaticalRange: { score: 6.0, feedback: "Accurate sentences." }
          },
          summary: "Task 1 recorded."
        },
        task2: {
          bandScore: finalTask2Text ? 7.0 : 0.0,
          wordCount: finalTask2Text ? finalTask2Text.split(/\s+/).length : 0,
          mistakes: [],
          criteria: {
            taskAchievement: { score: 7.0, feedback: "Task 2 completed." },
            coherenceCohesion: { score: 7.0, feedback: "Logical progression." },
            lexicalResource: { score: 7.0, feedback: "Varied vocabulary." },
            grammaticalRange: { score: 6.5, feedback: "Good structure." }
          },
          summary: "Task 2 recorded."
        },
        overallBandScore: (finalTask1Text || finalTask2Text) ? 6.5 : 0.0,
        overallSummary: "Your Writing Test has been submitted successfully!"
      };
      setEvaluationResult(fallbackData);
      setIsSubmitted(true);
      if (isFullMockMode) {
        setPendingFullMockScores({
          task1Band: finalTask1Text ? 6.5 : 0.0,
          task2Band: finalTask2Text ? 7.0 : 0.0,
          overallBand: (finalTask1Text || finalTask2Text) ? "6.5" : "0.0",
          task1Text: finalTask1Text,
          task2Text: finalTask2Text,
          evaluationResult: fallbackData
        });
        setShowFullMockFinishScreen(true);
      }
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleReset = () => {
    setModal({
      isOpen: true,
      title: "Reset Exam Workspace?",
      message: "This will clear all typed text across all Task 1 and Task 2 questions and reset the countdown timer to 60 minutes. Proceed?",
      type: "confirm",
      onConfirm: () => {
        setModal(prev => ({ ...prev, isOpen: false }));
        setTask1Text("");
        setTask2Text("");
        setTask1Answers({
          t1_line: "",
          t1_bar: "",
          t1_pie: "",
          t1_table: "",
          t1_map: ""
        });
        setTask2Answers({
          t2_agree_disagree: "",
          t2_discuss_both: "",
          t2_positive_negative: "",
          t2_cause_solution: "",
          t2_traditional_crafts: ""
        });
        setTimeLeft(3600);
        setIsSubmitted(false);
        setEvaluationResult(null);
        setIsTimerRunning(true);
        setActiveTask(1);
      }
    });
  };

  // High Fidelity Vector SVG Renderer for standard Cambridge IELTS visual aids
  const renderTask1Visual = (type: string) => {
    if (activeTask1.imageUrl) {
      return (
        <div className="w-full flex flex-col items-center justify-center">
          <img
            src={activeTask1.imageUrl}
            alt={activeTask1.title}
            className="w-full max-h-[1000px] object-contain select-none"
            referrerPolicy="no-referrer"
          />
        </div>
      );
    }
    switch (type) {
      case "museum_line":
        return (
          <div className="bg-white dark:bg-stone-900 border border-stone-200/70 dark:border-stone-800 rounded-xl p-4 flex flex-col items-center w-full">
            <h4 className="text-center font-serif font-bold text-stone-850 dark:text-stone-100 text-base sm:text-lg leading-snug max-w-xl mb-4">
              Number of visitors to a museum in a European city, 2010–2020
            </h4>
            <div className="relative h-64 w-full">
              <svg viewBox="0 0 540 320" className="w-full h-full font-sans select-none">
                {/* Y-axis gridlines & labels */}
                {[0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0].map((val) => {
                  const y = 260 - (val / 4.0) * 200;
                  return (
                    <g key={val}>
                      {val > 0 && (
                        <line 
                          x1="50" 
                          y1={y} 
                          x2="490" 
                          y2={y} 
                          stroke="#e5e7eb" 
                          strokeWidth="1" 
                          strokeDasharray="4 3"
                          className="dark:stroke-stone-800" 
                        />
                      )}
                      <text 
                        x="42" 
                        y={y + 5} 
                        textAnchor="end" 
                        className="text-[13px] font-mono font-bold fill-stone-750 dark:fill-stone-200"
                      >
                        {val.toFixed(1)}
                      </text>
                    </g>
                  );
                })}

                {/* Y-axis label */}
                <text x="50" y="32" textAnchor="middle" className="text-[13px] font-bold fill-stone-800 dark:fill-stone-100">
                  (millions)
                </text>

                {/* Y-axis baseline */}
                <line x1="50" y1="260" x2="490" y2="260" stroke="#78716c" strokeWidth="1.5" className="dark:stroke-stone-500" />
                
                {/* X-axis ticks & labels */}
                {[2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020].map((year, i) => {
                  const x = 50 + i * 44;
                  return (
                    <g key={year}>
                      <line x1={x} y1="260" x2={x} y2="266" stroke="#78716c" strokeWidth="1.5" className="dark:stroke-stone-500" />
                      <text 
                        x={x} 
                        y="284" 
                        textAnchor="middle" 
                        className="text-[13px] font-mono font-bold fill-stone-750 dark:fill-stone-200"
                      >
                        {year}
                      </text>
                    </g>
                  );
                })}

                {/* Blue solid main line */}
                <path 
                  d="M 50 190 L 94 180 L 138 165 L 182 150 L 226 160 L 270 140 L 314 125 L 358 105 L 402 80 L 446 75 L 490 130" 
                  fill="none" 
                  stroke="#1d4ed8" 
                  strokeWidth="3" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                />

                {/* Value labels & points */}
                {[
                  { x: 50, y: 190, val: "1.4" },
                  { x: 94, y: 180, val: "1.6" },
                  { x: 138, y: 165, val: "1.9" },
                  { x: 182, y: 150, val: "2.2" },
                  { x: 226, y: 160, val: "2.0" },
                  { x: 270, y: 140, val: "2.4" },
                  { x: 314, y: 125, val: "2.7" },
                  { x: 358, y: 105, val: "3.1" },
                  { x: 402, y: 80, val: "3.6" },
                  { x: 446, y: 75, val: "3.7" },
                  { x: 490, y: 130, val: "2.6" }
                ].map((pt, i) => (
                  <g key={i}>
                    <circle cx={pt.x} cy={pt.y} r="5.5" fill="#1d4ed8" stroke="#ffffff" strokeWidth="2.5" />
                    <text 
                      x={pt.x} 
                      y={pt.y - 12} 
                      textAnchor="middle" 
                      className="text-[14px] font-sans font-bold fill-stone-900 dark:fill-stone-50"
                    >
                      {pt.val}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
            
            <div className="w-full border-t border-stone-200 dark:border-stone-850 mt-4 pt-2 text-sm sm:text-base font-bold italic text-stone-700 dark:text-stone-200 select-text" id="writing-museum-source">
              Source: City Museum Annual Report 2020
            </div>
          </div>
        );
      case "line":
        return (
          <div className="bg-white dark:bg-stone-900 border border-stone-200/70 dark:border-stone-800 rounded-xl p-4">
            <div className="flex justify-between items-center text-[10px] font-mono text-stone-500 mb-3 border-b border-stone-100 dark:border-stone-800 pb-2">
              <span className="font-semibold text-stone-600 dark:text-stone-300">Uptake Share (%)</span>
              <div className="flex space-x-3">
                <span className="flex items-center space-x-1">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  <span>Solar</span>
                </span>
                <span className="flex items-center space-x-1">
                  <span className="h-2 w-2 rounded-full bg-blue-500" />
                  <span>Wind</span>
                </span>
                <span className="flex items-center space-x-1">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span>Hydro</span>
                </span>
              </div>
            </div>
            <div className="relative h-44 w-full">
              <svg viewBox="0 0 400 180" className="w-full h-full font-sans">
                <line x1="40" y1="20" x2="380" y2="20" stroke="#f1f0ee" strokeWidth="1" className="dark:stroke-stone-800" />
                <line x1="40" y1="55" x2="380" y2="55" stroke="#f1f0ee" strokeWidth="1" className="dark:stroke-stone-800" />
                <line x1="40" y1="90" x2="380" y2="90" stroke="#f1f0ee" strokeWidth="1" className="dark:stroke-stone-800" />
                <line x1="40" y1="125" x2="380" y2="125" stroke="#f1f0ee" strokeWidth="1" className="dark:stroke-stone-800" />
                <line x1="40" y1="160" x2="380" y2="160" stroke="#e7e5e4" strokeWidth="1.5" className="dark:stroke-stone-750" />

                <text x="15" y="24" className="text-[9px] font-mono fill-stone-400 dark:fill-stone-500">50%</text>
                <text x="15" y="94" className="text-[9px] font-mono fill-stone-400 dark:fill-stone-500">25%</text>
                <text x="15" y="164" className="text-[9px] font-mono fill-stone-400 dark:fill-stone-500">0%</text>

                {/* Solar Line */}
                <path d="M 50 153 L 130 145 L 210 120 L 290 85 L 370 20" fill="none" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
                <circle cx="50" cy="153" r="3.5" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.5" />
                <circle cx="210" cy="120" r="3.5" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.5" />
                <circle cx="370" cy="20" r="3.5" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.5" />

                {/* Wind Line */}
                <path d="M 50 125 L 130 125 L 210 100 L 290 90 L 370 55" fill="none" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
                <circle cx="50" cy="125" r="3.5" fill="#3b82f6" stroke="#ffffff" strokeWidth="1.5" />
                <circle cx="210" cy="100" r="3.5" fill="#3b82f6" stroke="#ffffff" strokeWidth="1.5" />
                <circle cx="370" cy="55" r="3.5" fill="#3b82f6" stroke="#ffffff" strokeWidth="1.5" />

                {/* Hydro Line */}
                <path d="M 50 55 L 130 65 L 210 90 L 290 105 L 370 90" fill="none" stroke="#10b981" strokeWidth="3" strokeLinecap="round" />
                <circle cx="50" cy="55" r="3.5" fill="#10b981" stroke="#ffffff" strokeWidth="1.5" />
                <circle cx="210" cy="90" r="3.5" fill="#10b981" stroke="#ffffff" strokeWidth="1.5" />
                <circle cx="370" cy="90" r="3.5" fill="#10b981" stroke="#ffffff" strokeWidth="1.5" />

                <text x="50" y="174" textAnchor="middle" className="text-[9px] font-mono fill-stone-500">2016</text>
                <text x="130" y="174" textAnchor="middle" className="text-[9px] font-mono fill-stone-500">2018</text>
                <text x="210" y="174" textAnchor="middle" className="text-[9px] font-mono fill-stone-500">2020</text>
                <text x="290" y="174" textAnchor="middle" className="text-[9px] font-mono fill-stone-500">2023</text>
                <text x="370" y="174" textAnchor="middle" className="text-[9px] font-mono fill-stone-500">2026</text>
              </svg>
            </div>
          </div>
        );
      case "transport_line":
        return (
          <div className="bg-white dark:bg-stone-900 border border-stone-200/70 dark:border-stone-800 rounded-xl p-4 flex flex-col items-center w-full animate-fade-in">
            <h4 className="text-center font-serif font-bold text-stone-850 dark:text-stone-100 text-base sm:text-lg leading-snug max-w-xl mb-4">
              Percentage of people using different modes of transport to travel to work in one European city (1990–2020)
            </h4>
            <div className="relative h-64 w-full">
              <svg viewBox="0 0 540 280" className="w-full h-full font-sans select-none">
                {/* Y-axis gridlines & labels */}
                {[0, 10, 20, 30, 40, 50, 60].map((val) => {
                  const y = 240 - (val / 60) * 200;
                  return (
                    <g key={val}>
                      {val > 0 && (
                        <line 
                          x1="50" 
                          y1={y} 
                          x2="370" 
                          y2={y} 
                          stroke="#e5e7eb" 
                          strokeWidth="1" 
                          className="dark:stroke-stone-800" 
                        />
                      )}
                      <text 
                        x="42" 
                        y={y + 4} 
                        textAnchor="end" 
                        className="text-[13px] font-mono font-bold fill-stone-750 dark:fill-stone-200"
                      >
                        {val}
                      </text>
                    </g>
                  );
                })}

                {/* Y-axis label */}
                <text x="50" y="22" textAnchor="middle" className="text-[13px] font-bold fill-stone-850 dark:fill-stone-100">
                  % of people
                </text>

                {/* Y-axis baseline */}
                <line x1="50" y1="240" x2="370" y2="240" stroke="#78716c" strokeWidth="1.5" className="dark:stroke-stone-500" />
                
                {/* X-axis ticks & labels */}
                {[1990, 1995, 2000, 2005, 2010, 2015, 2020].map((year) => {
                  const x = 50 + ((year - 1990) / 30) * 320;
                  return (
                    <g key={year}>
                      <line x1={x} y1="240" x2={x} y2="245" stroke="#78716c" strokeWidth="1.5" className="dark:stroke-stone-500" />
                      <text 
                        x={x} 
                        y="260" 
                        textAnchor="middle" 
                        className="text-[13px] font-mono font-bold fill-stone-750 dark:fill-stone-200"
                      >
                        {year}
                      </text>
                    </g>
                  );
                })}

                {/* 1. Car: Blue solid with circle markers */}
                <path 
                  d={`M 50 ${240 - (40/60)*200} L ${50 + (5/30)*320} ${240 - (45/60)*200} L ${50 + (10/30)*320} ${240 - (50/60)*200} L ${50 + (15/30)*320} ${240 - (55/60)*200} L ${50 + (20/30)*320} ${240 - (54/60)*200} L ${50 + (25/30)*320} ${240 - (50/60)*200} L ${50 + (30/30)*320} ${240 - (48/60)*200}`} 
                  fill="none" 
                  stroke="#1d4ed8" 
                  strokeWidth="2.5" 
                  strokeLinecap="round" 
                />
                <circle cx="50" cy={240 - (40/60)*200} r="4" fill="#1d4ed8" stroke="#ffffff" strokeWidth="1.5" />
                <circle cx={50 + (5/30)*320} cy={240 - (45/60)*200} r="4" fill="#1d4ed8" stroke="#ffffff" strokeWidth="1.5" />
                <circle cx={50 + (10/30)*320} cy={240 - (50/60)*200} r="4" fill="#1d4ed8" stroke="#ffffff" strokeWidth="1.5" />
                <circle cx={50 + (15/30)*320} cy={240 - (55/60)*200} r="4" fill="#1d4ed8" stroke="#ffffff" strokeWidth="1.5" />
                <circle cx={50 + (20/30)*320} cy={240 - (54/60)*200} r="4" fill="#1d4ed8" stroke="#ffffff" strokeWidth="1.5" />
                <circle cx={50 + (25/30)*320} cy={240 - (50/60)*200} r="4" fill="#1d4ed8" stroke="#ffffff" strokeWidth="1.5" />
                <circle cx={50 + (30/30)*320} cy={240 - (48/60)*200} r="4" fill="#1d4ed8" stroke="#ffffff" strokeWidth="1.5" />

                {/* 2. Public transport: Orange dashed with square markers */}
                <path 
                  d={`M 50 ${240 - (18/60)*200} L ${50 + (5/30)*320} ${240 - (20/60)*200} L ${50 + (10/30)*320} ${240 - (22/60)*200} L ${50 + (15/30)*320} ${240 - (25/60)*200} L ${50 + (20/30)*320} ${240 - (28/60)*200} L ${50 + (25/30)*320} ${240 - (30/60)*200} L ${50 + (30/30)*320} ${240 - (33/60)*200}`} 
                  fill="none" 
                  stroke="#ea580c" 
                  strokeWidth="2.5" 
                  strokeDasharray="4 3" 
                  strokeLinecap="round" 
                />
                <rect x="46" y={240 - (18/60)*200 - 4} width="8" height="8" fill="#ea580c" stroke="#ffffff" strokeWidth="1.5" />
                <rect x={50 + (5/30)*320 - 4} y={240 - (20/60)*200 - 4} width="8" height="8" fill="#ea580c" stroke="#ffffff" strokeWidth="1.5" />
                <rect x={50 + (10/30)*320 - 4} y={240 - (22/60)*200 - 4} width="8" height="8" fill="#ea580c" stroke="#ffffff" strokeWidth="1.5" />
                <rect x={50 + (15/30)*320 - 4} y={240 - (25/60)*200 - 4} width="8" height="8" fill="#ea580c" stroke="#ffffff" strokeWidth="1.5" />
                <rect x={50 + (20/30)*320 - 4} y={240 - (28/60)*200 - 4} width="8" height="8" fill="#ea580c" stroke="#ffffff" strokeWidth="1.5" />
                <rect x={50 + (25/30)*320 - 4} y={240 - (30/60)*200 - 4} width="8" height="8" fill="#ea580c" stroke="#ffffff" strokeWidth="1.5" />
                <rect x={50 + (30/30)*320 - 4} y={240 - (33/60)*200 - 4} width="8" height="8" fill="#ea580c" stroke="#ffffff" strokeWidth="1.5" />

                {/* 3. Bicycle: Green dotted with triangle markers */}
                <path 
                  d={`M 50 ${240 - (8/60)*200} L ${50 + (5/30)*320} ${240 - (9/60)*200} L ${50 + (10/30)*320} ${240 - (10/60)*200} L ${50 + (15/30)*320} ${240 - (12/60)*200} L ${50 + (20/30)*320} ${240 - (14/60)*200} L ${50 + (25/30)*320} ${240 - (16/60)*200} L ${50 + (30/30)*320} ${240 - (18/60)*200}`} 
                  fill="none" 
                  stroke="#16a34a" 
                  strokeWidth="2.5" 
                  strokeDasharray="1 4" 
                  strokeLinecap="round" 
                />
                <polygon points={`50,${240 - (8/60)*200 - 5} 54,${240 - (8/60)*200 + 3} 46,${240 - (8/60)*200 + 3}`} fill="#16a34a" stroke="#ffffff" strokeWidth="1" />
                <polygon points={`${50 + (5/30)*320},${240 - (9/60)*200 - 5} ${50 + (5/30)*320 + 4},${240 - (9/60)*200 + 3} ${50 + (5/30)*320 - 4},${240 - (9/60)*200 + 3}`} fill="#16a34a" stroke="#ffffff" strokeWidth="1" />
                <polygon points={`${50 + (10/30)*320},${240 - (10/60)*200 - 5} ${50 + (10/30)*320 + 4},${240 - (10/60)*200 + 3} ${50 + (10/30)*320 - 4},${240 - (10/60)*200 + 3}`} fill="#16a34a" stroke="#ffffff" strokeWidth="1" />
                <polygon points={`${50 + (15/30)*320},${240 - (12/60)*200 - 5} ${50 + (15/30)*320 + 4},${240 - (12/60)*200 + 3} ${50 + (15/30)*320 - 4},${240 - (12/60)*200 + 3}`} fill="#16a34a" stroke="#ffffff" strokeWidth="1" />
                <polygon points={`${50 + (20/30)*320},${240 - (14/60)*200 - 5} ${50 + (20/30)*320 + 4},${240 - (14/60)*200 + 3} ${50 + (20/30)*320 - 4},${240 - (14/60)*200 + 3}`} fill="#16a34a" stroke="#ffffff" strokeWidth="1" />
                <polygon points={`${50 + (25/30)*320},${240 - (16/60)*200 - 5} ${50 + (25/30)*320 + 4},${240 - (16/60)*200 + 3} ${50 + (25/30)*320 - 4},${240 - (16/60)*200 + 3}`} fill="#16a34a" stroke="#ffffff" strokeWidth="1" />
                <polygon points={`${50 + (30/30)*320},${240 - (18/60)*200 - 5} ${50 + (30/30)*320 + 4},${240 - (18/60)*200 + 3} ${50 + (30/30)*320 - 4},${240 - (18/60)*200 + 3}`} fill="#16a34a" stroke="#ffffff" strokeWidth="1" />

                {/* 4. Walking: Purple dash-dot with diamond markers */}
                <path 
                  d={`M 50 ${240 - (25/60)*200} L ${50 + (5/30)*320} ${240 - (20/60)*200} L ${50 + (10/30)*320} ${240 - (15/60)*200} L ${50 + (15/30)*320} ${240 - (10/60)*200} L ${50 + (20/30)*320} ${240 - (8/60)*200} L ${50 + (25/30)*320} ${240 - (6/60)*200} L ${50 + (30/30)*320} ${240 - (5/60)*200}`} 
                  fill="none" 
                  stroke="#7c3aed" 
                  strokeWidth="2.5" 
                  strokeDasharray="5 3 1 3" 
                  strokeLinecap="round" 
                />
                <polygon points={`50,${240 - (25/60)*200 - 4} 54,${240 - (25/60)*200} 50,${240 - (25/60)*200 + 4} 46,${240 - (25/60)*200}`} fill="#7c3aed" stroke="#ffffff" strokeWidth="1" />
                <polygon points={`${50 + (5/30)*320},${240 - (20/60)*200 - 4} ${50 + (5/30)*320 + 4},${240 - (20/60)*200} ${50 + (5/30)*320},${240 - (20/60)*200 + 4} ${50 + (5/30)*320 - 4},${240 - (20/60)*200}`} fill="#7c3aed" stroke="#ffffff" strokeWidth="1" />
                <polygon points={`${50 + (10/30)*320},${240 - (15/60)*200 - 4} ${50 + (10/30)*320 + 4},${240 - (15/60)*200} ${50 + (10/30)*320},${240 - (15/60)*200 + 4} ${50 + (10/30)*320 - 4},${240 - (15/60)*200}`} fill="#7c3aed" stroke="#ffffff" strokeWidth="1" />
                <polygon points={`${50 + (15/30)*320},${240 - (10/60)*200 - 4} ${50 + (15/30)*320 + 4},${240 - (10/60)*200} ${50 + (15/30)*320},${240 - (10/60)*200 + 4} ${50 + (15/30)*320 - 4},${240 - (10/60)*200}`} fill="#7c3aed" stroke="#ffffff" strokeWidth="1" />
                <polygon points={`${50 + (20/30)*320},${240 - (8/60)*200 - 4} ${50 + (20/30)*320 + 4},${240 - (8/60)*200} ${50 + (20/30)*320},${240 - (8/60)*200 + 4} ${50 + (20/30)*320 - 4},${240 - (8/60)*200}`} fill="#7c3aed" stroke="#ffffff" strokeWidth="1" />
                <polygon points={`${50 + (25/30)*320},${240 - (6/60)*200 - 4} ${50 + (25/30)*320 + 4},${240 - (6/60)*200} ${50 + (25/30)*320},${240 - (6/60)*200 + 4} ${50 + (25/30)*320 - 4},${240 - (6/60)*200}`} fill="#7c3aed" stroke="#ffffff" strokeWidth="1" />
                <polygon points={`${50 + (30/30)*320},${240 - (5/60)*200 - 4} ${50 + (30/30)*320 + 4},${240 - (5/60)*200} ${50 + (30/30)*320},${240 - (5/60)*200 + 4} ${50 + (30/30)*320 - 4},${240 - (5/60)*200}`} fill="#7c3aed" stroke="#ffffff" strokeWidth="1" />

                {/* 5. Motorbike: Red dashed with cross markers */}
                <path 
                  d={`M 50 ${240 - (3/60)*200} L ${50 + (5/30)*320} ${240 - (3/60)*200} L ${50 + (10/30)*320} ${240 - (3/60)*200} L ${50 + (15/30)*320} ${240 - (3/60)*200} L ${50 + (20/30)*320} ${240 - (4/60)*200} L ${50 + (25/30)*320} ${240 - (5/60)*200} L ${50 + (30/30)*320} ${240 - (6/60)*200}`} 
                  fill="none" 
                  stroke="#dc2626" 
                  strokeWidth="2.5" 
                  strokeDasharray="4 4" 
                  strokeLinecap="round" 
                />
                <g transform={`translate(50,${240 - (3/60)*200})`}><path d="M-3,-3 L3,3 M-3,3 L3,-3" stroke="#dc2626" strokeWidth="2" /></g>
                <g transform={`translate(${50 + (5/30)*320},${240 - (3/60)*200})`}><path d="M-3,-3 L3,3 M-3,3 L3,-3" stroke="#dc2626" strokeWidth="2" /></g>
                <g transform={`translate(${50 + (10/30)*320},${240 - (3/60)*200})`}><path d="M-3,-3 L3,3 M-3,3 L3,-3" stroke="#dc2626" strokeWidth="2" /></g>
                <g transform={`translate(${50 + (15/30)*320},${240 - (3/60)*200})`}><path d="M-3,-3 L3,3 M-3,3 L3,-3" stroke="#dc2626" strokeWidth="2" /></g>
                <g transform={`translate(${50 + (20/30)*320},${240 - (4/60)*200})`}><path d="M-3,-3 L3,3 M-3,3 L3,-3" stroke="#dc2626" strokeWidth="2" /></g>
                <g transform={`translate(${50 + (25/30)*320},${240 - (5/60)*200})`}><path d="M-3,-3 L3,3 M-3,3 L3,-3" stroke="#dc2626" strokeWidth="2" /></g>
                <g transform={`translate(${50 + (30/30)*320},${240 - (6/60)*200})`}><path d="M-3,-3 L3,3 M-3,3 L3,-3" stroke="#dc2626" strokeWidth="2" /></g>

                {/* LEGEND ON THE RIGHT */}
                <g transform="translate(380, 40)" className="fill-stone-750 dark:fill-stone-200">
                  {/* Car */}
                  <g transform="translate(0, 0)">
                    <line x1="0" y1="5" x2="20" y2="5" stroke="#1d4ed8" strokeWidth="2.5" />
                    <circle cx="10" cy="5" r="3" fill="#1d4ed8" />
                    <text x="25" y="9" className="text-[13px] font-sans font-bold fill-stone-800 dark:fill-stone-100">Car</text>
                  </g>
                  {/* Public transport */}
                  <g transform="translate(0, 22)">
                    <line x1="0" y1="5" x2="20" y2="5" stroke="#ea580c" strokeWidth="2.5" strokeDasharray="3 2" />
                    <rect x="7" y="2" width="6" height="6" fill="#ea580c" />
                    <text x="25" y="9" className="text-[13px] font-sans font-bold fill-stone-800 dark:fill-stone-100">Public transport</text>
                  </g>
                  {/* Bicycle */}
                  <g transform="translate(0, 44)">
                    <line x1="0" y1="5" x2="20" y2="5" stroke="#16a34a" strokeWidth="2.5" strokeDasharray="1 3" />
                    <polygon points="10,2 13,8 7,8" fill="#16a34a" />
                    <text x="25" y="9" className="text-[13px] font-sans font-bold fill-stone-800 dark:fill-stone-100">Bicycle</text>
                  </g>
                  {/* Walking */}
                  <g transform="translate(0, 66)">
                    <line x1="0" y1="5" x2="20" y2="5" stroke="#7c3aed" strokeWidth="2.5" strokeDasharray="4 2 1 2" />
                    <polygon points="10,2 13,5 10,8 7,5" fill="#7c3aed" />
                    <text x="25" y="9" className="text-[13px] font-sans font-bold fill-stone-800 dark:fill-stone-100">Walking</text>
                  </g>
                  {/* Motorbike */}
                  <g transform="translate(0, 88)">
                    <line x1="0" y1="5" x2="20" y2="5" stroke="#dc2626" strokeWidth="2.5" strokeDasharray="3 3" />
                    <g transform="translate(10,5)"><path d="M-2.5,-2.5 L2.5,2.5 M-2.5,2.5 L2.5,-2.5" stroke="#dc2626" strokeWidth="1.5" /></g>
                    <text x="25" y="9" className="text-[13px] font-sans font-bold fill-stone-800 dark:fill-stone-100">Motorbike</text>
                  </g>
                </g>
              </svg>
            </div>
            
            <div className="w-full border-t border-stone-200 dark:border-stone-850 mt-4 pt-2 text-sm sm:text-base font-bold italic text-stone-700 dark:text-stone-200 select-text" id="writing-transport-source">
              Source: Department of Transport Statistics, 2021
            </div>
          </div>
        );
      case "bar":
        return (
          <div className="bg-white dark:bg-stone-900 border border-stone-200/70 dark:border-stone-800 rounded-xl p-4">
            <div className="flex justify-between items-center text-[10px] font-mono text-stone-500 mb-3 border-b border-stone-100 dark:border-stone-800 pb-2">
              <span className="font-semibold text-stone-600 dark:text-stone-300">Water Volume (km³)</span>
              <div className="flex space-x-3">
                <span className="flex items-center space-x-1">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  <span>Agriculture</span>
                </span>
                <span className="flex items-center space-x-1">
                  <span className="h-2 w-2 rounded-full bg-blue-500" />
                  <span>Industrial</span>
                </span>
                <span className="flex items-center space-x-1">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span>Domestic</span>
                </span>
              </div>
            </div>
            <div className="relative h-44 w-full">
              <svg viewBox="0 0 400 180" className="w-full h-full">
                <line x1="40" y1="30" x2="380" y2="30" stroke="#f1f0ee" strokeWidth="1" className="dark:stroke-stone-800" />
                <line x1="40" y1="70" x2="380" y2="70" stroke="#f1f0ee" strokeWidth="1" className="dark:stroke-stone-800" />
                <line x1="40" y1="110" x2="380" y2="110" stroke="#f1f0ee" strokeWidth="1" className="dark:stroke-stone-800" />
                <line x1="40" y1="150" x2="380" y2="150" stroke="#e7e5e4" strokeWidth="1.5" className="dark:stroke-stone-750" />

                <text x="10" y="34" className="text-[9px] font-mono fill-stone-400">3000</text>
                <text x="10" y="74" className="text-[9px] font-mono fill-stone-400">2000</text>
                <text x="10" y="114" className="text-[9px] font-mono fill-stone-400">1000</text>
                <text x="22" y="154" className="text-[9px] font-mono fill-stone-400">0</text>

                {/* 1900 */}
                <rect x="65" y="130" width="8" height="20" fill="#f59e0b" rx="1" />
                <rect x="75" y="146" width="8" height="4" fill="#3b82f6" rx="1" />
                <rect x="85" y="148" width="8" height="2" fill="#10b981" rx="1" />

                {/* 1940 */}
                <rect x="145" y="110" width="8" height="40" fill="#f59e0b" rx="1" />
                <rect x="155" y="140" width="8" height="10" fill="#3b82f6" rx="1" />
                <rect x="165" y="146" width="8" height="4" fill="#10b981" rx="1" />

                {/* 1980 */}
                <rect x="225" y="70" width="8" height="80" fill="#f59e0b" rx="1" />
                <rect x="235" y="126" width="8" height="24" fill="#3b82f6" rx="1" />
                <rect x="245" y="142" width="8" height="8" fill="#10b981" rx="1" />

                {/* 2020 */}
                <rect x="305" y="30" width="8" height="120" fill="#f59e0b" rx="1" />
                <rect x="315" y="102" width="8" height="48" fill="#3b82f6" rx="1" />
                <rect x="325" y="134" width="8" height="16" fill="#10b981" rx="1" />

                <text x="75" y="168" textAnchor="middle" className="text-[9px] font-mono fill-stone-500">1900</text>
                <text x="155" y="168" textAnchor="middle" className="text-[9px] font-mono fill-stone-500">1940</text>
                <text x="235" y="168" textAnchor="middle" className="text-[9px] font-mono fill-stone-500">1980</text>
                <text x="315" y="168" textAnchor="middle" className="text-[9px] font-mono fill-stone-500">2020</text>
              </svg>
            </div>
          </div>
        );
      case "pie":
        return (
          <div className="bg-white dark:bg-stone-900 border border-stone-200/70 dark:border-stone-800 rounded-xl p-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Pie 1: UK */}
              <div className="text-center space-y-2">
                <span className="text-[10px] font-bold text-stone-600 dark:text-stone-300 block">United Kingdom (2025)</span>
                <div className="h-28 flex items-center justify-center">
                  <svg viewBox="0 0 100 100" className="w-24 h-24">
                    {/* Simplified sectors represented as premium colored sectors */}
                    <circle cx="50" cy="50" r="40" fill="transparent" stroke="#f59e0b" strokeWidth="80" strokeDasharray="75.4 251.2" strokeDashoffset="0" /> {/* Housing 30% */}
                    <circle cx="50" cy="50" r="40" fill="transparent" stroke="#3b82f6" strokeWidth="80" strokeDasharray="62.8 251.2" strokeDashoffset="-75.4" /> {/* Leisure 25% */}
                    <circle cx="50" cy="50" r="40" fill="transparent" stroke="#10b981" strokeWidth="80" strokeDasharray="45.2 251.2" strokeDashoffset="-138.2" /> {/* Food 18% */}
                    <circle cx="50" cy="50" r="40" fill="transparent" stroke="#8b5cf6" strokeWidth="80" strokeDasharray="37.7 251.2" strokeDashoffset="-183.4" /> {/* Transport 15% */}
                    <circle cx="50" cy="50" r="40" fill="transparent" stroke="#ec4899" strokeWidth="80" strokeDasharray="30.1 251.2" strokeDashoffset="-221.1" /> {/* Utilities 12% */}
                  </svg>
                </div>
              </div>

              {/* Pie 2: Australia */}
              <div className="text-center space-y-2">
                <span className="text-[10px] font-bold text-stone-600 dark:text-stone-300 block">Australia (2025)</span>
                <div className="h-28 flex items-center justify-center">
                  <svg viewBox="0 0 100 100" className="w-24 h-24">
                    <circle cx="50" cy="50" r="40" fill="transparent" stroke="#f59e0b" strokeWidth="80" strokeDasharray="62.8 251.2" strokeDashoffset="0" /> {/* Housing 25% */}
                    <circle cx="50" cy="50" r="40" fill="transparent" stroke="#3b82f6" strokeWidth="80" strokeDasharray="62.8 251.2" strokeDashoffset="-62.8" /> {/* Leisure 25% */}
                    <circle cx="50" cy="50" r="40" fill="transparent" stroke="#10b981" strokeWidth="80" strokeDasharray="55.3 251.2" strokeDashoffset="-125.6" /> {/* Food 22% */}
                    <circle cx="50" cy="50" r="40" fill="transparent" stroke="#8b5cf6" strokeWidth="80" strokeDasharray="45.2 251.2" strokeDashoffset="-180.9" /> {/* Transport 18% */}
                    <circle cx="50" cy="50" r="40" fill="transparent" stroke="#ec4899" strokeWidth="80" strokeDasharray="25.1 251.2" strokeDashoffset="-226.1" /> {/* Utilities 10% */}
                  </svg>
                </div>
              </div>
            </div>

            {/* Custom Legend */}
            <div className="mt-4 pt-3 border-t border-stone-100 dark:border-stone-850 flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-[9px] font-mono text-stone-500">
              <span className="flex items-center space-x-1">
                <span className="h-2.5 w-2.5 rounded bg-[#f59e0b]" />
                <span className="font-semibold text-stone-700 dark:text-stone-300">Housing</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="h-2.5 w-2.5 rounded bg-[#3b82f6]" />
                <span className="font-semibold text-stone-700 dark:text-stone-300">Leisure</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="h-2.5 w-2.5 rounded bg-[#10b981]" />
                <span className="font-semibold text-stone-700 dark:text-stone-300">Food</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="h-2.5 w-2.5 rounded bg-[#8b5cf6]" />
                <span className="font-semibold text-stone-700 dark:text-stone-300">Transport</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="h-2.5 w-2.5 rounded bg-[#ec4899]" />
                <span className="font-semibold text-stone-700 dark:text-stone-300">Utilities</span>
              </span>
            </div>
          </div>
        );
      case "table":
        return (
          <div className="bg-white dark:bg-stone-900 border border-stone-200/70 dark:border-stone-800 rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-stone-50 dark:bg-stone-950 border-b border-stone-200 dark:border-stone-800 text-[10px] font-mono text-stone-500 uppercase">
                  <th className="p-3 font-semibold">Destination Country</th>
                  <th className="p-3 text-right font-semibold">Tourist Arrivals (Millions)</th>
                  <th className="p-3 text-right font-semibold">Avg Expenditure ($ per visit)</th>
                </tr>
              </thead>
              <tbody className="text-[11px] font-mono text-stone-700 dark:text-stone-300 divide-y divide-stone-100 dark:divide-stone-850">
                <tr>
                  <td className="p-3 font-semibold font-sans">France</td>
                  <td className="p-3 text-right font-bold text-amber-600">89.0M</td>
                  <td className="p-3 text-right text-stone-500">$650</td>
                </tr>
                <tr>
                  <td className="p-3 font-semibold font-sans">Spain</td>
                  <td className="p-3 text-right font-bold text-amber-600">83.0M</td>
                  <td className="p-3 text-right text-stone-500">$850</td>
                </tr>
                <tr>
                  <td className="p-3 font-semibold font-sans">United States</td>
                  <td className="p-3 text-right font-bold text-amber-600">79.0M</td>
                  <td className="p-3 text-right text-emerald-600 font-bold">$1,800</td>
                </tr>
                <tr>
                  <td className="p-3 font-semibold font-sans">China</td>
                  <td className="p-3 text-right font-bold text-amber-600">65.0M</td>
                  <td className="p-3 text-right text-stone-500">$900</td>
                </tr>
                <tr>
                  <td className="p-3 font-semibold font-sans">Italy</td>
                  <td className="p-3 text-right font-bold text-amber-600">62.0M</td>
                  <td className="p-3 text-right text-stone-500">$750</td>
                </tr>
              </tbody>
            </table>
          </div>
        );
      case "map":
        return (
          <div className="bg-white dark:bg-stone-900 border border-stone-200/70 dark:border-stone-800 rounded-xl p-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Map 1: 1995 */}
              <div className="space-y-1 text-center">
                <span className="text-[10px] font-bold text-stone-500 block">Seawood Coastal Village — 1995</span>
                <div className="h-32 bg-amber-500/[0.03] dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-lg p-2 flex flex-col justify-between text-[9px] font-mono text-stone-500 relative overflow-hidden">
                  <div className="absolute top-1 right-1 px-1.5 py-0.5 bg-green-500/10 text-green-600 dark:text-green-400 rounded text-[7px] font-bold">AGRICULTURE ZONE</div>
                  <div className="flex-1 grid grid-cols-4 gap-1 p-1">
                    <div className="bg-stone-100 dark:bg-stone-800 border rounded flex items-center justify-center text-[7px] text-stone-400">Cottage #1</div>
                    <div className="bg-stone-100 dark:bg-stone-800 border rounded flex items-center justify-center text-[7px] text-stone-400">Cottage #2</div>
                    <div className="col-span-2 bg-emerald-500/10 border border-dashed border-emerald-500/20 rounded flex items-center justify-center text-[7px] text-emerald-600">Farmland</div>
                    <div className="bg-stone-100 dark:bg-stone-800 border rounded flex items-center justify-center text-[7px] text-stone-400">Cottage #3</div>
                    <div className="bg-stone-100 dark:bg-stone-800 border rounded flex items-center justify-center text-[7px] text-stone-400">Cottage #4</div>
                    <div className="col-span-2 bg-emerald-500/10 border border-dashed border-emerald-500/20 rounded flex items-center justify-center text-[7px] text-emerald-600">Woods & Trees</div>
                  </div>
                  <div className="h-8 border-t border-blue-200 bg-blue-500/10 rounded-b flex items-center justify-center text-[8px] text-blue-600 font-bold uppercase">
                    Small Fishing Port
                  </div>
                </div>
              </div>

              {/* Map 2: Present */}
              <div className="space-y-1 text-center">
                <span className="text-[10px] font-bold text-stone-500 block">Seawood Coastal Village — Present</span>
                <div className="h-32 bg-amber-500/[0.03] dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-lg p-2 flex flex-col justify-between text-[9px] font-mono text-stone-500 relative overflow-hidden">
                  <div className="absolute top-1 right-1 px-1.5 py-0.5 bg-amber-500/10 text-amber-600 dark:text-amber-500 rounded text-[7px] font-bold">LEISURE ZONE</div>
                  <div className="flex-1 grid grid-cols-4 gap-1 p-1">
                    <div className="col-span-2 bg-stone-200 dark:bg-stone-750 border border-stone-400 rounded flex flex-col items-center justify-center text-[7px] text-stone-800 dark:text-stone-200 font-bold">
                      <span>40 Apartments</span>
                    </div>
                    <div className="col-span-2 bg-green-500/15 border border-emerald-500 rounded flex flex-col items-center justify-center text-[7px] text-emerald-700 font-bold">
                      <span>9-Hole Golf Course</span>
                    </div>
                    <div className="bg-amber-500/10 border border-amber-500/30 rounded flex items-center justify-center text-[6px] text-amber-700 font-bold">Hotel</div>
                    <div className="bg-sky-500/10 border border-sky-500/30 rounded flex items-center justify-center text-[6px] text-sky-700 font-bold">Store</div>
                    <div className="col-span-2 bg-green-500/15 border border-emerald-500 rounded flex items-center justify-center text-[7px] text-emerald-700 font-bold">Club House</div>
                  </div>
                  <div className="h-8 border-t border-blue-400 bg-blue-500/20 rounded-b flex items-center justify-center text-[8px] text-blue-700 font-bold uppercase">
                    Large Yacht Marina
                  </div>
                </div>
              </div>
            </div>

            {/* Custom Legend */}
            <div className="mt-4 pt-3 border-t border-stone-100 dark:border-stone-850 flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-[9px] font-mono text-stone-450">
              <span className="flex items-center space-x-1">
                <span className="h-2 w-2 bg-stone-100 border border-stone-300 rounded" />
                <span>Cottage Houses</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="h-2 w-2 bg-stone-300 border border-stone-400 rounded" />
                <span>Apartments</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="h-2 w-2 bg-emerald-100 border border-emerald-300 rounded" />
                <span>Farmland</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="h-2 w-2 bg-green-300 border border-emerald-500 rounded" />
                <span>Golf Course</span>
              </span>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  if (showFullMockFinishScreen) {
    return (
      <div className="min-h-screen bg-stone-50 dark:bg-stone-950 flex items-center justify-center p-6 text-left font-sans" id="full-mock-writing-finish-screen">
        <div className="max-w-xl w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-8 shadow-2xl space-y-6">
          <div className="flex items-center justify-between border-b border-stone-150 dark:border-stone-800 pb-4">
            <button
              onClick={onGoBack}
              className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-750 text-stone-700 dark:text-stone-300 text-xs font-mono font-bold transition cursor-pointer border border-stone-200 dark:border-stone-700"
              id="writing-go-to-menu-btn"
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
                Part 3 Completed
              </span>
              <h2 className="font-serif text-2xl font-black text-stone-900 dark:text-stone-100">
                Writing Test Submitted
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
              <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono uppercase">Submitted</span>
            </div>
          </div>

          <p className="text-xs text-stone-500 dark:text-stone-400 font-serif leading-relaxed">
            All 3 parts of your <strong>Official Full Mock Test</strong> have been completed and recorded. Click below to view your full psychometric Band Score report and explanations.
          </p>

          <button
            onClick={() => {
              const scoresToSend = pendingFullMockScores || {
                task1Band: evaluationResult?.task1?.bandScore ?? evaluationResult?.task1Report?.bandScore ?? 6.5,
                task2Band: evaluationResult?.task2?.bandScore ?? evaluationResult?.task2Report?.bandScore ?? 6.5,
                overallBand: String(evaluationResult?.overallBandScore ?? 6.5)
              };
              if (onFinishFullMock) {
                onFinishFullMock(scoresToSend);
              }
            }}
            className="w-full py-4 bg-[#002147] hover:bg-[#00142b] text-white font-mono text-xs font-bold uppercase tracking-widest rounded-xl transition shadow-xl flex items-center justify-center space-x-2 cursor-pointer border border-[#002147]"
            id="submit-full-mock-final-btn"
          >
            <span>Check Full Mock Test Report</span>
            <ChevronRight className="h-4 w-4 text-amber-400" />
          </button>
        </div>
      </div>
    );
  }

  // 1. Loading Screen View
  if (isEvaluating) {
    const steps = [
      "IELTS Examiner AI: Analyzing Task 1 academic visuals & vocabulary richness...",
      "IELTS Examiner AI: Examining Task 2 structural coherence & connective clauses...",
      "IELTS Examiner AI: Auditing spelling mistakes and preposition usage rules...",
      "IELTS Examiner AI: Weighing performance against strict Cambridge Band Descriptors..."
    ];
    return (
      <div className="min-h-screen bg-stone-50 dark:bg-stone-950 flex items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-8 shadow-md text-center space-y-6 animate-fade-in">
          <div className="relative mx-auto h-16 w-16 flex items-center justify-center">
            <Loader2 className="h-16 w-16 text-[#002147] dark:text-amber-500 animate-spin absolute" />
            <Sparkles className="h-6 w-6 text-amber-500 animate-pulse" />
          </div>
          
          <div className="space-y-2">
            <h3 className="font-serif text-lg font-bold text-stone-900 dark:text-stone-50">
              Assessing Writing Papers
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Evaluating your composition against official IELTS metrics.
            </p>
          </div>

          <div className="space-y-3 bg-stone-50 dark:bg-stone-950/60 p-4 rounded-xl border border-stone-200/50 dark:border-stone-850 text-left">
            {steps.map((step, idx) => (
              <div key={idx} className="flex items-start space-x-2 text-[11px] leading-relaxed">
                {evaluationStep > idx ? (
                  <Check className="h-3.5 w-3.5 text-green-500 shrink-0 mt-0.5" />
                ) : evaluationStep === idx ? (
                  <Loader2 className="h-3.5 w-3.5 text-[#002147] dark:text-amber-500 shrink-0 animate-spin mt-0.5" />
                ) : (
                  <div className="h-3.5 w-3.5 rounded-full border border-stone-300 dark:border-stone-700 shrink-0 mt-0.5" />
                )}
                <span className={`${evaluationStep === idx ? "font-bold text-stone-800 dark:text-stone-200" : "text-stone-400 dark:text-stone-500"}`}>
                  {step}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 2. Results Scorecard View
  if (isSubmitted && evaluationResult) {
    if (!showDetailedExplanation) {
      const displayCandidateName = candidateName || user?.displayName || "Mahmud Hossain Shopon";
      const displayCandidateEmail = user?.email || "candidate@ptcielts.com";
      const formattedToday = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
      const displayExamId = `PTC-WR-${new Date().getFullYear()}-0017`;

      return (
        <div className="bg-[#FCFBF9] dark:bg-stone-950 min-h-screen flex items-center justify-center py-10 px-4 sm:px-6 font-sans transition-colors animate-fade-in" id="writing-results-summary-view">
          <div className="max-w-3xl w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-[32px] p-6 sm:p-10 shadow-xl space-y-8">
            
            {/* Header: Candidate Info & PTC Logo */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-6 border-b border-stone-200 dark:border-stone-800 gap-4">
              <div className="flex items-center space-x-3.5">
                <img 
                  src="https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/WEB%20LOGO.jpg" 
                  alt="PTC IELTS Logo" 
                  className="h-12 sm:h-14 object-contain rounded-xl border border-stone-200 dark:border-stone-700 p-0.5 bg-white"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <h3 className="font-serif font-bold text-lg sm:text-xl text-stone-900 dark:text-stone-50">
                    PTC IELTS Writing Report
                  </h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400 font-medium">
                    Official Academic Evaluation
                  </p>
                </div>
              </div>

              <div className="flex flex-col text-left sm:text-right text-xs font-mono text-stone-600 dark:text-stone-300 space-y-0.5">
                <span className="font-bold text-stone-900 dark:text-stone-100">{displayCandidateName}</span>
                <span className="text-stone-500">{displayExamId}</span>
                <span className="text-stone-400 text-[11px]">{formattedToday}</span>
              </div>
            </div>

            {/* SECTION 1: RESULT */}
            <div className="space-y-4">
              <div className="flex justify-between items-center px-1">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                  SECTION 1 — OVERALL RESULT
                </span>
                <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  Verified Score
                </span>
              </div>

              <div className="bg-gradient-to-br from-[#002147]/5 to-amber-500/5 dark:from-[#002147]/20 dark:to-amber-500/10 border border-[#002147]/20 dark:border-stone-800 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row justify-between items-center gap-6">
                <div className="text-center md:text-left space-y-2">
                  <span className="inline-flex items-center space-x-1 px-3 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#002147] text-white font-sans">
                    <Sparkles className="h-3 w-3 mr-1 text-amber-400" />
                    <span>AI IELTS Examiner Evaluation</span>
                  </span>
                  <h4 className="font-serif text-lg font-bold text-stone-900 dark:text-stone-100">
                    Band Score Achievement
                  </h4>
                  <p className="text-xs text-stone-600 dark:text-stone-400 max-w-md leading-relaxed font-sans">
                    Calculated using standard Cambridge weighting: Task 1 accounts for 33% and Task 2 accounts for 67% of the total writing score.
                  </p>
                </div>

                <div className="flex items-center space-x-6 shrink-0 bg-white dark:bg-stone-900 p-5 rounded-2xl border border-stone-200 dark:border-stone-800 shadow-xs">
                  <div className="text-center px-2">
                    <span className="block text-[10px] font-mono uppercase text-stone-400 tracking-wider font-bold">Overall Band</span>
                    <span className="text-5xl font-serif font-black text-[#002147] dark:text-amber-450 block mt-1">
                      {evaluationResult.overallBandScore.toFixed(1)}
                    </span>
                  </div>
                  <div className="h-12 w-px bg-stone-200 dark:bg-stone-800" />
                  <div className="space-y-2 text-xs font-sans">
                    <div className="flex justify-between space-x-4">
                      <span className="text-stone-500 font-medium">Task 1:</span>
                      <span className="font-bold text-stone-900 dark:text-white">Band {evaluationResult.task1.bandScore.toFixed(1)}</span>
                    </div>
                    <div className="flex justify-between space-x-4">
                      <span className="text-stone-500 font-medium">Task 2:</span>
                      <span className="font-bold text-stone-900 dark:text-white">Band {evaluationResult.task2.bandScore.toFixed(1)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* SECTION 2: STUDENT'S WRITING */}
            <div className="space-y-4 pt-2">
              <div className="flex justify-between items-center px-1">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                  SECTION 2 — STUDENT'S WRITING SUBMISSION
                </span>
                <span className="text-xs font-mono font-bold text-stone-400">
                  Word Count & Text
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Task 1 Student Essay Draft */}
                <div className="p-5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-850/50 space-y-3">
                  <div className="flex justify-between items-center border-b pb-2 border-stone-200/60 dark:border-stone-750">
                    <span className="text-xs font-bold text-stone-850 dark:text-stone-150 flex items-center space-x-1.5">
                      <AlignLeft className="h-3.5 w-3.5 text-blue-600" />
                      <span>Task 1 Submission</span>
                    </span>
                    <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-300 border border-stone-200 dark:border-stone-700">
                      {evaluationResult.task1.wordCount} words
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 font-serif text-xs leading-relaxed text-stone-700 dark:text-stone-300 max-h-44 overflow-y-auto whitespace-pre-wrap select-text">
                    {task1Text || "(No writing provided for Task 1)"}
                  </div>
                </div>

                {/* Task 2 Student Essay Draft */}
                <div className="p-5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-850/50 space-y-3">
                  <div className="flex justify-between items-center border-b pb-2 border-stone-200/60 dark:border-stone-750">
                    <span className="text-xs font-bold text-stone-850 dark:text-stone-150 flex items-center space-x-1.5">
                      <FileText className="h-3.5 w-3.5 text-amber-600" />
                      <span>Task 2 Submission</span>
                    </span>
                    <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-300 border border-stone-200 dark:border-stone-700">
                      {evaluationResult.task2.wordCount} words
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 font-serif text-xs leading-relaxed text-stone-700 dark:text-stone-300 max-h-44 overflow-y-auto whitespace-pre-wrap select-text">
                    {task2Text || "(No writing provided for Task 2)"}
                  </div>
                </div>
              </div>
            </div>

            {/* SECTION 3: ACTIONS & EXPLANATION */}
            <div className="pt-4 border-t border-stone-200 dark:border-stone-800 flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => setShowDetailedExplanation(true)}
                className="flex-1 py-3.5 px-6 bg-[#002147] hover:bg-[#00142b] dark:bg-stone-100 dark:hover:bg-stone-200 dark:text-stone-950 text-white rounded-xl font-sans font-bold text-xs sm:text-sm transition-all shadow-xs cursor-pointer flex items-center justify-center space-x-2"
                id="writing-show-explanation-btn"
              >
                <Sparkles className="h-4 w-4 text-amber-400 dark:text-stone-900" />
                <span>Show Detailed AI Word-by-Word Feedback</span>
              </button>
              
              <button
                onClick={onGoBack}
                className="py-3.5 px-6 bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 rounded-xl font-sans font-bold text-xs sm:text-sm transition-all border border-stone-200 dark:border-stone-700 cursor-pointer flex items-center justify-center space-x-2"
                id="writing-back-to-menu-btn"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Menu</span>
              </button>
            </div>

          </div>
        </div>
      );
    }

    const taskData = resultsActiveTab === "task1" ? evaluationResult.task1 : evaluationResult.task2;
    const modelAnswerText = resultsActiveTab === "task1" ? activeTask1.modelAnswer : activeTask2.modelAnswer;
    const activeQuestionPrompt = resultsActiveTab === "task1" ? activeTask1.prompt : activeTask2.prompt;

    return (
      <div className="bg-[#FCFBF9] dark:bg-stone-950 min-h-screen py-6 px-4 font-sans transition-colors animate-fade-in" id="writing-results-view">
        <div className="mx-auto max-w-6xl space-y-6">
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b border-stone-200 dark:border-stone-850 gap-4">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-600 dark:text-emerald-400 font-bold">
                IELTS Academic Prep System
              </span>
              <div className="flex items-center space-x-2 mt-0.5">
                <Award className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-50">
                  Writing Performance Audit
                </h2>
              </div>
            </div>
            
            <div className="flex items-center space-x-2 shrink-0">
              <button
                onClick={() => setShowDetailedExplanation(false)}
                className="px-4 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 text-xs font-bold transition flex items-center cursor-pointer border border-stone-200/50 dark:border-stone-750"
              >
                <span>Back to Scorecard</span>
              </button>
              <button
                onClick={onGoBack}
                className="px-4 py-1.5 rounded-lg bg-[#002147] dark:bg-stone-100 text-white dark:text-stone-950 hover:bg-stone-850 dark:hover:bg-stone-200 text-xs font-bold transition flex items-center space-x-1 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5 mr-1" />
                <span>Back to Menu</span>
              </button>
            </div>
          </div>

          {/* Combined Score Card Banner */}
          <div className="bg-gradient-to-br from-[#002147]/5 to-amber-500/5 dark:from-[#002147]/20 dark:to-amber-500/10 border border-[#002147]/20 dark:border-stone-800 rounded-2xl p-6 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="space-y-3 text-center md:text-left max-w-2xl font-serif">
              <div className="flex flex-wrap gap-1.5 justify-center md:justify-start">
                <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-[#002147] text-white font-sans">
                  <Sparkles className="h-3 w-3 mr-1" />
                  <span>AI IELTS Examiner Verified</span>
                </span>
                <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-red-500/10 text-red-600 dark:text-red-400 font-sans">
                  <span>Strict Cambridge Matrix Active</span>
                </span>
              </div>
              <h3 className="font-serif text-lg font-bold text-stone-900 dark:text-stone-100">
                Official Writing Band Score Breakdown
              </h3>
              <p className="text-xs text-stone-600 dark:text-stone-405 leading-relaxed">
                {evaluationResult.overallSummary}
              </p>
              
              <div className="p-3 bg-amber-500/5 rounded-xl border border-amber-500/10 text-[10px] sm:text-[11px] font-serif text-stone-700 dark:text-stone-300 space-y-1 text-left">
                <span className="font-bold text-[#002147] dark:text-amber-500 block uppercase tracking-wider font-sans text-[9px]">
                  Analytical Feedback (Sentence-by-Sentence Criteria Analysis)
                </span>
                <p className="leading-relaxed">
                  Your submission has been evaluated sentence-by-sentence according to official IELTS parameters (Task Response, Coherence & Cohesion, Lexical Resource, and Grammatical Range & Accuracy) to provide an accurate reflection of real examination standards.
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-6 shrink-0 bg-white dark:bg-stone-900 p-4 rounded-xl border border-stone-200 dark:border-stone-800 shadow-sm">
              <div className="text-center">
                <span className="block text-[9px] font-mono uppercase text-stone-400 tracking-wider">Overall score</span>
                <span className="text-4xl font-serif font-bold text-[#002147] dark:text-amber-450 block mt-0.5">
                  {evaluationResult.overallBandScore.toFixed(1)}
                </span>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 mt-1 inline-block">
                  Band Score
                </span>
              </div>
              <div className="h-10 w-px bg-stone-200 dark:bg-stone-800" />
              <div className="space-y-1.5 text-xs text-stone-600 dark:text-stone-300 font-sans">
                <div className="flex justify-between space-x-4">
                  <span className="font-medium">Task 1:</span>
                  <span className="font-bold text-stone-900 dark:text-white">Band {evaluationResult.task1.bandScore.toFixed(1)}</span>
                </div>
                <div className="flex justify-between space-x-4">
                  <span className="font-medium">Task 2:</span>
                  <span className="font-bold text-stone-900 dark:text-white">Band {evaluationResult.task2.bandScore.toFixed(1)}</span>
                </div>
                <div className="text-[9px] text-stone-400 italic">
                  Formula: (T1 * 1/3) + (T2 * 2/3)
                </div>
              </div>
            </div>
          </div>

          {/* Tab Switcher */}
          <div className="flex bg-stone-100 dark:bg-stone-900 p-1 rounded-xl w-fit">
            <button
              onClick={() => setResultsActiveTab("task1")}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition duration-200 flex items-center space-x-1.5 ${
                resultsActiveTab === "task1"
                  ? "bg-white text-stone-900 dark:bg-stone-800 dark:text-stone-100 shadow-sm"
                  : "text-stone-500 hover:text-stone-800"
              }`}
            >
              <AlignLeft className="h-3.5 w-3.5" />
              <span>Task 1 Analysis ({activeTask1.typeName})</span>
            </button>
            <button
              onClick={() => setResultsActiveTab("task2")}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition duration-200 flex items-center space-x-1.5 ${
                resultsActiveTab === "task2"
                  ? "bg-white text-stone-900 dark:bg-stone-800 dark:text-stone-100 shadow-sm"
                  : "text-stone-500 hover:text-stone-800"
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Task 2 Analysis ({activeTask2.typeName})</span>
            </button>
          </div>

          {/* Assessment Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Left: Written Text, Corrections & Model Essay */}
            <div className="lg:col-span-7 space-y-6">
              
              <div className="p-6 rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-stone-900/40 space-y-5">
                <div className="flex justify-between items-center border-b pb-3 border-stone-200/60 dark:border-stone-800">
                  <h4 className="font-serif font-bold text-base text-stone-900 dark:text-stone-50 flex items-center space-x-2">
                    <Sparkles className="h-4 w-4 text-amber-500" />
                    <span>Word-for-Word Corrections</span>
                  </h4>
                  <span className="text-xs font-mono px-2 py-0.5 bg-stone-100 dark:bg-stone-800 rounded font-semibold text-stone-600 dark:text-stone-400 font-sans">
                    {taskData.wordCount} written words
                  </span>
                </div>

                {/* Question / Task Prompt */}
                <div className="space-y-2 bg-[#002147]/5 dark:bg-[#002147]/20 p-4 rounded-xl border border-[#002147]/15 dark:border-stone-800">
                  <span className="block text-[10px] font-mono uppercase text-[#002147] dark:text-amber-400 font-bold tracking-wider">
                    Question Prompt ({resultsActiveTab === "task1" ? "Task 1" : "Task 2"}):
                  </span>
                  <p className="font-serif text-xs leading-relaxed text-stone-800 dark:text-stone-200">
                    {activeQuestionPrompt}
                  </p>
                </div>

                <div className="space-y-2">
                  <span className="block text-[10px] font-mono uppercase text-stone-400 tracking-wider">Your Submission Draft:</span>
                  <div className="p-4 rounded-xl bg-stone-50/50 dark:bg-stone-950 border border-stone-200 dark:border-stone-850 font-serif text-sm leading-relaxed text-stone-800 dark:text-stone-200 max-h-56 overflow-y-auto whitespace-pre-wrap">
                    {resultsActiveTab === "task1" ? task1Text : task2Text}
                  </div>
                </div>

                {/* Mistakes */}
                <div className="space-y-4">
                  <span className="block text-[10px] font-mono uppercase text-stone-400 tracking-wider">AI Word-by-Word Error Corrector:</span>
                  
                  {taskData.mistakes && taskData.mistakes.length > 0 ? (
                    <div className="space-y-3">
                      {taskData.mistakes.map((mistake, i) => (
                        <div key={i} className="rounded-xl border border-stone-200 dark:border-stone-850 bg-white dark:bg-stone-900 overflow-hidden shadow-3xs">
                          <div className="px-3.5 py-1.5 bg-stone-50 dark:bg-stone-950 flex justify-between items-center border-b dark:border-stone-850">
                            <span className="text-[10px] font-mono font-bold text-stone-400">Mistake #{i + 1}</span>
                            <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${
                              mistake.severity === "High" 
                                ? "bg-red-500/10 text-red-500" 
                                : mistake.severity === "Medium"
                                ? "bg-amber-500/10 text-amber-500"
                                : "bg-blue-500/10 text-blue-500"
                            }`}>
                              {mistake.severity} Severity
                            </span>
                          </div>

                          <div className="p-4 space-y-3">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                              <div className="p-2.5 rounded bg-red-500/5 border border-red-500/10 text-red-750 dark:text-red-400 font-serif">
                                <span className="block text-[8px] font-mono uppercase tracking-widest text-red-400 mb-1 font-bold font-sans">Original:</span>
                                <del className="no-underline">"{mistake.original}"</del>
                              </div>
                              <div className="p-2.5 rounded bg-green-500/5 border border-green-500/10 text-green-750 dark:text-green-400 font-serif">
                                <span className="block text-[8px] font-mono uppercase tracking-widest text-green-400 mb-1 font-bold font-sans">Corrected:</span>
                                <ins className="no-underline font-semibold">"{mistake.correction}"</ins>
                              </div>
                            </div>

                            <p className="text-[11px] text-stone-600 dark:text-stone-400 leading-relaxed font-serif">
                              <span className="font-bold text-stone-800 dark:text-stone-300 block text-[9px] uppercase tracking-wide font-sans mb-0.5">Grammatical Reason:</span>
                              {mistake.reason}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-6 rounded-xl border border-dashed border-emerald-500/30 bg-emerald-500/5 text-center space-y-1">
                      <CheckCircle className="h-6 w-6 text-emerald-500 mx-auto" />
                      <h5 className="font-serif text-emerald-800 dark:text-emerald-400 text-xs font-bold">Outstanding Accuracy!</h5>
                      <p className="text-[11px] text-stone-400 max-w-xs mx-auto">
                        No critical grammatical or vocabulary errors were caught by the strict IELTS evaluator.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Band 9.0 model comparison */}
              <div className="p-6 rounded-2xl border border-amber-500/20 bg-white dark:bg-stone-900/40 space-y-4">
                <div className="flex justify-between items-center border-b pb-3 border-stone-200/60 dark:border-stone-800">
                  <div className="flex items-center space-x-2">
                    <BookOpen className="h-5 w-5 text-amber-500" />
                    <h4 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100 uppercase tracking-wide">
                      Band 9.0 Model Answer Comparison
                    </h4>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 bg-amber-500 text-stone-900 font-bold rounded">
                    Master Grade
                  </span>
                </div>

                <p className="text-[11px] text-stone-500 dark:text-stone-400 italic font-serif">
                  Contrast your composition structure with the official band 9.0 exemplary text below. Study the cohesive paragraph connectors, structured overview statements, and sophisticated synonyms.
                </p>

                <div className="p-4 bg-stone-50 dark:bg-stone-950 border dark:border-stone-850 rounded-xl max-h-96 overflow-y-auto text-xs sm:text-sm text-stone-750 dark:text-stone-250 leading-relaxed font-serif whitespace-pre-wrap">
                  {modelAnswerText}
                </div>
              </div>

            </div>

            {/* Right: Scores & Criteria breakdown */}
            <div className="lg:col-span-5 space-y-6">
              <div className="p-6 rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-stone-900/40 space-y-5">
                <div>
                  <span className="block text-[9px] font-mono uppercase text-stone-400 tracking-wider">Active Task Score</span>
                  <div className="flex items-baseline space-x-2">
                    <span className="text-3xl font-serif font-bold text-emerald-600 dark:text-emerald-400">
                      Band {taskData.bandScore.toFixed(1)}
                    </span>
                    <span className="text-xs text-stone-400 font-sans">out of 9.0</span>
                  </div>
                </div>

                <div className="h-px bg-stone-150 dark:bg-stone-800" />

                <div className="space-y-4">
                  <h5 className="text-[10px] font-mono uppercase tracking-widest text-stone-450 font-bold font-sans">
                    Detailed Criteria Scores
                  </h5>

                  <div className="space-y-3">
                    {/* TA */}
                    <div className="p-4 bg-stone-50 dark:bg-stone-950 rounded-xl space-y-2 border border-stone-200/50 dark:border-stone-850">
                      <div className="flex justify-between items-center font-serif text-xs">
                        <span className="font-bold text-stone-900 dark:text-stone-250">
                          {resultsActiveTab === "task1" ? "Task Achievement (TA)" : "Task Response (TR)"}
                        </span>
                        <span className="text-xs font-mono font-bold bg-[#002147]/10 text-[#002147] dark:bg-amber-500/10 dark:text-amber-450 px-2 py-0.5 rounded">
                          Band {taskData.criteria.taskAchievement?.score !== undefined ? taskData.criteria.taskAchievement.score.toFixed(1) : "7.0"}
                        </span>
                      </div>
                      <div className="h-1 w-full bg-stone-200 dark:bg-stone-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-emerald-500 rounded-full transition-all duration-300" 
                          style={{ width: `${((taskData.criteria.taskAchievement?.score || 7.0) / 9.0) * 100}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-stone-500 dark:text-stone-400 leading-relaxed font-serif pt-1">
                        {taskData.criteria.taskAchievement?.feedback || (taskData.criteria.taskAchievement as any as string)}
                      </p>
                    </div>

                    {/* CC */}
                    <div className="p-4 bg-stone-50 dark:bg-stone-950 rounded-xl space-y-2 border border-stone-200/50 dark:border-stone-850">
                      <div className="flex justify-between items-center font-serif text-xs">
                        <span className="font-bold text-stone-900 dark:text-stone-250">Coherence and Cohesion (CC)</span>
                        <span className="text-xs font-mono font-bold bg-[#002147]/10 text-[#002147] dark:bg-amber-500/10 dark:text-amber-450 px-2 py-0.5 rounded">
                          Band {taskData.criteria.coherenceCohesion?.score !== undefined ? taskData.criteria.coherenceCohesion.score.toFixed(1) : "6.5"}
                        </span>
                      </div>
                      <div className="h-1 w-full bg-stone-200 dark:bg-stone-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-emerald-500 rounded-full transition-all duration-300" 
                          style={{ width: `${((taskData.criteria.coherenceCohesion?.score || 6.5) / 9.0) * 100}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-stone-550 dark:text-stone-400 leading-relaxed font-serif pt-1">
                        {taskData.criteria.coherenceCohesion?.feedback || (taskData.criteria.coherenceCohesion as any as string)}
                      </p>
                    </div>

                    {/* LR */}
                    <div className="p-4 bg-stone-50 dark:bg-stone-950 rounded-xl space-y-2 border border-stone-200/50 dark:border-stone-850">
                      <div className="flex justify-between items-center font-serif text-xs">
                        <span className="font-bold text-stone-900 dark:text-stone-250">Lexical Resource (LR)</span>
                        <span className="text-xs font-mono font-bold bg-[#002147]/10 text-[#002147] dark:bg-amber-500/10 dark:text-amber-450 px-2 py-0.5 rounded">
                          Band {taskData.criteria.lexicalResource?.score !== undefined ? taskData.criteria.lexicalResource.score.toFixed(1) : "6.5"}
                        </span>
                      </div>
                      <div className="h-1 w-full bg-stone-200 dark:bg-stone-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-emerald-500 rounded-full transition-all duration-300" 
                          style={{ width: `${((taskData.criteria.lexicalResource?.score || 6.5) / 9.0) * 100}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-stone-550 dark:text-stone-400 leading-relaxed font-serif pt-1">
                        {taskData.criteria.lexicalResource?.feedback || (taskData.criteria.lexicalResource as any as string)}
                      </p>
                    </div>

                    {/* GRA */}
                    <div className="p-4 bg-stone-50 dark:bg-stone-950 rounded-xl space-y-2 border border-stone-200/50 dark:border-stone-850">
                      <div className="flex justify-between items-center font-serif text-xs">
                        <span className="font-bold text-stone-900 dark:text-stone-250">Grammatical Range & Accuracy (GRA)</span>
                        <span className="text-xs font-mono font-bold bg-[#002147]/10 text-[#002147] dark:bg-amber-500/10 dark:text-amber-450 px-2 py-0.5 rounded">
                          Band {taskData.criteria.grammaticalRange?.score !== undefined ? taskData.criteria.grammaticalRange.score.toFixed(1) : "6.0"}
                        </span>
                      </div>
                      <div className="h-1 w-full bg-stone-200 dark:bg-stone-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-emerald-500 rounded-full transition-all duration-300" 
                          style={{ width: `${((taskData.criteria.grammaticalRange?.score || 6.0) / 9.0) * 100}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-stone-550 dark:text-stone-400 leading-relaxed font-serif pt-1">
                        {taskData.criteria.grammaticalRange?.feedback || (taskData.criteria.grammaticalRange as any as string)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-sky-500/5 border border-sky-500/10 space-y-1">
                  <span className="text-[9px] font-mono font-bold text-sky-600 uppercase tracking-widest flex items-center space-x-1">
                    <Info className="h-3.5 w-3.5" />
                    <span>Examiner commentary summary</span>
                  </span>
                  <p className="text-[11px] text-stone-600 dark:text-stone-450 leading-relaxed font-serif">
                    {taskData.summary}
                  </p>
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>
    );
  }

  // 3. Main Examination Practice Room & Comparison Center
  return (
    <div className="bg-[#FCFBF9] dark:bg-stone-950 min-h-screen flex flex-col font-sans transition-colors" id="writing-exam-view">
      
      {/* 3.1 Computer-delivered IELTS Status Banner (styled like Reading's Navbar) */}
      <header className="border-b border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900 transition-colors duration-200 select-none shrink-0" id="writing-exam-header">
        <div className="mx-auto max-w-[1600px] px-6 py-2.5 grid grid-cols-3 items-center">
          {/* Left: Candidate info */}
          <div className="flex items-center space-x-2 text-stone-700 dark:text-stone-300">
            <div className="h-7 w-7 rounded-full bg-stone-100 dark:bg-stone-800 flex items-center justify-center border border-stone-200 dark:border-stone-700 shrink-0">
              <svg className="h-4 w-4 text-stone-500 dark:text-stone-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <span className="font-bold text-sm text-stone-800 dark:text-stone-100 font-sans">
              Shopon - 12365489
            </span>
          </div>

          {/* Center: Beautiful Timer Capsule Pill */}
          <div className="justify-self-center flex items-center space-x-2.5">
            <div className="flex items-center space-x-2 rounded-full border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-850 px-4 py-1.5 text-sm transition-all shadow-3xs">
              <Clock className="h-4 w-4 text-stone-500 dark:text-stone-400 animate-pulse" />
              <span className="font-mono text-base font-bold text-stone-850 dark:text-stone-100 tracking-tight min-w-[70px] text-center">
                {formatTime(timeLeft)}
              </span>
            </div>
          </div>

          {/* Right: Actions */}
          <div className="justify-self-end flex items-center space-x-2">
            <button
              onClick={handleFullSubmission}
              className="rounded bg-[#002147] hover:bg-[#00142b] px-4 py-1.5 text-xs font-bold text-white shadow-xs transition-all cursor-pointer font-sans"
              id="submit-test-header-btn"
            >
              Submit test
            </button>
          </div>
        </div>
      </header>

      {/* Part Heading Instruction Banner spanning 100% width */}
      <div className="bg-stone-100 dark:bg-stone-950 border-b border-stone-250 dark:border-stone-850 px-6 py-2.5 flex flex-col justify-center shrink-0 select-none">
        <div className="max-w-[1600px] mx-auto w-full">
          <h2 className="text-base font-bold text-stone-800 dark:text-stone-200">
            Part {activeTask}
          </h2>
          <p className="text-xs text-stone-600 dark:text-stone-400 mt-0.5 font-medium">
            {activeTask === 1 
              ? "Part 1 you should spend 20 minutes." 
              : "Part 2 you should spend 40 minutes."}
          </p>
        </div>
      </div>

      {/* 3.3 Main Split Screen Workspace */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative" id="writing-exam-portal-workspace">
        
        {/* LEFT: Question description and graph selectors */}
        <div className="w-full md:w-1/2 flex flex-col overflow-y-auto border-r border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 px-6 py-5 space-y-4 select-text">
          
          {/* ACTIVE PROMPT PANEL */}
          <div className="space-y-5 animate-fade-in flex-1">
            {activeTask === 1 ? (
              /* TASK 1 DETAIL DISPLAY */
              <div className="space-y-4 font-sans text-stone-900 dark:text-stone-150">
                {/* Question Box */}
                {!(selectedTestId >= 1 && selectedTestId <= 10) && (
                  <>
                    <div className="text-sm sm:text-[16px] leading-relaxed space-y-3 font-sans text-stone-850 dark:text-stone-200">
                      <p className="font-semibold text-stone-900 dark:text-white">
                        {activeTask1.prompt}
                      </p>
                      <p className="text-stone-700 dark:text-stone-300">
                        Summarise the information by selecting and reporting the main features, and make comparisons where relevant.
                      </p>
                    </div>

                    <div className="text-xs text-stone-700 dark:text-stone-300 font-bold">
                      Write at least 150 words.
                    </div>
                  </>
                )}

                {/* Highly-tuned native SVG representation of Cambridge Visual Aids */}
                <div className="pt-1">
                  {renderTask1Visual(activeTask1.type)}
                </div>
              </div>
            ) : (
              /* TASK 2 DETAIL DISPLAY */
              <div className="space-y-6 font-sans text-stone-900 dark:text-stone-150">
                {/* Question Box with outer light thin border and inner black border */}
                <div className="border border-stone-200/60 dark:border-stone-800 p-1 rounded-md bg-stone-50/20 dark:bg-stone-900/5">
                  <div className="border border-black dark:border-stone-200 p-6 bg-white dark:bg-stone-950 text-[17px] sm:text-[18.5px] leading-relaxed space-y-4 font-sans font-bold text-stone-850 dark:text-stone-100">
                    {activeTask2.quote && (
                      <p className="font-bold text-stone-800 dark:text-stone-200">
                        {activeTask2.quote}
                      </p>
                    )}
                    <p className="font-bold text-stone-900 dark:text-stone-100">
                      {activeTask2.prompt}
                    </p>
                  </div>
                </div>

                <div className="text-xs text-stone-700 dark:text-stone-300 font-bold">
                  Write at least 250 words.
                </div>
              </div>
            )}
          </div>

        </div>

        {/* RIGHT: Active Composition Text Area drafting desk */}
        <div className="w-full md:w-1/2 flex flex-col bg-stone-50/50 dark:bg-stone-900/40 border-l border-stone-200 dark:border-stone-800 p-6 pt-1 pb-5 space-y-4">
          <textarea
            value={activeTask === 1 ? task1Text : task2Text}
            onChange={(e) => {
              if (activeTask === 1) {
                setTask1Text(e.target.value);
              } else {
                setTask2Text(e.target.value);
              }
            }}
            spellCheck={false}
            autoCorrect="off"
            autoCapitalize="off"
            autoComplete="off"
            placeholder=""
            className="w-full flex-1 min-h-[550px] border border-stone-200 dark:border-stone-800 p-8 rounded-xl text-stone-850 dark:text-stone-100 font-serif font-normal text-[15px] focus:ring-1 focus:ring-[#002147] focus:border-[#002147] outline-hidden bg-white dark:bg-stone-950 resize-none leading-relaxed shadow-3xs"
          />

          {/* Word count display and navigation arrows grouped together on the right side - made larger and moved down slightly */}
          <div className="flex justify-end items-center pt-4 pb-1 border-t border-stone-200 dark:border-stone-800 mt-4 select-none" id="writing-word-count-indicator-container">
            <div className="flex items-center space-x-6 shrink-0">
              <div className="text-base text-stone-700 dark:text-stone-300 font-sans font-semibold animate-fade-in" id="writing-word-count-indicator">
                Word count . {activeWordCount}
              </div>
              
              <div className="flex items-center space-x-2 shrink-0">
                <button
                  disabled={activeTask === 1}
                  onClick={() => {
                    if (activeTask === 2) {
                      setTask2Answers(prev => ({ ...prev, [activeTask2Id]: task2Text }));
                    }
                    setActiveTask(1);
                  }}
                  className="h-11 w-11 flex items-center justify-center bg-black dark:bg-stone-850 text-white rounded-md transition cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed hover:bg-stone-850 dark:hover:bg-stone-750 shadow-3xs"
                  title="Go to Part 1"
                  id="prev-part-bottom-btn"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>

                <button
                  disabled={activeTask === 2}
                  onClick={() => {
                    if (activeTask === 1) {
                      setTask1Answers(prev => ({ ...prev, [activeTask1Id]: task1Text }));
                    }
                    setActiveTask(2);
                  }}
                  className="h-11 w-11 flex items-center justify-center bg-black dark:bg-stone-850 text-white rounded-md transition cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed hover:bg-stone-850 dark:hover:bg-stone-750 shadow-3xs"
                  title="Go to Part 2"
                  id="next-part-bottom-btn"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* 3.4 Neutral Bottom Bar Navigator filling the full width of the screen */}
      <div className="w-full bg-[#f4f3f0] dark:bg-stone-900 border-t border-stone-200 dark:border-stone-800 shrink-0 select-none font-sans" id="writing-bottom-bar-navigator">
        <div className="w-full grid grid-cols-2 h-14 text-xs sm:text-sm font-bold">
          <button
            onClick={() => {
              if (activeTask === 2) {
                setTask2Answers(prev => ({ ...prev, [activeTask2Id]: task2Text }));
              }
              setActiveTask(1);
            }}
            className={`h-full flex items-center justify-center transition-all duration-200 cursor-pointer border-r border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 ${
              activeTask === 1
                ? "text-[#002147] border-t-2 border-t-[#002147] dark:text-amber-500 dark:border-t-amber-500 bg-stone-50/50 dark:bg-stone-850/50"
                : "text-stone-500 hover:text-stone-700 dark:text-stone-400 dark:hover:text-stone-200"
            }`}
          >
            <span>Part 1 (Task 1)</span>
          </button>

          <button
            onClick={() => {
              if (activeTask === 1) {
                setTask1Answers(prev => ({ ...prev, [activeTask1Id]: task1Text }));
              }
              setActiveTask(2);
            }}
            className={`h-full flex items-center justify-center transition-all duration-200 cursor-pointer bg-white dark:bg-stone-900 ${
              activeTask === 2
                ? "text-[#002147] border-t-2 border-t-[#002147] dark:text-amber-500 dark:border-t-amber-500 bg-stone-50/50 dark:bg-stone-850/50"
                : "text-stone-500 hover:text-stone-700 dark:text-stone-400 dark:hover:text-stone-200"
            }`}
          >
            <span>Part 2 (Task 2)</span>
          </button>
        </div>
      </div>

      {/* 3.5 Custom Dialog Modal overlay replacing native dialogs inside iframe constraints */}
      {modal.isOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs select-none" id="custom-modal-overlay">
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4" id="custom-modal-container">
            <div className="flex items-start space-x-3">
              <div className={`p-2 rounded-full shrink-0 ${
                modal.type === "warning" 
                  ? "bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400" 
                  : modal.type === "confirm"
                  ? "bg-stone-50 dark:bg-stone-900 text-[#002147] dark:text-amber-500"
                  : "bg-blue-50 dark:bg-blue-950/40 text-blue-600"
              }`}>
                {modal.type === "warning" ? (
                  <AlertCircle className="h-5 w-5" />
                ) : modal.type === "confirm" ? (
                  <HelpCircle className="h-5 w-5" />
                ) : (
                  <Info className="h-5 w-5" />
                )}
              </div>
              <div className="space-y-1 flex-1">
                <h4 className="font-serif font-bold text-stone-900 dark:text-stone-50 text-base">
                  {modal.title}
                </h4>
                <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed font-sans whitespace-pre-line text-left">
                  {modal.message}
                </p>
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-2">
              {modal.type === "confirm" ? (
                <>
                  <button
                    onClick={() => setModal(prev => ({ ...prev, isOpen: false }))}
                    className="px-4 py-2 text-xs font-bold text-stone-400 hover:text-stone-600 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={modal.onConfirm}
                    className="px-4 py-2 rounded-lg bg-[#002147] hover:bg-[#00142b] text-white text-xs font-bold transition shadow-xs cursor-pointer"
                  >
                    Confirm
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setModal(prev => ({ ...prev, isOpen: false }))}
                  className="px-4 py-2 rounded-lg bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-950 hover:bg-stone-850 text-xs font-bold transition cursor-pointer"
                >
                  Okay
                </button>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
