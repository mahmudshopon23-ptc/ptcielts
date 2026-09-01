export interface SpeakingSampleAnswer {
  id: string;
  part: "Part 1" | "Part 2" | "Part 3";
  topic: string;
  questionOrCuePrompt: string;
  cuePoints?: string[];
  bandScore: "Band 6.0" | "Band 6.5" | "Band 7.0" | "Band 7.5" | "Band 8.0" | "Band 8.5" | "Band 9.0";
  keyVocab?: string[];
  idiomsAndCollocations?: string[];
  modelAnswer: string;
  examinerComments?: string;
  audioUrl?: string;
}

// All sample answers cleared as requested. Ready for new user-provided content.
export const speakingSampleAnswersData: SpeakingSampleAnswer[] = [];
