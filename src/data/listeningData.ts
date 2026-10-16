export interface Question {
  id: number;
  part: number;
  prompt: string;
  correctAnswer?: string;
  explanation?: string;
  testId?: number;
}

export interface ScriptLine {
  speaker: string;
  text: string;
}

// Exact listening audio duration + 2 extra minutes for each test (as per IELTS standards)
export const LISTENING_TEST_DURATIONS: Record<number, { 
  audioSeconds: number; 
  extraSeconds: number; 
  totalSeconds: number; 
  formatted: string; 
  formattedFull: string;
}> = {
  1: { audioSeconds: 1690, extraSeconds: 120, totalSeconds: 1810, formatted: "30:10", formattedFull: "30 Mins 10 Secs (Audio + 2m Extra)" },
  2: { audioSeconds: 1747, extraSeconds: 120, totalSeconds: 1867, formatted: "31:07", formattedFull: "31 Mins 07 Secs (Audio + 2m Extra)" },
  3: { audioSeconds: 1616, extraSeconds: 120, totalSeconds: 1736, formatted: "28:56", formattedFull: "28 Mins 56 Secs (Audio + 2m Extra)" },
  4: { audioSeconds: 1543, extraSeconds: 120, totalSeconds: 1663, formatted: "27:43", formattedFull: "27 Mins 43 Secs (Audio + 2m Extra)" },
  5: { audioSeconds: 1914, extraSeconds: 120, totalSeconds: 2034, formatted: "33:54", formattedFull: "33 Mins 54 Secs (Audio + 2m Extra)" },
  6: { audioSeconds: 1707, extraSeconds: 120, totalSeconds: 1827, formatted: "30:27", formattedFull: "30 Mins 27 Secs (Audio + 2m Extra)" },
  7: { audioSeconds: 1736, extraSeconds: 120, totalSeconds: 1856, formatted: "30:56", formattedFull: "30 Mins 56 Secs (Audio + 2m Extra)" },
  8: { audioSeconds: 1789, extraSeconds: 120, totalSeconds: 1909, formatted: "31:49", formattedFull: "31 Mins 49 Secs (Audio + 2m Extra)" },
  9: { audioSeconds: 1809, extraSeconds: 120, totalSeconds: 1929, formatted: "32:09", formattedFull: "32 Mins 09 Secs (Audio + 2m Extra)" },
  10: { audioSeconds: 1602, extraSeconds: 120, totalSeconds: 1722, formatted: "28:42", formattedFull: "28 Mins 42 Secs (Audio + 2m Extra)" }
};

// Reading Test Duration is ALWAYS strictly 60 minutes everywhere
export const READING_TEST_DURATION = 3600;

export function getListeningTestDuration(testId: number | string): number {
  const num = Number(testId);
  const normalized = (num >= 10 && num % 10 === 0 && num <= 100) ? num / 10 : num;
  return LISTENING_TEST_DURATIONS[normalized]?.totalSeconds ?? 1810;
}

export function getListeningFormattedDuration(testId: number | string): string {
  const num = Number(testId);
  const normalized = (num >= 10 && num % 10 === 0 && num <= 100) ? num / 10 : num;
  return LISTENING_TEST_DURATIONS[normalized]?.formattedFull ?? "30 Mins (Audio + 2m Extra)";
}

export function getListeningShortFormatted(testId: number | string): string {
  const num = Number(testId);
  const normalized = (num >= 10 && num % 10 === 0 && num <= 100) ? num / 10 : num;
  return LISTENING_TEST_DURATIONS[normalized]?.formatted ?? "30:10";
}

// Note: Authoritative questions are served dynamically and securely via GET /api/listening-mock-test/:id
// and scored server-side via POST /api/listening-mock-test/:id/submit to prevent answer leakage.
export const listeningQuestions: Question[] = [];

export const getListeningPartInfo = (partNumber: number) => {
  switch (partNumber) {
    case 1:
      return {
        title: "Part 1: Everyday Social Context (Conversation)",
        duration: 300,
        transcript: "In this part, two speakers discuss everyday practical matters such as bookings, travel, or memberships."
      };
    case 2:
      return {
        title: "Part 2: Everyday Social Context (Monologue)",
        duration: 300,
        transcript: "In this part, a single speaker gives an informative talk about local facilities, events, or guided tours."
      };
    case 3:
      return {
        title: "Part 3: Educational or Training Context (Discussion)",
        duration: 300,
        transcript: "In this part, two to four speakers discuss an academic topic, research project, or assignment."
      };
    case 4:
      return {
        title: "Part 4: Academic Subject (University Lecture)",
        duration: 300,
        transcript: "In this part, a university lecturer presents an academic talk on a scientific or cultural subject."
      };
    default:
      return {
        title: "Part " + partNumber,
        duration: 300,
        transcript: "Listening audio track and questions for this section."
      };
  }
};

export const getScriptLines = (testId: number, partNum: number): ScriptLine[] => {
  return [
    { speaker: "Narrator", text: `You will hear a recording for Part ${partNum} of Test ${testId}. Answer the questions as you listen.` }
  ];
};
