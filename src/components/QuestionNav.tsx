import React from "react";
import { Question } from "../data/mockTestData";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface QuestionNavProps {
  questions: Question[];
  activeQuestionIdx: number;
  setActiveQuestionIdx: (idx: number) => void;
  answers: Record<number, string>;
  isSubmitted: boolean;
  activePassageIdx: number;
  onSelectPassage: (idx: number) => void;
}

export default function QuestionNav({
  questions,
  activeQuestionIdx,
  setActiveQuestionIdx,
  answers,
  isSubmitted,
  activePassageIdx,
  onSelectPassage,
}: QuestionNavProps) {
  
  // Calculate answered count for a specific passage
  const countAnsweredForPart = (partNum: number) => {
    let count = 0;
    let rangeStart = 1;
    let rangeEnd = 13;
    if (partNum === 2) {
      rangeStart = 14;
      rangeEnd = 26;
    } else if (partNum === 3) {
      rangeStart = 27;
      rangeEnd = 40;
    }

    questions.forEach((q) => {
      if (q.id >= rangeStart && q.id <= rangeEnd) {
        if ((answers[q.id] || "").trim().length > 0) {
          count++;
        }
      }
    });
    return count;
  };

  // Get question indices for a specific passage
  const getPartQuestionRange = (partNum: number): { startIdx: number; endIdx: number } => {
    if (partNum === 1) return { startIdx: 0, endIdx: 12 };
    if (partNum === 2) return { startIdx: 13, endIdx: 25 };
    return { startIdx: 26, endIdx: 39 }; // Part 3
  };

  // Render question list for the active part
  const renderActivePartQuestions = (partNum: number) => {
    const { startIdx, endIdx } = getPartQuestionRange(partNum);
    const btns: React.ReactNode[] = [];

    for (let i = startIdx; i <= endIdx; i++) {
      const q = questions[i];
      if (!q) continue;

      const isActive = activeQuestionIdx === i;
      const hasAnswer = (answers[q.id] || "").trim().length > 0;

      // Check correctness in review mode
      const isCorrect =
        isSubmitted &&
        hasAnswer &&
        (answers[q.id] || "").trim().toLowerCase() === q.correctAnswer.toLowerCase();

      let btnStyle = "";
      let underlineStyle = "";

      if (isSubmitted) {
        if (isCorrect) {
          btnStyle = isActive
            ? "border-2 border-green-600 bg-green-50 text-green-700 dark:border-green-500 dark:bg-green-950/30 dark:text-green-400 font-extrabold"
            : "text-green-600 dark:text-green-400 font-bold hover:bg-green-50/50";
          underlineStyle = "bg-green-600 dark:bg-green-400";
        } else {
          btnStyle = isActive
            ? "border-2 border-red-600 bg-red-50 text-red-700 dark:border-red-500 dark:bg-red-950/30 dark:text-red-400 font-extrabold"
            : "text-red-500 dark:text-red-400 font-bold hover:bg-red-50/50";
          underlineStyle = "bg-red-600 dark:bg-red-400";
        }
      } else {
        if (isActive) {
          btnStyle = "border-2 border-stone-800 bg-[#e1dfda] text-stone-900 font-black dark:border-amber-400 dark:bg-stone-800 dark:text-amber-400 shadow-3xs";
        } else {
          btnStyle = "text-stone-750 dark:text-stone-300 hover:bg-stone-200/55 dark:hover:bg-stone-800";
        }
        underlineStyle = "bg-stone-800 dark:bg-amber-400";
      }

      btns.push(
        <button
          key={q.id}
          id={`nav-btn-q-${q.id}`}
          onClick={() => setActiveQuestionIdx(i)}
          className={`relative flex flex-col items-center justify-center min-w-[28px] sm:min-w-[32px] h-8 sm:h-9 text-xs sm:text-sm font-mono rounded-md transition cursor-pointer select-none ${btnStyle}`}
        >
          <span className={isActive ? "scale-105" : ""}>{q.id}</span>
          
          {/* Answered underline in IELTS style */}
          {hasAnswer && (
            <span className={`absolute bottom-1 w-3.5 h-[2.5px] rounded-full ${underlineStyle}`}></span>
          )}
        </button>
      );
    }

    return (
      <div key={`part-active-${partNum}`} className="flex items-center space-x-1 sm:space-x-1.5" id={`active-part-${partNum}-group`}>
        <span className="text-xs sm:text-sm font-sans font-extrabold text-stone-900 dark:text-stone-100 pr-1.5 sm:pr-2.5">
          Part {partNum}
        </span>
        <div className="flex items-center space-x-1">
          {btns}
        </div>
      </div>
    );
  };

  // Render clickable inactive tab summary
  const renderInactivePartTab = (partNum: number) => {
    const totalCount = partNum === 3 ? 14 : 13;
    const answeredCount = countAnsweredForPart(partNum);

    return (
      <button
        key={`part-inactive-${partNum}`}
        onClick={() => onSelectPassage(partNum - 1)}
        className="px-3 py-1.5 bg-white border border-stone-250 hover:bg-stone-50 hover:border-stone-350 dark:bg-stone-850 dark:border-stone-750 dark:hover:bg-stone-800 text-stone-600 dark:text-stone-300 text-[11px] sm:text-xs font-semibold rounded-md shadow-3xs transition cursor-pointer shrink-0"
        title={`Open Part ${partNum} Questions`}
        id={`bottom-passage-tab-${partNum}`}
      >
        Part {partNum} <span className="font-mono ml-1 font-bold">{answeredCount} of {totalCount}</span>
      </button>
    );
  };

  return (
    <div className="w-full bg-[#f4f3f0] border-t border-stone-250 dark:bg-stone-900 dark:border-stone-800 px-4 sm:px-6 py-2.5 sm:py-3 shrink-0 flex items-center justify-between select-none" id="ielts-bottom-bar-navigator">
      
      {/* Left side: Sequential Active Part Questions and Inactive Part Buttons */}
      <div className="flex items-center space-x-4 sm:space-x-6 overflow-x-auto scrollbar-none flex-1 pr-4">
        {[1, 2, 3].map((partNum) => {
          const isActive = (activePassageIdx === partNum - 1);
          return isActive ? renderActivePartQuestions(partNum) : renderInactivePartTab(partNum);
        })}
      </div>

      {/* Right side: Prev/Next arrow navigation */}
      <div className="flex items-center space-x-1.5 sm:space-x-2 shrink-0">
        <button
          disabled={activeQuestionIdx === 0}
          onClick={() => setActiveQuestionIdx(Math.max(0, activeQuestionIdx - 1))}
          className="h-8 w-8 sm:h-9 sm:w-9 flex items-center justify-center bg-stone-800 hover:bg-stone-900 text-white rounded-md transition cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-stone-800 shadow-3xs"
          title="Previous Question"
          id="prev-question-bottom-btn"
        >
          <ChevronLeft className="h-4.5 w-4.5" />
        </button>

        <button
          disabled={activeQuestionIdx === questions.length - 1}
          onClick={() => setActiveQuestionIdx(Math.min(questions.length - 1, activeQuestionIdx + 1))}
          className="h-8 w-8 sm:h-9 sm:w-9 flex items-center justify-center bg-stone-800 hover:bg-stone-900 text-white rounded-md transition cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-stone-800 shadow-3xs"
          title="Next Question"
          id="next-question-bottom-btn"
        >
          <ChevronRight className="h-4.5 w-4.5" />
        </button>
      </div>

    </div>
  );
}
