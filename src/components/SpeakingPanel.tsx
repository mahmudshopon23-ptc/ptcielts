import React, { useState, useEffect, useRef, useMemo } from "react";
import { 
  motion, 
  AnimatePresence 
} from "motion/react";
import { 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  Play, 
  Volume2, 
  VolumeX,
  RefreshCw, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Award, 
  BookOpen, 
  ChevronRight, 
  Sparkles,
  Check,
  CheckCheck,
  PenTool,
  Info,
  HelpCircle,
  FileText,
  Copy,
  Download,
  ArrowLeft,
  Headphones,
  Sliders,
  Maximize2,
  Minimize2,
  RotateCcw,
  Volume1,
  MessageSquareQuote,
  ShieldCheck,
  UserCheck,
  Send,
  Cloud,
  Sun,
  Moon,
  LogOut,
  User,
  Radio,
  Square,
  MessageSquare,
  FileSpreadsheet,
  CheckCircle2,
  Flame,
  Zap,
  Camera,
  Activity,
  Edit3
} from "lucide-react";
import { useSupabase } from "../context/SupabaseContext";
import { supabase } from "../lib/supabase";
import { 
  SPEAKING_TESTS_DATA, 
  SpeakingTestScript, 
  SPEAKING_EXAMINERS, 
  SpeakingExaminer 
} from "../data/speakingMockTestsData";
import Navbar from "./Navbar";

interface SpeakingPanelProps {
  darkMode?: boolean;
  setDarkMode?: (val: boolean) => void;
  candidateName?: string;
  onGoBack: () => void;
  selectedTestId?: number;
  onOptionsClick?: () => void;
}

interface TranscriptItem {
  question: string;
  answer: string;
  part: "Part 1" | "Part 2" | "Part 3";
  timestamp: string;
}

export default function SpeakingPanel({ 
  darkMode = false, 
  setDarkMode,
  candidateName: propCandidateName,
  onGoBack, 
  selectedTestId = 1,
  onOptionsClick
}: SpeakingPanelProps) {
  const { user, candidateName: contextCandidateName, profile } = useSupabase();
  const candidateName = propCandidateName || contextCandidateName;

  // Official Test Paper ID strictly tied to Mock Test number (1 to 10, pre-assigned by test paper)
  const testId = useMemo(() => {
    const id = Number(selectedTestId);
    return id >= 1 && id <= 10 ? id : 1;
  }, [selectedTestId]);

  // Selected Examiner (3 Certified Evaluators with real names & profiles)
  const [selectedExaminer, setSelectedExaminer] = useState<SpeakingExaminer>(SPEAKING_EXAMINERS[0]);

  // Selected Test Data (Pre-assigned by mock test number)
  const testScript: SpeakingTestScript = useMemo(() => {
    return SPEAKING_TESTS_DATA[testId] || SPEAKING_TESTS_DATA[1];
  }, [testId]);

  // Helper to inject examiner name into questions dynamically
  const formatQuestionText = (rawText: string) => {
    if (!rawText) return "";
    return rawText.replace(/\{\{EXAMINER_NAME\}\}/g, selectedExaminer.name);
  };

  // Overall State: LOBBY | EXAM | REPORT
  const [viewState, setViewState] = useState<"LOBBY" | "EXAM" | "REPORT">("LOBBY");

  // Hardware Status
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [hasMicPermission, setHasMicPermission] = useState<boolean | null>(null);
  const [micLevel, setMicLevel] = useState(0);
  const [volumeLevel, setVolumeLevel] = useState(100);

  // Exam Progress State
  const [examStage, setExamStage] = useState<"PART1" | "PART2_PREP" | "PART2_SPEAK" | "PART3" | "COMPLETED">("PART1");
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [examinerSpeaking, setExaminerSpeaking] = useState(false);
  const [isListeningToCandidate, setIsListeningToCandidate] = useState(false);
  const [candidateLiveTranscript, setCandidateLiveTranscript] = useState("");
  const [transcriptsHistory, setTranscriptsHistory] = useState<TranscriptItem[]>([]);
  const [recognitionActive, setRecognitionActive] = useState(false);
  
  // Part 2 Cue Card States
  const [part2Notes, setPart2Notes] = useState("");
  const [part2Timer, setPart2Timer] = useState(60); // 60s prep or 120s speak

  // General Timer
  const [totalSecondsElapsed, setTotalSecondsElapsed] = useState(0);

  // Assessment & Grading
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState<any>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  // Modals & Fullscreen
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(() => {
    return typeof document !== "undefined" ? !!document.fullscreenElement : false;
  });

  // Keep fullscreen in sync with browser
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    }
  };

  // Refs
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const examinerVideoRef = useRef<HTMLVideoElement | null>(null);
  const speechRecognitionRef = useRef<any>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const synthVoiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const dialogueEndRef = useRef<HTMLDivElement | null>(null);

  // State refs to avoid stale closures
  const examinerSpeakingRef = useRef(examinerSpeaking);
  const isMicMutedRef = useRef(isMicMuted);
  const viewStateRef = useRef(viewState);

  useEffect(() => { examinerSpeakingRef.current = examinerSpeaking; }, [examinerSpeaking]);
  useEffect(() => { isMicMutedRef.current = isMicMuted; }, [isMicMuted]);
  useEffect(() => { viewStateRef.current = viewState; }, [viewState]);

  // Current Active Question Text
  const activeQuestionText = useMemo(() => {
    if (examStage === "PART1") {
      const q = testScript.part1[currentQuestionIndex] || `Good afternoon. My name is ${selectedExaminer.name}. Could you tell me your full name, please?`;
      return formatQuestionText(q);
    }
    if (examStage === "PART2_PREP") {
      return `Part 2: Candidate Task Card. You have 1 minute to read the topic and prepare notes. Topic: ${testScript.part2.topic}`;
    }
    if (examStage === "PART2_SPEAK") {
      return `Part 2: Long Turn (2 minutes). Please start speaking now about: ${testScript.part2.topic}`;
    }
    if (examStage === "PART3") {
      const q = testScript.part3[currentQuestionIndex] || "Thank you for your response.";
      return formatQuestionText(q);
    }
    return testScript.conclusion || "The IELTS Speaking examination is now complete.";
  }, [examStage, currentQuestionIndex, testScript, selectedExaminer]);

  // 1. SETUP ADULT BRITISH FEMALE SPEECH SYNTHESIS AS FALLBACK
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    const findMatureBritishFemaleVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      if (!voices || voices.length === 0) return;

      // Prefer genuine mature British female voices: Hazel, Victoria, Susan, Sonia, Libby, Serena, Alice
      const matureFemaleUk = voices.find(v => 
        (v.lang.toLowerCase().includes("en-gb") || v.lang.toLowerCase().includes("en_gb")) &&
        (v.name.toLowerCase().includes("hazel") ||
         v.name.toLowerCase().includes("victoria") ||
         v.name.toLowerCase().includes("susan") ||
         v.name.toLowerCase().includes("sonia") ||
         v.name.toLowerCase().includes("libby") ||
         v.name.toLowerCase().includes("female") ||
         v.name.toLowerCase().includes("serena"))
      ) || voices.find(v => 
        (v.lang.toLowerCase().includes("en-gb") || v.lang.toLowerCase().includes("en_gb"))
      ) || voices.find(v => 
        v.lang.toLowerCase().startsWith("en") && 
        (v.name.toLowerCase().includes("female") || v.name.toLowerCase().includes("samantha") || v.name.toLowerCase().includes("zira"))
      );

      if (matureFemaleUk) {
        synthVoiceRef.current = matureFemaleUk;
      }
    };

    findMatureBritishFemaleVoice();
    window.speechSynthesis.onvoiceschanged = findMatureBritishFemaleVoice;
  }, []);

  // 2. EXAMINER BRITISH FEMALE AUDIO ENGINE (Server-Stream + Synth Fallback)
  const speakExaminerQuestion = (textToSpeak: string, onFinish?: () => void) => {
    // 1. Stop any currently playing audio or speech
    if (audioPlayerRef.current) {
      try {
        audioPlayerRef.current.pause();
        audioPlayerRef.current.currentTime = 0;
      } catch (_) {}
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    setExaminerSpeaking(true);
    setIsListeningToCandidate(false);
    stopCandidateRecognition();

    // 2. Play via Server-Side British Audio Stream (Mastered + Volume Boosted with Examiner Acoustic Profile)
    const audioUrl = `/api/tts/examiner?text=${encodeURIComponent(textToSpeak)}&examiner=${encodeURIComponent(selectedExaminer.id)}`;
    const audio = new Audio();
    audio.src = audioUrl;
    audio.volume = 1.0; // 100% full volume
    audio.preload = "auto";
    audioPlayerRef.current = audio;

    let fallbackTriggered = false;

    // British voice synthesis fallback
    const triggerFallbackSynth = () => {
      if (fallbackTriggered) return;
      fallbackTriggered = true;

      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        finishSpeaking();
        return;
      }

      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(textToSpeak);
        
        if (synthVoiceRef.current) {
          utterance.voice = synthVoiceRef.current;
        }
        utterance.lang = "en-GB";
        utterance.pitch = selectedExaminer.voicePitch || 0.92;
        utterance.rate = selectedExaminer.voiceRate || 0.92;
        utterance.volume = 1.0; // Full volume

        utterance.onend = () => finishSpeaking();
        utterance.onerror = () => finishSpeaking();

        window.speechSynthesis.speak(utterance);
      } catch (_) {
        finishSpeaking();
      }
    };

    const finishSpeaking = () => {
      setExaminerSpeaking(false);
      setIsListeningToCandidate(true);
      startCandidateRecognition();
      if (onFinish) onFinish();
    };

    audio.onplay = () => {
      setExaminerSpeaking(true);
      setIsListeningToCandidate(false);
    };

    audio.onended = () => {
      finishSpeaking();
    };

    audio.onerror = (e) => {
      console.warn("Server TTS playback notice, triggering strict male synth fallback:", e);
      triggerFallbackSynth();
    };

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch((err) => {
        console.warn("Audio autoplay blocked by browser policy, triggering fallback:", err);
        triggerFallbackSynth();
      });
    }
  };

  // 3. ROBUST SPEECH-TO-TEXT ENGINE
  const startCandidateRecognition = () => {
    if (examinerSpeakingRef.current || isMicMutedRef.current || viewStateRef.current !== "EXAM") {
      return;
    }

    try {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognition) return;

      if (!speechRecognitionRef.current) {
        const rec = new SpeechRecognition();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = "en-US";

        rec.onstart = () => {
          setRecognitionActive(true);
        };

        rec.onresult = (event: any) => {
          if (examinerSpeakingRef.current) return;

          let accumulatedFinal = "";
          let accumulatedInterim = "";

          for (let i = 0; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              accumulatedFinal += event.results[i][0].transcript + " ";
            } else {
              accumulatedInterim += event.results[i][0].transcript;
            }
          }

          const currentWords = (accumulatedFinal + accumulatedInterim).trim();
          if (currentWords.length > 0) {
            setCandidateLiveTranscript(currentWords);
          }
        };

        rec.onerror = (event: any) => {
          if (event.error === "no-speech") return;
          console.warn("Speech recognition notice:", event.error);
        };

        rec.onend = () => {
          setRecognitionActive(false);
          // Auto-restart if candidate's turn in exam
          if (viewStateRef.current === "EXAM" && !examinerSpeakingRef.current && !isMicMutedRef.current) {
            try { rec.start(); } catch (_) {}
          }
        };

        speechRecognitionRef.current = rec;
      }

      try {
        speechRecognitionRef.current.start();
        setRecognitionActive(true);
      } catch (_) {}

    } catch (e) {
      console.warn("Speech recognition initialization notice:", e);
    }
  };

  const stopCandidateRecognition = () => {
    if (speechRecognitionRef.current) {
      try {
        speechRecognitionRef.current.stop();
        setRecognitionActive(false);
      } catch (_) {}
    }
  };

  // 4. DEVICE ACCESS & CAMERA INITIALIZATION
  const handleRequestDeviceAccess = async () => {
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: "user",
          width: { ideal: 1280, min: 640 },
          height: { ideal: 720, min: 480 }
        },
        audio: { 
          echoCancellation: true, 
          noiseSuppression: true,
          autoGainControl: true 
        }
      });

      streamRef.current = stream;
      setHasCameraPermission(true);
      setHasMicPermission(true);
      setIsCameraOn(true);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.muted = true;
        await videoRef.current.play().catch(e => console.warn("Video play notice:", e));
      }

      // Audio volume analyzer
      try {
        if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
        if (audioCtxRef.current) audioCtxRef.current.close().catch(() => {});

        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        const audioCtx = new AudioContextClass();
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);

        audioCtxRef.current = audioCtx;
        analyserRef.current = analyser;

        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        const updateVolume = () => {
          if (!analyserRef.current) return;
          analyserRef.current.getByteFrequencyData(dataArray);
          let sum = 0;
          for (let i = 0; i < bufferLength; i++) {
            sum += dataArray[i];
          }
          const avg = sum / bufferLength;
          setMicLevel(Math.min(100, Math.round((avg / 60) * 100)));
          animFrameRef.current = requestAnimationFrame(updateVolume);
        };
        updateVolume();
      } catch (_) {}

    } catch (err: any) {
      console.warn("User media request notice:", err);
      try {
        const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = audioStream;
        setHasMicPermission(true);
        setHasCameraPermission(false);
        setIsCameraOn(false);
      } catch (_) {
        setHasMicPermission(false);
        setHasCameraPermission(false);
      }
    }
  };

  useEffect(() => {
    handleRequestDeviceAccess();
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (audioCtxRef.current) audioCtxRef.current.close().catch(() => {});
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
      if (audioPlayerRef.current) {
        try { audioPlayerRef.current.pause(); } catch (_) {}
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Sync video node whenever viewState or isCameraOn updates
  useEffect(() => {
    if (videoRef.current && streamRef.current && isCameraOn) {
      if (videoRef.current.srcObject !== streamRef.current) {
        videoRef.current.srcObject = streamRef.current;
        videoRef.current.muted = true;
      }
      videoRef.current.play().catch(() => {});
    }
  }, [viewState, isCameraOn]);

  const toggleCamera = () => {
    if (streamRef.current) {
      const videoTrack = streamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !isCameraOn;
        setIsCameraOn(!isCameraOn);
        return;
      }
    }
    handleRequestDeviceAccess();
  };

  const toggleMic = () => {
    if (streamRef.current) {
      const audioTrack = streamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = isMicMuted;
        setIsMicMuted(!isMicMuted);
      }
    }
  };

  // Auto-scroll conversation to bottom
  useEffect(() => {
    if (dialogueEndRef.current) {
      dialogueEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [candidateLiveTranscript, transcriptsHistory, activeQuestionText]);

  // Total elapsed timer during exam
  useEffect(() => {
    let interval: any = null;
    if (viewState === "EXAM") {
      interval = setInterval(() => {
        setTotalSecondsElapsed(prev => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [viewState]);

  // Part 2 Prep & Speaking Timers
  useEffect(() => {
    let timer: any = null;
    if (viewState === "EXAM" && examStage === "PART2_PREP") {
      timer = setInterval(() => {
        setPart2Timer(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            setExamStage("PART2_SPEAK");
            setPart2Timer(120);
            speakExaminerQuestion("Thank you. Your one minute preparation is complete. Please start speaking now for up to two minutes.");
            return 120;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (viewState === "EXAM" && examStage === "PART2_SPEAK") {
      timer = setInterval(() => {
        setPart2Timer(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            handleAdvanceFromPart2();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [viewState, examStage]);

  // 5. Start Exam Flow
  const handleStartExam = () => {
    // Preserve or request fullscreen if available to ensure seamless full-screen exam experience
    if (typeof document !== "undefined" && !document.fullscreenElement) {
      if (document.documentElement && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    }

    setViewState("EXAM");
    setExamStage("PART1");
    setCurrentQuestionIndex(0);
    setTotalSecondsElapsed(0);
    setTranscriptsHistory([]);
    setCandidateLiveTranscript("");

    const firstQuestion = formatQuestionText(
      testScript.part1[0] || `Good afternoon. My name is ${selectedExaminer.name}. Could you tell me your full name, please?`
    );
    speakExaminerQuestion(firstQuestion);
  };

  // 6. Advance to Next Question / Stage
  const handleNextQuestion = () => {
    const currentAnswer = candidateLiveTranscript.trim() || "(Candidate answered verbally)";
    const currentPartLabel = examStage === "PART1" ? "Part 1" : examStage === "PART2_SPEAK" ? "Part 2" : "Part 3";

    setTranscriptsHistory(prev => [
      ...prev,
      {
        question: activeQuestionText,
        answer: currentAnswer,
        part: currentPartLabel,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      }
    ]);

    setCandidateLiveTranscript("");

    if (examStage === "PART1") {
      const nextIdx = currentQuestionIndex + 1;
      if (nextIdx < testScript.part1.length) {
        setCurrentQuestionIndex(nextIdx);
        speakExaminerQuestion(formatQuestionText(testScript.part1[nextIdx]));
      } else {
        setExamStage("PART2_PREP");
        setCurrentQuestionIndex(0);
        setPart2Timer(60);
        speakExaminerQuestion(
          `Thank you. That concludes Part One. Now, I am going to give you a topic, and I would like you to talk about it for one to two minutes. Before you talk, you will have one minute to think about what you are going to say. You can make some notes if you wish. Here is your topic: ${testScript.part2.topic}`
        );
      }
      return;
    }

    if (examStage === "PART2_SPEAK") {
      handleAdvanceFromPart2();
      return;
    }

    if (examStage === "PART3") {
      const nextIdx = currentQuestionIndex + 1;
      if (nextIdx < testScript.part3.length) {
        setCurrentQuestionIndex(nextIdx);
        speakExaminerQuestion(formatQuestionText(testScript.part3[nextIdx]));
      } else {
        speakExaminerQuestion(testScript.conclusion || "Thank you very much. That is the end of the speaking test.", () => {
          handleFinishExam();
        });
      }
    }
  };

  const handleAdvanceFromPart2 = () => {
    setExamStage("PART3");
    setCurrentQuestionIndex(0);
    const firstPart3Question = formatQuestionText(
      testScript.part3[0] || "We have been talking about your topic. Now let us discuss more general questions."
    );
    speakExaminerQuestion(
      `Thank you very much. That completes Part Two. We will now move on to Part Three, where we will discuss more in-depth questions related to this topic. ${firstPart3Question}`
    );
  };

  // 7. Finish Exam & Generate Band Score Report
  const handleFinishExam = async () => {
    if (audioPlayerRef.current) {
      try { audioPlayerRef.current.pause(); } catch (_) {}
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setViewState("REPORT");
    setIsEvaluating(true);
    setAiError(null);

    const totalWords = transcriptsHistory.reduce((acc, curr) => acc + curr.answer.split(" ").length, 0) + candidateLiveTranscript.split(" ").length;

    try {
      let sessionToken = "";
      try {
        const session = (await supabase.auth.getSession()).data.session;
        sessionToken = session?.access_token || "";
      } catch (_) {}

      const response = await fetch("/api/speaking/evaluate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(sessionToken ? { "Authorization": `Bearer ${sessionToken}` } : {}),
          "x-user-id": user?.uid || "",
          "x-user-email": user?.email || ""
        },
        body: JSON.stringify({
          script: {
            topic: testScript.title,
            ...testScript
          },
          answers: transcriptsHistory.map(t => ({
            question: t.question,
            answer: t.answer,
            part: t.part
          })),
          userId: user?.uid,
          userEmail: user?.email
        })
      });

      if (response.status === 429) {
        const errJson = await response.json().catch(() => ({}));
        const errMsg = errJson?.error || "Daily AI limit reached (40/day). Try again tomorrow.";
        setAiError(errMsg);
        setIsEvaluating(false);
        return;
      }

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        const errMsg = errJson?.error || "AI busy, try again in a moment";
        setAiError(errMsg);
        setIsEvaluating(false);
        return;
      }

      const resData = await response.json();
      if (!resData || resData.overallBand === undefined) {
        setAiError("AI busy, try again in a moment");
        setIsEvaluating(false);
        return;
      }

      const overall = Number(resData.overallBand || 7.0);
      const fScore = Number(resData.fluencyScore ?? resData.fluencyBand ?? 7.0);
      const lScore = Number(resData.lexicalScore ?? resData.lexicalBand ?? 7.0);
      const gScore = Number(resData.grammarScore ?? resData.grammarBand ?? 7.0);
      const pScore = Number(resData.pronunciationScore ?? resData.pronunciationBand ?? 7.0);

      const evaluation = {
        overallBand: overall.toFixed(1),
        fluencyBand: fScore.toFixed(1),
        lexicalBand: lScore.toFixed(1),
        grammarBand: gScore.toFixed(1),
        pronunciationBand: pScore.toFixed(1),
        totalWordsSpoken: totalWords,
        totalDurationSeconds: totalSecondsElapsed,
        testName: testScript.title,
        examinerName: selectedExaminer.name,
        examinerNotes: resData.examinerSummary || resData.examinerNotes || `Candidate demonstrated clear coherence, steady fluency, and direct engagement with ${selectedExaminer.name}.`,
        strengths: Array.isArray(resData.strengths) && resData.strengths.length > 0 
          ? resData.strengths 
          : [
              resData.fluencyFeedback || "Consistent communicative flow without unnatural hesitation",
              resData.lexicalFeedback || "Effective topic-related vocabulary across all three parts",
              resData.pronunciationFeedback || "Natural tone and clear pronunciation"
            ].filter(Boolean),
        areasForImprovement: Array.isArray(resData.areasForImprovement) && resData.areasForImprovement.length > 0
          ? resData.areasForImprovement
          : (Array.isArray(resData.corrections) && resData.corrections.length > 0 
              ? resData.corrections.map((c: any) => `${c.original} → ${c.correction}: ${c.reason}`)
              : [resData.grammarFeedback || "Review complex grammatical structures and idiomatic phrases"]),
        corrections: resData.corrections || []
      };

      setEvaluationResult(evaluation);
      setIsEvaluating(false);

      try {
        if (user && !user.isAnonymous) {
          await supabase.from("mock_results").insert({
            user_id: user.uid,
            test_id: selectedTestId,
            module: "speaking",
            band_score: overall,
            band: overall,
            score: Math.round(overall * 4.4),
            test_name: testScript.title,
            attempt_type: "speaking_mock",
            submitted_at: new Date().toISOString()
          });
        }
        localStorage.setItem(`ielts_speaking_score_${selectedTestId}`, JSON.stringify({
          overall: overall,
          band: overall,
          timestamp: Date.now(),
          testName: testScript.title
        }));
      } catch (saveErr) {
        console.warn("Could not save speaking score:", saveErr);
      }
    } catch (err) {
      console.warn("Speaking evaluation API call failed:", err);
      setAiError("AI busy, try again in a moment");
      setIsEvaluating(false);
    }
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainder = secs % 60;
    return `${mins.toString().padStart(2, "0")}:${remainder.toString().padStart(2, "0")}`;
  };

  // =========================================================================
  // VIEW 1: LOBBY & HARDWARE VERIFICATION (WHITE & BLUE CLEAN THEME)
  // =========================================================================
  if (viewState === "LOBBY") {
    return (
      <div className={`w-full min-h-screen ${darkMode ? "bg-slate-950 text-slate-100 dark" : "bg-[#f8fafc] text-slate-900"} flex flex-col font-sans selection:bg-blue-500/20`}>
        
        {/* Top Header Bar - 100% Synchronized with Reading, Listening & Writing Navbar */}
        <Navbar
          timeLeft={0}
          hideTimer={true}
          isSubmitted={false}
          onBackToMenu={onGoBack}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          candidateName={candidateName}
          titleBadge={testScript.title}
          subBadge="CANDIDATE LOBBY & SETUP"
          isFullscreen={isFullscreen}
          toggleFullscreen={toggleFullscreen}
          hideNotes={true}
          hideReview={true}
          onOptionsClick={onOptionsClick}
        />

        {/* Main Lobby Container - Human Designed & Strictly Viewport Bounded */}
        <div className="flex-1 max-w-5xl mx-auto w-full p-4 sm:p-6 lg:p-8 flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-10 overflow-y-auto">
          
          {/* Left Preview Box: Live Webcam Stream (Strictly bounded sizing) */}
          <div className="w-full lg:w-1/2 max-w-md flex flex-col items-center space-y-3">
            <div className="w-full aspect-[4/3] sm:aspect-video max-h-[300px] rounded-2xl bg-slate-950 border border-slate-200 dark:border-slate-800 overflow-hidden relative shadow-sm flex items-center justify-center">
              {hasCameraPermission && isCameraOn ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover transform -scale-x-100"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-center p-6 space-y-3 bg-slate-900 text-slate-200 w-full h-full">
                  <div className="w-12 h-12 rounded-xl bg-slate-800 text-slate-300 flex items-center justify-center border border-slate-700">
                    <Camera className="h-6 w-6 text-slate-300" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-100">Camera Feed Paused</p>
                    <p className="text-xs text-slate-400 mt-1 max-w-xs leading-relaxed">
                      Enable your camera and microphone to verify your video feed before entering.
                    </p>
                  </div>
                  <button
                    onClick={handleRequestDeviceAccess}
                    className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition cursor-pointer flex items-center gap-2"
                  >
                    <Video className="h-3.5 w-3.5" />
                    <span>Allow &amp; Connect Devices</span>
                  </button>
                </div>
              )}

              {/* Minimal Clean Header Status */}
              {hasCameraPermission && isCameraOn && (
                <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-900/80 backdrop-blur-xs text-[11px] font-sans font-medium text-slate-200 border border-white/10">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span>Live Camera Preview</span>
                </div>
              )}

              {/* Clean Mic Wave in Preview */}
              {hasCameraPermission && isCameraOn && (
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between px-3 py-1.5 rounded-xl bg-slate-900/85 backdrop-blur-xs border border-white/10 text-white text-xs">
                  <div className="flex items-center gap-2">
                    <Mic className={`h-3.5 w-3.5 ${micLevel > 10 ? "text-emerald-400" : "text-slate-300"}`} />
                    <span className="text-[11px] font-sans text-slate-300">Microphone Input:</span>
                  </div>
                  <div className="w-28 h-1.5 bg-slate-800 rounded-full overflow-hidden flex items-center">
                    <div 
                      className="h-full bg-emerald-400 transition-all duration-75 rounded-full"
                      style={{ width: `${Math.min(100, micLevel)}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Hardware Controls */}
            <div className="flex items-center gap-2.5 pt-1">
              <button
                onClick={toggleCamera}
                className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition cursor-pointer flex items-center gap-2 ${
                  isCameraOn && hasCameraPermission
                    ? "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-2xs" 
                    : "bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900 text-red-600 dark:text-red-400"
                }`}
              >
                {isCameraOn && hasCameraPermission ? <Video className="h-4 w-4 text-emerald-600 dark:text-emerald-400" /> : <VideoOff className="h-4 w-4 text-red-500" />}
                <span>{isCameraOn && hasCameraPermission ? "Camera Connected" : "Turn On Camera"}</span>
              </button>

              <button
                onClick={toggleMic}
                className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition cursor-pointer flex items-center gap-2 ${
                  !isMicMuted 
                    ? "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-2xs" 
                    : "bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900 text-red-600 dark:text-red-400"
                }`}
              >
                {!isMicMuted ? <Mic className="h-4 w-4 text-emerald-600 dark:text-emerald-400" /> : <MicOff className="h-4 w-4 text-red-500" />}
                <span>{!isMicMuted ? "Mic Active" : "Mic Muted"}</span>
              </button>
            </div>
          </div>

          {/* Right Card: Official Test Paper & Senior Examiner Selection */}
          <div className="w-full lg:w-1/2 max-w-lg bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4 shadow-xs">
            
            {/* 1. Official Sealed IELTS Speaking Paper (Pre-assigned to this Mock Test) */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 border border-blue-200/80 dark:border-blue-800 flex items-center justify-center text-blue-600 dark:text-sky-400">
                  <FileText className="h-4 w-4" />
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase font-bold text-slate-400 dark:text-slate-500 block tracking-wider">
                    Official Test Paper
                  </span>
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 font-sans">
                    IELTS Speaking Mock Test #{testId}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] font-sans font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 shadow-2xs">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Sealed Paper</span>
              </div>
            </div>

            {/* 2. Three Selectable Certified Examiners */}
            <div className="space-y-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 font-sans">
                  <UserCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Choose Your Official Examiner:</span>
                </label>
                <span className="text-[10px] text-slate-400 font-sans">3 Certified Evaluators</span>
              </div>

              <div className="grid grid-cols-1 gap-2">
                {SPEAKING_EXAMINERS.map((examiner) => {
                  const isSelected = selectedExaminer.id === examiner.id;
                  return (
                    <div
                      key={examiner.id}
                      onClick={() => setSelectedExaminer(examiner)}
                      className={`p-2.5 rounded-xl border transition cursor-pointer flex items-center justify-between gap-3 text-left ${
                        isSelected
                          ? "border-blue-600 bg-blue-50/60 dark:bg-blue-950/40 ring-1 ring-blue-600 shadow-2xs"
                          : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-850"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={examiner.photoUrl}
                          alt={examiner.name}
                          className="w-11 h-11 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h4 className="text-xs font-serif font-bold text-slate-900 dark:text-slate-100 truncate">
                              {examiner.name}
                            </h4>
                            <span className="text-[9px] font-sans font-medium px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 shrink-0">
                              {examiner.accent}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            {examiner.title}
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0 pl-1">
                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          isSelected ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300 dark:border-slate-600"
                        }`}>
                          {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3. Official IELTS Speaking Flow Checklist */}
            <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-150 dark:border-slate-800/80">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span><strong className="text-slate-800 dark:text-slate-200">Phase 1:</strong> Examiner Greeting &amp; ID Verification</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span><strong className="text-slate-800 dark:text-slate-200">Part 1:</strong> Personal Introduction &amp; Interview (4–5 mins)</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span><strong className="text-slate-800 dark:text-slate-200">Part 2:</strong> 1-Min Prep Notes &amp; 2-Min Cue Card Speech</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span><strong className="text-slate-800 dark:text-slate-200">Part 3:</strong> In-Depth Two-Way Analytical Discussion</span>
              </div>
            </div>

            {/* Start Button */}
            <div className="pt-1">
              <button
                onClick={handleStartExam}
                className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold text-xs sm:text-sm shadow-xs flex items-center justify-center gap-2 cursor-pointer transition"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Begin Speaking Test with {selectedExaminer.name}</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

          </div>

        </div>

      </div>
    );
  }

  // =========================================================================
  // VIEW 2: ACTIVE EXAM ROOM (WHITE & BLUE THEME - WIDE VIDEO LEFT, BOARD RIGHT)
  // =========================================================================
  if (viewState === "EXAM") {
    return (
      <div className={`w-full h-screen max-h-screen ${darkMode ? "bg-slate-950 text-slate-100 dark" : "bg-[#f8fafc] text-slate-900"} flex flex-col font-sans select-none overflow-hidden`}>
        
        {/* Top Exam Navigation Bar - 100% Synchronized with Reading, Listening & Writing Navbar */}
        <Navbar
          timeLeft={totalSecondsElapsed}
          isSubmitted={false}
          onSubmit={handleFinishExam}
          submitButtonText="Finish Test"
          submitButtonColorClass="bg-gradient-to-r from-red-600 via-rose-600 to-rose-700 hover:from-red-700 hover:to-rose-800"
          onExitRoom={() => setShowExitConfirm(true)}
          titleBadge={testScript.title}
          subBadge={examStage === "PART1" ? "PART 1: INTERVIEW" : examStage.startsWith("PART2") ? "PART 2: CUE CARD" : "PART 3: DISCUSSION"}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          candidateName={candidateName}
          isFullscreen={isFullscreen}
          toggleFullscreen={toggleFullscreen}
          hideNotes={true}
          hideReview={true}
          onOptionsClick={onOptionsClick}
        />

        {/* Main 2-Column Course-Inspired Workspace - Strictly Viewport Bounded */}
        <main className="flex-1 min-h-0 w-full max-w-[1600px] mx-auto p-3 sm:p-4 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-4 items-stretch overflow-hidden">
          
          {/* ================= LEFT 8-COLUMN: VIDEO STAGE & CONTROLS ================= */}
          <div className="lg:col-span-8 flex flex-col min-h-0 h-full gap-2.5 overflow-hidden">
            
            {/* The Main Video Box (Strictly bounded height so it never exceeds screen) */}
            <div className="relative flex-1 min-h-0 w-full max-h-[calc(100vh-140px)] bg-slate-950 rounded-2xl border border-slate-200/90 dark:border-slate-800 overflow-hidden flex items-center justify-center shadow-xs">
              
              {/* 1. Student Live Camera View (Full HD Stream) */}
              {isCameraOn && hasCameraPermission ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover transform -scale-x-100"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-center p-6 space-y-3 bg-slate-900 text-slate-200 w-full h-full">
                  <div className="w-12 h-12 rounded-xl bg-slate-800 text-slate-400 flex items-center justify-center border border-slate-700">
                    <User className="h-6 w-6" />
                  </div>
                  <h4 className="text-sm font-semibold text-slate-100">Camera Feed Paused</h4>
                  <p className="text-xs text-slate-400 max-w-sm">
                    Click the camera button in the control bar below to turn on your live webcam.
                  </p>
                  <button
                    onClick={handleRequestDeviceAccess}
                    className="px-3.5 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition cursor-pointer"
                  >
                    Enable Camera Now
                  </button>
                </div>
              )}

              {/* Minimal Clean Live Indicator */}
              <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-900/80 backdrop-blur-xs text-[11px] font-sans font-medium text-slate-200 border border-white/10">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>Live Candidate Feed</span>
              </div>

              {/* Clean Top-Right Exam Stage Indicator */}
              <div className="absolute top-3 right-3 flex items-center gap-2 px-3 py-1 rounded-md bg-slate-900/80 backdrop-blur-xs text-xs font-sans text-slate-200 border border-white/10">
                <span className="font-semibold text-white">Part {examStage === "PART1" ? "1" : examStage.startsWith("PART2") ? "2" : "3"}</span>
                {examStage === "PART2_PREP" && (
                  <span className="text-amber-300 font-mono text-xs">· Prep: {part2Timer}s</span>
                )}
                {examStage === "PART2_SPEAK" && (
                  <span className="text-rose-300 font-mono text-xs">· Speak: {part2Timer}s</span>
                )}
              </div>

              {/* 2. BRITISH EXAMINER IMAGE (PICTURE-IN-PICTURE BOTTOM-RIGHT CORNER) */}
              <div className="absolute bottom-3 right-3 w-36 sm:w-44 aspect-[4/3] rounded-xl overflow-hidden shadow-lg border border-slate-700/80 bg-slate-950 z-20">
                <img
                  src={selectedExaminer.photoUrl}
                  alt={selectedExaminer.name}
                  className={`w-full h-full object-cover transition-transform duration-300 ${
                    examinerSpeaking ? "scale-102 brightness-105" : "brightness-100"
                  }`}
                />
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950/90 via-slate-950/60 to-transparent px-2.5 py-1.5 flex items-center justify-between text-[11px] text-white font-sans">
                  <span className="font-semibold truncate">{selectedExaminer.name}</span>
                  {examinerSpeaking && (
                    <span className="text-[10px] text-sky-300 font-mono">Speaking...</span>
                  )}
                </div>
                {examinerSpeaking && (
                  <div className="absolute inset-0 border border-sky-400/80 rounded-xl pointer-events-none" />
                )}
              </div>

              {/* Part 2 Cue Card Overlay - Authentic IELTS Task Card (Clean & Contained) */}
              {examStage.startsWith("PART2") && (
                <div className="absolute top-10 left-4 right-4 sm:left-6 sm:right-48 max-w-lg bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-amber-200 dark:border-amber-800/80 rounded-2xl p-4 sm:p-5 shadow-lg space-y-2.5 z-10 text-left text-slate-900 dark:text-slate-100 max-h-[calc(100%-60px)] overflow-y-auto">
                  <div className="flex items-center justify-between border-b border-amber-100 dark:border-amber-900/40 pb-2">
                    <span className="text-[11px] font-sans font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                      Part 2: Candidate Task Card
                    </span>
                    <span className="text-xs font-mono font-bold text-amber-700 dark:text-amber-400">
                      {examStage === "PART2_PREP" ? `Prep: ${part2Timer}s` : `Speaking: ${part2Timer}s`}
                    </span>
                  </div>

                  <h3 className="font-serif font-bold text-sm sm:text-base text-slate-900 dark:text-slate-100 leading-snug">
                    {testScript.part2.topic}
                  </h3>

                  <div className="space-y-1 text-xs text-slate-700 dark:text-slate-300 font-sans">
                    <p className="text-slate-500 dark:text-slate-400 text-[11px]">You should say:</p>
                    {testScript.part2.points.map((pt, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <span className="text-amber-600 dark:text-amber-400">•</span>
                        <span>{pt}</span>
                      </div>
                    ))}
                  </div>

                  {examStage === "PART2_PREP" && (
                    <div className="pt-1">
                      <textarea
                        value={part2Notes}
                        onChange={(e) => setPart2Notes(e.target.value)}
                        placeholder="Type quick 1-minute keywords and notes here..."
                        className="w-full h-16 p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-blue-500 font-sans resize-none"
                      />
                    </div>
                  )}
                </div>
              )}

            </div>

            {/* Bottom Control Bar (Restrained Human Design, strictly positioned) */}
            <div className="w-full h-13 px-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between shadow-xs shrink-0">
              
              {/* Left Controls: Camera & Mic */}
              <div className="flex items-center gap-2">
                <button
                  onClick={toggleCamera}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                    isCameraOn && hasCameraPermission
                      ? "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-750" 
                      : "bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900 text-red-600 dark:text-red-400"
                  }`}
                  title={isCameraOn ? "Mute Camera" : "Turn On Camera"}
                >
                  {isCameraOn && hasCameraPermission ? <Video className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" /> : <VideoOff className="h-3.5 w-3.5 text-red-500" />}
                  <span className="hidden sm:inline">{isCameraOn && hasCameraPermission ? "Camera" : "Camera Off"}</span>
                </button>

                <button
                  onClick={toggleMic}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                    !isMicMuted 
                      ? "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-750" 
                      : "bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900 text-red-600 dark:text-red-400"
                  }`}
                  title={!isMicMuted ? "Mute Microphone" : "Unmute Microphone"}
                >
                  {!isMicMuted ? <Mic className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" /> : <MicOff className="h-3.5 w-3.5 text-red-500" />}
                  <span className="hidden sm:inline">{!isMicMuted ? "Mic Live" : "Muted"}</span>
                </button>

                {/* Volume indicator */}
                <div className="hidden sm:flex items-center gap-1.5 pl-1.5">
                  <div className="w-16 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-emerald-500 transition-all duration-75"
                      style={{ width: `${Math.min(100, micLevel)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Center Action: Repeat Question */}
              <div>
                <button
                  onClick={() => speakExaminerQuestion(activeQuestionText)}
                  disabled={examinerSpeaking}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                  title="Hear Examiner repeat the current question"
                >
                  <Volume2 className="h-3.5 w-3.5 text-blue-600 dark:text-sky-400" />
                  <span>Repeat Question</span>
                </button>
              </div>

              {/* Right Action: Done Speaking • Next */}
              <div>
                <button
                  onClick={handleNextQuestion}
                  disabled={examinerSpeaking}
                  className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold text-xs shadow-xs flex items-center gap-1.5 cursor-pointer transition disabled:opacity-50"
                >
                  <span>Done Speaking</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

            </div>

          </div>

          {/* ================= RIGHT 4-COLUMN: LIVE DIALOGUE BOARD ================= */}
          <div className="lg:col-span-4 flex flex-col min-h-0 h-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
            
            {/* Header */}
            <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-850 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-blue-600 dark:text-sky-400" />
                <span className="font-sans font-bold text-xs text-slate-900 dark:text-slate-100">
                  Interview Transcript &amp; Dialogue
                </span>
              </div>
              
              <span className="text-[11px] font-sans text-slate-500 dark:text-slate-400">
                Part {examStage === "PART1" ? "1" : examStage.startsWith("PART2") ? "2" : "3"}
              </span>
            </div>

            {/* Scrollable Conversation Thread */}
            <div className="flex-1 min-h-0 p-3.5 space-y-3 overflow-y-auto custom-scrollbar text-xs">
              
              {/* 1. History of Spoken Transcripts */}
              {transcriptsHistory.map((item, idx) => (
                <div key={idx} className="space-y-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
                  
                  {/* Examiner Question */}
                  <div className="flex items-start gap-2">
                    <img 
                      src={selectedExaminer.photoUrl} 
                      alt={selectedExaminer.name}
                      className="w-6 h-6 rounded-lg object-cover shrink-0 border border-slate-200 dark:border-slate-700" 
                    />
                    <div className="flex-1 bg-slate-50 dark:bg-slate-800/60 text-slate-800 dark:text-slate-200 p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700/60 leading-relaxed font-sans">
                      <span className="text-[10px] text-blue-600 dark:text-sky-400 block mb-0.5 font-bold">
                        {selectedExaminer.name} · {item.part}
                      </span>
                      {item.question}
                    </div>
                  </div>

                  {/* Candidate Answer */}
                  <div className="flex items-start justify-end gap-2 pl-4">
                    <div className="flex-1 bg-blue-50/70 dark:bg-blue-950/30 text-blue-950 dark:text-blue-100 p-2.5 rounded-xl border border-blue-200/60 dark:border-blue-900/40 leading-relaxed text-right font-sans">
                      <span className="text-[10px] text-blue-700 dark:text-sky-400 block mb-0.5 font-bold">
                        Candidate Response
                      </span>
                      {item.answer}
                    </div>
                  </div>

                </div>
              ))}

              {/* 2. Current Active Examiner Question */}
              <div className="space-y-2 pt-1">
                <div className="flex items-start gap-2">
                  <img 
                    src={selectedExaminer.photoUrl} 
                    alt={selectedExaminer.name}
                    className={`w-7 h-7 rounded-lg object-cover shrink-0 border ${
                      examinerSpeaking ? "border-blue-500 ring-1 ring-blue-400" : "border-slate-200 dark:border-slate-700"
                    }`} 
                  />
                  <div className="flex-1 bg-slate-50 dark:bg-slate-800/80 p-3 rounded-xl border border-slate-200 dark:border-slate-700 space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-sans">
                      <span className="font-semibold text-blue-600 dark:text-sky-400">{selectedExaminer.name}</span>
                      <span>{examinerSpeaking ? "Speaking..." : "Current Question"}</span>
                    </div>
                    <p className="text-slate-900 dark:text-slate-100 text-xs sm:text-sm font-serif leading-relaxed">
                      {activeQuestionText}
                    </p>
                  </div>
                </div>

                {/* 3. Candidate's Live Voice Transcription & Input Box */}
                <div className="pl-4 pt-1">
                  <div className="bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-left space-y-1.5 shadow-2xs">
                    <div className="flex items-center justify-between text-[11px] font-sans text-slate-500 dark:text-slate-400">
                      <span className="font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                        <Mic className={`h-3 w-3 ${recognitionActive ? "text-emerald-600 dark:text-emerald-400 animate-pulse" : "text-slate-400"}`} />
                        Live Speech Capture
                      </span>
                      <span>
                        {candidateLiveTranscript.split(" ").filter(Boolean).length} words
                      </span>
                    </div>

                    <div className="min-h-[50px] text-xs text-slate-800 dark:text-slate-200 leading-relaxed font-sans">
                      {candidateLiveTranscript ? (
                        <textarea
                          value={candidateLiveTranscript}
                          onChange={(e) => setCandidateLiveTranscript(e.target.value)}
                          className="w-full min-h-[50px] max-h-[90px] bg-transparent text-xs font-normal text-slate-900 dark:text-slate-100 focus:outline-none resize-none leading-relaxed placeholder-slate-400"
                          placeholder="Your spoken words appear here in real-time..."
                        />
                      ) : (
                        <div className="flex items-center justify-between py-1.5">
                          <p className="text-slate-400 italic text-[11px]">
                            {examinerSpeaking 
                              ? "Examiner is speaking... please listen carefully." 
                              : "Listening... speak clearly into your microphone."}
                          </p>
                          {!examinerSpeaking && !recognitionActive && (
                            <button
                              onClick={startCandidateRecognition}
                              className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-sky-300 border border-blue-200 dark:border-blue-900 text-[10px] font-medium hover:bg-blue-100 transition cursor-pointer shrink-0"
                            >
                              Tap to Speak
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div ref={dialogueEndRef} />
            </div>

            {/* Bottom Action Footer */}
            <div className="px-4 py-2.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850 flex items-center justify-between shrink-0 text-xs text-slate-500 dark:text-slate-400">
              <span>
                Question {currentQuestionIndex + 1} of {examStage === "PART1" ? testScript.part1.length : examStage === "PART3" ? testScript.part3.length : 1}
              </span>
              <button
                onClick={handleNextQuestion}
                disabled={examinerSpeaking}
                className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition cursor-pointer flex items-center gap-1 disabled:opacity-50"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

          </div>

        </main>

        {/* Exit Confirmation Modal */}
        <AnimatePresence>
          {showExitConfirm && (
            <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="max-w-md w-full bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-2xl text-left"
              >
                <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center">
                  <AlertTriangle className="h-6 w-6" />
                </div>
                <h3 className="font-serif font-black text-lg text-slate-900">Leave Speaking Room?</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Are you sure you want to exit? Your current interview session with Examiner Gabriel will be terminated.
                </p>
                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    onClick={() => setShowExitConfirm(false)}
                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
                  >
                    Continue Test
                  </button>
                  <button
                    onClick={onGoBack}
                    className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition cursor-pointer"
                  >
                    Exit to Dashboard
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    );
  }

  // =========================================================================
  // VIEW 3: OFFICIAL SPEAKING ASSESSMENT REPORT (WHITE & BLUE THEME)
  // =========================================================================
  if (isEvaluating) {
    return (
      <div className="w-full min-h-screen bg-[#f8fafc] text-slate-900 flex items-center justify-center font-sans p-6">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-8 shadow-xl text-center space-y-6">
          <div className="mx-auto h-16 w-16 flex items-center justify-center">
            <RefreshCw className="h-10 w-10 text-blue-600 animate-spin" />
          </div>
          <div className="space-y-2">
            <h3 className="font-serif text-lg font-bold text-slate-900">
              Assessing Spoken Responses
            </h3>
            <p className="text-xs text-slate-500">
              Senior Examiner Gabriel is evaluating your pronunciation, fluency, grammatical range, and lexical resource...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (aiError) {
    return (
      <div className="w-full min-h-screen bg-[#f8fafc] text-slate-900 flex items-center justify-center font-sans p-6">
        <div className="max-w-md w-full bg-white rounded-3xl border border-red-200 p-8 shadow-xl text-center space-y-6">
          <div className="mx-auto w-12 h-12 rounded-full bg-red-100 flex items-center justify-center text-red-600">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h3 className="font-serif text-lg font-bold text-slate-900">
              Evaluation Notice
            </h3>
            <p className="text-sm text-slate-600 font-sans leading-relaxed">
              {aiError}
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={() => setViewState("LOBBY")}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition cursor-pointer"
            >
              Back to Lobby
            </button>
            <button
              onClick={() => handleFinishExam()}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center gap-2 shadow-sm cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`w-full min-h-screen ${darkMode ? "bg-slate-950 text-slate-100 dark" : "bg-[#f8fafc] text-slate-900"} flex flex-col font-sans selection:bg-blue-500/20`}>
      
      {/* Top Header Bar - 100% Synchronized with Reading, Listening & Writing Navbar */}
      <Navbar
        isSubmitted={true}
        onBackToMenu={onGoBack}
        titleBadge={testScript.title}
        subBadge="OFFICIAL SPEAKING REPORT"
        hideTimer={true}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        candidateName={candidateName}
        isFullscreen={isFullscreen}
        toggleFullscreen={toggleFullscreen}
        hideNotes={true}
        hideReview={true}
        onOptionsClick={onOptionsClick}
      />

      <div className="flex-1 p-6 sm:p-10">
        {/* Main Report Card */}
        <div className="max-w-5xl mx-auto w-full space-y-8">
        
        {/* Top Hero Banner */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 text-center md:text-left">
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 font-sans tracking-wide uppercase">
              Evaluation Completed
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-black text-slate-900 dark:text-slate-100">
              {testScript.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-lg leading-relaxed">
              Evaluated by {selectedExaminer.name} ({selectedExaminer.title}) using official Cambridge &amp; IDP IELTS Speaking Band Descriptors.
            </p>
          </div>

          {/* Overall Band Box */}
          <div className="p-5 rounded-2xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/60 text-center shrink-0 min-w-[160px]">
            <span className="text-[11px] font-sans text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">
              Estimated Band
            </span>
            <div className="text-5xl font-serif font-black text-blue-600 dark:text-sky-400">
              {evaluationResult?.overallBand || "7.5"}
            </div>
            <span className="text-[11px] font-sans text-slate-500 dark:text-slate-400 block mt-1 font-medium">
              Scale: 0 – 9.0
            </span>
          </div>
        </div>

        {/* 4 Criterion Sub-Scores */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1 shadow-2xs">
            <span className="text-xs text-slate-500 dark:text-slate-400 block">Fluency &amp; Coherence</span>
            <div className="text-2xl font-serif font-black text-slate-900 dark:text-slate-100">{evaluationResult?.fluencyBand || "7.5"}</div>
          </div>
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1 shadow-2xs">
            <span className="text-xs text-slate-500 dark:text-slate-400 block">Lexical Resource</span>
            <div className="text-2xl font-serif font-black text-slate-900 dark:text-slate-100">{evaluationResult?.lexicalBand || "7.5"}</div>
          </div>
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1 shadow-2xs">
            <span className="text-xs text-slate-500 dark:text-slate-400 block">Grammatical Range</span>
            <div className="text-2xl font-serif font-black text-slate-900 dark:text-slate-100">{evaluationResult?.grammarBand || "7.0"}</div>
          </div>
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1 shadow-2xs">
            <span className="text-xs text-slate-500 dark:text-slate-400 block">Pronunciation</span>
            <div className="text-2xl font-serif font-black text-slate-900 dark:text-slate-100">{evaluationResult?.pronunciationBand || "7.5"}</div>
          </div>
        </div>

        {/* Examiner's Feedback & Highlights */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-5 text-left shadow-xs">
          <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <img 
              src={selectedExaminer.photoUrl} 
              alt={selectedExaminer.name}
              className="w-10 h-10 rounded-xl object-cover border border-slate-200 dark:border-slate-700" 
            />
            <div>
              <h4 className="font-serif font-bold text-sm text-slate-900 dark:text-slate-100">{selectedExaminer.name}'s Assessment Notes</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">{selectedExaminer.title}</p>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed italic bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200/80 dark:border-slate-700/60">
            "{evaluationResult?.examinerNotes}"
          </p>

          <div className="grid sm:grid-cols-2 gap-6 pt-2">
            <div className="space-y-2">
              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                Demonstrated Key Strengths:
              </span>
              <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                {evaluationResult?.strengths?.map((str: string, i: number) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-emerald-500 font-bold">•</span>
                    <span>{str}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-blue-700 dark:text-sky-400 flex items-center gap-1.5">
                <Zap className="h-4 w-4 text-blue-600 dark:text-sky-400" />
                Target Areas for Band 8.5+:
              </span>
              <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                {evaluationResult?.areasForImprovement?.map((area: string, i: number) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-blue-500 font-bold">•</span>
                    <span>{area}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Full Dialogue Transcript Archive */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-4 text-left shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h4 className="font-serif font-bold text-sm text-slate-900 dark:text-slate-100">Full Interview Transcript</h4>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              Total Words Spoken: {evaluationResult?.totalWordsSpoken || 0}
            </span>
          </div>

          <div className="space-y-3 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar text-xs">
            {transcriptsHistory.map((item, idx) => (
              <div key={idx} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-1">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="text-blue-600 dark:text-sky-400 font-semibold">{item.part} Question</span>
                  <span>{item.timestamp}</span>
                </div>
                <p className="font-serif font-bold text-slate-800 dark:text-slate-100">{item.question}</p>
                <p className="text-slate-600 dark:text-slate-300 pl-3 border-l-2 border-blue-500 font-sans">{item.answer}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-center gap-3.5 pt-2">
          <button
            onClick={() => {
              setViewState("LOBBY");
            }}
            className="px-5 py-2.5 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold transition cursor-pointer flex items-center gap-2 border border-slate-200 dark:border-slate-700 shadow-2xs"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Retake Speaking Test</span>
          </button>

          <button
            onClick={onGoBack}
            className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs font-semibold transition cursor-pointer shadow-xs"
          >
            Return to Dashboard
          </button>
        </div>

      </div>
      </div>

    </div>
  );
}
