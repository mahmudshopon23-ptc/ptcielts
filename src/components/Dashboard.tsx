import React, { useState, useEffect } from "react";
import { checkIsAdmin } from "../utils/admin";
import SoftwareLogo from "./SoftwareLogo";
import { 
  BookOpen, 
  Award, 
  ChevronRight, 
  PenTool, 
  Volume2, 
  Mic, 
  Folder, 
  ArrowLeft, 
  GraduationCap, 
  Sparkles,
  User,
  Activity,
  Compass,
  Layers,
  ArrowRight,
  Sun,
  Moon,
  UploadCloud,
  Trash2,
  Maximize2,
  Minimize2,
  Bookmark,
  Shield,
  Lightbulb,
  Zap,
  FileCheck,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Mail,
  Phone,
  Coins,
  CreditCard,
  CheckCircle2,
  ArrowUpRight,
  Check,
  HelpCircle,
  LogOut,
  Clock,
  AlertTriangle,
  AlertCircle,
  // Added new icons
  Menu,
  X,
  Search,
  Bell,
  Home,
  ClipboardList,
  Target,
  TrendingUp,
  Calendar,
  ChevronDown,
  Download,
  CheckSquare,
  Camera,
  Upload,
  Image as ImageIcon,
  Edit3,
  RotateCcw,
  Play
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useSupabase } from "../context/SupabaseContext";
import { ProfileAvatarWithCrown, CrownIcon } from "./CrownBadge";

// Modular Reorganized Dashboard Components
import DashboardSidebar from "./DashboardSidebar";
import DashboardHome from "./DashboardHome";
import PracticeStation from "./PracticeStation";
import ReportsCenter from "./ReportsCenter";
import ResourcesCenter from "./ResourcesCenter";
import HelpCenter from "./HelpCenter";
import CommunityHub from "./CommunityHub";
import AcademyCourses from "./AcademyCourses";
import WeeklyLeaderboard from "./WeeklyLeaderboard";
import AdminPaymentPortal from "./AdminPaymentPortal";
import TopNavbar from "./TopNavbar";

const getMockTestTitle = (id: number): string => {
  const wordMap: Record<number, string> = {
    1: "Mock Test One",
    2: "Mock Test Two",
    3: "Mock Test Three",
    4: "Mock Test Four",
    5: "Mock Test Five",
    6: "Mock Test Six",
    7: "Mock Test Seven",
    8: "Mock Test Eight",
    9: "Mock Test Nine",
    10: "Mock Test Ten",
  };
  return wordMap[id] || `Mock Test ${id}`;
};

interface DashboardProps {
  candidateName: string;
  setCandidateName: (val: string) => void;
  onSelectModule: (module: "reading" | "writing" | "listening" | "speaking" | "submission-desk" | "full-mock" | "full-mock-results" | "full-mock-report", testId: number) => void;
  historicalScores: any[];
  totalHighlightsCount: number;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  selectedTestId: number;
  setSelectedTestId: (val: number) => void;
  isFullscreen: boolean;
  toggleFullscreen: () => void;
}

const foldersData = [
  {
    id: 1,
    testName: "MOCK TEST 1",
    title: "Mock Test 1",
    items: "40 EXAM ITEMS",
    desc: "Featuring comprehensive Academic Reading essays on Extreme Resilience, Comparative Archaeology, and Integrated Consciousness, alongside dynamic multi-curve line chart Writing summaries.",
    readDesc: "Review 40 questions across complex topics: Psychology of Resilience, Comparative Industrial Archaeology, and the Integrated Information Theory of Consciousness.",
    writeDesc: "Analyze complex global renewable energy statistics line charts (Task 1), or construct structural essays on AI Workforce automation impacts (Task 2).",
    listenDesc: "Activate the interactive audio panel. Study gap-fills on wilderness bookings and academic seminar timelines with auto-scripts.",
    speakDesc: "Practice with IELTS animated cues, structured speech templates, self-evaluation matrices, and an integrated vocal wave visualizer."
  },
  {
    id: 2,
    testName: "MOCK TEST 2",
    title: "Mock Test 2",
    items: "24 EXAM ITEMS",
    desc: "Featuring intricate vertical skyscrapers architecture and neurobiology Passage analyses, with cereal yield indices and celestial research funding Writing tasks.",
    readDesc: "Review 40 questions across complex topics: History of Frozen Food, Sky-high Vertical Cities engineering, and the Neurobiology of Memory.",
    writeDesc: "Analyze global agricultural cereal yield index charts (Task 1), or examine arguments surrounding astronomical space research investments (Task 2).",
    listenDesc: "Practice complex reservation listings and college registration schedules with sync transcription indicators.",
    speakDesc: "Engage in timed prompts covering local geographies, cognitive puzzles, and community structures under rigorous self-assessment guides."
  },
  {
    id: 3,
    testName: "MOCK TEST 3",
    title: "Mock Test 3",
    items: "40 EXAM ITEMS",
    desc: "Dive into the physics of Quantum Superconductors, the mechanisms of Epigenetics, and the historical geography of The Fertile Crescent.",
    readDesc: "Analyze advanced scientific prose on Superconductors, DNA methylation, and early Mesopotamian agricultural developments.",
    writeDesc: "Write about complex data graphs outlining molecular synthesis rates or argue the ethics of genetic editing in society.",
    listenDesc: "Listen to lectures on quantum state coherence and complete gap-fills, sentence matchings, and diagrams.",
    speakDesc: "Engage with IELTS interview questions concerning technological breakthroughs, heritage sites, and family heredity."
  },
  {
    id: 4,
    testName: "MOCK TEST 4",
    title: "Mock Test 4",
    items: "40 EXAM ITEMS",
    desc: "Investigate the Wardian Case botanical transport, Cognitive Science of animal tools, and the Psychology of Intellectual Humility.",
    readDesc: "A complete 3-passage IELTS practice test: Wardian Case history, Animal Tool cognition, and Intellectual Humility & Scientific Consensus.",
    writeDesc: "Draft formal compositions or analyze graphic flow charts outlining molecular and sociological variables.",
    listenDesc: "Interact with comprehensive gap-fills and multiple-choice matchings covering city suburbs, gym goals, natural fabric dyes, and sleepy lizard biology.",
    speakDesc: "Explore descriptive speech markers regarding scientific discoveries, personal habits, and community learning traditions."
  },
  {
    id: 5,
    testName: "MOCK TEST 5",
    title: "Mock Test 5",
    items: "40 EXAM ITEMS",
    desc: "Examine the Subterranean Stepwells of Western India, Cognitive Navigation in Marine Turtles, and the Psychology of Choice Architecture.",
    readDesc: "A complete 3-passage IELTS practice test: Subterranean Stepwells history, Marine Turtle geomagnetic imprinting, and Choice Architecture & Behavioral Nudging.",
    writeDesc: "Analyze demographic charts illustrating global urban planning models or discuss arguments on artificial intelligence in modern education.",
    listenDesc: "Complete standard note completion, gap-fills, and diagram markings detailing ecological research campaigns.",
    speakDesc: "Practice speech tasks evaluating urban microclimates, environmental preservation, and personal decision-making heuristics."
  },
  {
    id: 6,
    testName: "MOCK TEST 6",
    title: "Mock Test 6",
    items: "40 EXAM ITEMS",
    desc: "Investigate the Roman Aqueduct Engineering, Coral Reef Thermal Resilience, and Algorithmic Judicial Sentencing.",
    readDesc: "A complete 3-passage IELTS practice test: Roman Aqueducts hydraulic design, Coral Reef thermal tolerance, and Courtroom Algorithmic Risk Assessment.",
    writeDesc: "Analyze demographic charts illustrating global urban planning models or discuss arguments on artificial intelligence in modern education.",
    listenDesc: "Complete standard note completion, gap-fills, and diagram markings detailing ecological research campaigns.",
    speakDesc: "Practice speech tasks evaluating urban microclimates, environmental preservation, and personal decision-making heuristics."
  },
  {
    id: 7,
    testName: "MOCK TEST 7",
    title: "Mock Test 7",
    items: "40 EXAM ITEMS",
    desc: "Examine the Victorian Railway Network, Exoplanet Atmospheres and Biosignatures, and the Ethics of Climate Justice.",
    readDesc: "A complete 3-passage IELTS practice test loaded dynamically from Supabase: Victorian Railway network growth, Exoplanet transit spectroscopy, and Ethical dimensions of Climate Justice.",
    writeDesc: "Analyze demographic charts illustrating global urban planning models or discuss arguments on artificial intelligence in modern education.",
    listenDesc: "Complete standard note completion, gap-fills, and diagram markings detailing ecological research campaigns.",
    speakDesc: "Practice speech tasks evaluating urban microclimates, environmental preservation, and personal decision-making heuristics."
  },
  {
    id: 8,
    testName: "MOCK TEST 8",
    title: "Mock Test 8",
    items: "40 EXAM ITEMS",
    desc: "Examine the Invention of Photography, Human Migration Out of Africa, and Clinical Epistemic Injustice.",
    readDesc: "A complete 3-passage IELTS practice test loaded dynamically from Supabase: Invention of Photography, Human Migration Out of Africa, and Clinical Epistemic Injustice.",
    writeDesc: "Analyze demographic charts illustrating global urban planning models or discuss arguments on artificial intelligence in modern education.",
    listenDesc: "Complete standard note completion, gap-fills, and diagram markings detailing ecological research campaigns.",
    speakDesc: "Practice speech tasks evaluating urban microclimates, environmental preservation, and personal decision-making heuristics."
  },
  {
    id: 9,
    testName: "MOCK TEST 9",
    title: "Mock Test 9",
    items: "40 EXAM ITEMS",
    desc: "Investigate the Domestication of Fire, Measuring Intelligence Across the Animal Kingdom, and the Economics of Happiness.",
    readDesc: "A complete 3-passage IELTS practice test: The Domestication of Fire, Measuring Intelligence Across the Animal Kingdom, and The Economics of Happiness.",
    writeDesc: "Analyze demographic charts illustrating global urban planning models or discuss arguments on artificial intelligence in modern education.",
    listenDesc: "Complete standard note completion, gap-fills, and diagram markings detailing ecological research campaigns.",
    speakDesc: "Practice speech tasks evaluating urban microclimates, environmental preservation, and personal decision-making heuristics."
  },
  {
    id: 10,
    testName: "MOCK TEST 10",
    title: "Mock Test 10",
    items: "40 EXAM ITEMS",
    desc: "Dive into the Hidden Kingdom of Fungi, the Rise of Plant-Based Proteins, and the Neuroscience of Memory Consolidation.",
    readDesc: "A complete 3-passage IELTS practice test: Understanding Fungi, The Rise of Plant-Based Proteins, and The Neuroscience of Memory Consolidation.",
    writeDesc: "Analyze demographic charts illustrating global urban planning models or discuss arguments on artificial intelligence in modern education.",
    listenDesc: "Complete standard note completion, gap-fills, and diagram markings detailing ecological research campaigns.",
    speakDesc: "Practice speech tasks evaluating urban microclimates, environmental preservation, and personal decision-making heuristics."
  }
];

const listeningTestsList = [
  { id: 1, testName: "LISTENING TEST 1", listenDesc: "Practice gap-fills and multiple-choice matchings covering city suburbs, gym goals, natural fabric dyes, and sleepy lizard biology." },
  { id: 2, testName: "LISTENING TEST 2", listenDesc: "Advance your active listening skills with Section 1 to Section 4 exercises, tracking audio cues and filling complex charts." },
  { id: 3, testName: "LISTENING TEST 3", listenDesc: "Master map labeling, sentence completion, and multiple choice questions across various academic and real-world scenarios." },
  { id: 4, testName: "LISTENING TEST 4", listenDesc: "Practice advanced IELTS Listening skills including theater floor layout labeling, multiple choice, and detailed sentence completion." },
  { id: 5, testName: "LISTENING TEST 5", listenDesc: "Test your listening comprehension with coal mine map matching, visitor services sentence completion, and academic lecture notes analysis." },
  { id: 6, testName: "LISTENING TEST 6", listenDesc: "Practice advanced IELTS Listening skills including customer details form filling, local tour information, and educational student feedback discussions." },
  { id: 7, testName: "LISTENING TEST 7", listenDesc: "Practice key IELTS Listening skills including detailed name and registration spelling, multiple choice choices under peer discussion, and advanced academic note-taking completion." },
  { id: 8, testName: "LISTENING TEST 8", listenDesc: "Master advanced IELTS Listening tasks including hotel reservation detail completion, leisure activity guides, student essay review peer feedback, and deep academic study note-taking." },
  { id: 9, testName: "LISTENING TEST 9", listenDesc: "Challenge yourself with advanced university seminar discussions, dynamic research feedback loops, and complex flowcharts describing language migration patterns." },
  { id: 10, testName: "LISTENING TEST 10", listenDesc: "Prepare for the highest complexity IELTS Listening tasks: complex multi-speaker student debates, botanical conservation diagrams, and deep cognitive neurology lecture transcripts." }
];

const writingTestsList = [
  { id: 1, testName: "WRITING TEST 1", writeDesc: "Describe the visual data representing trends, proportions, and structures with precise details and high-frequency connectors." },
  { id: 2, testName: "WRITING TEST 2", writeDesc: "Summarise and contrast the main visual trends, outlining maximum/minimum figures and comparing categories." },
  { id: 3, testName: "WRITING TEST 3", writeDesc: "Analyze academic proportions and trends, comparing values across the visual illustration." },
  { id: 4, testName: "WRITING TEST 4", writeDesc: "Provide a comprehensive data overview, highlighting main characteristics and logical groupings." },
  { id: 5, testName: "WRITING TEST 5", writeDesc: "Construct an objective summary of structural features, utilizing precise vocabulary and comparisons." },
  { id: 6, testName: "WRITING TEST 6", writeDesc: "Review and report major trends within the visual illustration, making accurate relative comparisons." },
  { id: 7, testName: "WRITING TEST 7", writeDesc: "Examine key features of the visual representation, delivering a cohesive data report under 20 minutes." },
  { id: 8, testName: "WRITING TEST 8", writeDesc: "Outline major patterns in the visual illustration, focusing on coherence and lexically varied transitions." },
  { id: 9, testName: "WRITING TEST 9", writeDesc: "Conduct an academic data analysis, comparing maximum indices and selecting significant data points." },
  { id: 10, testName: "WRITING TEST 10", writeDesc: "Generate a detailed objective summary, establishing logical group descriptions of the visual details." }
];

const speakingTestsList = [
  { id: 1, testName: "SPEAKING TEST 1", speakDesc: "Parts 1, 2, and 3 interview on Work & Study, A Memorable Event, and Technological Impact on Society with Senior British Examiner." },
  { id: 2, testName: "SPEAKING TEST 2", speakDesc: "Navigate interview prompts on Hometown & Culture, An Influential Leader, and Economic Globalization with American Linguistics Evaluator." },
  { id: 3, testName: "SPEAKING TEST 3", speakDesc: "Master speaking prompts covering Leisure Activities, Environmental Conservation, and Renewable Energy Policies with Australian Examiner." },
  { id: 4, testName: "SPEAKING TEST 4", speakDesc: "Evaluate fluency on Hobbies & Routine, An Important Decision, and Artificial Intelligence & Ethics with Indian IELTS Board Lead." },
  { id: 5, testName: "SPEAKING TEST 5", speakDesc: "Engage in Part 1-3 prompts regarding Urban Microclimates, Heritage Architecture, and Sustainable City Planning." },
  { id: 6, testName: "SPEAKING TEST 6", speakDesc: "Practice structured cue cards on Travel & Geography, An Educational Journey, and Tourism Impact on Local Communities." },
  { id: 7, testName: "SPEAKING TEST 7", speakDesc: "Analyze abstract questions on Media & Communication, A Favorite Book, and Digital Information Overload." },
  { id: 8, testName: "SPEAKING TEST 8", speakDesc: "Test speech coherence on Sports & Fitness, A Memorable Competition, and Public Health Systems & Policy." },
  { id: 9, testName: "SPEAKING TEST 9", speakDesc: "Deliver structured Part 2 cue card speeches on Scientific Discoveries, A Modern Invention, and Space Exploration Ethics." },
  { id: 10, testName: "SPEAKING TEST 10", speakDesc: "Challenge yourself with Band 9 topics on Art & Creativity, A Person You Admire, and Philosophy of Human Happiness." }
];

export default function Dashboard({
  candidateName,
  setCandidateName,
  onSelectModule: onSelectModuleRaw,
  historicalScores,
  totalHighlightsCount,
  darkMode,
  setDarkMode,
  selectedTestId,
  setSelectedTestId,
  isFullscreen,
  toggleFullscreen,
}: DashboardProps) {
  const { 
    user, 
    signIn,
    signInWithEmail, 
    upgradeSubscription, 
    unlockFreeTest, 
    signOut,
    mobileNumber,
    setMobileNumber,
    targetBand,
    setTargetBand,
    examDate,
    setExamDate,
    candidateAvatar,
    setCandidateAvatar,
    equippedCrown
  } = useSupabase();

  const PRESET_AVATARS = [
    { name: "Academic Scholar", url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250" },
    { name: "High Achiever", url: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=250" },
    { name: "IELTS Graduate", url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=250" },
    { name: "Candidate Pro", url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=250" },
    { name: "Cambridge Scholar", url: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&q=80&w=250" },
    { name: "PTC IELTS Badge", url: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/WEB%20LOGO.jpg" },
  ];

  const handleAvatarFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("Please select an image smaller than 5MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setCandidateAvatar(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const userEmail = (user?.email || (typeof window !== "undefined" ? localStorage.getItem("ielts_candidate_email") : "") || "").toLowerCase();
  const isAdmin = checkIsAdmin(userEmail);

  const [pendingPaymentsCount, setPendingPaymentsCount] = useState<number>(0);

  useEffect(() => {
    let isMounted = true;
    const checkPendingPayments = async () => {
      try {
        const res = await fetch("/api/payments/manual-list");
        if (res.ok) {
          const data = await res.json();
          if (data.success && Array.isArray(data.payments)) {
            const pending = data.payments.filter((p: any) => p.status === "pending").length;
            if (isMounted) setPendingPaymentsCount(pending);
          }
        }
      } catch (e) {
        // quiet error
      }
    };

    if (isAdmin) {
      checkPendingPayments();
      const interval = setInterval(checkPendingPayments, 15000);
      return () => {
        isMounted = false;
        clearInterval(interval);
      };
    }
  }, [isAdmin]);

  // State to track if we have opened a folder and entered the "internal view"
  const [insideFolder, setInsideFolder] = useState<number | null>(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [activeTab, setActiveTab] = useState<"mock" | "listening" | "reading" | "writing">("mock");

  // 24-Hour Mock Test Session States
  const [showMock24hModal, setShowMock24hModal] = useState(false);
  const [pendingMockTarget, setPendingMockTarget] = useState<{
    module: "reading" | "writing" | "listening" | "speaking" | "submission-desk" | "full-mock" | "full-mock-results" | "full-mock-report";
    testId: number;
  } | null>(null);
  const [mockExpiredAlertTestId, setMockExpiredAlertTestId] = useState<number | null>(null);

  const getMock24hSessionInfo = (testId: number) => {
    if (typeof window === "undefined") return { status: "not_started", remainingHours: 24, remainingMins: 0 };
    const savedTimeStr = localStorage.getItem(`ielts_mock_session_start_${testId}`);
    if (!savedTimeStr) return { status: "not_started", remainingHours: 24, remainingMins: 0 };

    const startTime = parseInt(savedTimeStr, 10);
    const now = Date.now();
    const elapsedMs = now - startTime;
    const total24hMs = 24 * 60 * 60 * 1000;

    if (elapsedMs >= total24hMs) {
      return { status: "expired", remainingHours: 0, remainingMins: 0 };
    } else {
      const remainingMs = total24hMs - elapsedMs;
      const remainingHours = Math.floor(remainingMs / (1000 * 60 * 60));
      const remainingMins = Math.floor((remainingMs % (1000 * 60 * 60)) / (1000 * 60));
      return { status: "active", remainingHours, remainingMins };
    }
  };

  const handleStartModuleWith24hCheck = (
    module: "reading" | "writing" | "listening" | "speaking" | "submission-desk" | "full-mock" | "full-mock-results" | "full-mock-report",
    testId: number
  ) => {
    if (module === "submission-desk" || module === "full-mock-results" || module === "full-mock-report") {
      onSelectModuleRaw(module, testId);
      return;
    }

    // Individual tests (Listening, Reading, Writing, Speaking) start directly without 24h Full Mock sequence popup
    if (module !== "full-mock") {
      onSelectModuleRaw(module, testId);
      return;
    }

    const sessionInfo = getMock24hSessionInfo(testId);
    if (sessionInfo.status === "expired") {
      setMockExpiredAlertTestId(testId);
      return;
    }
    if (sessionInfo.status === "active") {
      onSelectModuleRaw(module, testId);
      return;
    }
    setPendingMockTarget({ module, testId });
    setShowMock24hModal(true);
  };

  const handleConfirm24hPermission = () => {
    if (pendingMockTarget) {
      localStorage.setItem(`ielts_mock_session_start_${pendingMockTarget.testId}`, Date.now().toString());
      setShowMock24hModal(false);
      onSelectModuleRaw(pendingMockTarget.module, pendingMockTarget.testId);
      setPendingMockTarget(null);
    }
  };

  // Reorganized SaaS Layout States
  const [activeNav, setActiveNav] = useState("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);

  // Score stats calculations
  const completedMocksCount = historicalScores.length;
  const averageBand = historicalScores.length > 0 
    ? (historicalScores.reduce((acc, score) => acc + (score.band_score || 0), 0) / historicalScores.length).toFixed(1) 
    : "0.0";

  const handleNavClick = (id: string) => {
    const targetId = (id === "home" || id === "dashboard") ? "dashboard" : id;
    setActiveNav(targetId);
    setInsideFolder(null);
    setMobileMenuOpen(false);

    // Auto-map sidebar views to activeTab so existing test lobbies continue to work perfectly!
    if (targetId === "mock_full") {
      setActiveTab("mock");
    } else if (targetId === "mock_listening") {
      setActiveTab("listening");
    } else if (targetId === "mock_reading") {
      setActiveTab("reading");
    } else if (targetId === "mock_writing") {
      setActiveTab("writing");
    }
  };

  // Premium, Payment & Auth states
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<{ id: string; name: string; price: number; duration: string } | null>(null);
  const [hoveredPlanId, setHoveredPlanId] = useState<string | null>(null);
  const [paymentStep, setPaymentStep] = useState<"methods" | "details" | "success" | "manual_bkash">("methods");
  const [paymentMethod, setPaymentMethod] = useState<"bkash" | "nagad" | "rocket" | "card">("bkash");
  const [mobileWalletNumber, setMobileWalletNumber] = useState("");
  const [paymentPin, setPaymentPin] = useState("");
  const [paymentError, setPaymentError] = useState("");
  const [paymentLoading, setPaymentLoading] = useState(false);

  // Manual bKash Payment System States
  const [txnId, setTxnId] = useState("");
  const [screenshotBase64, setScreenshotBase64] = useState<string | null>(null);
  const [copiedSuccess, setCopiedSuccess] = useState(false);
  const [isManualSubmitting, setIsManualSubmitting] = useState(false);
  const [manualSuccessDetail, setManualSuccessDetail] = useState<{ txn: string; planName: string; amount: number } | null>(null);

  // Developer Admin State
  const [devAdminMode, setDevAdminMode] = useState(false);
  const [adminPayments, setAdminPayments] = useState<any[]>([]);
  const [adminPaymentsLoading, setAdminPaymentsLoading] = useState(false);
  const [adminActionLoading, setAdminActionLoading] = useState<string | null>(null);
  const [adminMessage, setAdminMessage] = useState("");

  const [authEmail, setAuthEmail] = useState("");
  const [authName, setAuthName] = useState("");
  const [authMobile, setAuthMobile] = useState("");
  const [authTargetBand, setAuthTargetBand] = useState("7.5");
  const [authExamDate, setAuthExamDate] = useState("");
  const [authError, setAuthError] = useState("");
  const [authIsLoading, setAuthIsLoading] = useState(false);

  const handleGatedLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail.trim() || !authName.trim() || !authMobile.trim() || !authTargetBand || !authExamDate) {
      setAuthError("All registration fields are required to secure your student workspace.");
      return;
    }
    setAuthIsLoading(true);
    setAuthError("");
    try {
      await signInWithEmail(authEmail, authName, authMobile, authTargetBand, authExamDate);
    } catch (err: any) {
      const errMsg = err?.message || "";
      if (errMsg.includes("security purposes") || errMsg.includes("rate limit") || errMsg.includes("after")) {
        setAuthError("Auth rate limit exceeded: Please wait a moment before trying again.");
      } else {
        setAuthError(errMsg || "Verification failed. Please check your credentials.");
      }
    } finally {
      setAuthIsLoading(false);
    }
  };

  const [showFreeUnlockConfirmId, setShowFreeUnlockConfirmId] = useState<number | null>(null);
  const [unlockSuccessMessage, setUnlockSuccessMessage] = useState("");

  const [authSubTab, setAuthSubTab] = useState<"login" | "signup">("login");
  const [authModeTab, setAuthModeTab] = useState<"gmail" | "email" | "phone">("gmail");
  const [showGoogleChooser, setShowGoogleChooser] = useState(false);
  const [showCustomGoogleInput, setShowCustomGoogleInput] = useState(false);
  const [customGoogleEmail, setCustomGoogleEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [showAuthPassword, setShowAuthPassword] = useState(false);

  const handleSelectGoogleAccount = async (email: string, name: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const isAdminAcc = checkIsAdmin(cleanEmail);

    let effectivePassword = authPassword.trim();
    if (!isAdminAcc && (!effectivePassword || effectivePassword.length < 6)) {
      effectivePassword = "ptc_google_student_pass";
      setAuthPassword("ptc_google_student_pass");
    }

    setAuthIsLoading(true);
    setAuthError("");
    try {
      await signInWithEmail(email, name, undefined, undefined, undefined, effectivePassword, authSubTab === "signup");
      setUnlockSuccessMessage(isAdminAcc ? `Successfully logged in as Admin (${email})!` : `Successfully authenticated as Google Account (${email})!`);
      setShowAuthModal(false);
      setShowGoogleChooser(false);
      setTimeout(() => setUnlockSuccessMessage(""), 5000);
    } catch (err: any) {
      setAuthError(err?.message || "Failed to authenticate selected account.");
    } finally {
      setAuthIsLoading(false);
    }
  };

  const isPremium = isAdmin || Boolean(
    user?.subscriptionStatus && 
    user.subscriptionStatus !== "free" && 
    user.subscriptionStatus !== "Free" && 
    user.subscriptionStatus !== "none"
  );

  const checkIsTestCompleted = (moduleType: "full" | "listening" | "reading" | "writing" | "speaking", testId: number): boolean => {
    try {
      // 1. Check Full Mock score object for testId
      const fullMockRaw = localStorage.getItem(`ielts_full_mock_score_${testId}`);
      if (fullMockRaw) {
        const parsed = JSON.parse(fullMockRaw);
        if (moduleType === "full") {
          if (parsed.isFullyDone || parsed.overallBand || (parsed.listeningScore && parsed.readingScore && parsed.writingScore)) {
            return true;
          }
        } else if (moduleType === "listening") {
          if (parsed.listeningScore || parsed.listening) return true;
        } else if (moduleType === "reading") {
          if (parsed.readingScore || parsed.reading) return true;
        } else if (moduleType === "writing") {
          if (parsed.writingScore || parsed.writing) return true;
        }
      }

      // 2. Check writing submission key if module is writing
      if (moduleType === "writing") {
        const writingSub = localStorage.getItem(`ielts_writing_submission_${testId}`);
        if (writingSub) return true;
      }

      // 3. Check ielts_local_scores array
      const localScoresRaw = localStorage.getItem("ielts_local_scores");
      if (localScoresRaw) {
        const scoresArr = JSON.parse(localScoresRaw);
        if (Array.isArray(scoresArr)) {
          const found = scoresArr.some((s: any) => {
            if (!s || !s.testName) return false;
            const name = String(s.testName).toLowerCase();
            
            if (moduleType === "full") {
              return name.includes("full mock") && (name.includes(`#${testId}`) || name.includes(`test ${testId}`) || name.includes(`pack ${testId}`));
            } else if (moduleType === "listening") {
              return name.includes("listening") && (name.includes(`${testId}`) || name.includes(`#${testId}`));
            } else if (moduleType === "reading") {
              return name.includes("reading") && (name.includes(`${testId}`) || name.includes(`#${testId}`));
            } else if (moduleType === "writing") {
              return name.includes("writing") && (name.includes(`${testId}`) || name.includes(`#${testId}`));
            } else if (moduleType === "speaking") {
              return name.includes("speaking") && (name.includes(`${testId}`) || name.includes(`#${testId}`));
            }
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

  const isFolderUnlocked = (folderId: number) => {
    // Before logging in (guest/unauthenticated), tests are locked!
    if (!user || user.isAnonymous) {
      return false;
    }
    // After logging in, tests are unlocked!
    return true;
  };

  const onSelectModule = (module: "reading" | "writing" | "listening" | "speaking" | "submission-desk" | "full-mock" | "full-mock-results" | "full-mock-report", testId: number) => {
    if (!user || user.isAnonymous) {
      setAuthError("Students must log in to access mock tests. Please login or sign up to unlock!");
      setShowAuthModal(true);
      return;
    }
    handleStartModuleWith24hCheck(module, testId);
  };

  const renderCardStatusBadge = (moduleType: "full" | "listening" | "reading" | "writing" | "speaking", testId: number) => {
    const isLoggedIn = Boolean(user && !user.isAnonymous);
    if (!isLoggedIn) {
      return (
        <span className="text-[9px] font-mono font-extrabold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-2.5 py-0.5 rounded border border-amber-300/60 dark:border-amber-800 flex items-center gap-1">
          <Lock className="h-3 w-3 text-amber-500" />
          <span>LOCKED</span>
        </span>
      );
    }

    const isCompleted = checkIsTestCompleted(moduleType, testId);
    if (isCompleted) {
      return (
        <span className="text-[9px] font-mono font-extrabold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/80 px-2.5 py-0.5 rounded border border-emerald-300 dark:border-emerald-800 flex items-center gap-1 shadow-2xs">
          <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 stroke-[3]" />
          <span>DONE</span>
        </span>
      );
    }

    return (
      <span className="text-[9px] font-mono font-extrabold text-emerald-600 dark:text-emerald-450 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-0.5 rounded border border-emerald-200/20 flex items-center gap-1">
        <Unlock className="h-3 w-3 text-emerald-500" />
        <span>UNLOCKED</span>
      </span>
    );
  };

  const renderCardMainIcon = (moduleType: "full" | "listening" | "reading" | "writing" | "speaking", testId: number) => {
    const isLoggedIn = Boolean(user && !user.isAnonymous);
    if (!isLoggedIn) {
      return <Lock className="h-5 w-5 text-amber-500 stroke-[2]" />;
    }

    const isCompleted = checkIsTestCompleted(moduleType, testId);
    if (isCompleted) {
      return <CheckCircle2 className="h-5 w-5 text-emerald-500 stroke-[2.5]" />;
    }

    return <Unlock className="h-5 w-5 text-emerald-500 stroke-[2]" />;
  };

  const renderCardActionButton = (moduleType: "full" | "listening" | "reading" | "writing" | "speaking", testId: number, onClick: () => void) => {
    const isLoggedIn = Boolean(user && !user.isAnonymous);
    if (!isLoggedIn) {
      return (
        <button
          onClick={onClick}
          className="inline-flex items-center justify-center space-x-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 text-xs font-bold transition shadow-2xs cursor-pointer uppercase tracking-wider font-mono text-[9px]"
        >
          <Lock className="h-3.5 w-3.5 text-stone-950" />
          <span>LOCKED - LOGIN TO UNLOCK</span>
        </button>
      );
    }

    const isCompleted = checkIsTestCompleted(moduleType, testId);
    if (isCompleted) {
      return (
        <button
          onClick={onClick}
          className="inline-flex items-center justify-center space-x-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-2xs cursor-pointer uppercase tracking-wider font-mono text-[9px]"
        >
          <Check className="h-3.5 w-3.5 text-white stroke-[3]" />
          <span>DONE (COMPLETED)</span>
        </button>
      );
    }

    return (
      <button
        onClick={onClick}
        className="inline-flex items-center justify-center space-x-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold transition shadow-3xs cursor-pointer uppercase tracking-wider font-mono text-[9px]"
      >
        <span>ENTER DESK</span>
        <ChevronRight className="h-3.5 w-3.5" />
      </button>
    );
  };

  const renderSpeakingTestsLobby = () => {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-4 text-left">
        {foldersData.map((test) => {
          const unlocked = isFolderUnlocked(test.id);
          return (
            <div 
              key={test.id} 
              className="bg-white dark:bg-stone-900 border border-stone-200/50 dark:border-stone-850 p-5 rounded-2xl shadow-3xs flex flex-col justify-between h-48 hover:border-rose-400/50 dark:hover:border-stone-750 transition duration-200"
            >
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-mono font-bold text-rose-600 dark:text-rose-400 uppercase bg-rose-500/5 px-2.5 py-0.5 rounded border border-rose-500/10">
                    SPEAKING MOCK
                  </span>
                  {!unlocked && (
                    <span className="flex items-center gap-1 text-[8px] font-mono font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 px-1.5 py-0.5 rounded border border-amber-500/20">
                      <Lock className="h-2 w-2" /> PREMIUM
                    </span>
                  )}
                </div>
                <h3 className="font-serif text-sm font-bold text-stone-900 dark:text-stone-50 leading-snug">
                  Mock Test {test.id} - Speaking Interview
                </h3>
                <p className="text-[11px] text-stone-500 dark:text-stone-400 font-serif leading-relaxed">
                  {test.speakDesc || "Practice speaking and recording task evaluations for extreme resilience, microclimates, or decision-making."}
                </p>
              </div>

              <div className="border-t border-stone-100 dark:border-stone-850 pt-3 flex items-center justify-between text-[10px] font-mono text-stone-500 font-bold">
                <span>Duration: 11-14 Mins</span>
                <button 
                  onClick={() => onSelectModule("speaking", test.id)}
                  className="px-3.5 py-1.5 rounded-lg bg-stone-950 text-white hover:bg-rose-600 hover:text-white dark:bg-stone-800 dark:hover:bg-rose-600 text-[10px] font-mono font-bold uppercase transition flex items-center gap-1 cursor-pointer"
                >
                  <span>Enter Desk</span>
                  <ChevronRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  // Filter modules/test questions text depending on selected folder
  const currentFolderId = insideFolder || selectedTestId;
  const currentFolder = foldersData.find(f => f.id === currentFolderId) || foldersData[0];

  // Floating background orb configuration for beautiful organic animation
  const orbVariants = {
    animate1: {
      x: [0, 40, -20, 0],
      y: [0, -60, 40, 0],
      scale: [1, 1.15, 0.9, 1],
      transition: {
        duration: 18,
        repeat: Infinity,
        ease: "easeInOut"
      }
    },
    animate2: {
      x: [0, -50, 30, 0],
      y: [0, 50, -30, 0],
      scale: [1, 0.85, 1.1, 1],
      transition: {
        duration: 22,
        repeat: Infinity,
        ease: "easeInOut"
      }
    },
    animate3: {
      x: [0, 30, -40, 0],
      y: [0, 40, 50, 0],
      scale: [1, 1.2, 0.8, 1],
      transition: {
        duration: 25,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  };

  return (
    <div className="bg-[#F8F9FC] dark:bg-[#0B0C10] h-screen font-sans flex text-left transition-colors duration-500 relative overflow-hidden selection:bg-blue-100 selection:text-blue-900 dark:selection:bg-blue-950 dark:selection:text-blue-300" id="dashboard-saas-layout">
      
      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-40 lg:hidden flex">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-stone-950/60 backdrop-blur-xs" 
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.aside 
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 180 }}
              className="relative w-72 bg-white dark:bg-stone-900 h-full flex flex-col justify-between z-10"
            >
              <DashboardSidebar 
                activeNav={activeNav}
                onNavClick={handleNavClick}
                candidateName={candidateName}
                averageBand={averageBand}
                isPremium={isPremium}
                onSignOut={signOut}
                onProfileClick={() => {
                  setShowProfileModal(true);
                  setMobileMenuOpen(false);
                }}
                isAdmin={isAdmin}
              />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Workspace Frame */}
      <main className="flex-1 min-w-0 flex flex-col h-screen relative overflow-y-auto">
        
        {/* Premium Sticky Top Navigation Header matching screenshot */}
        <TopNavbar
          activeNav={activeNav}
          onNavClick={handleNavClick}
          onSelectModule={onSelectModule}
          onOpenAuthModal={() => setShowAuthModal(true)}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          isFullscreen={isFullscreen}
          toggleFullscreen={toggleFullscreen}
          isAdmin={isAdmin}
          pendingPaymentsCount={pendingPaymentsCount}
        />

        {/* Content View Routing Area */}
        <div className="p-6 md:p-8 space-y-8 flex-1">
          {unlockSuccessMessage && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 bg-emerald-50 dark:bg-emerald-950/25 border border-emerald-100 dark:border-emerald-900/30 rounded-2xl flex items-center space-x-3 text-xs text-emerald-800 dark:text-emerald-400 font-semibold font-sans shadow-xs relative z-10 text-left"
            >
              <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
              <span className="flex-1">{unlockSuccessMessage}</span>
            </motion.div>
          )}

          {/* 1. Dashboard Master Home */}
          {(activeNav === "dashboard" || activeNav === "home") && (
            <DashboardHome 
              candidateName={candidateName}
              historicalScores={historicalScores}
              totalHighlightsCount={totalHighlightsCount}
              averageBand={averageBand}
              mobileNumber={mobileNumber}
              targetBand={targetBand}
              examDate={examDate}
              onNavClick={handleNavClick}
              onSelectModule={onSelectModule}
              isPremium={isPremium}
              onOpenAuthModal={() => setShowAuthModal(true)}
              onUpgradeClick={() => {
                setSelectedPlan({ id: "premium_1_month_499", name: "1 Month Standard Pass", price: 499, duration: "30 Days Access" });
                setPaymentStep("methods");
                setShowPaymentModal(true);
              }}
            />
          )}

          {/* 2. Drill Practices */}
          {activeNav.startsWith("practice_") && (
            <PracticeStation 
              activeNav={activeNav} 
              isPremium={isPremium}
              onUpgradeClick={() => {
                setSelectedPlan({ id: "premium_1_month_499", name: "1 Month Standard Pass", price: 499, duration: "30 Days Access" });
                setPaymentStep("methods");
                setShowPaymentModal(true);
              }}
            />
          )}

          {/* 3. Performance Analytics & History Reports */}
          {activeNav.startsWith("reports_") && (
            <ReportsCenter 
              activeNav={activeNav}
              historicalScores={historicalScores}
              totalHighlightsCount={totalHighlightsCount}
              onViewFullMockReport={(testId) => onSelectModule("full-mock-results", testId)}
              onNavClick={handleNavClick}
            />
          )}

          {/* 4. Downloadable Study PDF Handouts & Academic Guides */}
          {activeNav.startsWith("resources_") && (
            <ResourcesCenter 
              activeNav={activeNav}
              isPremium={isPremium}
              onUpgradeClick={() => {
                setSelectedPlan({ id: "premium_1_month_499", name: "1 Month Standard Pass", price: 499, duration: "30 Days Access" });
                setPaymentStep("methods");
                setShowPaymentModal(true);
              }}
            />
          )}

          {/* 5. Personal Milestones, Help FAQs & Settings */}
          {(activeNav === "achievements" || activeNav === "settings" || activeNav === "help") && (
            <HelpCenter 
              activeNav={activeNav}
              candidateName={candidateName}
              setCandidateName={setCandidateName}
              darkMode={darkMode}
              setDarkMode={setDarkMode}
              isPremium={isPremium}
              averageBand={averageBand}
              historicalScoresCount={completedMocksCount}
            />
          )}

          {/* 6. Online Discord-like Student Community */}
          {activeNav === "community" && (
            <CommunityHub 
              candidateName={candidateName}
              candidateAvatar={candidateAvatar}
              setCandidateAvatar={setCandidateAvatar}
              candidateEmail={user?.email || "guest@ptcielts.com"}
              isPremium={isPremium}
              onOpenProfile={() => setShowProfileModal(true)}
              onUpgradeClick={() => {
                setSelectedPlan({ id: "premium_1_month_499", name: "1 Month Standard Pass", price: 499, duration: "30 Days Access" });
                setPaymentStep("methods");
                setShowPaymentModal(true);
              }}
            />
          )}

          {/* 7. Weekly Scholar Leaderboard */}
          {activeNav === "leaderboard" && (
            <WeeklyLeaderboard 
              candidateName={candidateName}
              candidateAvatar={candidateAvatar}
              targetBand={targetBand}
              equippedCrown={equippedCrown}
              historicalScores={historicalScores}
              onNavClick={handleNavClick}
              onSelectModule={(module, testId) => onSelectModule(module, testId)}
            />
          )}

          {/* 8. Academy Courses and Topic Demand Upvotes */}
          {activeNav === "courses" && (
            <AcademyCourses 
              candidateName={candidateName}
              candidateEmail={user?.email || "guest@ptcielts.com"}
              isPremium={isPremium}
              onUpgradeClick={() => {
                setSelectedPlan({ id: "premium_1_month_499", name: "1 Month Standard Pass", price: 499, duration: "30 Days Access" });
                setPaymentStep("methods");
                setShowPaymentModal(true);
              }}
            />
          )}

          {/* Platform Administration Payment Verification Portal */}
          {activeNav === "admin_payments" && isAdmin && (
            <AdminPaymentPortal />
          )}

          {/* 7. Lobbies content wrappers */}
          {(activeNav === "mock_full" || activeNav === "mock_listening" || activeNav === "mock_reading" || activeNav === "mock_writing" || activeNav === "mock_speaking") && (
            <>
              {/* ================= GUEST BANNER (WHEN NOT LOGGED IN & AT LOBBY ROOT) ================= */}
              {insideFolder === null && (!user || user.isAnonymous) && (
                <motion.div 
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className="relative overflow-hidden bg-gradient-to-br from-[#001026] via-[#001f42] to-[#003875] text-white rounded-3xl p-6 md:p-8 border border-blue-900/80 shadow-2xl flex flex-col lg:flex-row justify-between items-stretch gap-6"
                >
                  <div className="absolute inset-0 pointer-events-none opacity-20 mix-blend-overlay">
                    <img 
                      src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1600&auto=format&fit=crop" 
                      alt="IELTS Study Room Backdrop" 
                      className="w-full h-full object-cover object-center"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="relative z-10 space-y-4 max-w-xl text-left flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold tracking-widest bg-amber-400 text-stone-950 uppercase shadow-xs flex items-center gap-1">
                          <Sparkles className="h-3 w-3 animate-spin-slow" />
                          <span>Limited Free Access</span>
                        </span>
                        <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold tracking-widest bg-blue-900/80 text-blue-100 uppercase border border-blue-700/60 backdrop-blur-md">
                          Verified IELTS Candidate Portal
                        </span>
                      </div>
                      <h1 className="font-serif text-2xl md:text-3.5xl font-black leading-tight tracking-tight text-white drop-shadow-sm">
                        Unlock 1 Free Full Academic Mock Test
                      </h1>
                      <p className="text-xs text-blue-100/90 font-serif leading-relaxed">
                        Welcome! Practice in an authentic computer-delivered IELTS environment. Please login or sign up to access your full candidate workspace.
                      </p>
                    </div>
                    <div className="pt-2 flex flex-wrap items-center gap-3">
                      <button 
                        onClick={() => setShowAuthModal(true)} 
                        className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 text-xs font-black transition shadow-lg flex items-center space-x-2 cursor-pointer uppercase tracking-wider font-mono"
                      >
                        <User className="h-4 w-4" />
                        <span>Login or Sign Up</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

        {/* ================= DYNAMIC DIRECT-ROUTED MOCK LOBBIES ================= */}
        <AnimatePresence mode="wait">
          {insideFolder === null ? (
            
            /* ================= OUTER LOBBY: INDEPENDENT SECTIONS ================= */
            activeNav === "mock_full" ? (
              <motion.div
                key="folders-selection-lobby"
                initial={{ opacity: 0, scale: 0.99 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.99 }}
                transition={{ duration: 0.3 }}
                className="space-y-6 text-left"
              >
                <div className="flex items-center space-x-2">
                  <div className="p-1 rounded-md bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-450">
                    <Layers className="h-4.5 w-4.5" />
                  </div>
                  <span className="text-xs font-bold font-mono text-blue-950/70 dark:text-stone-400 uppercase tracking-widest block">
                    Select Practice Pack folder (Full Mocks)
                  </span>
                </div>

                {/* Grid of Folders */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                  {foldersData.map((folder, idx) => {
                    return (
                      <motion.div
                        key={folder.id}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, delay: Math.min(0.3, idx * 0.04) }}
                        whileHover={{ y: -6, scale: 1.01 }}
                        onClick={() => {
                          setSelectedTestId(folder.id);
                          setInsideFolder(folder.id);
                        }}
                        className="relative group cursor-pointer w-full text-left"
                        id={`folder-card-${folder.id}`}
                      >
                        {/* Folder Tab structure decoration */}
                        <div className="absolute -top-3 left-6 h-4 w-32 bg-white dark:bg-stone-900 border-t border-l border-r border-blue-100 dark:border-stone-800 rounded-t-lg z-10 flex items-center px-3 shadow-3xs transition-colors duration-300 group-hover:bg-blue-50 dark:group-hover:bg-stone-850">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400 mr-2 animate-pulse"></span>
                          <span className="text-[8px] font-mono font-black uppercase tracking-wider text-blue-700 dark:text-sky-300 truncate">
                            {folder.testName}
                          </span>
                        </div>

                        {/* Folder Main Body */}
                        <div className="bg-white dark:bg-stone-900 border border-blue-100 dark:border-stone-800/80 rounded-2xl rounded-tl-none p-6 pt-7 shadow-xs hover:shadow-lg hover:border-blue-300 dark:hover:border-stone-700 transition-all duration-350 relative overflow-hidden flex flex-col justify-between h-56">
                          {/* Glowing bottom gradient */}
                          <div className="absolute -bottom-10 -right-10 h-28 w-28 bg-blue-500/5 rounded-full blur-2xl group-hover:bg-blue-500/10 transition-colors duration-300"></div>

                          <div className="relative z-10 flex justify-between items-start">
                            <div className="h-12 w-12 rounded-xl bg-blue-50 dark:bg-stone-850/60 text-blue-600 dark:text-blue-450 flex items-center justify-center border border-blue-100/50 dark:border-stone-800 transition-transform duration-300 group-hover:scale-105">
                              {renderCardMainIcon("full", folder.id)}
                            </div>
                            <div className="flex items-center space-x-1.5">
                              {renderCardStatusBadge("full", folder.id)}
                              <span className="text-[9px] font-mono font-black text-blue-800 dark:text-blue-300 bg-blue-50/80 dark:bg-blue-950/50 px-3 py-1 rounded-full border border-blue-100/30">
                                {folder.items}
                              </span>
                            </div>
                          </div>

                          <div className="relative z-10 space-y-2 mt-4">
                            <h4 className="font-serif font-black text-base text-blue-950 dark:text-stone-100 tracking-tight flex items-center gap-1.5 group-hover:text-blue-700 dark:group-hover:text-sky-400 transition-colors">
                              <span>{folder.title}</span>
                              <ArrowRight className="h-4.5 w-4.5 text-blue-400 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
                            </h4>
                            <p className="text-xs text-blue-850/60 dark:text-stone-400 font-serif leading-relaxed line-clamp-2">
                              {folder.desc}
                            </p>
                          </div>

                          <div className="relative z-10 pt-3 border-t border-blue-100/60 dark:border-stone-800 flex justify-end">
                            {renderCardActionButton("full", folder.id, () => {
                              setSelectedTestId(folder.id);
                              if (checkIsTestCompleted("full", folder.id)) {
                                onSelectModule("full-mock-results", folder.id);
                              } else {
                                setInsideFolder(folder.id);
                              }
                            })}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Decorative design feature callout */}
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.35 }}
                  className="p-5 bg-blue-50/30 dark:bg-stone-900/40 border border-blue-100/60 dark:border-stone-850 rounded-2xl flex items-start space-x-3.5"
                >
                  <div className="p-1 rounded-md bg-blue-100/60 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400">
                    <Sparkles className="h-4.5 w-4.5" />
                  </div>
                  <p className="text-xs text-blue-950/70 dark:text-stone-400 leading-relaxed font-serif">
                    <strong>Intelligent Layout Guide:</strong> Each folder represents a fully encapsulated mock exam structure conforming to British Council & IDP parameters. Choose a folder above to unpack the localized listening tape desk, examiners' speech consoles, essay boxes, and text parsers.
                  </p>
                </motion.div>
              </motion.div>
            ) : activeNav === "mock_listening" ? (
              /* ================= LISTENING LOBBY ================= */
              <motion.div
                key="listening-test-lobby"
                initial={{ opacity: 0, scale: 0.99 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.99 }}
                transition={{ duration: 0.3 }}
                className="space-y-6 text-left"
              >
                <div className="flex items-center space-x-2">
                  <div className="p-1 rounded-md bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-450">
                    <Volume2 className="h-4.5 w-4.5" />
                  </div>
                  <span className="text-xs font-bold font-mono text-blue-950/70 dark:text-stone-400 uppercase tracking-widest block">
                    Listening Test (10 Active Tests)
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {listeningTestsList.map((test, idx) => {
                    return (
                      <motion.div
                        key={`listening-card-${test.id}`}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, delay: Math.min(0.3, idx * 0.04) }}
                        whileHover={{ y: -4, scale: 1.005 }}
                        className="bg-white dark:bg-stone-900 border border-blue-100 dark:border-stone-800/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between hover:shadow-md hover:border-blue-300 dark:hover:border-stone-700 transition-all duration-300 relative group h-64 text-left"
                      >
                        <div className="absolute top-0 right-0 h-24 w-24 bg-gradient-to-bl from-blue-500/5 to-transparent rounded-full blur-2xl group-hover:scale-125 transition-transform pointer-events-none"></div>

                        <div className="space-y-3 relative z-10">
                          <div className="flex justify-between items-center">
                            <span className="text-[9px] font-mono font-black uppercase tracking-wider text-blue-700 dark:text-sky-300">
                              {test.testName}
                            </span>
                            {renderCardStatusBadge("listening", test.id)}
                          </div>

                          <div>
                            <h4 className="font-serif font-black text-base text-blue-950 dark:text-stone-100">
                              Listening Test {test.id}
                            </h4>
                            <p className="text-xs text-blue-850/60 dark:text-stone-400 font-serif leading-relaxed mt-2 line-clamp-3">
                              {test.listenDesc}
                            </p>
                          </div>
                        </div>

                        <div className="relative z-10 pt-2 flex items-center justify-between border-t border-blue-50/50 dark:border-stone-850 pt-4 mt-auto">
                          <span className="text-[10px] font-mono text-stone-500">
                            Duration: 40 Mins
                          </span>
                          {renderCardActionButton("listening", test.id, () => onSelectModule("listening", test.id))}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>
            ) : activeNav === "mock_reading" ? (
              /* ================= READING LOBBY ================= */
              <motion.div
                key="reading-test-lobby"
                initial={{ opacity: 0, scale: 0.99 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.99 }}
                transition={{ duration: 0.3 }}
                className="space-y-6 text-left"
              >
                <div className="flex items-center space-x-2">
                  <div className="p-1 rounded-md bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-450">
                    <BookOpen className="h-4.5 w-4.5" />
                  </div>
                  <span className="text-xs font-bold font-mono text-blue-950/70 dark:text-stone-400 uppercase tracking-widest block">
                    Reading Test Folder (10 Mock Tests)
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {foldersData.map((folder, idx) => {
                    return (
                      <motion.div
                        key={`reading-card-${folder.id}`}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, delay: Math.min(0.3, idx * 0.04) }}
                        whileHover={{ y: -4, scale: 1.005 }}
                        className="bg-white dark:bg-stone-900 border border-blue-100 dark:border-stone-800/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between hover:shadow-md hover:border-blue-300 dark:hover:border-stone-700 transition-all duration-300 relative group h-64 text-left"
                      >
                        <div className="absolute top-0 right-0 h-24 w-24 bg-gradient-to-bl from-blue-500/5 to-transparent rounded-full blur-2xl group-hover:scale-125 transition-transform pointer-events-none"></div>

                        <div className="space-y-3 relative z-10">
                          <div className="flex justify-between items-center">
                            <span className="text-[9px] font-mono font-black uppercase tracking-wider text-blue-700 dark:text-sky-300">
                              {folder.testName}
                            </span>
                            {renderCardStatusBadge("reading", folder.id)}
                          </div>

                          <div>
                            <h4 className="font-serif font-black text-base text-blue-950 dark:text-stone-100">
                              Reading Test {folder.id}
                            </h4>
                            <p className="text-xs text-blue-850/60 dark:text-stone-400 font-serif leading-relaxed mt-2 line-clamp-3">
                              {folder.readDesc}
                            </p>
                          </div>
                        </div>

                        <div className="relative z-10 pt-2 flex items-center justify-between border-t border-blue-50/50 dark:border-stone-850 pt-4 mt-auto">
                          <span className="text-[10px] font-mono text-stone-500">
                            Duration: 60 Mins
                          </span>
                          {renderCardActionButton("reading", folder.id, () => onSelectModule("reading", folder.id))}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>
            ) : activeNav === "mock_writing" ? (
              /* ================= WRITING LOBBY ================= */
              <motion.div
                key="writing-test-lobby"
                initial={{ opacity: 0, scale: 0.99 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.99 }}
                transition={{ duration: 0.3 }}
                className="space-y-6 text-left"
              >
                <div className="flex items-center space-x-2">
                  <div className="p-1 rounded-md bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-450">
                    <PenTool className="h-4.5 w-4.5" />
                  </div>
                  <span className="text-xs font-bold font-mono text-blue-950/70 dark:text-stone-400 uppercase tracking-widest block">
                    Writing Test (10 Active Tests)
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {writingTestsList.map((test, idx) => {
                    return (
                      <motion.div
                        key={`writing-card-${test.id}`}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, delay: Math.min(0.3, idx * 0.04) }}
                        whileHover={{ y: -4, scale: 1.005 }}
                        className="bg-white dark:bg-stone-900 border border-blue-100 dark:border-stone-800/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between hover:shadow-md hover:border-blue-300 dark:hover:border-stone-700 transition-all duration-300 relative group h-64 text-left"
                      >
                        <div className="absolute top-0 right-0 h-24 w-24 bg-gradient-to-bl from-blue-500/5 to-transparent rounded-full blur-2xl group-hover:scale-125 transition-transform pointer-events-none"></div>

                        <div className="space-y-3 relative z-10">
                          <div className="flex justify-between items-center">
                            <span className="text-[9px] font-mono font-black uppercase tracking-wider text-blue-700 dark:text-sky-300">
                              {test.testName}
                            </span>
                            {renderCardStatusBadge("writing", test.id)}
                          </div>

                          <div>
                            <h4 className="font-serif font-black text-base text-blue-950 dark:text-stone-100">
                              Writing Test {test.id}
                            </h4>
                            <p className="text-xs text-blue-850/60 dark:text-stone-400 font-serif leading-relaxed mt-2 line-clamp-3">
                              {test.writeDesc}
                            </p>
                          </div>
                        </div>

                        <div className="relative z-10 pt-2 flex items-center justify-between border-t border-blue-50/50 dark:border-stone-850 pt-4 mt-auto">
                          <span className="text-[10px] font-mono text-stone-500">
                            Duration: 60 Mins
                          </span>
                          {renderCardActionButton("writing", test.id, () => onSelectModule("writing", test.id))}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>
            ) : (
              /* ================= SPEAKING LOBBY ================= */
              <motion.div
                key="speaking-test-lobby"
                initial={{ opacity: 0, scale: 0.99 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.99 }}
                transition={{ duration: 0.3 }}
                className="space-y-6 text-left"
              >
                <div className="flex items-center space-x-2">
                  <div className="p-1 rounded-md bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400">
                    <Mic className="h-4.5 w-4.5" />
                  </div>
                  <span className="text-xs font-bold font-mono text-blue-950/70 dark:text-stone-400 uppercase tracking-widest block">
                    Speaking Test (10 Active Tests)
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {speakingTestsList.map((test, idx) => {
                    return (
                      <motion.div
                        key={`speaking-card-${test.id}`}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, delay: Math.min(0.3, idx * 0.04) }}
                        whileHover={{ y: -4, scale: 1.005 }}
                        className="bg-white dark:bg-stone-900 border border-blue-100 dark:border-stone-800/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between hover:shadow-md hover:border-rose-300 dark:hover:border-stone-700 transition-all duration-300 relative group h-64 text-left"
                      >
                        <div className="absolute top-0 right-0 h-24 w-24 bg-gradient-to-bl from-rose-500/5 to-transparent rounded-full blur-2xl group-hover:scale-125 transition-transform pointer-events-none"></div>

                        <div className="space-y-3 relative z-10">
                          <div className="flex justify-between items-center">
                            <span className="text-[9px] font-mono font-black uppercase tracking-wider text-rose-600 dark:text-rose-400">
                              {test.testName}
                            </span>
                            {renderCardStatusBadge("speaking", test.id)}
                          </div>

                          <div>
                            <h4 className="font-serif font-black text-base text-blue-950 dark:text-stone-100">
                              Speaking Test {test.id}
                            </h4>
                            <p className="text-xs text-blue-850/60 dark:text-stone-400 font-serif leading-relaxed mt-2 line-clamp-3">
                              {test.speakDesc}
                            </p>
                          </div>
                        </div>

                        <div className="relative z-10 pt-2 flex items-center justify-between border-t border-blue-50/50 dark:border-stone-850 pt-4 mt-auto">
                          <span className="text-[10px] font-mono text-stone-500">
                            Duration: 11-14 Mins
                          </span>
                          {renderCardActionButton("speaking", test.id, () => onSelectModule("speaking", test.id))}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>
            )
          ) : (
            
            /* ================= INTERNAL VIEW: DETAILED MODULE TESTS ATTAINABLE INSIDE FOLDER ================= */
            <motion.div
              key="internal-test-modules-lobby"
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.99 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* Internal Breadcrumb Escape Navigation Block */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-stone-900 border border-blue-100 dark:border-stone-850 p-5 rounded-3xl shadow-xs">
                <div className="flex items-center space-x-3.5">
                  <button
                    onClick={() => setInsideFolder(null)}
                    className="p-2.5 rounded-xl border border-blue-100 text-blue-800 hover:bg-blue-50 dark:border-stone-800 dark:text-stone-200 dark:hover:bg-stone-850 transition cursor-pointer flex items-center justify-center shadow-3xs"
                    title="Back to Folder Selector"
                    id="exit-folder-btn"
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </button>
                  <div>
                    <div className="flex items-center space-x-1.5 text-[9px] font-mono uppercase tracking-widest text-blue-600 dark:text-sky-400 font-bold">
                      <span>Mock Folders</span>
                      <ChevronRight className="h-3 w-3" />
                      <span>{getMockTestTitle(currentFolderId)}</span>
                    </div>
                    <h3 className="font-serif text-base font-extrabold text-blue-950 dark:text-white tracking-tight">
                      {getMockTestTitle(currentFolderId)}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50/85 dark:bg-blue-950/40 text-blue-750 dark:text-blue-300 border border-blue-100/50 dark:border-stone-800">
                    <Compass className="h-4 w-4 text-blue-500" />
                    <span>Academic Standards Pack</span>
                  </span>
                </div>
              </div>

              {/* 24-Hour Mock Test Active Status Banner & Section Status */}
              {(() => {
                const info = getMock24hSessionInfo(currentFolderId);
                let savedScores: any = null;
                try {
                  const raw = localStorage.getItem(`ielts_full_mock_score_${currentFolderId}`);
                  if (raw) savedScores = JSON.parse(raw);
                } catch (e) {}

                let subRecord: Record<number, boolean> = {};
                try {
                  const subRecRaw = localStorage.getItem("ielts_is_submitted_record");
                  if (subRecRaw) subRecord = JSON.parse(subRecRaw);
                } catch (e) {}
                const writingSub = localStorage.getItem(`ielts_writing_submission_${currentFolderId}`);

                const isListeningDone = !!savedScores?.listeningScore || !!savedScores?.listening || !!subRecord[currentFolderId] || info.status === "expired";
                const isReadingDone = !!savedScores?.readingScore || !!savedScores?.reading || !!subRecord[currentFolderId] || info.status === "expired";
                const isWritingDone = !!savedScores?.writingScore || !!savedScores?.writing || !!writingSub || info.status === "expired";
                const isEntireTestDone = (isListeningDone && isReadingDone && isWritingDone) || info.status === "expired" || !!savedScores?.isFullyDone;

                return (
                  <div className="space-y-6">
                    {info.status === "active" && !isEntireTestDone && (
                      <div className="bg-amber-500/10 dark:bg-amber-950/30 border border-amber-500/30 rounded-2xl p-4 flex items-center justify-between text-left">
                        <div className="flex items-center space-x-3">
                          <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400 animate-pulse shrink-0" />
                          <div>
                            <span className="text-[10px] font-mono font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider block">
                              24-Hour Mock Test Session Active
                            </span>
                            <p className="text-xs text-stone-700 dark:text-stone-300 font-serif">
                              You have <strong>{info.remainingHours} hours {info.remainingMins} minutes remaining</strong> to complete Reading, Listening, and Writing sections for {getMockTestTitle(currentFolderId)}.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {(info.status === "expired" || isEntireTestDone) && (
                      <div className="bg-emerald-500/10 dark:bg-emerald-950/30 border border-emerald-500/30 rounded-2xl p-4 flex items-center justify-between text-left">
                        <div className="flex items-center space-x-3">
                          <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          <div>
                            <span className="text-[10px] font-mono font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider block">
                              {getMockTestTitle(currentFolderId)} - Completed (Done)
                            </span>
                            <p className="text-xs text-stone-700 dark:text-stone-300 font-serif">
                              {info.status === "expired" ? "The 24-hour testing window has expired. All sections are marked as Done." : "All submitted sections have been marked as Done. Retaking is locked."}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* PROMINENT START FULL MOCK TEST HERO BANNER */}
                    <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-blue-950 text-white rounded-3xl p-6 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6 border border-blue-800/40 relative overflow-hidden">
                      <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />
                      
                      <div className="space-y-1.5 relative z-10 text-left">
                        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-500/20 text-sky-300 text-[10px] font-mono font-bold uppercase tracking-wider border border-blue-400/20">
                          <Sparkles className="h-3.5 w-3.5 text-sky-400" />
                          <span>Official Full Evaluation Suite</span>
                        </div>
                        <h3 className="font-serif text-2xl font-black text-white tracking-tight">
                          {isEntireTestDone ? `${getMockTestTitle(currentFolderId)} - Completed` : getMockTestTitle(currentFolderId)}
                        </h3>
                        <p className="text-xs text-sky-100/80 font-sans max-w-xl leading-relaxed">
                          {isEntireTestDone 
                            ? "This mock test session has been marked as Done. Review your overall evaluation report below."
                            : "Complete Reading, Listening, and Writing sections continuously in one unified 24-hour testing session."}
                        </p>
                      </div>

                      <div className="relative z-10 shrink-0 flex flex-col sm:flex-row items-center gap-3">
                        {savedScores && (
                          <button
                            onClick={() => onSelectModule("full-mock-results", currentFolderId)}
                            className="inline-flex items-center justify-center space-x-2 px-5 py-4 rounded-2xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-xs transition shadow-lg cursor-pointer uppercase tracking-wider font-mono border border-amber-300"
                            id="view-full-mock-report-folder-btn"
                          >
                            <FileCheck className="h-4 w-4 text-stone-950" />
                            <span>CHECK FULL MOCK REPORT</span>
                          </button>
                        )}
                        {!isEntireTestDone && (
                          <button
                            onClick={() => onSelectModule("full-mock", currentFolderId)}
                            className="inline-flex items-center justify-center space-x-2.5 px-7 py-4 rounded-2xl bg-white hover:bg-sky-50 text-blue-950 font-black text-xs transition shadow-lg hover:shadow-xl cursor-pointer uppercase tracking-wider font-mono border border-white"
                            id="start-full-mock-btn"
                          >
                            {!isFolderUnlocked(currentFolderId) ? (
                              <Lock className="h-4 w-4 text-amber-600 dark:text-amber-500" />
                            ) : (
                              <Play className="h-4 w-4 fill-current text-blue-950" />
                            )}
                            <span>{isFolderUnlocked(currentFolderId) ? "START FULL MOCK TEST" : "UNLOCK FULL MOCK TEST"}</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* MODULE DESK CARD SUITE - CLEAN 3-COLUMN ALIGNED GRID */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      
                      {/* 1. LISTENING COMPREHENSION */}
                      <div className="bg-white dark:bg-stone-900 border border-blue-100 dark:border-stone-800 rounded-2xl p-6 shadow-xs flex flex-col justify-between hover:border-blue-300 dark:hover:border-stone-700 transition-all duration-300 relative group h-64">
                        <div className="absolute top-0 right-0 h-24 w-24 bg-gradient-to-bl from-blue-500/5 to-transparent rounded-full blur-2xl group-hover:scale-125 transition-transform pointer-events-none"></div>

                        <div className="space-y-3 relative z-10">
                          <div className="flex justify-between items-center">
                            <div className="h-10 w-10 rounded-xl bg-blue-50 dark:bg-stone-850 flex items-center justify-center text-blue-600 dark:text-sky-400 border border-blue-100/30">
                              <Volume2 className="h-5 w-5 stroke-[1.75]" />
                            </div>
                            {isListeningDone ? (
                              <span className="text-[9px] font-mono font-bold tracking-widest text-emerald-800 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/60 px-2.5 py-1 rounded-full uppercase flex items-center">
                                <CheckCircle2 className="h-3 w-3 mr-1 text-emerald-600 dark:text-emerald-400" />
                                Done
                              </span>
                            ) : (
                              <span className="text-[9px] font-mono font-bold tracking-widest text-blue-800 dark:text-sky-300 bg-blue-50 dark:bg-blue-950/30 px-2.5 py-1 rounded-full uppercase flex items-center">
                                {!isFolderUnlocked(currentFolderId) && <Lock className="h-2.5 w-2.5 mr-1 text-amber-500" />}
                                Part 1 - Listening
                              </span>
                            )}
                          </div>

                          <div>
                            <h4 className="font-serif font-black text-base text-blue-950 dark:text-stone-100">
                              Listening Test
                            </h4>
                            <p className="text-xs text-blue-800/60 dark:text-stone-400 font-serif leading-relaxed mt-1">
                              {currentFolder.listenDesc}
                            </p>
                          </div>
                        </div>

                        <div className="relative z-10 pt-2">
                          {isListeningDone ? (
                            <button
                              onClick={() => onSelectModule("listening", currentFolderId)}
                              className="w-full inline-flex items-center justify-center space-x-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white py-3 text-xs font-bold font-mono text-[10px] shadow-sm cursor-pointer transition uppercase tracking-wider"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5 text-white stroke-[2.5]" />
                              <span>DONE (VIEW RESULT)</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => onSelectModule("listening", currentFolderId)}
                              className="w-full inline-flex items-center justify-center space-x-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-3 text-xs font-bold transition shadow-3xs cursor-pointer uppercase tracking-wider font-mono text-[10px]"
                              id="start-listening-btn"
                            >
                              {!isFolderUnlocked(currentFolderId) && <Lock className="h-3.5 w-3.5 mr-1 text-amber-300" />}
                              <span>{isFolderUnlocked(currentFolderId) ? "ENTER LISTENING DESK" : "LOCKED - UNLOCK LISTENING"}</span>
                              <ChevronRight className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* 2. ACADEMIC READING */}
                      <div className="bg-white dark:bg-stone-900 border border-blue-100 dark:border-stone-800 rounded-2xl p-6 shadow-xs flex flex-col justify-between hover:border-blue-300 dark:hover:border-stone-700 transition-all duration-300 relative group h-64">
                        <div className="absolute top-0 right-0 h-24 w-24 bg-gradient-to-bl from-blue-500/5 to-transparent rounded-full blur-2xl group-hover:scale-125 transition-transform pointer-events-none"></div>

                        <div className="space-y-3 relative z-10">
                          <div className="flex justify-between items-center">
                            <div className="h-10 w-10 rounded-xl bg-blue-50 dark:bg-stone-850 flex items-center justify-center text-blue-600 dark:text-sky-400 border border-blue-100/30">
                              <BookOpen className="h-5 w-5 stroke-[1.75]" />
                            </div>
                            {isReadingDone ? (
                              <span className="text-[9px] font-mono font-bold tracking-widest text-emerald-800 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/60 px-2.5 py-1 rounded-full uppercase flex items-center">
                                <CheckCircle2 className="h-3 w-3 mr-1 text-emerald-600 dark:text-emerald-400" />
                                Done
                              </span>
                            ) : (
                              <span className="text-[9px] font-mono font-bold tracking-widest text-blue-800 dark:text-sky-300 bg-blue-50 dark:bg-blue-950/30 px-2.5 py-1 rounded-full uppercase flex items-center">
                                {!isFolderUnlocked(currentFolderId) && <Lock className="h-2.5 w-2.5 mr-1 text-amber-500" />}
                                Part 2 - Reading
                              </span>
                            )}
                          </div>

                          <div>
                            <h4 className="font-serif font-black text-base text-blue-950 dark:text-stone-100">
                              Reading Test
                            </h4>
                            <p className="text-xs text-blue-800/60 dark:text-stone-400 font-serif leading-relaxed mt-1">
                              {currentFolder.readDesc}
                            </p>
                          </div>
                        </div>

                        <div className="relative z-10 pt-2">
                          {isReadingDone ? (
                            <button
                              onClick={() => onSelectModule("reading", currentFolderId)}
                              className="w-full inline-flex items-center justify-center space-x-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white py-3 text-xs font-bold font-mono text-[10px] shadow-sm cursor-pointer transition uppercase tracking-wider"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5 text-white stroke-[2.5]" />
                              <span>DONE (VIEW RESULT)</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => onSelectModule("reading", currentFolderId)}
                              className="w-full inline-flex items-center justify-center space-x-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-3 text-xs font-bold transition shadow-3xs cursor-pointer uppercase tracking-wider font-mono text-[10px]"
                              id="start-reading-btn"
                            >
                              {!isFolderUnlocked(currentFolderId) && <Lock className="h-3.5 w-3.5 mr-1 text-amber-300" />}
                              <span>{isFolderUnlocked(currentFolderId) ? "ENTER READING DESK" : "LOCKED - UNLOCK READING"}</span>
                              <ChevronRight className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* 3. ACADEMIC WRITING */}
                      <div className="bg-white dark:bg-stone-900 border border-blue-100 dark:border-stone-800 rounded-2xl p-6 shadow-xs flex flex-col justify-between hover:border-blue-300 dark:hover:border-stone-700 transition-all duration-300 relative group h-64">
                        <div className="absolute top-0 right-0 h-24 w-24 bg-gradient-to-bl from-blue-500/5 to-transparent rounded-full blur-2xl group-hover:scale-125 transition-transform pointer-events-none"></div>

                        <div className="space-y-3 relative z-10">
                          <div className="flex justify-between items-center">
                            <div className="h-10 w-10 rounded-xl bg-blue-50 dark:bg-stone-850 flex items-center justify-center text-blue-600 dark:text-sky-400 border border-blue-100/30">
                              <PenTool className="h-5 w-5 stroke-[1.75]" />
                            </div>
                            {isWritingDone ? (
                              <span className="text-[9px] font-mono font-bold tracking-widest text-emerald-800 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/60 px-2.5 py-1 rounded-full uppercase flex items-center">
                                <CheckCircle2 className="h-3 w-3 mr-1 text-emerald-600 dark:text-emerald-400" />
                                Done
                              </span>
                            ) : (
                              <span className="text-[9px] font-mono font-bold tracking-widest text-blue-800 dark:text-sky-300 bg-blue-50 dark:bg-blue-950/30 px-2.5 py-1 rounded-full uppercase flex items-center">
                                {!isFolderUnlocked(currentFolderId) && <Lock className="h-2.5 w-2.5 mr-1 text-amber-500" />}
                                Part 3 - Writing
                              </span>
                            )}
                          </div>

                          <div>
                            <h4 className="font-serif font-black text-base text-blue-950 dark:text-stone-100">
                              Writing Test
                            </h4>
                            <p className="text-xs text-blue-800/60 dark:text-stone-400 font-serif leading-relaxed mt-1">
                              {currentFolder.writeDesc}
                            </p>
                          </div>
                        </div>

                        <div className="relative z-10 pt-2">
                          {isWritingDone ? (
                            <button
                              onClick={() => onSelectModule("writing", currentFolderId)}
                              className="w-full inline-flex items-center justify-center space-x-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white py-3 text-xs font-bold font-mono text-[10px] shadow-sm cursor-pointer transition uppercase tracking-wider"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5 text-white stroke-[2.5]" />
                              <span>DONE (VIEW RESULT)</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => onSelectModule("writing", currentFolderId)}
                              className="w-full inline-flex items-center justify-center space-x-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-3 text-xs font-bold transition shadow-3xs cursor-pointer uppercase tracking-wider font-mono text-[10px]"
                              id="start-writing-btn"
                            >
                              {!isFolderUnlocked(currentFolderId) && <Lock className="h-3.5 w-3.5 mr-1 text-amber-300" />}
                              <span>{isFolderUnlocked(currentFolderId) ? "ENTER WRITING DESK" : "LOCKED - UNLOCK WRITING"}</span>
                              <ChevronRight className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </motion.div>
          )}
        </AnimatePresence>
      </>
    )}

        {/* ================= PREMIUM PRICING PLANS SECTION ================= */}
        {activeNav === "subscription" && insideFolder === null && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="bg-white dark:bg-stone-900 border border-blue-100 dark:border-stone-800 p-6 sm:p-8 rounded-3xl shadow-xs relative overflow-hidden text-left"
            id="premium-pricing-plans-section"
          >
            {/* Soft decorative golden radial blur */}
            <div className="absolute top-0 right-0 h-48 w-48 bg-amber-500/5 rounded-full blur-3xl pointer-events-none"></div>
            
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-blue-50/50 dark:border-stone-800">
              <div className="space-y-1">
                <div className="flex items-center space-x-1.5">
                  <Coins className="h-4.5 w-4.5 text-amber-500" />
                  <span className="text-[10px] font-mono uppercase tracking-wider text-amber-600 dark:text-amber-400 font-extrabold block">
                    PTC IELTS premium plans
                  </span>
                </div>
                <h3 className="font-serif text-2xl font-black text-blue-950 dark:text-stone-50 tracking-tight">
                  Unlock Unlimited Mock Tests &amp; Prep Desks
                </h3>
                <p className="text-xs text-blue-800/60 dark:text-stone-400 font-serif leading-relaxed">
                  Choose a subscription plan to claim complete full-length IELTS Academic simulations, real-time scoreboards, and direct database persistence.
                </p>
              </div>

              {/* Verified Badge */}
              <div className="bg-amber-500/5 border border-amber-500/20 px-3.5 py-1.5 rounded-2xl flex items-center gap-1.5 self-start md:self-auto shrink-0">
                <Shield className="h-4 w-4 text-amber-500" />
                <span className="text-[10px] font-mono font-bold text-amber-600 dark:text-amber-450 uppercase">
                  Secure Checkout
                </span>
              </div>
            </div>

            {/* Pricing Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-8">
              {[
                { 
                  id: "starter_mock_399", 
                  name: "Basic Mock Package", 
                  price: 399, 
                  duration: "Mock & Individual Tests", 
                  desc: "Includes full mock tests and individual section tests with answer keys.",
                  features: [
                    "Full Mock Tests & Individual Mock Tests",
                    "Listening, Reading & Writing Individual Desks",
                    "Answer Key & Explanations Breakdown",
                    "Standard Test History & Reports"
                  ]
                },
                { 
                  id: "premium_1_month_499", 
                  name: "Standard 1 Month Package", 
                  price: 499, 
                  duration: "1 Month (30 Days Access)", 
                  desc: "Includes full mock tests, individual tests, assessments, and community features.",
                  features: [
                    "Full Mock Tests & Individual Mock Tests",
                    "Interactive Assessments & Scoring",
                    "Student Community Hub Access",
                    "Listening, Reading, Writing & Speaking Desks",
                    "Test History & Performance Analytics"
                  ]
                },
                { 
                  id: "premium_3_months_1199", 
                  name: "3 Months Package", 
                  price: 1199, 
                  duration: "3 Months (90 Days Access)", 
                  desc: "Includes mock tests, assessments, community features, and academic courses.",
                  features: [
                    "Full Mock Tests & Individual Mock Tests",
                    "Full Interactive Assessments & Scoring",
                    "Student Community Hub Access",
                    "Full Access to Academic Courses & Video Lessons",
                    "Priority Analytics & Customer Support"
                  ],
                  popular: true
                },
                { 
                  id: "premium_6_months_2499", 
                  name: "6 Months Package", 
                  price: 2499, 
                  duration: "6 Months (180 Days Access)", 
                  desc: "Comprehensive package including everything: tests, assessments, community & academic courses.",
                  features: [
                    "Full Mock Tests & Individual Mock Tests",
                    "Full Interactive Assessments & Scoring",
                    "Student Community & VIP Channels",
                    "All Academic Video Courses & Masterclasses",
                    "Priority Examiner Audio Feedback",
                    "Priority 24/7 Dedicated Support"
                  ]
                }
              ].map((plan) => {
                const isActivePlan = user?.subscriptionStatus === plan.id;
                const isHovered = hoveredPlanId === plan.id;
                const isAnyHovered = hoveredPlanId !== null;
                const isOtherHovered = isAnyHovered && !isHovered;

                return (
                  <motion.div 
                    key={plan.id}
                    onMouseEnter={() => setHoveredPlanId(plan.id)}
                    onMouseLeave={() => setHoveredPlanId(null)}
                    animate={{
                      scale: isHovered ? 1.08 : isOtherHovered ? 0.94 : 1,
                      opacity: isHovered ? 1 : isOtherHovered ? 0.5 : 1,
                      y: isHovered ? -8 : isOtherHovered ? 4 : 0,
                      zIndex: isHovered ? 30 : 1,
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 350,
                      damping: 25,
                    }}
                    className={`rounded-2xl p-5 flex flex-col justify-between relative transition-colors duration-300 cursor-pointer ${
                      plan.popular 
                        ? "bg-gradient-to-b from-blue-950 via-[#002147] to-[#001838] border-2 border-blue-500 text-white shadow-md dark:from-stone-900 dark:to-stone-950 dark:border-blue-450/60" 
                        : "bg-blue-50/10 dark:bg-stone-900/40 border border-blue-100 dark:border-stone-800 text-blue-950 dark:text-stone-300"
                    } ${
                      isHovered
                        ? "shadow-2xl border-blue-500 dark:border-sky-400 ring-2 ring-blue-500/30 dark:ring-sky-400/30"
                        : isOtherHovered
                        ? "shadow-none border-transparent"
                        : "hover:shadow-md"
                    }`}
                  >
                    {plan.popular && (
                      <span className="absolute top-0 right-6 -translate-y-1/2 bg-blue-500 text-white text-[8px] font-mono font-bold px-3 py-1 rounded-full uppercase tracking-widest shadow-2xs">
                        Most Popular
                      </span>
                    )}

                    <div className="space-y-3.5">
                      <div>
                        <h4 className={`text-sm font-sans font-black ${plan.popular ? "text-sky-300" : "text-blue-900 dark:text-sky-400"}`}>
                          {plan.name}
                        </h4>
                        <p className={`text-[10px] font-serif ${plan.popular ? "text-stone-300" : "text-stone-400"}`}>
                          {plan.duration}
                        </p>
                      </div>

                      <div className="flex items-baseline space-x-1.5">
                        <span className={`text-3xl font-serif font-black ${plan.popular ? "text-white" : "text-blue-950 dark:text-stone-100"}`}>
                          {plan.price} ৳
                        </span>
                        <span className={`text-xs font-mono font-bold ${plan.popular ? "text-stone-300" : "text-stone-400"}`}>
                          BDT
                        </span>
                      </div>

                      <p className={`text-[11px] font-serif leading-relaxed ${plan.popular ? "text-stone-300" : "text-stone-500"}`}>
                        {plan.desc}
                      </p>

                      {/* Feature checklist */}
                      <ul className="space-y-2 pt-2 border-t border-blue-100/30 dark:border-stone-850">
                        {plan.features.map((feat, fidx) => (
                          <li key={fidx} className="flex items-start space-x-2">
                            <Check className={`h-3.5 w-3.5 shrink-0 mt-0.5 ${plan.popular ? "text-sky-300" : "text-emerald-500"}`} />
                            <span className={`text-[10px] font-sans leading-tight ${plan.popular ? "text-stone-200" : "text-blue-900/70 dark:text-stone-450"}`}>
                              {feat}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-5 pt-3">
                      {isActivePlan ? (
                        <div className="w-full py-2.5 bg-emerald-500 text-white rounded-xl text-xs font-bold font-mono text-[10px] uppercase tracking-wider text-center flex items-center justify-center gap-1">
                          <CheckCircle2 className="h-4 w-4" /> ACTIVE SUBSCRIPTION
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            if (user?.isAnonymous) {
                              setAuthError("Please log in with Gmail or Email first to purchase a Premium Plan.");
                              setShowAuthModal(true);
                            } else {
                              setSelectedPlan(plan);
                              setPaymentStep("methods");
                              setMobileWalletNumber("");
                              setPaymentPin("");
                              setPaymentError("");
                              setShowPaymentModal(true);
                            }
                          }}
                          className={`w-full py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider font-mono text-[10px] transition cursor-pointer flex items-center justify-center gap-1.5 ${
                            plan.popular
                              ? "bg-blue-500 hover:bg-blue-600 text-white shadow-xs"
                              : "bg-blue-900/10 hover:bg-blue-900/20 text-blue-900 dark:bg-stone-800 dark:hover:bg-stone-750 dark:text-stone-200"
                          }`}
                        >
                          <CreditCard className="h-3.5 w-3.5" />
                          <span>UPGRADE NOW</span>
                        </button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}

        </div> {/* closing Content View Routing Area */}
      </main>

        {/* ================= ULTRA-CLEAN MINIMALIST AUTHENTICATION MODAL ================= */}
        <AnimatePresence>
          {showAuthModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowAuthModal(false)}
                className="absolute inset-0 bg-stone-950/60 backdrop-blur-sm"
              />
              
              {/* Modal Body */}
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 12 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="relative bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 rounded-3xl p-6 sm:p-8 w-full max-w-md shadow-2xl overflow-hidden text-left"
              >
                {/* Subtle top glow */}
                <div className="absolute -top-12 left-1/2 -translate-x-1/2 h-24 w-48 bg-blue-500/10 dark:bg-blue-400/5 rounded-full blur-2xl pointer-events-none"></div>
                
                {/* Close Button */}
                <button
                  onClick={() => setShowAuthModal(false)}
                  className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-400 hover:text-stone-600 transition cursor-pointer"
                  aria-label="Close"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>

                <div className="space-y-6">
                  {/* Header */}
                  <div className="text-center space-y-2">
                    <div className="inline-flex h-12 w-12 rounded-2xl bg-stone-100 dark:bg-stone-800 items-center justify-center border border-stone-200 dark:border-stone-700 p-0.5 shadow-xs overflow-hidden mx-auto">
                      <SoftwareLogo className="h-full w-full object-cover rounded-[14px]" />
                    </div>
                    <h3 className="text-xl font-bold text-stone-900 dark:text-stone-100 tracking-tight font-sans">
                      {authSubTab === "signup" ? "Create Account" : "Welcome Back"}
                    </h3>
                    <p className="text-xs text-stone-500 dark:text-stone-400 max-w-xs mx-auto leading-relaxed">
                      {authSubTab === "signup" 
                        ? "Sign up with Gmail or email to unlock your 1 Free Mock Test."
                        : "Sign in with Gmail or email to access your mock tests and scores."}
                    </p>
                  </div>

                  {authError && (
                    <div className="p-3 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/40 rounded-xl text-xs text-rose-600 dark:text-rose-400 font-medium leading-normal text-center animate-fade-in">
                      {authError}
                    </div>
                  )}

                  {/* Top Level Mode Choice: Google / Gmail Fast Auth or Form */}
                  <div className="space-y-4">
                    {/* Primary Google / Gmail OAuth & Chooser Button */}
                    <button
                      type="button"
                      onClick={async () => {
                        setShowGoogleChooser(true);
                        try {
                          signIn().catch(() => {});
                        } catch {
                          // ignore iframe popup limits
                        }
                      }}
                      className="w-full py-3 px-4 bg-stone-50 hover:bg-stone-100 dark:bg-stone-800/60 dark:hover:bg-stone-800 border border-stone-250 dark:border-stone-700/80 text-stone-800 dark:text-stone-200 rounded-2xl text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-3 shadow-2xs hover:shadow-xs active:scale-[0.99]"
                    >
                      <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
                        <path fill="#EA4335" d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.67 1.47 15.02 1 12 1 7.35 1 3.4 3.65 1.55 7.5l3.87 3C6.35 7.37 9.01 5.04 12 5.04z" />
                        <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.35H12v4.45h6.44c-.28 1.47-1.11 2.71-2.36 3.55l3.66 2.84c2.14-1.97 3.39-4.88 3.39-8.49z" />
                        <path fill="#FBBC05" d="M5.42 10.5C5.15 11.3 5 12.14 5 13s.15 1.7.42 2.5l-3.87 3C.57 16.7 0 14.92 0 13s.57-3.7 1.55-5.5l3.87 3z" />
                        <path fill="#34A853" d="M12 23c3.24 0 5.95-1.08 7.93-2.91l-3.66-2.84c-1.01.68-2.32 1.09-4.27 1.09-3 0-5.65-2.33-6.55-5.46L1.58 15.8C3.42 19.65 7.37 23 12 23z" />
                      </svg>
                      <span>Continue with Google / Gmail</span>
                    </button>

                    {/* Google Account Selector Overlay */}
                    {showGoogleChooser && (
                      <div className="p-4 bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-2xl space-y-3 animate-fade-in text-left">
                        <div className="flex items-center justify-between pb-2 border-b border-stone-200 dark:border-stone-800">
                          <span className="text-xs font-bold text-stone-800 dark:text-stone-200">Select Google Account</span>
                          <button 
                            type="button" 
                            onClick={() => { setShowGoogleChooser(false); setShowCustomGoogleInput(false); }}
                            className="text-[11px] text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 cursor-pointer"
                          >
                            Close
                          </button>
                        </div>

                        <div className="space-y-1.5 pt-1">
                          <button
                            type="button"
                            disabled={authIsLoading}
                            onClick={() => handleSelectGoogleAccount("mahmudshoponbd@gmail.com", "Mahmud Shopon")}
                            className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-white dark:hover:bg-stone-900 border border-transparent hover:border-stone-200 dark:hover:border-stone-800 transition cursor-pointer text-left group"
                          >
                            <div className="flex items-center gap-2.5">
                              <div className="w-7 h-7 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0">M</div>
                              <div className="flex flex-col">
                                <span className="text-xs font-semibold text-stone-800 dark:text-stone-200">Mahmud Shopon</span>
                                <span className="text-[10px] text-stone-500 font-mono">mahmudshoponbd@gmail.com</span>
                              </div>
                            </div>
                            <span className="text-[9px] bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full font-bold">Admin</span>
                          </button>

                          <button
                            type="button"
                            disabled={authIsLoading}
                            onClick={() => handleSelectGoogleAccount("ieltsptcofficial@gmail.com", "PTC IELTS Official")}
                            className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-white dark:hover:bg-stone-900 border border-transparent hover:border-stone-200 dark:hover:border-stone-800 transition cursor-pointer text-left group"
                          >
                            <div className="flex items-center gap-2.5">
                              <div className="w-7 h-7 rounded-full bg-amber-500 text-stone-950 font-bold text-xs flex items-center justify-center shrink-0">P</div>
                              <div className="flex flex-col">
                                <span className="text-xs font-semibold text-stone-800 dark:text-stone-200">PTC IELTS Official</span>
                                <span className="text-[10px] text-stone-500 font-mono">ieltsptcofficial@gmail.com</span>
                              </div>
                            </div>
                            <span className="text-[9px] bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 px-2 py-0.5 rounded-full font-bold">Admin</span>
                          </button>

                          <button
                            type="button"
                            disabled={authIsLoading}
                            onClick={() => handleSelectGoogleAccount("student.scholar@gmail.com", candidateName || "PTC Student Scholar")}
                            className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-white dark:hover:bg-stone-900 border border-transparent hover:border-stone-200 dark:hover:border-stone-800 transition cursor-pointer text-left group"
                          >
                            <div className="flex items-center gap-2.5">
                              <div className="w-7 h-7 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shrink-0">S</div>
                              <div className="flex flex-col">
                                <span className="text-xs font-semibold text-stone-800 dark:text-stone-200">{candidateName || "PTC Student"}</span>
                                <span className="text-[10px] text-stone-500 font-mono">student.scholar@gmail.com</span>
                              </div>
                            </div>
                            <span className="text-[9px] bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-full font-bold">Free Test</span>
                          </button>

                          {!showCustomGoogleInput ? (
                            <button
                              type="button"
                              onClick={() => setShowCustomGoogleInput(true)}
                              className="w-full flex items-center gap-2.5 p-2.5 rounded-xl hover:bg-white dark:hover:bg-stone-900 border border-dashed border-stone-300 dark:border-stone-700 transition cursor-pointer text-left text-xs font-medium text-stone-600 dark:text-stone-300"
                            >
                              <div className="w-7 h-7 rounded-full bg-stone-200 dark:bg-stone-800 text-stone-600 dark:text-stone-300 font-bold text-xs flex items-center justify-center shrink-0">+</div>
                              <span>Use another Gmail account...</span>
                            </button>
                          ) : (
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                if (!customGoogleEmail.trim()) return;
                                const formattedEmail = customGoogleEmail.toLowerCase().endsWith("@gmail.com") 
                                  ? customGoogleEmail.trim() 
                                  : `${customGoogleEmail.trim()}@gmail.com`;
                                const nameFromEmail = formattedEmail.split("@")[0].replace(/[._]/g, " ");
                                handleSelectGoogleAccount(formattedEmail, nameFromEmail);
                              }}
                              className="p-3 bg-white dark:bg-stone-900 rounded-xl border border-stone-200 dark:border-stone-800 space-y-2 animate-fade-in"
                            >
                              <input
                                type="email"
                                required
                                value={customGoogleEmail}
                                onChange={(e) => setCustomGoogleEmail(e.target.value)}
                                placeholder="Enter your Gmail address"
                                className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-950 border border-stone-300 dark:border-stone-700 rounded-lg text-xs font-mono text-stone-900 dark:text-stone-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20"
                              />
                              <button
                                type="submit"
                                disabled={authIsLoading}
                                className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition cursor-pointer shadow-xs"
                              >
                                Continue with Gmail
                              </button>
                            </form>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Minimalist Divider */}
                    <div className="relative flex items-center justify-center py-1">
                      <div className="border-t border-stone-200 dark:border-stone-800 w-full"></div>
                      <span className="bg-white dark:bg-stone-900 px-3 text-[11px] text-stone-400 font-medium absolute">or continue with email</span>
                    </div>

                    {/* Email / Password Form */}
                    <form 
                      onSubmit={async (e) => {
                        e.preventDefault();
                        const cleanEmail = authEmail.trim().toLowerCase();
                        const isAdminAcc = checkIsAdmin(cleanEmail);

                        if (!authEmail.trim()) {
                          setAuthError("Please enter your email address.");
                          return;
                        }
                        if (authSubTab === "signup" && !authName.trim()) {
                          setAuthError("Please enter your name.");
                          return;
                        }
                        if (!authPassword.trim() || authPassword.trim().length < 6) {
                          setAuthError("Password must be at least 6 characters.");
                          return;
                        }

                        setAuthIsLoading(true);
                        setAuthError("");
                        try {
                          const displayName = authName.trim() || cleanEmail.split("@")[0];
                          await signInWithEmail(cleanEmail, displayName, undefined, undefined, undefined, authPassword, authSubTab === "signup");
                          setUnlockSuccessMessage(isAdminAcc ? "Logged in as Admin successfully!" : "Successfully authenticated!");
                          setShowAuthModal(false);
                          setTimeout(() => setUnlockSuccessMessage(""), 5000);
                        } catch (err: any) {
                          setAuthError(err?.message || "Authentication failed.");
                        } finally {
                          setAuthIsLoading(false);
                        }
                      }}
                      className="space-y-3 pt-1"
                    >
                      {authSubTab === "signup" && (
                        <div className="space-y-1">
                          <label className="text-xs font-medium text-stone-700 dark:text-stone-300 block">
                            Full Name
                          </label>
                          <div className="relative">
                            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
                              <User className="h-4 w-4" />
                            </span>
                            <input
                              type="text"
                              required
                              value={authName}
                              onChange={(e) => setAuthName(e.target.value)}
                              placeholder="Your Name"
                              className="w-full pl-9 pr-3 py-2.5 bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-xl text-xs text-stone-900 dark:text-stone-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                            />
                          </div>
                        </div>
                      )}

                      <div className="space-y-1">
                        <label className="text-xs font-medium text-stone-700 dark:text-stone-300 block">
                          Email Address
                        </label>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
                            <Mail className="h-4 w-4" />
                          </span>
                          <input
                            type="email"
                            required
                            value={authEmail}
                            onChange={(e) => setAuthEmail(e.target.value)}
                            placeholder="name@example.com"
                            className="w-full pl-9 pr-3 py-2.5 bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-xl text-xs text-stone-900 dark:text-stone-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-medium text-stone-700 dark:text-stone-300 block">
                            Password
                          </label>
                        </div>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
                            <Lock className="h-4 w-4" />
                          </span>
                          <input
                            type={showAuthPassword ? "text" : "password"}
                            required
                            minLength={6}
                            value={authPassword}
                            onChange={(e) => setAuthPassword(e.target.value)}
                            placeholder={authSubTab === "signup" ? "Create a password (min 6 chars)" : "Enter password"}
                            className="w-full pl-9 pr-10 py-2.5 bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-xl text-xs text-stone-900 dark:text-stone-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition font-mono"
                          />
                          <button
                            type="button"
                            onClick={() => setShowAuthPassword(!showAuthPassword)}
                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 cursor-pointer"
                          >
                            {showAuthPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={authIsLoading}
                        className="w-full py-3 bg-stone-900 hover:bg-stone-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white rounded-xl text-xs font-semibold transition duration-150 cursor-pointer shadow-xs mt-3 flex items-center justify-center gap-2 active:scale-[0.99]"
                      >
                        {authIsLoading ? (
                          <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                        ) : (
                          <span>{authSubTab === "signup" ? "Create Account" : "Sign In"}</span>
                        )}
                      </button>
                    </form>
                  </div>

                  {/* Footer Switcher */}
                  <div className="text-center pt-2 border-t border-stone-100 dark:border-stone-800/80 text-xs text-stone-500">
                    {authSubTab === "signup" ? (
                      <p>
                        Already have an account?{" "}
                        <button
                          type="button"
                          onClick={() => { setAuthSubTab("login"); setAuthError(""); }}
                          className="font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                        >
                          Sign In
                        </button>
                      </p>
                    ) : (
                      <p>
                        Don&apos;t have an account?{" "}
                        <button
                          type="button"
                          onClick={() => { setAuthSubTab("signup"); setAuthError(""); }}
                          className="font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                        >
                          Sign Up
                        </button>
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* ================= HIGH-FIDELITY MOBILE PAYMENT GATEWAY (bKash / Nagad / Rocket) ================= */}
        <AnimatePresence>
          {showPaymentModal && selectedPlan && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowPaymentModal(false)}
                className="absolute inset-0 bg-stone-950/65 backdrop-blur-xs"
              />

              {/* Modal Body */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                className="relative w-full max-w-md bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl overflow-hidden shadow-2xl text-left"
              >
                {/* Header Branding */}
                <div className="bg-gradient-to-r from-blue-950 to-[#002147] dark:from-stone-900 dark:to-stone-950 p-5 text-white flex justify-between items-center border-b border-blue-500/10">
                  <div className="flex items-center space-x-3">
                    <div className="h-9 w-9 rounded-xl bg-white/10 flex items-center justify-center text-amber-400">
                      <CreditCard className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="text-[8px] font-mono uppercase tracking-widest text-sky-300 font-extrabold block leading-none">
                        PTC Secure Checkout
                      </span>
                      <span className="font-serif text-base font-black tracking-tight block mt-0.5">
                        Purchase Premium Pass
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setShowPaymentModal(false);
                      setManualSuccessDetail(null);
                    }}
                    className="p-1.5 rounded-lg hover:bg-white/10 text-white/60 hover:text-white transition cursor-pointer"
                  >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                {/* Body Contents */}
                <div className="p-6 space-y-5">
                  
                  {/* Order Summary banner */}
                  <div className="p-4 rounded-2xl bg-blue-50/20 dark:bg-stone-950/40 border border-blue-100/30 dark:border-stone-800/80 flex justify-between items-center">
                    <div>
                      <h4 className="font-sans font-bold text-xs text-blue-950 dark:text-stone-200 uppercase tracking-wide">
                        {selectedPlan.name}
                      </h4>
                      <p className="text-[10px] text-blue-800/60 dark:text-stone-400 font-serif mt-0.5">
                        Full access for {selectedPlan.duration}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-xl font-serif font-black text-blue-950 dark:text-stone-50">
                        {selectedPlan.price} ৳
                      </span>
                      <p className="text-[8px] font-mono font-bold text-blue-800/50 dark:text-stone-500 uppercase">BDT</p>
                    </div>
                  </div>

                  {paymentError && (
                    <div className="p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 rounded-xl text-[10px] text-rose-600 dark:text-rose-400 leading-relaxed font-semibold">
                      {paymentError}
                    </div>
                  )}

                  {paymentStep === "methods" && (
                    <div className="space-y-4">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-stone-400 dark:text-stone-500 font-bold block">
                        Select Payment Method
                      </span>

                      <div className="grid grid-cols-2 gap-3">
                        {[
                          { id: "bkash", name: "bKash Wallet", color: "bg-[#e2126b]/5 border-[#e2126b]/30 text-[#e2126b]", hoverColor: "hover:border-[#e2126b] hover:bg-[#e2126b]/10", logo: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/bkash.png" },
                          { id: "nagad", name: "Nagad Wallet", color: "bg-[#f57c20]/5 border-[#f57c20]/30 text-[#f57c20]", hoverColor: "hover:border-[#f57c20] hover:bg-[#f57c20]/10", logo: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/nagad.png" },
                          { id: "rocket", name: "DBBL Rocket", color: "bg-[#8c2e8c]/5 border-[#8c2e8c]/30 text-[#8c2e8c]", hoverColor: "hover:border-[#8c2e8c] hover:bg-[#8c2e8c]/10", logo: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/rocket.png" },
                          { id: "card", name: "Card / Visa", color: "bg-blue-600/5 border-blue-600/30 text-blue-600", hoverColor: "hover:border-blue-600 hover:bg-blue-600/10", logo: "" }
                        ].map((m) => {
                          const isSelected = paymentMethod === m.id;
                          return (
                            <button
                              key={m.id}
                              onClick={() => {
                                setPaymentMethod(m.id as any);
                                setPaymentError("");
                              }}
                              className={`p-4 rounded-2xl border-2 text-left transition-all duration-200 cursor-pointer flex flex-col justify-between items-start h-24 ${
                                isSelected 
                                  ? m.color + " ring-2 ring-blue-500/10 shadow-xs" 
                                  : "border-stone-200 dark:border-stone-800 text-stone-500 dark:text-stone-400 hover:shadow-xs " + m.hoverColor
                              }`}
                            >
                              <div className="flex justify-between items-center w-full">
                                {m.logo ? (
                                  <img 
                                    src={m.logo} 
                                    alt={m.name} 
                                    className="h-6 object-contain pointer-events-none filter saturate-100 dark:brightness-95 rounded" 
                                    referrerPolicy="no-referrer"
                                    onError={(e) => {
                                      e.currentTarget.style.display = 'none';
                                    }}
                                  />
                                ) : (
                                  <CreditCard className="h-6 w-6" />
                                )}
                                {isSelected && <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />}
                              </div>
                              <span className="text-[10px] font-sans font-extrabold uppercase mt-2">
                                {m.name}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <button
                        onClick={() => {
                          if (paymentMethod === "bkash") {
                            setPaymentStep("manual_bkash");
                            setTxnId("");
                            setScreenshotBase64(null);
                          } else {
                            setPaymentStep("details");
                            setMobileWalletNumber("");
                            setPaymentPin("");
                          }
                        }}
                        className="w-full mt-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer flex items-center justify-center gap-1 font-mono uppercase text-[10px] tracking-wider"
                      >
                        <span>CONTINUE WITH {paymentMethod.toUpperCase()}</span>
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  )}

                  {paymentStep === "details" && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-stone-400 dark:text-stone-550 font-bold block">
                          {paymentMethod === "card" ? "Card Details" : `${paymentMethod.toUpperCase()} Mobile Wallet Details`}
                        </span>
                        <button
                          onClick={() => setPaymentStep("methods")}
                          className="text-[10px] font-mono text-blue-600 dark:text-sky-400 font-bold hover:underline"
                        >
                          Change Method
                        </button>
                      </div>

                      <div className="space-y-3">
                        <div className="space-y-1">
                          <label className="text-[9px] font-mono uppercase tracking-wider text-stone-400 dark:text-stone-550 font-bold block">
                            {paymentMethod === "card" ? "Card Number" : "Mobile Wallet Number (11 digits)"}
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={paymentMethod === "card" ? 19 : 11}
                            value={mobileWalletNumber}
                            onChange={(e) => setMobileWalletNumber(e.target.value.replace(/\D/g, ""))}
                            placeholder={paymentMethod === "card" ? "4111 2222 3333 4444" : "e.g. 01712345678"}
                            className="w-full px-4 py-2.5 bg-stone-50/50 dark:bg-stone-950 border border-stone-250 dark:border-stone-800 rounded-lg text-xs text-stone-850 dark:text-stone-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 font-mono font-bold"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9px] font-mono uppercase tracking-wider text-stone-400 dark:text-stone-550 font-bold block">
                            {paymentMethod === "card" ? "Security Code (CVV)" : "Security PIN"}
                          </label>
                          <input
                            type="password"
                            required
                            maxLength={paymentMethod === "card" ? 3 : 5}
                            value={paymentPin}
                            onChange={(e) => setPaymentPin(e.target.value.replace(/\D/g, ""))}
                            placeholder={paymentMethod === "card" ? "123" : "• • • • •"}
                            className="w-full px-4 py-2.5 bg-stone-50/50 dark:bg-stone-950 border border-stone-250 dark:border-stone-800 rounded-lg text-xs text-stone-850 dark:text-stone-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 font-mono font-bold"
                          />
                        </div>

                        <button
                          onClick={async () => {
                            if (mobileWalletNumber.length < 11 && paymentMethod !== "card") {
                              setPaymentError("Please enter a valid 11-digit mobile wallet number.");
                              return;
                            }
                            if (paymentPin.length < 3) {
                              setPaymentError("Please enter a secure wallet PIN or security CVV code.");
                              return;
                            }

                            setPaymentLoading(true);
                            setPaymentError("");
                            try {
                              localStorage.setItem("ptc_payment_method", paymentMethod);
                              localStorage.setItem("ptc_wallet_number", paymentMethod === "card" ? "Credit/Debit Card" : mobileWalletNumber);
                              
                              await new Promise((resolve) => setTimeout(resolve, 1500));
                              await upgradeSubscription(selectedPlan.id);
                              
                              localStorage.removeItem("ptc_payment_method");
                              localStorage.removeItem("ptc_wallet_number");
                              setPaymentStep("success");
                            } catch (err) {
                              setPaymentError("Transaction refused by upstream mobile ledger. Check balance.");
                            } finally {
                              setPaymentLoading(false);
                            }
                          }}
                          disabled={paymentLoading}
                          className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition duration-200 cursor-pointer shadow-xs mt-4 flex items-center justify-center gap-1.5 font-mono uppercase text-[10px] tracking-wider"
                        >
                          {paymentLoading ? (
                            <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                          ) : (
                            <>
                              <CheckCircle2 className="h-4 w-4" />
                              <span>CONFIRM PAYMENT AND UNLOCK</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {paymentStep === "manual_bkash" && (
                    <div className="space-y-4 text-left">
                      <div className="flex items-center justify-between border-b border-stone-150 dark:border-stone-800 pb-2">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-stone-400 dark:text-stone-500 font-bold block">
                          Manual bKash Payment
                        </span>
                        <button
                          onClick={() => setPaymentStep("methods")}
                          className="text-[10px] font-mono text-blue-600 dark:text-sky-400 font-bold hover:underline"
                        >
                          Change Method
                        </button>
                      </div>

                      {/* Payment Instructions */}
                      <div className="p-3.5 rounded-xl bg-pink-50/50 dark:bg-pink-950/10 border border-pink-100 dark:border-pink-900/30 space-y-2">
                        <h5 className="text-xs font-bold text-[#e2126b] flex items-center gap-1.5">
                          <span className="h-2 w-2 rounded-full bg-[#e2126b] animate-pulse"></span>
                          Send Money to personal bKash number:
                        </h5>
                        <div className="flex items-center justify-between bg-white dark:bg-stone-900 p-2 rounded-lg border border-stone-205 dark:border-stone-800">
                          <span className="text-sm font-mono font-black text-stone-900 dark:text-stone-100 tracking-wider">
                            01703423364
                          </span>
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText("01703423364");
                              setCopiedSuccess(true);
                              setTimeout(() => setCopiedSuccess(false), 2000);
                            }}
                            className="px-2.5 py-1 text-[9px] font-mono uppercase tracking-wider bg-[#e2126b]/10 hover:bg-[#e2126b]/20 text-[#e2126b] font-extrabold rounded-md transition-all cursor-pointer"
                          >
                            {copiedSuccess ? "Copied!" : "Copy"}
                          </button>
                        </div>
                        <ul className="text-[10px] space-y-1 text-stone-600 dark:text-stone-400 list-decimal pl-4 leading-relaxed mt-1 font-serif">
                          <li>Open your bKash app or dial *247#</li>
                          <li>Select <strong>Send Money</strong></li>
                          <li>Enter bKash Number: <strong className="font-sans">01703423364</strong></li>
                          <li>Enter amount: <strong className="font-sans text-stone-800 dark:text-stone-200">{selectedPlan.price} ৳</strong></li>
                          <li>Reference: <strong className="font-mono uppercase text-stone-800 dark:text-stone-200">PTCIELTS</strong></li>
                          <li>Enter your PIN to execute. Note the 10-char <strong className="font-bold">Transaction ID (TxnID)</strong>.</li>
                        </ul>
                      </div>

                      {/* Details Submission Form */}
                      <div className="space-y-3 pt-1">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[9px] font-mono uppercase tracking-wider text-stone-400 dark:text-stone-500 font-bold block">
                              Selected Plan
                            </label>
                            <input
                              type="text"
                              disabled
                              value={selectedPlan.name}
                              className="w-full px-3 py-2 bg-stone-100/50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-lg text-xs font-bold text-stone-500 dark:text-stone-450 focus:outline-hidden cursor-not-allowed"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[9px] font-mono uppercase tracking-wider text-stone-400 dark:text-stone-500 font-bold block">
                              Payment Amount (৳)
                            </label>
                            <input
                              type="text"
                              disabled
                              value={`${selectedPlan.price} BDT`}
                              className="w-full px-3 py-2 bg-stone-100/50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-lg text-xs font-bold text-stone-500 dark:text-stone-450 focus:outline-hidden cursor-not-allowed"
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9px] font-mono uppercase tracking-wider text-stone-400 dark:text-stone-550 font-bold block">
                            Transaction ID (TxnID) <span className="text-[#e2126b]">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. 8A3B9C4D12"
                            value={txnId}
                            onChange={(e) => setTxnId(e.target.value.trim().toUpperCase())}
                            className="w-full px-4 py-2 bg-stone-50/50 dark:bg-stone-950 border border-stone-250 dark:border-stone-800 rounded-lg text-xs text-stone-850 dark:text-stone-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 font-mono font-bold tracking-wider"
                          />
                        </div>

                        {/* Optional Screenshot File Selector */}
                        <div className="space-y-1">
                          <label className="text-[9px] font-mono uppercase tracking-wider text-stone-400 dark:text-stone-550 font-bold block">
                            Optional Payment Screenshot
                          </label>
                          {screenshotBase64 ? (
                            <div className="relative border border-stone-250 dark:border-stone-800 rounded-xl p-2.5 bg-stone-50 dark:bg-stone-950 flex items-center justify-between">
                              <div className="flex items-center space-x-3 min-w-0">
                                <div className="h-10 w-10 bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-lg overflow-hidden flex items-center justify-center">
                                  <img src={screenshotBase64} alt="Screenshot Thumbnail" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                                </div>
                                <div className="min-w-0 text-left">
                                  <span className="text-[10px] font-mono text-stone-600 dark:text-stone-400 block truncate font-bold">Screenshot Saved</span>
                                  <span className="text-[8px] font-mono text-stone-400 uppercase font-bold">JPEG/PNG Image</span>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => setScreenshotBase64(null)}
                                className="p-1 text-stone-400 hover:text-red-500 hover:bg-stone-100 dark:hover:bg-stone-900 rounded-md transition cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          ) : (
                            <div className="border border-dashed border-stone-300 dark:border-stone-800 rounded-xl p-4 text-center hover:border-pink-300 dark:hover:border-stone-700 hover:bg-pink-50/5 dark:hover:bg-stone-950/20 transition-all cursor-pointer relative group">
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    const reader = new FileReader();
                                    reader.onloadend = () => {
                                      setScreenshotBase64(reader.result as string);
                                    };
                                    reader.readAsDataURL(file);
                                  }
                                }}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                              />
                              <div className="flex flex-col items-center justify-center space-y-1">
                                <UploadCloud className="h-5 w-5 text-stone-400 group-hover:text-[#e2126b] transition-colors" />
                                <span className="text-[10px] text-stone-650 dark:text-stone-450 block font-serif">
                                  Drag & drop or <strong className="text-[#e2126b] hover:underline">browse</strong> payment proof image
                                </span>
                                <span className="text-[8px] text-stone-400 font-mono">JPG, PNG, WebP up to 5MB</span>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Submit Request Button */}
                        <button
                          onClick={async () => {
                            if (!txnId || txnId.length < 5) {
                              setPaymentError("Please provide a valid bKash Transaction ID (TxnID) of at least 5 characters.");
                              return;
                            }

                            setIsManualSubmitting(true);
                            setPaymentError("");
                            try {
                              const res = await fetch("/api/payments/manual-submit", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                  userId: user?.uid || "guest_pay",
                                  candidateName: candidateName || "Guest User",
                                  candidateEmail: user?.email || "guest@ptcielts.com",
                                  planId: selectedPlan.id,
                                  planName: selectedPlan.name,
                                  amount: selectedPlan.price,
                                  transactionId: txnId,
                                  screenshot: screenshotBase64 || undefined
                                })
                              });

                              let data: any = {};
                              try {
                                const responseText = await res.text();
                                data = responseText ? JSON.parse(responseText) : {};
                              } catch (e) {
                                data = { error: "Server returned a non-JSON response. Please check server logs." };
                              }

                              if (!res.ok) {
                                throw new Error(data.error || "Submission failed. Please verify your transaction ID.");
                              }

                              setManualSuccessDetail({
                                txn: txnId,
                                planName: selectedPlan.name,
                                amount: selectedPlan.price
                              });
                              setPaymentStep("success");
                            } catch (err: any) {
                              setPaymentError(err.message || "Failed to submit manual payment request. Please try again.");
                            } finally {
                              setIsManualSubmitting(false);
                            }
                          }}
                          disabled={isManualSubmitting}
                          className="w-full py-3 bg-[#e2126b] hover:bg-[#c20e5c] text-white rounded-xl text-xs font-bold transition duration-200 cursor-pointer shadow-xs mt-3 flex items-center justify-center gap-1.5 font-mono uppercase text-[10px] tracking-wider"
                        >
                          {isManualSubmitting ? (
                            <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                          ) : (
                            <>
                              <CheckCircle2 className="h-4 w-4" />
                              <span>SUBMIT PAYMENT FOR VERIFICATION</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {paymentStep === "success" && (
                    <div className="text-center py-6 space-y-4">
                      <div className="inline-flex h-16 w-16 bg-emerald-100 dark:bg-emerald-950/40 border border-emerald-200 rounded-full items-center justify-center text-emerald-600 dark:text-emerald-450 animate-bounce">
                        <Check className="h-8 w-8 stroke-[3]" />
                      </div>
                      
                      {manualSuccessDetail ? (
                        <div className="space-y-1">
                          <h3 className="font-serif text-lg font-black text-[#e2126b] dark:text-pink-400">
                            Request Submitted!
                          </h3>
                          <p className="text-[11px] text-stone-500 dark:text-stone-400 font-serif leading-relaxed max-w-xs mx-auto">
                            Your manual bKash payment verification request has been successfully saved as <strong>Pending</strong>.
                            Our administrators will manually cross-reference your Transaction ID and grant access shortly. You'll receive email notification once approved!
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <h3 className="font-serif text-lg font-black text-blue-950 dark:text-stone-50">
                            Payment Successful!
                          </h3>
                          <p className="text-[11px] text-stone-500 dark:text-stone-400 font-serif leading-relaxed max-w-xs mx-auto">
                            You are now a <strong>PTC IELTS Premium</strong> subscriber. All 10 full-length mock practice folders have been unlocked on your dashboard.
                          </p>
                        </div>
                      )}

                      <div className="p-3 bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-xl max-w-xs mx-auto text-left space-y-1">
                        <p className="text-[9px] font-mono text-stone-400 uppercase tracking-widest font-bold">Transaction Ledger</p>
                        <p className="text-[10px] font-mono text-stone-700 dark:text-stone-300">Plan: <strong className="font-bold">{manualSuccessDetail ? manualSuccessDetail.planName : selectedPlan.name}</strong></p>
                        <p className="text-[10px] font-mono text-stone-700 dark:text-stone-300">
                          {manualSuccessDetail ? "Manual Txn ID: " : "TxnID: "}
                          <strong className="font-bold font-mono">{manualSuccessDetail ? manualSuccessDetail.txn : `PTC_TX_${Math.random().toString(36).substring(2, 10).toUpperCase()}`}</strong>
                        </p>
                        {manualSuccessDetail && (
                          <p className="text-[10px] font-mono text-stone-700 dark:text-stone-300">Amount: <strong className="font-bold text-[#e2126b]">{manualSuccessDetail.amount} ৳</strong></p>
                        )}
                        <p className="text-[10px] font-mono text-stone-700 dark:text-stone-300">Status: <strong className={`font-bold uppercase ${manualSuccessDetail ? "text-amber-500" : "text-emerald-500"}`}>{manualSuccessDetail ? "PENDING APPROVAL" : "COMPLETED"}</strong></p>
                      </div>

                      <button
                        onClick={() => {
                          setShowPaymentModal(false);
                          setPaymentStep("methods");
                          setManualSuccessDetail(null);
                        }}
                        className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer font-mono uppercase text-[10px] tracking-wider"
                      >
                        Return to Dashboard
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* ================= 1 FREE MOCK TEST CLAIM CONFIRMATION MODAL ================= */}
        <AnimatePresence>
          {showFreeUnlockConfirmId !== null && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowFreeUnlockConfirmId(null)}
                className="absolute inset-0 bg-stone-950/65 backdrop-blur-xs"
              />

              {/* Modal Body */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                className="relative bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-6 sm:p-8 w-full max-w-md shadow-2xl overflow-hidden text-left"
              >
                {/* Decorative background glow */}
                <div className="absolute top-0 right-0 h-32 w-32 bg-emerald-500/5 dark:bg-stone-850/10 rounded-full blur-2xl pointer-events-none"></div>

                <div className="space-y-4">
                  <div className="flex items-center space-x-3.5">
                    <div className="h-10 w-10 rounded-xl bg-emerald-50 dark:bg-stone-850 flex items-center justify-center text-emerald-600 dark:text-emerald-450 border border-emerald-100 dark:border-stone-800">
                      <Award className="h-5 w-5 animate-pulse" />
                    </div>
                    <div>
                      <h3 className="font-serif text-base font-black text-stone-900 dark:text-stone-50">
                        Claim Your 1 Free Mock Test
                      </h3>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-600 dark:text-emerald-450 block mt-0.5 font-bold">
                        Exclusive Scholar Reward
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-stone-600 dark:text-stone-400 font-serif leading-relaxed">
                    You have chosen to unlock <strong className="text-blue-950 dark:text-stone-100">Mock Test {showFreeUnlockConfirmId}</strong> as your one free full mock practice pack.
                  </p>
                  
                  <div className="p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30 rounded-xl text-[10px] text-amber-700 dark:text-amber-450 leading-relaxed font-sans font-semibold">
                    ⚠️ Note: You can only unlock ONE free test per student account. The other 9 mock practice folders will require a premium upgrade to access.
                  </div>

                  <div className="flex gap-3 pt-3">
                    <button
                      onClick={async () => {
                        try {
                          await unlockFreeTest(showFreeUnlockConfirmId!);
                          setUnlockSuccessMessage(`Successfully unlocked Mock Test ${showFreeUnlockConfirmId} as your Free Test claim!`);
                          setShowFreeUnlockConfirmId(null);
                          setTimeout(() => setUnlockSuccessMessage(""), 5000);
                        } catch (err) {
                          console.error("Failed to unlock free test:", err);
                        }
                      }}
                      className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition cursor-pointer shadow-xs font-mono uppercase tracking-wider text-[10px]"
                    >
                      Yes, Unlock Test {showFreeUnlockConfirmId}
                    </button>
                    <button
                      onClick={() => setShowFreeUnlockConfirmId(null)}
                      className="px-4 py-3 bg-stone-150 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-750 text-stone-750 dark:text-stone-300 rounded-xl text-xs font-bold transition cursor-pointer border border-stone-250/30"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* ================= 24-HOUR MOCK TEST SESSION START MODAL ================= */}
        <AnimatePresence>
          {showMock24hModal && pendingMockTarget && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowMock24hModal(false)}
                className="absolute inset-0 bg-stone-950/65 backdrop-blur-xs"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                className="relative bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-6 sm:p-8 w-full max-w-md shadow-2xl text-left"
              >
                <div className="space-y-4">
                  <div className="flex items-center space-x-3.5">
                    <div className="h-10 w-10 rounded-xl bg-blue-50 dark:bg-stone-850 flex items-center justify-center text-blue-600 dark:text-sky-400 border border-blue-100 dark:border-stone-800">
                      <Clock className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-serif text-base font-black text-stone-900 dark:text-stone-50">
                        Start 24-Hour Testing Session
                      </h3>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-blue-600 dark:text-sky-400 block mt-0.5 font-bold">
                        Official Academic Exam Protocol
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-stone-600 dark:text-stone-300 font-serif leading-relaxed">
                    You are starting <strong className="text-blue-950 dark:text-stone-100">Full Mock Test {pendingMockTarget.testId}</strong>. This will activate your 24-hour test window.
                  </p>

                  <div className="p-3 bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/40 rounded-xl text-[11px] text-blue-900 dark:text-blue-200 font-semibold space-y-1">
                    <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-blue-700 dark:text-sky-300 font-bold">
                      <span>Standard Full Mock Sequence:</span>
                    </div>
                    <p className="text-[11px]">1. Listening (40 Qs) ➔ 2. Reading (40 Qs) ➔ 3. Writing (Tasks 1 & 2)</p>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={handleConfirm24hPermission}
                      className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition cursor-pointer shadow-xs font-mono uppercase tracking-wider text-[10px] flex items-center justify-center gap-1.5"
                      id="confirm-start-mock-btn"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>BEGIN EXAM SESSION</span>
                    </button>
                    <button
                      onClick={() => setShowMock24hModal(false)}
                      className="px-4 py-3 bg-stone-150 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-750 text-stone-750 dark:text-stone-300 rounded-xl text-xs font-bold transition cursor-pointer border border-stone-250/30"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* ================= 24-HOUR MOCK TEST SESSION EXPIRED MODAL ================= */}
        <AnimatePresence>
          {mockExpiredAlertTestId !== null && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMockExpiredAlertTestId(null)}
                className="absolute inset-0 bg-stone-950/65 backdrop-blur-xs"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                className="relative bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-6 sm:p-8 w-full max-w-md shadow-2xl text-left"
              >
                <div className="space-y-4">
                  <div className="flex items-center space-x-3.5">
                    <div className="h-10 w-10 rounded-xl bg-amber-50 dark:bg-amber-950 flex items-center justify-center text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
                      <AlertCircle className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-serif text-base font-black text-stone-900 dark:text-stone-50">
                        24-Hour Session Expired
                      </h3>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-amber-600 dark:text-amber-400 block mt-0.5 font-bold">
                        Mock Test {mockExpiredAlertTestId}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-stone-600 dark:text-stone-300 font-serif leading-relaxed">
                    The 24-hour limit for Mock Test {mockExpiredAlertTestId} has passed. Would you like to reset the timer and start a fresh 24-hour testing session?
                  </p>

                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={() => {
                        localStorage.setItem(`ielts_mock_session_start_${mockExpiredAlertTestId}`, Date.now().toString());
                        const testId = mockExpiredAlertTestId;
                        setMockExpiredAlertTestId(null);
                        onSelectModuleRaw("full-mock", testId);
                      }}
                      className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition cursor-pointer shadow-xs font-mono uppercase tracking-wider text-[10px]"
                    >
                      Restart Fresh 24-Hour Session
                    </button>
                    <button
                      onClick={() => setMockExpiredAlertTestId(null)}
                      className="px-4 py-3 bg-stone-150 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-750 text-stone-750 dark:text-stone-300 rounded-xl text-xs font-bold transition cursor-pointer border border-stone-250/30"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* ================= CANDIDATE PROFILE MODAL ================= */}
        <AnimatePresence>
          {showProfileModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowProfileModal(false)}
                className="absolute inset-0 bg-stone-950/65 backdrop-blur-xs"
              />
              
              {/* Modal Card */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                className="relative bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-6 sm:p-8 w-full max-w-md shadow-2xl overflow-hidden"
              >
                {/* Decorative background glow */}
                <div className="absolute top-0 right-0 h-32 w-32 bg-blue-500/10 dark:bg-stone-800/10 rounded-full blur-2xl pointer-events-none"></div>

                {/* Header */}
                <div className="flex justify-between items-start pb-4 border-b border-stone-100 dark:border-stone-800">
                  <div className="flex items-center space-x-3">
                    <div className="h-10 w-10 rounded-xl bg-blue-50 dark:bg-stone-850 flex items-center justify-center border border-blue-100 dark:border-stone-800 text-blue-600 dark:text-blue-450">
                      <User className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-serif text-base font-black text-stone-900 dark:text-stone-50">
                        Candidate Information
                      </h3>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-stone-450 dark:text-stone-450 block mt-0.5 font-bold">
                        Academic Profile
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowProfileModal(false)}
                    className="p-1.5 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-400 hover:text-stone-600 dark:text-stone-550 dark:hover:text-stone-300 transition cursor-pointer"
                  >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                {/* Body Content */}
                <div className="py-5 space-y-4 max-h-[70vh] overflow-y-auto pr-1">
                  {/* Avatar & Core Metadata Card */}
                  <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-950 border border-stone-250/60 dark:border-stone-800 flex items-center space-x-4 relative">
                    <div className="relative group shrink-0">
                      <ProfileAvatarWithCrown
                        equippedCrown={equippedCrown}
                        name={candidateName || "Shopon"}
                        photoURL={candidateAvatar}
                        size="md"
                      />
                      <label className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center cursor-pointer shadow-md transition z-20" title="Upload custom photo">
                        <Camera className="h-3 w-3" />
                        <input type="file" accept="image/*" onChange={handleAvatarFileUpload} className="hidden" />
                      </label>
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="font-sans font-bold text-sm text-stone-800 dark:text-stone-100 truncate">
                        {candidateName || "Shopon"}
                      </h4>
                      <div className="text-[10px] font-mono font-bold text-stone-400 uppercase tracking-wider space-y-0.5 mt-0.5">
                        <p>ID: 12365489</p>
                        <p className="text-blue-600 dark:text-sky-400 font-semibold">IELTS Academic Scholar</p>
                      </div>
                    </div>
                  </div>

                  {/* Custom Profile Avatar Picker */}
                  <div className="space-y-2 p-3.5 rounded-2xl bg-stone-50/70 dark:bg-stone-950/70 border border-stone-200/80 dark:border-stone-800">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400 font-bold block flex items-center gap-1">
                        <ImageIcon className="h-3 w-3 text-blue-600 dark:text-sky-400" />
                        <span>Profile Picture / Avatar</span>
                      </label>
                      {candidateAvatar && (
                        <button
                          type="button"
                          onClick={() => setCandidateAvatar("")}
                          className="text-[9px] font-mono text-rose-500 hover:underline cursor-pointer flex items-center gap-0.5"
                        >
                          <RotateCcw className="h-2.5 w-2.5" /> Reset
                        </button>
                      )}
                    </div>

                    {/* Upload button & Quick preset list */}
                    <div className="flex items-center gap-2 pt-1">
                      <label className="flex-1 cursor-pointer bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-xl text-xs font-bold transition text-center flex items-center justify-center gap-1.5 shadow-xs">
                        <Upload className="h-3.5 w-3.5" />
                        <span>Upload Photo</span>
                        <input type="file" accept="image/*" onChange={handleAvatarFileUpload} className="hidden" />
                      </label>
                    </div>

                    {/* Preset Avatars */}
                    <div className="pt-2">
                      <span className="text-[9px] font-mono text-stone-400 block mb-1.5 font-bold">Or select a preset scholar avatar:</span>
                      <div className="grid grid-cols-6 gap-2">
                        {PRESET_AVATARS.map((avatar, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setCandidateAvatar(avatar.url)}
                            title={avatar.name}
                            className={`h-9 w-9 rounded-full overflow-hidden border-2 transition cursor-pointer hover:scale-105 shrink-0 ${
                              candidateAvatar === avatar.url ? "border-blue-600 ring-2 ring-blue-500/30" : "border-stone-200 dark:border-stone-700 opacity-80 hover:opacity-100"
                            }`}
                          >
                            <img src={avatar.url} alt={avatar.name} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Profile Edit Input */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono uppercase tracking-wider text-stone-400 dark:text-stone-500 font-bold block">
                      Edit Candidate Name
                    </label>
                    <input
                      type="text"
                      value={candidateName}
                      onChange={(e) => setCandidateName(e.target.value)}
                      placeholder="Enter candidate registration name..."
                      className="w-full px-4 py-2.5 bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-xl text-xs font-semibold text-stone-800 dark:text-stone-100 focus:outline-hidden focus:ring-2 focus:ring-[#002147]/20 focus:border-[#002147] transition-all"
                    />
                  </div>

                  {/* Quick Academic Progress Stats */}
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <div className="p-3.5 rounded-xl border border-stone-150 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-950/50">
                      <span className="text-[9px] font-mono text-stone-400 dark:text-stone-500 block uppercase font-bold tracking-wider">
                        Highlighter Points
                      </span>
                      <span className="text-xl font-serif font-black text-[#002147] dark:text-stone-200 mt-1 block">
                        {totalHighlightsCount} pts
                      </span>
                    </div>

                    <div className="p-3.5 rounded-xl border border-stone-150 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-950/50">
                      <span className="text-[9px] font-mono text-stone-400 dark:text-stone-500 block uppercase font-bold tracking-wider">
                        Practice Benchmark
                      </span>
                      <span className="text-xl font-serif font-black text-[#002147] dark:text-stone-200 mt-1 block">
                        BAND 9.0
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer buttons */}
                <div className="pt-4 border-t border-stone-100 dark:border-stone-800">
                  <button
                    onClick={() => setShowProfileModal(false)}
                    className="w-full py-3 rounded-xl bg-[#002147] dark:bg-stone-150 text-white dark:text-stone-950 text-xs font-black uppercase tracking-wider hover:opacity-90 transition cursor-pointer font-mono"
                  >
                    Save & Close Profile
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
  );
}
