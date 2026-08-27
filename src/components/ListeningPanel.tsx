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
  Pause
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { getListeningTestDuration } from "../data/listeningData";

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
  isFullMockMode?: boolean;
  onProceedToReading?: (score: { correct: number; total: number; band: string; perc: number }) => void;
  onProceedToWriting?: (score: { correct: number; total: number; band: string; perc: number }) => void;
  onViewResults?: () => void;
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
  selectedTestId = 1,
  timeLeft = getListeningTestDuration(selectedTestId),
  isSubmitted = false,
  setIsSubmitted,
  setHistoricalScores,
  candidateName = "Candidate Academic 01",
  onNotesClick,
  onReviewClick,
  isFullMockMode = false,
  onProceedToReading,
  onProceedToWriting,
  onViewResults
}: ListeningPanelProps) {
  
  const [showSubmitConfirm, setShowSubmitConfirm] = React.useState(false);
  const [showReportModal, setShowReportModal] = React.useState(isSubmitted);
  const [reportData, setReportData] = React.useState<ReportData | null>(null);
  const [iframeLoaded, setIframeLoaded] = React.useState(false);
  const userDismissedModalRef = React.useRef(false);
  
  const iframeRef = React.useRef<HTMLIFrameElement>(null);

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
      if (!userDismissedModalRef.current) {
        setShowReportModal(true);
      }
      if (iframeLoaded) {
        pauseIframeAudio();
        const rep = triggerEvaluation();
        if (rep) {
          setReportData(rep);
        }
      }
    }
  }, [isSubmitted, iframeLoaded, pauseIframeAudio]);

  // Continuously ensure audio is stopped if in submitted / explanation mode
  React.useEffect(() => {
    if (!isSubmitted) return;
    pauseIframeAudio();
    const interval = setInterval(() => {
      pauseIframeAudio();
    }, 500);
    return () => clearInterval(interval);
  }, [isSubmitted, pauseIframeAudio]);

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

  const getFormattedDate = () => {
    const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' };
    return new Date().toLocaleDateString('en-GB', options);
  };

  // Storage key for highlights based on active test url
  const rawUrl = testIdNum === 100 || testIdNum === 10
    ? "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/ADV%20LISTENING/TEST-10.html"
    : testIdNum === 90 || testIdNum === 9
    ? "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/ADV%20LISTENING/TEST-9.html"
    : testIdNum === 80 || testIdNum === 8
    ? "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/ADV%20LISTENING/Test-08.html"
    : testIdNum === 70 || testIdNum === 7
    ? "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/ADV%20LISTENING/Test-07.html"
    : testIdNum === 60 || testIdNum === 6
    ? "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/ADV%20LISTENING/Test-06.html"
    : testIdNum === 50 || testIdNum === 5
    ? "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/ADV%20LISTENING/Test-05.html"
    : testIdNum === 40 || testIdNum === 4
    ? "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/ADV%20LISTENING/Test-04.html"
    : testIdNum === 30 || testIdNum === 3
    ? "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/ADV%20LISTENING/Test-03.html"
    : testIdNum === 20 || testIdNum === 2 
    ? "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/ADV%20LISTENING/Test-02.html" 
    : "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/ADV%20LISTENING/Test-01.html";

  const testNumStr = getTestNumStr();

  const [htmlContent, setHtmlContent] = useState<string | null>(null);
  const [isLoadingHtml, setIsLoadingHtml] = useState<boolean>(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);

  const prepareListeningHtmlForIframe = (rawHtml: string, testNumber: string): string => {
    if (!rawHtml) return "";
    let html = rawHtml;

    const origin = typeof window !== "undefined" ? window.location.origin : "";

    // 1. Injected Base Href:
    // In srcDoc iframe, setting full base URL ensures all relative URLs resolve directly from the app domain
    if (/<base\s+href=/i.test(html)) {
      html = html.replace(/<base\s+href=["'][^"']*["']\s*\/?>/i, `<base href="${origin}/">`);
    } else if (/<head>/i.test(html)) {
      html = html.replace(/<head>/i, `<head>\n  <base href="${origin}/">`);
    } else {
      html = `<head><base href="${origin}/"></head>\n` + html;
    }

    // 2. Map of all 10 IELTS Tests with direct authentic IELTS audio tracks
    const directAudioMap: Record<string, Record<number, string>> = {
      "1": {
        1: "https://ieltstrainingonline.com/wp-content/uploads/2022/06/cam17-test1-part1.mp3",
        2: "https://ieltstrainingonline.com/wp-content/uploads/2021/07/Cam13-Test2-Section2.mp3",
        3: "https://ieltstrainingonline.com/wp-content/uploads/2026/07/cam21-test3-part3.MP3",
        4: "https://ieltstrainingonline.com/wp-content/uploads/2021/07/Cam16-Test4-Part4.mp3"
      },
      "2": {
        1: "https://ieltstrainingonline.com/wp-content/uploads/2021/07/Cam12-Test1-Section1.mp3",
        2: "https://ieltstrainingonline.com/wp-content/uploads/2023/06/cam18-test2-part2.mp3",
        3: "https://ieltstrainingonline.com/wp-content/uploads/2021/07/Cam15-Test3-Part3.m4a",
        4: "https://ieltstrainingonline.com/wp-content/uploads/2025/07/cam20-test4-part4.MP3"
      },
      "3": {
        1: "https://ieltstrainingonline.com/wp-content/uploads/2024/07/cam19-test1-part1.m4a",
        2: "https://ieltstrainingonline.com/wp-content/uploads/2021/07/Cam11-Test2-Section2.mp3",
        3: "https://ieltstrainingonline.com/wp-content/uploads/2021/07/Cam14-Test3-Section3.mp3",
        4: "https://ieltstrainingonline.com/wp-content/uploads/2022/06/cam17-test4-part4.mp3"
      },
      "4": {
        1: "https://ieltstrainingonline.com/wp-content/uploads/2021/07/Cam16-Test1-Part1.mp3",
        2: "https://ieltstrainingonline.com/wp-content/uploads/2026/07/cam21-test2-part2.MP3",
        3: "https://ieltstrainingonline.com/wp-content/uploads/2023/06/cam18-test3-part3.mp3",
        4: "https://ieltstrainingonline.com/wp-content/uploads/2021/07/Cam13-Test4-Section4.mp3"
      },
      "5": {
        1: "https://ieltstrainingonline.com/wp-content/uploads/2021/07/Cam14-Test1-Section1.mp3",
        2: "https://ieltstrainingonline.com/wp-content/uploads/2025/07/cam20-test2-part2.MP3",
        3: "https://ieltstrainingonline.com/wp-content/uploads/2021/07/Cam12-Test3-Section3.mp3",
        4: "https://ieltstrainingonline.com/wp-content/uploads/2024/07/cam19-test4-part4.m4a"
      },
      "6": {
        1: "https://ieltstrainingonline.com/wp-content/uploads/2021/07/Cam15-Test1-Part1.m4a",
        2: "https://ieltstrainingonline.com/wp-content/uploads/2022/06/cam17-test2-part2.mp3",
        3: "https://ieltstrainingonline.com/wp-content/uploads/2021/07/Cam11-Test3-Section3.mp3",
        4: "https://ieltstrainingonline.com/wp-content/uploads/2023/06/cam18-test4-part4.mp3"
      },
      "7": {
        1: "https://ieltstrainingonline.com/wp-content/uploads/2026/07/cam21-test1-part1.MP3",
        2: "https://ieltstrainingonline.com/wp-content/uploads/2021/07/Cam16-Test2-Part2.mp3",
        3: "https://ieltstrainingonline.com/wp-content/uploads/2025/07/cam20-test3-part3.MP3",
        4: "https://ieltstrainingonline.com/wp-content/uploads/2021/07/Cam12-Test4-Section4.mp3"
      },
      "8": {
        1: "https://ieltstrainingonline.com/wp-content/uploads/2021/07/Cam13-Test1-Section1.mp3",
        2: "https://ieltstrainingonline.com/wp-content/uploads/2021/07/Cam15-Test2-Part2.m4a",
        3: "https://ieltstrainingonline.com/wp-content/uploads/2024/07/cam19-test3-part3.m4a",
        4: "https://ieltstrainingonline.com/wp-content/uploads/2021/07/Cam14-Test4-Section4.mp3"
      },
      "9": {
        1: "https://ieltstrainingonline.com/wp-content/uploads/2025/07/cam20-test1-part1.MP3",
        2: "https://ieltstrainingonline.com/wp-content/uploads/2021/07/Cam14-Test2-Section2.mp3",
        3: "https://ieltstrainingonline.com/wp-content/uploads/2022/06/cam17-test3-part3.mp3",
        4: "https://ieltstrainingonline.com/wp-content/uploads/2021/07/Cam11-Test4-Section4.mp3"
      },
      "10": {
        1: "https://ieltstrainingonline.com/wp-content/uploads/2023/06/cam18-test1-part1.mp3",
        2: "https://ieltstrainingonline.com/wp-content/uploads/2024/07/cam19-test2-part2.m4a",
        3: "https://ieltstrainingonline.com/wp-content/uploads/2021/07/Cam16-Test3-Part3.mp3",
        4: "https://ieltstrainingonline.com/wp-content/uploads/2026/07/cam21-test4-part4.MP3"
      }
    };

    const currentDirectMap = directAudioMap[testNumber] || directAudioMap["1"];
    const currentProxyMap: Record<number, string> = {
      1: `${origin}/api/audio-proxy?url=` + encodeURIComponent(currentDirectMap[1]),
      2: `${origin}/api/audio-proxy?url=` + encodeURIComponent(currentDirectMap[2]),
      3: `${origin}/api/audio-proxy?url=` + encodeURIComponent(currentDirectMap[3]),
      4: `${origin}/api/audio-proxy?url=` + encodeURIComponent(currentDirectMap[4])
    };

    // Replace audioSources in the HTML with our proxy URLs as primary for reliable CORS/streaming
    const audioSourcesRegex = /(const|let|var)\s+audioSources\s*=\s*\{[^}]*\};?/i;
    const replacementAudioSources = `const audioSources = {
      1: '${currentProxyMap[1]}',
      2: '${currentProxyMap[2]}',
      3: '${currentProxyMap[3]}',
      4: '${currentProxyMap[4]}'
    };`;

    if (audioSourcesRegex.test(html)) {
      html = html.replace(audioSourcesRegex, replacementAudioSources);
    }

    // 3. Inject bulletproof audio controller script into iframe head
    const audioPatchScript = `
<script>
(function() {
  var directMap = ${JSON.stringify(currentDirectMap)};
  var proxyMap = ${JSON.stringify(currentProxyMap)};
  var failoverAttempts = {};

  function notifyParent(isPlaying) {
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'IELTS_AUDIO_STATUS', isPlaying: !!isPlaying }, '*');
      }
    } catch(e) {}
  }

  function getAudioPlayer() {
    return document.getElementById('global-audio-player') || document.querySelector('audio');
  }

  function getAudioSrcForPart(part) {
    var p = part || (typeof currentPart !== 'undefined' ? currentPart : 1);
    if (failoverAttempts[p] && failoverAttempts[p] > 0) {
      return directMap[p] || proxyMap[p];
    }
    return proxyMap[p] || directMap[p];
  }

  function updateAllPlayIcons(isPlaying) {
    var playBtn = document.getElementById('play-pause-btn');
    if (playBtn) {
      if (isPlaying) {
        playBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>';
      } else {
        playBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
      }
    }
    var overlay = document.getElementById('play-overlay');
    if (overlay && isPlaying) {
      overlay.remove();
    }
  }

  function showInteractivePlayOverlay() {
    var overlay = document.getElementById('play-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'play-overlay';
      overlay.style.cssText = 'position:fixed;top:68px;left:50%;transform:translateX(-50%);background:linear-gradient(135deg,#1d4ed8,#2563eb);color:#ffffff;padding:10px 24px;border-radius:9999px;cursor:pointer;z-index:9999;font-weight:700;font-size:13px;font-family:system-ui,-apple-system,sans-serif;box-shadow:0 10px 25px -5px rgba(29,78,216,0.5);display:flex;align-items:center;gap:8px;border:1.5px solid rgba(255,255,255,0.3);letter-spacing:0.5px;transition:all 0.2s;';
      overlay.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg><span>Click to Start Listening Audio</span>';
      overlay.onclick = function() {
        window.playAudio();
      };
      document.body.appendChild(overlay);
    }
  }

  window.playAudio = function() {
    var ap = getAudioPlayer();
    if (!ap) return;
    var p = (typeof currentPart !== 'undefined' && currentPart) ? currentPart : 1;
    var expectedSrc = getAudioSrcForPart(p);
    
    if (!ap.src || ap.src === '' || ap.src === window.location.href || ap.src.endsWith('/')) {
      ap.src = expectedSrc;
      ap.load();
    }
    ap.volume = 1;
    
    var playPromise = ap.play();
    if (playPromise !== undefined) {
      playPromise.then(function() {
        updateAllPlayIcons(true);
        notifyParent(true);
        var overlay = document.getElementById('play-overlay');
        if (overlay) overlay.remove();
      }).catch(function(err) {
        console.log('[IELTS Audio]: Autoplay restricted by browser policy. Displaying start button.');
        showInteractivePlayOverlay();
        updateAllPlayIcons(false);
        notifyParent(false);
      });
    }
  };

  window.pauseAudio = function() {
    var ap = getAudioPlayer();
    if (!ap) return;
    ap.pause();
    updateAllPlayIcons(false);
    notifyParent(false);
  };

  window.toggleAudio = function() {
    var ap = getAudioPlayer();
    if (!ap) return;
    if (ap.paused) {
      window.playAudio();
    } else {
      window.pauseAudio();
    }
  };

  window.switchToPartSafe = function(p, andPlay) {
    if (typeof andPlay === 'undefined') andPlay = true;
    var ap = getAudioPlayer();
    if (!ap) return;
    
    var targetSrc = getAudioSrcForPart(p);
    ap.src = targetSrc;
    ap.load();
    
    if (andPlay) {
      var promise = ap.play();
      if (promise !== undefined) {
        promise.then(function() {
          updateAllPlayIcons(true);
          notifyParent(true);
        }).catch(function() {
          showInteractivePlayOverlay();
        });
      }
    }
  };

  document.addEventListener('DOMContentLoaded', function() {
    var ap = getAudioPlayer();
    if (ap) {
      ap.volume = 1;
      ap.src = getAudioSrcForPart(1);
      ap.load();

      ap.addEventListener('play', function() {
        updateAllPlayIcons(true);
        notifyParent(true);
      });

      ap.addEventListener('pause', function() {
        updateAllPlayIcons(false);
        notifyParent(false);
      });

      ap.addEventListener('ended', function() {
        updateAllPlayIcons(false);
        notifyParent(false);
        var p = (typeof currentPart !== 'undefined') ? currentPart : 1;
        if (p < 4) {
          setTimeout(function() {
            if (typeof switchToPart === 'function') {
              switchToPart(p + 1, true);
            }
          }, 1200);
        }
      });

      // Failover to direct or proxy source on error
      ap.addEventListener('error', function(e) {
        var p = (typeof currentPart !== 'undefined') ? currentPart : 1;
        failoverAttempts[p] = (failoverAttempts[p] || 0) + 1;
        if (failoverAttempts[p] <= 2) {
          var fallback = (failoverAttempts[p] === 1) ? directMap[p] : proxyMap[p];
          if (fallback && ap.src !== fallback) {
            console.warn('[IELTS Audio] Switching to fallback source for Part ' + p + ':', fallback);
            ap.src = fallback;
            ap.load();
            ap.play().catch(function() {});
          }
        }
      });

      // Try initial playback
      window.playAudio();
    }

    // Attach click handler to in-page play button if present
    var pb = document.getElementById('play-pause-btn');
    if (pb) {
      pb.onclick = function(e) {
        e.stopPropagation();
        window.toggleAudio();
      };
    }
  });

  // Export helper aliases
  window.playAudioDirectly = window.playAudio;
  window.showPlayButton = showInteractivePlayOverlay;
  window.showPlayOverlay = showInteractivePlayOverlay;
})();
</script>
`;

    if (/<head>/i.test(html)) {
      html = html.replace(/<head>/i, `<head>\n${audioPatchScript}`);
    } else {
      html = audioPatchScript + html;
    }

    return html;
  };

  const loadListeningTest = useCallback(async (testNum: string, supabaseUrl: string) => {
    setIsLoadingHtml(true);
    setFetchError(null);

    // 1. Direct fetch from the exact Supabase storage URL provided for the test
    try {
      const res = await fetch(supabaseUrl);
      if (!res.ok) {
        throw new Error(`Direct Supabase fetch HTTP ${res.status}`);
      }
      const text = await res.text();
      if (text && (text.includes('question-part') || text.includes('global-audio-player') || text.includes('part-1'))) {
        setHtmlContent(prepareListeningHtmlForIframe(text, testNum));
        setIsLoadingHtml(false);
        return;
      }
    } catch (directErr: any) {
      console.warn(`Direct Supabase fetch for Test ${testNum} encountered notice, trying server proxy:`, directErr);
    }

    // 2. Fallback to server-side proxy route (/api/listening-test/:id)
    try {
      const proxyRes = await fetch(`/api/listening-test/${testNum}`);
      if (proxyRes.ok) {
        const proxyText = await proxyRes.text();
        if (proxyText && (proxyText.includes('question-part') || proxyText.includes('global-audio-player') || proxyText.includes('part-1'))) {
          setHtmlContent(prepareListeningHtmlForIframe(proxyText, testNum));
          setIsLoadingHtml(false);
          return;
        }
      }
    } catch (proxyErr: any) {
      console.warn(`Proxy fetch for Test ${testNum} encountered notice, trying local static fallback:`, proxyErr);
    }

    // 3. Fallback to local static file (/listening_test:id.html)
    try {
      const staticRes = await fetch(`/listening_test${testNum}.html`);
      if (!staticRes.ok) {
        throw new Error(`Static file HTTP ${staticRes.status}`);
      }
      const staticText = await staticRes.text();
      const isSpaFallback = staticText.includes('<div id="root">') && !staticText.includes('global-audio-player') && !staticText.includes('question-part');
      if (isSpaFallback) {
        throw new Error(`Static file was intercepted by SPA fallback`);
      }

      setHtmlContent(prepareListeningHtmlForIframe(staticText, testNum));
      setIsLoadingHtml(false);
    } catch (fallbackErr: any) {
      console.error("Listening HTML load failed completely:", fallbackErr);
      setFetchError(`Could not load listening test (Test ${testNum}). Please check your connection and retry.`);
      setIsLoadingHtml(false);
    }
  }, []);

  useEffect(() => {
    loadListeningTest(testNumStr, rawUrl);
  }, [loadListeningTest, testNumStr, rawUrl]);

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
    if (scaled >= 6) return "3.5";
    if (scaled >= 4) return "3.0";
    if (scaled >= 2) return "2.5";
    return "0.0";
  };

  // Extract evaluations from the iframe
  const triggerEvaluation = () => {
    const iframe = iframeRef.current;
    if (!iframe) return null;
    try {
      const win = iframe.contentWindow;
      const doc = iframe.contentDocument || win?.document;
      if (!win || !doc) return null;

      // Call the checkAnswers function inside the iframe
      if (typeof (win as any).checkAnswers === "function") {
        (win as any).checkAnswers();
      }

      // Hide the default modal inside the iframe
      const nativeModal = doc.getElementById('result-modal');
      if (nativeModal) {
        nativeModal.style.setProperty('display', 'none', 'important');
      }

      // Parse score-summary
      const summaryText = doc.getElementById('score-summary')?.textContent || "";
      
      const cards = doc.querySelectorAll('#analysis-panel .analysis-card');
      let overall = "0/40";
      let band = "0";
      let part1 = "0/10";
      let part2 = "0/10";
      let part3 = "0/10";
      let part4 = "0/10";

      cards.forEach(card => {
        const label = card.querySelector('.label')?.textContent?.trim()?.toLowerCase();
        const val = card.querySelector('.value')?.textContent?.trim();
        if (label && val) {
          if (label === 'overall') overall = val;
          else if (label === 'band') band = val;
          else if (label === 'part 1') part1 = val;
          else if (label === 'part 2') part2 = val;
          else if (label === 'part 3') part3 = val;
          else if (label === 'part 4') part4 = val;
        }
      });

      // Extract details table
      const rows = doc.querySelectorAll('#result-details table tr');
      const tableData: QuestionResult[] = [];
      rows.forEach((row, idx) => {
        if (idx === 0) return; // skip header
        const cols = row.querySelectorAll('td');
        if (cols.length >= 4) {
          const qNum = parseInt(cols[0].textContent || '0', 10);
          const userAns = cols[1].textContent || '';
          const correctAns = cols[2].textContent || '';
          const isAnsFilled = userAns.trim().length > 0 && userAns.trim().toLowerCase() !== "no answer";
          const isCorrect = isAnsFilled && (cols[3].classList.contains('result-correct') || cols[3].textContent?.includes('✔') || false);
          tableData.push({ q: qNum, user: isAnsFilled ? userAns : "Unanswered (Skipped)", correct: correctAns, isCorrect });

          // Style table cells for clear visual feedback
          if (!isAnsFilled) {
            cols[1].style.backgroundColor = '#fef2f2';
            cols[1].style.color = '#dc2626';
            cols[1].style.fontWeight = 'bold';
            cols[1].textContent = 'Unanswered';
          }
          cols[2].style.backgroundColor = '#f0fdf4';
          cols[2].style.color = '#15803d';
          cols[2].style.fontWeight = 'bold';
        }
      });

      // Highlight inputs directly inside the test iframe: Unanswered in Red, Correct answers in Green
      const inputs = doc.querySelectorAll('.answer-input, input[type="text"], select');
      inputs.forEach((inp: any, idx: number) => {
        const qNum = idx + 1;
        const qItem = tableData.find(t => t.q === qNum);
        const val = (inp.value || '').trim();
        
        if (!val || val === '' || val.toLowerCase() === 'unanswered') {
          inp.style.backgroundColor = '#fef2f2';
          inp.style.borderColor = '#ef4444';
          inp.style.color = '#b91c1c';
          inp.placeholder = 'Unanswered';
        } else if (qItem?.isCorrect) {
          inp.style.backgroundColor = '#f0fdf4';
          inp.style.borderColor = '#22c55e';
          inp.style.color = '#15803d';
        } else {
          inp.style.backgroundColor = '#fef2f2';
          inp.style.borderColor = '#f87171';
          inp.style.color = '#991b1b';
        }

        // Display correct answer in green next to the question input
        if (qItem && qItem.correct && !inp.parentNode?.querySelector('.listening-correct-badge')) {
          const badge = doc.createElement('span');
          badge.className = 'listening-correct-badge';
          badge.style.cssText = 'display: inline-flex; align-items: center; margin-left: 8px; font-weight: 800; color: #15803d; background-color: #f0fdf4; border: 1px solid #86efac; border-radius: 6px; padding: 2px 8px; font-size: 12px; font-family: monospace; shadow: 0 1px 2px rgba(0,0,0,0.05);';
          badge.textContent = `✓ Correct: ${qItem.correct}`;
          if (inp.nextSibling) {
            inp.parentNode?.insertBefore(badge, inp.nextSibling);
          } else {
            inp.parentNode?.appendChild(badge);
          }
        }
      });

      // Compute accurate counts and band score
      let correctCount = 0;
      let answeredCount = 0;
      tableData.forEach(q => {
        if (q.isCorrect) correctCount++;
        if (q.user && !q.user.includes("Unanswered") && !q.user.includes("Skipped")) {
          answeredCount++;
        }
      });
      const totalQuestions = tableData.length || 40;
      const skippedCount = Math.max(0, totalQuestions - answeredCount);

      if (tableData.length > 0) {
        overall = `${correctCount}/${totalQuestions}`;
        band = getListeningBandScore(correctCount, totalQuestions);
      } else {
        // Fallback calculations: Count only correctly evaluated or non-empty fields
        const inputs = doc.querySelectorAll('.answer-input, input[type="text"]');
        inputs.forEach((inp: any) => {
          if (inp.value && inp.value.trim().length > 0) answeredCount++;
          if (inp.classList.contains('correct') || inp.getAttribute('data-correct') === 'true') {
            correctCount++;
          }
        });
        overall = `${correctCount}/40`;
        band = getListeningBandScore(correctCount, 40);
      }

      const nextReport: ReportData = {
        overall,
        band,
        part1,
        part2,
        part3,
        part4,
        questions: tableData,
        summaryText,
        correctCount,
        answeredCount,
        skippedCount,
        totalQuestions
      };

      setReportData(nextReport);
      return nextReport;
    } catch (e) {
      console.error("Error evaluating answers from iframe:", e);
      return null;
    }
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
        if (!userDismissedModalRef.current) {
          setShowReportModal(true);
        }
      }, 500);
    }
  };

  // Full Mock intermediate screen state
  const [showFullMockNextScreen, setShowFullMockNextScreen] = useState(false);
  const [pendingScorePayload, setPendingScorePayload] = useState<any>(null);

  // Submit test flow
  const handleConfirmSubmit = () => {
    userDismissedModalRef.current = false;
    setShowSubmitConfirm(false);
    if (setIsSubmitted) {
      setIsSubmitted(true);
    }

    // Trigger checkAnswers and scrape report data
    setTimeout(() => {
      const data = triggerEvaluation();
      const correctCount = data ? data.questions.filter(q => q.isCorrect).length : 0;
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
          submittedAt: Date.now()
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
          perc: percentage
        };
        setPendingScorePayload(scorePayload);
        setShowFullMockNextScreen(true);
      } else if (data) {
        setShowReportModal(true);
      }
    }, 100);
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

  const toggleHeaderAudio = (e: React.MouseEvent) => {
    e.stopPropagation();
    const iframe = iframeRef.current;
    if (!iframe) return;
    try {
      const win = iframe.contentWindow as any;
      if (win && typeof win.toggleAudio === 'function') {
        win.toggleAudio();
      } else {
        const doc = iframe.contentDocument || win?.document;
        if (!doc) return;
        const audioPlayer = (doc.getElementById('global-audio-player') || doc.querySelector('audio')) as HTMLAudioElement;
        if (audioPlayer) {
          if (audioPlayer.paused) {
            audioPlayer.play().then(() => setIsAudioPlaying(true)).catch(() => {});
          } else {
            audioPlayer.pause();
            setIsAudioPlaying(false);
          }
        }
      }
    } catch (e) {}
  };

  return (
    <div
      className={`h-screen flex flex-col overflow-hidden font-sans ${darkMode ? "bg-stone-900 text-stone-100 dark" : "bg-[#FAF8F5] text-stone-900"}`}
    >
      
      {/* Top Header Bar */}
      <header className="flex items-center justify-between px-6 py-3 border-b border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 shrink-0 z-10 select-none">
        <div className="flex items-center space-x-4">
          <button
            onClick={onGoBack}
            className="p-2 rounded-xl border border-stone-200 hover:bg-stone-50 dark:border-stone-800 dark:hover:bg-stone-850 transition cursor-pointer text-stone-600 dark:text-stone-300"
            title="Back to Dashboard"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <span className="text-[10px] font-mono tracking-widest text-[#C5A059] uppercase block font-bold">
              Listening desk
            </span>
            <h1 className="font-serif text-sm font-bold text-stone-950 dark:text-stone-100">
              IELTS Listening Test {getTestNumStr()}
            </h1>
          </div>
        </div>

        {/* Dynamic Timer Capsule & Notes/Review Buttons - Placed together as requested */}
        <div className="flex items-center space-x-3">
          {/* Clock timer display */}
          {!isSubmitted && (
            <div className="flex items-center space-x-2 rounded-full border border-red-500/50 bg-red-50/25 dark:bg-red-950/15 px-5 py-1.5 text-sm transition-all shadow-2xs">
              <Clock className="h-4 w-4 text-red-500 animate-pulse" />
              <span className="font-mono text-base font-bold text-stone-850 dark:text-stone-100 tracking-tight text-center min-w-[70px]">
                {formatTime(timeLeft)}
              </span>
            </div>
          )}

          {isSubmitted && (
            <div className="flex items-center space-x-2 rounded-full border border-emerald-500/50 bg-emerald-50/25 dark:bg-emerald-950/15 px-4 py-1.5 text-xs font-mono font-bold uppercase text-emerald-600 dark:text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Test Completed</span>
            </div>
          )}

          {/* Audio Player Control Button in Header */}
          {!isSubmitted && (
            <button
              onClick={toggleHeaderAudio}
              className={`flex items-center space-x-1.5 border rounded-lg px-3.5 py-1.5 text-xs font-bold transition cursor-pointer shadow-2xs ${
                isAudioPlaying 
                  ? "border-amber-500/50 bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300"
                  : "border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 hover:bg-stone-50 dark:hover:bg-stone-750 text-stone-750 dark:text-stone-200"
              }`}
              title={isAudioPlaying ? "Pause Audio" : "Play Audio"}
            >
              {isAudioPlaying ? (
                <>
                  <Pause className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  <span>Audio Playing</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 text-emerald-600 dark:text-emerald-400 fill-emerald-600 dark:fill-emerald-400" />
                  <span>Play Audio</span>
                </>
              )}
            </button>
          )}

          {/* Notes Button next to Timer */}
          <button
            onClick={onNotesClick}
            className="flex items-center space-x-1.5 border border-stone-300 dark:border-stone-700 rounded-lg bg-white dark:bg-stone-800 hover:bg-stone-50 dark:hover:bg-stone-750 px-3.5 py-1.5 text-xs font-bold text-stone-750 dark:text-stone-200 transition cursor-pointer shadow-2xs"
            title="Studying Notes"
          >
            <FileText className="h-4 w-4 text-stone-500 dark:text-stone-400" />
            <span>Notes</span>
          </button>

          {/* Review Button next to Timer */}
          <button
            onClick={onReviewClick}
            className="flex items-center space-x-1.5 border border-stone-300 dark:border-stone-700 rounded-lg bg-white dark:bg-stone-800 hover:bg-stone-50 dark:hover:bg-stone-750 px-3.5 py-1.5 text-xs font-bold text-stone-750 dark:text-stone-200 transition cursor-pointer shadow-2xs"
            title="Review questions statuses"
          >
            <CheckSquare className="h-4 w-4 text-stone-500 dark:text-stone-400" />
            <span>Review</span>
          </button>
        </div>

        {/* Action Button: Status Done, Score Report & Back to Mock Folder */}
        <div className="flex items-center space-x-2">
          {isSubmitted ? (
            <>
              <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 text-xs font-mono font-bold uppercase tracking-wider">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <span>Status: Done</span>
              </div>
              <button
                onClick={() => {
                  userDismissedModalRef.current = false;
                  pauseIframeAudio();
                  triggerEvaluation();
                  if (onViewResults) {
                    onViewResults();
                  } else {
                    setShowReportModal(true);
                  }
                }}
                className="px-3.5 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition cursor-pointer shadow-xs flex items-center space-x-1"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Score Report</span>
              </button>
              <button
                onClick={onGoBack}
                className="px-4 py-2 bg-stone-900 hover:bg-stone-800 dark:bg-stone-800 dark:hover:bg-stone-700 text-white rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition cursor-pointer shadow-xs"
              >
                Back to Mock Folder
              </button>
            </>
          ) : (
            <button
              onClick={() => setShowSubmitConfirm(true)}
              className="px-5 py-2 bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-600 hover:from-blue-800 hover:to-indigo-700 text-white rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition cursor-pointer shadow-xs border border-blue-400/20"
            >
              {isFullMockMode ? "Submit Listening Test" : "Submit Test"}
            </button>
          )}
        </div>
      </header>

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
          ) : fetchError ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-stone-50 dark:bg-stone-900 z-10 p-6 space-y-4">
              <div className="p-3 bg-red-100 text-red-600 rounded-full dark:bg-red-950 dark:text-red-400">
                <AlertTriangle className="h-8 w-8" />
              </div>
              <p className="text-sm font-semibold text-red-600 dark:text-red-400 text-center">{fetchError}</p>
              <button
                onClick={() => {
                  loadListeningTest(testNumStr, rawUrl);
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
