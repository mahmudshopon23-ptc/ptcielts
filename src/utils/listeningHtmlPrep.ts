// Utility to prepare listening test HTML for iframe with 100% Reading-identical floating highlight & note controller
export function prepareListeningHtmlForIframe(rawHtml: string, testNumber: string): string {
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
    1: `/api/audio-proxy?url=` + encodeURIComponent(currentDirectMap[1]),
    2: `/api/audio-proxy?url=` + encodeURIComponent(currentDirectMap[2]),
    3: `/api/audio-proxy?url=` + encodeURIComponent(currentDirectMap[3]),
    4: `/api/audio-proxy?url=` + encodeURIComponent(currentDirectMap[4])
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

  // 3. Neutralize any conflicting legacy highlight/contextmenu scripts in raw HTML
  html = html.replace(/function\s+highlightText\s*\(/g, "function __legacy_highlightText(");
  html = html.replace(/function\s+addComment\s*\(/g, "function __legacy_addComment(");
  html = html.replace(/function\s+clearAllHighlights\s*\(/g, "function __legacy_clearAllHighlights(");
  html = html.replace(/function\s+closeCM\s*\(/g, "function __legacy_closeCM(");
  html = html.replace(/id=["']contextMenu["']/g, 'id="legacyContextMenu" style="display:none !important;"');

  // 3.5. Ensure one-time guard on mistake bank autoSave inside iframe
  html = html.replace(/if\s*\(\s*wrongOnes\.length\s*>\s*0\s*\)\s*\{/g, "if (wrongOnes.length > 0 && !window.__mistakeBankSaved) { window.__mistakeBankSaved = true;");

  // 4. Injected CSS into head
  const injectedCss = `
<style id="ielts-listening-injected-style">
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

  /* Hide play/pause buttons - audio playback is continuous during IELTS exam */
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

  .part-audio-controls input[type="range"], .part-header input[type="range"] {
    width: 100px !important;
    accent-color: #002147 !important;
    cursor: pointer !important;
  }

  /* Completely hide native test result modal inside iframe */
  #result-modal, .result-modal, .modal-overlay[id*="result"] {
    display: none !important;
    visibility: hidden !important;
    opacity: 0 !important;
    pointer-events: none !important;
  }

  /* Ensure questions container has proper top clearance below fixed ash header - keep natural left alignment */
  .main-container {
    margin-top: 60px !important;
    padding: 24px 28px 120px !important;
    max-width: 100% !important;
    margin-left: 0 !important;
    margin-right: auto !important;
    text-align: left !important;
  }

  /* Beautiful authentic IELTS inputs */
  input.answer-input,
  .answer-input[type="text"],
  input[type="text"].answer-input,
  .notes-block input[type="text"],
  .question input[type="text"] {
    border: 1.5px solid #94a3b8 !important;
    border-radius: 4px !important;
    background-color: #ffffff !important;
    padding: 4px 10px !important;
    font-size: 15px !important;
    font-family: inherit !important;
    font-weight: 500 !important;
    color: #0f172a !important;
    text-align: left !important;
    display: inline-block !important;
    vertical-align: middle !important;
    min-height: 32px !important;
    box-shadow: inset 0 1px 2px rgba(0,0,0,0.06) !important;
    transition: all 0.15s ease-in-out !important;
  }

  input.answer-input:focus,
  .answer-input[type="text"]:focus,
  input[type="text"].answer-input:focus,
  .notes-block input[type="text"]:focus,
  .question input[type="text"]:focus {
    border-color: #002147 !important;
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
    color: #1c1917 !important;
    border-radius: 2px !important;
    padding: 1px 1px !important;
    cursor: pointer !important;
    box-decoration-break: clone !important;
    -webkit-box-decoration-break: clone !important;
    transition: background-color 0.15s ease !important;
  }

  .highlight:hover {
    background-color: #fde047 !important;
  }

  .highlight.has-comment-note {
    border-bottom: 2px dashed #d97706 !important;
    position: relative !important;
  }

  .highlight.has-comment-note::after {
    content: ' 📝' !important;
    font-size: 10px !important;
    vertical-align: super !important;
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

  // 5. Injected JS Controller (Audio + 100% Reading-identical Highlight & Sticky Note Controller)
  const injectedJs = `
<script id="ielts-listening-injected-controller">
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
    
    var currentP = (typeof currentPart !== 'undefined') ? currentPart : 1;
    var correctSrc = getAudioSrcForPart(currentP);

    if (!ap.src || ap.src === '' || ap.src === window.location.href) {
      ap.src = correctSrc;
    }

    var playPromise = ap.play();
    if (playPromise !== undefined) {
      playPromise.then(function() {
        updateAllPlayIcons(true);
        notifyParent(true);
      }).catch(function(err) {
        console.warn('[IELTS Audio] Autoplay deferred until user gesture:', err);
        showInteractivePlayOverlay();
        notifyParent(false);
      });
    }
  };

  function setupPartHeadersAndAudio() {
    var ap = getAudioPlayer();
    var currentVolume = ap ? ap.volume : 1;

    for (var p = 1; p <= 4; p++) {
      var header = document.querySelector('#part-' + p + ' .part-header');
      if (header && !header.querySelector('.part-audio-controls')) {
        var pText = header.querySelector('p:last-child');
        var questionRange = (p === 1) ? 'Questions 1–10' :
                            (p === 2) ? 'Questions 11–20' :
                            (p === 3) ? 'Questions 21–30' : 'Questions 31–40';

        header.innerHTML = '<div class="part-header-text">' +
                             '<p><strong>Part ' + p + '</strong></p>' +
                             '<p>' + (pText ? pText.innerText : ('Listen and answer ' + questionRange + '.')) + '</p>' +
                           '</div>' +
                           '<div class="part-audio-controls">' +
                             '<button type="button" class="icon volume-btn" title="Mute/Unmute">' +
                               '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>' +
                             '</button>' +
                             '<input type="range" class="part-volume-slider" min="0" max="1" step="0.01" value="' + currentVolume + '">' +
                           '</div>';
      }
    }

    // Connect volume controls
    document.querySelectorAll('.part-volume-slider').forEach(function(slider) {
      slider.oninput = function(e) {
        var val = parseFloat(e.target.value);
        if (ap) ap.volume = val;
        document.querySelectorAll('.part-volume-slider').forEach(function(s) {
          if (s !== e.target) s.value = val;
        });
      };
    });

    document.querySelectorAll('.volume-btn').forEach(function(btn) {
      btn.onclick = function() {
        if (!ap) return;
        ap.muted = !ap.muted;
        var newIcon = ap.muted ?
          '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>' :
          '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>';
        document.querySelectorAll('.volume-btn').forEach(function(b) {
          b.innerHTML = newIcon;
        });
      };
    });
  }

  // Hook audio player once loaded
  function initAudioPlayer() {
    var ap = getAudioPlayer();
    if (ap) {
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
        if (typeof currentPart !== 'undefined' && currentPart < 4) {
          setTimeout(function() {
            if (typeof switchToPart === 'function') {
              switchToPart(currentPart + 1, true);
            }
          }, 1000);
        }
      });

      // Failover to direct source on error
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

      setupPartHeadersAndAudio();
      window.playAudio();
    }
  }

  initAudioPlayer();
  setTimeout(initAudioPlayer, 300);

  // Export helper aliases
  window.playAudioDirectly = window.playAudio;
  window.showPlayButton = showInteractivePlayOverlay;
  window.showPlayOverlay = showInteractivePlayOverlay;
  window.setupPartHeadersAndAudio = setupPartHeadersAndAudio;
})();

// ==========================================
// 100% Reading-Identical Floating Highlight & Note Engine
// ==========================================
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
        var handleNote = function(e) {
          if (e) {
            e.preventDefault();
            e.stopPropagation();
            if (e.stopImmediatePropagation) e.stopImmediatePropagation();
          }
          window.addNoteFromSelection();
        };
        noteBtn.onmousedown = handleNote;
        noteBtn.onclick = handleNote;
        noteBtn.ontouchstart = handleNote;
        noteBtn.onmouseenter = function() { this.style.backgroundColor = '#2c2a27'; };
        noteBtn.onmouseleave = function() { this.style.backgroundColor = 'transparent'; };
      }

      var hlBtn = document.getElementById('ielts-floating-hl-btn');
      if (hlBtn) {
        var handleHighlight = function(e) {
          if (e) {
            e.preventDefault();
            e.stopPropagation();
            if (e.stopImmediatePropagation) e.stopImmediatePropagation();
          }
          window.highlightText();
        };
        hlBtn.onmousedown = handleHighlight;
        hlBtn.onclick = handleHighlight;
        hlBtn.ontouchstart = handleHighlight;
        hlBtn.onmouseenter = function() { this.style.backgroundColor = '#2c2a27'; };
        hlBtn.onmouseleave = function() { this.style.backgroundColor = 'transparent'; };
      }

      var rmBtn = document.getElementById('ielts-floating-rm-btn');
      if (rmBtn) {
        var handleRemove = function(e) {
          if (e) {
            e.preventDefault();
            e.stopPropagation();
            if (e.stopImmediatePropagation) e.stopImmediatePropagation();
          }
          window.clearHighlight();
        };
        rmBtn.onmousedown = handleRemove;
        rmBtn.onclick = handleRemove;
        rmBtn.ontouchstart = handleRemove;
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
    var legacyCm = document.getElementById('legacyContextMenu');
    if (legacyCm) legacyCm.style.display = 'none';
    var cm = document.getElementById('contextMenu');
    if (cm) cm.style.display = 'none';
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
        noteBtn.textContent = (hlTarget && hlTarget.getAttribute('data-note')) ? 'Edit Note' : 'Add Note';
        noteBtn.style.display = 'inline-flex';
        hlBtn.style.display = 'none';
        rmBtn.style.display = 'inline-flex';
      } else if (hasHighlightOverlap) {
        noteBtn.textContent = 'Add Note';
        noteBtn.style.display = 'inline-flex';
        hlBtn.style.display = 'none';
        rmBtn.style.display = 'inline-flex';
      } else {
        noteBtn.textContent = 'Add Note';
        noteBtn.style.display = 'inline-flex';
        hlBtn.style.display = 'inline-flex';
        rmBtn.style.display = 'none';
      }
    }

    menu.style.display = 'flex';
    var menuWidth = menu.offsetWidth || 170;
    var menuHeight = menu.offsetHeight || 32;

    var left = rect.left + (rect.width / 2) - (menuWidth / 2);
    var top = rect.top - menuHeight - 8;

    if (top < 10) {
      top = rect.bottom + 8;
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
      return null;
    }

    var doc = range.startContainer ? (range.startContainer.ownerDocument || document) : document;
    var hlId = 'hl_' + Date.now() + '_' + Math.floor(Math.random() * 10000);

    var success = false;

    // Method 1: Single text node selection
    try {
      if (range.startContainer === range.endContainer && range.startContainer.nodeType === Node.TEXT_NODE) {
        var span = doc.createElement('span');
        span.className = 'highlight';
        span.setAttribute('data-hl-id', hlId);
        
        var subRange = range.cloneRange();
        var contents = subRange.extractContents();
        span.appendChild(contents);
        subRange.insertNode(span);
        success = true;
      }
    } catch (e1) {
      console.warn('Direct surround fallback:', e1);
    }

    // Method 2: Multi-node TreeWalker traversal
    if (!success) {
      try {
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
            textNodes.push(cur);
          }
        }

        if (textNodes.length === 0 && range.startContainer.nodeType === Node.TEXT_NODE) {
          textNodes.push(range.startContainer);
        }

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
              success = true;
            } catch (err) {
              console.warn('Highlight node error:', err);
            }
          }
        });
      } catch (e2) {
        console.warn('Multi-node highlight error:', e2);
      }
    }

    // Method 3: Fallback extraction
    if (!success) {
      try {
        var spanFallback = doc.createElement('span');
        spanFallback.className = 'highlight';
        spanFallback.setAttribute('data-hl-id', hlId);
        var ext = range.extractContents();
        spanFallback.appendChild(ext);
        range.insertNode(spanFallback);
        success = true;
      } catch (e3) {
        console.error('All highlight methods failed:', e3);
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
      top = rect.top - 230;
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

  // Selection change triggers floating menu automatically (Same as IELTS Reading)
  document.addEventListener('mouseup', function(e) {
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

  // Right click context menu fallback
  document.addEventListener('contextmenu', function(e) {
    var sel = window.getSelection();
    var hasSelection = sel && sel.rangeCount > 0 && !sel.isCollapsed;
    var hlTarget = e.target.closest ? e.target.closest('.highlight, .comment-highlight') : null;

    if (hasSelection || hlTarget) {
      e.preventDefault();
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

  // Click outside closes menu
  document.addEventListener('mousedown', function(e) {
    if (!e.target.closest || !e.target.closest('#ielts-floating-highlight-menu, #ielts-floating-note-popover, .highlight, .comment-highlight')) {
      closeAllMenus();
      closeNotePopover();
    }
  });
})();
</script>
`;

  // Inject CSS in head
  if (/<head>/i.test(html)) {
    html = html.replace(/<head>/i, `<head>\n${injectedCss}`);
  } else {
    html = injectedCss + html;
  }

  // Inject JS at the very end of body so it runs after all DOM elements and overrides legacy scripts
  if (/<\/body>/i.test(html)) {
    html = html.replace(/<\/body>/i, `${injectedJs}\n</body>`);
  } else {
    html = html + `\n${injectedJs}`;
  }

  return html;
}
