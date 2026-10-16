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
import { SPEAKING_TESTS_DATA, SpeakingTestScript } from "../data/speakingMockTestsData";

// Designated Senior British Examiner: Gabriel
export const EXAMINER_GABRIEL = {
  id: "gabriel",
  name: "Examiner Gabriel",
  title: "Senior British Council & Cambridge Evaluator",
  gender: "male" as const,
  accent: "British (RP)",
  langCode: "en-GB",
  style: "Formal, Meticulous & Encouraging",
  description: "Senior IELTS Speaking Examiner with 14+ years of international testing experience. Gabriel conducts authentic Part 1, Part 2 (Long Turn), and Part 3 (Analytical Discussion) with standard British RP pronunciation.",
  imageUrl: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=600",
  pitch: 0.80, // Deep masculine pitch
  rate: 0.90   // Measured British cadence
};

interface SpeakingPanelProps {
  darkMode?: boolean;
  onGoBack: () => void;
  selectedTestId?: number;
}

interface TranscriptItem {
  question: string;
  answer: string;
  part: "Part 1" | "Part 2" | "Part 3";
  timestamp: string;
}

export default function SpeakingPanel({ darkMode = false, onGoBack, selectedTestId = 1 }: SpeakingPanelProps) {
  const { user, candidateName, profile } = useSupabase();

  // Selected Test Data
  const testScript: SpeakingTestScript = useMemo(() => {
    return SPEAKING_TESTS_DATA[selectedTestId] || SPEAKING_TESTS_DATA[1];
  }, [selectedTestId]);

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
  const [selectedExaminerPhoto, setSelectedExaminerPhoto] = useState<string>("/assets/examiner/option1.jpg");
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
      return testScript.part1[currentQuestionIndex] || "Please introduce yourself briefly.";
    }
    if (examStage === "PART2_PREP") {
      return `Part 2: Candidate Task Card. You have 1 minute to read the topic and prepare notes. Topic: ${testScript.part2.topic}`;
    }
    if (examStage === "PART2_SPEAK") {
      return `Part 2: Long Turn (2 minutes). Please start speaking now about: ${testScript.part2.topic}`;
    }
    if (examStage === "PART3") {
      return testScript.part3[currentQuestionIndex] || "Thank you for your response.";
    }
    return "The IELTS Speaking examination is now complete.";
  }, [examStage, currentQuestionIndex, testScript]);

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

    // 2. Play via Server-Side Adult British Female Audio Stream (Mastered + Volume Boosted)
    const audioUrl = `/api/tts/examiner?text=${encodeURIComponent(textToSpeak)}`;
    const audio = new Audio();
    audio.src = audioUrl;
    audio.volume = 1.0; // 100% full volume
    audio.preload = "auto";
    audioPlayerRef.current = audio;

    let fallbackTriggered = false;

    // Mature British female voice synthesis fallback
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
        // 0.92 pitch eliminates any high-pitched child-like squeak, giving a warm, mature adult woman's tone
        utterance.pitch = 0.92;
        // 0.92 rate gives a calm, dignified British academic pacing
        utterance.rate = 0.92;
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

    const firstQuestion = testScript.part1[0] || "Could you tell me your full name, please?";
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
        speakExaminerQuestion(testScript.part1[nextIdx]);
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
        speakExaminerQuestion(testScript.part3[nextIdx]);
      } else {
        handleFinishExam();
      }
    }
  };

  const handleAdvanceFromPart2 = () => {
    setExamStage("PART3");
    setCurrentQuestionIndex(0);
    const firstPart3Question = testScript.part3[0] || "We have been talking about travel. Now let us discuss more general questions.";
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
        examinerName: EXAMINER_GABRIEL.name,
        examinerNotes: resData.examinerSummary || resData.examinerNotes || "Candidate demonstrated clear coherence, steady fluency, and direct engagement with Examiner Gabriel.",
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
      <div className="w-full min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col font-sans selection:bg-blue-500/20">
        
        {/* Top Header */}
        <header className="px-6 py-4 bg-white border-b border-slate-200 flex items-center justify-between shadow-2xs">
          <button
            onClick={onGoBack}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer border border-slate-200"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Exit to Dashboard</span>
          </button>

          <div className="flex items-center gap-3">
            <span className="px-3.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-mono font-bold uppercase tracking-wider">
              {testScript.title}
            </span>
          </div>
        </header>

        {/* Main Lobby Container */}
        <div className="flex-1 max-w-6xl mx-auto w-full p-6 sm:p-10 flex flex-col lg:flex-row items-center justify-center gap-8">
          
          {/* Left Preview Box: Live Webcam Stream */}
          <div className="w-full lg:w-1/2 flex flex-col items-center space-y-4">
            <div className="w-full aspect-video rounded-3xl bg-slate-900 border border-slate-200 overflow-hidden relative shadow-xl flex items-center justify-center">
              {hasCameraPermission && isCameraOn ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover transform -scale-x-100"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-center p-6 space-y-3 bg-slate-100 w-full h-full text-slate-700">
                  <div className="w-16 h-16 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-200">
                    <Camera className="h-8 w-8" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">Webcam Not Active</p>
                    <p className="text-xs text-slate-500 mt-1 max-w-xs">
                      Click below to allow camera &amp; microphone permissions to see your live video feed.
                    </p>
                  </div>
                  <button
                    onClick={handleRequestDeviceAccess}
                    className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 shadow-md shadow-blue-500/20 transition cursor-pointer flex items-center gap-2"
                  >
                    <Video className="h-4 w-4" />
                    <span>Allow &amp; Turn On Camera</span>
                  </button>
                </div>
              )}

              {/* Status overlay */}
              {hasCameraPermission && isCameraOn && (
                <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[11px] font-mono font-bold text-white">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>CANDIDATE FEED READY</span>
                </div>
              )}

              {/* Live Mic Wave in Preview */}
              {hasCameraPermission && isCameraOn && (
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between px-4 py-2.5 rounded-2xl bg-black/70 backdrop-blur-md border border-white/10 text-white">
                  <div className="flex items-center gap-2">
                    <Mic className={`h-4 w-4 ${micLevel > 10 ? "text-emerald-400" : "text-slate-300"}`} />
                    <span className="text-xs font-mono">Mic Volume:</span>
                  </div>
                  <div className="w-36 h-2 bg-slate-800 rounded-full overflow-hidden flex items-center">
                    <div 
                      className="h-full bg-gradient-to-r from-emerald-500 to-sky-400 transition-all duration-75 rounded-full"
                      style={{ width: `${micLevel}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Hardware Controls */}
            <div className="flex items-center gap-3">
              <button
                onClick={toggleCamera}
                className={`px-4 py-2.5 rounded-2xl border text-xs font-bold transition cursor-pointer flex items-center gap-2 ${
                  isCameraOn && hasCameraPermission
                    ? "bg-white border-slate-200 text-slate-800 hover:bg-slate-50 shadow-2xs" 
                    : "bg-red-50 border-red-200 text-red-600"
                }`}
              >
                {isCameraOn && hasCameraPermission ? <Video className="h-4 w-4 text-emerald-600" /> : <VideoOff className="h-4 w-4 text-red-500" />}
                <span>{isCameraOn && hasCameraPermission ? "Camera Connected" : "Turn On Camera"}</span>
              </button>

              <button
                onClick={toggleMic}
                className={`px-4 py-2.5 rounded-2xl border text-xs font-bold transition cursor-pointer flex items-center gap-2 ${
                  !isMicMuted 
                    ? "bg-white border-slate-200 text-slate-800 hover:bg-slate-50 shadow-2xs" 
                    : "bg-red-50 border-red-200 text-red-600"
                }`}
              >
                {!isMicMuted ? <Mic className="h-4 w-4 text-emerald-600" /> : <MicOff className="h-4 w-4 text-red-500" />}
                <span>{!isMicMuted ? "Mic Active" : "Mic Muted"}</span>
              </button>
            </div>
          </div>

          {/* Right Card: Senior Examiner Gabriel Bio & Enter Test */}
          <div className="w-full lg:w-1/2 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xl">
            
            {/* Examiner Header & Photo Options */}
            <div className="space-y-4 border-b border-slate-100 pb-5">
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <img
                    src={selectedExaminerPhoto}
                    alt="British Female Examiner"
                    className="w-16 h-16 rounded-2xl object-cover border-2 border-blue-500/40 shadow-md"
                  />
                  <div className="absolute -bottom-1 -right-1 bg-emerald-500 w-4 h-4 rounded-full border-2 border-white" />
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-blue-600 font-extrabold flex items-center gap-1">
                    <span>BRITISH FEMALE EXAMINER (RP)</span>
                    <ShieldCheck className="h-3.5 w-3.5" />
                  </span>
                  <h3 className="text-lg font-serif font-black text-slate-900">Examiner Eleanor</h3>
                  <p className="text-xs text-slate-500">Senior IELTS Speaking Evaluator (British Accent)</p>
                </div>
              </div>

              {/* 3 Selectable British Female Examiner Photo Cards */}
              <div className="space-y-2 pt-1">
                <span className="text-[11px] font-bold text-slate-600 block">
                  Select Examiner Image (৩টি ছবির যেকোনো একটি পছন্দ করুন):
                </span>
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { id: "/assets/examiner/option1.jpg", label: "Option 1", desc: "Corporate Suit" },
                    { id: "/assets/examiner/option2.jpg", label: "Option 2", desc: "Cambridge Style" },
                    { id: "/assets/examiner/option3.jpg", label: "Option 3", desc: "Desk Portrait" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedExaminerPhoto(opt.id)}
                      className={`p-1.5 rounded-xl border-2 transition text-left cursor-pointer flex flex-col items-center gap-1.5 ${
                        selectedExaminerPhoto === opt.id
                          ? "border-blue-600 bg-blue-50/60 shadow-sm"
                          : "border-slate-200 hover:border-slate-300 bg-white"
                      }`}
                    >
                      <img
                        src={opt.id}
                        alt={opt.label}
                        className="w-full aspect-[4/3] rounded-lg object-cover"
                      />
                      <span className={`text-[10px] font-bold ${selectedExaminerPhoto === opt.id ? "text-blue-700" : "text-slate-700"}`}>
                        {opt.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Test Specifications */}
            <div className="space-y-3 text-xs text-slate-700">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Part 1:</strong> Introduction &amp; 4-5 familiar questions (4-5 mins)</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Part 2:</strong> 1-Minute Prep Note + 2-Minute Cue Card Speech</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Part 3:</strong> In-depth two-way analytical discussion (4-5 mins)</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Voice Engine:</strong> British RP Voice + Live Speech-to-Text</span>
              </div>
            </div>

            {/* Start Button */}
            <div className="pt-2">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleStartExam}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-blue-600 via-sky-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm shadow-xl shadow-blue-600/25 flex items-center justify-center gap-2 cursor-pointer transition"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Enter Speaking Room with Examiner Gabriel</span>
                <ChevronRight className="h-4 w-4" />
              </motion.button>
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
      <div className="w-full min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col font-sans select-none overflow-hidden">
        
        {/* Top Exam Navigation Bar */}
        <header className="px-5 py-3.5 bg-white border-b border-slate-200 flex items-center justify-between z-30 shrink-0 shadow-2xs">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowExitConfirm(true)}
              className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer border border-slate-200 flex items-center gap-1.5"
            >
              <LogOut className="h-3.5 w-3.5 text-slate-500" />
              <span>Leave Room</span>
            </button>

            <div className="hidden sm:flex items-center gap-2">
              <span className="font-serif font-black text-sm text-slate-900">{testScript.title}</span>
              <span className="text-slate-300">•</span>
              <span className="text-xs text-blue-600 font-mono font-bold">
                {examStage === "PART1" ? "PART 1: INTERVIEW" : examStage.startsWith("PART2") ? "PART 2: CUE CARD" : "PART 3: DISCUSSION"}
              </span>
            </div>
          </div>

          {/* Center / Right Status & Timer */}
          <div className="flex items-center gap-4">
            {/* Live Time */}
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-mono font-bold text-slate-700">
              <Clock className="h-3.5 w-3.5 text-amber-500" />
              <span>{formatTime(totalSecondsElapsed)}</span>
            </div>

            {/* Fullscreen Toggle Button */}
            <button
              onClick={toggleFullscreen}
              title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer border border-slate-200 flex items-center justify-center"
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5 text-slate-600" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5 text-slate-600" />
              )}
            </button>

            {/* End Test Button */}
            <button
              onClick={handleFinishExam}
              className="px-4 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition cursor-pointer shadow-md shadow-rose-500/20"
            >
              Finish Test
            </button>
          </div>
        </header>

        {/* Main 2-Column Course-Inspired Workspace */}
        <main className="flex-1 w-full max-w-[1700px] mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch overflow-hidden">
          
          {/* ================= LEFT 8-COLUMN: WIDE CINEMATIC VIDEO CALL STAGE ================= */}
          <div className="lg:col-span-8 flex flex-col gap-3 min-h-[500px]">
            
            {/* The Main Video Box (Student Camera + Bottom Right Gabriel PiP) */}
            <div className="flex-1 w-full rounded-3xl bg-slate-900 border border-slate-300 overflow-hidden relative shadow-xl flex items-center justify-center">
              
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
                <div className="flex flex-col items-center justify-center text-center p-8 space-y-3 bg-slate-800 text-white w-full h-full">
                  <div className="w-16 h-16 rounded-2xl bg-slate-700 text-slate-300 flex items-center justify-center border border-slate-600">
                    <User className="h-8 w-8 text-slate-400" />
                  </div>
                  <h4 className="text-base font-bold text-slate-100">Camera Feed Paused</h4>
                  <p className="text-xs text-slate-400 max-w-sm">
                    Click the camera button in the control bar below to turn on your live webcam.
                  </p>
                  <button
                    onClick={handleRequestDeviceAccess}
                    className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition cursor-pointer"
                  >
                    Enable Camera Now
                  </button>
                </div>
              )}

              {/* Live recording indicator */}
              <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-xs font-mono font-bold text-white shadow-lg">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[11px] uppercase tracking-wider">LIVE</span>
              </div>

              {/* Top-Right Exam Stage Indicator */}
              <div className="absolute top-4 right-4 flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-black/60 backdrop-blur-md border border-white/10 text-xs font-mono text-slate-200">
                <span>Part {examStage === "PART1" ? "1" : examStage.startsWith("PART2") ? "2" : "3"}</span>
                {examStage === "PART2_PREP" && (
                  <span className="text-amber-300 font-bold font-mono">Prep: {part2Timer}s</span>
                )}
                {examStage === "PART2_SPEAK" && (
                  <span className="text-rose-300 font-bold font-mono">Speak: {part2Timer}s</span>
                )}
              </div>

              {/* 2. BRITISH FEMALE EXAMINER IMAGE (PICTURE-IN-PICTURE BOTTOM-RIGHT CORNER) */}
              <div 
                className="absolute bottom-4 right-4 w-44 sm:w-52 aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl border-2 border-slate-700/80 bg-slate-950 z-20"
              >
                {/* Static Clean British Female Examiner Image without any bottom text or names */}
                <img
                  src={selectedExaminerPhoto}
                  alt="British Female Examiner"
                  className={`w-full h-full object-cover transition-transform duration-300 ${
                    examinerSpeaking ? "scale-105 filter brightness-105" : "filter brightness-100"
                  }`}
                />

                {/* Subtle active speech glow ring */}
                {examinerSpeaking && (
                  <div className="absolute inset-0 border-2 border-sky-400 rounded-2xl animate-pulse pointer-events-none" />
                )}
              </div>

              {/* Part 2 Cue Card Overlay in Center of Video (During Part 2) */}
              {examStage.startsWith("PART2") && (
                <div className="absolute top-16 left-6 right-6 sm:right-64 max-w-xl bg-white/95 backdrop-blur-xl border border-amber-300 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-3 z-10 text-left text-slate-900">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-800 text-[10px] font-mono font-bold uppercase">
                      Part 2: Candidate Task Card
                    </span>
                    <span className="text-xs font-mono font-bold text-amber-600">
                      {examStage === "PART2_PREP" ? `Prep Timer: ${part2Timer}s` : `Speaking: ${part2Timer}s`}
                    </span>
                  </div>

                  <h3 className="font-serif font-bold text-sm sm:text-base text-slate-900 leading-snug">
                    {testScript.part2.topic}
                  </h3>

                  <div className="space-y-1 text-xs text-slate-700 font-sans">
                    <p className="text-slate-500 text-[11px] font-mono">You should say:</p>
                    {testScript.part2.points.map((pt, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <span className="text-amber-500 font-bold">•</span>
                        <span>{pt}</span>
                      </div>
                    ))}
                  </div>

                  {/* Notepad during preparation */}
                  {examStage === "PART2_PREP" && (
                    <div className="pt-2">
                      <textarea
                        value={part2Notes}
                        onChange={(e) => setPart2Notes(e.target.value)}
                        placeholder="Type your quick 1-minute keywords and notes here..."
                        className="w-full h-20 p-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 font-mono resize-none"
                      />
                    </div>
                  )}
                </div>
              )}

            </div>

            {/* Bottom Floating Control Bar (Clean White & Blue Style) */}
            <div className="w-full py-3 px-6 rounded-2xl bg-white border border-slate-200 flex items-center justify-between shadow-md">
              
              {/* Left Controls: Camera & Mic */}
              <div className="flex items-center gap-3">
                <button
                  onClick={toggleCamera}
                  className={`p-2.5 sm:px-4 rounded-xl border text-xs font-bold transition cursor-pointer flex items-center gap-2 ${
                    isCameraOn && hasCameraPermission
                      ? "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100" 
                      : "bg-red-50 border-red-200 text-red-600"
                  }`}
                  title={isCameraOn ? "Mute Camera" : "Turn On Camera"}
                >
                  {isCameraOn && hasCameraPermission ? <Video className="h-4 w-4 text-emerald-600" /> : <VideoOff className="h-4 w-4 text-red-500" />}
                  <span className="hidden sm:inline">{isCameraOn && hasCameraPermission ? "Camera On" : "Camera Off"}</span>
                </button>

                <button
                  onClick={toggleMic}
                  className={`p-2.5 sm:px-4 rounded-xl border text-xs font-bold transition cursor-pointer flex items-center gap-2 ${
                    !isMicMuted 
                      ? "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100" 
                      : "bg-red-50 border-red-200 text-red-600"
                  }`}
                  title={!isMicMuted ? "Mute Microphone" : "Unmute Microphone"}
                >
                  {!isMicMuted ? <Mic className="h-4 w-4 text-emerald-600" /> : <MicOff className="h-4 w-4 text-red-500" />}
                  <span className="hidden sm:inline">{!isMicMuted ? "Mic Live" : "Mic Muted"}</span>
                </button>

                {/* Mic Volume Wave */}
                <div className="hidden md:flex items-center gap-2 pl-2">
                  <div className="w-20 h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-emerald-500 to-blue-500 transition-all duration-75"
                      style={{ width: `${micLevel}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Center Action: Replay Question Audio */}
              <div>
                <button
                  onClick={() => speakExaminerQuestion(activeQuestionText)}
                  disabled={examinerSpeaking}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 border border-slate-200 flex items-center gap-2 transition cursor-pointer disabled:opacity-50"
                  title="Hear Examiner Gabriel repeat the current question"
                >
                  <Volume2 className="h-4 w-4 text-blue-600" />
                  <span>Repeat Question</span>
                </button>
              </div>

              {/* Right Action: Next Question / Done Speaking */}
              <div>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleNextQuestion}
                  disabled={examinerSpeaking}
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 flex items-center gap-2 cursor-pointer transition disabled:opacity-50"
                >
                  <span>Done Speaking • Next</span>
                  <ChevronRight className="h-4 w-4" />
                </motion.button>
              </div>

            </div>

          </div>

          {/* ================= RIGHT 4-COLUMN: LIVE DIALOGUE BOARD (COURSE-SCHEDULE STYLE) ================= */}
          <div className="lg:col-span-4 flex flex-col bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xl h-[580px] lg:h-auto">
            
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-blue-600" />
                <span className="font-serif font-black text-xs text-slate-900 uppercase tracking-wider">
                  Live Dialogue Board
                </span>
              </div>
              
              {/* Live Status indicator */}
              <div className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${recognitionActive || isListeningToCandidate ? "bg-emerald-500 animate-pulse" : "bg-slate-400"}`} />
                <span className="text-[10px] font-mono text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full border border-emerald-200 font-bold">
                  {recognitionActive ? "MIC RECORDING" : "LIVE STT READY"}
                </span>
              </div>
            </div>

            {/* Scrollable Conversation Thread */}
            <div className="flex-1 p-4 space-y-4 overflow-y-auto custom-scrollbar text-xs">
              
              {/* 1. History of Spoken Transcripts */}
              {transcriptsHistory.map((item, idx) => (
                <div key={idx} className="space-y-2 border-b border-slate-100 pb-3">
                  
                  {/* Examiner Question Bubble */}
                  <div className="flex items-start gap-2.5">
                    <img 
                      src={EXAMINER_GABRIEL.imageUrl} 
                      className="w-7 h-7 rounded-xl object-cover shrink-0 border border-slate-300" 
                    />
                    <div className="flex-1 bg-slate-100 text-slate-800 p-3 rounded-2xl rounded-tl-xs border border-slate-200 leading-relaxed font-serif">
                      <span className="text-[10px] font-mono text-blue-600 block mb-1 font-bold">
                        Examiner Gabriel • {item.part}
                      </span>
                      {item.question}
                    </div>
                  </div>

                  {/* Candidate Answer Bubble */}
                  <div className="flex items-start justify-end gap-2.5 pl-6">
                    <div className="flex-1 bg-blue-50 text-blue-950 p-3 rounded-2xl rounded-tr-xs border border-blue-200 leading-relaxed text-right">
                      <span className="text-[10px] font-mono text-blue-700 block mb-1 font-bold">
                        Your Spoken Response
                      </span>
                      {item.answer}
                    </div>
                  </div>

                </div>
              ))}

              {/* 2. Current Active Examiner Question */}
              <div className="space-y-2 pt-1">
                <div className="flex items-start gap-2.5">
                  <img 
                    src={EXAMINER_GABRIEL.imageUrl} 
                    className={`w-8 h-8 rounded-xl object-cover shrink-0 border-2 ${
                      examinerSpeaking ? "border-blue-500 animate-pulse" : "border-slate-300"
                    }`} 
                  />
                  <div className="flex-1 bg-gradient-to-br from-blue-50 to-indigo-50/50 text-slate-900 p-3.5 rounded-2xl rounded-tl-xs border border-blue-200 shadow-sm leading-relaxed font-serif relative">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-mono text-blue-700 font-extrabold uppercase tracking-wider flex items-center gap-1">
                        <span>Examiner Gabriel</span>
                        {examinerSpeaking && <span className="h-1.5 w-1.5 rounded-full bg-blue-600 animate-ping" />}
                      </span>
                      <span className="text-[9px] font-mono text-slate-400">Current Question</span>
                    </div>
                    <p className="text-slate-900 text-xs font-medium">
                      {activeQuestionText}
                    </p>
                  </div>
                </div>

                {/* 3. Candidate's Live Voice Transcription & Input Box */}
                <div className="pl-6 pt-2">
                  <div className="bg-white border-2 border-blue-400 rounded-2xl p-3.5 text-left space-y-2 relative shadow-sm">
                    <div className="flex items-center justify-between text-[10px] font-mono">
                      <span className="text-blue-700 font-bold flex items-center gap-1.5">
                        <Mic className={`h-3.5 w-3.5 ${recognitionActive ? "text-emerald-600 animate-pulse" : "text-blue-600"}`} />
                        Live Candidate Voice Capture:
                      </span>
                      <span className="text-slate-500">
                        {candidateLiveTranscript.split(" ").filter(Boolean).length} words
                      </span>
                    </div>

                    <div className="min-h-[60px] text-xs text-slate-800 leading-relaxed font-sans">
                      {candidateLiveTranscript ? (
                        <textarea
                          value={candidateLiveTranscript}
                          onChange={(e) => setCandidateLiveTranscript(e.target.value)}
                          className="w-full min-h-[60px] bg-transparent text-xs font-semibold text-blue-950 focus:outline-none resize-none leading-relaxed"
                          placeholder="Your spoken words appear here in real-time..."
                        />
                      ) : (
                        <div className="flex items-center justify-between py-2">
                          <p className="text-slate-400 italic text-[11px]">
                            {examinerSpeaking 
                              ? "Examiner Gabriel is speaking... please listen carefully." 
                              : "🎤 Microphone is listening... Start speaking into your microphone now."}
                          </p>
                          {!examinerSpeaking && !recognitionActive && (
                            <button
                              onClick={startCandidateRecognition}
                              className="px-2.5 py-1 rounded-lg bg-blue-100 text-blue-700 text-[10px] font-bold hover:bg-blue-200 transition cursor-pointer shrink-0"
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
            <div className="p-3.5 border-t border-slate-100 bg-slate-50 flex items-center justify-between shrink-0">
              <span className="text-[10px] font-mono text-slate-500 font-semibold">
                Question {currentQuestionIndex + 1} of {examStage === "PART1" ? testScript.part1.length : examStage === "PART3" ? testScript.part3.length : 1}
              </span>
              <button
                onClick={handleNextQuestion}
                disabled={examinerSpeaking}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
              >
                <span>Done Speaking</span>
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
    <div className="w-full min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col font-sans p-6 sm:p-10 selection:bg-blue-500/20">
      
      {/* Top Header */}
      <div className="max-w-5xl mx-auto w-full flex items-center justify-between border-b border-slate-200 pb-5 mb-8">
        <button
          onClick={onGoBack}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold transition cursor-pointer border border-slate-200 shadow-2xs"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Return to Dashboard</span>
        </button>

        <span className="text-xs font-mono font-bold text-blue-600 uppercase tracking-widest">
          Official Speaking Evaluation Report
        </span>
      </div>

      {/* Main Report Card */}
      <div className="max-w-5xl mx-auto w-full space-y-8">
        
        {/* Top Hero Banner */}
        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <span className="px-3.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-mono font-bold uppercase tracking-wider">
              Assessment Completed
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-black text-slate-900">
              {testScript.title}
            </h2>
            <p className="text-xs text-slate-500 max-w-lg">
              Evaluated by Senior Examiner Gabriel using official Cambridge &amp; IDP IELTS Speaking Band Descriptors.
            </p>
          </div>

          {/* Overall Band Box */}
          <div className="p-6 rounded-3xl bg-blue-50 border border-blue-200 shadow-sm text-center shrink-0 min-w-[160px]">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-1">
              Estimated Band
            </span>
            <div className="text-5xl font-serif font-black text-blue-600">
              {evaluationResult?.overallBand || "7.5"}
            </div>
            <span className="text-[10px] font-mono text-emerald-600 font-bold block mt-1">
              Out of 9.0 Band
            </span>
          </div>
        </div>

        {/* 4 Criterion Sub-Scores */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-1 shadow-2xs">
            <span className="text-[10px] font-mono text-slate-500 block">Fluency &amp; Coherence</span>
            <div className="text-2xl font-serif font-black text-slate-900">{evaluationResult?.fluencyBand || "7.5"}</div>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-1 shadow-2xs">
            <span className="text-[10px] font-mono text-slate-500 block">Lexical Resource</span>
            <div className="text-2xl font-serif font-black text-slate-900">{evaluationResult?.lexicalBand || "7.5"}</div>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-1 shadow-2xs">
            <span className="text-[10px] font-mono text-slate-500 block">Grammatical Range</span>
            <div className="text-2xl font-serif font-black text-slate-900">{evaluationResult?.grammarBand || "7.0"}</div>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-1 shadow-2xs">
            <span className="text-[10px] font-mono text-slate-500 block">Pronunciation</span>
            <div className="text-2xl font-serif font-black text-slate-900">{evaluationResult?.pronunciationBand || "7.5"}</div>
          </div>
        </div>

        {/* Examiner Gabriel's Feedback & Highlights */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5 text-left shadow-xl">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <img 
              src={EXAMINER_GABRIEL.imageUrl} 
              className="w-10 h-10 rounded-xl object-cover border border-slate-200" 
            />
            <div>
              <h4 className="font-serif font-bold text-sm text-slate-900">Examiner Gabriel's Assessment Notes</h4>
              <p className="text-[11px] text-slate-500 font-mono">Detailed Linguistic Evaluation</p>
            </div>
          </div>

          <p className="text-xs text-slate-700 leading-relaxed italic bg-slate-50 p-4 rounded-2xl border border-slate-200">
            "{evaluationResult?.examinerNotes}"
          </p>

          <div className="grid sm:grid-cols-2 gap-6 pt-2">
            <div className="space-y-2">
              <span className="text-xs font-bold text-emerald-700 font-mono flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Demonstrated Key Strengths:
              </span>
              <ul className="space-y-1.5 text-xs text-slate-600">
                {evaluationResult?.strengths.map((str: string, i: number) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-emerald-500 font-bold">•</span>
                    <span>{str}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-blue-700 font-mono flex items-center gap-1.5">
                <Zap className="h-4 w-4 text-blue-600" />
                Target Areas for Band 8.5+:
              </span>
              <ul className="space-y-1.5 text-xs text-slate-600">
                {evaluationResult?.areasForImprovement.map((area: string, i: number) => (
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
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4 text-left shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h4 className="font-serif font-bold text-sm text-slate-900">Full Interview Transcript</h4>
            <span className="text-[11px] font-mono text-slate-500 font-semibold">
              Total Words Spoken: {evaluationResult?.totalWordsSpoken || 0}
            </span>
          </div>

          <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar text-xs">
            {transcriptsHistory.map((item, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                  <span className="text-blue-600 font-bold">{item.part} Question</span>
                  <span>{item.timestamp}</span>
                </div>
                <p className="font-serif font-bold text-slate-800">{item.question}</p>
                <p className="text-slate-600 pl-3 border-l-2 border-blue-500 font-sans">{item.answer}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-center gap-4 pt-4">
          <button
            onClick={() => {
              setViewState("LOBBY");
            }}
            className="px-6 py-3.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold transition cursor-pointer flex items-center gap-2 border border-slate-200 shadow-2xs"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Retake This Speaking Test</span>
          </button>

          <button
            onClick={onGoBack}
            className="px-8 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition cursor-pointer shadow-lg shadow-blue-600/25"
          >
            Return to Student Dashboard
          </button>
        </div>

      </div>

    </div>
  );
}
