export interface Paragraph {
  id: string; // A, B, C...
  text: string;
}

export interface Passage {
  id: number;
  title: string;
  subtitle: string;
  wordCount: number;
  paragraphs: Paragraph[];
}

export interface Question {
  id: number;
  passage: number;
  type: 
    | 'TFNG' 
    | 'YNNG'
    | 'MATCHING_PEOPLE'
    | 'SENTENCE_COMPLETION' 
    | 'MATCHING_INFO' 
    | 'MATCHING_HEADINGS' 
    | 'MULTIPLE_CHOICE' 
    | 'NOTE_COMPLETION' 
    | 'SUMMARY_COMPLETION'
    | 'FLOW_CHART'
    | 'MATCHING_ENDINGS';
  prompt: string;
  options?: string[]; // for MCQs and Headings
  correctAnswer?: string;
  explanation?: string;
  evidence?: string;
  paragraph?: string; // paragraph letter/ID e.g. "A"
  groupQuestions?: any[];
}

export const READING_TEST_URLS: Record<number, string> = {
  1: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/ADV%20READING/READING%20TEST%201.md",
  2: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/ADV%20READING/READING%20TEST%202.md",
  3: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/ADV%20READING/READING%20TEST%203.md",
  4: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/ADV%20READING/READING%20TEST%204.md",
  5: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/ADV%20READING/READING%20TEST%205.md",
  6: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/ADV%20READING/READING%20TEST%206.md",
  7: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/ADV%20READING/READING%20TEST%207.md",
  8: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/ADV%20READING/TEST%208.md",
  9: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/ADV%20READING/TEST%209.md",
  10: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/ADV%20READING/TEST%2010.md"
};
