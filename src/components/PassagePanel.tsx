import React, { useState, useRef, useEffect } from "react";
import { Passage } from "../data/mockTestData";
import { Edit2, Trash2, HelpCircle, Minimize2 } from "lucide-react";

function stripStartingNumber(text: string) {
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
  
  // Helper to check if a character is a word character (alphanumeric)
  const isWordChar = (char: string) => {
    return /[a-zA-Z0-9]/.test(char);
  };
  
  // Expand startIdx to the left
  while (startIdx > 0 && isWordChar(fullText[startIdx - 1])) {
    startIdx--;
  }
  
  // Expand endIdx to the right
  while (endIdx < fullText.length && isWordChar(fullText[endIdx])) {
    endIdx++;
  }
  
  return fullText.substring(startIdx, endIdx);
}

interface Highlight {
  id: string;
  passageId: number;
  paragraphId: string;
  text: string;
  color: "yellow" | "green" | "pink" | "blue";
  note?: string;
  start?: number;
  end?: number;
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

interface PassagePanelProps {
  passages: Passage[];
  activePassageIdx: number;
  highlights: Highlight[];
  setHighlights: React.Dispatch<React.SetStateAction<Highlight[]>>;
  focusMode: boolean;
  setFocusMode: (val: boolean) => void;
  isSubmitted: boolean;
  onSelectEvidence: (qId: number) => void;
  evidenceQuestions: any[]; // Questions with evidence located in this passage
  questions: any[];
  answers: Record<number, string>;
  setAnswers: (val: any) => void;
  qHighlights?: any[];
  fontSize?: number;
}

export default function PassagePanel({
  passages,
  activePassageIdx,
  highlights,
  setHighlights,
  focusMode,
  setFocusMode,
  isSubmitted,
  onSelectEvidence,
  evidenceQuestions,
  questions,
  answers,
  setAnswers,
  qHighlights = [],
  fontSize = 18,
}: PassagePanelProps) {
  const passage = passages[activePassageIdx];
  const [selectionRange, setSelectionRange] = useState<{
    text: string;
    paragraphId: string;
    start: number;
    end: number;
    x: number;
    y: number;
  } | null>(null);

  const [activeNotePopover, setActiveNotePopover] = useState<{
    highlightId: string;
    x: number;
    y: number;
  } | null>(null);
  const [noteText, setNoteText] = useState("");
  const [activeHeadingDropdown, setActiveHeadingDropdown] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Monitor text selections to trigger floating highlighter menu
  const handleMouseUp = (e: React.MouseEvent) => {
    if (isSubmitted) return; // disable highlights in submitted review mode
    try {
      const target = e.target as HTMLElement;
      if (target.closest(".selection-float-menu") || target.closest(".note-popover")) {
        return;
      }

      const selection = window.getSelection();
      if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
        setSelectionRange(null);
        return;
      }

      const selectedText = selection.toString().trim();
      if (selectedText.length < 1) return; // ignore empty selections

      // Ascend to track which paragraph contains selection
      let node = selection.anchorNode;
      let paragraphId = "";
      let paragraphElement: HTMLElement | null = null;
      while (node && node !== document.body) {
        if (node instanceof HTMLElement && (node as HTMLElement).dataset.paragraphId) {
          paragraphId = (node as HTMLElement).dataset.paragraphId;
          paragraphElement = node as HTMLElement;
          break;
        }
        node = node.parentNode;
      }

      if (paragraphId && paragraphElement) {
        const paragraphObj = passage.paragraphs.find((p) => p.id === paragraphId);
        const paragraphText = paragraphObj ? paragraphObj.text : "";
        const snappedText = snapToWordBoundaries(paragraphText, selectedText);
        
        if (snappedText.length < 1) return;

        // Calculate absolute offset of selection relative to the paragraph element
        const rawStart = getSelectionCharacterOffsetWithin(paragraphElement);

        // Find the occurrence of snappedText closest to the rawStart position
        let closestStart = 0;
        let minDiff = Infinity;
        let pos = paragraphText.toLowerCase().indexOf(snappedText.toLowerCase());
        while (pos !== -1) {
          const diff = Math.abs(pos - rawStart);
          if (diff < minDiff) {
            minDiff = diff;
            closestStart = pos;
          }
          pos = paragraphText.toLowerCase().indexOf(snappedText.toLowerCase(), pos + 1);
        }

        const finalStart = closestStart;
        const finalEnd = finalStart + snappedText.length;

        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0) {
          const rect = sel.getRangeAt(0).getBoundingClientRect();
          const panelRect = panelRef.current?.getBoundingClientRect();
          if (rect && panelRect) {
            const containerScrollTop = panelRef.current?.scrollTop || 0;
            const containerScrollLeft = panelRef.current?.scrollLeft || 0;

            const x = rect.left - panelRect.left + containerScrollLeft;
            const y = rect.top - panelRect.top + containerScrollTop;

            setSelectionRange({
              text: snappedText,
              paragraphId,
              start: finalStart,
              end: finalEnd,
              x: x + rect.width / 2,
              y: y - 42, // Position the menu 42px above the selected text
            });
          }
        }
      }
    } catch (err) {
      console.warn("Selection query restricted or failed:", err);
    }
  };

  // Clear selections inside document
  const clearSelectionStr = () => {
    try {
      window.getSelection()?.removeAllRanges();
    } catch (err) {
      console.warn("Clear ranges restricted or failed:", err);
    }
    setSelectionRange(null);
  };

  const handleHighlightFromSelection = () => {
    if (!selectionRange) return;
    const newId = Date.now().toString();
    const newHighlight: Highlight = {
      id: newId,
      passageId: passage.id,
      paragraphId: selectionRange.paragraphId,
      text: selectionRange.text,
      color: "yellow",
      note: "",
      start: selectionRange.start,
      end: selectionRange.end,
    };

    setHighlights((prev) => [...prev, newHighlight]);
    clearSelectionStr();
  };

  const handleRemoveHighlightFromSelection = () => {
    if (!selectionRange) return;
    setHighlights((prev) => prev.filter((h) => !(
      String(h.passageId) === String(passage.id) &&
      String(h.paragraphId) === String(selectionRange.paragraphId) &&
      ((selectionRange.start < (h.end ?? 0) && selectionRange.end > (h.start ?? 0)) ||
       (h.start === undefined && h.text && selectionRange.text.toLowerCase().includes(h.text.toLowerCase())))
    )));
    clearSelectionStr();
  };

  const handleAddNoteFromSelection = () => {
    if (!selectionRange) return;
    const newId = Date.now().toString();
    const newHighlight: Highlight = {
      id: newId,
      passageId: passage.id,
      paragraphId: selectionRange.paragraphId,
      text: selectionRange.text,
      color: "yellow",
      note: "",
      start: selectionRange.start,
      end: selectionRange.end,
    };

    setHighlights((prev) => [...prev, newHighlight]);

    // Position the note popover below where the selection was
    setActiveNotePopover({
      highlightId: newId,
      x: selectionRange.x,
      y: selectionRange.y + 48,
    });
    setNoteText("");
    clearSelectionStr();
  };

  const applyHighlight = (color: "yellow" | "green" | "pink" | "blue") => {
    if (!selectionRange) return;
    const newHighlight: Highlight = {
      id: Date.now().toString(),
      passageId: passage.id,
      paragraphId: selectionRange.paragraphId,
      text: selectionRange.text,
      color,
      note: "",
      start: selectionRange.start,
      end: selectionRange.end,
    };

    setHighlights((prev) => [...prev, newHighlight]);
    clearSelectionStr();
  };

  const deleteHighlight = (id: string) => {
    setHighlights((prev) => prev.filter((h) => h.id !== id));
    setActiveNotePopover(null);
  };

  const saveAnnotationNote = (id: string, text: string) => {
    setHighlights((prev) =>
      prev.map((h) => (h.id === id ? { ...h, note: text } : h))
    );
    setActiveNotePopover(null);
    setNoteText("");
  };

  // Clean evidence string and extract segments to match
  const getEvidenceQueries = (evidenceStr: string): string[] => {
    if (!evidenceStr) return [];
    return evidenceStr
      .split(/\.\.\./)
      .map(s => s.trim())
      .map(s => s.replace(/^[“"']|[”"']$/g, "")) // strip surrounding quotes
      .map(s => s.trim())
      .filter(s => s.length >= 4); // ignore extremely short noise
  };

  // Helper matching substrings within paragraphs
  // This chunks text so we don't break HTML rendering or trigger React DOM mismatched errors.
  const renderTextWithHighlights = (text: string, pId: string) => {
    const pHighlights = highlights.filter(
      (h) => String(h.passageId) === String(passage.id) && String(h.paragraphId) === String(pId)
    );

    const paraQuestions = evidenceQuestions.filter((q) => String(q.paragraph) === String(pId));

    const matches: Array<{
      start: number;
      end: number;
      type: "highlight" | "evidence";
      id: string; // unique id
      color?: string; // for user highlight
      qId?: number; // for evidence
      correctAnswer?: string; // for evidence
    }> = [];

    const textLower = text.toLowerCase();

    // 1. Collect user highlights using precise offsets, falling back to text search if offsets missing
    pHighlights.forEach((h) => {
      let startIdx = h.start;
      let endIdx = h.end;

      if (startIdx !== undefined && endIdx !== undefined) {
        const actualText = text.substring(startIdx, endIdx).toLowerCase();
        if (actualText !== h.text.toLowerCase()) {
          startIdx = undefined;
          endIdx = undefined;
        }
      }

      if (startIdx === undefined || endIdx === undefined) {
        const idx = textLower.indexOf(h.text.toLowerCase());
        if (idx !== -1) {
          startIdx = idx;
          endIdx = idx + h.text.length;
        }
      }

      if (startIdx !== undefined && endIdx !== undefined) {
        matches.push({
          start: startIdx,
          end: endIdx,
          type: "highlight",
          id: h.id,
          color: h.color,
        });
      }
    });

    // 1b. Collect question-side/option highlights that match paragraph text (Removed to avoid cross-side global highlight leak)

    // 2. Collect evidence matches if in submitted mode
    if (isSubmitted) {
      paraQuestions.forEach((q) => {
        const queries = getEvidenceQueries(q.evidence);
        queries.forEach((query) => {
          let pos = textLower.indexOf(query.toLowerCase());
          while (pos !== -1) {
            matches.push({
              start: pos,
              end: pos + query.length,
              type: "evidence",
              id: `${q.id}-${pos}`,
              qId: q.id,
              correctAnswer: q.correctAnswer,
            });
            pos = textLower.indexOf(query.toLowerCase(), pos + 1);
          }
        });
      });
    }

    if (matches.length === 0) {
      return <span>{text}</span>;
    }

    // Resolve overlapping matches: "evidence" has absolute priority over "highlight"
    const selectedEvidence: typeof matches = [];
    const evidenceMatches = matches.filter((m) => m.type === "evidence");
    evidenceMatches.sort((a, b) => {
      if (a.start !== b.start) return a.start - b.start;
      return (b.end - b.start) - (a.end - a.start);
    });

    let lastEvEnd = 0;
    for (const em of evidenceMatches) {
      if (em.start >= lastEvEnd) {
        selectedEvidence.push(em);
        lastEvEnd = em.end;
      }
    }

    const selectedHighlights: typeof matches = [];
    const userHighlights = matches.filter((m) => m.type === "highlight");
    userHighlights.sort((a, b) => {
      if (a.start !== b.start) return a.start - b.start;
      return (b.end - b.start) - (a.end - a.start);
    });

    let lastHSEnd = 0;
    for (const uh of userHighlights) {
      const overlapsEv = selectedEvidence.some((em) => 
        (uh.start >= em.start && uh.start < em.end) ||
        (uh.end > em.start && uh.end <= em.end) ||
        (em.start >= uh.start && em.start < uh.end)
      );
      if (!overlapsEv) {
        let adjStart = uh.start;
        if (adjStart < lastHSEnd) {
          adjStart = lastHSEnd;
        }
        if (uh.end > adjStart) {
          selectedHighlights.push({
            ...uh,
            start: adjStart,
          });
          lastHSEnd = uh.end;
        }
      }
    }

    // Combine both sets and sort by start index
    const nonOverlapping = [...selectedEvidence, ...selectedHighlights];
    nonOverlapping.sort((a, b) => a.start - b.start);

    // Build the rendered React nodes
    const result: React.ReactNode[] = [];
    let currentIdx = 0;

    nonOverlapping.forEach((m, idx) => {
      // Append static text before matched block
      if (m.start > currentIdx) {
        result.push(
          <span key={`txt-${currentIdx}-${m.start}`}>
            {text.substring(currentIdx, m.start)}
          </span>
        );
      }

      // Check match type
      if (m.type === "evidence") {
        result.push(
          <mark
            key={`ev-${m.id}-${idx}`}
            className="bg-amber-100/60 dark:bg-amber-950/30 text-stone-900 dark:text-amber-100 rounded-sm px-1.5 py-0.5 inline relative font-semibold group cursor-pointer shadow-3xs"
            onClick={() => onSelectEvidence(m.qId!)}
            title={`Evidence for Q.${m.qId} (Correct answer: ${m.correctAnswer}). Click to view detail explanation.`}
          >
            {text.substring(m.start, m.end)}
            <span className="inline-flex items-center justify-center font-mono font-bold text-[10px] h-4.5 px-1.5 rounded bg-[#002147] text-stone-100 dark:bg-amber-400 dark:text-stone-950 ml-1.5 select-none align-middle shadow-2xs hover:scale-105 active:scale-95 transition">
              Q.{m.qId}
            </span>
          </mark>
        );
      } else {
        const colorBg = {
          yellow: "bg-yellow-200/80 text-stone-900 dark:bg-yellow-900/60 dark:text-stone-100 border-b-2 border-amber-500 dark:border-amber-400",
          green: "bg-emerald-200/80 text-stone-900 dark:bg-emerald-900/60 dark:text-stone-100 border-b-2 border-emerald-500 dark:border-emerald-400",
          pink: "bg-pink-200/80 text-stone-900 dark:bg-pink-900/60 dark:text-stone-100 border-b-2 border-pink-500 dark:border-pink-400",
          blue: "bg-blue-200/80 text-stone-900 dark:bg-blue-900/60 dark:text-stone-100 border-b-2 border-blue-500 dark:border-blue-400",
        }[m.color as "yellow" | "green" | "pink" | "blue"] || "bg-yellow-200/80 border-b-2 border-amber-500";

        // Find user highlight object
        const originalHighlight = pHighlights.find((h) => h.id === m.id);

        result.push(
          <mark
            key={`hl-${m.id}-${idx}`}
            className={`${colorBg} cursor-pointer rounded-xs px-1 relative group select-text`}
            onClick={(e) => {
              if (isSubmitted) return;
              e.stopPropagation();
              if (originalHighlight) {
                const rect = e.currentTarget.getBoundingClientRect();
                const parentRect = panelRef.current?.getBoundingClientRect();
                const containerScrollTop = panelRef.current?.scrollTop || 0;
                
                const relativeX = rect.left - (parentRect?.left || 0) + (rect.width / 2);
                const relativeY = rect.bottom - (parentRect?.top || 0) + containerScrollTop + 8;

                setActiveNotePopover({
                  highlightId: originalHighlight.id,
                  x: relativeX,
                  y: relativeY
                });
                setNoteText(originalHighlight.note || "");
              }
            }}
            title={originalHighlight?.note ? `Note: ${originalHighlight.note}` : "Click to annotate / clear highlight"}
          >
            {text.substring(m.start, m.end)}
            {originalHighlight?.note && (
              <span className="inline-block ml-1 text-[10px] bg-[#002147] text-white px-1 rounded-full font-sans align-middle">
                ✎
              </span>
            )}
          </mark>
        );
      }

      currentIdx = m.end;
    });

    if (currentIdx < text.length) {
      result.push(
        <span key={`txt-end-${currentIdx}`}>{text.substring(currentIdx)}</span>
      );
    }

    return <>{result}</>;
  };

  // Find questions whose evidence matches the paragraph
  const getEvidenceForParagraph = (paraId: string) => {
    return evidenceQuestions.filter((q) => q.paragraph === paraId);
  };

  const hasOverlappingHighlight = selectionRange && highlights.some((h) => {
    if (String(h.passageId) !== String(passage.id) || String(h.paragraphId) !== String(selectionRange.paragraphId)) {
      return false;
    }

    // Check if selection is strictly inside or matches an existing highlight
    if (h.start !== undefined && h.end !== undefined) {
      const isInside = selectionRange.start >= h.start && selectionRange.end <= h.end;
      const covers = selectionRange.start <= h.start && selectionRange.end >= h.end;
      return isInside || covers;
    }

    if (h.text && selectionRange.text) {
      const hlText = h.text.trim().toLowerCase();
      const selText = selectionRange.text.trim().toLowerCase();
      return hlText === selText || hlText.includes(selText) || selText.includes(hlText);
    }

    return false;
  });

  return (
    <div
      ref={panelRef}
      className={`flex flex-col p-6 text-stone-800 border-r border-stone-200 dark:text-stone-100 dark:border-stone-850 overflow-y-auto relative h-full bg-gradient-to-br from-stone-50/80 to-sky-50/30 dark:from-[#141311]/90 dark:to-stone-950/80 glass-panel dark:glass-panel-dark`}
      onMouseUp={handleMouseUp}
      onClick={(e) => {
        const selection = window.getSelection();
        if (!selection || selection.isCollapsed) {
          setActiveNotePopover(null);
          clearSelectionStr();
        }
      }}
      id="passage-container-panel"
    >
      {/* Interactive Selection float menu */}
      {selectionRange && (
        <div
          className="absolute z-40 flex items-center rounded bg-[#1e1d1b] text-white shadow-xl animate-fade-in text-xs border border-stone-800 divide-x divide-stone-700/80 selection-float-menu"
          style={{
            left: `${Math.max(10, Math.min((panelRef.current?.clientWidth || 800) - 160, selectionRange.x - 70))}px`,
            top: `${selectionRange.y}px`,
          }}
          onClick={(e) => e.stopPropagation()}
          onMouseDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          <button
            onClick={handleAddNoteFromSelection}
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            className="px-3 py-1.5 font-sans font-semibold hover:bg-stone-850 transition-colors rounded-l text-[11px] cursor-pointer"
          >
            Add Note
          </button>
          {hasOverlappingHighlight ? (
            <button
              onClick={handleRemoveHighlightFromSelection}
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
              onClick={handleHighlightFromSelection}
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

      {/* Main Passage Context */}
      <article className="max-w-3xl mx-auto flex-1 select-text">
        <header className="mb-8 text-center flex flex-col items-center">
          <h2 className="font-serif text-3xl font-bold italic tracking-tight text-stone-900 border-b border-stone-100 pb-2 dark:text-white dark:border-stone-800 text-center w-full">
            {passage.title}
          </h2>
          <p className="text-sm italic font-sans text-stone-500 mt-2 dark:text-stone-400 text-center">
            {passage.subtitle}
          </p>
        </header>

        <section className="space-y-6 leading-relaxed font-sans" style={{ fontSize: `${fontSize}px` }}>
          {passage.paragraphs.map((p) => {
            const evidence = getEvidenceForParagraph(p.id);
            const headingQuestions = questions.filter(
              (q) => q.passage === activePassageIdx + 1 && q.type === "MATCHING_HEADINGS"
            );
            const matchingQ = headingQuestions.find((q) => q.paragraph === p.id);
            const listOfHeadings = headingQuestions[0]?.options || [];

            return (
              <div
                key={p.id}
                data-paragraph-id={p.id}
                className="group/paragraph mb-8"
              >
                {/* Paragraph top bar: Letter indicator & Heading Drag Space */}
                <div className="flex items-center space-x-3 mb-2.5 select-none">
                  <span className="text-sm font-sans font-extrabold text-[#002147] dark:text-amber-500 uppercase tracking-wide bg-stone-100 dark:bg-stone-850 px-2.5 py-0.5 rounded border border-stone-200/60 dark:border-stone-800 shadow-3xs shrink-0">
                    {p.id}
                  </span>
                  
                  {matchingQ && (
                    <div className="relative flex-1 max-w-sm">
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
                            setAnswers((prev: any) => ({
                              ...prev,
                              [matchingQ.id]: roman,
                            }));
                          }
                        }}
                        onClick={(e) => {
                          if (isSubmitted) return;
                          setActiveHeadingDropdown(activeHeadingDropdown === p.id ? null : p.id);
                        }}
                        className={`w-full h-9 px-3 py-1.5 rounded-lg flex items-center justify-between transition-all duration-200 cursor-pointer select-none ${
                          answers[matchingQ.id]
                            ? isSubmitted
                              ? (answers[matchingQ.id] || "").trim().toLowerCase() === matchingQ.correctAnswer.trim().toLowerCase()
                                ? "bg-green-50/50 text-green-900 dark:bg-green-950/15 dark:text-green-300 border border-green-200 dark:border-green-800"
                                : "bg-red-50/50 text-red-900 dark:bg-red-955/15 dark:text-red-300 border border-red-200 dark:border-red-800"
                              : "bg-[#C5A059]/5 text-stone-850 dark:text-stone-150 border border-[#C5A059]/30 hover:bg-[#C5A059]/10"
                            : "bg-stone-50/30 dark:bg-stone-900/30 text-stone-450 dark:text-stone-500 border-2 border-dashed border-stone-200 dark:border-stone-800 hover:border-[#C5A059]/50 hover:bg-stone-50 dark:hover:bg-stone-900"
                        }`}
                        title={isSubmitted ? "" : "Click or drag a heading here to assign"}
                      >
                        <div className="flex items-center space-x-2 overflow-hidden flex-1">
                          {answers[matchingQ.id] ? (
                            <>
                              <span className="font-mono text-[10px] font-extrabold bg-[#C5A059]/15 text-[#C5A059] dark:text-amber-400 px-1.5 py-0.5 rounded shrink-0">
                                {answers[matchingQ.id]}
                              </span>
                              <span className="text-xs font-sans font-medium truncate">
                                {(() => {
                                  const foundHeading = listOfHeadings.find(h => h.startsWith(`${answers[matchingQ.id]}.`));
                                  return foundHeading ? foundHeading.split(".").slice(1).join(".").trim() : "";
                                })()}
                              </span>
                            </>
                          ) : (
                            <span className="text-[11px] font-sans font-medium text-stone-400 dark:text-stone-500 flex items-center space-x-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#C5A059] animate-pulse shrink-0" />
                              <span>Select / Drop heading here...</span>
                            </span>
                          )}
                        </div>
                        {answers[matchingQ.id] && !isSubmitted && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setAnswers((prev: any) => ({
                                ...prev,
                                [matchingQ.id]: "",
                              }));
                            }}
                            className="text-[10px] font-mono font-bold uppercase text-red-500 hover:text-red-700 shrink-0 cursor-pointer ml-1.5 px-1 py-0.5 hover:bg-red-50 dark:hover:bg-red-955/15 rounded"
                          >
                            Clear
                          </button>
                        )}
                      </div>

                      {/* Dropdown Selector Menu */}
                      {activeHeadingDropdown === p.id && !isSubmitted && (
                        <div 
                          className="absolute left-0 mt-1 w-80 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950 shadow-xl z-50 p-2.5 max-h-64 overflow-y-auto animate-fade-in text-left"
                          onMouseLeave={() => setActiveHeadingDropdown(null)}
                        >
                          <div className="text-[10px] uppercase tracking-wider text-stone-400 font-extrabold mb-2 px-1 pb-1.5 border-b border-stone-100 dark:border-stone-900 flex justify-between items-center">
                            <span>Select Heading for Paragraph {p.id}</span>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveHeadingDropdown(null);
                              }}
                              className="text-stone-400 hover:text-stone-600 text-xs"
                            >
                              ✕
                            </button>
                          </div>
                          <div className="space-y-1">
                            {listOfHeadings.map((h) => {
                              const roman = h.split(".")[0].trim();
                              const isThisAssigned = Object.entries(answers).some(
                                ([qId, ans]) => headingQuestions.some(hq => hq.id === Number(qId)) && ans === roman && Number(qId) !== matchingQ.id
                              );
                              return (
                                <button
                                  key={h}
                                  disabled={isThisAssigned}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setAnswers((prev: any) => ({
                                      ...prev,
                                      [matchingQ.id]: roman,
                                    }));
                                    setActiveHeadingDropdown(null);
                                  }}
                                  className={`w-full text-left p-2 rounded-lg flex items-center space-x-2 text-xs transition ${
                                    isThisAssigned
                                      ? "opacity-30 cursor-not-allowed line-through text-stone-450 dark:text-stone-605"
                                      : "hover:bg-stone-100 dark:hover:bg-stone-900 text-stone-800 dark:text-stone-200 cursor-pointer"
                                  }`}
                                >
                                  <span className="font-mono text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 shrink-0">
                                    {roman}
                                  </span>
                                  <span className="truncate flex-1">{h.split(".").slice(1).join(".").trim()}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Text Body */}
                <p 
                  data-paragraph-id={p.id}
                  className="text-stone-800 dark:text-stone-200 leading-relaxed font-sans text-justify"
                >
                  {renderTextWithHighlights(p.text, p.id)}
                </p>

                {/* Evidence clues markers in Review mode */}
                {isSubmitted && evidence.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2 animate-fade-in">
                    {evidence.map((q) => (
                      <button
                        key={q.id}
                        onClick={() => onSelectEvidence(q.id)}
                        className="inline-flex items-center space-x-1 border border-[#C5A059] bg-[#C5A059]/10 rounded px-2 py-1 text-xs font-bold text-[#002147] hover:bg-[#C5A059]/25 transition cursor-pointer dark:bg-yellow-950/20 dark:text-[#E8CD96]"
                        id={`evidence-marker-q-${q.id}`}
                      >
                        <HelpCircle className="h-3 w-3" />
                        <span>Evidence for Q.{q.id}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </section>
      </article>

      {/* Floating Note Annotation Popover (Sleek Inline Post-It tooltip) */}
      {activeNotePopover && (() => {
        const activeHighlight = highlights.find(h => h.id === activeNotePopover.highlightId);
        if (!activeHighlight) return null;
        
        return (
          <div
            className="absolute z-50 w-72 rounded-xl bg-[#FFFDEE] text-stone-900 p-4 shadow-xl border border-amber-200/90 animate-fade-in text-left flex flex-col space-y-3 note-popover"
            style={{
              left: `${Math.max(10, Math.min((panelRef.current?.clientWidth || 800) - 300, activeNotePopover.x - 144))}px`,
              top: `${activeNotePopover.y}px`,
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
                onClick={() => setActiveNotePopover(null)}
                className="text-stone-450 hover:text-stone-600 transition p-0.5 rounded cursor-pointer"
              >
                <Minimize2 className="h-3.5 w-3.5" />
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
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Type your translation, hint, or study note..."
                className="w-full rounded-lg border border-amber-200 p-2 text-xs font-serif leading-relaxed focus:outline-hidden focus:ring-1 focus:ring-amber-500 bg-white"
                rows={3}
                maxLength={250}
                autoFocus
              />
            </div>

            <div className="flex justify-between items-center pt-1 border-t border-amber-100">
              <button
                onClick={() => deleteHighlight(activeHighlight.id)}
                className="flex items-center space-x-1 text-red-600 hover:text-red-700 hover:bg-red-50 px-2 py-1 rounded text-[10px] font-bold transition cursor-pointer"
              >
                <Trash2 className="h-3 w-3" />
                <span>Delete</span>
              </button>
              
              <div className="flex space-x-1.5">
                <button
                  onClick={() => setActiveNotePopover(null)}
                  className="px-2.5 py-1 rounded border border-stone-200 hover:bg-stone-50 text-[10px] font-bold text-stone-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={() => saveAnnotationNote(activeHighlight.id, noteText)}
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


