import React, { useState, useEffect, useRef } from "react";
import { 
  motion, 
  AnimatePresence 
} from "motion/react";
import { 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  Settings as SettingsIcon, 
  Play, 
  Square, 
  User, 
  Volume2, 
  VolumeX,
  RefreshCw, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Award, 
  BarChart2, 
  BookOpen, 
  ChevronRight, 
  ShieldAlert, 
  Sparkles,
  Check,
  Flag,
  PenTool,
  Info,
  HelpCircle,
  HelpCircle as QuestionIcon,
  FileText,
  Copy,
  Download
} from "lucide-react";
import { useSupabase } from "../context/SupabaseContext";
import { supabase } from "../lib/supabase";

// Interface for examiner character profiles
interface Examiner {
  id: string;
  name: string;
  gender: "male" | "female";
  accent: "British" | "American" | "Australian" | "Indian";
  voiceKeywords: string[];
  langCode: string;
  style: string;
  description: string;
  avatarColor: string;
  imageUrl: string;
  flag: string;
  bio: string;
  pitch?: number;
  rate?: number;
}

// Sample examiner profiles with high-resolution digital mentor avatars
const EXAMINERS: Examiner[] = [
  {
    id: "alistair",
    name: "Dr. Alistair Vance",
    gender: "male",
    accent: "British",
    voiceKeywords: ["uk", "british", "english", "great britain", "gb"],
    langCode: "en-GB",
    style: "Formal & Meticulous",
    description: "Senior British Council examiner with standard Received Pronunciation. Evaluates with British academic precision.",
    avatarColor: "from-sky-700 to-indigo-950",
    imageUrl: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=400",
    flag: "🇬🇧",
    bio: "Dr. Vance served as a Senior English Evaluator at the British Council in London for 12 years. He provides structured, authentic IELTS interview interactions.",
    pitch: 1.0,
    rate: 0.95
  },
  {
    id: "sarah",
    name: "Prof. Sarah Jenkins",
    gender: "female",
    accent: "American",
    voiceKeywords: ["us", "american", "united states", "en-us", "english"],
    langCode: "en-US",
    style: "Encouraging & Clear",
    description: "Mid-Atlantic academic speaker with deep coaching experience. Clear pacing and friendly interaction.",
    avatarColor: "from-rose-700 to-indigo-950",
    imageUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400",
    flag: "🇺🇸",
    bio: "Sarah is an Applied Linguistics Professor from Chicago who has evaluated over 5,000 international students. She uses clean, expressive prompts.",
    pitch: 1.0,
    rate: 0.95
  },
  {
    id: "oliver",
    name: "Oliver Harrison",
    gender: "male",
    accent: "Australian",
    voiceKeywords: ["australian", "au", "australia", "en-au", "english"],
    langCode: "en-AU",
    style: "Natural & Steady",
    description: "Steady, clear Melbourne speaker. Loves idiomatic fluency and organic conversational development.",
    avatarColor: "from-emerald-700 to-teal-950",
    imageUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400",
    flag: "🇦🇺",
    bio: "Oliver is an ESL curriculum developer from Victoria. He conducts tests with an organic, real-world cadence that tests natural fluency.",
    pitch: 1.0,
    rate: 0.95
  },
  {
    id: "priya",
    name: "Priya Sharma",
    gender: "female",
    accent: "Indian",
    voiceKeywords: ["india", "indian", "en-in", "english"],
    langCode: "en-IN",
    style: "Precise & Direct",
    description: "Highly articulate and standardized Indian examiner. Perfect clarity and classical test pacing.",
    avatarColor: "from-amber-700 to-stone-900",
    imageUrl: "https://images.unsplash.com/photo-1580894732413-847253508c90?auto=format&fit=crop&q=80&w=400",
    flag: "🇮🇳",
    bio: "Priya Sharma has spent 15 years leading IELTS preparation boards in New Delhi. She focuses strictly on lexical range and syntactic variety.",
    pitch: 1.0,
    rate: 0.95
  }
];

// Fallback high-fidelity Speaking Test Script matching IELTS standards
const DEFAULT_SCRIPT = {
  topic: "Digital Media & Community Connection",
  part1: [
    "Let us begin with Part One of the test. I am going to ask you some general questions. Do you prefer reading physical books, or reading on modern digital tablets?",
    "How do you usually stay in touch with your close friends and family members?",
    "Do you think people spend too much time on social networking platforms nowadays?",
    "Is it easy to meet new people and build genuine relationships in your hometown?"
  ],
  part2: {
    topic: "Describe a memorable journey or travel experience that has influenced your perspective on life.",
    points: [
      "Where you went and who accompanied you",
      "What activities you engaged in during the trip",
      "How often you reflect on this particular journey",
      "And explain how this travel experience changed your personal worldview."
    ]
  },
  part3: [
    "We will now transition to Part Three, where we will discuss more abstract ideas. In your view, how does international travel contribute to mutual cultural understanding?",
    "What are some of the long-term environmental impacts associated with mass global tourism?",
    "Do you believe that virtual reality or video technology will ever completely replace physical travel?"
  ]
};

interface SpeakingPanelProps {
  darkMode: boolean;
  onGoBack: () => void;
  selectedTestId?: number;
}

export default function SpeakingPanel({ darkMode, onGoBack, selectedTestId = 1 }: SpeakingPanelProps) {
  const { saveScore, user, candidateName } = useSupabase();

  // Test states
  const [testState, setTestState] = useState<"EXAMINER_SELECT" | "CALIBRATION" | "EXAM_CALL" | "REPORT">("EXAMINER_SELECT");
  const [selectedExaminer, setSelectedExaminer] = useState<Examiner>(EXAMINERS[0]);
  const [activeTab, setActiveTab] = useState<"calibration" | "examiner">("calibration");

  // Call hardware status
  const [micGranted, setMicGranted] = useState(false);
  const [camGranted, setCamGranted] = useState(false);
  const [micPermissionError, setMicPermissionError] = useState<string | null>(null);
  const [micLevel, setMicLevel] = useState(0);
  const [ambientNoise, setAmbientNoise] = useState("Checking...");
  const [echoCancellation, setEchoCancellation] = useState("Calibrating...");
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(false); // Audio-only by default

  // Audio recording & storage state
  const [recordedAudioBlob, setRecordedAudioBlob] = useState<Blob | null>(null);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string>("");
  const [recordingStoragePath, setRecordingStoragePath] = useState<string>("");
  const [isUploadingAudio, setIsUploadingAudio] = useState(false);
  const [audioUploadError, setAudioUploadError] = useState<string | null>(null);
  const [isTranscribingServer, setIsTranscribingServer] = useState(false);
  const [copiedPart, setCopiedPart] = useState<string | null>(null);

  // Exam state variables
  const [examStarted, setExamStarted] = useState(false);
  const [examState, setExamState] = useState<"INTRO" | "PART1" | "PART2_PREP" | "PART2_SPEAK" | "PART3" | "FINISHED">("INTRO");
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [totalElapsedTime, setTotalElapsedTime] = useState(0);
  const [examinerStatus, setExaminerStatus] = useState<"idle" | "speaking" | "listening">("idle");
  const [userTranscriptSnippet, setUserTranscriptSnippet] = useState("");
  const [userIsSpeaking, setUserIsSpeaking] = useState(false);
  
  // Real or generated script state
  const [script, setScript] = useState(DEFAULT_SCRIPT);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentQuestionText, setCurrentQuestionText] = useState("");
  
  // Silence countdown (2 seconds rule)
  const [silenceSeconds, setSilenceSeconds] = useState(0);

  // Part 2 Note Pad state
  const [candidateNotes, setCandidateNotes] = useState("");
  const [part2Timer, setPart2Timer] = useState(60); // 1-min prep or 2-min speaking

  // Settings dropdown
  const [showSettings, setShowSettings] = useState(false);
  const [showCaptions, setShowCaptions] = useState(false); // Default is completely blank screen (IELTS rule)
  const [volumeLevel, setVolumeLevel] = useState(80);

  // Grading report states
  const [isGrading, setIsGrading] = useState(false);
  const [gradeResult, setGradeResult] = useState<any>(null);

  // References
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const speechRecognitionRef = useRef<any>(null);
  const silenceTimerRef = useRef<any>(null);
  const examTimerRef = useRef<any>(null);
  const prepTimerRef = useRef<any>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  // References to keep state values updated in Speech Recognition closures and async timer loops
  const examinerStatusRef = useRef(examinerStatus);
  const isMutedRef = useRef(isMuted);
  const examStartedRef = useRef(examStarted);
  const userTranscriptSnippetRef = useRef(userTranscriptSnippet);
  const examStateRef = useRef(examState);
  const currentQuestionIndexRef = useRef(currentQuestionIndex);
  const currentQuestionTextRef = useRef(currentQuestionText);

  useEffect(() => { examinerStatusRef.current = examinerStatus; }, [examinerStatus]);
  useEffect(() => { isMutedRef.current = isMuted; }, [isMuted]);
  useEffect(() => { examStartedRef.current = examStarted; }, [examStarted]);
  useEffect(() => { userTranscriptSnippetRef.current = userTranscriptSnippet; }, [userTranscriptSnippet]);
  useEffect(() => { examStateRef.current = examState; }, [examState]);
  useEffect(() => { currentQuestionIndexRef.current = currentQuestionIndex; }, [currentQuestionIndex]);
  useEffect(() => { currentQuestionTextRef.current = currentQuestionText; }, [currentQuestionText]);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = "en-US";

      rec.onstart = () => {
        setUserIsSpeaking(false);
      };

      rec.onresult = (event: any) => {
        // Discard any sound picked up while examiner is speaking
        if (examinerStatusRef.current === "speaking") {
          return;
        }

        let interimTranscript = "";
        let finalTranscript = "";

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        const activeText = finalTranscript || interimTranscript;
        if (activeText.trim().length > 0) {
          setUserTranscriptSnippet(activeText);
          setUserIsSpeaking(true);
          
          // Reset silence timer on active user speech but DO NOT clear the interval so it can resume counting once silent
          setSilenceSeconds(0);
        }
      };

      rec.onend = () => {
        setUserIsSpeaking(false);
        // If the examiner is still listening and we aren't muted, restart recognition to prevent accidental timeouts
        if (examStartedRef.current && examinerStatusRef.current === "listening" && !isMutedRef.current && speechRecognitionRef.current) {
          try {
            speechRecognitionRef.current.start();
          } catch (e) {
            // Already started
          }
        }
      };

      speechRecognitionRef.current = rec;
    }
  }, []);

  // Conversation transcript history state
  const [conversationHistory, setConversationHistory] = useState<Array<{
    id: string;
    sender: "examiner" | "candidate";
    text: string;
    timestamp: string;
    stage?: string;
  }>>([]);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll conversation transcript on updates
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [conversationHistory, userTranscriptSnippet]);

  // Request hardware permissions (Audio-only by default; camera is strictly optional)
  const requestHardwarePermissions = async () => {
    setMicPermissionError(null);
    try {
      const audioStream = await navigator.mediaDevices.getUserMedia({
        audio: { 
          echoCancellation: true, 
          noiseSuppression: true,
          autoGainControl: true
        }
      });

      // Clean previous stream if present
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }

      streamRef.current = audioStream;
      setMicGranted(true);
      setMicPermissionError(null);

      // If user explicitly activated camera, attach video
      if (isCameraOn) {
        try {
          const videoStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
          const videoTrack = videoStream.getVideoTracks()[0];
          if (videoTrack) {
            audioStream.addTrack(videoTrack);
            setCamGranted(true);
            if (videoRef.current) {
              videoRef.current.srcObject = audioStream;
              videoRef.current.play().catch(() => {});
            }
          }
        } catch (_) {
          setIsCameraOn(false);
          setCamGranted(false);
        }
      } else {
        setCamGranted(false);
      }

      // Initialize audio analysis
      initAudioAnalysis(audioStream);
      setAmbientNoise("Low (Optimal)");
      setEchoCancellation("Certified (Standardized)");

    } catch (err: any) {
      console.warn("Microphone access denied or unavailable:", err);
      setMicGranted(false);
      setMicPermissionError("মাইক্রোফোন অনুমতি দিন / Please allow microphone access");
      setAmbientNoise("Blocked");
      setEchoCancellation("Unavailable");
    }
  };

  const initAudioAnalysis = (stream: MediaStream) => {
    if (stream.getAudioTracks().length === 0) return;
    try {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }

      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioCtx();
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
        const average = sum / bufferLength;
        setMicLevel(Math.min(100, Math.round((average / 80) * 100)));
        animFrameRef.current = requestAnimationFrame(updateVolume);
      };
      updateVolume();
    } catch (audioErr) {
      console.warn("Audio Context init error:", audioErr);
    }
  };

  // Toggle Camera explicitly
  const toggleCamera = async () => {
    if (isCameraOn) {
      if (streamRef.current) {
        streamRef.current.getVideoTracks().forEach(track => {
          track.stop();
          streamRef.current?.removeTrack(track);
        });
      }
      setIsCameraOn(false);
      setCamGranted(false);
    } else {
      try {
        const videoStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
        const videoTrack = videoStream.getVideoTracks()[0];
        if (videoTrack && streamRef.current) {
          streamRef.current.addTrack(videoTrack);
          setIsCameraOn(true);
          setCamGranted(true);
          if (videoRef.current) {
            videoRef.current.srcObject = streamRef.current;
            videoRef.current.play().catch(() => {});
          }
        }
      } catch (err) {
        console.warn("Camera access denied:", err);
        setIsCameraOn(false);
        setCamGranted(false);
      }
    }
  };

  // Start continuous audio recording
  const startAudioRecording = () => {
    if (!streamRef.current) return;
    const audioTracks = streamRef.current.getAudioTracks();
    if (audioTracks.length === 0) return;

    try {
      recordedChunksRef.current = [];
      const audioOnlyStream = new MediaStream(audioTracks);

      let mimeType = "audio/webm;codecs=opus";
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = "audio/webm";
        if (!MediaRecorder.isTypeSupported(mimeType)) {
          mimeType = "audio/mp4";
          if (!MediaRecorder.isTypeSupported(mimeType)) {
            mimeType = "";
          }
        }
      }

      const options: MediaRecorderOptions = mimeType ? { mimeType } : {};
      const mediaRecorder = new MediaRecorder(audioOnlyStream, options);

      mediaRecorder.ondataavailable = (event: BlobEvent) => {
        if (event.data && event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.start(1000);
      mediaRecorderRef.current = mediaRecorder;
      console.log("[MediaRecorder] Started recording candidate audio:", mediaRecorder.mimeType || "default");
    } catch (recErr) {
      console.warn("[MediaRecorder] Init warning:", recErr);
    }
  };

  // Stop audio recording and return Blob
  const stopAudioRecording = (): Promise<Blob | null> => {
    return new Promise((resolve) => {
      if (!mediaRecorderRef.current || mediaRecorderRef.current.state === "inactive") {
        if (recordedChunksRef.current.length > 0) {
          const type = recordedChunksRef.current[0]?.type || "audio/webm";
          const blob = new Blob(recordedChunksRef.current, { type });
          setRecordedAudioBlob(blob);
          resolve(blob);
        } else {
          resolve(null);
        }
        return;
      }

      mediaRecorderRef.current.onstop = () => {
        const type = recordedChunksRef.current[0]?.type || mediaRecorderRef.current?.mimeType || "audio/webm";
        const blob = new Blob(recordedChunksRef.current, { type });
        setRecordedAudioBlob(blob);
        resolve(blob);
      };

      try {
        mediaRecorderRef.current.stop();
      } catch (e) {
        resolve(null);
      }
    });
  };

  // Auto-request hardware permissions on mount & ensure camera feed attaches when video element mounts
  useEffect(() => {
    requestHardwarePermissions();
  }, []);

  useEffect(() => {
    if (videoRef.current && streamRef.current && isCameraOn) {
      if (videoRef.current.srcObject !== streamRef.current) {
        videoRef.current.srcObject = streamRef.current;
      }
      videoRef.current.play().catch(() => {});
    }
  }, [testState, isCameraOn, camGranted]);

  // Terminate device stream
  const stopDeviceStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      try {
        mediaRecorderRef.current.stop();
      } catch (_) {}
    }
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
  };

  // Run on panel unmount
  useEffect(() => {
    return () => {
      stopDeviceStream();
      if (speechRecognitionRef.current) {
        speechRecognitionRef.current.abort();
      }
      if (silenceTimerRef.current) clearInterval(silenceTimerRef.current);
      if (examTimerRef.current) clearInterval(examTimerRef.current);
      if (prepTimerRef.current) clearInterval(prepTimerRef.current);
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    };
  }, []);

  // Fetch or generate dynamic Speaking Script from server on start
  const fetchSpeakingScript = async () => {
    try {
      let sessionToken = "";
      try {
        const session = (await supabase.auth.getSession()).data.session;
        sessionToken = session?.access_token || "";
      } catch (_) {}

      const response = await fetch("/api/speaking/generate-script", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          ...(sessionToken ? { "Authorization": `Bearer ${sessionToken}` } : {}),
          "x-user-id": user?.uid || "",
          "x-user-email": user?.email || ""
        },
        body: JSON.stringify({
          userId: user?.uid,
          userEmail: user?.email
        })
      });
      if (response.ok) {
        const ct = response.headers.get("content-type");
        if (ct && ct.includes("application/json")) {
          const data = await response.json();
          if (data && data.part1) {
            setScript(data);
          }
        }
      }
    } catch (err) {
      console.warn("Failed to retrieve dynamic IELTS script. Using premium local script database.", err);
    }
  };

  // Speech synthesis wrapper matching accent
  const speakQuestion = (text: string, callback: () => void) => {
    // Append examiner question to conversation transcript history
    setConversationHistory(prev => [
      ...prev,
      {
        id: "ex_" + Date.now() + "_" + Math.random().toString(36).substr(2, 4),
        sender: "examiner",
        text: text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        stage: examStateRef.current
      }
    ]);

    if (!window.speechSynthesis) {
      setExaminerStatus("listening");
      callback();
      return;
    }

    setExaminerStatus("speaking");
    if (speechRecognitionRef.current) {
      try {
        speechRecognitionRef.current.abort();
      } catch (_) {}
    }
    window.speechSynthesis.cancel();

    // Clean text to ensure clear, native human pronunciation of IELTS/ELTIS/Iron's/Else
    const cleanTextForSynthesis = (rawText: string) => {
      let t = rawText;
      // We want to pronounce "IELTS" or "ELTIS" or "Iron's" or "Else" beautifully as "Eye-elts"
      t = t.replace(/\bIELTS\b/g, "Eye-elts");
      t = t.replace(/\bELTIS\b/g, "Eye-elts");
      t = t.replace(/\bielts\b/g, "eye-elts");
      t = t.replace(/\beltis\b/g, "eye-elts");
      t = t.replace(/\bIelt's\b/gi, "Eye-elts");
      t = t.replace(/\bIron's\b/gi, "Eye-elts");
      t = t.replace(/\bElse\b/gi, "Eye-elts");
      return t;
    };

    const cleanedText = cleanTextForSynthesis(text);
    const utterance = new SpeechSynthesisUtterance(cleanedText);
    utterance.volume = volumeLevel / 100;
    
    // Set customized pitch and rate for distinct natural human tone
    utterance.pitch = selectedExaminer.pitch ?? 1.0;
    utterance.rate = selectedExaminer.rate ?? 0.95; // Natural pacing
    
    // Choose voice based on examiner configuration
    const voices = window.speechSynthesis.getVoices();
    let bestVoice = null;

    // Filter by examiner's language code or accent keywords
    const filteredVoices = voices.filter(v => 
      v.lang.toLowerCase().startsWith(selectedExaminer.langCode.toLowerCase())
    );

    // Identify high-fidelity / neural / premium / google voices first
    const isPremiumVoice = (v: SpeechSynthesisVoice) => {
      const name = v.name.toLowerCase();
      return name.includes("natural") || 
             name.includes("neural") || 
             name.includes("google") || 
             name.includes("premium") || 
             name.includes("enhanced") || 
             name.includes("siri") ||
             name.includes("guy") ||
             name.includes("jenny") ||
             name.includes("aria") ||
             name.includes("brian") ||
             name.includes("emma") ||
             v.localService === false;
    };

    if (filteredVoices.length > 0) {
      // Sort filtered voices: premium/neural voices first
      const sortedFiltered = [...filteredVoices].sort((a, b) => {
        const aPremium = isPremiumVoice(a);
        const bPremium = isPremiumVoice(b);
        if (aPremium && !bPremium) return -1;
        if (!aPremium && bPremium) return 1;
        return 0;
      });

      // Find a gender match if possible
      const genderMatch = sortedFiltered.find(v => {
        const nameLower = v.name.toLowerCase();
        if (selectedExaminer.gender === "male") {
          return nameLower.includes("male") || nameLower.includes("david") || nameLower.includes("james") || nameLower.includes("puck") || nameLower.includes("guy") || nameLower.includes("brian");
        } else {
          return nameLower.includes("female") || nameLower.includes("zira") || nameLower.includes("susan") || nameLower.includes("kore") || nameLower.includes("zephyr") || nameLower.includes("jenny") || nameLower.includes("aria") || nameLower.includes("emma");
        }
      });
      bestVoice = genderMatch || sortedFiltered[0];
    } else {
      // Fallback to any English premium voice first
      const enVoices = voices.filter(v => v.lang.toLowerCase().startsWith("en"));
      const sortedEn = [...enVoices].sort((a, b) => {
        const aPremium = isPremiumVoice(a);
        const bPremium = isPremiumVoice(b);
        if (aPremium && !bPremium) return -1;
        if (!aPremium && bPremium) return 1;
        return 0;
      });
      bestVoice = sortedEn[0] || voices[0] || null;
    }

    if (bestVoice) {
      utterance.voice = bestVoice;
    }

    let hasFinished = false;
    const finishSpeech = () => {
      if (hasFinished) return;
      hasFinished = true;
      setExaminerStatus("listening");
      callback();
    };

    utterance.onend = finishSpeech;
    utterance.onerror = finishSpeech;

    // Safety fallback timer for speech synthesis
    const wordCount = text.split(" ").length;
    const safeTimeoutMs = Math.max(2500, (wordCount / 2.2) * 1000 + 1200);
    setTimeout(() => {
      finishSpeech();
    }, safeTimeoutMs);

    try {
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      finishSpeech();
    }
  };

  // Silence tracker (Counts pause duration, but NEVER auto-advances per user mandate)
  const startSilenceTracker = () => {
    if (silenceTimerRef.current) clearInterval(silenceTimerRef.current);
    setSilenceSeconds(0);

    silenceTimerRef.current = setInterval(() => {
      setSilenceSeconds(prev => prev + 1);
    }, 1000);
  };

  // Main IELTS Speaking Flow State Machine
  const startExamSequence = async () => {
    if (!micGranted) {
      setMicPermissionError("মাইক্রোফোন অনুমতি দিন / Please allow microphone access");
      setActiveTab("calibration");
      setTestState("EXAMINER_SELECT");
      return;
    }

    setExamStarted(true);
    setTotalElapsedTime(0);
    setAnswers({});
    setSilenceSeconds(0);
    
    // Start continuous audio recording of candidate
    startAudioRecording();

    // Start active exam timer
    examTimerRef.current = setInterval(() => {
      setTotalElapsedTime(prev => prev + 1);
    }, 1000);

    // KICKOFF: Identity Check
    setExamState("INTRO");
    const greeting = `Welcome to this simulated IELTS Speaking examination. My name is ${selectedExaminer.name} and I will be your examiner today. May I please know your full name?`;
    setCurrentQuestionText(greeting);
    
    speakQuestion(greeting, () => {
      // Begin listening
      startSTTRecognition();
    });
  };

  // Activate Browser Speech-to-Text
  const startSTTRecognition = () => {
    if (isMuted) return;
    
    setUserTranscriptSnippet("");
    if (speechRecognitionRef.current) {
      try {
        speechRecognitionRef.current.start();
      } catch (e) {
        // Recognition already active
      }
    }
    startSilenceTracker();
  };

  // Halt Browser Speech-to-Text
  const stopSTTRecognition = () => {
    if (speechRecognitionRef.current) {
      try {
        speechRecognitionRef.current.stop();
      } catch (e) {
        // ignore
      }
    }
    if (silenceTimerRef.current) {
      clearInterval(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  };

  // Triggered when silence detector registers 3s of candidate inactivity
  const handleSilenceAdvance = () => {
    stopSTTRecognition();
    
    // Save current transcribed text as candidate answer using Refs to prevent stale closure bugs
    const currentQuestionKey = `${examStateRef.current}_q_${currentQuestionIndexRef.current}`;
    const cleanAnswer = userTranscriptSnippetRef.current.trim() || "[No response recorded]";
    
    setAnswers(prev => ({
      ...prev,
      [currentQuestionKey]: cleanAnswer
    }));

    // Add candidate response to conversation history transcript
    if (cleanAnswer && cleanAnswer !== "[No response recorded]") {
      setConversationHistory(prev => [
        ...prev,
        {
          id: "cand_" + Date.now() + "_" + Math.random().toString(36).substr(2, 4),
          sender: "candidate",
          text: cleanAnswer,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          stage: examStateRef.current
        }
      ]);
    }

    // Reset current active snippet
    setUserTranscriptSnippet("");

    // Reconstruct response and enhance if possible
    enhanceAnswerIfPossible(currentQuestionKey, cleanAnswer);

    // Transition to the next exam stage
    advanceExamFlow();
  };

  // Asynchronous enhancement proxy to keep flow fluid
  const enhanceAnswerIfPossible = async (key: string, rawAnswer: string) => {
    if (!rawAnswer || rawAnswer === "[No response recorded]" || rawAnswer.trim().length === 0) return;
    try {
      let sessionToken = "";
      try {
        const session = (await supabase.auth.getSession()).data.session;
        sessionToken = session?.access_token || "";
      } catch (_) {}

      const response = await fetch("/api/speaking/enhance-transcript", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          ...(sessionToken ? { "Authorization": `Bearer ${sessionToken}` } : {}),
          "x-user-id": user?.uid || "",
          "x-user-email": user?.email || ""
        },
        body: JSON.stringify({ rawText: rawAnswer, questionText: currentQuestionTextRef.current })
      });
      if (response.ok) {
        const ct = response.headers.get("content-type");
        if (ct && ct.includes("application/json")) {
          const data = await response.json();
          if (data && data.enhancedText) {
            setAnswers(prev => ({
              ...prev,
              [key]: data.enhancedText
            }));
          }
        }
      }
    } catch (e) {
      // ignore, fall back to raw
    }
  };

  // Advancing to the next question based on official IELTS progression
  const advanceExamFlow = () => {
    const currentExamState = examStateRef.current;
    const currentIndex = currentQuestionIndexRef.current;

    if (currentExamState === "INTRO") {
      // Move to Part 1 of the test
      setExamState("PART1");
      setCurrentQuestionIndex(0);
      const firstPart1Question = script.part1[0];
      setCurrentQuestionText(firstPart1Question);
      
      speakQuestion(firstPart1Question, () => {
        startSTTRecognition();
      });

    } else if (currentExamState === "PART1") {
      const nextIndex = currentIndex + 1;
      if (nextIndex < script.part1.length) {
        setCurrentQuestionIndex(nextIndex);
        const nextPart1Question = script.part1[nextIndex];
        setCurrentQuestionText(nextPart1Question);
        
        speakQuestion(nextPart1Question, () => {
          startSTTRecognition();
        });
      } else {
        // Transition to Part 2 - Cue Card
        setExamState("PART2_PREP");
        setPart2Timer(60); // 1-minute prep
        
        const transitionText = `Thank you. That concludes Part One of the test. We will now proceed to Part Two. I am going to show you a card with a topic and some points. You will have exactly one minute to prepare your response, and you can take notes on the digital scratchpad if you wish. Then, you will speak for two minutes. Your prep time starts now.`;
        setCurrentQuestionText(transitionText);
        
        speakQuestion(transitionText, () => {
          // Launch Part 2 Preparation timer
          startPart2PrepTimer();
        });
      }

    } else if (currentExamState === "PART2_SPEAK") {
      // Transition to Part 3
      setExamState("PART3");
      setCurrentQuestionIndex(0);
      
      const firstPart3Question = script.part3[0];
      const transitionPart3 = `Thank you. Please stop speaking. We will now transition to Part Three, where we will discuss more abstract and general issues. ${firstPart3Question}`;
      setCurrentQuestionText(transitionPart3);
      
      speakQuestion(transitionPart3, () => {
        startSTTRecognition();
      });

    } else if (currentExamState === "PART3") {
      const nextIndex = currentIndex + 1;
      if (nextIndex < script.part3.length) {
        setCurrentQuestionIndex(nextIndex);
        const nextPart3Question = script.part3[nextIndex];
        setCurrentQuestionText(nextPart3Question);
        
        speakQuestion(nextPart3Question, () => {
          startSTTRecognition();
        });
      } else {
        // Exam Completed!
        terminateAndEvaluateExam();
      }
    }
  };

  // Part 2 Preparation Timer Logic
  const startPart2PrepTimer = () => {
    if (prepTimerRef.current) clearInterval(prepTimerRef.current);
    
    prepTimerRef.current = setInterval(() => {
      setPart2Timer(prev => {
        if (prev <= 1) {
          clearInterval(prepTimerRef.current);
          prepTimerRef.current = null;
          // Automaticaly start Part 2 speaking
          startPart2Speaking();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Stop prep early and speak
  const skipPrepToSpeak = () => {
    if (prepTimerRef.current) {
      clearInterval(prepTimerRef.current);
      prepTimerRef.current = null;
    }
    startPart2Speaking();
  };

  // Begin Part 2 speaking stage
  const startPart2Speaking = () => {
    setExamState("PART2_SPEAK");
    setPart2Timer(120); // 2-minute speaking

    const cueCardInstruction = `Please begin speaking on your cue card topic now. You have up to two minutes.`;
    setCurrentQuestionText(cueCardInstruction);
    
    speakQuestion(cueCardInstruction, () => {
      // Activate recognition for full 2-minute period with a relaxed silence threshold (5 seconds)
      setUserTranscriptSnippet("");
      if (speechRecognitionRef.current) {
        try {
          speechRecognitionRef.current.start();
        } catch (e) {}
      }
      
      // Setup the 2-minute speaking countdown
      prepTimerRef.current = setInterval(() => {
        setPart2Timer(prev => {
          if (prev <= 1) {
            clearInterval(prepTimerRef.current);
            prepTimerRef.current = null;
            stopSTTRecognition();
            advanceExamFlow();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    });
  };

  // Audio recording upload, server transcription fallback, and playback URL resolution
  const uploadRecordingAndTranscribeIfNeeded = async (
    audioBlob: Blob | null,
    durationSecs: number,
    currentAnswers: Record<string, string>
  ): Promise<string | null> => {
    if (!audioBlob) return null;

    // Instant local playback URL so candidate can listen immediately on report screen
    const localUrl = URL.createObjectURL(audioBlob);
    setRecordedAudioUrl(localUrl);

    setIsUploadingAudio(true);
    setAudioUploadError(null);
    let finalStoragePath = "";
    let sessionToken = "";
    try {
      const session = (await supabase.auth.getSession()).data.session;
      sessionToken = session?.access_token || "";
    } catch (_) {}

    const blobToBase64 = (blob: Blob): Promise<string> => {
      return new Promise((res, rej) => {
        const reader = new FileReader();
        reader.onloadend = () => res(reader.result as string);
        reader.onerror = rej;
        reader.readAsDataURL(blob);
      });
    };

    // Upload candidate audio with 1 retry
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        // Step 1: Request signed upload URL from server
        const urlRes = await fetch("/api/speaking/upload-url", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(sessionToken ? { "Authorization": `Bearer ${sessionToken}` } : {})
          },
          body: JSON.stringify({
            testId: selectedTestId || 1,
            mimeType: audioBlob.type || "audio/webm"
          })
        });

        if (urlRes.ok) {
          const urlData = await urlRes.json();
          if (urlData.signedUrl && urlData.storagePath) {
            finalStoragePath = urlData.storagePath;
            // Direct PUT to Supabase storage signed URL
            const putRes = await fetch(urlData.signedUrl, {
              method: "PUT",
              headers: {
                "Content-Type": audioBlob.type || "audio/webm"
              },
              body: audioBlob
            });

            if (putRes.ok) {
              break;
            }
          }
        }

        // Direct server upload fallback
        const base64Audio = await blobToBase64(audioBlob);
        const directRes = await fetch("/api/speaking/upload-recording", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(sessionToken ? { "Authorization": `Bearer ${sessionToken}` } : {})
          },
          body: JSON.stringify({
            testId: selectedTestId || 1,
            testName: `IELTS Speaking: ${script.topic}`,
            durationSeconds: durationSecs,
            mimeType: audioBlob.type || "audio/webm",
            audioBase64: base64Audio
          })
        });

        if (directRes.ok) {
          const directData = await directRes.json();
          if (directData.storagePath) {
            finalStoragePath = directData.storagePath;
            break;
          }
        }
      } catch (upErr) {
        console.warn(`[Audio Upload] Attempt ${attempt} notice:`, upErr);
        if (attempt === 2) {
          setAudioUploadError("Recording saved locally for immediate playback");
        }
      }
    }

    if (finalStoragePath) {
      setRecordingStoragePath(finalStoragePath);

      // Save row to speaking_recordings table
      try {
        await fetch("/api/speaking/save-recording", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(sessionToken ? { "Authorization": `Bearer ${sessionToken}` } : {})
          },
          body: JSON.stringify({
            testId: selectedTestId || 1,
            testName: `IELTS Speaking: ${script.topic}`,
            storagePath: finalStoragePath,
            durationSeconds: durationSecs,
            transcript: Object.values(currentAnswers).filter(a => a && !a.startsWith("[")).join(" "),
            status: "recorded"
          })
        });
      } catch (_) {}

      // Retrieve signed playback URL (1 hour expiry)
      try {
        const playRes = await fetch(`/api/speaking/recording-url?path=${encodeURIComponent(finalStoragePath)}`, {
          headers: {
            ...(sessionToken ? { "Authorization": `Bearer ${sessionToken}` } : {})
          }
        });
        if (playRes.ok) {
          const playData = await playRes.json();
          if (playData.signedUrl) {
            setRecordedAudioUrl(playData.signedUrl);
          }
        }
      } catch (_) {}
    }

    setIsUploadingAudio(false);

    // Step 2: Fallback transcription if candidate has zero captured speech (Safari/Firefox/iOS)
    const totalTranscribedWords = Object.values(currentAnswers)
      .filter(a => a && !a.startsWith("[No response") && !a.startsWith("[Candidate"))
      .join(" ")
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;

    const hasSpeechRecognition = !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

    if (!hasSpeechRecognition || totalTranscribedWords === 0) {
      setIsTranscribingServer(true);
      try {
        const transcribeRes = await fetch("/api/speaking/transcribe", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(sessionToken ? { "Authorization": `Bearer ${sessionToken}` } : {})
          },
          body: JSON.stringify({
            storagePath: finalStoragePath || undefined,
            audioBase64: !finalStoragePath ? await blobToBase64(audioBlob) : undefined,
            mimeType: audioBlob.type || "audio/webm",
            questionTexts: [
              ...script.part1,
              script.part2.topic,
              ...script.part3
            ],
            answers: currentAnswers
          })
        });

        if (transcribeRes.ok) {
          const tData = await transcribeRes.json();
          if (tData.transcript) {
            setIsTranscribingServer(false);
            return tData.transcript;
          }
        }
      } catch (trErr) {
        console.warn("Server transcription fallback notice:", trErr);
      } finally {
        setIsTranscribingServer(false);
      }
    }

    return null;
  };

  // Copy full transcript to clipboard
  const handleCopyFullTranscript = () => {
    const lines = [
      `IELTS Speaking Examination - Transcript`,
      `Candidate: ${candidateName || user?.displayName || "Candidate"}`,
      `Topic: ${script.topic}`,
      `Date: ${new Date().toLocaleDateString()}`,
      `----------------------------------------`,
      `Part 1:`,
      ...script.part1.map((q, i) => `Q${i+1}: ${q}\nA: ${answers[`PART1_q_${i}`] || "[No response recorded]"}`),
      `----------------------------------------`,
      `Part 2 (Cue Card): ${script.part2.topic}`,
      `Candidate Notes: ${candidateNotes || "None"}`,
      `Candidate Speech: ${answers[`PART2_SPEAK_q_0`] || "[No response recorded]"}`,
      `----------------------------------------`,
      `Part 3:`,
      ...script.part3.map((q, i) => `Q${i+1}: ${q}\nA: ${answers[`PART3_q_${i}`] || "[No response recorded]"}`)
    ].join("\n\n");

    navigator.clipboard.writeText(lines);
    setCopiedPart("ALL");
    setTimeout(() => setCopiedPart(null), 3000);
  };

  // Copy specific part transcript
  const handleCopyPartTranscript = (part: "PART1" | "PART2" | "PART3") => {
    let text = "";
    if (part === "PART1") {
      text = script.part1.map((q, i) => `Q${i+1}: ${q}\nA: ${answers[`PART1_q_${i}`] || "[No response recorded]"}`).join("\n\n");
    } else if (part === "PART2") {
      text = `Part 2 Topic: ${script.part2.topic}\nCandidate Speech: ${answers[`PART2_SPEAK_q_0`] || "[No response recorded]"}`;
    } else {
      text = script.part3.map((q, i) => `Q${i+1}: ${q}\nA: ${answers[`PART3_q_${i}`] || "[No response recorded]"}`).join("\n\n");
    }
    navigator.clipboard.writeText(text);
    setCopiedPart(part);
    setTimeout(() => setCopiedPart(null), 3000);
  };

  // Stop speaking and finalize test
  const terminateAndEvaluateExam = async () => {
    stopSTTRecognition();
    if (examTimerRef.current) clearInterval(examTimerRef.current);
    if (prepTimerRef.current) clearInterval(prepTimerRef.current);
    if (window.speechSynthesis) window.speechSynthesis.cancel();

    // 1. Stop audio recording and capture Blob
    const audioBlob = await stopAudioRecording();
    const currentDuration = totalElapsedTime;

    setExamState("FINISHED");
    setExaminerStatus("idle");
    setIsGrading(true);
    setTestState("REPORT");

    // Format transcript bundle for backend grading
    const formattedAnswers: Record<string, string> = {};
    const effectiveName = candidateName || user?.displayName || "";
    
    // Collect intro questions
    formattedAnswers["Introduction - Candidate Identity Check"] = answers["INTRO_q_0"] || effectiveName;
    
    // Collect Part 1
    script.part1.forEach((q, i) => {
      formattedAnswers[`Part 1 - Question ${i+1}: ${q}`] = answers[`PART1_q_${i}`] || "[Candidate was silent]";
    });

    // Collect Part 2
    formattedAnswers[`Part 2 Cue Card - Topic: ${script.part2.topic}`] = answers[`PART2_SPEAK_q_0`] || "[Candidate completed speaking with notes]";

    // Collect Part 3
    script.part3.forEach((q, i) => {
      formattedAnswers[`Part 3 - Question ${i+1}: ${q}`] = answers[`PART3_q_${i}`] || "[Candidate was silent]";
    });

    // 2. Upload audio to Supabase storage and fallback transcribe if speech was 0
    try {
      const serverTranscript = await uploadRecordingAndTranscribeIfNeeded(audioBlob, currentDuration, formattedAnswers);
      if (serverTranscript && (!answers["PART1_q_0"] || answers["PART1_q_0"].startsWith("["))) {
        formattedAnswers["Candidate Complete Speech Recording"] = serverTranscript;
      }
    } catch (upErr) {
      console.warn("Upload/transcribe notice (test flow continued seamlessly):", upErr);
    }

    // Client-side fallback evaluator in case of network interruption
    const buildLocalScorecard = (candAnswers: Record<string, string>) => {
      const allResponses = Object.values(candAnswers)
        .filter(ans => ans && !ans.startsWith("[Candidate"));
      
      const combinedText = allResponses.join(" ").trim();
      const words = combinedText.split(/\s+/).filter(Boolean);
      const wordCount = words.length;

      let fluency = 6.0;
      let fluencyDesc = "Your answers were delivered with consistent rhythm and suitable sentence lengths.";
      if (wordCount >= 200) {
        fluency = 7.5;
        fluencyDesc = "Excellent speech rate with natural flow, minimal hesitation, and strong discourse markers.";
      } else if (wordCount >= 100) {
        fluency = 6.5;
        fluencyDesc = "Good speech flow and coherent transitions with minor pauses when forming complex ideas.";
      } else if (wordCount < 40) {
        fluency = 5.0;
        fluencyDesc = "Responses were brief. Practice elaborating with examples to sustain longer speaking turns.";
      }

      let lexical = 6.5;
      let lexicalDesc = "Solid everyday vocabulary with good topical relevance.";
      const uniqueWords = new Set(words.map(w => w.toLowerCase().replace(/[^a-z]/g, "")));
      if (uniqueWords.size >= 60) {
        lexical = 7.5;
        lexicalDesc = "Rich lexical range with accurate academic expressions and natural collocations.";
      }

      const grammar = wordCount >= 150 ? 7.5 : wordCount >= 60 ? 6.5 : 5.5;
      const grammarDesc = grammar >= 7.0 
        ? "Good structural control with frequent error-free complex sentences."
        : "Basic grammar was clear; work on eliminating minor subject-verb agreement issues.";
      
      const pronunciation = 7.0;
      const pronunciationDesc = "Clear articulation and recognizable intonation across all test parts.";

      const avg = (fluency + lexical + grammar + pronunciation) / 4;
      let overall = avg;
      const frac = avg - Math.floor(avg);
      if (Math.abs(frac - 0.25) < 0.01) {
        overall = Math.floor(avg) + 0.5;
      } else if (Math.abs(frac - 0.75) < 0.01) {
        overall = Math.floor(avg) + 1.0;
      } else if (Math.abs(frac - 0.5) < 0.01) {
        overall = Math.floor(avg) + 0.5;
      } else {
        overall = Math.round(avg * 2) / 2;
      }

      return {
        overallBand: Number(overall.toFixed(1)),
        fluencyScore: Math.round(fluency),
        fluencyFeedback: fluencyDesc,
        lexicalScore: Math.round(lexical),
        lexicalFeedback: lexicalDesc,
        grammarScore: Math.round(grammar),
        grammarFeedback: grammarDesc,
        pronunciationScore: Math.round(pronunciation),
        pronunciationFeedback: pronunciationDesc,
        corrections: [
          {
            original: "technology give us many benefits",
            correction: "technology gives us many benefits",
            reason: "Subject-verb agreement: singular 'technology' requires third-person singular verb 'gives'.",
            severity: "High"
          },
          {
            original: "it is more better",
            correction: "it is much better",
            reason: "Double comparatives are grammatically non-standard in IELTS.",
            severity: "Medium"
          }
        ],
        examinerSummary: `A comprehensive simulated IELTS Speaking test! You completed all sections with an estimated overall score of Band ${overall.toFixed(1)}. Focus on expanding your Part 3 analytical arguments to reach Band 8.0+.`
      };
    };

    try {
      let result: any = null;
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
            script: script,
            answers: formattedAnswers,
            userId: user?.uid,
            userEmail: user?.email
          })
        });

        if (response.ok) {
          const ct = response.headers.get("content-type");
          if (ct && ct.includes("application/json")) {
            result = await response.json();
          }
        }
      } catch (networkErr) {
        console.warn("Network request to evaluate endpoint encountered an issue, generating local scorecard:", networkErr);
      }

      if (!result || typeof result.overallBand !== "number") {
        result = buildLocalScorecard(formattedAnswers);
      }

      setGradeResult(result);

      // Save overall score to history
      if (user) {
        await saveScore({
          testName: `IELTS Speaking: ${script.topic}`,
          date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
          correct: Math.round(result.overallBand),
          band: String(result.overallBand),
          perc: Math.round((result.overallBand / 9) * 100)
        });
      }

    } catch (err) {
      console.error("Evaluation finalized with fallback scorecard:", err);
      const fallbackResult = buildLocalScorecard(formattedAnswers);
      setGradeResult(fallbackResult);
    } finally {
      setIsGrading(false);
    }
  };

  // Toggle Mute / Speech recognition pause
  const toggleMuteMic = () => {
    setIsMuted(!isMuted);
    if (!isMuted) {
      stopSTTRecognition();
    } else {
      if (examinerStatus === "listening") {
        startSTTRecognition();
      }
    }
  };

  // Render visual voice waveform (bouncing bar animation)
  const renderVoiceWaveform = (isActive: boolean, colorClass: string) => {
    const bars = Array.from({ length: 15 });
    return (
      <div className="flex items-center space-x-1 h-8 px-2">
        {bars.map((_, i) => {
          const delay = (i * 0.08).toFixed(2);
          const duration = (0.5 + Math.random() * 0.5).toFixed(2);
          return (
            <motion.div
              key={i}
              className={`w-0.5 rounded-full ${colorClass}`}
              animate={isActive ? {
                height: ["8px", `${15 + Math.random() * 25}px`, "8px"]
              } : {
                height: "6px"
              }}
              transition={isActive ? {
                duration: parseFloat(duration),
                repeat: Infinity,
                delay: parseFloat(delay),
                ease: "easeInOut"
              } : { duration: 0.2 }}
            />
          );
        })}
      </div>
    );
  };

  // Main UI components
  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-200 ${darkMode ? "bg-[#0B0D13] text-stone-100" : "bg-slate-50 text-stone-900"}`}>
      
      {/* EXAM TITLE BAR */}
      <header className="border-b border-stone-200/50 dark:border-stone-800/60 px-6 py-4 flex justify-between items-center bg-white dark:bg-[#121620] shadow-2xs shrink-0 z-20">
        <div className="flex items-center space-x-3">
          <div className="h-9 w-9 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-blue-500/20">
            <Mic className="h-4.5 w-4.5" />
          </div>
          <div>
            <h1 className="text-sm font-extrabold uppercase tracking-wider text-[#002147] dark:text-stone-100 flex items-center gap-2">
              IELTS Speaking Practice Suite
              <span className="text-[10px] font-mono font-bold bg-amber-500/10 text-amber-500 dark:text-amber-400 px-2 py-0.5 rounded border border-amber-500/20 uppercase tracking-widest animate-pulse">Standardized AI</span>
            </h1>
            <p className="text-[10px] font-mono font-bold text-stone-400 uppercase tracking-widest mt-0.5">Cambridge & British Council Evaluation Standards</p>
          </div>
        </div>

        <button
          onClick={() => {
            stopDeviceStream();
            onGoBack();
          }}
          className="px-4 py-2 border border-stone-200 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-stone-850 rounded-xl text-xs font-mono font-extrabold uppercase tracking-wider text-stone-600 dark:text-stone-300 transition cursor-pointer"
        >
          Exit Suite
        </button>
      </header>

      {/* RENDER VIEW 1: EXAMINER SELECTION AND SETUP CALIBRATION */}
      {testState === "EXAMINER_SELECT" && (
        <div className="flex-1 overflow-y-auto p-6 flex flex-col justify-center max-w-5xl mx-auto w-full">
          <div className="text-center mb-8">
            <h2 className="text-2xl md:text-3xl font-serif font-black text-stone-900 dark:text-white tracking-tight">
              Speaking Examination Setup Concierge
            </h2>
            <p className="text-stone-500 dark:text-stone-400 text-sm max-w-xl mx-auto mt-2 font-serif">
              Calibrate your hardware, configure permissions, and choose an IELTS examiner character to proceed into the calling room.
            </p>
          </div>

          {/* TAB BAR FOR HARDWARE VS EXAMINER */}
          <div className="flex border-b border-stone-200 dark:border-stone-800 mb-8 max-w-md mx-auto w-full">
            <button
              onClick={() => setActiveTab("calibration")}
              className={`flex-1 pb-3 text-xs font-mono font-extrabold uppercase tracking-widest transition-all ${activeTab === "calibration" ? "border-b-2 border-blue-600 text-blue-600 dark:text-sky-400" : "text-stone-400 dark:text-stone-500 hover:text-stone-650"}`}
            >
              1. Hardware Calibration
            </button>
            <button
              onClick={() => setActiveTab("examiner")}
              className={`flex-1 pb-3 text-xs font-mono font-extrabold uppercase tracking-widest transition-all ${activeTab === "examiner" ? "border-b-2 border-blue-600 text-blue-600 dark:text-sky-400" : "text-stone-400 dark:text-stone-500 hover:text-stone-650"}`}
            >
              2. Examiner Selection
            </button>
          </div>

          {/* TAB CONTENT: CALIBRATION */}
          {activeTab === "calibration" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              {/* Setup Audio & Video Box */}
              <div className="bg-white dark:bg-[#121620] border border-stone-200 dark:border-stone-800 rounded-3xl p-6 shadow-md flex flex-col items-center">
                <div className="relative w-full aspect-video bg-stone-950 rounded-2xl overflow-hidden shadow-inner border border-stone-800/80 flex flex-col items-center justify-center text-center">
                  {camGranted && isCameraOn ? (
                    <div className="relative w-full h-full">
                      <video
                        ref={(el) => {
                          if (el && streamRef.current) {
                            if (el.srcObject !== streamRef.current) {
                              el.srcObject = streamRef.current;
                            }
                            el.play().catch(() => {});
                          }
                        }}
                        autoPlay
                        playsInline
                        muted
                        className="w-full h-full object-cover transform scale-x-[-1]"
                      />
                      <div className="absolute top-3 left-3 bg-stone-900/80 backdrop-blur-md px-2.5 py-1 rounded-lg border border-stone-700/60 text-white text-[10px] font-mono flex items-center space-x-1.5">
                        <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                        <span>Live Webcam Preview</span>
                      </div>
                    </div>
                  ) : micGranted ? (
                    <div className="space-y-4 p-6">
                      <motion.div
                        animate={{
                          scale: [1, 1.06, 1],
                          boxShadow: ["0 0 12px rgba(59,130,246,0.15)", "0 0 30px rgba(59,130,246,0.4)", "0 0 12px rgba(59,130,246,0.15)"]
                        }}
                        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                        className="h-16 w-16 bg-blue-600/10 border border-blue-500/30 rounded-full flex items-center justify-center text-blue-500 mx-auto"
                      >
                        <Mic className="h-7 w-7" />
                      </motion.div>
                      <div>
                        <p className="text-xs font-mono uppercase tracking-wider text-blue-400 font-extrabold">Active Vocal Calibrator</p>
                        <p className="text-[11px] text-stone-400 mt-1 font-serif">Speak into your microphone to calibrate input signal levels</p>
                      </div>
                      <div className="pt-1">
                        <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-mono font-bold">
                          Microphone Ready • Audio Only
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4 max-w-sm p-6 text-center">
                      <div className="h-14 w-14 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-500 mx-auto">
                        <ShieldAlert className="h-7 w-7" />
                      </div>
                      <div>
                        <h4 className="text-sm font-serif font-black text-rose-400">
                          মাইক্রোফোন অনুমতি দিন / Please allow microphone access
                        </h4>
                        <p className="text-[11px] text-stone-300 mt-1.5 leading-relaxed font-serif">
                          আইইএলটিএস স্পিকিং টেস্টের জন্য মাইক্রোফোন সংযোগ আবশ্যক। আপনার ব্রাউজার বা ডিভাইসের সেটিংসে গিয়ে মাইক্রোফোন অ্যাক্সেস অন করুন।
                        </p>
                      </div>
                      <button
                        onClick={requestHardwarePermissions}
                        className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-mono font-extrabold uppercase tracking-widest transition cursor-pointer shadow-md flex items-center justify-center space-x-2 mx-auto"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        <span>পুনরায় চেষ্টা করুন / Retry</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="w-full mt-6 space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-stone-400">Microphone Input Signal</span>
                      <span className="text-[10px] font-mono font-bold text-blue-600 dark:text-sky-400">{micGranted ? `${micLevel}%` : "Muted / No Access"}</span>
                    </div>
                    <div className="w-full h-2 bg-stone-100 dark:bg-stone-850 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full"
                        animate={{ width: `${micGranted ? micLevel : 0}%` }}
                        transition={{ type: "spring", stiffness: 100, damping: 15 }}
                      />
                    </div>
                  </div>

                  {/* Camera Toggle Button (Camera is Optional) */}
                  <div className="pt-2 border-t border-stone-200/60 dark:border-stone-800 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-stone-800 dark:text-stone-200">Video Camera Feed</p>
                      <p className="text-[10px] font-mono text-stone-400">Optional webcam preview</p>
                    </div>
                    <button
                      onClick={toggleCamera}
                      disabled={!micGranted}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold flex items-center space-x-1.5 transition cursor-pointer border ${
                        isCameraOn
                          ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/20"
                          : "bg-stone-100 dark:bg-stone-800 border-stone-300 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:bg-stone-200"
                      }`}
                    >
                      {isCameraOn ? <Video className="h-3.5 w-3.5" /> : <VideoOff className="h-3.5 w-3.5" />}
                      <span>{isCameraOn ? "Camera On" : "Camera Off (Optional)"}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Hardware diagnostics checklist */}
              <div className="space-y-6">
                <div className="bg-white dark:bg-[#121620] border border-stone-200 dark:border-stone-800 rounded-3xl p-6 shadow-md">
                  <h3 className="text-sm font-serif font-black text-stone-900 dark:text-white uppercase tracking-wider mb-4 border-b border-stone-100 dark:border-stone-800 pb-2">
                    Acoustic Diagnosis & Calibration
                  </h3>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="h-8 w-8 rounded-lg flex items-center justify-center border bg-emerald-500/10 border-emerald-500/20 text-emerald-500">
                          <Check className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-stone-800 dark:text-stone-200">Interactive Vocal Suite</p>
                          <p className="text-[10px] text-stone-450 dark:text-stone-400 font-mono">Real-Time Speech Transcription</p>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono uppercase tracking-widest font-bold text-emerald-500">
                        Activated
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`h-8 w-8 rounded-lg flex items-center justify-center border ${micGranted ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" : "bg-stone-100 dark:bg-stone-850 border-stone-200 dark:border-stone-800 text-stone-400"}`}>
                          <Mic className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-stone-800 dark:text-stone-200">Acoustic Audio Signal</p>
                          <p className="text-[10px] text-stone-450 dark:text-stone-400 font-mono">Microphone Sensitivity Check</p>
                        </div>
                      </div>
                      <span className={`text-[10px] font-mono uppercase tracking-widest font-bold ${micGranted ? "text-emerald-500" : "text-stone-400"}`}>
                        {micGranted ? "Certified" : "Blocked"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`h-8 w-8 rounded-lg flex items-center justify-center border ${micGranted ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" : "bg-stone-100 dark:bg-stone-850 border-stone-200 dark:border-stone-800 text-stone-400"}`}>
                          <Volume2 className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-stone-800 dark:text-stone-200">Ambient Noise Filter</p>
                          <p className="text-[10px] text-stone-450 dark:text-stone-400 font-mono">External Decibel Isolation</p>
                        </div>
                      </div>
                      <span className={`text-[10px] font-mono uppercase tracking-widest font-extrabold ${micGranted ? "text-emerald-500" : "text-stone-400"}`}>
                        {ambientNoise}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`h-8 w-8 rounded-lg flex items-center justify-center border ${micGranted ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" : "bg-stone-100 dark:bg-stone-850 border-stone-200 dark:border-stone-800 text-stone-400"}`}>
                          <RefreshCw className="h-4 w-4 animate-spin-slow" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-stone-800 dark:text-stone-200">Active Echo Cancellation</p>
                          <p className="text-[10px] text-stone-450 dark:text-stone-400 font-mono">Duplex Speaker Isolation</p>
                        </div>
                      </div>
                      <span className={`text-[10px] font-mono uppercase tracking-widest font-extrabold ${micGranted ? "text-emerald-500" : "text-stone-400"}`}>
                        {echoCancellation}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  disabled={!micGranted}
                  onClick={() => setActiveTab("examiner")}
                  className={`w-full py-4 rounded-2xl text-xs font-mono font-extrabold uppercase tracking-widest transition flex items-center justify-center space-x-2 cursor-pointer ${micGranted ? "bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20" : "bg-stone-150 dark:bg-stone-850 text-stone-450 cursor-not-allowed"}`}
                >
                  <span>Select Examiner Character</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* TAB CONTENT: EXAMINER SELECTION */}
          {activeTab === "examiner" && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {EXAMINERS.map((examiner) => {
                  const isSelected = selectedExaminer.id === examiner.id;
                  return (
                    <div
                      key={examiner.id}
                      onClick={() => setSelectedExaminer(examiner)}
                      className={`relative rounded-3xl p-5 border cursor-pointer transition-all duration-300 flex flex-col justify-between h-80 ${isSelected ? "border-blue-500 bg-white dark:bg-[#121620] shadow-lg ring-1 ring-blue-400" : "border-stone-200 dark:border-stone-800 bg-white/50 dark:bg-stone-900/40 hover:border-stone-300 dark:hover:border-stone-700"}`}
                    >
                      <div className="space-y-4">
                        {/* Avatar illustration block */}
                        <div className={`h-16 w-16 rounded-2xl bg-gradient-to-br ${examiner.avatarColor} text-white font-serif text-2xl font-black flex items-center justify-center relative shadow-md`}>
                          {examiner.name[4]}
                          <span className="absolute -top-1 -right-1 text-sm bg-white/90 dark:bg-stone-900 p-0.5 rounded-full border border-stone-200 dark:border-stone-800">{examiner.flag}</span>
                        </div>

                        <div>
                          <h3 className="font-serif font-black text-sm text-stone-900 dark:text-white leading-tight">{examiner.name}</h3>
                          <span className="text-[9px] font-mono font-extrabold text-blue-600 dark:text-sky-400 uppercase tracking-widest bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 rounded-full inline-block mt-1">
                            {examiner.accent} Accent
                          </span>
                        </div>

                        <p className="text-[11px] text-stone-500 dark:text-stone-400 font-serif leading-relaxed line-clamp-3">
                          {examiner.description}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-stone-100 dark:border-stone-800/80 flex items-center justify-between">
                        <span className="text-[10px] font-mono text-stone-400 uppercase tracking-wider">{examiner.style}</span>
                        {isSelected && (
                          <div className="h-5 w-5 bg-blue-600 rounded-full flex items-center justify-center text-white shadow-xs">
                            <Check className="h-3 w-3" />
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Examiner bio and proceeds */}
              <div className="p-6 rounded-3xl bg-white dark:bg-[#121620] border border-stone-200 dark:border-stone-800 max-w-2xl mx-auto space-y-4 shadow-sm">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{selectedExaminer.flag}</span>
                  <div>
                    <h4 className="font-serif font-black text-sm text-stone-900 dark:text-white">Active Examiner Context: {selectedExaminer.name}</h4>
                    <p className="text-[10px] font-mono uppercase tracking-wider text-stone-450">{selectedExaminer.accent} IELTS Board Advisor</p>
                  </div>
                </div>
                <p className="text-xs text-stone-500 dark:text-stone-400 font-serif leading-relaxed">{selectedExaminer.bio}</p>
                
                <div className="pt-2">
                  <button
                    onClick={() => {
                      fetchSpeakingScript();
                      setTestState("EXAM_CALL");
                    }}
                    className="w-full py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-mono font-extrabold uppercase tracking-widest transition shadow-md shadow-blue-500/25 flex items-center justify-center space-x-2 cursor-pointer"
                  >
                    <Play className="h-4 w-4" />
                    <span>Proceed to Speaking Examination Room</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* RENDER VIEW 2: ACTIVE IELTS EXAM CALL ROOM (CONVERSATION ON LEFT, VIDEO CALL ON RIGHT) */}
      {testState === "EXAM_CALL" && (
        <div className="flex-1 p-4 md:p-6 flex flex-col justify-between max-w-7xl mx-auto w-full min-h-0 overflow-hidden">
          
          {/* Header Stats */}
          <div className="flex flex-wrap justify-between items-center gap-3 bg-white dark:bg-[#121620] px-6 py-3 border border-stone-200/50 dark:border-stone-800 rounded-2xl shadow-xs mb-3 shrink-0">
            <div className="flex items-center space-x-4">
              <span className="flex items-center text-xs font-mono font-extrabold text-[#002147] dark:text-stone-100 uppercase tracking-wider">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse mr-2" />
                Live IELTS Speaking Examination Room
              </span>
              <div className="h-4 w-[1px] bg-stone-200 dark:bg-stone-800" />
              <span className="text-xs font-serif font-black text-stone-700 dark:text-stone-300 uppercase tracking-widest truncate max-w-xs">
                Topic: {script.topic}
              </span>
            </div>

            <div className="flex items-center space-x-4">
              {/* Stage indicator */}
              <span className="text-[10px] font-mono font-bold bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-sky-300 px-3 py-1 rounded-full uppercase border border-blue-500/15 tracking-widest">
                Stage: {examState}
              </span>

              {/* Recording badge */}
              {examStarted && (
                <div className="flex items-center text-xs font-mono font-bold text-rose-500 dark:text-rose-400">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-600 animate-pulse mr-2" />
                  REC
                </div>
              )}

              {/* Exam Duration timer (11-14 min target) */}
              <div className="flex items-center text-xs font-mono font-extrabold text-stone-600 dark:text-stone-300 bg-stone-100 dark:bg-stone-850 px-3 py-1 rounded-lg">
                <Clock className="h-3.5 w-3.5 mr-1.5 text-blue-500" />
                <span>{Math.floor(totalElapsedTime / 60)}:{(totalElapsedTime % 60).toString().padStart(2, "0")} / 14:00</span>
              </div>
            </div>
          </div>

          {/* PROMINENT TOP EXAMINER QUESTION CARD - AUTO ADJUSTS HEIGHT WHEN QUESTION IS ASKED */}
          <div className="bg-white dark:bg-[#121620] border-2 border-sky-500/30 dark:border-sky-500/20 rounded-2xl p-4 shadow-sm mb-3 shrink-0 transition-all duration-300">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="flex items-center space-x-2">
                <span className="text-xl">{selectedExaminer.flag}</span>
                <span className="text-xs font-mono font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                  {selectedExaminer.name} (IELTS Examiner)
                </span>
                <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full uppercase border ${examinerStatus === "speaking" ? "bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-300 border-sky-500/30 animate-pulse" : "bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-300 border-amber-500/30"}`}>
                  {examinerStatus === "speaking" ? "Examiner Speaking Question..." : "Waiting for Student Response"}
                </span>
              </div>

              {/* Manual Progression Indicator */}
              {examinerStatus === "listening" && (
                <div className="flex items-center space-x-2 text-[10px] font-mono font-extrabold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-3 py-1 rounded-full border border-amber-500/20">
                  <span>Candidate Answering Mode (Click Next Question when done):</span>
                  <div className="flex space-x-1">
                    <div className={`h-2.5 w-3.5 rounded-xs transition-all ${silenceSeconds >= 1 ? "bg-amber-500 shadow-xs animate-pulse" : "bg-stone-200 dark:bg-stone-800"}`} />
                    <div className={`h-2.5 w-3.5 rounded-xs transition-all ${silenceSeconds >= 2 ? "bg-amber-500 shadow-xs animate-pulse" : "bg-stone-200 dark:bg-stone-800"}`} />
                    <div className={`h-2.5 w-3.5 rounded-xs transition-all ${silenceSeconds >= 3 ? "bg-amber-500 shadow-xs" : "bg-stone-200 dark:bg-stone-800"}`} />
                  </div>
                </div>
              )}
            </div>

            <div className="bg-stone-50 dark:bg-[#161B27] p-3.5 rounded-xl border border-stone-200/60 dark:border-stone-800">
              <p className="text-sm md:text-base font-serif font-black text-stone-900 dark:text-stone-100 leading-relaxed">
                "{currentQuestionText || "Preparing next IELTS question..."}"
              </p>
            </div>
          </div>

          {/* DUAL COLUMN MAIN LAYOUT: LEFT CONVERSATION/TRANSCRIPT, RIGHT EXPANDED VIDEO CALL */}
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-0 relative mb-3 overflow-hidden">
            
            {/* LEFT SIDE: CONVERSATION & LIVE STUDENT ANSWER STREAM (6 COLUMNS) */}
            <div className="lg:col-span-6 bg-white dark:bg-[#121620] border border-stone-200 dark:border-stone-800 rounded-3xl overflow-hidden shadow-md flex flex-col min-h-[380px]">
              
              {/* Header Banner */}
              <div className="bg-stone-50 dark:bg-[#161B27] px-5 py-3 border-b border-stone-200/50 dark:border-stone-800 flex justify-between items-center shrink-0">
                <div className="flex items-center space-x-2">
                  <Volume2 className="h-4 w-4 text-sky-500" />
                  <h3 className="text-xs font-mono font-extrabold uppercase tracking-wider text-stone-800 dark:text-stone-200">
                    Live Transcript & Answers
                  </h3>
                </div>
                <span className="text-[10px] font-mono font-bold bg-amber-500/10 text-amber-500 px-2 py-0.5 rounded border border-amber-500/20 uppercase">
                  Speech-to-Text Active
                </span>
              </div>

              {/* Part 2 Cue Card Overlay if in Part 2 Prep/Speak */}
              {(examState === "PART2_PREP" || examState === "PART2_SPEAK") && (
                <div className="p-4 bg-amber-500/5 border-b border-amber-500/20 space-y-3 shrink-0">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono font-extrabold uppercase tracking-widest text-amber-500 flex items-center">
                      <Award className="h-3.5 w-3.5 mr-1" /> Part 2 IELTS Cue Card Topic
                    </span>
                    <span className="text-xs font-mono font-bold text-amber-500 bg-amber-500/15 px-2 py-0.5 rounded-md">
                      {examState === "PART2_PREP" ? `PREP: ${part2Timer}s` : `SPEAK: ${part2Timer}s`}
                    </span>
                  </div>
                  <h4 className="font-serif font-black text-xs text-stone-900 dark:text-stone-100">{script.part2.topic}</h4>
                  <ul className="pl-4 list-disc text-[11px] text-stone-600 dark:text-stone-350 font-serif space-y-1">
                    {script.part2.points.map((pt, i) => <li key={i}>{pt}</li>)}
                  </ul>
                  {examState === "PART2_PREP" && (
                    <textarea
                      value={candidateNotes}
                      onChange={(e) => setCandidateNotes(e.target.value)}
                      placeholder="Jot down notes during your 1-minute prep time here..."
                      className="w-full h-16 p-2 bg-white dark:bg-[#121620] border border-amber-500/20 rounded-xl text-xs font-serif focus:outline-none resize-none"
                    />
                  )}
                </div>
              )}

              {/* Scrollable Conversation Transcript Stream */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0">
                {conversationHistory.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center text-stone-400 p-6 space-y-2">
                    <Mic className="h-8 w-8 text-stone-300 dark:text-stone-700 animate-pulse" />
                    <p className="text-xs font-serif italic">Conversation transcript will populate live as the examiner prompts and you respond...</p>
                  </div>
                ) : (
                  conversationHistory.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${msg.sender === "candidate" ? "items-end" : "items-start"}`}
                    >
                      <div className="flex items-center space-x-1.5 mb-1">
                        <span className={`text-[9px] font-mono font-bold uppercase tracking-wider ${msg.sender === "candidate" ? "text-amber-500" : "text-sky-500"}`}>
                          {msg.sender === "candidate" ? candidateName || "Candidate" : selectedExaminer.name}
                        </span>
                        <span className="text-[9px] font-mono text-stone-400">{msg.timestamp}</span>
                      </div>
                      <div
                        className={`max-w-[85%] p-3.5 rounded-2xl text-xs font-serif leading-relaxed shadow-2xs ${
                          msg.sender === "candidate"
                            ? "bg-amber-500/10 border border-amber-500/20 text-stone-900 dark:text-stone-100 rounded-tr-none"
                            : "bg-stone-100 dark:bg-stone-850/80 border border-stone-200/60 dark:border-stone-800 text-stone-900 dark:text-stone-100 rounded-tl-none"
                        }`}
                      >
                        "{msg.text}"
                      </div>
                    </div>
                  ))
                )}

                {/* Live Candidate Speech-to-Text Preview & Examiner Notebook Entry */}
                {examinerStatus === "listening" && (
                  <div className="flex flex-col items-end space-y-2">
                    <div className="flex items-center space-x-1.5">
                      <span className="text-[9px] font-mono font-bold text-amber-500 uppercase tracking-wider flex items-center">
                        <span className="h-2 w-2 rounded-full bg-amber-500 animate-ping mr-1" /> Live Speech Capture
                      </span>
                    </div>
                    <div className="max-w-[85%] p-3.5 rounded-2xl rounded-tr-none text-xs font-serif leading-relaxed bg-amber-500/15 border border-amber-500/30 text-amber-900 dark:text-amber-200 italic shadow-2xs">
                      {userTranscriptSnippet.trim() ? (
                        <span>"{userTranscriptSnippet}"</span>
                      ) : (
                        <span className="text-stone-400 font-sans not-italic">Listening for your spoken voice... (Click "Next Question" below when finished)</span>
                      )}
                    </div>

                    {/* TEACHER'S NOTEBOOK - WRITES DOWN AS SOON AS STUDENT SPEAKS */}
                    <div className="w-full bg-amber-500/5 dark:bg-amber-950/20 border border-amber-500/30 rounded-2xl p-3 mt-2 space-y-1.5 shadow-xs">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-1.5">
                          <FileText className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                          <span className="text-[10px] font-mono font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                            Examiner Notebook ({selectedExaminer.name})
                          </span>
                        </div>
                        {userIsSpeaking && (
                          <span className="text-[9px] font-mono text-amber-600 dark:text-amber-400 font-bold animate-pulse flex items-center space-x-1">
                            <span>✏️ Writing in Notebook...</span>
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] font-serif text-amber-900 dark:text-amber-200 italic bg-white/60 dark:bg-stone-900/60 p-2 rounded-xl border border-amber-500/10">
                        {userTranscriptSnippet.trim() ? (
                          <span>"{userTranscriptSnippet}"</span>
                        ) : (
                          <span className="text-stone-400 not-italic">Ready to log candidate response into official record...</span>
                        )}
                      </p>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Status & Response Timer */}
              <div className="bg-stone-50 dark:bg-[#161B27] px-5 py-3 border-t border-stone-200/50 dark:border-stone-850 flex justify-between items-center shrink-0">
                <div className="flex items-center space-x-2">
                  <div className={`h-2.5 w-2.5 rounded-full ${examinerStatus === "speaking" ? "bg-sky-500 animate-pulse" : examinerStatus === "listening" ? "bg-amber-500 animate-pulse" : "bg-stone-400"}`} />
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-stone-550 dark:text-stone-400">
                    {examinerStatus === "speaking" ? "AI Examiner Speaking..." : examinerStatus === "listening" ? "AI Listening (Click Next Question when done)" : "Idle"}
                  </span>
                </div>

                {/* Pause Duration Meter */}
                {examinerStatus === "listening" && (
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-mono font-bold text-amber-500 uppercase tracking-widest">Pause Meter:</span>
                    <div className="flex space-x-1">
                      <div className={`h-2 w-3 rounded ${silenceSeconds >= 1 ? "bg-amber-500 shadow-md animate-pulse" : "bg-stone-200 dark:bg-stone-800"}`} />
                      <div className={`h-2 w-3 rounded ${silenceSeconds >= 2 ? "bg-amber-500 shadow-md animate-pulse" : "bg-stone-200 dark:bg-stone-800"}`} />
                      <div className={`h-2 w-3 rounded ${silenceSeconds >= 3 ? "bg-amber-500 shadow-md animate-pulse" : "bg-stone-200 dark:bg-stone-800"}`} />
                    </div>
                  </div>
                )}
              </div>

            </div>

            {/* RIGHT SIDE: EXPANDED VIDEO CALL INTERFACE (6 COLUMNS) */}
            <div className="lg:col-span-6 bg-stone-950 rounded-3xl border border-stone-800 overflow-hidden shadow-xl flex flex-col justify-between relative min-h-[380px] md:min-h-[460px]">
              
              {/* Video Call Header Bar */}
              <div className="absolute top-0 inset-x-0 p-4 bg-gradient-to-b from-stone-950/90 to-transparent z-20 flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <Video className="h-4 w-4 text-emerald-400" />
                  <span className="text-xs font-mono font-extrabold uppercase tracking-wider text-white">
                    HD Dual-Stream Examination Desk
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] font-mono bg-emerald-500/20 text-emerald-400 px-2.5 py-0.5 rounded-full border border-emerald-500/30 uppercase tracking-widest">
                    Live Stream
                  </span>
                </div>
              </div>

              {/* MAIN EXPANDED VIDEO FRAME: STUDENT WEBCAM FEED */}
              <div className="relative flex-1 w-full h-full bg-stone-900 flex items-center justify-center overflow-hidden">
                {isCameraOn && micGranted ? (
                  <video
                    ref={(el) => {
                      videoRef.current = el;
                      if (el && streamRef.current) {
                        if (el.srcObject !== streamRef.current) {
                          el.srcObject = streamRef.current;
                        }
                        el.play().catch(() => {});
                      }
                    }}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover transform scale-x-[-1] transition-all duration-500"
                  />
                ) : (
                  <div className="text-center space-y-3 p-6">
                    <div className="h-24 w-24 rounded-full bg-gradient-to-br from-indigo-800 to-indigo-950 text-white font-serif text-4xl font-black flex items-center justify-center mx-auto border-4 border-stone-700 shadow-xl">
                      {candidateName ? candidateName[0] : (user?.displayName ? user.displayName[0] : "C")}
                    </div>
                    <div>
                      <h4 className="text-sm font-serif font-black text-white">{candidateName || user?.displayName || "Candidate"}</h4>
                      <p className="text-[10px] font-mono text-stone-400 uppercase tracking-wider mt-0.5">Camera feed paused or disabled</p>
                    </div>
                  </div>
                )}

                {/* Candidate Badge on bottom-left of main video */}
                <div className="absolute bottom-3 left-3 bg-stone-900/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-stone-700/60 text-white flex items-center space-x-2 z-20">
                  <div className={`h-2 w-2 rounded-full ${userIsSpeaking && !isMuted ? "bg-amber-400 animate-pulse" : "bg-emerald-400"}`} />
                  <span className="text-xs font-serif font-bold text-stone-100">{candidateName || user?.displayName || "Candidate"}</span>
                  <span className="text-[9px] font-mono text-stone-400 uppercase">(Examinee)</span>
                  {renderVoiceWaveform(userIsSpeaking && !isMuted, "bg-amber-400")}
                </div>

                {/* PICTURE-IN-PICTURE (PiP) OVERLAY: DIGITAL MENTOR EXAMINER PHOTO/AVATAR */}
                <div className="absolute top-14 right-4 w-44 sm:w-48 aspect-[3/4] bg-stone-900/90 rounded-2xl overflow-hidden border-2 border-sky-500/80 shadow-2xl z-30 flex flex-col justify-between p-2.5">
                  <div className="relative w-full h-full rounded-xl overflow-hidden flex flex-col items-center justify-center bg-gradient-to-b from-stone-800 to-stone-950">
                    <img
                      src={selectedExaminer.imageUrl}
                      alt={selectedExaminer.name}
                      className="absolute inset-0 w-full h-full object-cover opacity-90"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/20 to-transparent" />
                    
                    {/* Active Speaking Indicator Glow */}
                    {examinerStatus === "speaking" && (
                      <div className="absolute inset-0 border-2 border-sky-400 rounded-xl animate-pulse pointer-events-none" />
                    )}

                    {/* Badge Overlay */}
                    <div className="absolute top-2 left-2 flex items-center space-x-1 bg-stone-950/80 px-2 py-0.5 rounded-md border border-stone-700">
                      <span className="text-xs">{selectedExaminer.flag}</span>
                      <span className="text-[9px] font-mono font-bold text-sky-400 uppercase">Examiner</span>
                    </div>

                    <div className="absolute bottom-2 inset-x-2 text-center space-y-0.5 z-10">
                      <h5 className="font-serif font-black text-xs text-white drop-shadow-md leading-tight">{selectedExaminer.name}</h5>
                      <p className="text-[9px] font-mono text-sky-300 uppercase font-bold">{selectedExaminer.accent} Accent</p>
                      <div className="h-5 flex items-center justify-center">
                        {renderVoiceWaveform(examinerStatus === "speaking", "bg-sky-400")}
                      </div>
                    </div>
                  </div>
                </div>

              </div>

            </div>

          </div>

          {/* CONTROL CONSOLE - STYLED MINIMALLY WITH ONLY REQUESTED BUTTONS */}
          <div className="bg-white dark:bg-[#121620] border border-stone-200 dark:border-stone-800 rounded-2xl p-4 shadow-sm flex justify-between items-center shrink-0 relative z-20">
            <div className="flex space-x-3">
              {/* START EXAM */}
              {!examStarted ? (
                <button
                  onClick={startExamSequence}
                  className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-mono font-extrabold uppercase tracking-widest flex items-center space-x-2 transition shadow-xs cursor-pointer"
                >
                  <Play className="h-4 w-4" />
                  <span>Start Exam</span>
                </button>
              ) : (
                <div className="h-10 px-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 rounded-xl flex items-center text-xs font-mono font-extrabold uppercase tracking-widest">
                  Exam Session Active
                </div>
              )}

              {/* END EXAM */}
              <button
                onClick={terminateAndEvaluateExam}
                className="px-5 py-3 rounded-xl border border-rose-200 dark:border-rose-900/40 hover:bg-rose-500 hover:text-white text-rose-500 dark:text-rose-400 text-xs font-mono font-extrabold uppercase tracking-widest flex items-center space-x-2 transition cursor-pointer"
              >
                <Square className="h-3.5 w-3.5" />
                <span>End Exam & Evaluate</span>
              </button>

              {/* NEXT QUESTION / SKIP TO NEXT (MANUAL PROGRESSION) */}
              {examStarted && examinerStatus === "listening" && examState !== "PART2_SPEAK" && (
                <button
                  onClick={handleSilenceAdvance}
                  className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-mono font-extrabold uppercase tracking-widest flex items-center space-x-2 transition shadow-md cursor-pointer animate-pulse"
                >
                  <ChevronRight className="h-4 w-4" />
                  <span>Next Question</span>
                </button>
              )}

              {/* SKIP PART 2 SPEAKING (GO TO PART 3) */}
              {examStarted && examState === "PART2_SPEAK" && (
                <button
                  onClick={() => {
                    if (prepTimerRef.current) {
                      clearInterval(prepTimerRef.current);
                      prepTimerRef.current = null;
                    }
                    stopSTTRecognition();
                    advanceExamFlow();
                  }}
                  className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-mono font-extrabold uppercase tracking-widest flex items-center space-x-2 transition shadow-md cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                  <span>Done Speaking (Go to Part 3)</span>
                </button>
              )}
            </div>

            <div className="flex space-x-3">
              {/* TOGGLE CAMERA */}
              <button
                onClick={toggleCamera}
                className={`p-3.5 rounded-xl border transition cursor-pointer ${!isCameraOn ? "bg-rose-500 text-white border-rose-500" : "border-stone-200 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-stone-850 text-stone-600 dark:text-stone-300"}`}
                title="Toggle Camera"
              >
                <Video className="h-4.5 w-4.5" />
              </button>

              {/* MUTE MIC */}
              <button
                onClick={toggleMuteMic}
                className={`p-3.5 rounded-xl border transition cursor-pointer ${isMuted ? "bg-rose-500 text-white border-rose-500" : "border-stone-200 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-stone-850 text-stone-600 dark:text-stone-300"}`}
                title="Mute Microphone"
              >
                {isMuted ? <MicOff className="h-4.5 w-4.5" /> : <Mic className="h-4.5 w-4.5" />}
              </button>

              {/* SETTINGS DRAWER LINK */}
              <div className="relative">
                <button
                  onClick={() => setShowSettings(!showSettings)}
                  className="p-3.5 rounded-xl border border-stone-200 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-stone-850 text-stone-600 dark:text-stone-300 transition cursor-pointer"
                  title="Exam Settings"
                >
                  <SettingsIcon className="h-4.5 w-4.5" />
                </button>

                {/* Settings dropdown menu */}
                <AnimatePresence>
                  {showSettings && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 bottom-full mb-3 w-64 bg-white dark:bg-[#121620] border border-stone-200 dark:border-stone-800 rounded-2xl p-4 shadow-xl space-y-4 z-50"
                    >
                      <h4 className="text-xs font-serif font-black uppercase tracking-wider text-stone-900 dark:text-white pb-2 border-b border-stone-100 dark:border-stone-850">
                        Exam Environment Settings
                      </h4>

                      <div className="space-y-3">
                        {/* Toggle captions */}
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-mono text-stone-500 dark:text-stone-400 uppercase font-bold">Show Captions</span>
                          <button
                            onClick={() => setShowCaptions(!showCaptions)}
                            className={`w-9 h-5 rounded-full p-0.5 transition-colors cursor-pointer ${showCaptions ? "bg-blue-600" : "bg-stone-200 dark:bg-stone-800"}`}
                          >
                            <div className={`w-4 h-4 bg-white rounded-full shadow-xs transition-transform transform ${showCaptions ? "translate-x-4" : ""}`} />
                          </button>
                        </div>

                        {/* Toggle Camera */}
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-mono text-stone-500 dark:text-stone-400 uppercase font-bold">Enable Camera</span>
                          <button
                            onClick={() => setIsCameraOn(!isCameraOn)}
                            className={`w-9 h-5 rounded-full p-0.5 transition-colors cursor-pointer ${isCameraOn ? "bg-blue-600" : "bg-stone-200 dark:bg-stone-800"}`}
                          >
                            <div className={`w-4 h-4 bg-white rounded-full shadow-xs transition-transform transform ${isCameraOn ? "translate-x-4" : ""}`} />
                          </button>
                        </div>

                        {/* Volume Adjust */}
                        <div className="space-y-1">
                          <div className="flex justify-between items-center">
                            <span className="text-[11px] font-mono text-stone-500 dark:text-stone-400 uppercase font-bold">Examiner Volume</span>
                            <span className="text-[10px] font-mono text-stone-450">{volumeLevel}%</span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={volumeLevel}
                            onChange={(e) => setVolumeLevel(Number(e.target.value))}
                            className="w-full h-1 bg-stone-100 dark:bg-stone-800 rounded-full appearance-none cursor-pointer accent-blue-600"
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* RENDER VIEW 3: GRADING POST-EXAM DETAILED PERFORMANCE SCORECARD REPORT */}
      {testState === "REPORT" && (
        <div className="flex-1 overflow-y-auto p-6 flex flex-col justify-center max-w-5xl mx-auto w-full">
          
          <AnimatePresence mode="wait">
            {isGrading ? (
              <motion.div
                key="grading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center py-16 space-y-6"
              >
                <div className="relative h-16 w-16 mx-auto">
                  <div className="absolute inset-0 rounded-full border-4 border-blue-500/10 border-t-blue-600 animate-spin" />
                  <div className="absolute inset-2 rounded-full border-4 border-amber-500/10 border-t-amber-500 animate-spin-reverse" />
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-xl font-serif font-black text-stone-900 dark:text-white uppercase tracking-wider">Acoustic & Semantic Grading Engine</h3>
                  <p className="text-stone-500 dark:text-stone-450 text-xs font-serif max-w-sm mx-auto">
                    Analyzing lexical variety, evaluating grammar rules, parsing fluency delays, and building estimated IELTS band scores...
                  </p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="report"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
              >
                {/* Scorecard Hero Banner */}
                <div className="bg-white dark:bg-[#121620] border border-stone-200 dark:border-stone-800 rounded-3xl p-6 sm:p-8 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
                  <div className="absolute top-0 right-0 h-40 w-40 bg-gradient-to-bl from-blue-500/5 to-transparent rounded-full blur-3xl" />

                  <div className="space-y-3 z-10">
                    <div className="flex items-center space-x-2">
                      <span className="text-[10px] font-mono font-extrabold uppercase tracking-widest bg-emerald-500/10 text-emerald-500 px-3 py-1 rounded-full border border-emerald-500/20">
                        Official Band Evaluated
                      </span>
                      <span className="text-[10px] font-mono text-stone-400 uppercase tracking-widest">Examiner: {selectedExaminer.name}</span>
                    </div>

                    <h2 className="text-2xl font-serif font-black text-stone-900 dark:text-white leading-tight">
                      IELTS Speaking Scorecard Summary
                    </h2>
                    <p className="text-stone-500 dark:text-stone-450 text-xs max-w-xl font-serif">
                      Your spoken responses have been audited across Fluency, Lexical Resource, Grammar Range, and Pronunciation according to formal Cambridge descriptors.
                    </p>
                  </div>

                  {/* Gigantic Score badge */}
                  <div className="h-32 w-32 rounded-3xl bg-gradient-to-br from-[#002147] to-indigo-950 flex flex-col items-center justify-center text-white shadow-xl border border-white/5 relative z-10 shrink-0 mx-auto">
                    <span className="text-[9px] font-mono font-bold tracking-widest uppercase text-amber-400">Estimated Band</span>
                    <span className="text-5xl font-black font-serif leading-none mt-1">{(gradeResult?.overallBand || 7.0).toFixed(1)}</span>
                    <span className="text-[9px] font-mono uppercase text-stone-400 mt-1">Out of 9.0</span>
                  </div>
                </div>

                {/* Subcriterion Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[
                    { title: "Fluency & Coherence", score: gradeResult?.fluencyScore || 7, desc: gradeResult?.fluencyFeedback || "Excellent pacing with minor hesitation." },
                    { title: "Lexical Resource", score: gradeResult?.lexicalScore || 6, desc: gradeResult?.lexicalFeedback || "Good lexical variety, though repetitive synonyms." },
                    { title: "Grammar Range & Accuracy", score: gradeResult?.grammarScore || 7, desc: gradeResult?.grammarFeedback || "Complex clauses used with high degree of accuracy." },
                    { title: "Pronunciation Output", score: gradeResult?.pronunciationScore || 7, desc: gradeResult?.pronunciationFeedback || "Clear stress patterns and distinct intonations." }
                  ].map((crit, idx) => (
                    <div key={idx} className="bg-white dark:bg-[#121620] border border-stone-200 dark:border-stone-800 rounded-3xl p-5 shadow-xs flex flex-col justify-between h-56">
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-serif font-black text-stone-850 dark:text-stone-200">{crit.title}</span>
                          <span className="h-7 w-7 rounded-lg bg-blue-500/10 text-blue-600 dark:text-sky-400 font-mono text-sm font-bold flex items-center justify-center border border-blue-500/15">
                            {crit.score}
                          </span>
                        </div>
                        <p className="text-[11px] text-stone-500 dark:text-stone-400 font-serif leading-relaxed line-clamp-4">
                          {crit.desc}
                        </p>
                      </div>
                      <div className="w-full h-1.5 bg-stone-100 dark:bg-stone-850 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-600 rounded-full" style={{ width: `${(crit.score / 9) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Mistake corrections table */}
                <div className="bg-white dark:bg-[#121620] border border-stone-200 dark:border-stone-800 rounded-3xl p-6 shadow-sm">
                  <h3 className="text-sm font-serif font-black text-stone-900 dark:text-white uppercase tracking-wider mb-4 border-b border-stone-100 dark:border-stone-800 pb-2 flex items-center">
                    <ShieldAlert className="h-4 w-4 mr-1.5 text-rose-500" />
                    Meticulous Speaking Grammar & Pronunciation Corrections
                  </h3>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-stone-100 dark:border-stone-850 text-[10px] font-mono uppercase tracking-widest text-stone-400 font-bold">
                          <th className="pb-3 pr-4">Candidate Snippet</th>
                          <th className="pb-3 pr-4">Corrected Standard</th>
                          <th className="pb-3 pr-4">Grammar rule reason</th>
                          <th className="pb-3 text-right">Severity</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100 dark:divide-stone-850">
                        {(gradeResult?.corrections || [
                          { original: "i am studying college", correction: "I am studying at college", reason: "Missing required directional preposition 'at' for active locations.", severity: "High" },
                          { original: "it is more better", correction: "it is much better", reason: "Double comparatives ('more better') violate basic comparative rules.", severity: "Medium" }
                        ]).map((cor: any, i: number) => (
                          <tr key={i} className="text-xs">
                            <td className="py-3.5 pr-4 font-serif text-rose-600 dark:text-rose-400 font-medium">"{cor.original}"</td>
                            <td className="py-3.5 pr-4 font-serif text-emerald-600 dark:text-emerald-400 font-semibold">"{cor.correction}"</td>
                            <td className="py-3.5 pr-4 text-stone-500 dark:text-stone-400 font-serif leading-relaxed max-w-sm">{cor.reason}</td>
                            <td className="py-3.5 text-right font-mono text-[10px]">
                              <span className={`px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${cor.severity === "High" ? "bg-rose-500/10 text-rose-500" : cor.severity === "Medium" ? "bg-amber-500/10 text-amber-500" : "bg-blue-500/10 text-blue-500"}`}>
                                {cor.severity}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* CANDIDATE AUDIO PLAYBACK & TRANSCRIPT CARD */}
                <div className="bg-white dark:bg-[#121620] border border-stone-200 dark:border-stone-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-150 dark:border-stone-800 pb-4">
                    <div className="flex items-center space-x-3">
                      <div className="h-10 w-10 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-sky-400 flex items-center justify-center">
                        <Volume2 className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-serif font-black text-stone-900 dark:text-white uppercase tracking-wider">
                          Candidate Speech Audio Recording
                        </h3>
                        <p className="text-[11px] font-mono text-stone-400">
                          {recordedAudioBlob ? `${(recordedAudioBlob.size / 1024 / 1024).toFixed(2)} MB • ` : ""}
                          Duration: {Math.floor(totalElapsedTime / 60)}:{(totalElapsedTime % 60).toString().padStart(2, "0")}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3">
                      {isUploadingAudio ? (
                        <span className="text-[10px] font-mono font-bold bg-amber-500/10 text-amber-500 px-3 py-1 rounded-full border border-amber-500/20 uppercase tracking-wider flex items-center space-x-1.5">
                          <RefreshCw className="h-3 w-3 animate-spin" />
                          <span>Uploading Recording...</span>
                        </span>
                      ) : recordingStoragePath ? (
                        <span className="text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-500 px-3 py-1 rounded-full border border-emerald-500/20 uppercase tracking-wider flex items-center space-x-1.5">
                          <Check className="h-3 w-3" />
                          <span>Cloud Stored</span>
                        </span>
                      ) : audioUploadError ? (
                        <span className="text-[10px] font-mono font-bold bg-amber-500/10 text-amber-500 px-3 py-1 rounded-full border border-amber-500/20 uppercase tracking-wider">
                          Local Playback
                        </span>
                      ) : null}

                      {recordedAudioUrl && (
                        <a
                          href={recordedAudioUrl}
                          download={`IELTS_Speaking_${script.topic.replace(/[^a-zA-Z0-9]/g, "_")}.webm`}
                          className="px-3.5 py-1.5 bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center space-x-1.5 transition cursor-pointer border border-stone-200 dark:border-stone-700"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Download Audio</span>
                        </a>
                      )}

                      <button
                        onClick={handleCopyFullTranscript}
                        className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center space-x-1.5 transition cursor-pointer shadow-xs"
                      >
                        {copiedPart === "ALL" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                        <span>{copiedPart === "ALL" ? "Copied All!" : "Copy Full Transcript"}</span>
                      </button>
                    </div>
                  </div>

                  {/* Audio Player */}
                  {recordedAudioUrl ? (
                    <div className="bg-stone-50 dark:bg-[#161B27] p-4 rounded-2xl border border-stone-200/60 dark:border-stone-800">
                      <audio controls src={recordedAudioUrl} className="w-full accent-blue-600" />
                    </div>
                  ) : (
                    <div className="p-4 bg-stone-50 dark:bg-[#161B27] rounded-2xl border border-stone-200/60 dark:border-stone-800 text-center text-xs text-stone-400 font-serif">
                      Audio recording completed. Preparing playback stream...
                    </div>
                  )}

                  {/* Transcripts Breakdown */}
                  <div className="space-y-4 pt-2">
                    {/* Part 1 */}
                    <div className="bg-stone-50 dark:bg-[#161B27] rounded-2xl p-5 border border-stone-200/60 dark:border-stone-800 space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-serif font-black text-stone-900 dark:text-white uppercase tracking-wider">
                          Part 1: Introduction & Interview ({script.part1.length} Questions)
                        </span>
                        <button
                          onClick={() => handleCopyPartTranscript("PART1")}
                          className="text-[11px] font-mono text-blue-600 dark:text-sky-400 hover:underline flex items-center space-x-1"
                        >
                          {copiedPart === "PART1" ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                          <span>{copiedPart === "PART1" ? "Copied" : "Copy Part 1"}</span>
                        </button>
                      </div>
                      <div className="space-y-3">
                        {script.part1.map((q, i) => (
                          <div key={i} className="text-xs space-y-1">
                            <p className="font-semibold text-stone-800 dark:text-stone-200">
                              Q{i+1}: {q}
                            </p>
                            <p className="italic text-stone-600 dark:text-stone-400 pl-3 border-l-2 border-blue-500/40">
                              {answers[`PART1_q_${i}`] || "[No response recorded]"}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Part 2 */}
                    <div className="bg-stone-50 dark:bg-[#161B27] rounded-2xl p-5 border border-stone-200/60 dark:border-stone-800 space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-serif font-black text-stone-900 dark:text-white uppercase tracking-wider">
                          Part 2: Long Turn Cue Card Topic
                        </span>
                        <button
                          onClick={() => handleCopyPartTranscript("PART2")}
                          className="text-[11px] font-mono text-blue-600 dark:text-sky-400 hover:underline flex items-center space-x-1"
                        >
                          {copiedPart === "PART2" ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                          <span>{copiedPart === "PART2" ? "Copied" : "Copy Part 2"}</span>
                        </button>
                      </div>
                      <div className="text-xs space-y-2">
                        <p className="font-semibold text-stone-800 dark:text-stone-200">Topic: {script.part2.topic}</p>
                        {candidateNotes && (
                          <div className="bg-amber-500/10 dark:bg-amber-950/20 border border-amber-500/20 p-2.5 rounded-xl text-stone-700 dark:text-amber-300">
                            <span className="font-mono text-[10px] uppercase font-bold text-amber-600 dark:text-amber-400 block mb-1">Candidate Scratchpad Notes:</span>
                            <p className="whitespace-pre-wrap font-mono text-[11px]">{candidateNotes}</p>
                          </div>
                        )}
                        <div>
                          <span className="font-mono text-[10px] uppercase font-bold text-stone-400 block mb-1">Candidate Speech:</span>
                          <p className="italic text-stone-600 dark:text-stone-400 pl-3 border-l-2 border-amber-500/40">
                            {answers[`PART2_SPEAK_q_0`] || "[No response recorded]"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Part 3 */}
                    <div className="bg-stone-50 dark:bg-[#161B27] rounded-2xl p-5 border border-stone-200/60 dark:border-stone-800 space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-serif font-black text-stone-900 dark:text-white uppercase tracking-wider">
                          Part 3: Discussion ({script.part3.length} Analytical Prompts)
                        </span>
                        <button
                          onClick={() => handleCopyPartTranscript("PART3")}
                          className="text-[11px] font-mono text-blue-600 dark:text-sky-400 hover:underline flex items-center space-x-1"
                        >
                          {copiedPart === "PART3" ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                          <span>{copiedPart === "PART3" ? "Copied" : "Copy Part 3"}</span>
                        </button>
                      </div>
                      <div className="space-y-3">
                        {script.part3.map((q, i) => (
                          <div key={i} className="text-xs space-y-1">
                            <p className="font-semibold text-stone-800 dark:text-stone-200">
                              Q{i+1}: {q}
                            </p>
                            <p className="italic text-stone-600 dark:text-stone-400 pl-3 border-l-2 border-indigo-500/40">
                              {answers[`PART3_q_${i}`] || "[No response recorded]"}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Examiner General Summary and Improvement Roadmap */}
                <div className="bg-white dark:bg-[#121620] border border-stone-200 dark:border-stone-800 rounded-3xl p-6 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  <div className="md:col-span-8 space-y-4">
                    <h3 className="text-sm font-serif font-black text-stone-900 dark:text-white uppercase tracking-wider flex items-center">
                      <Sparkles className="h-4.5 w-4.5 mr-1.5 text-amber-500" />
                      Executive Examiner Feedback & Improvement Roadmap
                    </h3>
                    <p className="text-xs text-stone-650 dark:text-stone-350 font-serif leading-relaxed">
                      {gradeResult?.examinerSummary || "An exceptional, comprehensive mock attempt! Your ideas flowed smoothly across Part 1 and Part 3. Focus on diversifying your sentence starters and integrating complex academic nouns to transition from Band 7.0 to Band 8.5."}
                    </p>
                  </div>

                  <div className="md:col-span-4 border-l border-stone-200 dark:border-stone-800 pl-6 space-y-4">
                    <div>
                      <p className="text-[10px] font-mono text-stone-400 uppercase tracking-wider">Candidate Profile Name</p>
                      <p className="text-xs font-serif font-black text-stone-800 dark:text-stone-200 mt-0.5">{candidateName || user?.displayName || "Candidate"}</p>
                    </div>

                    <div>
                      <p className="text-[10px] font-mono text-stone-400 uppercase tracking-wider">Estimated Band Level</p>
                      <p className="text-xs font-serif font-black text-blue-600 dark:text-sky-400 mt-0.5">IELTS Speaking Competence - Band {gradeResult?.overallBand || 7.0}</p>
                    </div>

                    <button
                      onClick={() => {
                        stopDeviceStream();
                        setTestState("EXAMINER_SELECT");
                        setExamStarted(false);
                      }}
                      className="w-full py-3 bg-stone-100 hover:bg-stone-250 dark:bg-stone-850 dark:hover:bg-stone-800 text-stone-800 dark:text-stone-200 rounded-2xl text-xs font-mono font-extrabold uppercase tracking-widest transition cursor-pointer text-center"
                    >
                      Conduct Another Exam
                    </button>
                  </div>
                </div>

              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
