import React, { useState, useRef, useEffect } from "react";
import { 
  Play, 
  Clock, 
  HelpCircle, 
  ChevronRight, 
  Flame, 
  Compass, 
  Sparkles, 
  CheckCircle2, 
  BookOpen, 
  Volume2, 
  PenTool, 
  Mic, 
  GraduationCap, 
  FileText,
  Folder,
  FolderOpen,
  ArrowLeft,
  Search,
  Check,
  RotateCcw,
  VolumeX,
  Volume1,
  Sparkle,
  Trash2,
  StopCircle,
  Award,
  Circle,
  Lock,
  Video,
  Youtube,
  Filter,
  ExternalLink,
  Share2,
  Bookmark,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { practiceDrills, PracticeItem } from "../data/dashboardData";
import { tongueTwisterData, TongueTwister, TongueTwisterCategory } from "../data/tongueTwisters";
import { videoPodcasts, VideoPodcast } from "../data/listeningPodcastsData";
import { 
  readingEbooks, 
  readingNewspapers, 
  readingArticles, 
  ReadingEbook, 
  ReadingNewspaper, 
  ReadingArticle 
} from "../data/readingAssetsData";
import WritingSampleAnswersBank from "./WritingSampleAnswersBank";

interface PracticeStationProps {
  activeNav: string; // e.g. "practice_listening", "practice_vocab"
  isPremium?: boolean;
  onUpgradeClick?: () => void;
}

export default function PracticeStation({ activeNav, isPremium, onUpgradeClick }: PracticeStationProps) {
  if (!isPremium) {
    return (
      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-8 md:p-12 text-center max-w-3xl mx-auto my-8 shadow-sm space-y-6">
        <div className="h-16 w-16 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-2xl flex items-center justify-center mx-auto border border-amber-500/20">
          <Lock className="h-8 w-8" />
        </div>
        <div className="space-y-2">
          <span className="text-xs font-mono font-extrabold uppercase tracking-widest text-amber-600 dark:text-amber-400 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
            PREMIUM FEATURE LOCKED
          </span>
          <h3 className="font-serif text-2xl font-black text-stone-900 dark:text-stone-100">
            Practice Station Assets Locked
          </h3>
          <p className="text-sm text-stone-600 dark:text-stone-400 font-serif leading-relaxed max-w-lg mx-auto">
            Practice Drills and Skill Assets are locked for Free members. Upgrade to Premium Pass to unlock all listening audio drills, reading speed trainers, essay vocabulary banks, and speaking tongue-twister audio modules!
          </p>
        </div>
        <button
          onClick={onUpgradeClick}
          className="px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer inline-flex items-center gap-2"
        >
          <Sparkles className="h-4 w-4" />
          <span>Upgrade to Unlock Practice Assets</span>
        </button>
      </div>
    );
  }
  // Extract category key from nav ID (e.g. "practice_listening" -> "listening")
  const categoryKey = activeNav.replace("practice_", "");
  const drills = practiceDrills[categoryKey] || [];

  // Local state to simulate running a drill (for listening, reading, writing, etc.)
  const [activeDrill, setActiveDrill] = useState<PracticeItem | null>(null);
  const [drillProgress, setDrillProgress] = useState(0);
  const [drillCompleted, setDrillCompleted] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [timeRemaining, setTimeRemaining] = useState(600); // 10 minutes default

  // ================= TONGUE TWISTERS STATES (SPEAKING) =================
  const [insideTongueTwisters, setInsideTongueTwisters] = useState(false);
  const [activeCategoryIdx, setActiveCategoryIdx] = useState(0);
  const [expandedTwisterId, setExpandedTwisterId] = useState<number | null>(null);
  const [completedTwisters, setCompletedTwisters] = useState<Record<string, boolean>>(() => {
    try {
      const stored = localStorage.getItem("ptc_completed_twisters");
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });

  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [ttsSpeed, setTtsSpeed] = useState(1.0);
  const [isSpeakingTts, setIsSpeakingTts] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<any>(null);

  // Stopwatch for reading speed evaluation
  const [stopwatchTime, setStopwatchTime] = useState<number | null>(null);
  const [isStopwatchRunning, setIsStopwatchRunning] = useState(false);
  const stopwatchIntervalRef = useRef<any>(null);

  // ================= LISTENING PODCASTS STATES =================
  const [listeningSubTab, setListeningSubTab] = useState<"podcasts" | "drills">("podcasts");
  const [podcastFilterCategory, setPodcastFilterCategory] = useState<string>("All");
  const [podcastSearchQuery, setPodcastSearchQuery] = useState<string>("");
  const [selectedPodcastModal, setSelectedPodcastModal] = useState<VideoPodcast | null>(null);
  const [podcastModalTab, setPodcastModalTab] = useState<"questions" | "transcript" | "vocab" | "takeaways">("vocab");
  const [podcastUserAnswers, setPodcastUserAnswers] = useState<Record<string, number>>({});
  const [podcastSubmittedQuestions, setPodcastSubmittedQuestions] = useState<Record<string, boolean>>({});
  const [useFallbackPlayer, setUseFallbackPlayer] = useState<boolean>(false);
  const [vocabNotes, setVocabNotes] = useState<Record<string, string>>({});
  const [videoGeneralNotes, setVideoGeneralNotes] = useState<Record<string, string>>({});
  const [speakingWord, setSpeakingWord] = useState<string | null>(null);

  // ================= WRITING PRACTICE ASSETS STATES =================
  const [writingSubTab, setWritingSubTab] = useState<"sample_answers" | "drills">("sample_answers");

  // ================= READING PRACTICE ASSETS STATES =================
  const [readingSubTab, setReadingSubTab] = useState<"ebooks" | "newspapers" | "articles" | "drills">("ebooks");
  
  // Ebooks states
  const [ebookFilterCat, setEbookFilterCat] = useState<string>("All");
  const [ebookSearchQuery, setEbookSearchQuery] = useState<string>("");
  const [selectedEbookModal, setSelectedEbookModal] = useState<ReadingEbook | null>(null);
  const [ebookModalTab, setEbookModalTab] = useState<"text" | "overview" | "vocab">("text");
  const [ebookNotes, setEbookNotes] = useState<Record<string, string>>(() => {
    try {
      const stored = localStorage.getItem("ptc_ebook_notes");
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });

  // Newspapers states
  const [newspaperFilterSource, setNewspaperFilterSource] = useState<string>("All");
  const [newspaperFilterCat, setNewspaperFilterCat] = useState<string>("All");
  const [newspaperSearchQuery, setNewspaperSearchQuery] = useState<string>("");
  const [selectedNewspaperModal, setSelectedNewspaperModal] = useState<ReadingNewspaper | null>(null);
  const [newspaperModalTab, setNewspaperModalTab] = useState<"content" | "vocab" | "takeaways">("content");
  const [newspaperNotes, setNewspaperNotes] = useState<Record<string, string>>(() => {
    try {
      const stored = localStorage.getItem("ptc_newspaper_notes");
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });

  // Articles states
  const [articleFilterSubject, setArticleFilterSubject] = useState<string>("All");
  const [articleFilterBand, setArticleFilterBand] = useState<string>("All");
  const [articleSearchQuery, setArticleSearchQuery] = useState<string>("");
  const [selectedArticleModal, setSelectedArticleModal] = useState<ReadingArticle | null>(null);
  const [articleModalTab, setArticleModalTab] = useState<"passage" | "vocab" | "questions">("passage");
  const [articleUserAnswers, setArticleUserAnswers] = useState<Record<string, number>>({});
  const [articleSubmittedQuestions, setArticleSubmittedQuestions] = useState<Record<string, boolean>>({});
  const [articleNotes, setArticleNotes] = useState<Record<string, string>>(() => {
    try {
      const stored = localStorage.getItem("ptc_article_notes");
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });

  const handleAnswerArticleQuestion = (qId: string, optionIdx: number) => {
    setArticleUserAnswers(prev => ({ ...prev, [qId]: optionIdx }));
  };

  const handleSubmitArticleQuestion = (qId: string) => {
    setArticleSubmittedQuestions(prev => ({ ...prev, [qId]: true }));
  };

  const handleSpeakWord = (word: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setSpeakingWord(word);
      const utterance = new SpeechSynthesisUtterance(word);
      utterance.lang = 'en-GB';
      utterance.rate = 0.85;
      utterance.onend = () => setSpeakingWord(null);
      utterance.onerror = () => setSpeakingWord(null);
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleAnswerPodcastQuestion = (qId: string, optIdx: number) => {
    setPodcastUserAnswers(prev => ({ ...prev, [qId]: optIdx }));
  };

  const handleSubmitPodcastQuestion = (qId: string) => {
    setPodcastSubmittedQuestions(prev => ({ ...prev, [qId]: true }));
  };

  // Clean up on unmount or navigation
  useEffect(() => {
    return () => {
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
      if (stopwatchIntervalRef.current) clearInterval(stopwatchIntervalRef.current);
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, [activeNav]);

  const handleStartDrill = (drill: PracticeItem) => {
    setActiveDrill(drill);
    setDrillProgress(0);
    setDrillCompleted(false);
    setSelectedAnswers({});
    const limit = parseInt(drill.timeLimit) || 10;
    setTimeRemaining(limit * 60);
  };

  const handleSelectAnswer = (qIdx: number, val: string) => {
    setSelectedAnswers(prev => ({ ...prev, [qIdx]: val }));
    const currentCount = Object.keys({ ...selectedAnswers, [qIdx]: val }).length;
    const questionsCount = activeDrill?.questions || 10;
    setDrillProgress(Math.min(100, Math.round((currentCount / questionsCount) * 100)));
  };

  const handleSubmitDrill = () => {
    setDrillCompleted(true);
  };

  const getHeaderIcon = () => {
    switch (categoryKey) {
      case "listening": return Volume2;
      case "reading": return BookOpen;
      case "writing": return PenTool;
      case "speaking": return Mic;
      case "vocab": return GraduationCap;
      case "grammar": return FileText;
      default: return Compass;
    }
  };

  const HeaderIcon = getHeaderIcon();

  // ================= TONGUE TWISTERS HANDLERS =================
  const getUniqueTwisterKey = (catIdx: number, twisterId: number) => {
    return `cat_${catIdx}_tw_${twisterId}`;
  };

  const toggleCompleted = (twisterUniqueId: string) => {
    setCompletedTwisters(prev => {
      const updated = { ...prev, [twisterUniqueId]: !prev[twisterUniqueId] };
      localStorage.setItem("ptc_completed_twisters", JSON.stringify(updated));
      return updated;
    });
  };

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = ttsSpeed;
      utterance.onstart = () => setIsSpeakingTts(true);
      utterance.onend = () => setIsSpeakingTts(false);
      utterance.onerror = () => setIsSpeakingTts(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  const stopSpeakingText = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeakingTts(false);
    }
  };

  const startRecording = async () => {
    try {
      setRecordedAudioUrl(null);
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        } 
      });

      let mimeType = 'audio/webm';
      if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
        mimeType = 'audio/webm;codecs=opus';
      } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
        mimeType = 'audio/mp4';
      } else if (MediaRecorder.isTypeSupported('audio/ogg')) {
        mimeType = 'audio/ogg';
      }

      const mediaRecorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType || 'audio/webm' });
        const audioUrl = URL.createObjectURL(audioBlob);
        setRecordedAudioUrl(audioUrl);
        stream.getTracks().forEach(track => track.stop());
      };

      setIsRecording(true);
      setRecordingDuration(0);
      mediaRecorder.start(250);

      recordingTimerRef.current = setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);
    } catch (err) {
      console.error("Mic access error:", err);
      alert("Unable to access microphone. Please check your system permissions.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
    }
  };

  const startStopwatch = () => {
    setStopwatchTime(0);
    setIsStopwatchRunning(true);
    stopwatchIntervalRef.current = setInterval(() => {
      setStopwatchTime(prev => (prev !== null ? parseFloat((prev + 0.1).toFixed(1)) : 0.1));
    }, 100);
  };

  const stopStopwatch = () => {
    setIsStopwatchRunning(false);
    if (stopwatchIntervalRef.current) {
      clearInterval(stopwatchIntervalRef.current);
    }
  };

  const resetStopwatch = () => {
    setIsStopwatchRunning(false);
    if (stopwatchIntervalRef.current) {
      clearInterval(stopwatchIntervalRef.current);
    }
    setStopwatchTime(null);
  };

  const getStopwatchBand = (time: number | null) => {
    if (time === null) return null;
    if (time < 3.2) return { band: "Band 9.0", label: "Fluent Articulatory Master", color: "text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/50 dark:border-emerald-900/30" };
    if (time < 4.8) return { band: "Band 8.0", label: "High Native Fluency", color: "text-sky-700 bg-sky-50 dark:bg-sky-950/40 border border-sky-200/50 dark:border-sky-900/30" };
    if (time < 7.5) return { band: "Band 7.0", label: "Clear Professional Flow", color: "text-amber-700 bg-amber-50 dark:bg-amber-950/40 border border-amber-200/50 dark:border-amber-900/30" };
    return { band: "Band 6.0", label: "Sustained Practice Speed", color: "text-stone-600 bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800" };
  };

  const totalCompletedCount = Object.values(completedTwisters).filter(Boolean).length;

  const getCategoryTip = (index: number) => {
    const tips = [
      "Helps master the alveolar fricative /s/, preventing lateral lisping and establishing sharp consonant releases.",
      "Strengthens the postalveolar fricative /ʃ/. Crucial for clear word distinctions in everyday academic descriptions.",
      "Refines the crisp alveolar plosive /t/ release, essential for precise, rapid speech segments.",
      "Polishes the bilabial plosive /p/ to ensure clean breath control and punchy word starts.",
      "Practices the voiced bilabial plosive /b/, ensuring full resonance and accurate sound voicing.",
      "The classic liquid consonant hurdle. Mastering this contrast is highly valued for clear accent delivery.",
      "Targets the dental fricative /θ/ (unvoiced) and /ð/ (voiced) - standard pitfalls for non-native speakers.",
      "Exercises labiodental /v/ and bilabial /w/ distinction, crucial for advanced comprehensibility ratings.",
      "Perfects postalveolar affricates /tʃ/ and /dʒ/ to convey clean articulation in dialogue.",
      "The ultimate test of oral flexibility. Melds rapid sound shifts for supreme academic confidence."
    ];
    return tips[index] || "Focus on deep breath support and distinct consonant isolation.";
  };

  // ================= SPEAKING MODULE CUSTOM RENDERING =================
  if (categoryKey === "speaking") {
    // 1. OUTER VIEW: Single Tongue Twisters Folder Only
    if (!insideTongueTwisters) {
      return (
        <div className="space-y-6 text-left animate-fade-in max-w-5xl mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-stone-200/50 dark:border-stone-850">
            <div className="space-y-1.5">
              <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold tracking-widest bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-sky-400 uppercase leading-none">
                IELTS SKILLS DRILLS
              </span>
              <h2 className="font-serif text-2xl font-black text-stone-900 dark:text-stone-50 flex items-center gap-2">
                <HeaderIcon className="h-6 w-6 text-blue-600 dark:text-sky-400 shrink-0" />
                <span>SPEAKING PRACTICE ASSETS</span>
              </h2>
            </div>
            <div className="flex items-center space-x-2 text-stone-400 text-xs">
              <Flame className="h-4 w-4 text-orange-500 shrink-0" />
              <span className="font-mono font-bold text-stone-600 dark:text-stone-400">Speech Streak: Active</span>
            </div>
          </div>

          {/* Folder Card */}
          <div className="pt-4 max-w-xl">
            <motion.div
              whileHover={{ y: -6, scale: 1.01 }}
              onClick={() => setInsideTongueTwisters(true)}
              className="relative group cursor-pointer w-full text-left"
            >
              {/* Folder Tab decoration */}
              <div className="absolute -top-3.5 left-6 h-4 w-36 bg-white dark:bg-stone-900 border-t border-l border-r border-stone-200 dark:border-stone-800 rounded-t-lg z-10 flex items-center px-3 shadow-3xs transition-colors duration-300 group-hover:bg-blue-50/50 dark:group-hover:bg-stone-850">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-sky-400 mr-2 animate-pulse"></span>
                <span className="text-[8px] font-mono font-black uppercase tracking-wider text-blue-600 dark:text-sky-300">
                  SYSTEMATIC ASSET
                </span>
              </div>

              {/* Folder Main Body */}
              <div className="bg-white dark:bg-stone-900 border border-stone-200/60 dark:border-stone-800/80 rounded-2xl rounded-tl-none p-6 pt-8 shadow-3xs hover:shadow-md hover:border-blue-400 dark:hover:border-stone-700 transition-all duration-300 relative overflow-hidden flex flex-col justify-between h-64">
                <div className="absolute -bottom-10 -right-10 h-28 w-28 bg-blue-500/5 rounded-full blur-2xl group-hover:bg-blue-500/10 transition-colors duration-300"></div>

                <div className="relative z-10 flex justify-between items-start">
                  <div className="h-14 w-14 rounded-xl bg-blue-50 dark:bg-stone-850/60 text-blue-600 dark:text-sky-400 flex items-center justify-center border border-blue-100/50 dark:border-stone-850 transition-transform duration-300 group-hover:scale-105">
                    <FolderOpen className="h-7 w-7" />
                  </div>
                  <div className="bg-stone-100 dark:bg-stone-800 px-3 py-1 rounded-full text-[9px] font-mono font-bold text-stone-500 dark:text-stone-300 uppercase">
                    100 Master Drills
                  </div>
                </div>

                <div className="space-y-1.5 py-4 relative z-10">
                  <h3 className="font-serif text-lg font-black text-stone-900 dark:text-stone-50 flex items-center gap-1.5 group-hover:text-blue-500 transition-colors">
                    <span>Tongue Twisters</span>
                  </h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400 font-serif leading-relaxed line-clamp-3">
                    Develop flawless oral articulation, accent precision, and speech muscles using 100 systematic English tongue twisters. Includes native Text-to-Speech helpers, microphone self-recorders, and gamified IELTS speed rating stopwatch.
                  </p>
                </div>

                <div className="border-t border-stone-100 dark:border-stone-850 pt-3 flex justify-between items-center relative z-10">
                  <div className="w-2/3 pr-4">
                    <div className="flex justify-between text-[9px] font-mono font-bold text-stone-400 uppercase mb-1">
                      <span>Practice Completion</span>
                      <span>{totalCompletedCount}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-stone-100 dark:bg-stone-950 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500 rounded-full transition-all duration-300" style={{ width: `${totalCompletedCount}%` }} />
                    </div>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-blue-600 dark:text-sky-400 group-hover:translate-x-1 transition-transform flex items-center gap-0.5">
                    <span>Open Folder</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      );
    }

    // 2. INNER WORKSPACE: Category Split Pane with 100 Twisters
    const currentCategory = tongueTwisterData[activeCategoryIdx];
    const filteredTwisters = currentCategory?.twisters.filter(t => 
      t.text.toLowerCase().includes(searchQuery.toLowerCase()) || 
      t.title.toLowerCase().includes(searchQuery.toLowerCase())
    ) || [];

    return (
      <div className="space-y-6 text-left animate-fade-in">
        {/* Navigation Breadcrumb */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-stone-200/50 dark:border-stone-850">
          <div className="space-y-1">
            <button
              onClick={() => {
                setInsideTongueTwisters(false);
                stopSpeakingText();
              }}
              className="px-3 py-1.5 rounded-lg border border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-300 bg-white dark:bg-stone-900 hover:bg-stone-50 dark:hover:bg-stone-850 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer shadow-3xs"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Folder View</span>
            </button>
            <div className="flex items-center space-x-1.5 pt-2 text-[10px] font-mono font-bold text-stone-400 uppercase">
              <span>Speaking Assets</span>
              <ChevronRight className="h-3 w-3" />
              <span className="text-blue-500">Tongue Twisters Workspace</span>
            </div>
          </div>

          <div className="flex items-center space-x-4 bg-stone-50 dark:bg-stone-950/60 p-3 rounded-2xl border border-stone-100 dark:border-stone-850">
            <div className="text-right">
              <span className="text-[9px] font-mono text-stone-400 block uppercase font-bold">Workspace Mastered</span>
              <span className="text-xs font-bold font-sans text-stone-900 dark:text-stone-100">{totalCompletedCount} of 100 Mastered</span>
            </div>
            <div className="h-10 w-10 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-center text-emerald-500">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Primary Workspace Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: Categories Menu (10 list items) */}
          <div className="lg:col-span-4 space-y-2.5">
            <div className="border-b border-stone-100 dark:border-stone-850 pb-2">
              <span className="text-[10px] font-mono font-bold text-stone-400 uppercase tracking-wider block">
                Phonetic Category Select
              </span>
            </div>
            
            <div className="space-y-1.5 max-h-[62vh] overflow-y-auto pr-1">
              {tongueTwisterData.map((cat, idx) => {
                const isActive = idx === activeCategoryIdx;
                // Calculate completion inside this category
                const catCompletedCount = cat.twisters.reduce((acc, t) => 
                  acc + (completedTwisters[getUniqueTwisterKey(idx, t.id)] ? 1 : 0), 0
                );

                return (
                  <button
                    key={idx}
                    onClick={() => {
                      setActiveCategoryIdx(idx);
                      setExpandedTwisterId(null);
                      stopSpeakingText();
                      setRecordedAudioUrl(null);
                      resetStopwatch();
                    }}
                    className={`w-full p-3.5 rounded-xl border text-left transition relative flex justify-between items-center cursor-pointer ${
                      isActive 
                        ? "bg-stone-900 border-stone-900 text-white dark:bg-stone-800 dark:border-stone-750" 
                        : "bg-white dark:bg-stone-900 border-stone-200/50 dark:border-stone-850/80 text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-850"
                    }`}
                  >
                    <div className="space-y-0.5 max-w-[80%]">
                      <span className={`text-[8px] font-mono uppercase tracking-widest font-bold block ${isActive ? "text-sky-300" : "text-stone-400"}`}>
                        Category {idx + 1}
                      </span>
                      <span className="font-serif text-xs font-black block truncate">
                        {cat.category.split(": ")[1] || cat.category}
                      </span>
                    </div>

                    <div className="flex items-center space-x-1.5 font-mono text-[9px] font-extrabold shrink-0">
                      <span className={isActive ? "text-white" : "text-stone-500"}>
                        {catCompletedCount}/10
                      </span>
                      {catCompletedCount === 10 && (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* RIGHT COLUMN: Active Category Content Area */}
          <div className="lg:col-span-8 space-y-5">
            {/* SEARCH & FILTER BAR */}
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
              <input
                type="text"
                placeholder={`Search through ${currentCategory?.category}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-xs font-sans text-stone-800 dark:text-stone-100 placeholder-stone-400 dark:placeholder-stone-500 focus:outline-hidden focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* CATEGORY METADATA TIP BANNER */}
            <div className="bg-stone-50 dark:bg-stone-950/40 p-4 rounded-2xl border border-stone-150 dark:border-stone-850/80 text-left space-y-1.5">
              <div className="flex items-center space-x-1.5 text-blue-600 dark:text-sky-400">
                <Sparkles className="h-4.5 w-4.5 shrink-0" />
                <span className="text-[10px] font-mono font-black uppercase tracking-wider">Pronunciation Guide</span>
              </div>
              <h4 className="font-serif text-xs font-black text-stone-800 dark:text-stone-200">
                {currentCategory?.category} Training Target
              </h4>
              <p className="text-[11px] text-stone-500 dark:text-stone-400 font-serif leading-relaxed">
                {getCategoryTip(activeCategoryIdx)} Focus on pristine articulative clarity rather than extreme speed during initial repetitions.
              </p>
            </div>

            {/* LIST OF TWISTERS */}
            <div className="space-y-4">
              {filteredTwisters.length > 0 ? (
                filteredTwisters.map((twister) => {
                  const uniqueKey = getUniqueTwisterKey(activeCategoryIdx, twister.id);
                  const isCompleted = completedTwisters[uniqueKey] || false;
                  const isExpanded = expandedTwisterId === twister.id;

                  return (
                    <div 
                      key={twister.id}
                      className={`bg-white dark:bg-stone-900 border rounded-2xl p-4 transition-all duration-300 ${
                        isExpanded 
                          ? "border-blue-500/60 shadow-xs ring-1 ring-blue-500/10" 
                          : "border-stone-200/50 dark:border-stone-850 hover:border-stone-300 dark:hover:border-stone-800"
                      }`}
                    >
                      {/* Collapsed Top Bar click container */}
                      <div className="flex justify-between items-start gap-4">
                        <div 
                          onClick={() => {
                            setExpandedTwisterId(isExpanded ? null : twister.id);
                            stopSpeakingText();
                            setRecordedAudioUrl(null);
                            resetStopwatch();
                          }}
                          className="flex-1 cursor-pointer text-left"
                        >
                          <div className="flex items-center space-x-2">
                            <span className="px-2 py-0.5 rounded font-mono text-[8px] font-bold bg-stone-100 dark:bg-stone-800 text-stone-500 dark:text-stone-300 uppercase">
                              ID: #{twister.id}
                            </span>
                            <span className="text-[11px] font-mono font-black text-stone-400">
                              {twister.title}
                            </span>
                          </div>
                          
                          {/* Main Text Presentation */}
                          <p className={`font-serif leading-relaxed mt-2 text-stone-900 dark:text-stone-100 ${
                            isExpanded 
                              ? "text-base sm:text-lg font-black bg-stone-50/50 dark:bg-stone-950/30 p-4.5 rounded-xl border border-stone-100 dark:border-stone-850 select-text" 
                              : "text-xs font-bold line-clamp-1 text-stone-700 dark:text-stone-300"
                          }`}>
                            {twister.text}
                          </p>
                        </div>

                        {/* Complete Checkbox */}
                        <button
                          onClick={() => toggleCompleted(uniqueKey)}
                          className={`p-1 rounded-full border transition shrink-0 cursor-pointer ${
                            isCompleted 
                              ? "bg-emerald-500 border-emerald-500 text-white" 
                              : "border-stone-200 dark:border-stone-800 text-stone-300 dark:text-stone-700 hover:border-stone-400"
                          }`}
                        >
                          <Check className="h-4 w-4 stroke-[3]" />
                        </button>
                      </div>

                      {/* Expanded Workpanel Controls */}
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.25 }}
                            className="mt-4 pt-4 border-t border-stone-100 dark:border-stone-850 space-y-4"
                          >
                            {/* Controller Row */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {/* 1. TEXT TO SPEECH TUTOR PANEL */}
                              <div className="bg-stone-50 dark:bg-stone-950 p-4 rounded-xl border border-stone-150 dark:border-stone-850 text-left space-y-3">
                                <span className="text-[9px] font-mono font-bold text-stone-400 uppercase tracking-wider block">
                                  Text-to-Speech Pronunciation Tutor
                                </span>
                                
                                <div className="flex items-center space-x-4">
                                  {isSpeakingTts ? (
                                    <button
                                      onClick={stopSpeakingText}
                                      className="px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition shadow-3xs"
                                    >
                                      <VolumeX className="h-4 w-4" />
                                      <span>Stop Tutor</span>
                                    </button>
                                  ) : (
                                    <button
                                      onClick={() => speakText(twister.text)}
                                      className="px-4 py-2 bg-stone-900 hover:bg-stone-800 dark:bg-stone-800 dark:hover:bg-stone-750 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition shadow-3xs"
                                    >
                                      <Volume2 className="h-4 w-4" />
                                      <span>Listen to Tutor</span>
                                    </button>
                                  )}

                                  {/* Speed Controller */}
                                  <div className="flex-1 space-y-1">
                                    <div className="flex justify-between items-baseline text-[10px] font-mono text-stone-500 font-bold">
                                      <span>Tutor Speed</span>
                                      <span>{ttsSpeed.toFixed(1)}x</span>
                                    </div>
                                    <input
                                      type="range"
                                      min="0.6"
                                      max="1.4"
                                      step="0.2"
                                      value={ttsSpeed}
                                      onChange={(e) => setTtsSpeed(parseFloat(e.target.value))}
                                      className="w-full accent-blue-500 cursor-pointer"
                                    />
                                  </div>
                                </div>
                                <p className="text-[10px] text-stone-400 font-serif leading-normal italic">
                                  Tip: Listen at 0.8x speed to analyze slow consonant-cluster positioning, then 1.2x to challenge articulation response.
                                </p>
                              </div>

                              {/* 2. AUDIO RECORD SELF-EVALUATOR PANEL */}
                              <div className="bg-stone-50 dark:bg-stone-950 p-4 rounded-xl border border-stone-150 dark:border-stone-850 text-left space-y-3">
                                <span className="text-[9px] font-mono font-bold text-stone-400 uppercase tracking-wider block">
                                  Self-Recording Evaluation Lab
                                </span>

                                <div className="flex items-center space-x-3">
                                  {isRecording ? (
                                    <button
                                      onClick={stopRecording}
                                      className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition animate-pulse shadow-3xs"
                                    >
                                      <StopCircle className="h-4 w-4" />
                                      <span>Stop Recording ({recordingDuration}s)</span>
                                    </button>
                                  ) : (
                                    <button
                                      onClick={startRecording}
                                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition shadow-3xs"
                                    >
                                      <Mic className="h-4 w-4" />
                                      <span>Record Voice</span>
                                    </button>
                                  )}

                                  {/* Simulated Visual wave bars during recording */}
                                  {isRecording && (
                                    <div className="flex items-center space-x-1 pr-2">
                                      <div className="w-1 h-4 bg-rose-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                                      <div className="w-1 h-6 bg-rose-500 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
                                      <div className="w-1 h-5 bg-rose-500 rounded-full animate-bounce" style={{ animationDelay: '0.5s' }} />
                                      <div className="w-1 h-3 bg-rose-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                                    </div>
                                  )}
                                </div>

                                {recordedAudioUrl && (
                                  <div className="pt-2 border-t border-stone-200/50 dark:border-stone-850 flex items-center justify-between">
                                    <span className="text-[9px] font-mono font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                      <Check className="h-3.5 w-3.5" />
                                      <span>Recording Captured!</span>
                                    </span>
                                    <audio src={recordedAudioUrl} controls className="h-7 w-44 scale-95 origin-right" />
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* 3. GAMIFIED SPEED STOPWATCH */}
                            <div className="bg-stone-50 dark:bg-stone-950 p-4 rounded-xl border border-stone-150 dark:border-stone-850 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                              <div className="space-y-1 max-w-sm">
                                <div className="flex items-center space-x-1 text-stone-500 dark:text-stone-400">
                                  <Award className="h-4 w-4 text-amber-500" />
                                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider">Speed Articulation Trial</span>
                                </div>
                                <p className="text-[11px] text-stone-500 dark:text-stone-400 font-serif leading-relaxed">
                                  Click start, read the tongue twister as fast as possible without error, and click stop to measure your Articulatory Fluency rating.
                                </p>
                              </div>

                              <div className="flex items-center space-x-4 shrink-0 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 border-stone-200/60 dark:border-stone-850 pt-3 md:pt-0">
                                {/* Stopwatch Timer */}
                                <div className="text-left md:text-right">
                                  <span className="text-[8px] font-mono text-stone-400 uppercase block font-bold">Stopwatch time</span>
                                  <span className="text-xl font-mono font-bold text-stone-800 dark:text-stone-200">
                                    {stopwatchTime !== null ? `${stopwatchTime.toFixed(1)}s` : "--.-s"}
                                  </span>
                                </div>

                                {/* Stopwatch Controls */}
                                <div className="flex items-center space-x-2">
                                  {isStopwatchRunning ? (
                                    <button
                                      onClick={stopStopwatch}
                                      className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition cursor-pointer"
                                    >
                                      Stop
                                    </button>
                                  ) : (
                                    <button
                                      onClick={startStopwatch}
                                      className="px-3.5 py-1.5 bg-stone-900 hover:bg-stone-800 dark:bg-stone-850 dark:hover:bg-stone-800 text-white rounded-lg text-xs font-bold transition cursor-pointer"
                                    >
                                      {stopwatchTime !== null ? "Re-start" : "Start"}
                                    </button>
                                  )}

                                  {stopwatchTime !== null && (
                                    <button
                                      onClick={resetStopwatch}
                                      className="p-1.5 bg-stone-200 dark:bg-stone-800 text-stone-600 dark:text-stone-300 rounded-lg hover:bg-stone-300 transition cursor-pointer"
                                      title="Reset timer"
                                    >
                                      <RotateCcw className="h-4 w-4" />
                                    </button>
                                  )}
                                </div>

                                {/* Band calculation */}
                                {stopwatchTime !== null && !isStopwatchRunning && (
                                  <div className={`px-3 py-1.5 rounded-lg text-left ${getStopwatchBand(stopwatchTime)?.color}`}>
                                    <span className="text-xs font-bold font-mono block leading-none">
                                      {getStopwatchBand(stopwatchTime)?.band}
                                    </span>
                                    <span className="text-[8px] font-mono uppercase tracking-wider">
                                      {getStopwatchBand(stopwatchTime)?.label}
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })
              ) : (
                <div className="py-12 bg-white dark:bg-stone-900 rounded-2xl border border-stone-200/50 dark:border-stone-850 text-center space-y-2">
                  <span className="text-xs text-stone-400 font-mono">No matching tongue twisters found for current search queries.</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ================= LISTENING MODULE CUSTOM RENDERING (20 VIDEO PODCASTS + SKILL DRILLS) =================
  if (categoryKey === "listening") {
    const categoriesList = ["All", "Celebrity Interview", "Science & Tech", "Culture & Society", "Business & Leadership", "IELTS Academic"];
    
    const filteredPodcasts = videoPodcasts.filter(pod => {
      const matchesCat = podcastFilterCategory === "All" || pod.category === podcastFilterCategory;
      const matchesSearch = pod.title.toLowerCase().includes(podcastSearchQuery.toLowerCase()) ||
        pod.channel.toLowerCase().includes(podcastSearchQuery.toLowerCase()) ||
        pod.description.toLowerCase().includes(podcastSearchQuery.toLowerCase());
      return matchesCat && matchesSearch;
    });

    return (
      <div className="space-y-6 text-left animate-fade-in max-w-6xl mx-auto">
        {/* ================= HEADER SECTION ================= */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-stone-200/50 dark:border-stone-850">
          <div className="space-y-1">
            <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold tracking-widest bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-sky-400 uppercase leading-none">
              IELTS LISTENING PRACTICE ASSETS
            </span>
            <h2 className="font-serif text-2xl font-black text-stone-900 dark:text-stone-50 flex items-center gap-2">
              <Volume2 className="h-6 w-6 text-blue-600 dark:text-sky-400 shrink-0" />
              <span>ENGLISH PODCASTS &amp; VIDEO LISTENING LAB</span>
            </h2>
          </div>
          <div className="flex items-center space-x-2 text-stone-400 text-xs">
            <Flame className="h-4 w-4 text-orange-500 shrink-0" />
            <span className="font-mono font-bold text-stone-600 dark:text-stone-400">50 Curated Video Podcasts</span>
          </div>
        </div>

        {/* ================= SUB-NAVIGATION TABS ================= */}
        <div className="flex items-center justify-between border-b border-stone-200/60 dark:border-stone-800 pb-2">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setListeningSubTab("podcasts")}
              className={`px-4 py-2 rounded-xl text-xs font-bold font-mono transition flex items-center gap-2 cursor-pointer ${
                listeningSubTab === "podcasts"
                  ? "bg-[#002147] text-white shadow-xs"
                  : "bg-stone-100 dark:bg-stone-850 text-stone-600 dark:text-stone-300 hover:bg-stone-200"
              }`}
            >
              <Youtube className="h-4 w-4 text-red-500" />
              <span>50 Video Podcasts</span>
              <span className="px-1.5 py-0.2 rounded bg-white/20 text-[10px]">{videoPodcasts.length}</span>
            </button>

            <button
              onClick={() => setListeningSubTab("drills")}
              className={`px-4 py-2 rounded-xl text-xs font-bold font-mono transition flex items-center gap-2 cursor-pointer ${
                listeningSubTab === "drills"
                  ? "bg-[#002147] text-white shadow-xs"
                  : "bg-stone-100 dark:bg-stone-850 text-stone-600 dark:text-stone-300 hover:bg-stone-200"
              }`}
            >
              <HelpCircle className="h-4 w-4 text-blue-500" />
              <span>Section 1-4 Skill Drills</span>
              <span className="px-1.5 py-0.2 rounded bg-stone-200 dark:bg-stone-700 text-stone-700 dark:text-stone-300 text-[10px]">{drills.length}</span>
            </button>
          </div>
        </div>

        {/* ================= TAB 1: 20 YOUTUBE VIDEO PODCASTS ================= */}
        {listeningSubTab === "podcasts" && (
          <div className="space-y-6">
            {/* Search & Category Filter Bar */}
            <div className="bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 p-4 rounded-2xl shadow-3xs flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
              {/* Search input */}
              <div className="relative flex-1">
                <Search className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  value={podcastSearchQuery}
                  onChange={(e) => setPodcastSearchQuery(e.target.value)}
                  placeholder="Search podcast title, celebrity guest, topic, or channel..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-xs font-medium text-stone-900 dark:text-stone-100 focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Category Filter Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 custom-scrollbar">
                <Filter className="h-3.5 w-3.5 text-stone-400 shrink-0 ml-1" />
                {categoriesList.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setPodcastFilterCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-mono font-bold uppercase transition shrink-0 cursor-pointer ${
                      podcastFilterCategory === cat
                        ? "bg-blue-600 text-white shadow-2xs"
                        : "bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-700"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Podcasts Grid (20 items) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredPodcasts.map((pod) => (
                <motion.div
                  key={pod.id}
                  whileHover={{ y: -4 }}
                  className="bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 rounded-2xl overflow-hidden shadow-3xs hover:shadow-md hover:border-blue-300 dark:hover:border-stone-700 transition flex flex-col justify-between group cursor-pointer"
                  onClick={() => {
                    setSelectedPodcastModal(pod);
                    setPodcastModalTab("questions");
                    setUseFallbackPlayer(false);
                  }}
                >
                  {/* Poster / Thumbnail Header */}
                  <div className="relative aspect-video w-full bg-stone-950 overflow-hidden">
                    <img
                      src={pod.thumbnail}
                      alt={pod.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500 opacity-90 group-hover:opacity-100"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-transparent to-black/30" />
                    
                    {/* Category & Accent Badges */}
                    <div className="absolute top-2.5 left-2.5 right-2.5 flex justify-between items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-stone-900/80 backdrop-blur-md text-white text-[9px] font-mono font-bold uppercase tracking-wider border border-white/10">
                        {pod.category}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-blue-600/90 text-white text-[9px] font-mono font-extrabold uppercase tracking-wider">
                        {pod.difficulty}
                      </span>
                    </div>

                    {/* Play Overlay Button */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="h-12 w-12 rounded-full bg-red-600/90 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition duration-300 border border-white/20">
                        <Play className="h-6 w-6 fill-current ml-1" />
                      </div>
                    </div>

                    {/* Bottom Duration Badge */}
                    <div className="absolute bottom-2 left-2.5 right-2.5 flex justify-between items-center text-[10px] font-mono text-white font-bold">
                      <span className="flex items-center gap-1 bg-black/60 px-2 py-0.5 rounded backdrop-blur-xs">
                        <Clock className="h-3 w-3 text-stone-300" />
                        <span>{pod.duration}</span>
                      </span>
                      <span className="bg-black/60 px-2 py-0.5 rounded backdrop-blur-xs text-sky-300">
                        {pod.accent}
                      </span>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-stone-400 dark:text-stone-500 uppercase font-bold block truncate">
                        {pod.channel}
                      </span>
                      <h3 className="font-serif text-sm font-bold text-stone-900 dark:text-stone-50 leading-snug group-hover:text-blue-600 dark:group-hover:text-sky-400 transition-colors line-clamp-2">
                        {pod.title}
                      </h3>
                      <p className="text-[11px] text-stone-500 dark:text-stone-400 font-serif leading-relaxed line-clamp-2 pt-1">
                        {pod.description}
                      </p>
                    </div>

                    {/* Card Footer */}
                    <div className="pt-3 border-t border-stone-100 dark:border-stone-850 flex items-center justify-between text-[10px] font-mono">
                      <span className="text-stone-400 font-bold">
                        {pod.questions.length} Comprehension Qs
                      </span>
                      <span className="text-blue-600 dark:text-sky-400 font-bold group-hover:translate-x-1 transition flex items-center gap-1">
                        <span>Watch &amp; Practice</span>
                        <ChevronRight className="h-3 w-3" />
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {filteredPodcasts.length === 0 && (
              <div className="p-12 text-center bg-white dark:bg-stone-900 rounded-2xl border border-stone-200/80 dark:border-stone-800 space-y-2">
                <Youtube className="h-8 w-8 text-stone-300 mx-auto" />
                <h4 className="font-serif text-sm font-bold text-stone-700 dark:text-stone-300">No podcasts found for current search criteria.</h4>
                <p className="text-xs text-stone-400">Try resetting the filter or typing a different keyword.</p>
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 2: SECTION 1-4 SKILL DRILLS ================= */}
        {listeningSubTab === "drills" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {drills.map((drill) => (
              <div 
                key={drill.id} 
                className="bg-white dark:bg-stone-900 border border-stone-200/50 dark:border-stone-850/80 p-5 rounded-2xl shadow-3xs flex flex-col justify-between h-48 hover:border-blue-400/50 dark:hover:border-stone-700 transition duration-200 text-left"
              >
                <div className="space-y-2.5">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono font-bold text-blue-600 dark:text-sky-400 uppercase bg-blue-500/5 dark:bg-sky-400/5 px-2.5 py-0.5 rounded border border-blue-500/10 dark:border-sky-400/10">
                      {drill.type}
                    </span>
                    <span className={`text-[9px] font-mono font-extrabold uppercase px-2 py-0.5 rounded ${
                      drill.difficulty === "Easy" ? "bg-emerald-100/70 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400" :
                      drill.difficulty === "Medium" ? "bg-amber-100/70 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400" :
                      "bg-rose-100/70 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400"
                    }`}>
                      {drill.difficulty}
                    </span>
                  </div>
                  <h3 className="font-serif text-sm font-black text-stone-900 dark:text-stone-50 leading-snug">
                    {drill.title}
                  </h3>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400 font-serif leading-relaxed">
                    {drill.desc}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-stone-100 dark:border-stone-850 pt-3 text-[10px] font-mono text-stone-500 font-bold">
                  <div className="flex items-center space-x-3.5">
                    <span className="flex items-center space-x-1.5">
                      <Clock className="h-3.5 w-3.5 text-stone-400" />
                      <span>{drill.timeLimit}</span>
                    </span>
                    <span className="flex items-center space-x-1.5">
                      <HelpCircle className="h-3.5 w-3.5 text-stone-400" />
                      <span>{drill.questions} Qs</span>
                    </span>
                  </div>
                  <button 
                    onClick={() => handleStartDrill(drill)}
                    className="px-3.5 py-1.5 rounded-lg bg-stone-950 text-white hover:bg-blue-600 hover:text-white dark:bg-stone-800 dark:hover:bg-sky-500 text-[10px] font-mono font-bold uppercase transition flex items-center gap-1 cursor-pointer shadow-3xs"
                  >
                    <span>Launch Drill</span>
                    <Play className="h-2.5 w-2.5 fill-current" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ================= INTERACTIVE PODCAST VIDEO DUAL-PANE WORKSPACE MODAL ================= */}
        <AnimatePresence>
          {selectedPodcastModal && (
            <div className="fixed inset-0 z-50 bg-stone-950/85 backdrop-blur-md flex items-center justify-center p-2 md:p-5 overflow-hidden">
              <motion.div
                initial={{ scale: 0.96, opacity: 0, y: 15 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.96, opacity: 0, y: 15 }}
                className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl max-w-7xl w-full h-[92vh] flex flex-col md:flex-row overflow-hidden shadow-2xl"
              >
                {/* LEFT PANE: VIDEO PLAYER & PRIMARY CONTEXT (58% width on desktop) */}
                <div className="w-full md:w-[58%] border-b md:border-b-0 md:border-r border-stone-200 dark:border-stone-800 flex flex-col h-full bg-stone-950 text-stone-100 overflow-y-auto custom-scrollbar">
                  {/* Left Top Header */}
                  <div className="p-4 md:p-6 border-b border-stone-850 flex justify-between items-start gap-3 bg-stone-900/60 shrink-0">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-md text-[9px] font-mono font-extrabold uppercase bg-red-600 text-white tracking-wider">
                          {selectedPodcastModal.category}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-stone-800 text-stone-300 text-[10px] font-mono font-bold">
                          {selectedPodcastModal.accent}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-blue-950 text-blue-300 border border-blue-800/50 text-[10px] font-mono font-bold">
                          {selectedPodcastModal.difficulty}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-stone-800 text-stone-400 text-[10px] font-mono font-bold flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          <span>{selectedPodcastModal.duration}</span>
                        </span>
                      </div>
                      
                      {/* Exact Large Title */}
                      <h2 className="font-serif text-lg md:text-2xl font-black text-white leading-tight">
                        {selectedPodcastModal.title}
                      </h2>
                      
                      <p className="text-xs text-stone-400 font-sans line-clamp-2">
                        {selectedPodcastModal.channel} • {selectedPodcastModal.description}
                      </p>
                    </div>

                    {/* Mobile Close Button */}
                    <button
                      onClick={() => setSelectedPodcastModal(null)}
                      className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 transition cursor-pointer md:hidden shrink-0"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  {/* Video Player Display */}
                  <div className="relative w-full aspect-video bg-black shrink-0 border-b border-stone-850 overflow-hidden group">
                    {!useFallbackPlayer ? (
                      <iframe
                        src={`https://www.youtube.com/embed/${selectedPodcastModal.youtubeId}?autoplay=1&enablejsapi=1&rel=0&modestbranding=1`}
                        title={selectedPodcastModal.title}
                        className="w-full h-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-stone-950 p-2">
                        <video
                          controls
                          autoPlay
                          className="w-full h-full object-contain rounded-xl"
                          poster={selectedPodcastModal.thumbnail}
                          src={selectedPodcastModal.fallbackVideoUrl || "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"}
                        >
                          Your browser does not support video streaming.
                        </video>
                      </div>
                    )}
                  </div>

                  {/* Player Controls & Stream Mode Switcher */}
                  <div className="px-4 py-2.5 bg-stone-900 border-b border-stone-800 flex flex-wrap items-center justify-between gap-2 text-xs font-mono shrink-0">
                    <div className="flex items-center space-x-2">
                      <span className="text-stone-400 font-bold uppercase text-[9px]">Video Source:</span>
                      <button
                        onClick={() => setUseFallbackPlayer(false)}
                        className={`px-2.5 py-1 rounded-lg transition font-bold flex items-center gap-1.5 cursor-pointer ${
                          !useFallbackPlayer
                            ? "bg-red-600 text-white shadow-2xs"
                            : "bg-stone-800 text-stone-400 hover:bg-stone-700 hover:text-white"
                        }`}
                      >
                        <Youtube className="h-3.5 w-3.5" />
                        <span>Standard Stream</span>
                      </button>
                      <button
                        onClick={() => setUseFallbackPlayer(true)}
                        className={`px-2.5 py-1 rounded-lg transition font-bold flex items-center gap-1.5 cursor-pointer ${
                          useFallbackPlayer
                            ? "bg-blue-600 text-white shadow-2xs"
                            : "bg-stone-800 text-stone-400 hover:bg-stone-700 hover:text-white"
                        }`}
                      >
                        <Video className="h-3.5 w-3.5" />
                        <span>HTML5 Backup Stream</span>
                      </button>
                    </div>

                    <a
                      href={`https://www.youtube.com/watch?v=${selectedPodcastModal.youtubeId}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-2.5 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 transition font-bold flex items-center gap-1 text-[11px]"
                    >
                      <span>Watch on YouTube</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>

                  {/* Left Side: General Video Notes & Key Observations */}
                  <div className="p-4 md:p-6 space-y-3 flex-1">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center space-x-2">
                        <PenTool className="h-4 w-4 text-blue-400" />
                        <h4 className="font-serif text-sm font-bold text-stone-100">
                          My Video Listening Notes &amp; Observations
                        </h4>
                      </div>
                      <span className="text-[10px] font-mono text-stone-400">
                        Auto-saved in workspace
                      </span>
                    </div>

                    <textarea
                      value={videoGeneralNotes[selectedPodcastModal.id] || ""}
                      onChange={(e) => setVideoGeneralNotes(prev => ({ ...prev, [selectedPodcastModal.id]: e.target.value }))}
                      placeholder="Type your personal observations, key spoken points, accent notes, or questions here as you listen..."
                      rows={4}
                      className="w-full p-3.5 rounded-2xl bg-stone-900 border border-stone-800 text-stone-200 text-xs font-serif leading-relaxed focus:outline-hidden focus:border-blue-500 placeholder-stone-600 resize-none"
                    />
                  </div>
                </div>

                {/* RIGHT PANE: INTERACTIVE DRAWER & TABS (42% width on desktop) */}
                <div className="w-full md:w-[42%] flex flex-col h-full bg-stone-50 dark:bg-stone-900 text-stone-900 dark:text-stone-100 overflow-hidden">
                  {/* Right Header & Close Button */}
                  <div className="px-5 py-3.5 border-b border-stone-200 dark:border-stone-800 flex justify-between items-center bg-white dark:bg-stone-900 shrink-0">
                    <div className="flex items-center space-x-2">
                      <BookOpen className="h-4 w-4 text-blue-600 dark:text-sky-400" />
                      <span className="font-serif text-sm font-bold text-stone-900 dark:text-stone-50">
                        Interactive Practice Station
                      </span>
                    </div>

                    <button
                      onClick={() => setSelectedPodcastModal(null)}
                      className="p-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-600 dark:text-stone-300 transition cursor-pointer shrink-0"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  {/* Tab Navigation */}
                  <div className="px-4 py-2 bg-stone-100/70 dark:bg-stone-950/40 border-b border-stone-200 dark:border-stone-800 flex items-center space-x-1 overflow-x-auto shrink-0 custom-scrollbar">
                    <button
                      onClick={() => setPodcastModalTab("vocab")}
                      className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer ${
                        podcastModalTab === "vocab"
                          ? "bg-blue-600 text-white shadow-2xs"
                          : "bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-750"
                      }`}
                    >
                      <GraduationCap className="h-3.5 w-3.5" />
                      <span>Vocabulary ({selectedPodcastModal.vocabulary.length})</span>
                    </button>

                    <button
                      onClick={() => setPodcastModalTab("questions")}
                      className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer ${
                        podcastModalTab === "questions"
                          ? "bg-blue-600 text-white shadow-2xs"
                          : "bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-750"
                      }`}
                    >
                      <HelpCircle className="h-3.5 w-3.5" />
                      <span>Practice Qs ({selectedPodcastModal.questions.length})</span>
                    </button>

                    <button
                      onClick={() => setPodcastModalTab("transcript")}
                      className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer ${
                        podcastModalTab === "transcript"
                          ? "bg-blue-600 text-white shadow-2xs"
                          : "bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-750"
                      }`}
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>Transcript</span>
                    </button>

                    <button
                      onClick={() => setPodcastModalTab("takeaways")}
                      className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer ${
                        podcastModalTab === "takeaways"
                          ? "bg-blue-600 text-white shadow-2xs"
                          : "bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-750"
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Takeaways</span>
                    </button>
                  </div>

                  {/* Tab Body Container */}
                  <div className="p-4 md:p-5 overflow-y-auto flex-1 text-left space-y-4 custom-scrollbar">
                    {/* TAB: KEY VOCABULARY (LINE-BY-LINE WITH AUDIO & PERSONAL NOTES) */}
                    {podcastModalTab === "vocab" && (
                      <div className="space-y-4">
                        <div className="space-y-1">
                          <h4 className="font-serif text-base font-black text-stone-900 dark:text-stone-50">
                            Transcribed Line-by-Line Vocabulary
                          </h4>
                          <p className="text-xs text-stone-500 font-serif">
                            Academic words extracted from this video podcast with pronunciations, contexts, and line-by-line note taking.
                          </p>
                        </div>

                        <div className="space-y-3">
                          {selectedPodcastModal.vocabulary.map((v, vIdx) => {
                            const wordNoteKey = `${selectedPodcastModal.id}_${v.word}`;
                            const userNote = vocabNotes[wordNoteKey] || "";

                            return (
                              <div
                                key={vIdx}
                                className="p-4 rounded-2xl bg-white dark:bg-stone-950 border border-stone-200/90 dark:border-stone-800 space-y-2.5 shadow-2xs transition hover:border-blue-300 dark:hover:border-stone-700"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-baseline space-x-2">
                                    <span className="text-base font-black font-serif text-stone-900 dark:text-stone-50">
                                      {v.word}
                                    </span>
                                    <span className="text-xs font-mono font-bold text-blue-600 dark:text-sky-400">
                                      {v.phonetic}
                                    </span>
                                  </div>

                                  {/* Audio Pronunciation Button */}
                                  <button
                                    onClick={() => handleSpeakWord(v.word)}
                                    className={`p-1.5 rounded-lg border transition flex items-center gap-1 text-[11px] font-mono font-bold cursor-pointer ${
                                      speakingWord === v.word
                                        ? "bg-blue-600 text-white border-blue-600 animate-pulse"
                                        : "bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700 hover:bg-stone-200 dark:hover:bg-stone-700"
                                    }`}
                                    title="Listen to native British pronunciation"
                                  >
                                    <Volume2 className="h-3.5 w-3.5" />
                                    <span>Listen</span>
                                  </button>
                                </div>

                                <p className="text-xs text-stone-700 dark:text-stone-300 font-sans leading-relaxed">
                                  {v.definition}
                                </p>

                                <div className="p-2.5 rounded-xl bg-stone-50 dark:bg-stone-900/60 border border-stone-100 dark:border-stone-800 text-stone-600 dark:text-stone-400 text-[11px] font-serif italic">
                                  In video context: "{v.example}"
                                </div>

                                {/* Line-by-Line Personal Word Note Input */}
                                <div className="pt-1 space-y-1.5">
                                  <div className="flex items-center justify-between text-[10px] font-mono text-stone-400">
                                    <span className="flex items-center gap-1">
                                      <Bookmark className="h-3 w-3 text-amber-500" />
                                      <span>My Word Note / Collocation:</span>
                                    </span>
                                    {userNote && (
                                      <span className="text-emerald-600 dark:text-emerald-400 font-bold">Saved ✓</span>
                                    )}
                                  </div>

                                  <input
                                    type="text"
                                    value={userNote}
                                    onChange={(e) => setVocabNotes(prev => ({ ...prev, [wordNoteKey]: e.target.value }))}
                                    placeholder="Write your note, translation, or sentence for this word..."
                                    className="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-xs font-sans text-stone-800 dark:text-stone-200 focus:outline-hidden focus:border-blue-500"
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* TAB: COMPREHENSION QUESTIONS */}
                    {podcastModalTab === "questions" && (
                      <div className="space-y-5">
                        <div className="space-y-1">
                          <h4 className="font-serif text-base font-black text-stone-900 dark:text-stone-50">
                            Listening Comprehension Drill
                          </h4>
                          <p className="text-xs text-stone-500 font-serif">
                            Verify your understanding of key ideas and subtle details from the video.
                          </p>
                        </div>

                        {selectedPodcastModal.questions.map((q, idx) => {
                          const selectedOpt = podcastUserAnswers[q.id];
                          const isSubmitted = podcastSubmittedQuestions[q.id];
                          const isCorrect = selectedOpt === q.correctIndex;

                          return (
                            <div key={q.id} className="p-4 rounded-2xl bg-white dark:bg-stone-950 border border-stone-200/90 dark:border-stone-800 space-y-3">
                              <span className="text-xs font-bold text-stone-900 dark:text-stone-100 block font-sans">
                                Q{idx + 1}: {q.question}
                              </span>

                              <div className="space-y-2">
                                {q.options.map((opt, oIdx) => {
                                  let btnStyle = "bg-stone-50 dark:bg-stone-900 border-stone-200 dark:border-stone-800 text-stone-800 dark:text-stone-200 hover:bg-stone-100";
                                  if (selectedOpt === oIdx) {
                                    btnStyle = "bg-blue-600 text-white border-blue-600";
                                  }
                                  if (isSubmitted) {
                                    if (oIdx === q.correctIndex) {
                                      btnStyle = "bg-emerald-600 text-white border-emerald-600";
                                    } else if (selectedOpt === oIdx) {
                                      btnStyle = "bg-rose-600 text-white border-rose-600";
                                    }
                                  }

                                  return (
                                    <button
                                      key={oIdx}
                                      onClick={() => !isSubmitted && handleAnswerPodcastQuestion(q.id, oIdx)}
                                      disabled={isSubmitted}
                                      className={`w-full p-3 rounded-xl border text-xs text-left font-medium transition cursor-pointer flex items-center justify-between ${btnStyle}`}
                                    >
                                      <span>{opt}</span>
                                      {isSubmitted && oIdx === q.correctIndex && (
                                        <CheckCircle2 className="h-4 w-4 text-white shrink-0 ml-2" />
                                      )}
                                    </button>
                                  );
                                })}
                              </div>

                              {!isSubmitted ? (
                                <button
                                  onClick={() => handleSubmitPodcastQuestion(q.id)}
                                  disabled={selectedOpt === undefined}
                                  className={`px-4 py-2 rounded-xl text-xs font-bold font-mono transition ${
                                    selectedOpt !== undefined
                                      ? "bg-[#002147] hover:bg-[#001835] text-white shadow-xs cursor-pointer"
                                      : "bg-stone-200 dark:bg-stone-800 text-stone-400 cursor-not-allowed"
                                  }`}
                                >
                                  Check Answer
                                </button>
                              ) : (
                                <div className={`p-3 rounded-xl text-xs font-sans space-y-1 ${
                                  isCorrect ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800" : "bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800"
                                }`}>
                                  <span className="font-bold block">
                                    {isCorrect ? "Correct! ✓" : "Incorrect ✗"}
                                  </span>
                                  <p className="text-[11px] leading-relaxed">
                                    {q.explanation}
                                  </p>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* TAB: FULL TRANSCRIPT */}
                    {podcastModalTab === "transcript" && (
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <h4 className="font-serif text-sm font-bold text-stone-900 dark:text-stone-100">
                            Full Video Podcast Transcript
                          </h4>
                          <span className="text-[10px] font-mono text-stone-400 uppercase">
                            Spoken Speech Text
                          </span>
                        </div>
                        <div className="p-4 rounded-2xl bg-white dark:bg-stone-950 border border-stone-200/90 dark:border-stone-800 text-xs font-serif leading-relaxed text-stone-800 dark:text-stone-200 whitespace-pre-wrap">
                          {selectedPodcastModal.transcript}
                        </div>
                      </div>
                    )}

                    {/* TAB: KEY TAKEAWAYS */}
                    {podcastModalTab === "takeaways" && (
                      <div className="space-y-4">
                        <h4 className="font-serif text-sm font-bold text-stone-900 dark:text-stone-100">
                          Academic Insights &amp; Listening Tips
                        </h4>
                        <ul className="space-y-2">
                          {selectedPodcastModal.keyTakeaways.map((takeaway, tIdx) => (
                            <li key={tIdx} className="p-3.5 rounded-xl bg-white dark:bg-stone-950 border border-stone-200/90 dark:border-stone-800 text-xs font-serif text-stone-800 dark:text-stone-200 flex items-start space-x-3">
                              <Sparkles className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                              <span>{takeaway}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    );
  }

  // ================= READING PRACTICE ASSETS CUSTOM RENDERING (50 EBOOKS, 50 NEWSPAPERS, 50 ARTICLES) =================
  if (categoryKey === "reading") {
    const ebookCategories = ["All", "Academic & Science", "Classic Literature", "History & Biography", "Language & Linguistics", "Philosophy & Thought", "IELTS Prep"];
    const newspaperSources = ["All", "The Guardian", "The Economist", "BBC News", "The New York Times", "Financial Times", "Reuters", "National Geographic", "Nature Journal", "The Independent", "Washington Post"];
    const newspaperCategories = ["All", "Global Economy", "Science & Environment", "Technology & AI", "Society & Culture", "Health & Medicine", "World Affairs"];
    const articleSubjects = ["All", "Environmental Science", "Artificial Intelligence", "Archaeology & History", "Psychology & Behavior", "Space & Astronomy", "Marine Biology", "Urban Planning", "Economics & Trade", "Education & Linguistics", "Medicine & Genetics"];
    const articleBands = ["All", "Band 6.5", "Band 7.0", "Band 7.5", "Band 8.0", "Band 8.5", "Band 9.0"];

    // Filter Ebooks
    const filteredEbooks = readingEbooks.filter(eb => {
      const matchesCat = ebookFilterCat === "All" || eb.category === ebookFilterCat;
      const matchesSearch = eb.title.toLowerCase().includes(ebookSearchQuery.toLowerCase()) ||
        eb.author.toLowerCase().includes(ebookSearchQuery.toLowerCase()) ||
        eb.topics.some(t => t.toLowerCase().includes(ebookSearchQuery.toLowerCase()));
      return matchesCat && matchesSearch;
    });

    // Filter Newspapers
    const filteredNewspapers = readingNewspapers.filter(np => {
      const matchesSource = newspaperFilterSource === "All" || np.newspaper === newspaperFilterSource;
      const matchesCat = newspaperFilterCat === "All" || np.category === newspaperFilterCat;
      const matchesSearch = np.headline.toLowerCase().includes(newspaperSearchQuery.toLowerCase()) ||
        np.summary.toLowerCase().includes(newspaperSearchQuery.toLowerCase()) ||
        np.newspaper.toLowerCase().includes(newspaperSearchQuery.toLowerCase());
      return matchesSource && matchesCat && matchesSearch;
    });

    // Filter Articles
    const filteredArticles = readingArticles.filter(art => {
      const matchesSub = articleFilterSubject === "All" || art.subject === articleFilterSubject;
      const matchesBand = articleFilterBand === "All" || art.bandLevel === articleFilterBand;
      const matchesSearch = art.title.toLowerCase().includes(articleSearchQuery.toLowerCase()) ||
        art.summary.toLowerCase().includes(articleSearchQuery.toLowerCase());
      return matchesSub && matchesBand && matchesSearch;
    });

    return (
      <div className="space-y-6 text-left animate-fade-in max-w-6xl mx-auto">
        {/* ================= HEADER SECTION ================= */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-stone-200/50 dark:border-stone-850">
          <div className="space-y-1">
            <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold tracking-widest bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-sky-400 uppercase leading-none">
              IELTS READING PRACTICE ASSETS
            </span>
            <h2 className="font-serif text-2xl font-black text-stone-900 dark:text-stone-50 flex items-center gap-2">
              <BookOpen className="h-6 w-6 text-blue-600 dark:text-sky-400 shrink-0" />
              <span>ACADEMIC EBOOKS, NEWSPAPERS &amp; READING PASSAGES</span>
            </h2>
          </div>
          <div className="flex items-center space-x-2 text-stone-400 text-xs">
            <Flame className="h-4 w-4 text-orange-500 shrink-0" />
            <span className="font-mono font-bold text-stone-600 dark:text-stone-400">50 Ebooks • 50 Newspapers • 50 Passages</span>
          </div>
        </div>

        {/* ================= SUB-NAVIGATION TABS ================= */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200/60 dark:border-stone-800 pb-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setReadingSubTab("ebooks")}
              className={`px-4 py-2 rounded-xl text-xs font-bold font-mono transition flex items-center gap-2 cursor-pointer ${
                readingSubTab === "ebooks"
                  ? "bg-[#002147] text-white shadow-xs"
                  : "bg-stone-100 dark:bg-stone-850 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-800"
              }`}
            >
              <BookOpen className="h-4 w-4 text-emerald-500" />
              <span>50 Free Ebooks</span>
              <span className="px-1.5 py-0.2 rounded bg-white/20 text-[10px]">{readingEbooks.length}</span>
            </button>

            <button
              onClick={() => setReadingSubTab("newspapers")}
              className={`px-4 py-2 rounded-xl text-xs font-bold font-mono transition flex items-center gap-2 cursor-pointer ${
                readingSubTab === "newspapers"
                  ? "bg-[#002147] text-white shadow-xs"
                  : "bg-stone-100 dark:bg-stone-850 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-800"
              }`}
            >
              <FileText className="h-4 w-4 text-sky-500" />
              <span>50 Newspapers</span>
              <span className="px-1.5 py-0.2 rounded bg-stone-200 dark:bg-stone-700 text-stone-700 dark:text-stone-300 text-[10px]">{readingNewspapers.length}</span>
            </button>

            <button
              onClick={() => setReadingSubTab("articles")}
              className={`px-4 py-2 rounded-xl text-xs font-bold font-mono transition flex items-center gap-2 cursor-pointer ${
                readingSubTab === "articles"
                  ? "bg-[#002147] text-white shadow-xs"
                  : "bg-stone-100 dark:bg-stone-850 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-800"
              }`}
            >
              <GraduationCap className="h-4 w-4 text-amber-500" />
              <span>50 Articles</span>
              <span className="px-1.5 py-0.2 rounded bg-stone-200 dark:bg-stone-700 text-stone-700 dark:text-stone-300 text-[10px]">{readingArticles.length}</span>
            </button>

            <button
              onClick={() => setReadingSubTab("drills")}
              className={`px-4 py-2 rounded-xl text-xs font-bold font-mono transition flex items-center gap-2 cursor-pointer ${
                readingSubTab === "drills"
                  ? "bg-[#002147] text-white shadow-xs"
                  : "bg-stone-100 dark:bg-stone-850 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-800"
              }`}
            >
              <HelpCircle className="h-4 w-4 text-blue-500" />
              <span>Section 1-3 Speed Drills</span>
              <span className="px-1.5 py-0.2 rounded bg-stone-200 dark:bg-stone-700 text-stone-700 dark:text-stone-300 text-[10px]">{drills.length}</span>
            </button>
          </div>
        </div>

        {/* ================= TAB 1: 50 FREE EBOOKS ================= */}
        {readingSubTab === "ebooks" && (
          <div className="space-y-6">
            {/* Search & Category Filter */}
            <div className="bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 p-4 rounded-2xl shadow-3xs flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
              <div className="relative flex-1">
                <Search className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  value={ebookSearchQuery}
                  onChange={(e) => setEbookSearchQuery(e.target.value)}
                  placeholder="Search free ebook title, author, topic (e.g., Darwin, Economics, Physics)..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-xs font-medium text-stone-900 dark:text-stone-100 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex items-center space-x-2 shrink-0 overflow-x-auto">
                <Filter className="h-3.5 w-3.5 text-stone-400 shrink-0" />
                <span className="text-[11px] font-mono text-stone-400 uppercase font-bold shrink-0">Category:</span>
                <select
                  value={ebookFilterCat}
                  onChange={(e) => setEbookFilterCat(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-xs font-bold font-mono text-stone-800 dark:text-stone-200 focus:outline-none focus:border-blue-500 cursor-pointer"
                >
                  {ebookCategories.map((c, i) => (
                    <option key={i} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Ebooks Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredEbooks.map((eb) => (
                <div
                  key={eb.id}
                  className="bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 rounded-2xl overflow-hidden shadow-3xs hover:shadow-md hover:border-emerald-500/50 transition duration-200 flex flex-col justify-between"
                >
                  <div>
                    {/* Cover Header */}
                    <div className="h-40 relative overflow-hidden bg-stone-900">
                      <img src={eb.coverUrl} alt={eb.title} className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition duration-300" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent p-3 flex flex-col justify-between">
                        <div className="flex justify-between items-start">
                          <span className="px-2 py-0.5 rounded text-[8px] font-mono font-extrabold uppercase bg-emerald-500 text-white shadow-3xs">
                            {eb.category}
                          </span>
                          <span className="px-2 py-0.5 rounded text-[8px] font-mono font-bold bg-stone-900/80 text-emerald-300 border border-emerald-500/30">
                            {eb.level}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] font-mono text-stone-300 block">{eb.pages} Pages • {eb.fileSize} • {eb.format}</span>
                        </div>
                      </div>
                    </div>

                    {/* Book Metadata */}
                    <div className="p-4 space-y-2 text-left">
                      <h3 className="font-serif text-sm font-black text-stone-900 dark:text-stone-50 leading-snug line-clamp-2">
                        {eb.title}
                      </h3>
                      <p className="text-[11px] font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                        Author: {eb.author}
                      </p>
                      <p className="text-[11px] text-stone-500 dark:text-stone-400 font-serif leading-relaxed line-clamp-2">
                        {eb.description}
                      </p>

                      <div className="flex flex-wrap gap-1 pt-1">
                        {eb.topics.map((tp, idx) => (
                          <span key={idx} className="px-1.5 py-0.5 rounded text-[8px] font-mono bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300">
                            #{tp}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Footer Action */}
                  <div className="p-4 pt-0 border-t border-stone-100 dark:border-stone-850 mt-3 flex justify-between items-center">
                    <span className="text-[9px] font-mono text-stone-400 font-bold uppercase">Gutenberg / Open Access</span>
                    <button
                      onClick={() => setSelectedEbookModal(eb)}
                      className="px-3.5 py-1.5 rounded-xl bg-stone-950 dark:bg-stone-800 hover:bg-emerald-600 dark:hover:bg-emerald-600 text-white text-[10px] font-mono font-bold uppercase transition flex items-center gap-1 cursor-pointer shadow-3xs"
                    >
                      <BookOpen className="h-3 w-3" />
                      <span>Read / Download</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 2: 50 NEWSPAPERS & JOURNALS ================= */}
        {readingSubTab === "newspapers" && (
          <div className="space-y-6">
            {/* Search & Filter Bar */}
            <div className="bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 p-4 rounded-2xl shadow-3xs flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
              <div className="relative flex-1">
                <Search className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  value={newspaperSearchQuery}
                  onChange={(e) => setNewspaperSearchQuery(e.target.value)}
                  placeholder="Search newspaper headline, source (The Guardian, Economist, BBC, NY Times)..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-xs font-medium text-stone-900 dark:text-stone-100 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex items-center space-x-3 shrink-0 overflow-x-auto">
                <div className="flex items-center space-x-1.5">
                  <span className="text-[10px] font-mono text-stone-400 uppercase font-bold">Paper:</span>
                  <select
                    value={newspaperFilterSource}
                    onChange={(e) => setNewspaperFilterSource(e.target.value)}
                    className="px-2.5 py-1.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-xs font-bold font-mono text-stone-800 dark:text-stone-200 focus:outline-none focus:border-blue-500 cursor-pointer"
                  >
                    {newspaperSources.map((s, i) => (
                      <option key={i} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center space-x-1.5">
                  <span className="text-[10px] font-mono text-stone-400 uppercase font-bold">Topic:</span>
                  <select
                    value={newspaperFilterCat}
                    onChange={(e) => setNewspaperFilterCat(e.target.value)}
                    className="px-2.5 py-1.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-xs font-bold font-mono text-stone-800 dark:text-stone-200 focus:outline-none focus:border-blue-500 cursor-pointer"
                  >
                    {newspaperCategories.map((c, i) => (
                      <option key={i} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Newspaper Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredNewspapers.map((np) => (
                <div
                  key={np.id}
                  className="bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 rounded-2xl overflow-hidden shadow-3xs hover:shadow-md hover:border-sky-500/50 transition duration-200 flex flex-col justify-between text-left"
                >
                  <div>
                    <div className="h-36 relative overflow-hidden bg-stone-900">
                      <img src={np.imageUrl} alt={np.headline} className="w-full h-full object-cover opacity-80" />
                      <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/40 to-transparent p-3 flex flex-col justify-between">
                        <div className="flex justify-between items-center">
                          <span className="px-2 py-0.5 rounded text-[8px] font-mono font-black uppercase bg-sky-600 text-white">
                            {np.newspaper}
                          </span>
                          <span className="px-2 py-0.5 rounded text-[8px] font-mono font-bold bg-stone-900/80 text-sky-300 border border-sky-500/30">
                            {np.level}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-stone-300">{np.date} • {np.readTime} ({np.wordCount} words)</span>
                      </div>
                    </div>

                    <div className="p-4 space-y-2">
                      <span className="px-2 py-0.5 rounded text-[8px] font-mono font-bold uppercase bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300">
                        {np.category}
                      </span>
                      <h3 className="font-serif text-xs font-black text-stone-900 dark:text-stone-50 leading-snug line-clamp-2 mt-1">
                        {np.headline}
                      </h3>
                      <p className="text-[11px] text-stone-500 dark:text-stone-400 font-serif leading-relaxed line-clamp-3">
                        {np.summary}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 pt-0 border-t border-stone-100 dark:border-stone-850 mt-3 flex justify-between items-center">
                    <span className="text-[9px] font-mono text-stone-400 font-bold uppercase">
                      {np.vocabulary.length} Vocab Terms
                    </span>
                    <button
                      onClick={() => {
                        setSelectedNewspaperModal(np);
                        setNewspaperModalTab("content");
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-stone-950 dark:bg-stone-800 hover:bg-sky-600 dark:hover:bg-sky-600 text-white text-[10px] font-mono font-bold uppercase transition flex items-center gap-1 cursor-pointer shadow-3xs"
                    >
                      <FileText className="h-3 w-3" />
                      <span>Read Article</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 3: 50 ACADEMIC ARTICLES ================= */}
        {readingSubTab === "articles" && (
          <div className="space-y-6">
            {/* Filter Bar */}
            <div className="bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 p-4 rounded-2xl shadow-3xs flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
              <div className="relative flex-1">
                <Search className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  value={articleSearchQuery}
                  onChange={(e) => setArticleSearchQuery(e.target.value)}
                  placeholder="Search IELTS passage title, subject, keyword..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-xs font-medium text-stone-900 dark:text-stone-100 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex items-center space-x-3 shrink-0 overflow-x-auto">
                <div className="flex items-center space-x-1.5">
                  <span className="text-[10px] font-mono text-stone-400 uppercase font-bold">Subject:</span>
                  <select
                    value={articleFilterSubject}
                    onChange={(e) => setArticleFilterSubject(e.target.value)}
                    className="px-2.5 py-1.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-xs font-bold font-mono text-stone-800 dark:text-stone-200 focus:outline-none focus:border-blue-500 cursor-pointer"
                  >
                    {articleSubjects.map((s, i) => (
                      <option key={i} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center space-x-1.5">
                  <span className="text-[10px] font-mono text-stone-400 uppercase font-bold">Band:</span>
                  <select
                    value={articleFilterBand}
                    onChange={(e) => setArticleFilterBand(e.target.value)}
                    className="px-2.5 py-1.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-xs font-bold font-mono text-stone-800 dark:text-stone-200 focus:outline-none focus:border-blue-500 cursor-pointer"
                  >
                    {articleBands.map((b, i) => (
                      <option key={i} value={b}>{b}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Articles Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredArticles.map((art) => (
                <div
                  key={art.id}
                  className="bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 p-5 rounded-2xl shadow-3xs hover:shadow-md hover:border-amber-500/50 transition duration-200 flex flex-col justify-between text-left"
                >
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="px-2 py-0.5 rounded text-[8px] font-mono font-bold uppercase bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                        {art.subject}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[8px] font-mono font-black uppercase bg-stone-950 text-amber-400 dark:bg-stone-800">
                        {art.bandLevel}
                      </span>
                    </div>

                    <h3 className="font-serif text-sm font-black text-stone-900 dark:text-stone-50 leading-snug">
                      {art.title}
                    </h3>

                    <p className="text-[11px] text-stone-500 dark:text-stone-400 font-serif leading-relaxed line-clamp-3">
                      {art.summary}
                    </p>

                    <div className="text-[10px] font-mono text-stone-400 space-x-3">
                      <span>{art.readTime}</span>
                      <span>•</span>
                      <span>{art.wordCount} words</span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-stone-100 dark:border-stone-850 mt-4 flex justify-between items-center">
                    <span className="text-[9px] font-mono text-stone-400 font-bold uppercase">
                      {art.questions.length} Practice Qs
                    </span>
                    <button
                      onClick={() => {
                        setSelectedArticleModal(art);
                        setArticleModalTab("passage");
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-stone-950 dark:bg-stone-800 hover:bg-amber-600 dark:hover:bg-amber-600 text-white text-[10px] font-mono font-bold uppercase transition flex items-center gap-1 cursor-pointer shadow-3xs"
                    >
                      <GraduationCap className="h-3 w-3" />
                      <span>Launch Passage</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 4: SECTION 1-3 SPEED DRILLS ================= */}
        {readingSubTab === "drills" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-4">
            {drills.map((drill) => (
              <div 
                key={drill.id} 
                className="bg-white dark:bg-stone-900 border border-stone-200/50 dark:border-stone-850/80 p-5 rounded-2xl shadow-3xs flex flex-col justify-between h-48 hover:border-blue-400/50 dark:hover:border-stone-700 transition duration-200 text-left"
              >
                <div className="space-y-2.5">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono font-bold text-blue-600 dark:text-sky-400 uppercase bg-blue-500/5 dark:bg-sky-400/5 px-2.5 py-0.5 rounded border border-blue-500/10 dark:border-sky-400/10">
                      {drill.type}
                    </span>
                    <span className={`text-[9px] font-mono font-extrabold uppercase px-2 py-0.5 rounded ${
                      drill.difficulty === "Easy" ? "bg-emerald-100/70 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400" :
                      drill.difficulty === "Medium" ? "bg-amber-100/70 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400" :
                      "bg-rose-100/70 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400"
                    }`}>
                      {drill.difficulty}
                    </span>
                  </div>
                  <h3 className="font-serif text-sm font-black text-stone-900 dark:text-stone-50 leading-snug">
                    {drill.title}
                  </h3>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400 font-serif leading-relaxed">
                    {drill.desc}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-stone-100 dark:border-stone-850 pt-3 text-[10px] font-mono text-stone-500 font-bold">
                  <div className="flex items-center space-x-3.5">
                    <span className="flex items-center space-x-1.5">
                      <Clock className="h-3.5 w-3.5 text-stone-400" />
                      <span>{drill.timeLimit}</span>
                    </span>
                    <span className="flex items-center space-x-1.5">
                      <HelpCircle className="h-3.5 w-3.5 text-stone-400" />
                      <span>{drill.questions} Qs</span>
                    </span>
                  </div>
                  <button 
                    onClick={() => handleStartDrill(drill)}
                    className="px-3.5 py-1.5 rounded-lg bg-stone-950 text-white hover:bg-blue-600 hover:text-white dark:bg-stone-800 dark:hover:bg-sky-500 text-[10px] font-mono font-bold uppercase transition flex items-center gap-1 cursor-pointer shadow-3xs"
                  >
                    <span>Launch Drill</span>
                    <Play className="h-2.5 w-2.5 fill-current" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ================= EBOOK DETAIL MODAL ================= */}
        <AnimatePresence>
          {selectedEbookModal && (
            <div className="fixed inset-0 z-50 bg-stone-950/85 backdrop-blur-md flex items-center justify-center p-3 md:p-6 overflow-hidden">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl max-w-4xl w-full flex flex-col h-[90vh] shadow-2xl overflow-hidden text-left"
              >
                {/* Modal Header */}
                <div className="p-5 border-b border-stone-200 dark:border-stone-800 flex justify-between items-start bg-stone-50 dark:bg-stone-950/40">
                  <div className="space-y-1">
                    <span className="px-2.5 py-0.5 rounded text-[9px] font-mono font-black uppercase bg-emerald-500 text-white">
                      {selectedEbookModal.category} • {selectedEbookModal.level}
                    </span>
                    <h3 className="font-serif text-xl font-black text-stone-900 dark:text-stone-50 mt-1">
                      {selectedEbookModal.title}
                    </h3>
                    <p className="text-xs font-mono text-emerald-700 dark:text-emerald-400 font-bold">
                      By {selectedEbookModal.author} ({selectedEbookModal.publisher})
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedEbookModal(null)}
                    className="p-2 rounded-xl bg-stone-200 dark:bg-stone-800 hover:bg-stone-300 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200 transition cursor-pointer"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Sub-navigation tabs inside Modal */}
                <div className="flex items-center space-x-2 px-6 py-2 border-b border-stone-100 dark:border-stone-850 bg-stone-100/50 dark:bg-stone-900">
                  <button
                    onClick={() => setEbookModalTab("text")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition cursor-pointer flex items-center gap-1.5 ${
                      ebookModalTab === "text" ? "bg-emerald-600 text-white" : "text-stone-600 dark:text-stone-400 hover:bg-stone-200"
                    }`}
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>In-App eBook Reader</span>
                  </button>
                  <button
                    onClick={() => setEbookModalTab("overview")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition cursor-pointer ${
                      ebookModalTab === "overview" ? "bg-emerald-600 text-white" : "text-stone-600 dark:text-stone-400 hover:bg-stone-200"
                    }`}
                  >
                    Book Overview
                  </button>
                  <button
                    onClick={() => setEbookModalTab("vocab")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition cursor-pointer ${
                      ebookModalTab === "vocab" ? "bg-emerald-600 text-white" : "text-stone-600 dark:text-stone-400 hover:bg-stone-200"
                    }`}
                  >
                    Key Vocabulary ({selectedEbookModal.keyVocab.length})
                  </button>
                </div>

                {/* Modal Content Body */}
                <div className="p-6 overflow-y-auto space-y-6 flex-1">
                  {ebookModalTab === "text" && (
                    <div className="space-y-4 max-w-3xl mx-auto">
                      <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 text-xs font-mono text-emerald-800 dark:text-emerald-300 flex justify-between items-center">
                        <span className="font-bold uppercase tracking-wider">In-App Software Reader Mode</span>
                        <span>{selectedEbookModal.pages} Pages • Full Reading Text</span>
                      </div>
                      <div className="p-6 rounded-2xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-sm font-serif leading-relaxed text-stone-800 dark:text-stone-200 whitespace-pre-wrap shadow-3xs">
                        {selectedEbookModal.fullText || selectedEbookModal.description}
                      </div>
                      <div className="pt-2 text-right">
                        <a
                          href={selectedEbookModal.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 bg-stone-800 hover:bg-stone-900 text-white rounded-xl text-xs font-mono font-bold transition"
                        >
                          <ExternalLink className="h-4 w-4" />
                          <span>View External Gutenberg Source</span>
                        </a>
                      </div>
                    </div>
                  )}

                  {ebookModalTab === "overview" && (
                    <div className="flex flex-col sm:flex-row gap-5 items-start max-w-3xl mx-auto">
                      <img src={selectedEbookModal.coverUrl} alt={selectedEbookModal.title} className="w-36 h-48 object-cover rounded-2xl shadow-md border border-stone-200 dark:border-stone-800 shrink-0" />
                      <div className="space-y-3 flex-1">
                        <div className="grid grid-cols-3 gap-2 bg-stone-50 dark:bg-stone-950 p-3 rounded-xl border border-stone-200 dark:border-stone-800 text-[10px] font-mono text-stone-600 dark:text-stone-300">
                          <div><span className="block text-stone-400 uppercase">Pages</span><b>{selectedEbookModal.pages}</b></div>
                          <div><span className="block text-stone-400 uppercase">Size</span><b>{selectedEbookModal.fileSize}</b></div>
                          <div><span className="block text-stone-400 uppercase">Format</span><b>{selectedEbookModal.format}</b></div>
                        </div>

                        <p className="text-xs font-serif leading-relaxed text-stone-800 dark:text-stone-200">
                          {selectedEbookModal.description}
                        </p>

                        <div className="pt-2">
                          <button
                            onClick={() => setEbookModalTab("text")}
                            className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold font-mono transition shadow-3xs cursor-pointer"
                          >
                            <BookOpen className="h-4 w-4" />
                            <span>Start Reading In-App Now</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {ebookModalTab === "vocab" && (
                    <div className="space-y-3 max-w-3xl mx-auto">
                      <h4 className="font-serif text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
                        <Sparkles className="h-4 w-4 text-emerald-500" />
                        <span>Key Academic Vocabulary in this Ebook</span>
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {selectedEbookModal.keyVocab.map((v, i) => (
                          <div key={i} className="p-3.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-xs space-y-1">
                            <span className="font-bold font-mono text-emerald-600 dark:text-emerald-400 block">{v.word}</span>
                            <span className="text-stone-600 dark:text-stone-300 font-serif leading-tight block">{v.meaning}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* ================= NEWSPAPER READER MODAL ================= */}
        <AnimatePresence>
          {selectedNewspaperModal && (
            <div className="fixed inset-0 z-50 bg-stone-950/85 backdrop-blur-md flex items-center justify-center p-3 md:p-5 overflow-hidden">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl max-w-4xl w-full flex flex-col h-[90vh] shadow-2xl overflow-hidden text-left"
              >
                {/* Header Bar */}
                <div className="px-6 py-4 border-b border-stone-200 dark:border-stone-800 flex justify-between items-center bg-stone-50 dark:bg-stone-950">
                  <div className="flex items-center space-x-3 min-w-0">
                    <span className="px-2.5 py-1 rounded text-[9px] font-mono font-black uppercase bg-sky-600 text-white shrink-0">
                      {selectedNewspaperModal.newspaper}
                    </span>
                    <h3 className="font-serif text-sm md:text-base font-black text-stone-900 dark:text-stone-50 truncate">
                      {selectedNewspaperModal.headline}
                    </h3>
                  </div>
                  <button
                    onClick={() => setSelectedNewspaperModal(null)}
                    className="p-2 rounded-xl bg-stone-200 dark:bg-stone-800 hover:bg-stone-300 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200 transition cursor-pointer ml-3 shrink-0"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Sub Tab Navigation inside Modal */}
                <div className="flex items-center space-x-2 px-6 py-2 border-b border-stone-100 dark:border-stone-850 bg-stone-100/50 dark:bg-stone-900">
                  <button
                    onClick={() => setNewspaperModalTab("content")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition cursor-pointer ${
                      newspaperModalTab === "content" ? "bg-stone-900 text-white dark:bg-stone-800" : "text-stone-600 dark:text-stone-400 hover:bg-stone-200"
                    }`}
                  >
                    Article Content
                  </button>
                  <button
                    onClick={() => setNewspaperModalTab("vocab")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition cursor-pointer ${
                      newspaperModalTab === "vocab" ? "bg-stone-900 text-white dark:bg-stone-800" : "text-stone-600 dark:text-stone-400 hover:bg-stone-200"
                    }`}
                  >
                    Vocabulary ({selectedNewspaperModal.vocabulary.length})
                  </button>
                  <button
                    onClick={() => setNewspaperModalTab("takeaways")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition cursor-pointer ${
                      newspaperModalTab === "takeaways" ? "bg-stone-900 text-white dark:bg-stone-800" : "text-stone-600 dark:text-stone-400 hover:bg-stone-200"
                    }`}
                  >
                    Key Takeaways
                  </button>
                </div>

                {/* Body Area */}
                <div className="p-6 overflow-y-auto flex-1 space-y-5">
                  {newspaperModalTab === "content" && (
                    <div className="space-y-4 max-w-3xl mx-auto">
                      <div className="flex justify-between items-center text-[10px] font-mono text-stone-400 pb-2 border-b border-stone-100 dark:border-stone-800">
                        <span>{selectedNewspaperModal.date} • {selectedNewspaperModal.readTime}</span>
                        <span>{selectedNewspaperModal.wordCount} words</span>
                      </div>
                      <h2 className="font-serif text-xl md:text-2xl font-black text-stone-900 dark:text-stone-50 leading-tight">
                        {selectedNewspaperModal.headline}
                      </h2>
                      <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-xs font-serif leading-relaxed text-stone-800 dark:text-stone-200 whitespace-pre-wrap">
                        {selectedNewspaperModal.fullContent}
                      </div>
                      <div className="pt-2">
                        <a
                          href={selectedNewspaperModal.articleUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 bg-sky-600 text-white rounded-xl text-xs font-mono font-bold hover:bg-sky-700 transition"
                        >
                          <ExternalLink className="h-4 w-4" />
                          <span>Visit {selectedNewspaperModal.newspaper} Website</span>
                        </a>
                      </div>
                    </div>
                  )}

                  {newspaperModalTab === "vocab" && (
                    <div className="space-y-4 max-w-3xl mx-auto">
                      {selectedNewspaperModal.vocabulary.map((v, i) => (
                        <div key={i} className="p-4 rounded-2xl bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-800 space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-sm font-mono text-sky-600 dark:text-sky-400">{v.word} <span className="text-stone-400 text-xs font-normal">{v.phonetic}</span></span>
                            <button
                              onClick={() => handleSpeakWord(v.word)}
                              className="px-2.5 py-1 bg-stone-100 dark:bg-stone-800 hover:bg-sky-500 hover:text-white rounded-lg text-xs font-mono font-bold flex items-center gap-1 cursor-pointer transition"
                            >
                              <Volume2 className="h-3.5 w-3.5" />
                              <span>Listen</span>
                            </button>
                          </div>
                          <p className="text-xs font-serif text-stone-800 dark:text-stone-200"><b>Definition:</b> {v.definition}</p>
                          <p className="text-xs font-serif text-stone-500 italic">"{v.example}"</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {newspaperModalTab === "takeaways" && (
                    <div className="space-y-3 max-w-3xl mx-auto">
                      {selectedNewspaperModal.takeaways.map((t, i) => (
                        <div key={i} className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-xs font-serif text-stone-800 dark:text-stone-200 flex items-start gap-3">
                          <Sparkles className="h-4 w-4 text-sky-500 shrink-0 mt-0.5" />
                          <span>{t}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* ================= ARTICLE PASSAGE MODAL ================= */}
        <AnimatePresence>
          {selectedArticleModal && (
            <div className="fixed inset-0 z-50 bg-stone-950/85 backdrop-blur-md flex items-center justify-center p-3 md:p-5 overflow-hidden">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl max-w-4xl w-full flex flex-col h-[90vh] shadow-2xl overflow-hidden text-left"
              >
                {/* Header */}
                <div className="px-6 py-4 border-b border-stone-200 dark:border-stone-800 flex justify-between items-center bg-stone-50 dark:bg-stone-950">
                  <div className="flex items-center space-x-3 min-w-0">
                    <span className="px-2.5 py-1 rounded text-[9px] font-mono font-black uppercase bg-amber-500 text-white shrink-0">
                      {selectedArticleModal.subject} • {selectedArticleModal.bandLevel}
                    </span>
                    <h3 className="font-serif text-sm md:text-base font-black text-stone-900 dark:text-stone-50 truncate">
                      {selectedArticleModal.title}
                    </h3>
                  </div>
                  <button
                    onClick={() => setSelectedArticleModal(null)}
                    className="p-2 rounded-xl bg-stone-200 dark:bg-stone-800 hover:bg-stone-300 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200 transition cursor-pointer ml-3 shrink-0"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Sub Tab Navigation */}
                <div className="flex items-center space-x-2 px-6 py-2 border-b border-stone-100 dark:border-stone-850 bg-stone-100/50 dark:bg-stone-900">
                  <button
                    onClick={() => setArticleModalTab("passage")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition cursor-pointer ${
                      articleModalTab === "passage" ? "bg-stone-900 text-white dark:bg-stone-800" : "text-stone-600 dark:text-stone-400 hover:bg-stone-200"
                    }`}
                  >
                    Passage Text
                  </button>
                  <button
                    onClick={() => setArticleModalTab("vocab")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition cursor-pointer ${
                      articleModalTab === "vocab" ? "bg-stone-900 text-white dark:bg-stone-800" : "text-stone-600 dark:text-stone-400 hover:bg-stone-200"
                    }`}
                  >
                    Key Vocab ({selectedArticleModal.keyVocab.length})
                  </button>
                  <button
                    onClick={() => setArticleModalTab("questions")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition cursor-pointer ${
                      articleModalTab === "questions" ? "bg-stone-900 text-white dark:bg-stone-800" : "text-stone-600 dark:text-stone-400 hover:bg-stone-200"
                    }`}
                  >
                    Practice Questions ({selectedArticleModal.questions.length})
                  </button>
                </div>

                {/* Modal Body */}
                <div className="p-6 overflow-y-auto flex-1 space-y-5">
                  {articleModalTab === "passage" && (
                    <div className="space-y-4 max-w-3xl mx-auto">
                      <div className="flex justify-between items-center text-[10px] font-mono text-stone-400 pb-2 border-b border-stone-100 dark:border-stone-800">
                        <span>{selectedArticleModal.readTime} • {selectedArticleModal.wordCount} words</span>
                        <span>{selectedArticleModal.author}</span>
                      </div>
                      <div className="p-5 rounded-2xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-xs font-serif leading-relaxed text-stone-800 dark:text-stone-200 whitespace-pre-wrap">
                        {selectedArticleModal.passageText}
                      </div>
                    </div>
                  )}

                  {articleModalTab === "vocab" && (
                    <div className="space-y-3 max-w-3xl mx-auto">
                      {selectedArticleModal.keyVocab.map((v, i) => (
                        <div key={i} className="p-4 rounded-2xl bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-800 flex justify-between items-center">
                          <div>
                            <span className="font-bold text-sm font-mono text-amber-600 dark:text-amber-400 block">{v.word} <span className="text-stone-400 text-xs font-normal">{v.phonetic}</span></span>
                            <span className="text-xs font-serif text-stone-700 dark:text-stone-300">{v.definition}</span>
                          </div>
                          <button
                            onClick={() => handleSpeakWord(v.word)}
                            className="px-3 py-1.5 bg-stone-100 dark:bg-stone-800 hover:bg-amber-500 hover:text-white rounded-lg text-xs font-mono font-bold flex items-center gap-1 cursor-pointer transition shrink-0 ml-3"
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                            <span>Listen</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {articleModalTab === "questions" && (
                    <div className="space-y-5 max-w-3xl mx-auto">
                      {selectedArticleModal.questions.map((q, qIdx) => {
                        const selectedOpt = articleUserAnswers[q.id];
                        const isSubmitted = articleSubmittedQuestions[q.id];
                        const isCorrect = selectedOpt === q.correctIndex;

                        return (
                          <div key={q.id} className="p-5 rounded-2xl bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-800 space-y-3">
                            <span className="text-xs font-bold text-stone-900 dark:text-stone-100 block">
                              Q{qIdx + 1}: {q.question}
                            </span>

                            <div className="space-y-2">
                              {q.options.map((opt, oIdx) => {
                                let style = "bg-stone-50 dark:bg-stone-900 border-stone-200 dark:border-stone-800 text-stone-800 dark:text-stone-200";
                                if (selectedOpt === oIdx) style = "bg-blue-600 text-white border-blue-600";
                                if (isSubmitted) {
                                  if (oIdx === q.correctIndex) style = "bg-emerald-600 text-white border-emerald-600";
                                  else if (selectedOpt === oIdx) style = "bg-rose-600 text-white border-rose-600";
                                }

                                return (
                                  <button
                                    key={oIdx}
                                    onClick={() => !isSubmitted && handleAnswerArticleQuestion(q.id, oIdx)}
                                    disabled={isSubmitted}
                                    className={`w-full p-3 rounded-xl border text-xs text-left font-medium transition cursor-pointer flex items-center justify-between ${style}`}
                                  >
                                    <span>{opt}</span>
                                    {isSubmitted && oIdx === q.correctIndex && (
                                      <CheckCircle2 className="h-4 w-4 text-white shrink-0 ml-2" />
                                    )}
                                  </button>
                                );
                              })}
                            </div>

                            {!isSubmitted ? (
                              <button
                                onClick={() => handleSubmitArticleQuestion(q.id)}
                                disabled={selectedOpt === undefined}
                                className={`px-4 py-2 rounded-xl text-xs font-bold font-mono transition ${
                                  selectedOpt !== undefined
                                    ? "bg-[#002147] hover:bg-[#001835] text-white cursor-pointer"
                                    : "bg-stone-200 dark:bg-stone-800 text-stone-400 cursor-not-allowed"
                                }`}
                              >
                                Check Answer
                              </button>
                            ) : (
                              <div className={`p-3 rounded-xl text-xs font-sans space-y-1 ${
                                isCorrect ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200" : "bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border border-rose-200"
                              }`}>
                                <span className="font-bold block">{isCorrect ? "Correct! ✓" : "Incorrect ✗"}</span>
                                <p className="text-[11px] leading-relaxed">{q.explanation}</p>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    );
  }

  // ================= WRITING PRACTICE ASSETS =================
  if (categoryKey === "writing") {
    return (
      <div className="space-y-6 text-left animate-fade-in max-w-6xl mx-auto">
        {/* ================= HEADER SECTION ================= */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-stone-200/50 dark:border-stone-850">
          <div className="space-y-1">
            <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold tracking-widest bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-400 uppercase leading-none">
              IELTS WRITING PRACTICE ASSETS
            </span>
            <h2 className="font-serif text-2xl font-black text-stone-900 dark:text-stone-50 flex items-center gap-2">
              <PenTool className="h-6 w-6 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>100 OFFICIAL SAMPLE ANSWERS &amp; WRITING LAB</span>
            </h2>
          </div>
          <div className="flex items-center space-x-2 text-stone-400 text-xs">
            <Flame className="h-4 w-4 text-orange-500 shrink-0" />
            <span className="font-mono font-bold text-stone-600 dark:text-stone-400">100 Model Essays (50 Task 1 + 50 Task 2)</span>
          </div>
        </div>

        {/* ================= SUB-NAVIGATION TABS ================= */}
        <div className="flex items-center justify-between border-b border-stone-200/60 dark:border-stone-800 pb-2">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setWritingSubTab("sample_answers")}
              className={`px-4 py-2 rounded-xl text-xs font-bold font-mono transition flex items-center gap-2 cursor-pointer ${
                writingSubTab === "sample_answers"
                  ? "bg-[#002147] text-white shadow-xs"
                  : "bg-stone-100 dark:bg-stone-850 text-stone-600 dark:text-stone-300 hover:bg-stone-200"
              }`}
            >
              <BookOpen className="h-4 w-4 text-amber-500" />
              <span>100 Master Sample Answers</span>
              <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-700 dark:text-amber-300 text-[10px]">50 T1 + 50 T2</span>
            </button>

            <button
              onClick={() => setWritingSubTab("drills")}
              className={`px-4 py-2 rounded-xl text-xs font-bold font-mono transition flex items-center gap-2 cursor-pointer ${
                writingSubTab === "drills"
                  ? "bg-[#002147] text-white shadow-xs"
                  : "bg-stone-100 dark:bg-stone-850 text-stone-600 dark:text-stone-300 hover:bg-stone-200"
              }`}
            >
              <HelpCircle className="h-4 w-4 text-blue-500" />
              <span>Task 1 &amp; Task 2 Skill Drills</span>
              <span className="px-1.5 py-0.2 rounded bg-stone-200 dark:bg-stone-700 text-stone-700 dark:text-stone-300 text-[10px]">{drills.length}</span>
            </button>
          </div>
        </div>

        {/* ================= SUB-TAB CONTENT ================= */}
        {writingSubTab === "sample_answers" ? (
          <div className="bg-white dark:bg-stone-900 border border-stone-200/60 dark:border-stone-800/80 rounded-2xl p-4 sm:p-6 shadow-3xs">
            <WritingSampleAnswersBank />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-4">
            {drills.map((drill) => (
              <div 
                key={drill.id} 
                className="bg-white dark:bg-stone-900 border border-stone-200/50 dark:border-stone-850/80 p-5 rounded-2xl shadow-3xs flex flex-col justify-between h-48 hover:border-amber-400/50 dark:hover:border-amber-700/50 transition duration-200 text-left"
              >
                <div className="space-y-2.5">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono font-bold text-amber-600 dark:text-amber-400 uppercase bg-amber-500/5 dark:bg-amber-400/5 px-2.5 py-0.5 rounded border border-amber-500/10 dark:border-amber-400/10">
                      {drill.type}
                    </span>
                    <span className={`text-[9px] font-mono font-extrabold uppercase px-2 py-0.5 rounded ${
                      drill.difficulty === "Easy" ? "bg-emerald-100/70 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400" :
                      drill.difficulty === "Medium" ? "bg-amber-100/70 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400" :
                      "bg-rose-100/70 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400"
                    }`}>
                      {drill.difficulty}
                    </span>
                  </div>
                  <h3 className="font-serif text-sm font-black text-stone-900 dark:text-stone-50 leading-snug">
                    {drill.title}
                  </h3>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400 font-serif leading-relaxed">
                    {drill.desc}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-stone-100 dark:border-stone-850 pt-3 text-[10px] font-mono text-stone-500 font-bold">
                  <div className="flex items-center space-x-3.5">
                    <span className="flex items-center space-x-1.5">
                      <Clock className="h-3.5 w-3.5 text-stone-400" />
                      <span>{drill.timeLimit}</span>
                    </span>
                    <span className="flex items-center space-x-1.5">
                      <HelpCircle className="h-3.5 w-3.5 text-stone-400" />
                      <span>{drill.questions} Qs</span>
                    </span>
                  </div>
                  <button 
                    onClick={() => handleStartDrill(drill)}
                    className="px-3.5 py-1.5 rounded-lg bg-stone-950 text-white hover:bg-amber-600 hover:text-white dark:bg-stone-800 dark:hover:bg-amber-500 text-[10px] font-mono font-bold uppercase transition flex items-center gap-1 cursor-pointer shadow-3xs"
                  >
                    <span>Launch Drill</span>
                    <Play className="h-2.5 w-2.5 fill-current" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // ================= GENERAL MCQ DRILLS (READING, WRITING, VOCAB, GRAMMAR) =================
  return (
    <div className="space-y-6 text-left animate-fade-in max-w-5xl mx-auto">
      
      {/* ================= DRILL RUNNING ENVIRONMENT OVERLAY ================= */}
      <AnimatePresence>
        {activeDrill && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl max-w-2xl w-full p-6 md:p-8 space-y-6 max-h-[90vh] overflow-y-auto"
            >
              {/* Header */}
              <div className="flex justify-between items-start pb-4 border-b border-stone-100 dark:border-stone-850">
                <div className="space-y-1">
                  <span className="px-2 py-0.5 rounded font-mono text-[9px] font-bold bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-sky-400 uppercase">
                    ACTIVE ACADEMIC DRILL
                  </span>
                  <h3 className="font-serif text-xl font-black text-stone-900 dark:text-stone-50">
                    {activeDrill.title}
                  </h3>
                </div>
                <button 
                  onClick={() => setActiveDrill(null)}
                  className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-750 text-xs font-bold font-mono text-stone-700 dark:text-stone-200 transition cursor-pointer"
                >
                  ABANDON DRILL
                </button>
              </div>

              {!drillCompleted ? (
                <div className="space-y-6">
                  {/* Drill Information bar */}
                  <div className="grid grid-cols-3 gap-4 bg-stone-50 dark:bg-stone-950 p-3.5 rounded-2xl border border-stone-100 dark:border-stone-850 text-left">
                    <div className="space-y-0.5">
                      <span className="text-[9px] text-stone-400 font-mono uppercase block">Question Count</span>
                      <span className="text-xs font-bold text-stone-900 dark:text-stone-100">{activeDrill.questions} Tasks</span>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[9px] text-stone-400 font-mono uppercase block">Duration Limit</span>
                      <span className="text-xs font-bold text-stone-900 dark:text-stone-100">{activeDrill.timeLimit}</span>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[9px] text-stone-400 font-mono uppercase block">Accuracy weight</span>
                      <span className="text-xs font-bold text-stone-900 dark:text-stone-100">Academic Score</span>
                    </div>
                  </div>

                  {/* Simulated Questions List */}
                  <div className="space-y-5 py-2 max-h-[45vh] overflow-y-auto pr-2">
                    {Array.from({ length: activeDrill.questions }).map((_, idx) => (
                      <div key={idx} className="p-4 bg-stone-50/50 dark:bg-stone-950/10 border border-stone-100 dark:border-stone-850 rounded-2xl space-y-3">
                        <span className="text-xs font-bold text-stone-900 dark:text-stone-200 block">
                          Question {idx + 1}: Select the most cohesive term or target answer for the context.
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {["Option A (High-frequency Connector)", "Option B (Cohesive Synonymous Phrase)", "Option C (Logical Transition Particle)", "Option D (LEXICAL DISTRACTOR)"].map((opt, oIdx) => {
                            const optVal = `${idx}-${oIdx}`;
                            const isSelected = selectedAnswers[idx] === optVal;
                            return (
                              <button
                                key={oIdx}
                                onClick={() => handleSelectAnswer(idx, optVal)}
                                className={`px-4 py-2.5 rounded-xl border text-xs font-medium text-left transition cursor-pointer ${
                                  isSelected
                                    ? "bg-blue-600 text-white border-blue-600 dark:bg-blue-500"
                                    : "bg-white dark:bg-stone-900 border-stone-200/60 dark:border-stone-800 text-stone-750 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-950"
                                }`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Progress Indicator */}
                  <div className="space-y-2 pt-2">
                    <div className="flex justify-between items-baseline text-xs font-bold">
                      <span className="text-stone-500 dark:text-stone-400">Drill progress</span>
                      <span className="text-blue-600 dark:text-sky-400">{drillProgress}% Completed</span>
                    </div>
                    <div className="h-2 w-full bg-stone-100 dark:bg-stone-950 rounded-full overflow-hidden">
                      <div className="h-full rounded-full bg-blue-500 transition-all duration-300" style={{ width: `${drillProgress}%` }} />
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="pt-4 border-t border-stone-100 dark:border-stone-850 flex justify-end">
                    <button
                      onClick={handleSubmitDrill}
                      disabled={drillProgress < 100}
                      className={`px-5 py-2.5 rounded-xl text-xs font-bold tracking-wider transition ${
                        drillProgress === 100
                          ? "bg-blue-600 hover:bg-blue-700 text-white shadow-xs cursor-pointer"
                          : "bg-stone-100 text-stone-400 dark:bg-stone-850 dark:text-stone-600 cursor-not-allowed"
                      }`}
                    >
                      SUBMIT DRILL EVALUATION
                    </button>
                  </div>
                </div>
              ) : (
                // Success screen
                <div className="py-6 text-center space-y-5">
                  <div className="h-16 w-16 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center border border-emerald-500/20 mx-auto">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <div className="space-y-1.5">
                    <h4 className="font-serif text-2xl font-black text-stone-900 dark:text-stone-50">
                      Academic Drill Completed!
                    </h4>
                    <p className="text-xs text-stone-500 dark:text-stone-450 font-serif max-w-md mx-auto">
                      Excellent job! Your performance details have been processed by our evaluation engine. You answered {activeDrill.questions} questions correctly.
                    </p>
                  </div>
                  <div className="p-4 bg-emerald-500/5 rounded-2xl border border-emerald-500/20 max-w-sm mx-auto text-left space-y-2">
                    <div className="flex justify-between items-baseline text-xs font-bold">
                      <span className="text-stone-500">Estimated Accuracy:</span>
                      <span className="text-emerald-600">100% Accuracy</span>
                    </div>
                    <div className="flex justify-between items-baseline text-xs font-bold">
                      <span className="text-stone-500">IELTS Score Weight:</span>
                      <span className="text-emerald-600">Band 9.0 Rating</span>
                    </div>
                  </div>
                  <div className="pt-4 flex justify-center gap-3">
                    <button
                      onClick={() => handleStartDrill(activeDrill)}
                      className="px-4 py-2 bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-750 text-stone-700 dark:text-stone-200 rounded-xl text-xs font-bold transition"
                    >
                      TRY AGAIN
                    </button>
                    <button
                      onClick={() => setActiveDrill(null)}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition"
                    >
                      BACK TO DRILLS
                    </button>
                  </div>
                </div>
              )}

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= PRIMARY PAGE LOBBY VIEW ================= */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-stone-200/50 dark:border-stone-850">
        <div className="space-y-1.5">
          <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold tracking-widest bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-sky-400 uppercase leading-none">
            IELTS SKILLS DRILLS
          </span>
          <h2 className="font-serif text-2xl font-black text-stone-900 dark:text-stone-50 flex items-center gap-2">
            <HeaderIcon className="h-6 w-6 text-blue-600 dark:text-sky-400 shrink-0" />
            <span>{categoryKey.toUpperCase()} PRACTICE LAB</span>
          </h2>
        </div>
        <div className="flex items-center space-x-2 text-stone-400 text-xs">
          <Flame className="h-4 w-4 text-orange-500 shrink-0" />
          <span className="font-mono font-bold text-stone-600 dark:text-stone-400">Streak active: 5 days</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-4">
        {drills.map((drill) => (
          <div 
            key={drill.id} 
            className="bg-white dark:bg-stone-900 border border-stone-200/50 dark:border-stone-850/80 p-5 rounded-2xl shadow-3xs flex flex-col justify-between h-48 hover:border-blue-400/50 dark:hover:border-stone-700 transition duration-200 text-left"
          >
            <div className="space-y-2.5">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-mono font-bold text-blue-600 dark:text-sky-400 uppercase bg-blue-500/5 dark:bg-sky-400/5 px-2.5 py-0.5 rounded border border-blue-500/10 dark:border-sky-400/10">
                  {drill.type}
                </span>
                <span className={`text-[9px] font-mono font-extrabold uppercase px-2 py-0.5 rounded ${
                  drill.difficulty === "Easy" ? "bg-emerald-100/70 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400" :
                  drill.difficulty === "Medium" ? "bg-amber-100/70 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400" :
                  "bg-rose-100/70 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400"
                }`}>
                  {drill.difficulty}
                </span>
              </div>
              <h3 className="font-serif text-sm font-black text-stone-900 dark:text-stone-50 leading-snug">
                {drill.title}
              </h3>
              <p className="text-[11px] text-stone-500 dark:text-stone-400 font-serif leading-relaxed">
                {drill.desc}
              </p>
            </div>

            <div className="flex items-center justify-between border-t border-stone-100 dark:border-stone-850 pt-3 text-[10px] font-mono text-stone-500 font-bold">
              <div className="flex items-center space-x-3.5">
                <span className="flex items-center space-x-1.5">
                  <Clock className="h-3.5 w-3.5 text-stone-400" />
                  <span>{drill.timeLimit}</span>
                </span>
                <span className="flex items-center space-x-1.5">
                  <HelpCircle className="h-3.5 w-3.5 text-stone-400" />
                  <span>{drill.questions} Qs</span>
                </span>
              </div>
              <button 
                onClick={() => handleStartDrill(drill)}
                className="px-3.5 py-1.5 rounded-lg bg-stone-950 text-white hover:bg-blue-600 hover:text-white dark:bg-stone-800 dark:hover:bg-sky-500 text-[10px] font-mono font-bold uppercase transition flex items-center gap-1 cursor-pointer shadow-3xs"
              >
                <span>Launch Drill</span>
                <Play className="h-2.5 w-2.5 fill-current" />
              </button>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
