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

const NUMBER_WORDS_MAP: Record<string, string> = {
  "zero": "0", "one": "1", "two": "2", "three": "3", "four": "4",
  "five": "5", "six": "6", "seven": "7", "eight": "8", "nine": "9",
  "ten": "10", "eleven": "11", "twelve": "12", "thirteen": "13", "fourteen": "14",
  "fifteen": "15", "sixteen": "16", "seventeen": "17", "eighteen": "18", "nineteen": "19",
  "twenty": "20", "thirty": "30", "forty": "40", "fifty": "50",
  "sixty": "60", "seventy": "70", "eighty": "80", "ninety": "90",
  "hundred": "100", "thousand": "1000"
};

const DIGIT_TO_WORDS_MAP: Record<string, string> = Object.entries(NUMBER_WORDS_MAP).reduce((acc, [w, d]) => {
  acc[d] = w;
  return acc;
}, {} as Record<string, string>);

const SPELLING_EQUIVS: Record<string, string> = {
  "colour": "color", "theater": "theatre", "center": "centre",
  "meter": "metre", "kilometer": "kilometre", "program": "programme",
  "organization": "organisation", "realization": "realisation",
  "traveling": "travelling", "canceled": "cancelled", "practice": "practise",
  "license": "licence", "defense": "defence"
};

export function normalizeAnswer(str: string): string {
  let res = str
    .toLowerCase()
    .replace(/[\.\,\;\:\!\?\"\'\`]+$/, "")
    .replace(/^[\.\,\;\:\!\?\"\'\`]+/, "")
    .replace(/\s+/g, " ")
    .trim();

  // Normalize numbers in string: e.g. "two weeks" -> "2 weeks"
  for (const [word, digit] of Object.entries(NUMBER_WORDS_MAP)) {
    const wordRegex = new RegExp(`\\b${word}\\b`, 'gi');
    if (wordRegex.test(res)) {
      res = res.replace(wordRegex, digit);
    }
  }

  // Normalize common UK/US spellings
  for (const [uk, us] of Object.entries(SPELLING_EQUIVS)) {
    const r1 = new RegExp(`\\b${uk}\\b`, 'gi');
    res = res.replace(r1, us);
  }

  return res;
}

export function checkAnswerMatch(userAnswer: string | undefined | null, correctAnswer: string | undefined | null): boolean {
  const userTrimmed = (userAnswer || "").trim();
  if (!userTrimmed || 
      userTrimmed.toLowerCase() === "no answer" || 
      userTrimmed.toLowerCase() === "skipped" || 
      userTrimmed.toLowerCase() === "unanswered" ||
      userTrimmed.toLowerCase() === "unanswered (skipped)") {
    return false;
  }
  const cleanCorrect = (correctAnswer || "").trim();
  if (!cleanCorrect) return false;

  const uNorm = normalizeAnswer(userTrimmed);
  const uWithoutArticle = uNorm.replace(/^(a|an|the)\s+/i, "").trim();
  const uWithoutCurrency = uNorm.replace(/^[£\$\€]/, "").trim();
  const uSingular = uNorm.endsWith("ies") ? uNorm.slice(0, -3) + "y" : uNorm.endsWith("es") ? uNorm.slice(0, -2) : uNorm.endsWith("s") ? uNorm.slice(0, -1) : uNorm;

  const checkTfng = (val: string, key: string) => {
    if (key === "true" && (val === "t" || val === "true" || val === "yes" || val === "y")) return true;
    if (key === "false" && (val === "f" || val === "false" || val === "no" || val === "n")) return true;
    if (key === "not given" && (val === "ng" || val === "not given" || val === "notgiven")) return true;
    if (key === "yes" && (val === "y" || val === "yes" || val === "true" || val === "t")) return true;
    if (key === "no" && (val === "n" || val === "no" || val === "false" || val === "f")) return true;
    return false;
  };

  const rawParts = cleanCorrect.split(/\s*(?:\/|;|\bor\b|\|)\s*/i);
  for (const part of rawParts) {
    const cleanPart = part.replace(/\s*\(other\)/i, "").trim();
    const normPart = normalizeAnswer(cleanPart);
    if (!normPart) continue;

    if (checkTfng(uNorm, normPart)) return true;
    if (uNorm === normPart) return true;

    const partSingular = normPart.endsWith("ies") ? normPart.slice(0, -3) + "y" : normPart.endsWith("es") ? normPart.slice(0, -2) : normPart.endsWith("s") ? normPart.slice(0, -1) : normPart;
    if (uSingular && partSingular && uSingular === partSingular) {
      return true;
    }

    // Optional words in parentheses check
    const withoutParens = normalizeAnswer(cleanPart.replace(/\([^)]*\)/g, ""));
    if (withoutParens && (uNorm === withoutParens || uWithoutArticle === withoutParens || uWithoutCurrency === withoutParens)) return true;

    const parensContent = normalizeAnswer(cleanPart.replace(/[()]/g, ""));
    if (parensContent && (uNorm === parensContent || uWithoutArticle === parensContent || uWithoutCurrency === parensContent)) return true;

    // Article stripped check
    const partWithoutArticle = normPart.replace(/^(a|an|the)\s+/i, "").trim();
    if (partWithoutArticle && (uNorm === partWithoutArticle || uWithoutArticle === partWithoutArticle)) return true;

    // Currency stripped check
    const partWithoutCurrency = normPart.replace(/^[£\$\€]/, "").trim();
    if (partWithoutCurrency && (uNorm === partWithoutCurrency || uWithoutCurrency === partWithoutCurrency)) return true;

    // Digit word fallback
    for (const [digit, word] of Object.entries(DIGIT_TO_WORDS_MAP)) {
      if (normPart.includes(digit) && uNorm.includes(word)) {
        if (normPart.replace(new RegExp(`\\b${digit}\\b`, 'g'), word) === uNorm) {
          return true;
        }
      }
    }
  }

  return false;
}

export function calculateBandScore(correct: number): string {
  if (correct >= 39) return "9.0";
  if (correct >= 37) return "8.5";
  if (correct >= 35) return "8.0";
  if (correct >= 33) return "7.5";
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
