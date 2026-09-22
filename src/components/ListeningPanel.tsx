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
import { getListeningTestDuration, listeningQuestions } from "../data/listeningData";
import { checkQuestionAnswer } from "./QuestionPanel";
import Navbar from "./Navbar";
import { supabase } from "../lib/supabase";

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
  const [showReportModal, setShowReportModal] = React.useState(isSubmitted);
  const [reportData, setReportData] = React.useState<ReportData | null>(null);
  const [iframeLoaded, setIframeLoaded] = React.useState(false);
  const userDismissedModalRef = React.useRef(false);
  
  const iframeRef = React.useRef<HTMLIFrameElement>(null);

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

  const testNumStr = getTestNumStr();
  const storageKey = `ielts_listening_hl_${testNumStr}`;

  const [htmlContent, setHtmlContent] = useState<string | null>(null);
  const [isLoadingHtml, setIsLoadingHtml] = useState<boolean>(true);
  const [isUpgradeRequired, setIsUpgradeRequired] = useState<boolean>(false);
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

    // 3. Inject bulletproof audio controller script and ash header layout into iframe head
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
    var playBtns = document.querySelectorAll('.part-play-btn, #play-pause-btn');
    playBtns.forEach(function(playBtn) {
      playBtn.style.display = 'none';
      playBtn.style.pointerEvents = 'none';
    });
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

  // Sound pause is strictly disabled during active IELTS examination
  window.pauseAudio = function(force) {
    if (force === true) {
      var ap = getAudioPlayer();
      if (!ap) return;
      ap.pause();
      updateAllPlayIcons(false);
      notifyParent(false);
    }
  };

  window.toggleAudio = function() {
    var ap = getAudioPlayer();
    if (!ap) return;
    if (ap.paused) {
      window.playAudio();
    }
    // No pause option once audio is playing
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

  function setupPartHeadersAndAudio() {
    var ap = getAudioPlayer();
    var oldHeader = document.querySelector('.header');
    if (oldHeader) {
      oldHeader.style.display = 'none';
    }

    var partHeaders = document.querySelectorAll('.part-header');
    partHeaders.forEach(function(ph, idx) {
      // Check if already has part-audio-controls
      if (!ph.querySelector('.part-audio-controls')) {
        // Ensure text is wrapped cleanly
        var childPs = ph.querySelectorAll('p');
        var textWrapper = document.createElement('div');
        textWrapper.className = 'part-header-text';
        childPs.forEach(function(p) {
          textWrapper.appendChild(p);
        });
        ph.innerHTML = '';
        ph.appendChild(textWrapper);

        // Create audio control container on the right (Volume and Sound indicator only, NO pause button)
        var audioDiv = document.createElement('div');
        audioDiv.className = 'header-icons part-audio-controls';
        audioDiv.innerHTML = [
          '<div class="icon part-vol-btn" title="Mute/Unmute Audio">',
          '  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>',
          '</div>',
          '<input type="range" class="part-volume-slider" min="0" max="1" step="0.01" value="' + (ap ? ap.volume : 1) + '" title="Audio Volume">'
        ].join('');

        ph.appendChild(audioDiv);

        var playBtn = audioDiv.querySelector('.part-play-btn');
        if (playBtn) {
          playBtn.onclick = function(e) {
            e.stopPropagation();
            window.toggleAudio();
          };
        }

        var volSlider = audioDiv.querySelector('.part-volume-slider');
        if (volSlider) {
          volSlider.oninput = function(e) {
            e.stopPropagation();
            var val = parseFloat(this.value);
            if (ap) {
              ap.volume = val;
            }
            // Update all sliders
            document.querySelectorAll('.part-volume-slider, #volume-slider').forEach(function(s) {
              s.value = val;
              s.style.background = 'linear-gradient(to right, #2563eb ' + (val * 100) + '%, #d1d5db ' + (val * 100) + '%)';
            });
          };
          volSlider.style.background = 'linear-gradient(to right, #2563eb ' + (parseFloat(volSlider.value) * 100) + '%, #d1d5db ' + (parseFloat(volSlider.value) * 100) + '%)';
        }

        var volBtn = audioDiv.querySelector('.part-vol-btn');
        if (volBtn) {
          volBtn.onclick = function(e) {
            e.stopPropagation();
            if (!ap) return;
            if (ap.volume > 0) {
              ap.dataset.prevVol = ap.volume;
              ap.volume = 0;
            } else {
              ap.volume = parseFloat(ap.dataset.prevVol || '1');
            }
            document.querySelectorAll('.part-volume-slider, #volume-slider').forEach(function(s) {
              s.value = ap.volume;
              s.style.background = 'linear-gradient(to right, #2563eb ' + (ap.volume * 100) + '%, #d1d5db ' + (ap.volume * 100) + '%)';
            });
          };
        }
      }
    });
  }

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

      // Setup headers and controls
      setupPartHeadersAndAudio();

      // Try initial playback
      window.playAudio();
    }
  });

  // Export helper aliases
  window.playAudioDirectly = window.playAudio;
  window.showPlayButton = showInteractivePlayOverlay;
  window.showPlayOverlay = showInteractivePlayOverlay;
  window.setupPartHeadersAndAudio = setupPartHeadersAndAudio;
})();

// IELTS Reading-style Selection-based Floating Highlight Controller (100% identical to Reading with Add Note & Sticky Post-it Notes)
(function() {
  window.selectedRange = null;
  window.contextElement = null;
  window.currentEditingHlId = null;

  function ensureFloatingMenu() {
    var menu = document.getElementById('ielts-floating-highlight-menu');
    if (!menu) {
      menu = document.createElement('div');
      menu.id = 'ielts-floating-highlight-menu';
      menu.className = 'ielts-floating-menu selection-float-menu';
      menu.style.cssText = 'position:fixed;display:none;z-index:999999;background:#1e1d1b;color:#ffffff;border-radius:4px;box-shadow:0 10px 25px rgba(0,0,0,0.35);font-size:11px;font-family:system-ui,-apple-system,sans-serif;padding:0;border:1px solid #292524;user-select:none;flex-direction:row;align-items:center;overflow:hidden;animation:fadeIn 0.15s ease-out;';
      menu.innerHTML = '<button id="ielts-floating-note-btn" style="background:transparent;border:none;color:#ffffff;padding:6px 12px;font-size:11px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:4px;transition:background 0.15s;outline:none;">Add Note</button>' +
                       '<div id="ielts-floating-divider" style="width:1px;height:16px;background:#44403c;"></div>' +
                       '<button id="ielts-floating-hl-btn" style="background:transparent;border:none;color:#ffffff;padding:6px 12px;font-size:11px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:4px;transition:background 0.15s;outline:none;">Highlight</button>' +
                       '<button id="ielts-floating-rm-btn" style="background:transparent;border:none;color:#f87171;padding:6px 12px;font-size:11px;font-weight:600;cursor:pointer;display:none;align-items:center;gap:4px;transition:background 0.15s;outline:none;">Remove</button>';
      document.body.appendChild(menu);

      var noteBtn = document.getElementById('ielts-floating-note-btn');
      if (noteBtn) {
        noteBtn.onmousedown = function(e) {
          e.preventDefault();
          e.stopPropagation();
          window.addNoteFromSelection();
        };
        noteBtn.onclick = function(e) {
          e.preventDefault();
          e.stopPropagation();
          window.addNoteFromSelection();
        };
        noteBtn.onmouseenter = function() { this.style.backgroundColor = '#2c2a27'; };
        noteBtn.onmouseleave = function() { this.style.backgroundColor = 'transparent'; };
      }

      var hlBtn = document.getElementById('ielts-floating-hl-btn');
      if (hlBtn) {
        hlBtn.onmousedown = function(e) {
          e.preventDefault();
          e.stopPropagation();
          window.highlightText();
        };
        hlBtn.onclick = function(e) {
          e.preventDefault();
          e.stopPropagation();
          window.highlightText();
        };
        hlBtn.onmouseenter = function() { this.style.backgroundColor = '#2c2a27'; };
        hlBtn.onmouseleave = function() { this.style.backgroundColor = 'transparent'; };
      }

      var rmBtn = document.getElementById('ielts-floating-rm-btn');
      if (rmBtn) {
        rmBtn.onmousedown = function(e) {
          e.preventDefault();
          e.stopPropagation();
          window.clearHighlight();
        };
        rmBtn.onclick = function(e) {
          e.preventDefault();
          e.stopPropagation();
          window.clearHighlight();
        };
        rmBtn.onmouseenter = function() { this.style.backgroundColor = '#2c2a27'; };
        rmBtn.onmouseleave = function() { this.style.backgroundColor = 'transparent'; };
      }
    }
    return menu;
  }

  function ensureNotePopover() {
    var popover = document.getElementById('ielts-floating-note-popover');
    if (!popover) {
      popover = document.createElement('div');
      popover.id = 'ielts-floating-note-popover';
      popover.style.cssText = 'position:fixed;display:none;z-index:1000000;width:290px;background:#FFFDEE;color:#1c1917;border-radius:12px;box-shadow:0 15px 30px rgba(0,0,0,0.25);border:1px solid #fde68a;font-family:system-ui,-apple-system,sans-serif;padding:14px;box-sizing:border-box;flex-direction:column;gap:10px;text-align:left;animation:fadeIn 0.15s ease-out;';
      popover.innerHTML = '<div style="position:absolute;top:-6px;left:50%;transform:translateX(-50%) rotate(45deg);width:12px;height:12px;background:#FFFDEE;border-top:1px solid #fde68a;border-left:1px solid #fde68a;"></div>' +
                          '<div style="display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #fde68a;padding-bottom:6px;z-index:2;">' +
                            '<div style="display:flex;align-items:center;gap:6px;">' +
                              '<span style="width:10px;height:10px;border-radius:50%;background:#fbbf24;border:1px solid #d97706;display:inline-block;"></span>' +
                              '<span style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#92400e;">Highlight Note</span>' +
                            '</div>' +
                            '<button id="ielts-note-close-btn" style="background:none;border:none;cursor:pointer;color:#78716c;font-size:14px;line-height:1;padding:2px 4px;">✕</button>' +
                          '</div>' +
                          '<p id="ielts-note-quote" style="font-size:11px;color:#78716c;font-family:serif;font-style:italic;line-height:1.4;background:rgba(254,243,199,0.5);padding:6px 8px;border-radius:6px;margin:0;max-height:45px;overflow:hidden;text-overflow:ellipsis;"></p>' +
                          '<div style="display:flex;flex-direction:column;gap:4px;">' +
                            '<span style="font-size:9px;font-family:monospace;text-transform:uppercase;letter-spacing:0.05em;color:#a8a29e;font-weight:700;">Sticky Note Comment:</span>' +
                            '<textarea id="ielts-note-textarea" placeholder="Type your translation, hint, or study note..." maxlength="250" rows="3" style="width:100%;box-sizing:border-box;border-radius:6px;border:1px solid #fde68a;padding:8px;font-size:12px;font-family:serif;line-height:1.4;outline:none;background:#ffffff;resize:none;"></textarea>' +
                          '</div>' +
                          '<div style="display:flex;justify-content:space-between;align-items:center;padding-top:6px;border-top:1px solid #fef3c7;">' +
                            '<button id="ielts-note-delete-btn" style="background:none;border:none;color:#dc2626;font-size:10px;font-weight:700;cursor:pointer;padding:4px 8px;border-radius:4px;display:inline-flex;align-items:center;gap:4px;">Delete</button>' +
                            '<div style="display:flex;gap:6px;">' +
                              '<button id="ielts-note-cancel-btn" style="background:#ffffff;border:1px solid #e7e5e4;color:#57534e;font-size:10px;font-weight:700;cursor:pointer;padding:5px 10px;border-radius:4px;">Cancel</button>' +
                              '<button id="ielts-note-save-btn" style="background:#002147;border:none;color:#ffffff;font-size:10px;font-weight:700;cursor:pointer;padding:5px 12px;border-radius:4px;">Save Note</button>' +
                            '</div>' +
                          '</div>';
      document.body.appendChild(popover);

      document.getElementById('ielts-note-close-btn').onclick = function(e) {
        e.stopPropagation();
        closeNotePopover();
      };
      document.getElementById('ielts-note-cancel-btn').onclick = function(e) {
        e.stopPropagation();
        closeNotePopover();
      };
      document.getElementById('ielts-note-delete-btn').onclick = function(e) {
        e.stopPropagation();
        if (window.currentEditingHlId) {
          var targetSpan = document.querySelector('[data-hl-id="' + window.currentEditingHlId + '"]');
          if (targetSpan) {
            window.contextElement = targetSpan;
            window.clearHighlight();
          }
        }
        closeNotePopover();
      };
      document.getElementById('ielts-note-save-btn').onclick = function(e) {
        e.stopPropagation();
        var txt = document.getElementById('ielts-note-textarea').value.trim();
        if (window.currentEditingHlId) {
          var targetSpan = document.querySelector('[data-hl-id="' + window.currentEditingHlId + '"]');
          if (targetSpan) {
            targetSpan.setAttribute('data-note', txt);
            if (txt) {
              targetSpan.classList.add('has-comment-note');
              targetSpan.title = 'Note: ' + txt;
            } else {
              targetSpan.classList.remove('has-comment-note');
              targetSpan.removeAttribute('title');
            }
          }
        }
        closeNotePopover();
      };
    }
    return popover;
  }

  function closeNotePopover() {
    var popover = document.getElementById('ielts-floating-note-popover');
    if (popover) popover.style.display = 'none';
    window.currentEditingHlId = null;
  }

  function getActiveRange() {
    var sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && !sel.isCollapsed) {
      return sel.getRangeAt(0);
    }
    if (window.selectedRange && !window.selectedRange.collapsed) {
      return window.selectedRange;
    }
    return null;
  }

  function closeAllMenus() {
    var menu = document.getElementById('ielts-floating-highlight-menu');
    if (menu) menu.style.display = 'none';
    var cm = document.getElementById('contextMenu');
    if (cm) cm.style.display = 'none';
    var mt = document.getElementById('mobile-selection-menu');
    if (mt) mt.classList.add('hidden');
    window.contextElement = null;
  }

  window.closeContextMenu = closeAllMenus;
  window.closeCM = closeAllMenus;

  function showFloatingMenuForRange(range, hlTarget) {
    var menu = ensureFloatingMenu();
    if (!menu) return;

    var rect = null;
    if (range && !range.collapsed) {
      rect = range.getBoundingClientRect();
    } else if (hlTarget) {
      rect = hlTarget.getBoundingClientRect();
    }

    if (!rect || (rect.width === 0 && rect.height === 0)) {
      menu.style.display = 'none';
      return;
    }

    var noteBtn = document.getElementById('ielts-floating-note-btn');
    var hlBtn = document.getElementById('ielts-floating-hl-btn');
    var rmBtn = document.getElementById('ielts-floating-rm-btn');

    // Check if selection strictly overlaps an existing highlight
    var hasHighlightOverlap = false;
    if (hlTarget) {
      hasHighlightOverlap = true;
    } else if (range && !range.collapsed) {
      var allHls = document.querySelectorAll('.highlight, .comment-highlight');
      for (var i = 0; i < allHls.length; i++) {
        var h = allHls[i];
        try {
          var hlRange = document.createRange();
          hlRange.selectNodeContents(h);
          if (range.compareBoundaryPoints(Range.END_TO_START, hlRange) < 0 &&
              range.compareBoundaryPoints(Range.START_TO_END, hlRange) > 0) {
            hasHighlightOverlap = true;
            break;
          }
        } catch (err) {}
      }
    }

    if (hlBtn && rmBtn && noteBtn) {
      if (hasHighlightOverlap && (!range || range.collapsed)) {
        // Direct click on existing highlight: Show Add/Edit Note and Remove
        noteBtn.textContent = (hlTarget && hlTarget.getAttribute('data-note')) ? 'Edit Note' : 'Add Note';
        noteBtn.style.display = 'inline-flex';
        hlBtn.style.display = 'none';
        rmBtn.style.display = 'inline-flex';
      } else if (hasHighlightOverlap) {
        // Selection touches an existing highlight: show Add Note and Remove
        noteBtn.textContent = 'Add Note';
        noteBtn.style.display = 'inline-flex';
        hlBtn.style.display = 'none';
        rmBtn.style.display = 'inline-flex';
      } else {
        // Fresh unhighlighted selection: show Add Note & Highlight
        noteBtn.textContent = 'Add Note';
        noteBtn.style.display = 'inline-flex';
        hlBtn.style.display = 'inline-flex';
        rmBtn.style.display = 'none';
      }
    }

    menu.style.display = 'flex';
    var menuWidth = menu.offsetWidth || 170;
    var menuHeight = menu.offsetHeight || 32;

    // Center above selected text
    var left = rect.left + (rect.width / 2) - (menuWidth / 2);
    var top = rect.top - menuHeight - 8;

    // Viewport bounding checks
    if (top < 10) {
      top = rect.bottom + 8; // flip below if off-screen top
    }
    if (left < 10) left = 10;
    if (left + menuWidth > window.innerWidth - 10) {
      left = window.innerWidth - menuWidth - 10;
    }

    menu.style.left = left + 'px';
    menu.style.top = top + 'px';
  }

  window.highlightText = function() {
    var range = getActiveRange();
    if (!range || range.collapsed) {
      closeAllMenus();
      return;
    }

    var doc = range.startContainer.ownerDocument || document;
    var hlId = 'hl_' + Date.now() + '_' + Math.floor(Math.random() * 1000);

    try {
      // Direct surroundContents attempt if single DOM boundary
      if (range.startContainer === range.endContainer && range.startContainer.nodeType === Node.TEXT_NODE) {
        var span = doc.createElement('span');
        span.className = 'highlight';
        span.setAttribute('data-hl-id', hlId);
        
        var subRange = range.cloneRange();
        var contents = subRange.extractContents();
        span.appendChild(contents);
        subRange.insertNode(span);
      } else {
        // Multi-node selection: safely collect all overlapping text nodes
        var commonAncestor = range.commonAncestorContainer;
        var root = commonAncestor.nodeType === Node.TEXT_NODE ? commonAncestor.parentNode : commonAncestor;
        
        var textNodes = [];
        var tw = doc.createTreeWalker(root || doc.body, NodeFilter.SHOW_TEXT, null);
        var cur;
        while ((cur = tw.nextNode())) {
          if (!cur.textContent || cur.textContent.length === 0) continue;
          try {
            if (range.intersectsNode(cur)) {
              textNodes.push(cur);
            }
          } catch (e) {
            // Fallback check
            textNodes.push(cur);
          }
        }

        if (textNodes.length === 0 && range.startContainer.nodeType === Node.TEXT_NODE) {
          textNodes.push(range.startContainer);
        }

        // Apply highlighting to text nodes in reverse order
        textNodes.slice().reverse().forEach(function(n) {
          if (n.parentElement && n.parentElement.closest('.highlight')) {
            return;
          }
          var r = doc.createRange();
          r.selectNode(n);
          if (n === range.startContainer) {
            r.setStart(n, range.startOffset);
          }
          if (n === range.endContainer) {
            r.setEnd(n, range.endOffset);
          }
          if (!r.collapsed && r.toString().length > 0) {
            var s = doc.createElement('span');
            s.className = 'highlight';
            s.setAttribute('data-hl-id', hlId);
            try {
              var c = r.extractContents();
              s.appendChild(c);
              r.insertNode(s);
            } catch (err) {
              console.warn('Highlight node error:', err);
            }
          }
        });
      }
    } catch (e) {
      console.warn('Highlight execution fallback:', e);
      try {
        var spanFallback = doc.createElement('span');
        spanFallback.className = 'highlight';
        spanFallback.setAttribute('data-hl-id', hlId);
        var ext = range.extractContents();
        spanFallback.appendChild(ext);
        range.insertNode(spanFallback);
      } catch (errFallback) {
        console.error('All highlight methods failed:', errFallback);
      }
    }

    var sel = window.getSelection();
    if (sel) {
      try { sel.removeAllRanges(); } catch (e) {}
    }
    window.selectedRange = null;
    closeAllMenus();
    return hlId;
  };

  window.addNoteFromSelection = function() {
    var range = getActiveRange();
    var hlTarget = window.contextElement;
    var hlId = null;
    var quoteText = '';

    if (hlTarget && (!range || range.collapsed)) {
      // Existing highlight: open its note popover
      hlId = hlTarget.getAttribute('data-hl-id');
      if (!hlId) {
        hlId = 'hl_' + Date.now();
        hlTarget.setAttribute('data-hl-id', hlId);
      }
      quoteText = hlTarget.textContent || '';
    } else if (range && !range.collapsed) {
      quoteText = range.toString().trim();
      hlId = window.highlightText();
    }

    if (!hlId) {
      closeAllMenus();
      return;
    }

    var span = document.querySelector('[data-hl-id="' + hlId + '"]') || hlTarget;
    if (!span) {
      closeAllMenus();
      return;
    }

    closeAllMenus();
    window.currentEditingHlId = hlId;

    var popover = ensureNotePopover();
    var quoteEl = document.getElementById('ielts-note-quote');
    var textarea = document.getElementById('ielts-note-textarea');
    if (quoteEl) quoteEl.textContent = '"' + (quoteText || span.textContent || '') + '"';
    if (textarea) {
      textarea.value = span.getAttribute('data-note') || '';
    }

    var rect = span.getBoundingClientRect();
    var popoverWidth = 290;
    var left = rect.left + (rect.width / 2) - (popoverWidth / 2);
    var top = rect.bottom + 10;

    if (left < 10) left = 10;
    if (left + popoverWidth > window.innerWidth - 10) {
      left = window.innerWidth - popoverWidth - 10;
    }
    if (top + 220 > window.innerHeight) {
      top = rect.top - 230; // flip above if overflowing bottom
    }

    popover.style.left = left + 'px';
    popover.style.top = Math.max(10, top) + 'px';
    popover.style.display = 'flex';

    setTimeout(function() {
      if (textarea) textarea.focus();
    }, 50);
  };

  window.clearHighlight = function() {
    var range = getActiveRange();
    var doc = document;

    if (range && !range.collapsed) {
      // Unhighlight selected portion of any highlight
      var allHighlights = Array.from(doc.querySelectorAll('.highlight, .comment-highlight'));
      
      allHighlights.forEach(function(hl) {
        try {
          var hlRange = doc.createRange();
          hlRange.selectNodeContents(hl);

          if (range.compareBoundaryPoints(Range.END_TO_START, hlRange) >= 0 ||
              range.compareBoundaryPoints(Range.START_TO_END, hlRange) <= 0) {
            return;
          }

          var overlap = doc.createRange();
          if (range.compareBoundaryPoints(Range.START_TO_START, hlRange) <= 0) {
            overlap.setStart(hlRange.startContainer, hlRange.startOffset);
          } else {
            overlap.setStart(range.startContainer, range.startOffset);
          }

          if (range.compareBoundaryPoints(Range.END_TO_END, hlRange) >= 0) {
            overlap.setEnd(hlRange.endContainer, hlRange.endOffset);
          } else {
            overlap.setEnd(range.endContainer, range.endOffset);
          }

          if (!overlap.collapsed) {
            var extracted = overlap.extractContents();
            var tempDiv = doc.createElement('div');
            tempDiv.appendChild(extracted);
            
            tempDiv.querySelectorAll('.comment-tooltip').forEach(function(t) { t.remove(); });
            tempDiv.querySelectorAll('.highlight, .comment-highlight').forEach(function(s) {
              var p = s.parentNode;
              while (s.firstChild) p.insertBefore(s.firstChild, s);
              s.remove();
            });

            var frag = doc.createDocumentFragment();
            while (tempDiv.firstChild) {
              frag.appendChild(tempDiv.firstChild);
            }

            overlap.insertNode(frag);

            if (!hl.textContent || hl.textContent.trim() === '') {
              hl.remove();
            } else if (hl.parentNode) {
              hl.parentNode.normalize();
            }
          }
        } catch (e) {
          console.warn('Unhighlight error:', e);
        }
      });
    } else if (window.contextElement) {
      var el = window.contextElement;
      var parent = el.parentNode;
      if (parent) {
        var frag = doc.createDocumentFragment();
        while (el.firstChild) {
          if (el.firstChild.nodeType === 1 && el.firstChild.classList.contains('comment-tooltip')) {
            el.removeChild(el.firstChild);
          } else {
            frag.appendChild(el.firstChild);
          }
        }
        parent.replaceChild(frag, el);
        parent.normalize();
      }
    }

    var sel = window.getSelection();
    if (sel) sel.removeAllRanges();
    window.selectedRange = null;
    closeAllMenus();
    closeNotePopover();
  };

  window.clearAllHighlights = function() {
    document.querySelectorAll('.highlight, .comment-highlight').forEach(function(el) {
      var parent = el.parentNode;
      if (parent) {
        var frag = document.createDocumentFragment();
        while (el.firstChild) {
          if (el.firstChild.nodeType === 1 && el.firstChild.classList.contains('comment-tooltip')) {
            el.removeChild(el.firstChild);
          } else {
            frag.appendChild(el.firstChild);
          }
        }
        parent.replaceChild(frag, el);
        parent.normalize();
      }
    });
    window.selectedRange = null;
    closeAllMenus();
    closeNotePopover();
  };

  // 1. Selection change triggers floating menu automatically (Same as IELTS Reading)
  document.addEventListener('mouseup', function(e) {
    // If clicked inside our floating menus, popover, or textareas, do not dismiss
    if (e.target.closest && e.target.closest('#ielts-floating-highlight-menu, #ielts-floating-note-popover, input, textarea, select')) {
      return;
    }

    setTimeout(function() {
      var sel = window.getSelection();
      var hasSelection = sel && sel.rangeCount > 0 && !sel.isCollapsed && sel.toString().trim().length > 0;
      var hlTarget = e.target.closest ? e.target.closest('.highlight, .comment-highlight') : null;

      if (hasSelection) {
        window.selectedRange = sel.getRangeAt(0).cloneRange();
        window.contextElement = hlTarget;
        showFloatingMenuForRange(window.selectedRange, hlTarget);
      } else if (hlTarget) {
        window.selectedRange = null;
        window.contextElement = hlTarget;
        showFloatingMenuForRange(null, hlTarget);
      } else {
        closeAllMenus();
      }
    }, 40);
  });

  // 2. Also keep right click context menu as optional fallback without forcing it
  document.addEventListener('contextmenu', function(e) {
    var sel = window.getSelection();
    var hasSelection = sel && sel.rangeCount > 0 && !sel.isCollapsed;
    var hlTarget = e.target.closest ? e.target.closest('.highlight, .comment-highlight') : null;

    if (hasSelection || hlTarget) {
      e.preventDefault(); // prevent native browser context menu from obscuring floating menu
      if (hasSelection) {
        window.selectedRange = sel.getRangeAt(0).cloneRange();
        window.contextElement = hlTarget;
        showFloatingMenuForRange(window.selectedRange, hlTarget);
      } else {
        window.selectedRange = null;
        window.contextElement = hlTarget;
        showFloatingMenuForRange(null, hlTarget);
      }
    }
  }, true);

  // 3. Click outside closes menu
  document.addEventListener('mousedown', function(e) {
    if (!e.target.closest || !e.target.closest('#ielts-floating-highlight-menu, #ielts-floating-note-popover, .highlight, .comment-highlight')) {
      closeAllMenus();
      closeNotePopover();
    }
  });
})();
</script>
<style id="ielts-listening-header-redesign">
  /* Hide the old top header bar completely */
  .header {
    display: none !important;
  }

  /* Completely hide the bottom Check Answers deliver button */
  #deliver-button, .footer__deliverButton___3FM07, button[id*="deliver"], button[class*="deliverButton"] {
    display: none !important;
    visibility: hidden !important;
    opacity: 0 !important;
    pointer-events: none !important;
  }

  /* Hide play/pause buttons - audio playback is continuous and unpauseable during IELTS exam */
  #play-pause-btn, .part-play-btn, button[title*="Play/Pause"], button[id*="play-pause"] {
    display: none !important;
    visibility: hidden !important;
    opacity: 0 !important;
    pointer-events: none !important;
  }

  /* Fixed Ash Bar for Active Part Header */
  .part-header {
    position: fixed !important;
    top: 0 !important;
    left: 0 !important;
    right: 0 !important;
    z-index: 100 !important;
    background-color: #f1f2ec !important;
    border-bottom: 1px solid #d8dad0 !important;
    border-top: none !important;
    border-left: none !important;
    border-right: none !important;
    border-radius: 0 !important;
    padding: 10px 24px !important;
    margin: 0 !important;
    display: flex !important;
    flex-direction: row !important;
    justify-content: space-between !important;
    align-items: center !important;
    min-height: 56px !important;
    box-sizing: border-box !important;
    box-shadow: 0 1px 3px rgba(0,0,0,0.06) !important;
  }

  .part-header-text {
    display: flex !important;
    flex-direction: column !important;
    justify-content: center !important;
  }

  .part-header-text p, .part-header p {
    margin: 0 !important;
    line-height: 1.35 !important;
    font-size: 14px !important;
    color: #374151 !important;
  }

  .part-header-text strong, .part-header strong {
    font-size: 15px !important;
    font-weight: 700 !important;
    color: #111827 !important;
  }

  /* Audio Control Icons & Slider inside Part Header */
  .part-audio-controls, .part-header .header-icons {
    display: flex !important;
    align-items: center !important;
    gap: 10px !important;
    margin-left: auto !important;
  }

  .part-audio-controls .icon, .part-header .icon {
    width: 28px !important;
    height: 28px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    cursor: pointer !important;
    background: none !important;
    border: none !important;
    color: #1f2937 !important;
    border-radius: 4px !important;
    padding: 0 !important;
    transition: background 0.15s ease !important;
  }

  .part-audio-controls .icon:hover, .part-header .icon:hover {
    background: rgba(0,0,0,0.08) !important;
  }

  .part-volume-slider, .part-header #volume-slider, #volume-slider {
    -webkit-appearance: none !important;
    appearance: none !important;
    width: 110px !important;
    height: 6px !important;
    background: linear-gradient(to right, #2563eb 100%, #d1d5db 100%) !important;
    outline: none !important;
    border-radius: 3px !important;
    cursor: pointer !important;
  }

  .part-volume-slider::-webkit-slider-thumb, .part-header #volume-slider::-webkit-slider-thumb, #volume-slider::-webkit-slider-thumb {
    -webkit-appearance: none !important;
    appearance: none !important;
    width: 14px !important;
    height: 14px !important;
    border-radius: 50% !important;
    background: #1e293b !important;
    cursor: pointer !important;
    border: none !important;
    box-shadow: 0 1px 3px rgba(0,0,0,0.3) !important;
  }

  .part-volume-slider::-moz-range-thumb, .part-header #volume-slider::-moz-range-thumb, #volume-slider::-moz-range-thumb {
    width: 14px !important;
    height: 14px !important;
    border-radius: 50% !important;
    background: #1e293b !important;
    cursor: pointer !important;
    border: none !important;
  }

  /* Content Spacing under Fixed Part Header */
  .main-container {
    margin-top: 60px !important;
    padding-top: 14px !important;
  }
</style>
<style id="ielts-mcq-vertical-alignment">
  /* Force all question containers, groups, and parts to be 100% full-width vertical blocks */
  .question, .question-item, .mcq-item, .question-block, .questions-section, .questions-container, .part-container {
    display: block !important;
    width: 100% !important;
    max-width: 100% !important;
    clear: both !important;
    float: none !important;
  }

  /* Note Completion & Summary Notes Typography & Sentence Structure */
  .notes-block, .notes-container, .summary-block {
    display: block !important;
    width: 100% !important;
    line-height: 2 !important;
    font-size: 15px !important;
    color: #1f2937 !important;
    margin: 14px 0 !important;
  }

  .notes-block ul, .notes-container ul, .summary-block ul,
  .question ul:not(.options):not(.options-list):not(.choices-list):not(.two-col-checks) {
    display: block !important;
    list-style-type: disc !important;
    padding-left: 26px !important;
    margin: 10px 0 16px !important;
  }

  .notes-block ol, .notes-container ol, .summary-block ol,
  .question ol:not(.options):not(.options-list):not(.choices-list):not(.two-col-checks) {
    display: block !important;
    list-style-type: decimal !important;
    padding-left: 26px !important;
    margin: 10px 0 16px !important;
  }

  .notes-block li, .notes-container li, .summary-block li,
  .question ul:not(.options):not(.options-list):not(.choices-list):not(.two-col-checks) li,
  .question ol:not(.options):not(.options-list):not(.choices-list):not(.two-col-checks) li {
    display: list-item !important;
    float: none !important;
    clear: none !important;
    margin-bottom: 10px !important;
    line-height: 2.1 !important;
    vertical-align: baseline !important;
    word-break: normal !important;
    white-space: normal !important;
  }

  .question p, .notes-block p, .notes-container p {
    line-height: 2.1 !important;
    margin-bottom: 10px !important;
  }

  /* Table and input alignment */
  .people-table, table.notes-table {
    width: 100% !important;
    line-height: 1.8 !important;
  }

  .people-table td, table.notes-table td {
    line-height: 1.8 !important;
    vertical-align: middle !important;
  }

  /* Fill-in-the-blank input fields: perfectly aligned with text baseline, never breaking sentence flow, normal body font weight and color */
  input.answer-input,
  .answer-input[type="text"],
  input[type="text"].answer-input,
  .notes-block input[type="text"],
  .notes-container input[type="text"],
  .people-table input[type="text"],
  .question input[type="text"],
  input[type="text"] {
    display: inline-block !important;
    vertical-align: middle !important;
    height: 30px !important;
    line-height: 26px !important;
    font-size: 15px !important;
    font-family: inherit !important;
    font-weight: 400 !important;
    color: #1f2937 !important;
    background-color: #ffffff !important;
    border: 1px solid #94a3b8 !important;
    border-radius: 4px !important;
    padding: 0 8px !important;
    margin: 0 4px !important;
    box-sizing: border-box !important;
    transition: border-color 0.15s ease-in-out !important;
    text-align: left !important;
  }

  input.answer-input:focus,
  .answer-input[type="text"]:focus,
  input[type="text"].answer-input:focus,
  .notes-block input[type="text"]:focus,
  .notes-container input[type="text"]:focus,
  .people-table input[type="text"]:focus,
  .question input[type="text"]:focus,
  input[type="text"]:focus {
    border-color: #64748b !important;
    box-shadow: 0 0 0 1px #64748b !important;
    outline: none !important;
    background-color: #ffffff !important;
    color: #1f2937 !important;
    font-weight: 400 !important;
  }

  input.answer-input::placeholder,
  .answer-input[type="text"]::placeholder,
  input[type="text"]::placeholder {
    color: #9ca3af !important;
    font-weight: 400 !important;
    font-size: 14px !important;
    text-align: left !important;
  }

  /* Crisp text highlight styling (100% same as Reading) */
  .highlight {
    background-color: #fef08a !important;
    color: inherit !important;
    border-radius: 2px !important;
    padding: 1px 0 !important;
    cursor: pointer;
    transition: background-color 0.15s ease;
  }

  .highlight:hover {
    background-color: #fde047 !important;
  }

  .highlight.has-comment-note {
    border-bottom: 2px dashed #d97706 !important;
    position: relative;
  }

  .highlight.has-comment-note::after {
    content: ' 📝';
    font-size: 10px;
    vertical-align: super;
  }

  /* Force MCQ option containers to stack strictly vertically in column order ONLY */
  ul.options, ol.options, .options-list, .choices-list, .two-col-checks, .options-grid, .choices-grid, .two-col-options,
  .question ul:has(input[type="radio"]), .question ul:has(input[type="checkbox"]) {
    display: flex !important;
    flex-direction: column !important;
    list-style: none !important;
    padding-left: 0 !important;
    margin: 10px 0 16px !important;
    gap: 8px !important;
    width: 100% !important;
    max-width: 100% !important;
  }

  /* Force each MCQ option item (li, label) to be a full-width row with radio/checkbox on the left and label text on right */
  ul.options li, ol.options li, .options-list li, .choices-list li,
  .question ul:has(input[type="radio"]) li, .question ul:has(input[type="checkbox"]) li,
  .two-col-checks label, .options-grid label, .choices-grid label {
    display: flex !important;
    flex-direction: row !important;
    align-items: flex-start !important;
    width: 100% !important;
    max-width: 100% !important;
    min-width: 0 !important;
    margin: 4px 0 !important;
    float: none !important;
    clear: both !important;
    cursor: pointer !important;
    line-height: 1.5 !important;
  }

  ul.options li label, ol.options li label, .options-list li label,
  .question ul:has(input[type="radio"]) li label, .question ul:has(input[type="checkbox"]) li label {
    display: flex !important;
    flex-direction: row !important;
    align-items: flex-start !important;
    width: 100% !important;
    max-width: 100% !important;
    cursor: pointer !important;
    gap: 8px !important;
    line-height: 1.5 !important;
  }

  /* Radio & Checkbox positioning */
  .question input[type="radio"],
  .question input[type="checkbox"],
  .two-col-checks input[type="checkbox"],
  .two-col-checks input[type="radio"],
  input[type="radio"].answer-input,
  input[type="checkbox"].answer-input {
    margin-top: 3px !important;
    margin-right: 8px !important;
    flex-shrink: 0 !important;
    cursor: pointer !important;
    display: inline-block !important;
  }

  /* Text inside options wraps nicely without overflow */
  ul.options label span, .options-list label span, .two-col-checks label span {
    display: inline !important;
    flex: 1 !important;
  }
</style>
`;

    if (/<head>/i.test(html)) {
      html = html.replace(/<head>/i, `<head>\n${audioPatchScript}`);
    } else {
      html = audioPatchScript + html;
    }

    return html;
  };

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

      // Call the checkAnswers function inside the iframe safely if present
      try {
        if (typeof (win as any).checkAnswers === "function") {
          (win as any).checkAnswers();
        }
      } catch (err) {
        console.warn("Iframe native checkAnswers warning:", err);
      }

      // Hide the default modal inside the iframe
      const nativeModal = doc.getElementById('result-modal');
      if (nativeModal) {
        nativeModal.style.setProperty('display', 'none', 'important');
      }

      // Extract raw table data if generated by iframe
      const rows = doc.querySelectorAll('#result-details table tr');
      const iframeTableMap: Record<number, { user: string; correct: string }> = {};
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

      // Get authoritative questions from listeningData.ts for this test
      const rawNum = Number(selectedTestId) || 1;
      const testIdNum = (rawNum >= 10 && rawNum % 10 === 0 && rawNum <= 100) ? rawNum / 10 : rawNum;
      const authoritativeList = listeningQuestions.filter(q => (q.testId ?? 1) === testIdNum);

      const tableData: QuestionResult[] = [];
      let p1Correct = 0, p1Total = 0;
      let p2Correct = 0, p2Total = 0;
      let p3Correct = 0, p3Total = 0;
      let p4Correct = 0, p4Total = 0;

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

      for (let qNum = 1; qNum <= 40; qNum++) {
        // 1. Determine user answer
        let userAns = "";

        // Check radio group for question
        const checkedRadio = doc.querySelector(`input[type="radio"][name="q${qNum}"]:checked, input[type="radio"][name="q_${qNum}"]:checked, input[type="radio"][name="question-${qNum}"]:checked, input[type="radio"][name="question_${qNum}"]:checked`) as HTMLInputElement | null;
        if (checkedRadio && checkedRadio.value) {
          userAns = checkedRadio.value.trim();
        }

        // Check multi-select checkboxes (e.g., name="q11_12", name="q17_18", etc.)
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

        // Check drop zone for drag & drop questions
        if (!userAns) {
          const dropZone = doc.querySelector(`.drop-zone[data-question="q${qNum}"], .drop-zone[data-question="${qNum}"], .drop-zone[data-q="${qNum}"]`);
          if (dropZone) {
            const dragItem = dropZone.querySelector('.drag-item');
            if (dragItem) {
              userAns = dragItem.getAttribute('data-value') || dragItem.textContent?.trim() || "";
            }
          }
        }

        // Check text input or select by ID or name
        if (!userAns) {
          const namedInput = doc.querySelector(`#q${qNum}, #q_${qNum}, [name="q${qNum}"], [name="q_${qNum}"], [name="question-${qNum}"], [data-question="q${qNum}"], [data-question="${qNum}"], [placeholder="${qNum}"]`) as HTMLInputElement | HTMLSelectElement | null;
          if (namedInput && namedInput.value) {
            userAns = namedInput.value.trim();
          }
        }

        // Fallback to iframe native evaluation table
        if (!userAns && iframeTableMap[qNum]) {
          const mapped = iframeTableMap[qNum].user;
          if (mapped && mapped.toLowerCase() !== "no answer" && mapped.toLowerCase() !== "unanswered") {
            userAns = mapped;
          }
        }

        // 2. Determine authoritative correct answer
        const authQuestion = authoritativeList.find(item => item.id === qNum);
        let correctAns = authQuestion?.correctAnswer?.trim() || "";
        if (!correctAns && iframeTableMap[qNum]) {
          correctAns = iframeTableMap[qNum].correct?.trim() || "";
        }

        // 3. Evaluate deterministically via checkQuestionAnswer
        const evaluation = checkQuestionAnswer(userAns, correctAns);
        const isAnsFilled = evaluation.isAnswered;
        const isCorrect = evaluation.isCorrect;

        const displayUser = isAnsFilled ? userAns : "Unanswered (Skipped)";
        tableData.push({
          q: qNum,
          user: displayUser,
          correct: correctAns,
          isCorrect
        });

        // Track part breakdown
        if (qNum <= 10) {
          p1Total++;
          if (isCorrect) p1Correct++;
        } else if (qNum <= 20) {
          p2Total++;
          if (isCorrect) p2Correct++;
        } else if (qNum <= 30) {
          p3Total++;
          if (isCorrect) p3Correct++;
        } else {
          p4Total++;
          if (isCorrect) p4Correct++;
        }
      }

      // Highlight interactive elements inside test iframe (inputs, selects, drop-zones) with EXACT question association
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

        // Remove old badges if already injected
        const existingBadge = el.parentNode?.querySelector(`.listening-correct-badge-q${qNum}`) || el.parentNode?.querySelector('.listening-correct-badge');
        if (existingBadge) {
          existingBadge.remove();
        }

        // Inject accurate feedback badge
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
          // User gave an incorrect answer (e.g. typed BEATCH when official answer is experience)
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
          // Question was left unanswered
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

      // Highlight Radio buttons inside iframe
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

      // Compute accurate counts and band score
      let correctCount = 0;
      let answeredCount = 0;
      tableData.forEach(q => {
        if (q.isCorrect) correctCount++;
        if (q.user && !q.user.includes("Unanswered") && !q.user.includes("Skipped")) {
          answeredCount++;
        }
      });
      const totalQuestions = 40;
      const skippedCount = Math.max(0, totalQuestions - answeredCount);

      const overall = `${correctCount}/${totalQuestions}`;
      const band = getListeningBandScore(correctCount, totalQuestions);
      const part1 = `${p1Correct}/${p1Total || 10}`;
      const part2 = `${p2Correct}/${p2Total || 10}`;
      const part3 = `${p3Correct}/${p3Total || 10}`;
      const part4 = `${p4Correct}/${p4Total || 10}`;

      const summaryText = `Evaluated 40 questions: ${correctCount} Correct, ${totalQuestions - correctCount - skippedCount} Incorrect, ${skippedCount} Unanswered. Estimated IELTS Band ${band}.`;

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
        onViewResults={() => {
          userDismissedModalRef.current = false;
          pauseIframeAudio();
          triggerEvaluation();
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
