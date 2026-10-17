import React, { useEffect, useState, useRef } from "react";
import { Question } from "../data/mockTestData";
import { Check, X, GraduationCap, Trash2, Minimize2, ChevronDown } from "lucide-react";

export function checkQuestionAnswer(userAnswer: string | undefined | null, correctAnswer: string | undefined | null): {
  isAnswered: boolean;
  isCorrect: boolean;
} {
  const userTrimmed = (userAnswer || "").trim();
  const isAnswered = userTrimmed.length > 0 && 
    userTrimmed.toLowerCase() !== "no answer" && 
    userTrimmed.toLowerCase() !== "skipped" && 
    userTrimmed.toLowerCase() !== "unanswered" &&
    userTrimmed.toLowerCase() !== "unanswered (skipped)";

  if (!isAnswered) {
    return { isAnswered: false, isCorrect: false };
  }

  const cleanCorrect = (correctAnswer || "").trim();
  if (!cleanCorrect) {
    return { isAnswered: true, isCorrect: false };
  }

  const NUMBER_WORDS_MAP: Record<string, string> = {
    "zero": "0", "one": "1", "two": "2", "three": "3", "four": "4",
    "five": "5", "six": "6", "seven": "7", "eight": "8", "nine": "9",
    "ten": "10", "eleven": "11", "twelve": "12", "thirteen": "13", "fourteen": "14",
    "fifteen": "15", "sixteen": "16", "seventeen": "17", "eighteen": "18", "nineteen": "19",
    "twenty": "20", "thirty": "30", "forty": "40", "fifty": "50",
    "sixty": "60", "seventy": "70", "eighty": "80", "ninety": "90",
    "hundred": "100", "thousand": "1000"
  };

  const SPELLING_EQUIVS: Record<string, string> = {
    "colour": "color", "theater": "theatre", "center": "centre",
    "meter": "metre", "kilometer": "kilometre", "program": "programme",
    "organization": "organisation", "realization": "realisation",
    "traveling": "travelling", "canceled": "cancelled", "practice": "practise",
    "license": "licence", "defense": "defence"
  };

  const normalize = (str: string) => {
    let res = str
      .toLowerCase()
      .replace(/[\.\,\;\:\!\?\"\'\`]+$/, "")
      .replace(/^[\.\,\;\:\!\?\"\'\`]+/, "")
      .replace(/\s+/g, " ")
      .trim();

    for (const [word, digit] of Object.entries(NUMBER_WORDS_MAP)) {
      const wordRegex = new RegExp(`\\b${word}\\b`, 'gi');
      if (wordRegex.test(res)) {
        res = res.replace(wordRegex, digit);
      }
    }

    for (const [uk, us] of Object.entries(SPELLING_EQUIVS)) {
      const r1 = new RegExp(`\\b${uk}\\b`, 'gi');
      res = res.replace(r1, us);
    }

    return res;
  };

  const checkTfng = (val: string, key: string) => {
    if (key === "true" && (val === "t" || val === "true" || val === "yes" || val === "y")) return true;
    if (key === "false" && (val === "f" || val === "false" || val === "no" || val === "n")) return true;
    if (key === "not given" && (val === "ng" || val === "not given" || val === "notgiven")) return true;
    if (key === "yes" && (val === "y" || val === "yes" || val === "true" || val === "t")) return true;
    if (key === "no" && (val === "n" || val === "no" || val === "false" || val === "f")) return true;
    return false;
  };

  const uNorm = normalize(userTrimmed);
  const uWithoutArticle = uNorm.replace(/^(a|an|the)\s+/i, "").trim();
  const uWithoutCurrency = uNorm.replace(/^[£\$\€]/, "").trim();
  const uSingular = uNorm.endsWith("ies") ? uNorm.slice(0, -3) + "y" : uNorm.endsWith("es") ? uNorm.slice(0, -2) : uNorm.endsWith("s") ? uNorm.slice(0, -1) : uNorm;

  // Extract all acceptable variations from the answer key string
  const validKeys: string[] = [];
  
  // Split on delimiters: '/', ';', ' or ', '|'
  const rawParts = cleanCorrect.split(/\s*(?:\/|;|\bor\b|\|)\s*/i);
  for (const part of rawParts) {
    const cleanPart = part.replace(/\s*\(other\)/i, "").trim();
    const normPart = normalize(cleanPart);
    if (normPart) {
      validKeys.push(normPart);
      // If contains parentheses like "(a) bike" or "bike (or bicycle)" or "850 (pounds)"
      if (cleanPart.includes("(") && cleanPart.includes(")")) {
        const withoutParens = normalize(cleanPart.replace(/\([^)]*\)/g, ""));
        if (withoutParens) validKeys.push(withoutParens);
        const insideParensOnly = normalize(cleanPart.replace(/[()]/g, ""));
        if (insideParensOnly) validKeys.push(insideParensOnly);
      }
      // If starts with article a/an/the
      const withoutArticle = normPart.replace(/^(a|an|the)\s+/i, "").trim();
      if (withoutArticle && withoutArticle !== normPart) {
        validKeys.push(withoutArticle);
      }
      // Strip currency signs if £ or $
      const withoutCurrency = normPart.replace(/^[£\$\€]/, "").trim();
      if (withoutCurrency && withoutCurrency !== normPart) {
        validKeys.push(withoutCurrency);
      }
    }
  }

  const isCorrect = validKeys.some(key => {
    if (checkTfng(uNorm, key)) return true;
    if (key === uNorm || key === uWithoutArticle || key === uWithoutCurrency) return true;
    if (uWithoutArticle && key.replace(/^(a|an|the)\s+/i, "").trim() === uWithoutArticle) return true;
    if (uWithoutCurrency && key.replace(/^[£\$\€]/, "").trim() === uWithoutCurrency) return true;
    const keySingular = key.endsWith("ies") ? key.slice(0, -3) + "y" : key.endsWith("es") ? key.slice(0, -2) : key.endsWith("s") ? key.slice(0, -1) : key;
    if (uSingular && keySingular && uSingular === keySingular) return true;
    return false;
  });

  return { isAnswered, isCorrect };
}

export function stripStartingNumber(text: string) {
  return text.replace(/^(One|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten|\d+)\.?\s+/i, "");
}

function snapToWordBoundaries(fullText: string, selectedText: string): string {
  if (!fullText || !selectedText) return selectedText;
  
  const selectedLower = selectedText.toLowerCase().trim();
  if (!selectedLower) return selectedText;
  
  const idx = fullText.toLowerCase().indexOf(selectedLower);
  if (idx === -1) return selectedText;
  
  let startIdx = idx;
  let endIdx = idx + selectedLower.length;
  
  const isWordChar = (char: string) => {
    return /[a-zA-Z0-9]/.test(char);
  };
  
  while (startIdx > 0 && isWordChar(fullText[startIdx - 1])) {
    startIdx--;
  }
  
  while (endIdx < fullText.length && isWordChar(fullText[endIdx])) {
    endIdx++;
  }
  
  return fullText.substring(startIdx, endIdx);
}

function getSelectionCharacterOffsetWithin(element: HTMLElement) {
  let start = 0;
  const sel = window.getSelection();
  if (sel && sel.rangeCount > 0) {
    const range = sel.getRangeAt(0);
    const preSelectionRange = range.cloneRange();
    preSelectionRange.selectNodeContents(element);
    preSelectionRange.setEnd(range.startContainer, range.startOffset);
    start = preSelectionRange.toString().length;
  }
  return start;
}


interface QuestionPanelProps {
  questions: Question[];
  passages?: any[];
  activeQuestionIdx: number;
  setActiveQuestionIdx: (idx: number) => void;
  activePassageIdx: number;
  answers: Record<number, string>;
  setAnswers: React.Dispatch<React.SetStateAction<Record<number, string>>>;
  isSubmitted: boolean;
  qHighlights: QuestionHighlight[];
  setQHighlights: React.Dispatch<React.SetStateAction<QuestionHighlight[]>>;
  fontSize?: number;
}

interface QuestionHighlight {
  id: string;
  questionId: number;
  text: string;
  color: "yellow" | "green" | "pink" | "blue";
  note?: string;
  start?: number;
  end?: number;
}

export default function QuestionPanel({
  questions,
  passages,
  activeQuestionIdx,
  setActiveQuestionIdx,
  activePassageIdx,
  answers,
  setAnswers,
  isSubmitted,
  qHighlights,
  setQHighlights,
  fontSize = 18,
}: QuestionPanelProps) {
  
  // Filter questions that belong to the active rendering passage
  const activeQuestions = questions.filter((q) => q.passage === activePassageIdx + 1);

  const activeQuestionId = questions[activeQuestionIdx]?.id;

  // Selections inside question text
  const [qSelectionRange, setQSelectionRange] = useState<{
    text: string;
    questionId: number;
    start: number;
    end: number;
    x: number;
    y: number;
  } | null>(null);

  const [activeQNotePopover, setActiveQNotePopover] = useState<{
    highlightId: string;
    x: number;
    y: number;
  } | null>(null);
  const [qNoteText, setQNoteText] = useState("");
  const [openDropdownId, setOpenDropdownId] = useState<number | null>(null);
  const questionPanelRef = useRef<HTMLDivElement>(null);

  // Monitor text selections inside question panel to trigger floating highlighter menu
  const handleQuestionMouseUp = (e: React.MouseEvent) => {
    if (isSubmitted) return; // disable highlights in submitted review mode
    try {
      const target = e.target as HTMLElement;
      if (target.closest(".selection-float-menu") || target.closest(".note-popover")) {
        return;
      }

      const selection = window.getSelection();
      if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
        setQSelectionRange(null);
        return;
      }

      const selectedText = selection.toString().trim();
      if (selectedText.length < 1) return; // ignore empty selections

      // Track which question node contains selection
      let node = selection.anchorNode;
      let questionIdAttr = "";
      let questionElement: HTMLElement | null = null;
      while (node && node !== document.body) {
        if (node instanceof HTMLElement && (node as HTMLElement).dataset.questionId) {
          questionIdAttr = (node as HTMLElement).dataset.questionId;
          questionElement = node as HTMLElement;
          break;
        }
        node = node.parentNode;
      }

      if (questionIdAttr && questionElement) {
        const qId = parseInt(questionIdAttr, 10);
        if (!isNaN(qId)) {
          const elementText = questionElement.textContent || "";
          const snappedText = snapToWordBoundaries(elementText, selectedText);
          if (snappedText.length < 1) return;

          // Calculate absolute offset of selection relative to the question element
          const rawStart = getSelectionCharacterOffsetWithin(questionElement);

          // Find closest occurrence of snappedText in element text
          let closestStart = 0;
          let minDiff = Infinity;
          let pos = elementText.toLowerCase().indexOf(snappedText.toLowerCase());
          while (pos !== -1) {
            const diff = Math.abs(pos - rawStart);
            if (diff < minDiff) {
              minDiff = diff;
              closestStart = pos;
            }
            pos = elementText.toLowerCase().indexOf(snappedText.toLowerCase(), pos + 1);
          }

          const finalStart = closestStart;
          const finalEnd = finalStart + snappedText.length;

          // Calculate floating menu positions
          const sel = window.getSelection();
          if (sel && sel.rangeCount > 0) {
            const rect = sel.getRangeAt(0).getBoundingClientRect();
            const panelRect = questionPanelRef.current?.getBoundingClientRect();
            if (rect && panelRect) {
              const containerScrollTop = questionPanelRef.current?.scrollTop || 0;
              const containerScrollLeft = questionPanelRef.current?.scrollLeft || 0;

              const x = rect.left - panelRect.left + containerScrollLeft;
              const y = rect.top - panelRect.top + containerScrollTop;

              setQSelectionRange({
                text: snappedText,
                questionId: qId,
                start: finalStart,
                end: finalEnd,
                x: x + rect.width / 2,
                y: y - 42, // Position the menu 42px above the selected text
              });
            }
          }
        }
      }
    } catch (err) {
      console.warn("Question selection query restricted or failed:", err);
    }
  };

  const clearQSelectionStr = () => {
    try {
      window.getSelection()?.removeAllRanges();
    } catch (err) {
      console.warn("Clear ranges restricted or failed:", err);
    }
    setQSelectionRange(null);
  };

  const handleQHighlightFromSelection = () => {
    if (!qSelectionRange) return;
    const newId = Date.now().toString();
    const newHighlight: QuestionHighlight = {
      id: newId,
      questionId: qSelectionRange.questionId,
      text: qSelectionRange.text,
      color: "yellow",
      note: "",
      start: qSelectionRange.start,
      end: qSelectionRange.end,
    };

    setQHighlights((prev) => [...prev, newHighlight]);
    clearQSelectionStr();
  };

  const handleRemoveQHighlightFromSelection = () => {
    if (!qSelectionRange) return;
    setQHighlights((prev) => prev.filter((h) => !(
      String(h.questionId) === String(qSelectionRange.questionId) &&
      ((qSelectionRange.start < (h.end ?? 0) && qSelectionRange.end > (h.start ?? 0)) ||
       (h.start === undefined && h.text && qSelectionRange.text.toLowerCase().includes(h.text.toLowerCase())))
    )));
    clearQSelectionStr();
  };

  const handleQAddNoteFromSelection = () => {
    if (!qSelectionRange) return;
    const newId = Date.now().toString();
    const newHighlight: QuestionHighlight = {
      id: newId,
      questionId: qSelectionRange.questionId,
      text: qSelectionRange.text,
      color: "yellow",
      note: "",
      start: qSelectionRange.start,
      end: qSelectionRange.end,
    };

    setQHighlights((prev) => [...prev, newHighlight]);

    // Position the active note popover right where the selection is
    const parentRect = questionPanelRef.current?.getBoundingClientRect();
    const containerScrollTop = questionPanelRef.current?.scrollTop || 0;
    
    const relativeX = qSelectionRange.x - (parentRect?.left || 0);
    const relativeY = qSelectionRange.y - (parentRect?.top || 0) + containerScrollTop + 48;

    setActiveQNotePopover({
      highlightId: newId,
      x: relativeX,
      y: relativeY,
    });
    setQNoteText("");
    clearQSelectionStr();
  };

  const applyQHighlight = (color: "yellow" | "green" | "pink" | "blue") => {
    if (!qSelectionRange) return;
    const newHighlight: QuestionHighlight = {
      id: Date.now().toString(),
      questionId: qSelectionRange.questionId,
      text: qSelectionRange.text,
      color,
      note: "",
      start: qSelectionRange.start,
      end: qSelectionRange.end,
    };

    setQHighlights((prev) => [...prev, newHighlight]);
    clearQSelectionStr();
  };

  const deleteQHighlight = (id: string) => {
    setQHighlights((prev) => prev.filter((h) => h.id !== id));
    setActiveQNotePopover(null);
  };

  const saveQAnnotationNote = (id: string, text: string) => {
    setQHighlights((prev) =>
      prev.map((h) => (h.id === id ? { ...h, note: text } : h))
    );
    setActiveQNotePopover(null);
    setQNoteText("");
  };

  // Helper matching substrings within question texts
  const renderQuestionTextWithHighlights = (text: string | undefined | null, qId: number) => {
    if (typeof text !== "string") {
      return null;
    }
    const questionHighlights = qHighlights.filter((h) => String(h.questionId) === String(qId));
    if (questionHighlights.length === 0) {
      return <span data-question-id={qId}>{text}</span>;
    }

    const qObj = questions.find((q) => q.id === qId);
    const fullPrompt = qObj ? qObj.prompt : "";
    let partOffset = 0;
    if (fullPrompt && text) {
      const idx = fullPrompt.indexOf(text);
      if (idx !== -1) {
        partOffset = idx;
      }
    }

    const matches: Array<{
      start: number;
      end: number;
      id: string;
      color: string;
    }> = [];

    const textLower = text.toLowerCase();
    questionHighlights.forEach((h) => {
      const hTextLower = h.text.toLowerCase();
      if (!hTextLower) return;

      let pos = textLower.indexOf(hTextLower);
      if (pos === -1) return;

      let closestStart = pos;

      if (h.start !== undefined) {
        const expectedStart = h.start - partOffset;
        let minDiff = Math.abs(pos - expectedStart);
        let currPos = textLower.indexOf(hTextLower, pos + 1);
        while (currPos !== -1) {
          const diff = Math.abs(currPos - expectedStart);
          if (diff < minDiff) {
            minDiff = diff;
            closestStart = currPos;
          }
          currPos = textLower.indexOf(hTextLower, currPos + 1);
        }
      }

      matches.push({
        start: closestStart,
        end: closestStart + h.text.length,
        id: h.id,
        color: h.color,
      });
    });

    if (matches.length === 0) {
      return <span data-question-id={qId}>{text}</span>;
    }

    // Sort by start position
    matches.sort((a, b) => a.start - b.start);

    // Filter and adjust overlapping matches so no highlight is lost
    const filteredMatches: typeof matches = [];
    let lastEnd = 0;
    matches.forEach((m) => {
      let adjStart = m.start;
      if (adjStart < lastEnd) {
        adjStart = lastEnd;
      }
      if (m.end > adjStart) {
        filteredMatches.push({
          ...m,
          start: adjStart,
        });
        lastEnd = m.end;
      }
    });

    const result: React.ReactNode[] = [];
    let currentIdx = 0;

    filteredMatches.forEach((m, idx) => {
      if (m.start > currentIdx) {
        result.push(
          <span key={`txt-${currentIdx}-${m.start}`} data-question-id={qId}>
            {text.substring(currentIdx, m.start)}
          </span>
        );
      }

      const colorBg = {
        yellow: "bg-yellow-200/80 text-stone-900 dark:bg-yellow-900/60 dark:text-stone-100 border-b-2 border-amber-500 dark:border-amber-400",
        green: "bg-emerald-200/80 text-stone-900 dark:bg-emerald-900/60 dark:text-stone-100 border-b-2 border-emerald-500 dark:border-emerald-400",
        pink: "bg-pink-200/80 text-stone-900 dark:bg-pink-900/60 dark:text-stone-100 border-b-2 border-pink-500 dark:border-pink-400",
        blue: "bg-blue-200/80 text-stone-900 dark:bg-blue-900/60 dark:text-stone-100 border-b-2 border-blue-500 dark:border-blue-400",
      }[m.color as "yellow" | "green" | "pink" | "blue"] || "bg-yellow-200/80 border-b-2 border-amber-500";

      const originalHighlight = questionHighlights.find((h) => h.id === m.id);

      result.push(
        <mark
          key={`hl-${m.id}-${idx}`}
          className={`${colorBg} cursor-pointer rounded-xs px-0.5 relative group select-text inline`}
          onClick={(e) => {
            if (isSubmitted) return;
            e.stopPropagation();
            if (originalHighlight) {
              const rect = e.currentTarget.getBoundingClientRect();
              const parentRect = questionPanelRef.current?.getBoundingClientRect();
              const containerScrollTop = questionPanelRef.current?.scrollTop || 0;
              
              const relativeX = rect.left - (parentRect?.left || 0) + (rect.width / 2);
              const relativeY = rect.bottom - (parentRect?.top || 0) + containerScrollTop + 8;

              setActiveQNotePopover({
                highlightId: originalHighlight.id,
                x: relativeX,
                y: relativeY
              });
              setQNoteText(originalHighlight.note || "");
            }
          }}
          title={originalHighlight?.note ? `Note: ${originalHighlight.note}` : "Click to annotate / clear highlight"}
        >
          {text.substring(m.start, m.end)}
          {originalHighlight?.note && (
            <span className="inline-block ml-1 text-[9px] bg-[#002147] text-white px-1 rounded-full font-sans align-middle">
              ✎
            </span>
          )}
        </mark>
      );

      currentIdx = m.end;
    });

    if (currentIdx < text.length) {
      result.push(
        <span key={`txt-end-${currentIdx}`} data-question-id={qId}>
          {text.substring(currentIdx)}
        </span>
      );
    }

    return <span data-question-id={qId}>{result}</span>;
  };

  const renderCleanedTextWithHighlightsAndHyphens = (text: string | undefined | null, qId: number) => {
    if (typeof text !== "string") {
      return null;
    }

    // 1. Remove hyphens that are between words (replace with space)
    let processedText = text.replace(/(\b[a-zA-Z0-9]+)-([a-zA-Z0-9]+\b)/g, "$1 $2");

    // 2. Split by any sequence of 2+ hyphens/dashes, or a trailing hyphen/dash/underscore with possible whitespace around them
    const hyphenRegex = /[-—–_]{2,}|\s+[-—–_]+\s*$/g;
    const segments = processedText.split(hyphenRegex);

    if (segments.length <= 1) {
      return renderQuestionTextWithHighlights(processedText, qId);
    }

    return (
      <span data-question-id={qId}>
        {segments.map((segment, idx) => {
          const isLast = idx === segments.length - 1;
          return (
            <React.Fragment key={idx}>
              {renderQuestionTextWithHighlights(segment, qId)}
              {!isLast && (
                <span className="opacity-35 dark:opacity-25 font-mono font-extrabold text-xs select-none mx-1 text-stone-550 dark:text-amber-450">
                  {qId}
                </span>
              )}
            </React.Fragment>
          );
        })}
      </span>
    );
  };

  // Automatically scroll the currently focused question element into view when active question changes
  useEffect(() => {
    if (activeQuestionId) {
      const element = document.getElementById(`question-card-${activeQuestionId}`);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }
  }, [activeQuestionId]);

  const handleTextAnswerChange = (qId: number, val: string) => {
    setAnswers((prev) => ({
      ...prev,
      [qId]: val,
    }));
  };

  const selectOptionAnswer = (qId: number, optValue: string) => {
    if (isSubmitted) return;
    setAnswers((prev) => ({
      ...prev,
      [qId]: optValue,
    }));
  };

  const isSelected = (qId: number, val: string) => {
    return (answers[qId] || "").trim().toLowerCase() === val.trim().toLowerCase();
  };

  const hasOverlappingQHighlight = qSelectionRange && qHighlights.some((h) => {
    if (String(h.questionId) !== String(qSelectionRange.questionId)) return false;

    // Check if selection is strictly inside or matches an existing highlight
    if (h.start !== undefined && h.end !== undefined) {
      const isInside = qSelectionRange.start >= h.start && qSelectionRange.end <= h.end;
      const covers = qSelectionRange.start <= h.start && qSelectionRange.end >= h.end;
      return isInside || covers;
    }

    // If start/end not defined, compare trimmed text
    if (h.text && qSelectionRange.text) {
      const hlText = h.text.trim().toLowerCase();
      const selText = qSelectionRange.text.trim().toLowerCase();
      return hlText === selText || hlText.includes(selText) || selText.includes(hlText);
    }

    return false;
  });

  return (
    <div
      className="flex flex-col h-full bg-white dark:bg-stone-950 text-stone-900 dark:text-stone-100 relative"
      id="question-panel-main"
      ref={questionPanelRef}
      onMouseUp={handleQuestionMouseUp}
      onClick={(e) => {
        const selection = window.getSelection();
        if (!selection || selection.isCollapsed) {
          setActiveQNotePopover(null);
          clearQSelectionStr();
        }
      }}
    >
      {/* Interactive Selection float menu for Question Highlighting */}
      {qSelectionRange && (
        <div
          className="absolute z-40 flex items-center rounded bg-[#1e1d1b] text-white shadow-xl animate-fade-in text-xs border border-stone-800 divide-x divide-stone-700/80 selection-float-menu"
          style={{
            left: `${Math.max(10, Math.min((questionPanelRef.current?.clientWidth || 800) - 160, qSelectionRange.x - 70))}px`,
            top: `${qSelectionRange.y}px`,
          }}
          onClick={(e) => e.stopPropagation()}
          onMouseDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          <button
            onClick={handleQAddNoteFromSelection}
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            className="px-3 py-1.5 font-sans font-semibold hover:bg-stone-850 transition-colors rounded-l text-[11px] cursor-pointer"
          >
            Add Note
          </button>
          {hasOverlappingQHighlight ? (
            <button
              onClick={handleRemoveQHighlightFromSelection}
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              className="px-3 py-1.5 font-sans font-semibold text-red-400 hover:text-red-300 hover:bg-stone-850 transition-colors rounded-r text-[11px] cursor-pointer"
            >
              Remove
            </button>
          ) : (
            <button
              onClick={handleQHighlightFromSelection}
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              className="px-3 py-1.5 font-sans font-semibold hover:bg-stone-850 transition-colors rounded-r text-[11px] cursor-pointer"
            >
              Highlight
            </button>
          )}
        </div>
      )}


      {/* Scrollable Questions List */}
      <div 
        className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-8 bg-white dark:bg-stone-950" 
        id="questions-list-scrollable"
        style={{ fontSize: `${fontSize}px` }}
      >
        {(() => {
          // Group contiguous questions of the same type under the active passage
          const groups: Array<{
            type: string;
            questions: Question[];
          }> = [];

          let currentGroup: Question[] = [];
          let currentType: string | null = null;

          for (const q of activeQuestions) {
            if (currentType === null) {
              currentType = q.type;
              currentGroup = [q];
            } else if (currentType === q.type) {
              currentGroup.push(q);
            } else {
              groups.push({
                type: currentType,
                questions: currentGroup,
              });
              currentType = q.type;
              currentGroup = [q];
            }
          }

          if (currentGroup.length > 0) {
            groups.push({
              type: currentType!,
              questions: currentGroup,
            });
          }

          return groups;
        })().map((group, groupIdx) => {
          const firstQuestion = group.questions[0];
          const lastQuestion = group.questions[group.questions.length - 1];
          const rangeLabel = firstQuestion.id === lastQuestion.id 
            ? `Question ${firstQuestion.id}` 
            : `Questions ${firstQuestion.id} – ${lastQuestion.id}`;
          
          const hasGroupOptions = group.questions.some(gq => gq.prompt && gq.prompt.includes("Options:"));
          
          return (
            <div key={`group-${groupIdx}-${firstQuestion.id}`} className="space-y-3 pb-6 last:pb-0" id={`question-group-${groupIdx}`}>
              
              {/* Heading at the top stating what needs to be done */}
              <div className="pb-2">
                <span className="text-[9px] font-mono font-bold tracking-widest text-[#002147] dark:text-amber-500 uppercase bg-[#002147]/5 dark:bg-amber-500/10 px-1.5 py-0.5 rounded-md w-fit block mb-1 font-bold">
                  {rangeLabel}
                </span>
                <h3 className="text-sm font-serif font-bold text-stone-900 dark:text-stone-50 tracking-tight">
                  {getQuestionTextHeading(group.type)}
                </h3>
                <p className="text-xs font-serif italic text-stone-500 dark:text-stone-400 mt-0.5 leading-relaxed">
                  {getQuestionHeadingInstructions(group.type, hasGroupOptions)}
                </p>

                {group.type === "TFNG" && (
                  <div className="my-2 text-[12px] text-stone-600 dark:text-stone-400 font-sans leading-relaxed space-y-1 select-none max-w-lg pl-0.5">
                    <div className="flex items-start">
                      <span className="font-mono font-bold w-24 shrink-0 text-[#002147] dark:text-amber-450 font-bold">TRUE</span>
                      <span>if the statement agrees with the information</span>
                    </div>
                    <div className="flex items-start">
                      <span className="font-mono font-bold w-24 shrink-0 text-[#002147] dark:text-amber-450 font-bold">FALSE</span>
                      <span>if the statement contradicts the information</span>
                    </div>
                    <div className="flex items-start">
                      <span className="font-mono font-bold w-24 shrink-0 text-[#002147] dark:text-amber-450 font-bold">NOT GIVEN</span>
                      <span>if there is no information on this</span>
                    </div>
                  </div>
                )}

                {group.type === "YNNG" && (
                  <div className="my-2 text-[12px] text-stone-600 dark:text-stone-400 font-sans leading-relaxed space-y-1 select-none max-w-lg pl-0.5">
                    <div className="flex items-start">
                      <span className="font-mono font-bold w-24 shrink-0 text-[#002147] dark:text-amber-450 font-bold">YES</span>
                      <span>if the statement agrees with the claims or views of the writer</span>
                    </div>
                    <div className="flex items-start">
                      <span className="font-mono font-bold w-24 shrink-0 text-[#002147] dark:text-amber-450 font-bold">NO</span>
                      <span>if the statement contradicts the claims or views of the writer</span>
                    </div>
                    <div className="flex items-start">
                      <span className="font-mono font-bold w-24 shrink-0 text-[#002147] dark:text-amber-450 font-bold">NOT GIVEN</span>
                      <span>if there is no information on this</span>
                    </div>
                  </div>
                )}
              </div>

              {/* List of Headings block for Matching Headings group */}
              {group.type === "MATCHING_HEADINGS" && firstQuestion.options && (
                <div className="animate-fade-in select-none my-3">
                  <h4 className="text-xs font-sans font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100 mb-2">
                    List of Headings
                  </h4>
                  <div className="grid grid-cols-1 gap-2 text-xs font-serif font-medium text-stone-700 dark:text-stone-300">
                    {firstQuestion.options.map((heading) => {
                      const romanNumeral = heading.split(".")[0].trim();
                      // Check if this heading has already been assigned to any question in the current active passage
                      const activeQuestionIds = activeQuestions.map((aq) => aq.id);
                      const isAssigned = Object.entries(answers).some(([qId, ans]) => 
                      activeQuestionIds.includes(Number(qId)) && ans === romanNumeral
                      );
                      return (
                        <div
                          key={heading}
                          draggable={!isSubmitted}
                          onDragStart={(e) => {
                            e.dataTransfer.setData("text/heading-roman", romanNumeral);
                          }}
                          className={`p-2 rounded-lg flex items-center space-x-2 transition ${
                            isAssigned
                              ? "bg-stone-100/55 dark:bg-stone-900/55 text-stone-405 border border-stone-200 dark:border-stone-800 line-through cursor-not-allowed opacity-55"
                              : "bg-white dark:bg-stone-950 text-stone-900 dark:text-stone-100 border border-black dark:border-stone-200 cursor-grab active:cursor-grabbing hover:shadow-2xs"
                          }`}
                        >
                          <span className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded ${isAssigned ? "bg-stone-200 dark:bg-stone-800 text-stone-450" : "bg-stone-100 text-stone-800 dark:bg-stone-800 dark:text-stone-200 border border-stone-200 dark:border-stone-700"}`}>
                            {romanNumeral}
                          </span>
                          <span className="flex-1">{heading.split(".").slice(1).join(".").trim()}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* List of People block for Matching People group */}
              {group.type === "MATCHING_PEOPLE" && firstQuestion.options && (
                <div className="animate-fade-in select-none my-4 flex flex-col items-center justify-center text-center">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#002147] dark:text-amber-500 mb-2">
                    List of Researchers
                  </h4>
                  <div className="text-[15px] sm:text-[16px] font-serif font-medium text-stone-700 dark:text-stone-300 space-y-1.5 max-w-md mx-auto text-left">
                    {firstQuestion.options.map((person) => {
                      const splitChar = person.includes(":") ? ":" : person.includes(".") ? "." : null;
                      let letter = "";
                      let name = person;
                      if (splitChar) {
                        letter = person.split(splitChar)[0].trim();
                        name = person.split(splitChar).slice(1).join(splitChar).trim();
                      }
                      return (
                        <div key={person} className="flex items-start space-x-2">
                          <span className="font-mono font-bold text-[#002147] dark:text-amber-450 w-6 shrink-0 font-black">
                            {letter || person[0]}.
                          </span>
                          <span className="leading-relaxed text-stone-850 dark:text-stone-200">{name}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* List of Endings block for Matching Endings group */}
              {group.type === "MATCHING_ENDINGS" && firstQuestion.options && (
                <div className="animate-fade-in select-none my-4 space-y-2">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#002147] dark:text-amber-500">
                    List of Endings (A – G)
                  </h4>
                  <div className="text-[15px] sm:text-[16px] font-serif font-medium text-stone-700 dark:text-stone-300 space-y-1.5 pl-1">
                    {firstQuestion.options.map((option) => {
                      const splitChar = option.includes(":") ? ":" : option.includes(".") ? "." : null;
                      const letter = splitChar ? option.split(splitChar)[0].trim() : option[0];
                      const text = splitChar ? option.split(splitChar).slice(1).join(splitChar).trim() : option;
                      return (
                        <div key={option} className="flex items-start space-x-2">
                          <span className="font-mono font-bold text-[#002147] dark:text-amber-450 w-6 shrink-0 font-black">
                            {letter}
                          </span>
                          <span className="leading-relaxed text-stone-850 dark:text-stone-200">{text}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Sequential questions list below */}
              {group.type === "SUMMARY_COMPLETION" ? (
                /* SUMMARY COMPLETION: Clean sequential paragraphs flow */
                <div className="space-y-3">
                  {/* OPTIONS BOX FOR SUMMARY COMPLETION */}
                  {(() => {
                    let summaryOptions: Array<{ letter: string; text: string }> = [];
                    let hasSummaryOptions = false;

                    const optionsQ = group.questions.find(gq => gq.prompt.includes("Options:"));
                    if (optionsQ) {
                      hasSummaryOptions = true;
                      const match = optionsQ.prompt.match(/Options:\s*([^\n]+)/i);
                      if (match) {
                        const optionsRaw = match[1];
                        const parts = optionsRaw.split(/\s*\|\s*/);
                        summaryOptions = parts.map(part => {
                          const colonIdx = part.indexOf(":");
                          if (colonIdx !== -1) {
                            return {
                              letter: part.substring(0, colonIdx).trim(),
                              text: part.substring(colonIdx + 1).trim()
                            };
                          }
                          return { letter: "", text: part.trim() };
                        }).filter(opt => opt.letter !== "");
                      }
                    }

                    if (!hasSummaryOptions || summaryOptions.length === 0) return null;

                    return (
                      <div className="p-4 mb-4 bg-white dark:bg-stone-900 rounded-xl flex flex-wrap gap-2.5 items-center justify-center select-none" id="summary-options-box">
                        {summaryOptions.map((opt) => (
                          <div
                            key={opt.letter}
                            className="flex items-center space-x-2 border border-black dark:border-stone-50 px-3 py-1.5 rounded bg-white dark:bg-stone-950 hover:bg-stone-50 dark:hover:bg-stone-900 transition"
                          >
                            <span className="font-mono font-black text-[#002147] dark:text-amber-400">
                              {opt.letter}
                            </span>
                            <span className="text-stone-850 dark:text-stone-200 text-sm font-medium">
                              {opt.text}
                            </span>
                          </div>
                        ))}
                      </div>
                    );
                  })()}

                  <div className="leading-relaxed font-sans font-normal text-stone-800 dark:text-stone-200">
                    <span className="inline-block font-sans font-bold uppercase tracking-wider text-[10px] text-[#002147] dark:text-amber-500 mb-1 border-b border-dashed border-stone-200 dark:border-stone-800 pb-0.5 w-full">
                      Summary Passage
                    </span>
                    <div className="pl-0 py-0.5 space-y-2">
                      {group.questions.map((gq, idx) => {
                        let promptToUse = gq.prompt;
                        if (promptToUse.includes("Options:")) {
                          const nlIndex = promptToUse.indexOf("\n\n");
                          if (nlIndex !== -1) {
                            promptToUse = promptToUse.substring(nlIndex + 2);
                          } else {
                            const singleNlIndex = promptToUse.indexOf("\n");
                            if (singleNlIndex !== -1) {
                              promptToUse = promptToUse.substring(singleNlIndex + 1);
                            } else {
                              promptToUse = promptToUse.replace(/Options:[^\n]+/i, "").trim();
                            }
                          }
                        }

                        const cleanedPrompt = stripStartingNumber(promptToUse).replace(/\s*---\s*$/, "");
                        const parts = cleanedPrompt.split(/\[(?:NO MORE THAN \w+(?:\s+\w+)*|ONE WORD ONLY|\d+|)?\]|_{3,}|[-—–]{2,}/gi);
                        const isQuestionFocused = (activeQuestionIdx === gq.id - 1);
                        const { isAnswered: isAnsGq, isCorrect: isCorrGq } = checkQuestionAnswer(answers[gq.id], gq.correctAnswer);

                        return (
                          <span
                            key={gq.id}
                            id={`question-card-${gq.id}`}
                            data-question-id={gq.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveQuestionIdx(gq.id - 1);
                            }}
                            className="inline rounded px-0.5 py-1 transition-all duration-200 cursor-pointer text-stone-800 dark:text-stone-200 font-normal hover:bg-stone-50/60 dark:hover:bg-stone-850/50"
                          >
                            <span>
                              {idx > 0 && " "}
                              {renderCleanedTextWithHighlightsAndHyphens(parts[0], gq.id)}
                              {/* Inline Blank Field */}
                              <span
                                style={{ width: `${Math.max(10, (answers[gq.id] || "").length + 2)}ch` }}
                                className="inline-block align-middle mx-1 relative select-text h-7.5"
                              >
                                <input
                                  type="text"
                                  disabled={isSubmitted}
                                  value={answers[gq.id] || ""}
                                  onChange={(e) => handleTextAnswerChange(gq.id, e.target.value)}
                                  onClick={(e) => e.stopPropagation()}
                                  onMouseDown={(e) => e.stopPropagation()}
                                  placeholder={String(gq.id)}
                                  className={`w-full text-[0.9em] bg-transparent pl-1 pr-5 py-0.5 h-7.5 border-b-2 border-t-0 border-l-0 border-r-0 rounded-none outline-hidden transition-all text-center font-sans font-normal shrink-0 placeholder:text-[#002147]/30 dark:placeholder:text-amber-500/30 placeholder:font-mono placeholder:font-extrabold placeholder:text-xs ${
                                    isSubmitted
                                      ? !isAnsGq
                                        ? "border-amber-400 text-amber-700 dark:border-amber-500 dark:text-amber-300 font-medium"
                                        : isCorrGq
                                        ? "border-green-500 text-green-755 dark:text-green-400 font-medium"
                                        : "border-red-500 text-red-755 dark:text-red-400 font-medium"
                                      : isQuestionFocused
                                      ? "border-[#002147] dark:border-amber-500 text-stone-950 dark:text-white font-normal"
                                      : "border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:border-stone-400 dark:hover:border-stone-500"
                                  }`}
                                />
                                <span className="absolute right-0.5 top-1/2 -translate-y-1/2 pointer-events-none flex items-center justify-center">
                                  {isSubmitted && isAnsGq && (
                                    isCorrGq ? (
                                      <Check className="h-3.5 w-3.5 text-green-600 dark:text-green-455 shrink-0 font-extrabold" />
                                    ) : (
                                      <X className="h-3.5 w-3.5 text-red-655 dark:text-red-455 shrink-0 font-extrabold" />
                                    )
                                  )}
                                </span>
                              </span>
                              {renderCleanedTextWithHighlightsAndHyphens(parts[1] || "", gq.id)}
                            </span>
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  {/* Submission explanations */}
                  {isSubmitted && (
                    <div className="mt-2.5 pt-2.5 border-t border-stone-200 dark:border-stone-800 space-y-2">
                      <div className="flex items-center space-x-1.5">
                        <GraduationCap className="h-4 w-4 text-[#002147] dark:text-amber-550" />
                        <h4 className="text-[10px] font-mono font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                          Summary Passage Answer Key
                        </h4>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {group.questions.map((gq) => {
                          const { isAnswered: isAnsGq, isCorrect: isCorrGq } = checkQuestionAnswer(answers[gq.id], gq.correctAnswer);
                          return (
                            <div key={gq.id} className="p-2.5 rounded-lg border border-stone-150 bg-stone-50/40 dark:bg-stone-900/40 dark:border-stone-850 space-y-1 text-xs">
                              <div className="flex items-center justify-between font-mono text-[10px]">
                                <span className="font-bold text-stone-800 dark:text-stone-200">Q.{gq.id}</span>
                                <span className={!isAnsGq ? "text-amber-600 dark:text-amber-400 font-bold" : isCorrGq ? "text-green-600 font-bold" : "text-red-650 font-bold"}>
                                  {!isAnsGq ? "UNANSWERED" : isCorrGq ? "CORRECT" : "INCORRECT"}
                                </span>
                              </div>
                              <p className="font-serif italic text-stone-500 dark:text-stone-400 text-[10px]">
                                <strong>Evidence (Para {gq.paragraph}):</strong> "{gq.evidence}"
                              </p>
                              <p className="text-stone-600 dark:text-stone-300 font-sans text-[11px]">
                                <strong>Correct Answer:</strong> <span className="font-mono bg-green-100 dark:bg-green-950/45 text-green-700 dark:text-green-400 px-1 py-0.5 rounded font-bold">{gq.correctAnswer}</span>
                              </p>
                              <p className="text-stone-500 dark:text-stone-400 font-sans text-[10px]">
                                {gq.explanation}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ) : group.type === "FLOW_CHART" ? (
                /* FLOW-CHART COMPLETION: Connected process flowchart steps */
                <div className="space-y-4 font-sans select-text">
                  <div className="space-y-3.5">
                    {group.questions.map((gq, idx) => {
                      const cleanedPrompt = stripStartingNumber(gq.prompt).replace(/\s*---\s*$/, "");
                      const parts = cleanedPrompt.split(/\[.*?\]|_{3,}|[-—–]{2,}/gi);
                      const leftText = parts[0] || "";
                      const rightText = parts[1] || "";
                      const isCorrect = (answers[gq.id] || "").trim().toLowerCase() === gq.correctAnswer.trim().toLowerCase();

                      return (
                        <div key={gq.id}>
                          {/* Sequential Step Card */}
                          <div
                            id={`question-card-${gq.id}`}
                            data-question-id={gq.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveQuestionIdx(gq.id - 1);
                            }}
                            className="group relative py-2.5 transition-all duration-300 cursor-pointer bg-transparent flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4"
                          >
                            {/* Main Question Text with Blank Inline Input Box */}
                            <div className="flex-1 text-[14px] sm:text-[15px] leading-relaxed text-stone-800 dark:text-stone-200 font-sans">
                              {renderCleanedTextWithHighlightsAndHyphens(leftText, gq.id)}
                                                       <span
                                style={{ width: `${Math.max(10, (answers[gq.id] || "").length + 2)}ch` }}
                                className={`inline-flex items-center align-middle mx-1.5 relative h-8 transition-all bg-transparent border-b-2 border-t-0 border-l-0 border-r-0 rounded-none ${
                                  isSubmitted
                                    ? isCorrect
                                      ? "border-green-500"
                                      : "border-red-500"
                                    : "border-stone-300 dark:border-stone-750 focus-within:border-[#002147] dark:focus-within:border-amber-500"
                                }`}
                              >
                                <input
                                  type="text"
                                  disabled={isSubmitted}
                                  value={answers[gq.id] || ""}
                                  onChange={(e) => handleTextAnswerChange(gq.id, e.target.value)}
                                  onClick={(e) => e.stopPropagation()}
                                  onMouseDown={(e) => e.stopPropagation()}
                                  placeholder={String(gq.id)}
                                  className="w-full h-full text-[13px] sm:text-[14px] text-center font-sans font-medium bg-transparent border-0 ring-0 focus:ring-0 focus:outline-hidden outline-hidden pl-1 pr-5 text-stone-900 dark:text-white placeholder:text-[#002147]/30 dark:placeholder:text-amber-500/30 placeholder:font-mono placeholder:font-extrabold placeholder:text-xs"
                                />
                                <span className="absolute right-0.5 top-1/2 -translate-y-1/2 pointer-events-none flex items-center justify-center">
                                  {isSubmitted && (
                                    isCorrect ? (
                                      <Check className="h-3.5 w-3.5 text-green-600 dark:text-green-455 shrink-0 font-extrabold" />
                                    ) : (
                                      <X className="h-3.5 w-3.5 text-red-655 dark:text-red-455 shrink-0 font-extrabold" />
                                    )
                                  )}
                                </span>
                              </span>

                              {renderCleanedTextWithHighlightsAndHyphens(rightText, gq.id)}
                            </div>

                            {/* Indicator of Correctness / Answer key for Submitted State */}
                            {isSubmitted && (
                              <div className="shrink-0 flex items-center space-x-1.5 text-xs font-mono select-none">
                                {isCorrect ? (
                                  <span className="text-green-600 dark:text-green-400 font-bold bg-green-500/5 px-2 py-0.5 rounded border border-green-500/20">
                                    CORRECT
                                  </span>
                                ) : (
                                  <span className="text-red-650 dark:text-red-400 font-bold bg-red-500/5 px-2 py-0.5 rounded border border-red-500/20">
                                    INCORRECT
                                  </span>
                                )}
                              </div>
                            )}
                          </div>

                          {/* Connecting Arrow between flowchart blocks */}
                          {idx < group.questions.length - 1 && (
                            <div className="flex justify-center py-1 select-none">
                              <svg className="h-5 w-5 text-[#C5A059] dark:text-amber-500/80 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 13l-7 7-7-7" />
                              </svg>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Flow-chart academic answer explanations */}
                  {isSubmitted && (
                    <div className="mt-3.5 pt-3.5 border-t border-stone-200 dark:border-stone-800 space-y-3">
                      <div className="flex items-center space-x-1.5 select-none">
                        <GraduationCap className="h-4 w-4 text-[#002147] dark:text-amber-550" />
                        <h4 className="text-[10px] font-mono font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                          Flow-chart Technical Solutions Answer Key
                        </h4>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {group.questions.map((gq, idx) => {
                          const isCorrectGq = (answers[gq.id] || "").trim().toLowerCase() === gq.correctAnswer.trim().toLowerCase();
                          return (
                            <div key={gq.id} className="p-3 rounded-xl border border-stone-150 bg-stone-50/40 dark:bg-stone-900/40 dark:border-stone-850/80 space-y-1.5 text-xs animate-fade-in">
                              <div className="flex items-center justify-between font-mono text-[10px]">
                                <span className="font-bold text-stone-800 dark:text-stone-200">Q.{gq.id} (Step {idx + 1})</span>
                                <span className={isCorrectGq ? "text-green-600 font-bold" : "text-red-650 font-bold"}>
                                  {isCorrectGq ? "CORRECT" : "INCORRECT"}
                                </span>
                              </div>
                              <p className="font-serif italic text-stone-500 dark:text-stone-400 text-[10.5px] leading-relaxed">
                                <strong>Evidence (Para {gq.paragraph}):</strong> "{gq.evidence}"
                              </p>
                              <p className="text-stone-600 dark:text-stone-300 font-sans text-[11px]">
                                <strong>Correct Answer:</strong> <span className="font-mono bg-green-100 dark:bg-green-950/45 text-green-700 dark:text-green-400 px-1 py-0.5 rounded font-bold">{gq.correctAnswer}</span>
                              </p>
                              <p className="text-stone-500 dark:text-stone-400 font-sans text-[10.5px] leading-relaxed">
                                {gq.explanation}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ) : group.type === "MATCHING_HEADINGS" ? (
                /* MATCHING HEADINGS: Do not render questions here as they are answered on the passage side! Only show correct answers and explanations when submitted. */
                isSubmitted ? (
                  <div className="mt-2.5 pt-2.5 border-t border-stone-200 dark:border-stone-800 space-y-2">
                    <div className="flex items-center space-x-1.5">
                      <GraduationCap className="h-4 w-4 text-[#002147] dark:text-amber-550" />
                      <h4 className="text-[10px] font-mono font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                        Matching Paragraph Headings Answer Key
                      </h4>
                    </div>
                    <div className="grid grid-cols-1 gap-2.5">
                      {group.questions.map((q) => {
                        const evalRes = checkQuestionAnswer(answers[q.id], q.correctAnswer);
                        const isCorrect = evalRes.isCorrect;
                        const userAns = (answers[q.id] || "").trim();
                        return (
                          <div key={q.id} className="p-3 rounded-xl border border-stone-150 bg-stone-50/40 dark:bg-stone-900/40 dark:border-stone-850 space-y-2 text-xs animate-fade-in">
                            <div className="flex items-center justify-between font-mono text-[11px] border-b border-stone-200/50 dark:border-stone-800 pb-1.5">
                              <span className="font-bold text-stone-800 dark:text-stone-200">Paragraph {q.paragraph} (Question {q.id})</span>
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${isCorrect ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400" : "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400"}`}>
                                {isCorrect ? "✓ CORRECT" : "✗ INCORRECT"}
                              </span>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                              <div className={`p-2 rounded-lg border ${!userAns ? "bg-rose-50/50 border-rose-200 text-rose-800 dark:bg-rose-950/20 dark:border-rose-900" : isCorrect ? "bg-emerald-50/50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/20 dark:border-emerald-900" : "bg-rose-50/50 border-rose-200 text-rose-800 dark:bg-rose-950/20 dark:border-rose-900"}`}>
                                <span className="text-[9px] uppercase font-bold text-stone-400 block">Your Heading:</span>
                                <span className="font-black text-xs">{userAns ? userAns : "Unanswered (Skipped)"}</span>
                              </div>
                              <div className="p-2 rounded-lg border bg-emerald-50/50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/20 dark:border-emerald-900">
                                <span className="text-[9px] uppercase font-bold text-stone-400 block">Correct Heading:</span>
                                <span className="font-black text-xs">✓ {q.correctAnswer}</span>
                              </div>
                            </div>

                            <p className="font-serif italic text-stone-500 dark:text-stone-400 text-[10.5px]">
                              <strong>Evidence:</strong> "{q.evidence}"
                            </p>
                            <p className="text-stone-600 dark:text-stone-300 font-sans text-[11px]">
                              {q.explanation}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : null
              ) : group.type === "MATCHING_INFO" ? (
                /* MATCHING_INFO: Table/Grid matrix with black tick marks on selection */
                <div className="space-y-4">
                  <div className="w-full overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800 shadow-3xs bg-white dark:bg-stone-950">
                    <table className="w-full border-collapse text-left font-sans text-stone-900 dark:text-stone-100 min-w-[500px]">
                      <thead>
                        <tr className="bg-stone-50 dark:bg-stone-900 border-b border-stone-200 dark:border-stone-800">
                          <th className="py-2.5 px-4 font-bold text-xs uppercase tracking-wider text-stone-500 dark:text-stone-400 select-none w-auto">
                            Item / Statement
                          </th>
                          {(() => {
                            const activePassage = passages?.[activePassageIdx];
                            const paragraphs = activePassage?.paragraphs || [];
                            const cols = paragraphs.length > 0
                              ? paragraphs.map((p: any) => p.id || "").filter(Boolean)
                              : ["A", "B", "C", "D", "E", "F", "G"];
                            return cols.map((col: string) => (
                              <th
                                key={col}
                                className="py-2 px-1 text-center font-extrabold text-xs uppercase text-stone-700 dark:text-stone-300 border-l border-stone-200 dark:border-stone-800 w-8 sm:w-10 select-none shrink-0"
                              >
                                {col}
                              </th>
                            ));
                          })()}
                        </tr>
                      </thead>
                      <tbody>
                        {group.questions.map((q) => {
                          const activePassage = passages?.[activePassageIdx];
                          const paragraphs = activePassage?.paragraphs || [];
                          const cols = paragraphs.length > 0
                            ? paragraphs.map((p: any) => p.id || "").filter(Boolean)
                            : ["A", "B", "C", "D", "E", "F", "G"];
                          
                          const isQuestionFocused = (activeQuestionIdx === q.id - 1);
                          const userAns = answers[q.id] || "";

                          return (
                            <tr
                              key={q.id}
                              onClick={() => {
                                if (activeQuestionIdx !== q.id - 1) {
                                  setActiveQuestionIdx(q.id - 1);
                                }
                              }}
                              className={`border-b border-stone-200 dark:border-stone-800 last:border-0 transition-colors cursor-pointer ${
                                isQuestionFocused
                                  ? "bg-amber-50/15 dark:bg-amber-955/5"
                                  : "hover:bg-stone-50/50 dark:hover:bg-stone-900/40"
                              }`}
                            >
                              <td className="py-2.5 px-4 text-sm font-sans leading-relaxed text-left select-text align-middle w-auto">
                                <span className="font-mono font-bold text-[#002147] dark:text-amber-450 mr-2 bg-stone-100/80 dark:bg-stone-850 px-2 py-0.5 rounded text-xs select-none">
                                  {q.id}.
                                </span>
                                {renderCleanedTextWithHighlightsAndHyphens(q.prompt, q.id)}
                              </td>
                              {cols.map((col: string) => {
                                const isSelected = userAns === col;
                                const isCorrectCol = q.correctAnswer === col;

                                let cellStyle = "";
                                let content = null;

                                if (isSubmitted) {
                                  if (isCorrectCol) {
                                    cellStyle = "bg-green-50/10 dark:bg-green-955/5";
                                    content = (
                                      <div className="w-3.5 h-3.5 border border-green-500 rounded flex items-center justify-center bg-green-50 dark:bg-green-950/40 animate-scale-up">
                                        <Check className="h-2 w-2 text-green-600 dark:text-green-400 stroke-[4.5]" />
                                      </div>
                                    );
                                  } else if (isSelected) {
                                    cellStyle = "bg-red-50/10 dark:bg-red-955/5";
                                    content = (
                                      <div className="w-3.5 h-3.5 border border-red-500 rounded flex items-center justify-center bg-red-50 dark:bg-red-950/40 animate-scale-up">
                                        <X className="h-2 w-2 text-red-600 dark:text-red-400 stroke-[4.5]" />
                                      </div>
                                    );
                                  } else {
                                    content = (
                                      <div className="w-3.5 h-3.5 border border-stone-200 dark:border-stone-800 rounded flex items-center justify-center bg-transparent opacity-30" />
                                    );
                                  }
                                } else {
                                  if (isSelected) {
                                    cellStyle = "bg-amber-50/10 dark:bg-amber-950/10";
                                  }
                                  content = (
                                    <div className={`w-3.5 h-3.5 border rounded flex items-center justify-center transition-all ${
                                      isSelected
                                        ? "border-stone-800 bg-stone-100 dark:border-stone-400 dark:bg-stone-800 shadow-3xs"
                                        : "border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-900 group-hover:border-stone-400"
                                    }`}>
                                      {isSelected && (
                                        <span className="font-extrabold text-stone-950 dark:text-amber-400 text-[8px] animate-scale-up select-none leading-none">
                                          ✔
                                        </span>
                                      )}
                                    </div>
                                  );
                                }

                                return (
                                  <td
                                    key={col}
                                    className="p-0 border-l border-stone-200 dark:border-stone-800 align-middle text-center w-8 sm:w-10"
                                  >
                                    <button
                                      type="button"
                                      disabled={isSubmitted}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        if (isSubmitted) return;
                                        const newAns = userAns === col ? "" : col;
                                        setAnswers((prev) => ({
                                          ...prev,
                                          [q.id]: newAns,
                                        }));
                                        setActiveQuestionIdx(q.id - 1);
                                      }}
                                      className={`w-full h-8 flex items-center justify-center transition-all focus:outline-hidden group ${cellStyle} ${
                                        !isSubmitted
                                          ? "hover:bg-stone-50/60 dark:hover:bg-stone-900/30 cursor-pointer"
                                          : ""
                                      }`}
                                    >
                                      {content}
                                    </button>
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* SUBMISSION ANSWER REVIEWS (Answers key, explanations, and evidence) */}
                  {isSubmitted && (
                    <div className="mt-4 pt-4 border-t border-stone-200 dark:border-stone-800 space-y-3">
                      <div className="flex items-center space-x-1.5 mb-1.5">
                        <GraduationCap className="h-4 w-4 text-[#002147] dark:text-amber-550" />
                        <h4 className="text-[10px] font-mono font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                          Matching Information Answer Explanations
                        </h4>
                      </div>
                      <div className="grid grid-cols-1 gap-3">
                        {group.questions.map((q) => {
                          const userAns = answers[q.id] || "";
                          const isCorrect = userAns.trim().toUpperCase() === q.correctAnswer.trim().toUpperCase();
                          return (
                            <div
                              key={q.id}
                              className="p-3.5 rounded-xl border border-stone-150 bg-stone-50/30 dark:bg-stone-900/30 dark:border-stone-850 space-y-2 text-xs animate-fade-in"
                            >
                              <div className="flex items-center justify-between font-mono text-[10px]">
                                <span className="font-bold text-stone-850 dark:text-stone-250">
                                  Statement {q.id}
                                </span>
                                <span className={isCorrect ? "text-green-600 font-bold" : "text-red-655 font-bold"}>
                                  {isCorrect ? "CORRECT" : "INCORRECT"}
                                </span>
                              </div>
                              
                              <p className="font-sans font-medium text-stone-750 dark:text-stone-300">
                                "{q.prompt}"
                              </p>

                              <div className="grid grid-cols-2 gap-3 pt-1">
                                <div className="p-2 bg-white dark:bg-stone-950 rounded-lg border border-stone-200/60 dark:border-stone-850">
                                  <span className="text-[8px] font-mono text-stone-400 uppercase block">Your Select:</span>
                                  <span className={`font-black text-xs ${userAns ? "text-stone-850 dark:text-stone-100" : "text-stone-400 italic"}`}>
                                    {userAns ? `Paragraph ${userAns}` : "Not Selected"}
                                  </span>
                                </div>
                                <div className="p-2 bg-green-50/30 dark:bg-green-950/10 rounded-lg border border-green-200/50 dark:border-green-900/20">
                                  <span className="text-[8px] font-mono text-green-500/80 uppercase block">Correct Answer:</span>
                                  <span className="font-black text-green-600 dark:text-green-400 text-xs">
                                    Paragraph {q.correctAnswer}
                                  </span>
                                </div>
                              </div>

                              <p className="font-serif italic text-stone-500 dark:text-stone-400 text-[10.5px] leading-relaxed pt-1 bg-stone-100/40 dark:bg-stone-900/40 p-2 rounded-lg border border-stone-150/40">
                                <strong>Academic Clue:</strong> "{q.evidence}"
                              </p>

                              <p className="text-stone-600 dark:text-stone-400 font-sans text-[11.5px] leading-relaxed">
                                {q.explanation}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* ALL OTHER TYPES: SEQUENTIAL LAYOUT (CRAMPED & COMPACT TO PREVENT MULTI-SCREEN BLOWOUT) */
                <div className="space-y-2.5 sm:space-y-3">
                  {group.questions.map((q) => {
                    const isMockTest6 = questions.some(item => item.id === 37 && item.passage === 3 && item.prompt.includes("Which TWO"));
                    if (isMockTest6 && q.id === 38) {
                      return null;
                    }
                    if (isMockTest6 && q.id === 37) {
                      const ans37 = (answers[37] || "").trim().toUpperCase();
                      const ans38 = (answers[38] || "").trim().toUpperCase();
                      const is37Corr = ans37 === "A" || ans37 === "B";
                      const is38Corr = ans38 === "A" || ans38 === "B";
                      const isBothCorrectCombined = ans37 !== "" && ans38 !== "" && is37Corr && is38Corr && ans37 !== ans38;
                      const isFocusedCombined = activeQuestionIdx === 36 || activeQuestionIdx === 37;

                      const toggleMultiSelectOption = (optPrefix: string) => {
                        if (isSubmitted) return;
                        const current37 = answers[37] || "";
                        const current38 = answers[38] || "";
                        if (current37 === optPrefix) {
                          setAnswers((prev) => ({
                            ...prev,
                            [37]: current38,
                            [38]: "",
                          }));
                        } else if (current38 === optPrefix) {
                          setAnswers((prev) => ({
                            ...prev,
                            [38]: "",
                          }));
                        } else {
                          if (current37 === "") {
                            setAnswers((prev) => ({
                              ...prev,
                              [37]: optPrefix,
                            }));
                          } else if (current38 === "") {
                            setAnswers((prev) => ({
                              ...prev,
                              [38]: optPrefix,
                            }));
                          } else {
                            setAnswers((prev) => ({
                              ...prev,
                              [37]: current38,
                              [38]: optPrefix,
                            }));
                          }
                        }
                      };

                      const isOptionActiveCombined = (optPrefix: string) => {
                        return (answers[37] || "") === optPrefix || (answers[38] || "") === optPrefix;
                      };

                      const combinedOptions = [
                        { prefix: "A", label: "requiring independent audits of model performance" },
                        { prefix: "B", label: "allowing defendants to challenge their risk scores" },
                        { prefix: "C", label: "restricting algorithms to minor criminal offences" },
                        { prefix: "D", label: "publishing judges’ private deliberations online" },
                        { prefix: "E", label: "replacing judges with automated decision panels" }
                      ];

                      return (
                        <div
                          key="combined-37-38"
                          id="question-card-37"
                          onClick={() => {
                            if (activeQuestionIdx !== 36 && activeQuestionIdx !== 37) {
                              setActiveQuestionIdx(36);
                            }
                          }}
                          className="transition-all duration-300 py-3 border-b border-stone-100 dark:border-stone-900/40 last:border-0"
                        >
                          <div className="flex justify-end items-start mb-2">
                            {isSubmitted && (
                              <span className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase font-mono ${
                                isBothCorrectCombined
                                  ? "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-405"
                                  : "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-405"
                              }`}>
                                {isBothCorrectCombined ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                                <span>{isBothCorrectCombined ? "1 / 1 Mark" : "0 / 1 Mark"}</span>
                              </span>
                            )}
                          </div>

                          <p className="font-sans font-medium text-stone-850 dark:text-stone-100 leading-relaxed mb-3 text-justify text-[15px] sm:text-[16px]">
                            Which <strong className="text-amber-600 dark:text-amber-400">TWO</strong> of the following safeguards are mentioned by the writer as ways to reduce the risks of algorithmic sentencing?
                            <span className="block text-[11px] text-stone-450 dark:text-stone-550 mt-1 italic font-normal">
                              (Select exactly two options. Both must be correct to earn one mark.)
                            </span>
                          </p>

                          <div className="space-y-1.5 max-w-xl pl-1.5">
                            {combinedOptions.map((opt) => {
                              const optPrefix = opt.prefix;
                              const active = isOptionActiveCombined(optPrefix);
                              const isCorrectOption = optPrefix === "A" || optPrefix === "B";

                              let optionStyle = "";
                              let circleStyle = "";

                              if (isSubmitted) {
                                if (isCorrectOption) {
                                  optionStyle = "text-green-800 dark:text-green-400";
                                  circleStyle = "bg-green-500 border-green-500 text-white font-bold";
                                } else if (active && !isCorrectOption) {
                                  optionStyle = "text-red-800 dark:text-red-400";
                                  circleStyle = "bg-red-500 border-red-500 text-white font-bold";
                                } else {
                                  optionStyle = "opacity-55 text-stone-400 dark:text-stone-550";
                                  circleStyle = "border-stone-200 text-stone-400 dark:border-stone-850 bg-stone-50 dark:bg-stone-900";
                                }
                              } else {
                                if (active) {
                                  optionStyle = "text-[#002147] dark:text-[#C5A059] font-semibold";
                                  circleStyle = "bg-[#002147] text-white border-[#002147] dark:bg-[#C5A059] dark:text-stone-950 dark:border-[#C5A059]";
                                } else {
                                  optionStyle = "text-stone-700 dark:text-stone-355";
                                  circleStyle = "border-stone-300 text-stone-600 dark:border-stone-600 bg-white dark:bg-stone-900";
                                }
                              }

                              return (
                                <button
                                  key={optPrefix}
                                  disabled={isSubmitted}
                                  onClick={() => toggleMultiSelectOption(optPrefix)}
                                  className={`w-full text-left py-1.5 px-1 border-0 bg-transparent transition-all flex items-start cursor-pointer group hover:opacity-90 ${optionStyle}`}
                                >
                                  <span className={`h-5.5 w-5.5 rounded-sm border flex items-center justify-center font-bold font-mono text-xs shrink-0 mt-0.5 mr-2.5 transition-all ${circleStyle}`}>
                                    {optPrefix}
                                  </span>
                                  <span className="flex-1 leading-relaxed font-sans text-[15px] sm:text-[16px] select-text">
                                    {opt.label}
                                  </span>
                                  {isSubmitted && isCorrectOption && (
                                    <span className="ml-2 font-mono text-[9px] uppercase tracking-wider text-green-600 dark:text-green-400 font-bold bg-green-100/50 px-1.5 py-0.5 rounded shrink-0 self-center">
                                      Correct Safeguard
                                    </span>
                                  )}
                                  {isSubmitted && active && !isCorrectOption && (
                                    <span className="ml-2 font-mono text-[9px] uppercase tracking-wider text-red-655 dark:text-red-400 font-bold bg-red-100/50 px-1.5 py-0.5 rounded shrink-0 self-center">
                                      Incorrect
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>

                          {isSubmitted && (
                            <div className="mt-3 p-3 bg-stone-50 dark:bg-stone-850/60 rounded-lg text-[11px] space-y-1 text-stone-550 dark:text-stone-450 leading-relaxed border border-stone-150 dark:border-stone-800">
                              <p className="font-serif italic">
                                <strong>Evidence (Para F):</strong> "Independent audits of model performance can reveal whether a tool discriminates against particular groups... Perhaps most importantly, defendants should be able to review and contest the risk score, a principle known as contestability."
                              </p>
                              <p className="text-[#002147] dark:text-[#C5A059] font-sans font-medium">
                                <strong>Correct Answers:</strong> A and B (Independent audits & contestability challenge)
                              </p>
                            </div>
                          )}
                        </div>
                      );
                    }

                    const isFocused = q.id === (activeQuestionIdx + 1);
                    const { isAnswered, isCorrect } = checkQuestionAnswer(answers[q.id], q.correctAnswer);

                    return (
                      <div
                        key={q.id}
                        id={`question-card-${q.id}`}
                        data-question-id={q.id}
                        onDragOver={(e) => {
                          if (!isSubmitted) {
                            e.preventDefault();
                          }
                        }}
                        onDrop={(e) => {
                          if (isSubmitted) return;
                          e.preventDefault();
                          const roman = e.dataTransfer.getData("text/heading-roman");
                          if (roman && q.type === "MATCHING_HEADINGS") {
                            setAnswers((prev: any) => ({
                              ...prev,
                              [q.id]: roman,
                            }));
                          }
                        }}
                        onClick={() => {
                          if (activeQuestionIdx !== q.id - 1) {
                            setActiveQuestionIdx(q.id - 1);
                          }
                        }}
                        className="transition-all duration-300 py-1.5 outline-hidden border-b border-stone-100 dark:border-stone-900/40 last:border-0"
                      >
                        {/* Question prompt header line */}
                        {isSubmitted && (
                          <div className="flex flex-wrap items-center justify-end gap-1 mb-1">
                            <div className="flex items-center space-x-1">
                              {/* Correctness indicators in review mode */}
                              <span className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase font-mono ${
                                !isAnswered
                                  ? "bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
                                  : isCorrect
                                  ? "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-400"
                                  : "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400"
                              }`}>
                                {!isAnswered ? null : isCorrect ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                                <span>{!isAnswered ? "Unanswered (Skipped)" : isCorrect ? "1 / 1 Mark" : "0 / 1 Mark"}</span>
                              </span>
                            </div>
                          </div>
                        )}

                        {/* Statement prompt / content (font matches standard paragraphs) */}
                        <div className="mb-2">
                          {q.type === "TFNG" || q.type === "YNNG" ? (
                            <p className="font-sans font-normal text-stone-850 dark:text-stone-100 leading-relaxed text-justify text-[15px] sm:text-[16px]">
                              <span className="font-mono font-bold text-[#002147] dark:text-amber-400 mr-2 bg-stone-100 dark:bg-stone-850 px-2 py-0.5 rounded text-sm select-none">{q.id}.</span>
                              {renderCleanedTextWithHighlightsAndHyphens(q.prompt, q.id)}
                            </p>
                          ) : q.type === "MATCHING_PEOPLE" || q.type === "MATCHING_HEADINGS" || q.type === "MATCHING_INFO" || q.type === "MULTIPLE_CHOICE" ? (
                            <p className="font-sans font-normal text-stone-850 dark:text-stone-100 leading-relaxed text-justify text-[15px] sm:text-[16px]">
                              <span className="font-mono font-bold text-[#002147] dark:text-amber-400 mr-2 bg-stone-100 dark:bg-stone-850 px-2 py-0.5 rounded text-sm select-none">{q.id}.</span>
                              {renderCleanedTextWithHighlightsAndHyphens(q.prompt, q.id)}
                            </p>
                          ) : q.type === "MATCHING_ENDINGS" ? (
                            <div className="font-sans font-normal text-stone-850 dark:text-stone-100 leading-relaxed text-justify flex flex-wrap items-center gap-1.5 relative text-[15px] sm:text-[16px]">
                              <span className="font-mono font-bold text-[#002147] dark:text-amber-400 mr-2 bg-stone-100 dark:bg-stone-850 px-2 py-0.5 rounded text-sm select-none">{q.id}.</span>
                              {renderCleanedTextWithHighlightsAndHyphens(q.prompt.replace("[]", ""), q.id)}
                              
                              {/* Custom SELECT dropdown for MATCHING_ENDINGS */}
                              <div className="relative inline-block align-middle select-none">
                                <button
                                  type="button"
                                  disabled={isSubmitted}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (isSubmitted) return;
                                    setOpenDropdownId(openDropdownId === q.id ? null : q.id);
                                  }}
                                  className={`inline-flex items-center justify-between min-w-[56px] h-7 px-2 rounded-md border text-xs transition-all duration-200 cursor-pointer ${
                                    answers[q.id]
                                      ? isSubmitted
                                        ? isCorrect
                                          ? "bg-green-50/55 border-green-400 text-green-900 dark:bg-green-955/20 dark:border-green-800 dark:text-green-300 font-bold"
                                          : "bg-red-50/55 border-red-400 text-red-900 dark:bg-red-955/20 dark:border-red-800 dark:text-red-300 font-bold"
                                        : "bg-sky-50 border-sky-400 text-sky-850 dark:bg-sky-955/20 dark:border-sky-800 dark:text-sky-300 font-bold animate-fade-in"
                                      : "bg-stone-50 border-stone-250 text-stone-400 dark:bg-stone-900 dark:border-stone-800 hover:border-[#C5A059] hover:bg-sky-50/30"
                                  }`}
                                >
                                  <span className="font-mono font-black text-sm">{answers[q.id] || "-"}</span>
                                  {/* Downward arrow line */}
                                  <ChevronDown className="h-3.5 w-3.5 text-stone-450 dark:text-stone-500 shrink-0 ml-1" />
                                </button>

                                {/* Options dropdown panel */}
                                {openDropdownId === q.id && !isSubmitted && (
                                  <div 
                                    className="absolute left-0 mt-1 w-16 rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xl z-50 py-1 font-sans text-xs max-h-56 overflow-y-auto"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    {(q.options || []).map((opt) => {
                                      const letter = opt.split(/[:\.]/)[0].trim();
                                      const isSel = answers[q.id] === letter;
                                      return (
                                        <button
                                          key={opt}
                                          type="button"
                                          onClick={() => {
                                            selectOptionAnswer(q.id, letter);
                                            setOpenDropdownId(null);
                                          }}
                                          className={`w-full text-center py-1.5 hover:bg-stone-50 dark:hover:bg-stone-800 block transition-colors cursor-pointer font-mono ${
                                            isSel ? "text-[#002147] dark:text-amber-400 bg-[#002147]/5 dark:bg-amber-500/5 font-black" : "text-stone-700 dark:text-stone-300 font-bold"
                                          }`}
                                        >
                                          {letter}
                                        </button>
                                      );
                                    })}
                                    <button
                                      type="button"
                                      onClick={() => {
                                        selectOptionAnswer(q.id, "");
                                        setOpenDropdownId(null);
                                      }}
                                      className="w-full text-center py-1.5 hover:bg-red-50 dark:hover:bg-red-950/20 text-red-650 block border-t border-stone-100 dark:border-stone-800 mt-1 cursor-pointer font-bold text-[9px]"
                                    >
                                      Clear
                                    </button>
                                  </div>
                                )}
                              </div>

                              {answers[q.id] && !isSubmitted && (
                                <button
                                  onClick={() => selectOptionAnswer(q.id, "")}
                                  className="text-[9px] uppercase font-mono font-bold tracking-wider text-red-500 hover:text-red-750 cursor-pointer ml-1"
                                >
                                  Clear
                                </button>
                              )}
                            </div>
                          ) : (
                            /* COMPLETIONS inline helper rendering */
                            <p className="font-sans font-normal text-stone-800 dark:text-stone-200 leading-relaxed text-justify">
                              {(() => {
                                const promptText = ((q.type === "NOTE_COMPLETION" || q.type === "SUMMARY_COMPLETION")
                                  ? stripStartingNumber(q.prompt)
                                  : q.prompt).replace(/\s*---\s*$/, "");
                                // Split by any square brackets (e.g. [____] or [NO MORE THAN TWO WORDS]), underscores (e.g. _____), or hyphens (e.g. ---)
                                const parts = promptText.split(/\[[^\]]*\]|_{3,}|[-—–]{2,}/gi);
                                return (
                                  <span>
                                    {q.type !== "SUMMARY_COMPLETION" && (
                                      <span className="font-mono font-bold text-[#002147] dark:text-amber-400 mr-2 bg-stone-100 dark:bg-stone-850 px-2 py-0.5 rounded text-sm select-none">{q.id}.</span>
                                    )}
                                    {renderCleanedTextWithHighlightsAndHyphens(parts[0], q.id)}
                                    <span
                                      style={{ width: `${Math.max(10, (answers[q.id] || "").length + 2)}ch` }}
                                      className="inline-block align-middle mx-1 relative select-text h-7.5"
                                    >
                                      <input
                                        type="text"
                                        disabled={isSubmitted}
                                        value={answers[q.id] || ""}
                                        onChange={(e) => handleTextAnswerChange(q.id, e.target.value)}
                                        onClick={(e) => e.stopPropagation()}
                                        onMouseDown={(e) => e.stopPropagation()}
                                        placeholder={String(q.id)}
                                        className={`w-full text-[0.9em] bg-transparent pl-1 pr-5 py-0.5 h-7.5 border-b-2 border-t-0 border-l-0 border-r-0 rounded-none outline-hidden transition-all text-center font-sans font-normal shrink-0 placeholder:text-[#002147]/30 dark:placeholder:text-amber-500/30 placeholder:font-mono placeholder:font-extrabold placeholder:text-xs ${
                                          isSubmitted
                                            ? isCorrect
                                              ? "border-green-500 text-green-800 dark:text-green-300 font-normal"
                                              : "border-red-500 text-red-800 dark:text-red-300 font-normal"
                                            : isFocused
                                            ? "border-[#002147] dark:border-amber-400 text-stone-950 dark:text-white"
                                            : "border-stone-250 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:border-stone-350 dark:hover:border-stone-500"
                                        }`}
                                      />
                                      <span className="absolute right-0.5 top-1/2 -translate-y-1/2 pointer-events-none flex items-center justify-center">
                                        {isSubmitted && (
                                          isCorrect ? (
                                            <Check className="h-3.5 w-3.5 text-green-600 dark:text-green-455 font-extrabold shrink-0" />
                                          ) : (
                                            <X className="h-3.5 w-3.5 text-red-655 dark:text-red-455 font-extrabold shrink-0" />
                                          )
                                        )}
                                      </span>
                                    </span>
                                    {isSubmitted && !isCorrect && (
                                      <span className="inline-flex items-center ml-1 shrink-0 select-none">
                                        <span className="px-1.5 py-0.5 bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-400 text-xs font-normal rounded border border-green-200 dark:border-green-800/60 font-sans shadow-3xs whitespace-nowrap">
                                          Ans: {q.correctAnswer}
                                        </span>
                                      </span>
                                    )}
                                    {renderCleanedTextWithHighlightsAndHyphens(parts[1] || "", q.id)}
                                  </span>
                                );
                              })()}
                            </p>
                          )}
                        </div>

                        {/* Interactive Selection Panels */}
                        <div className="pl-1" onClick={(e) => e.stopPropagation()}>
                                                 {/* 1. TRUE / FALSE / NOT GIVEN or YES / NO / NOT GIVEN */}
                          {(q.type === "TFNG" || q.type === "YNNG") && (
                            <div className="flex flex-col space-y-2 max-w-sm mt-2 pl-1.5">
                              {(q.type === "TFNG" ? ["TRUE", "FALSE", "NOT GIVEN"] : ["YES", "NO", "NOT GIVEN"]).map((val) => {
                                const active = isSelected(q.id, val);
                                const isCorrectOption = val === q.correctAnswer;

                                let optionStyle = "";
                                let circleStyle = "";
                                let circleInner = null;

                                if (isSubmitted) {
                                  if (isCorrectOption) {
                                    optionStyle = "text-green-700 dark:text-green-400 font-bold";
                                    circleStyle = "border-green-500 bg-green-50 dark:border-green-500 dark:bg-green-950/40";
                                    circleInner = <span className="h-2 w-2 rounded-full bg-green-600 dark:bg-green-400" />;
                                  } else if (active && !isCorrectOption) {
                                    optionStyle = "text-red-700 dark:text-red-400 font-bold";
                                    circleStyle = "border-red-500 bg-red-50 dark:border-red-500 dark:bg-red-950/40";
                                    circleInner = <span className="h-2 w-2 rounded-full bg-red-600 dark:bg-red-450" />;
                                  } else {
                                    optionStyle = "opacity-55 text-stone-450 dark:text-stone-550";
                                    circleStyle = "border-stone-200 dark:border-stone-850 bg-stone-50/10 dark:bg-stone-900/10";
                                  }
                                } else {
                                  if (active) {
                                    optionStyle = "text-[#002147] dark:text-amber-400 font-bold";
                                    circleStyle = "border-2 border-[#002147] dark:border-amber-400 bg-white dark:bg-stone-900";
                                    circleInner = <span className="h-2.5 w-2.5 rounded-full bg-[#002147] dark:bg-amber-400 animate-scale-up" />;
                                  } else {
                                    optionStyle = "text-stone-600 hover:text-stone-800 dark:text-stone-300 dark:hover:text-stone-100 font-normal";
                                    circleStyle = "border border-stone-400 dark:border-stone-600 bg-white dark:bg-stone-900 group-hover:border-stone-550";
                                  }
                                }

                                return (
                                  <button
                                    key={val}
                                    disabled={isSubmitted}
                                    onClick={() => selectOptionAnswer(q.id, val)}
                                    className={`text-left py-1.5 transition-all flex items-center cursor-pointer group bg-transparent border-none outline-hidden focus:outline-hidden text-[15px] sm:text-[16px] ${optionStyle}`}
                                  >
                                    <span className={`h-5 w-5 rounded-full flex items-center justify-center shrink-0 mr-3 transition-all ${circleStyle}`}>
                                      {circleInner}
                                    </span>
                                    <span className="flex-1 font-sans">
                                      {val === "TRUE" ? "True" : val === "FALSE" ? "False" : val === "YES" ? "Yes" : val === "NO" ? "No" : "Not Given"}
                                    </span>
                                    {isSubmitted && isCorrectOption && (
                                      <span className="ml-2 font-mono text-[10px] uppercase tracking-widest text-green-600 dark:text-green-400 font-bold bg-green-100/50 px-1.5 py-0.5 rounded">
                                        Correct
                                      </span>
                                    )}
                                    {isSubmitted && active && !isCorrectOption && (
                                      <span className="ml-2 font-mono text-[10px] uppercase tracking-widest text-red-655 dark:text-red-400 font-bold bg-red-100/50 px-1.5 py-0.5 rounded">
                                        Your Answer
                                      </span>
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          {/* 2. MATCHING HEADINGS */}
                          {q.type === "MATCHING_HEADINGS" && (
                            <div className="max-w-md mt-1.5 space-y-2">
                              {/* Drag and Drop target zone */}
                              <div
                                onDragOver={(e) => {
                                  if (!isSubmitted) {
                                    e.preventDefault();
                                  }
                                }}
                                onDrop={(e) => {
                                  if (isSubmitted) return;
                                  e.preventDefault();
                                  const roman = e.dataTransfer.getData("text/heading-roman");
                                  if (roman) {
                                    selectOptionAnswer(q.id, roman);
                                  }
                                }}
                                className={`p-2.5 rounded-lg flex items-center justify-between transition-all duration-200 ${
                                  answers[q.id]
                                    ? isSubmitted
                                      ? isCorrect
                                        ? "bg-green-50/55 text-green-900 dark:bg-green-950/20 dark:text-green-800 dark:text-green-300 animate-fade-in"
                                        : "bg-red-50/55 text-red-900 dark:bg-red-950/20 dark:text-red-800 dark:text-red-300 animate-fade-in"
                                      : "bg-stone-100/50 text-stone-800 dark:bg-stone-900/50 dark:text-stone-200"
                                    : "bg-stone-50/80 dark:bg-stone-900/60 text-stone-500"
                                }`}
                              >
                                <span className="text-sm font-sans font-semibold flex items-center flex-wrap gap-1.5">
                                  {answers[q.id] ? (
                                    <>
                                      <span className="font-mono font-extrabold bg-stone-100 border border-stone-200 text-stone-800 dark:bg-stone-800 dark:border-stone-700 dark:text-stone-200 px-1.5 py-0.5 rounded text-xs">
                                        {answers[q.id]}
                                      </span>
                                      <span className="text-stone-800 dark:text-stone-200">
                                        {(() => {
                                          const foundHeading = q.options?.find(h => h.startsWith(`${answers[q.id]}.`));
                                          return foundHeading ? foundHeading.split(".").slice(1).join(".").trim() : "";
                                        })()}
                                      </span>
                                    </>
                                  ) : (
                                    <span className="italic text-stone-450 dark:text-stone-500">
                                      Drag heading card here, or choose below...
                                    </span>
                                  )}
                                </span>
                                {answers[q.id] && !isSubmitted && (
                                  <button
                                    onClick={() => selectOptionAnswer(q.id, "")}
                                    className="text-[10px] uppercase font-mono font-bold tracking-wider text-red-500 hover:text-red-750 cursor-pointer ml-2"
                                  >
                                    Clear
                                  </button>
                                )}
                              </div>

                              <select
                                disabled={isSubmitted}
                                value={answers[q.id] || ""}
                                onChange={(e) => selectOptionAnswer(q.id, e.target.value)}
                                className={`w-full rounded-md border p-2 text-sm font-bold outline-hidden cursor-pointer transition shadow-3xs ${
                                  isSubmitted
                                    ? isCorrect
                                      ? "bg-green-50 border-green-300 text-green-800 dark:bg-green-955/20 dark:border-green-800 dark:text-green-300"
                                      : "bg-red-50 border-red-300 text-red-850 dark:bg-red-955/20 dark:border-red-800 dark:text-red-300"
                                    : "border-stone-250 bg-white text-stone-850 focus:ring-1 focus:ring-[#002147] focus:border-[#002147] dark:bg-stone-900/90 dark:border-stone-800 dark:text-stone-150"
                                }`}
                              >
                                <option value="">-- Or Choose From Dropdown --</option>
                                {q.options?.map((heading) => (
                                  <option key={heading} value={heading.split(".")[0].trim()}>
                                    {heading}
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}

                          {/* 3. MULTIPLE CHOICE */}
                          {q.type === "MULTIPLE_CHOICE" && (
                            <div className="space-y-1 mt-1.5 max-w-xl">
                              {q.options?.map((opt) => {
                                const optPrefix = opt.substring(0, 1); // e.g. "A"
                                const active = isSelected(q.id, optPrefix);
                                const isCorrectOption = optPrefix === q.correctAnswer;
                                const optText = opt.replace(/^[A-Z](?:\.|\s)\s*/, "");

                                let optionStyle = "";
                                let circleStyle = "";
                                let circleInner = optPrefix;

                                if (isSubmitted) {
                                  if (isCorrectOption) {
                                    optionStyle = "text-green-800 dark:text-green-400";
                                    circleStyle = "bg-green-500 border-green-500 text-white font-bold";
                                  } else if (active && !isCorrectOption) {
                                    optionStyle = "text-red-800 dark:text-red-400";
                                    circleStyle = "bg-red-500 border-red-500 text-white font-bold";
                                  } else {
                                    optionStyle = "opacity-55 text-stone-400 dark:text-stone-500";
                                    circleStyle = "border-stone-200 text-stone-400 dark:border-stone-850 bg-stone-50 dark:bg-stone-900";
                                  }
                                } else {
                                  if (active) {
                                    optionStyle = "text-[#002147] dark:text-[#C5A059]";
                                    circleStyle = "bg-[#002147] text-white border-[#002147] dark:bg-[#C5A059] dark:text-stone-950 dark:border-[#C5A059]";
                                  } else {
                                    optionStyle = "text-stone-700 dark:text-stone-350";
                                    circleStyle = "border-stone-300 text-stone-600 dark:border-stone-600 bg-white dark:bg-stone-900";
                                  }
                                }

                                return (
                                  <button
                                    key={opt}
                                    disabled={isSubmitted}
                                    onClick={() => selectOptionAnswer(q.id, optPrefix)}
                                    className={`w-full text-left py-2 px-1 border-0 bg-transparent transition-all flex items-start cursor-pointer group hover:opacity-90 ${optionStyle}`}
                                  >
                                    <span className={`h-5.5 w-5.5 rounded-full border flex items-center justify-center font-bold font-mono text-xs shrink-0 mt-0.5 mr-2.5 transition-all ${circleStyle}`}>
                                      {circleInner}
                                    </span>
                                    <span className="flex-1 leading-relaxed font-sans text-[15px] sm:text-[16px] select-text" data-question-id={q.id}>
                                      {renderCleanedTextWithHighlightsAndHyphens(optText, q.id)}
                                    </span>
                                    {isSubmitted && isCorrectOption && (
                                      <span className="ml-2 font-mono text-[10px] uppercase tracking-widest text-green-600 dark:text-green-400 font-bold bg-green-100/50 px-1.5 py-0.5 rounded shrink-0 self-center">
                                        Correct
                                      </span>
                                    )}
                                    {isSubmitted && active && !isCorrectOption && (
                                      <span className="ml-2 font-mono text-[10px] uppercase tracking-widest text-red-655 dark:text-red-400 font-bold bg-red-100/50 px-1.5 py-0.5 rounded shrink-0 self-center">
                                        Your Answer
                                      </span>
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          {/* MATCHING PEOPLE: Elegant horizontal circular buttons */}
                          {q.type === "MATCHING_PEOPLE" && q.options && (
                            <div className="flex flex-wrap gap-2 mt-2 pl-1.5 pb-2.5">
                              {q.options.map((opt) => {
                                const optLetter = opt.split(".")[0].trim();
                                const active = isSelected(q.id, optLetter);
                                const isCorrectOption = optLetter === q.correctAnswer;

                                let btnStyle = "";
                                if (isSubmitted) {
                                  if (isCorrectOption) {
                                    btnStyle = "bg-green-500 border-green-500 text-white font-bold";
                                  } else if (active && !isCorrectOption) {
                                    btnStyle = "bg-red-500 border-red-500 text-white font-bold";
                                  } else {
                                    btnStyle = "opacity-45 border-stone-200 text-stone-400 dark:border-stone-850 bg-stone-50 dark:bg-stone-900";
                                  }
                                } else {
                                  if (active) {
                                    btnStyle = "bg-[#002147] text-white border-[#002147] dark:bg-[#C5A059] dark:text-stone-950 dark:border-[#C5A059] font-bold";
                                  } else {
                                    btnStyle = "border-stone-355 hover:border-stone-500 text-stone-750 dark:border-stone-600 dark:text-stone-300 bg-white dark:bg-stone-900";
                                  }
                                }

                                return (
                                  <button
                                    key={optLetter}
                                    disabled={isSubmitted}
                                    onClick={() => selectOptionAnswer(q.id, optLetter)}
                                    className={`h-8 px-3 rounded-lg border font-mono text-xs flex items-center justify-center transition cursor-pointer gap-1.5 ${btnStyle}`}
                                    title={opt}
                                  >
                                    <span className="font-bold">{optLetter}</span>
                                    <span className="text-[10px] font-sans truncate max-w-[90px] opacity-90">
                                      {opt.split(".").slice(1).join(".").trim().split(" ").slice(-1)[0]}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          {/* 4. MATCHING INFO */}
                          {q.type === "MATCHING_INFO" && (
                            <div className="mt-2 max-w-[220px] select-none">
                              <span className="text-[10px] font-mono font-bold text-stone-400 dark:text-stone-500 uppercase tracking-wider block mb-1">
                                Select Paragraph:
                              </span>
                              <div className="relative">
                                <select
                                  disabled={isSubmitted}
                                  value={answers[q.id] || ""}
                                  onChange={(e) => selectOptionAnswer(q.id, e.target.value)}
                                  className={`w-full rounded-md border py-2 px-3 text-sm font-bold outline-hidden cursor-pointer transition shadow-3xs ${
                                    isSubmitted
                                      ? isCorrect
                                        ? "bg-green-50 border-green-300 text-green-800 dark:bg-green-955/20 dark:border-green-800 dark:text-green-300"
                                        : "bg-red-50 border-red-300 text-red-850 dark:bg-red-955/20 dark:border-red-800 dark:text-red-300"
                                      : "border-stone-250 bg-white text-stone-850 focus:ring-1 focus:ring-[#002147] focus:border-[#002147] dark:bg-stone-900/95 dark:border-stone-800 dark:text-stone-150"
                                  }`}
                                >
                                  <option value="">[Choose Para ▾]</option>
                                  {["A", "B", "C", "D", "E", "F", "G"].map((letter) => (
                                    <option key={letter} value={letter}>
                                      Paragraph {letter}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>
                          )}

                          {/* 5. MATCHING ENDINGS (Removed select dropdown, drag and drop is sufficient) */}

                        </div>

                        {/* REVIEW PORTIONS (displayed directly inside cards upon submission) */}
                        {isSubmitted && (
                          <div className="mt-3 pt-2.5 border-t border-stone-150 dark:border-stone-850 space-y-2 text-xs" onClick={(e) => e.stopPropagation()}>
                            <div className="grid grid-cols-2 gap-2.5 max-w-lg font-mono">
                              <div className={`p-2 rounded-lg border ${
                                !isAnswered
                                  ? "bg-red-50 dark:bg-red-950/50 border-red-300 dark:border-red-800"
                                  : isCorrect
                                  ? "bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800"
                                  : "bg-red-50/60 dark:bg-red-950/30 border-red-200 dark:border-red-800"
                              }`}>
                                <span className="text-stone-450 text-[9px] uppercase block font-bold">Your Response:</span>
                                <span className={`font-black text-xs ${
                                  !isAnswered
                                    ? "text-red-700 dark:text-red-400 font-bold"
                                    : isCorrect
                                    ? "text-emerald-800 dark:text-emerald-300"
                                    : "text-red-800 dark:text-red-300"
                                }`}>
                                  {isAnswered ? answers[q.id] : "Unanswered (Not Answered)"}
                                </span>
                              </div>
                              <div className="bg-emerald-50/80 dark:bg-emerald-950/40 p-2 rounded-lg border border-emerald-300 dark:border-emerald-700">
                                <span className="text-stone-450 text-[9px] uppercase block font-bold">Correct Answer:</span>
                                <span className="font-black text-emerald-700 dark:text-emerald-300 text-xs">
                                  ✓ {q.correctAnswer}
                                </span>
                              </div>
                            </div>

                            {/* Evidence quote */}
                            <div className="bg-[#C5A059]/5 dark:bg-amber-955/10 p-2.5 rounded-lg border border-[#C5A059]/20 font-serif">
                              <span className="text-[9px] font-mono uppercase tracking-widest text-[#C5A059] block font-bold mb-0.5">
                                Academic Clue (Paragraph {q.paragraph})
                              </span>
                              <p className="italic text-stone-700 dark:text-stone-300 leading-relaxed text-xs">
                                "{q.evidence}"
                              </p>
                            </div>

                            {/* Breakdown logic */}
                            <div className="space-y-0.5">
                              <span className="text-[9px] font-mono uppercase tracking-widest text-[#002147] dark:text-amber-450 block font-bold">
                                Explanation Breakdown
                              </span>
                              <p className="text-stone-600 dark:text-stone-400 leading-relaxed text-[11px] font-sans">
                                {q.explanation}
                              </p>
                            </div>

                            {/* Tips block */}
                            <div className="bg-[#002147]/5 dark:bg-[#c5a059]/5 px-2.5 py-1.5 rounded-lg border border-[#002147]/10 flex items-start space-x-1.5 w-fit">
                              <GraduationCap className="h-3.5 w-3.5 text-[#002147] dark:text-amber-450 shrink-0 mt-0.5" />
                              <p className="text-[10px] text-stone-500 dark:text-stone-450 leading-relaxed font-sans">
                                <strong className="text-[#00142b] dark:text-amber-400 font-bold">Band Builder Tip:</strong> Look for context indicators like <strong className="italic font-bold">"{q.correctAnswer}"</strong> inside Paragraph {q.paragraph}.
                              </p>
                            </div>
                          </div>
                        )}

                      </div>
                    );
                  })}
                </div>
              )}

            </div>
          );
        })}
      </div>

      {/* Floating Note Annotation Popover (Sleek Inline Post-It tooltip) */}
      {activeQNotePopover && (() => {
        const activeHighlight = qHighlights.find(h => h.id === activeQNotePopover.highlightId);
        if (!activeHighlight) return null;
        
        return (
          <div
            className="absolute z-50 w-72 rounded-xl bg-[#FFFDEE] text-stone-900 p-4 shadow-xl border border-amber-200/90 animate-fade-in text-left flex flex-col space-y-3 note-popover"
            style={{
              left: `${Math.max(10, Math.min((questionPanelRef.current?.clientWidth || 800) - 300, activeQNotePopover.x - 144))}px`,
              top: `${activeQNotePopover.y}px`,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Speech bubble arrow pointer */}
            <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-[#FFFDEE] border-t border-l border-amber-200/90 rotate-45" />
            
            <div className="flex items-center justify-between border-b border-amber-200 pb-1.5 z-10">
              <div className="flex items-center space-x-1.5">
                <span className={`w-2.5 h-2.5 rounded-full bg-${activeHighlight.color}-400 border border-${activeHighlight.color}-500`} />
                <span className="text-[10px] font-bold font-sans uppercase tracking-wider text-amber-800">
                  Highlight Note
                </span>
              </div>
              <button
                onClick={() => setActiveQNotePopover(null)}
                className="text-stone-450 hover:text-stone-600 transition p-0.5 rounded cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <p className="text-[11px] text-stone-500 font-serif leading-relaxed line-clamp-2 italic bg-amber-100/30 p-2 rounded">
              "{activeHighlight.text}"
            </p>

            <div className="space-y-1">
              <span className="block text-[9px] font-mono uppercase tracking-wider text-stone-400 font-bold">
                Sticky Note Comment:
              </span>
              <textarea
                value={qNoteText}
                onChange={(e) => setQNoteText(e.target.value)}
                placeholder="Type your translation, hint, or study note..."
                className="w-full rounded-lg border border-amber-200 p-2 text-xs font-serif leading-relaxed focus:outline-hidden focus:ring-1 focus:ring-amber-500 bg-white"
                rows={3}
                maxLength={250}
                autoFocus
              />
            </div>

            <div className="flex justify-between items-center pt-1 border-t border-amber-100">
              <button
                onClick={() => deleteQHighlight(activeHighlight.id)}
                className="flex items-center space-x-1 text-red-600 hover:text-red-700 hover:bg-red-50 px-2 py-1 rounded text-[10px] font-bold transition cursor-pointer"
              >
                <Trash2 className="h-3 w-3" />
                <span>Delete</span>
              </button>
              
              <div className="flex space-x-1.5">
                <button
                  onClick={() => setActiveQNotePopover(null)}
                  className="px-2.5 py-1 rounded border border-stone-200 hover:bg-stone-50 text-[10px] font-bold text-stone-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={() => saveQAnnotationNote(activeHighlight.id, qNoteText)}
                  className="px-3 py-1 rounded bg-[#002147] hover:bg-[#00142b] text-white text-[10px] font-bold transition cursor-pointer"
                >
                  Save Note
                </button>
              </div>
            </div>
          </div>
        );
      })()}

    </div>
  );
}

// Top grand-level headers for grouped sequential types
function getQuestionTextHeading(type: string) {
  switch (type) {
    case "TFNG":
      return "True, False, Not Given Questions";
    case "YNNG":
      return "Yes, No, Not Given Questions";
    case "MATCHING_PEOPLE":
      return "Matching Features (List of People)";
    case "MATCHING_HEADINGS":
      return "Matching Paragraph Headings";
    case "MULTIPLE_CHOICE":
      return "Multiple choice option";
    case "MATCHING_INFO":
      return "Matching Information to Paragraphs";
    case "MATCHING_ENDINGS":
      return "Matching Sentence Endings (List of Endings)";
    case "SENTENCE_COMPLETION":
      return "Sentence Completion Tasks";
    case "SUMMARY_COMPLETION":
      return "Summary Blank Completion Processes";
    case "FLOW_CHART":
      return "Interactive Process Flow-chart Completion";
    case "NOTE_COMPLETION":
      return "Academic Logs & Note Completion";
    default:
      return "Academic Reading Evaluation";
  }
}

// Top grand-level instruction strings for grouped sequential types
function getQuestionHeadingInstructions(type: string, hasOptions?: boolean) {
  switch (type) {
    case "TFNG":
      return "Do the statements below agree with the information given in the Reading Passage? Choose TRUE, FALSE, or NOT GIVEN for each of the sequential items underneath:";
    case "YNNG":
      return "Do the statements below agree with the claims or views of the writer in the Reading Passage? Choose YES, NO, or NOT GIVEN for each of the sequential items underneath:";
    case "MATCHING_PEOPLE":
      return "Match each statement with the correct researcher or authority from the List of Researchers/People. Write the correct letter (A, B, C...) underneath:";
    case "MATCHING_HEADINGS":
      return "The Reading Passage has several paragraphs. Match each paragraph and assign the correct structural heading from the dropdown options list below:";
    case "MULTIPLE_CHOICE":
      return "Choose the correct option letter (A, B, C, or D) that represents the most logical answer corresponding to each sequential item:";
    case "MATCHING_INFO":
      return "Which paragraph contains the following details? Assign the correct matching paragraph letter (A-G) for each option listed below:";
    case "MATCHING_ENDINGS":
      return "Complete each sentence by dragging the correct ending (A – G) from the top list and dropping it into the blank space, or by choosing the correct letter option from the dropdown menu:";
    case "SENTENCE_COMPLETION":
      return "Fill in the blanks sequentially underneath. Write NO MORE THAN TWO WORDS directly selected from the passage for each answer:";
    case "SUMMARY_COMPLETION":
      return hasOptions
        ? "Complete the summary using the list of words/phrases, A–I, below. Choose the correct letter, A–I, for each blank:"
        : "Complete the summary below. Choose NO MORE THAN TWO WORDS from the passage for each answer:";
    case "FLOW_CHART":
      return "Complete the flow-chart below. Choose ONE WORD ONLY from the passage for each answer. Double-check your spelling and click on each box to view its position:";
    case "NOTE_COMPLETION":
      return "Complete the notes/academic logs listed sequentially. Write NO MORE THAN TWO WORDS from the text for each blank:";
    default:
      return "Read the academic guidelines carefully and provide logical responses corresponding to the reading passage:";
  }
}
