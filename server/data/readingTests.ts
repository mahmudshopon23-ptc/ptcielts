import { questions as questions1, passages as passages1 } from "./mockTestData";
import { questions2, passages2 } from "./mockTestData2";
import { questions3, passages3 } from "./mockTestData3";
import { questions4, passages4 } from "./mockTestData4";
import { questions5, passages5 } from "./mockTestData5";
import { questions6, passages6 } from "./mockTestData6";
import { questions7, passages7 } from "./mockTestData7";
import { questions8, passages8 } from "./mockTestData8";
import { questions9, passages9 } from "./mockTestData9";
import { questions10, passages10 } from "./mockTestData10";

export interface ReadingTestDataset {
  testId: number;
  passages: any[];
  questions: any[];
}

const readingDatasets: Record<number, ReadingTestDataset> = {
  1: { testId: 1, passages: passages1, questions: questions1 },
  2: { testId: 2, passages: passages2, questions: questions2 },
  3: { testId: 3, passages: passages3, questions: questions3 },
  4: { testId: 4, passages: passages4, questions: questions4 },
  5: { testId: 5, passages: passages5, questions: questions5 },
  6: { testId: 6, passages: passages6, questions: questions6 },
  7: { testId: 7, passages: passages7, questions: questions7 },
  8: { testId: 8, passages: passages8, questions: questions8 },
  9: { testId: 9, passages: passages9, questions: questions9 },
  10: { testId: 10, passages: passages10, questions: questions10 },
};

export function getFullReadingTest(testId: number): ReadingTestDataset | null {
  const cleanId = Number(testId);
  return readingDatasets[cleanId] || null;
}

/**
 * Returns reading test questions with all answers, evidence, and explanations stripped.
 * Prevents cheating by eliminating correct answers from the public payload.
 */
export function getSanitizedReadingTest(testId: number): {
  testId: number;
  passages: any[];
  questions: any[];
} | null {
  const full = getFullReadingTest(testId);
  if (!full) return null;

  const sanitizedQuestions = full.questions.map((q: any) => {
    // Clone and strip sensitive answer properties
    const { correctAnswer, explanation, evidence, ...safeQuestion } = q;
    
    // Also strip from sub-questions if present
    if (Array.isArray(safeQuestion.groupQuestions)) {
      safeQuestion.groupQuestions = safeQuestion.groupQuestions.map((gq: any) => {
        const { correctAnswer: gCa, explanation: gEx, evidence: gEv, ...safeGq } = gq;
        return safeGq;
      });
    }

    return safeQuestion;
  });

  return {
    testId: full.testId,
    passages: full.passages,
    questions: sanitizedQuestions,
  };
}

export function normalizeAnswer(str: string): string {
  return str
    .toLowerCase()
    .replace(/[\.\,\;\:\!\?]+$/, "")
    .replace(/^[\.\,\;\:\!\?]+/, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function checkAnswerMatch(userAnswer: string | undefined | null, correctAnswer: string | undefined | null): boolean {
  const userTrimmed = (userAnswer || "").trim();
  if (!userTrimmed || userTrimmed.toLowerCase() === "no answer" || userTrimmed.toLowerCase() === "skipped") {
    return false;
  }
  const cleanCorrect = (correctAnswer || "").trim();
  if (!cleanCorrect) return false;

  const uNorm = normalizeAnswer(userTrimmed);
  const rawParts = cleanCorrect.split(/\s*(?:\/|;|\bor\b|\|)\s*/i);
  for (const part of rawParts) {
    const normPart = normalizeAnswer(part);
    if (!normPart) continue;
    if (uNorm === normPart) return true;

    // Optional words in parentheses check
    const withoutParens = normalizeAnswer(part.replace(/\([^)]*\)/g, ""));
    if (withoutParens && uNorm === withoutParens) return true;

    const parensContent = normalizeAnswer(part.replace(/[()]/g, ""));
    if (parensContent && uNorm === parensContent) return true;
  }

  return false;
}

export function calculateBandScore(correct: number): string {
  if (correct >= 39) return "9.0";
  if (correct >= 37) return "8.5";
  if (correct >= 35) return "8.0";
  if (correct >= 32) return "7.5";
  if (correct >= 30) return "7.0";
  if (correct >= 27) return "6.5";
  if (correct >= 23) return "6.0";
  if (correct >= 19) return "5.5";
  if (correct >= 15) return "5.0";
  if (correct >= 13) return "4.5";
  if (correct >= 10) return "4.0";
  if (correct >= 8) return "3.5";
  if (correct >= 6) return "3.0";
  if (correct >= 4) return "2.5";
  if (correct >= 2) return "2.0";
  if (correct >= 1) return "1.0";
  return "0.0";
}

export function scoreReadingTest(testId: number, answers: Record<string | number, string>) {
  const full = getFullReadingTest(testId);
  if (!full) return null;

  let correctCount = 0;
  const isMockTest6 = full.questions.length === 42 && full.questions.some((q: any) => q.id === 37 && q.passage === 3);

  const evaluation: Record<number, {
    isCorrect: boolean;
    userAnswer: string;
    correctAnswer: string;
    explanation?: string;
    evidence?: string;
    paragraph?: string;
  }> = {};

  if (isMockTest6) {
    full.questions.forEach((q: any) => {
      if (q.id === 37 || q.id === 38) return;
      const uAns = (answers[q.id] || "").trim();
      const isCorr = checkAnswerMatch(uAns, q.correctAnswer);
      if (isCorr) correctCount++;
      evaluation[q.id] = {
        isCorrect: isCorr,
        userAnswer: uAns,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        evidence: q.evidence,
        paragraph: q.paragraph,
      };
    });

    const ans37 = (answers[37] || "").trim().toUpperCase();
    const ans38 = (answers[38] || "").trim().toUpperCase();
    const is37Corr = ans37 === "A" || ans37 === "B";
    const is38Corr = ans38 === "A" || ans38 === "B";
    const isBothCorrectCombined = ans37 !== "" && ans38 !== "" && is37Corr && is38Corr && ans37 !== ans38;
    if (isBothCorrectCombined) {
      correctCount++;
    }
    evaluation[37] = {
      isCorrect: is37Corr,
      userAnswer: ans37,
      correctAnswer: "A or B",
      explanation: full.questions.find((q: any) => q.id === 37)?.explanation,
      evidence: full.questions.find((q: any) => q.id === 37)?.evidence,
    };
    evaluation[38] = {
      isCorrect: is38Corr,
      userAnswer: ans38,
      correctAnswer: "A or B",
      explanation: full.questions.find((q: any) => q.id === 38)?.explanation,
      evidence: full.questions.find((q: any) => q.id === 38)?.evidence,
    };
  } else {
    full.questions.forEach((q: any) => {
      const uAns = (answers[q.id] || "").trim();
      const isCorr = checkAnswerMatch(uAns, q.correctAnswer);
      if (isCorr) correctCount++;
      evaluation[q.id] = {
        isCorrect: isCorr,
        userAnswer: uAns,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        evidence: q.evidence,
        paragraph: q.paragraph,
      };
    });
  }

  const totalPossible = isMockTest6 ? 41 : full.questions.length;
  const band = calculateBandScore(correctCount);
  const percentage = Math.round((correctCount / totalPossible) * 100);

  return {
    testId,
    correct: correctCount,
    total: totalPossible,
    band,
    percentage,
    evaluation,
    // Return the full questions with answers & explanations populated now that test is submitted
    scoredQuestions: full.questions,
    passages: full.passages,
    submittedAt: Date.now()
  };
}
