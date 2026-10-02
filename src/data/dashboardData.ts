// Static content arrays for PTC IELTS Dashboard Views

export interface PracticeItem {
  id: string;
  title: string;
  desc: string;
  difficulty: "Easy" | "Medium" | "Hard";
  questions: number;
  timeLimit: string;
  type: string;
}

export const practiceDrills: Record<string, PracticeItem[]> = {
  listening: [
    { id: "l-drill-1", title: "Form & Note Completion", desc: "Practice capturing exact spellings, numbers, and dates for Section 1 queries.", difficulty: "Easy", questions: 10, timeLimit: "10 Mins", type: "Section 1" },
    { id: "l-drill-2", title: "Academic Lecture Gap-fill", desc: "Solve Section 4 note-taking exercises detailing scientific and history lectures.", difficulty: "Hard", questions: 10, timeLimit: "15 Mins", type: "Section 4" },
    { id: "l-drill-3", title: "Map & Diagram Labelling", desc: "Sharpen spatial prepositions and directional listening skills on interactive map charts.", difficulty: "Medium", questions: 5, timeLimit: "8 Mins", type: "Section 2" },
    { id: "l-drill-4", title: "Multiple Choice Eliminator", desc: "Identify synonyms and reject distractor keys in complex academic discussions.", difficulty: "Hard", questions: 6, timeLimit: "10 Mins", type: "Section 3" }
  ],
  reading: [
    { id: "r-drill-1", title: "Headings Matching", desc: "Master paragraph skimming to accurately pair central themes with paragraphs.", difficulty: "Medium", questions: 7, timeLimit: "12 Mins", type: "Skimming" },
    { id: "r-drill-2", title: "True / False / Not Given", desc: "Analyze text facts to distinguish absolute contradictions from unstated details.", difficulty: "Hard", questions: 6, timeLimit: "10 Mins", type: "Fact Analysis" },
    { id: "r-drill-3", title: "Sentence Completion", desc: "Locate precise nouns/adjectives from the reading text to fill incomplete statements.", difficulty: "Easy", questions: 5, timeLimit: "8 Mins", type: "Scanning" },
    { id: "r-drill-4", title: "Writer's Opinion (Yes/No/NG)", desc: "Differentiate between direct factual evidence and authorial attitudes/claims.", difficulty: "Hard", questions: 6, timeLimit: "12 Mins", type: "Analysis" }
  ],
  writing: [
    { id: "w-drill-1", title: "Line Chart Description", desc: "Practice trend connectors, comparing indices, and reporting maximum curves.", difficulty: "Easy", questions: 1, timeLimit: "20 Mins", type: "Task 1" },
    { id: "w-drill-2", title: "Map Comparison Layout", desc: "Compare site plans, highlighting structural changes, expansions, and removals.", difficulty: "Medium", questions: 1, timeLimit: "20 Mins", type: "Task 1" },
    { id: "w-drill-3", title: "Opinion Essay Scaffold", desc: "Structure high-scoring response body paragraphs stating agreement or disagreement.", difficulty: "Hard", questions: 1, timeLimit: "40 Mins", type: "Task 2" },
    { id: "w-drill-4", title: "Double-Question Analysis", desc: "Address both sides of a complex policy issue with structured cohesion and linkers.", difficulty: "Medium", questions: 1, timeLimit: "40 Mins", type: "Task 2" }
  ],
  speaking: [
    { id: "s-drill-1", title: "Part 1 Warm-up Prompts", desc: "Deliver natural, fluent 3-sentence answers about hometown, study, and daily habits.", difficulty: "Easy", questions: 5, timeLimit: "5 Mins", type: "Part 1" },
    { id: "s-drill-2", title: "Part 2 Cue Card Builder", desc: "Practice structuring a 2-minute spoken essay using the 1-minute planning block.", difficulty: "Medium", questions: 1, timeLimit: "3 Mins", type: "Part 2" },
    { id: "s-drill-3", title: "Part 3 Extended Argumentation", desc: "Articulate general social arguments, hypotheses, and evaluations using academic linkers.", difficulty: "Hard", questions: 4, timeLimit: "8 Mins", type: "Part 3" }
  ],
  vocab: [
    { id: "v-drill-1", title: "High-Frequency Academic Wordlist", desc: "Master the essential Sublist nouns and verbs that elevate your lexical resource score.", difficulty: "Medium", questions: 20, timeLimit: "10 Mins", type: "Lexical" },
    { id: "v-drill-2", title: "Collocations & Idioms Desk", desc: "Learn to pair words naturally (e.g., 'mitigate risk', 'highly controversial') like native speakers.", difficulty: "Hard", questions: 15, timeLimit: "8 Mins", type: "Lexical" },
    { id: "v-drill-3", title: "Topic: Science & Technological Advancements", desc: "Acquire specialized synonyms for innovation, synthetic intelligence, and paradigm shifts.", difficulty: "Hard", questions: 12, timeLimit: "8 Mins", type: "Thematic" },
    { id: "v-drill-4", title: "Topic: Global Environment & Green Policy", desc: "Build powerful lexical structures for sustainability, renewable transitions, and carbon pricing.", difficulty: "Medium", questions: 12, timeLimit: "8 Mins", type: "Thematic" }
  ],
  grammar: [
    { id: "g-drill-1", title: "Complex & Compound Scaffolding", desc: "Connect clauses using subordinating conjunctions (although, whereas, in order to) for band 8.0+ syntax.", difficulty: "Hard", questions: 10, timeLimit: "12 Mins", type: "Grammar" },
    { id: "g-drill-2", title: "Passive Voice in Process Charts", desc: "Master objective scientific writing by converting active actions into passive verb structures.", difficulty: "Medium", questions: 8, timeLimit: "10 Mins", type: "Grammar" },
    { id: "g-drill-3", title: "Conditional Hypotheses", desc: "Construct third and mixed conditionals to describe hypothetical historical scenarios or futures.", difficulty: "Hard", questions: 8, timeLimit: "10 Mins", type: "Grammar" }
  ]
};

export interface CambridgeBook {
  id: string;
  title: string;
  status: "Unlocked" | "Downloadable" | "Premium Option";
  lessons: number;
  year: string;
  downloads: string;
  downloadUrl?: string;
  previewUrl?: string;
}

export const cambridgeBooks: CambridgeBook[] = [
  { 
    id: "cam-19", 
    title: "Cambridge IELTS 19 Academic", 
    status: "Unlocked", 
    lessons: 4, 
    year: "2024", 
    downloads: "12,450",
    downloadUrl: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/sign/Practice%20Asset/WRITING%20PRACTICE%20ASSET/1OO%20WRITING%20TEST.pdf?token=eyJraWQiOiIwNjViOGFlOC01OTU3LTQ0MTUtYWQ0Zi03MjdkMjUwOWUxMDIiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJQcmFjdGljZSBBc3NldC9XUklUSU5HIFBSQUNUSUNFIEFTU0VULzFPTyBXUklUSU5HIFRFU1QucGRmIiwic2NvcGUiOiJkb3dubG9hZCIsImlhdCI6MTc4ODI2MTU4NywiZXhwIjoyMTAzNjIxNTg3fQ.cLf84YEEFQohqSX6h5uR5h4CT5pSbQjzJDRrff7YbHA",
    previewUrl: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/sign/Practice%20Asset/WRITING%20PRACTICE%20ASSET/1OO%20WRITING%20TEST.pdf?token=eyJraWQiOiIwNjViOGFlOC01OTU3LTQ0MTUtYWQ0Zi03MjdkMjUwOWUxMDIiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJQcmFjdGljZSBBc3NldC9XUklUSU5HIFBSQUNUSUNFIEFTU0VULzFPTyBXUklUSU5HIFRFU1QucGRmIiwic2NvcGUiOiJkb3dubG9hZCIsImlhdCI6MTc4ODI2MTU4NywiZXhwIjoyMTAzNjIxNTg3fQ.cLf84YEEFQohqSX6h5uR5h4CT5pSbQjzJDRrff7YbHA"
  },
  { 
    id: "cam-18", 
    title: "Cambridge IELTS 18 Academic", 
    status: "Unlocked", 
    lessons: 4, 
    year: "2023", 
    downloads: "18,920",
    downloadUrl: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/sign/Practice%20Asset/SPEAKING%20PRACTICE%20ASSET/100%20SPEAKING%20TEST.pdf?token=eyJraWQiOiIwNjViOGFlOC01OTU3LTQ0MTUtYWQ0Zi03MjdkMjUwOWUxMDIiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJQcmFjdGljZSBBc3NldC9TUEVBS0lORyBQUkFDVElDRSBBU1NFVC8xMDAgU1BFQUtJTkcgVEVTVC5wZGYiLCJzY29wZSI6ImRvd25sb2FkIiwiaWF0IjoxNzg4MjY2NDk1LCJleHAiOjIxMDM2MjY0OTV9.q-QU2nGsVB87tHBd9sDe51EcQ7C3qCadMg9pz-NMXDA",
    previewUrl: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/sign/Practice%20Asset/SPEAKING%20PRACTICE%20ASSET/100%20SPEAKING%20TEST.pdf?token=eyJraWQiOiIwNjViOGFlOC01OTU3LTQ0MTUtYWQ0Zi03MjdkMjUwOWUxMDIiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJQcmFjdGljZSBBc3NldC9TUEVBS0lORyBQUkFDVElDRSBBU1NFVC8xMDAgU1BFQUtJTkcgVEVTVC5wZGYiLCJzY29wZSI6ImRvd25sb2FkIiwiaWF0IjoxNzg4MjY2NDk1LCJleHAiOjIxMDM2MjY0OTV9.q-QU2nGsVB87tHBd9sDe51EcQ7C3qCadMg9pz-NMXDA"
  },
  { 
    id: "cam-17", 
    title: "Cambridge IELTS 17 Academic", 
    status: "Downloadable", 
    lessons: 4, 
    year: "2022", 
    downloads: "24,110",
    downloadUrl: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/sign/Practice%20Asset/ADVANCE%20VOCAB/IELTS_Vocab_2500.pdf?token=eyJraWQiOiIwNjViOGFlOC01OTU3LTQ0MTUtYWQ0Zi03MjdkMjUwOWUxMDIiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJQcmFjdGljZSBBc3NldC9BRFZBTkNFIFZPQ0FCL0lFTFRTX1ZvY2FiXzI1MDAucGRmIiwic2NvcGUiOiJkb3dubG9hZCIsImlhdCI6MTc4OTc5ODQ2MSwiZXhwIjoyMTA1MTU4NDYxfQ.eNVTdI9VosibwOekQNpwRkv7EFaYF74hBjoJNYtyd6c",
    previewUrl: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/sign/Practice%20Asset/ADVANCE%20VOCAB/IELTS_Vocab_2500.pdf?token=eyJraWQiOiIwNjViOGFlOC01OTU3LTQ0MTUtYWQ0Zi03MjdkMjUwOWUxMDIiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJQcmFjdGljZSBBc3NldC9BRFZBTkNFIFZPQ0FCL0lFTFRTX1ZvY2FiXzI1MDAucGRmIiwic2NvcGUiOiJkb3dubG9hZCIsImlhdCI6MTc4OTc5ODQ2MSwiZXhwIjoyMTA1MTU4NDYxfQ.eNVTdI9VosibwOekQNpwRkv7EFaYF74hBjoJNYtyd6c"
  },
  { 
    id: "cam-16", 
    title: "Cambridge IELTS 16 Academic", 
    status: "Downloadable", 
    lessons: 4, 
    year: "2021", 
    downloads: "29,540",
    downloadUrl: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/sign/Practice%20Asset/WRITING%20PRACTICE%20ASSET/1OO%20WRITING%20TEST.pdf?token=eyJraWQiOiIwNjViOGFlOC01OTU3LTQ0MTUtYWQ0Zi03MjdkMjUwOWUxMDIiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJQcmFjdGljZSBBc3NldC9XUklUSU5HIFBSQUNUSUNFIEFTU0VULzFPTyBXUklUSU5HIFRFU1QucGRmIiwic2NvcGUiOiJkb3dubG9hZCIsImlhdCI6MTc4ODI2MTU4NywiZXhwIjoyMTAzNjIxNTg3fQ.cLf84YEEFQohqSX6h5uR5h4CT5pSbQjzJDRrff7YbHA",
    previewUrl: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/sign/Practice%20Asset/WRITING%20PRACTICE%20ASSET/1OO%20WRITING%20TEST.pdf?token=eyJraWQiOiIwNjViOGFlOC01OTU3LTQ0MTUtYWQ0Zi03MjdkMjUwOWUxMDIiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJQcmFjdGljZSBBc3NldC9XUklUSU5HIFBSQUNUSUNFIEFTU0VULzFPTyBXUklUSU5HIFRFU1QucGRmIiwic2NvcGUiOiJkb3dubG9hZCIsImlhdCI6MTc4ODI2MTU4NywiZXhwIjoyMTAzNjIxNTg3fQ.cLf84YEEFQohqSX6h5uR5h4CT5pSbQjzJDRrff7YbHA"
  },
  { 
    id: "cam-15", 
    title: "Cambridge IELTS 15 Academic", 
    status: "Premium Option", 
    lessons: 4, 
    year: "2020", 
    downloads: "35,100",
    downloadUrl: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/sign/Practice%20Asset/SPEAKING%20PRACTICE%20ASSET/100%20SPEAKING%20TEST.pdf?token=eyJraWQiOiIwNjViOGFlOC01OTU3LTQ0MTUtYWQ0Zi03MjdkMjUwOWUxMDIiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJQcmFjdGljZSBBc3NldC9TUEVBS0lORyBQUkFDVElDRSBBU1NFVC8xMDAgU1BFQUtJTkcgVEVTVC5wZGYiLCJzY29wZSI6ImRvd25sb2FkIiwiaWF0IjoxNzg4MjY2NDk1LCJleHAiOjIxMDM2MjY0OTV9.q-QU2nGsVB87tHBd9sDe51EcQ7C3qCadMg9pz-NMXDA",
    previewUrl: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/sign/Practice%20Asset/SPEAKING%20PRACTICE%20ASSET/100%20SPEAKING%20TEST.pdf?token=eyJraWQiOiIwNjViOGFlOC01OTU3LTQ0MTUtYWQ0Zi03MjdkMjUwOWUxMDIiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJQcmFjdGljZSBBc3NldC9TUEVBS0lORyBQUkFDVElDRSBBU1NFVC8xMDAgU1BFQUtJTkcgVEVTVC5wZGYiLCJzY29wZSI6ImRvd25sb2FkIiwiaWF0IjoxNzg4MjY2NDk1LCJleHAiOjIxMDM2MjY0OTV9.q-QU2nGsVB87tHBd9sDe51EcQ7C3qCadMg9pz-NMXDA"
  }
];

export interface StudyMaterial {
  id: string;
  category: "Writing Templates" | "Speaking Sheets" | "Vocabulary Logs" | "Listening Prep";
  title: string;
  size: string;
  downloads: string;
  downloadUrl?: string;
  previewUrl?: string;
}

export const studyMaterials: StudyMaterial[] = [
  { 
    id: "mat-50-writing", 
    category: "Writing Templates", 
    title: "50 Official Sample Answers (Band 6.0 - Band 8.5 Master Collection for Task 1 & Task 2)", 
    size: "4.8 MB", 
    downloads: "24,800",
    downloadUrl: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/sign/Practice%20Asset/WRITING%20PRACTICE%20ASSET/1OO%20WRITING%20TEST.pdf?token=eyJraWQiOiIwNjViOGFlOC01OTU3LTQ0MTUtYWQ0Zi03MjdkMjUwOWUxMDIiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJQcmFjdGljZSBBc3NldC9XUklUSU5HIFBSQUNUSUNFIEFTU0VULzFPTyBXUklUSU5HIFRFU1QucGRmIiwic2NvcGUiOiJkb3dubG9hZCIsImlhdCI6MTc4ODI2MTU4NywiZXhwIjoyMTAzNjIxNTg3fQ.cLf84YEEFQohqSX6h5uR5h4CT5pSbQjzJDRrff7YbHA",
    previewUrl: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/sign/Practice%20Asset/WRITING%20PRACTICE%20ASSET/1OO%20WRITING%20TEST.pdf?token=eyJraWQiOiIwNjViOGFlOC01OTU3LTQ0MTUtYWQ0Zi03MjdkMjUwOWUxMDIiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJQcmFjdGljZSBBc3NldC9XUklUSU5HIFBSQUNUSUNFIEFTU0VULzFPTyBXUklUSU5HIFRFU1QucGRmIiwic2NvcGUiOiJkb3dubG9hZCIsImlhdCI6MTc4ODI2MTU4NywiZXhwIjoyMTAzNjIxNTg3fQ.cLf84YEEFQohqSX6h5uR5h4CT5pSbQjzJDRrff7YbHA"
  },
  { 
    id: "mat-1", 
    category: "Writing Templates", 
    title: "IELTS Writing Task 2 - Band 9.0 Complete Essay Structures", 
    size: "1.4 MB", 
    downloads: "8,920",
    downloadUrl: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/sign/Practice%20Asset/WRITING%20PRACTICE%20ASSET/1OO%20WRITING%20TEST.pdf?token=eyJraWQiOiIwNjViOGFlOC01OTU3LTQ0MTUtYWQ0Zi03MjdkMjUwOWUxMDIiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJQcmFjdGljZSBBc3NldC9XUklUSU5HIFBSQUNUSUNFIEFTU0VULzFPTyBXUklUSU5HIFRFU1QucGRmIiwic2NvcGUiOiJkb3dubG9hZCIsImlhdCI6MTc4ODI2MTU4NywiZXhwIjoyMTAzNjIxNTg3fQ.cLf84YEEFQohqSX6h5uR5h4CT5pSbQjzJDRrff7YbHA",
    previewUrl: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/sign/Practice%20Asset/WRITING%20PRACTICE%20ASSET/1OO%20WRITING%20TEST.pdf?token=eyJraWQiOiIwNjViOGFlOC01OTU3LTQ0MTUtYWQ0Zi03MjdkMjUwOWUxMDIiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJQcmFjdGljZSBBc3NldC9XUklUSU5HIFBSQUNUSUNFIEFTU0VULzFPTyBXUklUSU5HIFRFU1QucGRmIiwic2NvcGUiOiJkb3dubG9hZCIsImlhdCI6MTc4ODI2MTU4NywiZXhwIjoyMTAzNjIxNTg3fQ.cLf84YEEFQohqSX6h5uR5h4CT5pSbQjzJDRrff7YbHA"
  },
  { 
    id: "mat-2", 
    category: "Writing Templates", 
    title: "Task 1 Chart Descriptions - Key Connectors & Vocab Ledger", 
    size: "850 KB", 
    downloads: "6,510",
    downloadUrl: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/sign/Practice%20Asset/WRITING%20PRACTICE%20ASSET/1OO%20WRITING%20TEST.pdf?token=eyJraWQiOiIwNjViOGFlOC01OTU3LTQ0MTUtYWQ0Zi03MjdkMjUwOWUxMDIiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJQcmFjdGljZSBBc3NldC9XUklUSU5HIFBSQUNUSUNFIEFTU0VULzFPTyBXUklUSU5HIFRFU1QucGRmIiwic2NvcGUiOiJkb3dubG9hZCIsImlhdCI6MTc4ODI2MTU4NywiZXhwIjoyMTAzNjIxNTg3fQ.cLf84YEEFQohqSX6h5uR5h4CT5pSbQjzJDRrff7YbHA",
    previewUrl: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/sign/Practice%20Asset/WRITING%20PRACTICE%20ASSET/1OO%20WRITING%20TEST.pdf?token=eyJraWQiOiIwNjViOGFlOC01OTU3LTQ0MTUtYWQ0Zi03MjdkMjUwOWUxMDIiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJQcmFjdGljZSBBc3NldC9XUklUSU5HIFBSQUNUSUNFIEFTU0VULzFPTyBXUklUSU5HIFRFU1QucGRmIiwic2NvcGUiOiJkb3dubG9hZCIsImlhdCI6MTc4ODI2MTU4NywiZXhwIjoyMTAzNjIxNTg3fQ.cLf84YEEFQohqSX6h5uR5h4CT5pSbQjzJDRrff7YbHA"
  },
  { 
    id: "mat-3", 
    category: "Speaking Sheets", 
    title: "Part 2 Cue Card Scaffolding - The 1-Minute Brainstorm Guide", 
    size: "1.1 MB", 
    downloads: "9,340",
    downloadUrl: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/sign/Practice%20Asset/SPEAKING%20PRACTICE%20ASSET/100%20SPEAKING%20TEST.pdf?token=eyJraWQiOiIwNjViOGFlOC01OTU3LTQ0MTUtYWQ0Zi03MjdkMjUwOWUxMDIiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJQcmFjdGljZSBBc3NldC9TUEVBS0lORyBQUkFDVElDRSBBU1NFVC8xMDAgU1BFQUtJTkcgVEVTVC5wZGYiLCJzY29wZSI6ImRvd25sb2FkIiwiaWF0IjoxNzg4MjY2NDk1LCJleHAiOjIxMDM2MjY0OTV9.q-QU2nGsVB87tHBd9sDe51EcQ7C3qCadMg9pz-NMXDA",
    previewUrl: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/sign/Practice%20Asset/SPEAKING%20PRACTICE%20ASSET/100%20SPEAKING%20TEST.pdf?token=eyJraWQiOiIwNjViOGFlOC01OTU3LTQ0MTUtYWQ0Zi03MjdkMjUwOWUxMDIiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJQcmFjdGljZSBBc3NldC9TUEVBS0lORyBQUkFDVElDRSBBU1NFVC8xMDAgU1BFQUtJTkcgVEVTVC5wZGYiLCJzY29wZSI6ImRvd25sb2FkIiwiaWF0IjoxNzg4MjY2NDk1LCJleHAiOjIxMDM2MjY0OTV9.q-QU2nGsVB87tHBd9sDe51EcQ7C3qCadMg9pz-NMXDA"
  },
  { 
    id: "mat-4", 
    category: "Speaking Sheets", 
    title: "Idiomatic Expressions & Speech Markers for Band 8.5 Fluency", 
    size: "640 KB", 
    downloads: "5,110",
    downloadUrl: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/sign/Practice%20Asset/SPEAKING%20PRACTICE%20ASSET/100%20SPEAKING%20TEST.pdf?token=eyJraWQiOiIwNjViOGFlOC01OTU3LTQ0MTUtYWQ0Zi03MjdkMjUwOWUxMDIiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJQcmFjdGljZSBBc3NldC9TUEVBS0lORyBQUkFDVElDRSBBU1NFVC8xMDAgU1BFQUtJTkcgVEVTVC5wZGYiLCJzY29wZSI6ImRvd25sb2FkIiwiaWF0IjoxNzg4MjY2NDk1LCJleHAiOjIxMDM2MjY0OTV9.q-QU2nGsVB87tHBd9sDe51EcQ7C3qCadMg9pz-NMXDA",
    previewUrl: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/sign/Practice%20Asset/SPEAKING%20PRACTICE%20ASSET/100%20SPEAKING%20TEST.pdf?token=eyJraWQiOiIwNjViOGFlOC01OTU3LTQ0MTUtYWQ0Zi03MjdkMjUwOWUxMDIiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJQcmFjdGljZSBBc3NldC9TUEVBS0lORyBQUkFDVElDRSBBU1NFVC8xMDAgU1BFQUtJTkcgVEVTVC5wZGYiLCJzY29wZSI6ImRvd25sb2FkIiwiaWF0IjoxNzg4MjY2NDk1LCJleHAiOjIxMDM2MjY0OTV9.q-QU2nGsVB87tHBd9sDe51EcQ7C3qCadMg9pz-NMXDA"
  },
  { 
    id: "mat-5", 
    category: "Vocabulary Logs", 
    title: "500 Essential Academic Words with Contextual Collocations", 
    size: "2.2 MB", 
    downloads: "14,500",
    downloadUrl: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/sign/Practice%20Asset/ADVANCE%20VOCAB/IELTS_Vocab_2500.pdf?token=eyJraWQiOiIwNjViOGFlOC01OTU3LTQ0MTUtYWQ0Zi03MjdkMjUwOWUxMDIiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJQcmFjdGljZSBBc3NldC9BRFZBTkNFIFZPQ0FCL0lFTFRTX1ZvY2FiXzI1MDAucGRmIiwic2NvcGUiOiJkb3dubG9hZCIsImlhdCI6MTc4OTc5ODQ2MSwiZXhwIjoyMTA1MTU4NDYxfQ.eNVTdI9VosibwOekQNpwRkv7EFaYF74hBjoJNYtyd6c",
    previewUrl: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/sign/Practice%20Asset/ADVANCE%20VOCAB/IELTS_Vocab_2500.pdf?token=eyJraWQiOiIwNjViOGFlOC01OTU3LTQ0MTUtYWQ0Zi03MjdkMjUwOWUxMDIiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJQcmFjdGljZSBBc3NldC9BRFZBTkNFIFZPQ0FCL0lFTFRTX1ZvY2FiXzI1MDAucGRmIiwic2NvcGUiOiJkb3dubG9hZCIsImlhdCI6MTc4OTc5ODQ2MSwiZXhwIjoyMTA1MTU4NDYxfQ.eNVTdI9VosibwOekQNpwRkv7EFaYF74hBjoJNYtyd6c"
  },
  { 
    id: "mat-6", 
    category: "Listening Prep", 
    title: "Prepositions, Spelling Rules, and Dictation Traps Workbook", 
    size: "1.8 MB", 
    downloads: "7,430",
    downloadUrl: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/sign/Practice%20Asset/WRITING%20PRACTICE%20ASSET/1OO%20WRITING%20TEST.pdf?token=eyJraWQiOiIwNjViOGFlOC01OTU3LTQ0MTUtYWQ0Zi03MjdkMjUwOWUxMDIiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJQcmFjdGljZSBBc3NldC9XUklUSU5HIFBSQUNUSUNFIEFTU0VULzFPTyBXUklUSU5HIFRFU1QucGRmIiwic2NvcGUiOiJkb3dubG9hZCIsImlhdCI6MTc4ODI2MTU4NywiZXhwIjoyMTAzNjIxNTg3fQ.cLf84YEEFQohqSX6h5uR5h4CT5pSbQjzJDRrff7YbHA",
    previewUrl: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/sign/Practice%20Asset/WRITING%20PRACTICE%20ASSET/1OO%20WRITING%20TEST.pdf?token=eyJraWQiOiIwNjViOGFlOC01OTU3LTQ0MTUtYWQ0Zi03MjdkMjUwOWUxMDIiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJQcmFjdGljZSBBc3NldC9XUklUSU5HIFBSQUNUSUNFIEFTU0VULzFPTyBXUklUSU5HIFRFU1QucGRmIiwic2NvcGUiOiJkb3dubG9hZCIsImlhdCI6MTc4ODI2MTU4NywiZXhwIjoyMTAzNjIxNTg3fQ.cLf84YEEFQohqSX6h5uR5h4CT5pSbQjzJDRrff7YbHA"
  }
];

export interface StudyTip {
  id: string;
  module: "Reading" | "Listening" | "Writing" | "Speaking";
  title: string;
  desc: string;
  actionableStep: string;
}

export const studyTips: StudyTip[] = [
  { id: "tip-1", module: "Reading", title: "Stop reading word-for-word!", desc: "IELTS reading is an information location race, not an entertainment activity. Focus exclusively on scanning for content indicators and keyword families.", actionableStep: "Set a 5-minute timer to scan an essay solely to outline where primary nouns are mentioned, without reading full sentences." },
  { id: "tip-2", module: "Listening", title: "Pre-read the gaps before the audio starts", desc: "The 30-second reading interval is your most valuable asset. Analyze parts of speech (Is the gap a noun, a number, a city, or an adjective?) to anticipate correct spellings.", actionableStep: "Always write '+', 'num', or 'adj' above gaps during the pre-reading window." },
  { id: "tip-3", module: "Writing", title: "Establish an outline in the first 5 minutes", desc: "High cohesion and coherence scores are born of rigorous pre-planning. Never start drafting an essay without mapping your agree/disagree thesis and core supporting claims.", actionableStep: "Spend exactly 5 minutes mapping your introductory thesis, paragraph body points, and conclusions before writing a single sentence." },
  { id: "tip-4", module: "Speaking", title: "The 'PPF' technique for Part 2 Cue Cards", desc: "If you run out of things to say, extend your cue card speech by framing ideas across Past, Present, and Future. E.g., 'In the past I used to... currently I am... and hopefully in the future I will...'.", actionableStep: "Practice recording yourself speaking for 2 minutes using PPF transitions on random cue cards." }
];

export interface Achievement {
  id: string;
  title: string;
  desc: string;
  badge: string;
  color: string;
  status: "Unlocked" | "Locked";
  criteria: string;
}

export const achievementsList: Achievement[] = [
  { id: "ach-admin", title: "Admin Sovereign Architect", desc: "Authenticated System Administrator account with unlimited access across all mock test modules.", badge: "🃏", color: "from-purple-500 via-emerald-500 to-amber-500", status: "Locked", criteria: "Authenticated Admin Account" },
  { id: "ach-1", title: "First Ascent", desc: "Registered and personalized your PTC IELTS Student Workspace.", badge: "🏔️", color: "from-blue-400 to-sky-500", status: "Unlocked", criteria: "Enter your name on the dashboard" },
  { id: "ach-2", title: "Mock Test Scholar", desc: "Claimed your first full IELTS Academic Practice Mock test.", badge: "🎓", color: "from-emerald-400 to-teal-500", status: "Unlocked", criteria: "Log in with email and unlock Test 1" },
  { id: "ach-3", title: "Highlight Champion", desc: "Pinned over 15 key points, active structures, or terms in reading texts.", badge: "⚡", color: "from-amber-400 to-orange-500", status: "Unlocked", criteria: "Make 15+ highlights across tests" },
  { id: "ach-4", title: "Lexical Virtuoso", desc: "Maintained a high accuracy rate on vocabulary and collocations practice.", badge: "🏆", color: "from-indigo-400 to-violet-500", status: "Locked", criteria: "Achieve 90%+ on Vocabulary Practice" },
  { id: "ach-5", title: "Band 9 Pioneer", desc: "Perfect performance on Mock practice listening or reading evaluations.", badge: "⭐", color: "from-purple-500 to-pink-500", status: "Locked", criteria: "Complete an exam with a Band 9.0 output" },
  { id: "ach-6", title: "Consistent Practice", desc: "Accessed and completed preparation exercises on consecutive study days.", badge: "🔥", color: "from-rose-500 to-orange-500", status: "Locked", criteria: "Access the hub 5 days in a row" }
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const faqList: FaqItem[] = [
  { question: "What is the structure of the IELTS Academic test?", answer: "The IELTS Academic test includes four sections: Listening (30 minutes, 40 questions), Reading (60 minutes, 40 questions), Writing (60 minutes, 2 tasks), and Speaking (11-14 minutes, 3 parts). The total test time is 2 hours and 44 minutes." },
  { question: "How are the Listening and Reading scores calculated?", answer: "Listening and Reading scores are graded out of 40. Correct answers are matched with IELTS band boundaries. E.g., 39-40 correct answers correspond to Band 9.0, 37-38 correspond to Band 8.5, and 35-36 correspond to Band 8.0." },
  { question: "How does the writing essay submission desk work?", answer: "The writing submission desk simulates the IDP/British Council exam typing interfaces. You can type Task 1 and Task 2 answers, track word count in real-time, and submit responses which are logged persistently on your profile scoreboard." },
  { question: "Can I practice sections individually rather than full mocks?", answer: "Yes! Use the left sidebar to navigate directly to 'Mock Tests' -> 'Listening' (or other modules). You can access all 10 mock test packages for individual modular practicing with immediate score tracking." },
  { question: "Is there a guest limit on PTC IELTS?", answer: "Guest users have access to interactive features with scores and progress saved safely on this device. Signing in with an account unlocks full test suites and syncs your results directly to the cloud database." }
];
