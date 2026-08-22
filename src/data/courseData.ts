export interface CourseLesson {
  id: string;
  title: string;
  type: "video" | "pdf";
  duration?: string;
}

export const IELTS_FULL_COURSE_COVER_IMAGE = "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/sign/FULL%20IELTS%20COURSE/IMAGE/photo_2026-08-23_00-24-51.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV8wNjViOGFlOC01OTU3LTQ0MTUtYWQ0Zi03MjdkMjUwOWUxMDIiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJGVUxMIElFTFRTIENPVVJTRS9JTUFHRS9waG90b18yMDI2LTA4LTIzXzAwLTI0LTUxLmpwZyIsInNjb3BlIjoiZG93bmxvYWQiLCJpYXQiOjE3ODc0MjMxMzAsImV4cCI6MjEwMjc4MzEzMH0.Y-DH-5QWTr6Yus069CDMahXVgGfTcU7UI4at0P8BzBI";

export interface CourseModule {
  id: string;
  moduleCode: string;
  folderId: string;
  name: string;
  description: string;
  badge: string;
  accent: "blue" | "emerald" | "indigo" | "purple" | "amber" | "rose";
  lessons: CourseLesson[];
}

export const OFFICIAL_COURSE_MODULES: CourseModule[] = [
  {
    id: "mod-fundamental",
    moduleCode: "Module 01",
    folderId: "17_xwW0rjPaiEUaagvyKKYrkCgMA-rL0S",
    name: "IELTS Fundamentals & Exam Overview",
    badge: "Foundation Strategy",
    accent: "blue",
    description: "Essential foundation, Academic vs General Training comparison, and Computer-based vs Paper-based exam insights.",
    lessons: [
      {
        id: "1xw83xTjNSN5k22RnW_gxxBJ2jThFyIwM",
        title: "লেকচার ১ (IELTS Academic vs IELTS General Training)",
        type: "video",
        duration: "18 mins"
      },
      {
        id: "1pW9EZSEu6dnh0vORbmaM0G17Kw_6fqzW",
        title: "লেকচার ২ (Computer Based IELTS vs Paper Based IELTS)",
        type: "video",
        duration: "22 mins"
      },
      {
        id: "1X3EweAGrWdn9H3-fCUaGpkPlfbvZ7vqA",
        title: "Practice Worksheet 1 (Fundamentals)",
        type: "pdf"
      },
      {
        id: "1BSw27sXtx5-UUsVXQ5GBUZhQvv0PNsjv",
        title: "Practice Worksheet 2 (Fundamentals)",
        type: "pdf"
      }
    ]
  },
  {
    id: "mod-listening",
    moduleCode: "Module 02",
    folderId: "1Bl0GZx02O9UQThJpNgLJIh4VME62kdwU",
    name: "IELTS Listening Masterclass",
    badge: "Audio & Prediction Tactics",
    accent: "emerald",
    description: "Complete coverage of Section 1 to 4 questions, audio mapping, MCQ traps, and gap-filling techniques.",
    lessons: [
      {
        id: "1JJRxX5JuXTPE0rLmmRzhlJn-wpDdKxsT",
        title: "লেকচার ১ (Tricks & Techniques)",
        type: "video",
        duration: "25 mins"
      },
      {
        id: "1lrhhSjVNU6akIsIojFi8h_lKVbuTVpKw",
        title: "লেকচার ২ (Multiple Choice Question)",
        type: "video",
        duration: "28 mins"
      },
      {
        id: "107caL4QELXvEfZk8XC5A0_CbYHzz8dDr",
        title: "লেকচার ৩ (Summary Completion)",
        type: "video",
        duration: "24 mins"
      },
      {
        id: "1tmTfw4FeMchqZvO1PfGdp0RKZ9aqPjXG",
        title: "লেকচার ৪ (Sentence Completion)",
        type: "video",
        duration: "26 mins"
      },
      {
        id: "1idsJdLE8WLHNDuzQ-5PURbE6lE5_fMBq",
        title: "লেকচার ৫ (Classification Questions)",
        type: "video",
        duration: "21 mins"
      },
      {
        id: "1pnHyIJ58iyXEjU03WJ4CDClbGbuZiagb",
        title: "লেকচার ৬ (Forms or Tables)",
        type: "video",
        duration: "29 mins"
      },
      {
        id: "1rx-DuOhEhPryUpYg1JD1zLNysoq-xtxp",
        title: "লেকচার ৭ (Short Answer Question)",
        type: "video",
        duration: "23 mins"
      },
      {
        id: "1A6lhbl4fx4e_8gWnl9hPFF4BU2pQR-SE",
        title: "লেকচার ৮ (Maps or Diagrams)",
        type: "video",
        duration: "31 mins"
      },
      { id: "1vB7thFXvZEyQF8erx7s5EguNtvFTSzeL", title: "Listening Practice Sheet 1.pdf", type: "pdf" },
      { id: "1NhGVMbgZxPr-wD1C1hXgxaMycSd8olN8", title: "Listening Practice Sheet 2.pdf", type: "pdf" },
      { id: "1-LiNYFZeqEidTSNPUhCdHNII3b4hMg4-", title: "Listening Practice Sheet 3.pdf", type: "pdf" },
      { id: "1xfC4bRfcckJHLx7fxEI-wqen0AV162Wp", title: "Listening Practice Sheet 4.pdf", type: "pdf" },
      { id: "17ZWMo9ed4tYzSdttpGx1beWgw9cixK0N", title: "Listening Practice Sheet 5.pdf", type: "pdf" },
      { id: "1lAT9huEqYna5Ot6MXM8fnKOUzCApY-D2", title: "Listening Practice Sheet 6.pdf", type: "pdf" },
      { id: "1_AuT4CxNqg-MhKBUP_RPA47Em8TVAI8u", title: "Listening Practice Sheet 7.pdf", type: "pdf" },
      { id: "1M5_ZvGvTeI_635EUOXjxF_nXGc3OmJlL", title: "Listening Practice Sheet 8.pdf", type: "pdf" }
    ]
  },
  {
    id: "mod-reading",
    moduleCode: "Module 03",
    folderId: "1kbfQcNLmOkkHjwU940E4MoBkNtiq4hb8",
    name: "IELTS Reading Breakthrough",
    badge: "Speed & T/F/NG Logic",
    accent: "indigo",
    description: "Master skimming, scanning, True/False/Not Given logic, matching headings, and time-management.",
    lessons: [
      {
        id: "1fGs5xjmFweCuz6rGIALrmTRea3DOL1QE",
        title: "লেকচার ১ (Matching Heading)",
        type: "video",
        duration: "30 mins"
      },
      {
        id: "1YEWjkdt8Y_schL9v9xvuzZaqnco6tINC",
        title: "লেকচার ২ (Multiple Choice Question)",
        type: "video",
        duration: "27 mins"
      },
      {
        id: "1QiEwFxUVBl8iypPafIXbwlPdOUnLsfDS",
        title: "লেকচার ৩ (Summary Completion)",
        type: "video",
        duration: "26 mins"
      },
      {
        id: "1NQR9ax5aq4F6PGwpAKV4p4-7b5bVJak9",
        title: "লেকচার ৪ (Sentence Completion)",
        type: "video",
        duration: "25 mins"
      },
      {
        id: "1m27TdRztdhg90k9qH_5YrfpdvlygrJBQ",
        title: "লেকচার ৫ (Classification Questions)",
        type: "video",
        duration: "22 mins"
      },
      {
        id: "1SEnp0yy3IN_4NzyEno-gYbEyf3KIsTeL",
        title: "লেকচার ৬ (True False Not Given)",
        type: "video",
        duration: "35 mins"
      },
      {
        id: "1vhhWlXBLN7zN0MD6NtbQGUiIVs_GjJIp",
        title: "লেকচার ৭ (Short Answer Question)",
        type: "video",
        duration: "20 mins"
      },
      {
        id: "1J1ldFhKT3LZb71zaaFTkT9BCXj-y9IXt",
        title: "লেকচার ৮ (Selecting Factors or Sentence Endings)",
        type: "video",
        duration: "28 mins"
      },
      { id: "1YkUwikE4jlPvv49uBI3aHt5GWd489C4t", title: "Reading Practice Sheet 2.pdf", type: "pdf" },
      { id: "1NUsV3Q5ApxyKfJk-4WcasrQKnPfFuqZD", title: "Reading Practice Sheet 3.pdf", type: "pdf" },
      { id: "1gbGrd2dZ5qlvrvo_bm7WYaX85ddWL2lU", title: "Reading Practice Sheet 4.pdf", type: "pdf" },
      { id: "10yTdrU4ywYuKpW4VTN5ND5zWt64rBArp", title: "Reading Practice Sheet 5.pdf", type: "pdf" },
      { id: "1u8isJ6x4LpbR-IAgKLSK482E5LyjA4ah", title: "Reading Practice Sheet 6.pdf", type: "pdf" },
      { id: "1Eh0TKth3lNfVya0e7xVz6njRoBcN4-f5", title: "Reading Practice Sheet 7.pdf", type: "pdf" },
      { id: "1AUyGU7rtGrLi6FjnNONmDMfyQTL3BocF", title: "Reading Practice Sheet 8.pdf", type: "pdf" }
    ]
  },
  {
    id: "mod-speaking",
    moduleCode: "Module 04",
    folderId: "1mIVTqzMHXnio9IqqGm4taHOH7iyH1hT_",
    name: "IELTS Speaking Interview & Fluency",
    badge: "Band 8.0+ Fluency",
    accent: "purple",
    description: "Part 1 introductory fluency, Part 2 cue card 1-minute framework, and Part 3 abstract discussion mastery.",
    lessons: [
      {
        id: "116HgyxXNyekPEgKFHz47XTIpQLEIgAMe",
        title: "লেকচার ১ (Misconception of IELTS Speaking)",
        type: "video",
        duration: "19 mins"
      },
      {
        id: "1Qmi45fX7xYQX2NCkCINozJ9JHjJ9kAcD",
        title: "লেকচার ২ (Frequently Asked Question Part-1)",
        type: "video",
        duration: "25 mins"
      },
      {
        id: "1-k8XpSr8Pek9CHzBlsL34ZmWC3t84Y4-",
        title: "লেকচার ৩ (Frequently Asked Question Part-2)",
        type: "video",
        duration: "24 mins"
      },
      {
        id: "1kjqf9GTCspglrkUIE2CvSGpewp2CHFTl",
        title: "লেকচার ৪ (IELTS Speaking Marking Criteria)",
        type: "video",
        duration: "23 mins"
      },
      {
        id: "1PmfbwUU85hDv-dRvQTKV5_pFkDbZFtjx",
        title: "লেকচার ৫ (Introduction)",
        type: "video",
        duration: "20 mins"
      },
      {
        id: "1aTfegk3wghzsa8L-jGm39rNZS2_WR-iO",
        title: "লেকচার ৬ (Question Card / Cue Card)",
        type: "video",
        duration: "32 mins"
      },
      {
        id: "1pxk3mg3SwCmE91G0xCSVybYi5ryUiyWF",
        title: "লেকচার ৭ (Two Way Discussion)",
        type: "video",
        duration: "26 mins"
      },
      {
        id: "1MWaWdYTuNPozPtShPFjJDtrxAN9yQN7s",
        title: "লেকচার ৮ (Misconception About Marking Criteria)",
        type: "video",
        duration: "21 mins"
      },
      { id: "18sUqFTf_vwoZFvc5IpjddpebODtccBxE", title: "Speaking Cue Cards & Topic Notes 1.pdf", type: "pdf" },
      { id: "1DM5dIY3yLwSDdt9CGE7olpKOUQyKq2TG", title: "Speaking Cue Cards & Topic Notes 2.pdf", type: "pdf" },
      { id: "1tXh4ZHXKTgpFJE6x19AIH2JfJ4G6Etct", title: "Speaking Cue Cards & Topic Notes 3.pdf", type: "pdf" },
      { id: "1djFjDe4ObIMj3N4FnWBmgvbro9KKKesK", title: "Speaking Cue Cards & Topic Notes 4.pdf", type: "pdf" },
      { id: "14RmIKwi920QHSnGcBCWpoGrGci9CFKmF", title: "Speaking Cue Cards & Topic Notes 5.pdf", type: "pdf" },
      { id: "1kSJzSHQ_oujKcyZ9XiiK2X_azYQO55mk", title: "Speaking Cue Cards & Topic Notes 6.pdf", type: "pdf" },
      { id: "1fJO1IoYwWoTGnMihYOIkJ8ldgCPbZ50j", title: "Speaking Cue Cards & Topic Notes 7.pdf", type: "pdf" }
    ]
  },
  {
    id: "mod-writing-task-1",
    moduleCode: "Module 05",
    folderId: "1W8c7orRNFTyIkzCZnhYWQJgHHXA-pxH8",
    name: "IELTS Writing Task 1 Workshop",
    badge: "Letter & Visual Summary",
    accent: "amber",
    description: "Detailed breakdown of formal, semi-formal, and informal letter structures with examiner criteria.",
    lessons: [
      {
        id: "1L-fywo3kJzbrW91y4KfEOgG-9Oz8G_67",
        title: "লেকচার ১ (Marking Criteria)",
        type: "video",
        duration: "22 mins"
      },
      {
        id: "1_9USy0ds3AOWJ7nGKSnoEV_Lb90G1pDH",
        title: "লেকচার ২ (Different Types of Letter)",
        type: "video",
        duration: "27 mins"
      },
      {
        id: "1O-Y9f7agdU3w9xnjk9mtw0VbY1F1IkWh",
        title: "লেকচার ৩ (Formal Letter)",
        type: "video",
        duration: "25 mins"
      },
      {
        id: "1D4TD1BEkmibKwQQXMSblUizisBAdd5z2",
        title: "লেকচার ৪ (Informal Letter)",
        type: "video",
        duration: "24 mins"
      },
      {
        id: "1zVUDuWVZTJLMynjUaToTsP_8hZreHrAr",
        title: "লেকচার ৫ (Semi Formal Letter)",
        type: "video",
        duration: "26 mins"
      },
      {
        id: "1xHaqpUcsGPeCLwoc-l66W6nz_WzXvpUX",
        title: "লেকচার ৬ (Tricks To Get High Score In Letter Writing)",
        type: "video",
        duration: "30 mins"
      },
      {
        id: "1tB1_4eZSZLZaOBVBeAQ5H8x8HfR1n_HH",
        title: "লেকচার ৭ (Misconception In Writing)",
        type: "video",
        duration: "18 mins"
      }
    ]
  },
  {
    id: "mod-writing-task-2",
    moduleCode: "Module 06",
    folderId: "1fFgN4vRu6jdTKpiHkjLVWyjiiMLn1LO5",
    name: "IELTS Writing Task 2 Essay Mastery",
    badge: "Band 8.0+ Essay Formula",
    accent: "rose",
    description: "4-paragraph formula, introduction hooks, body paragraph development, conclusion, and examiner scoring rubric.",
    lessons: [
      {
        id: "1aQZnUUmsCictUIe2MNWPIpinI-wznEmt",
        title: "লেকচার ১ (Marking Criteria)",
        type: "video",
        duration: "23 mins"
      },
      {
        id: "1MgEplXwItQwoFBhifGeFBDO_z5aqS2ur",
        title: "লেকচার ২ (Introduction)",
        type: "video",
        duration: "28 mins"
      },
      {
        id: "1VQ0eXh7XzSK1hIV2SlSG4D7fPPjXNNww",
        title: "লেকচার ৩ (Body Paragraphs)",
        type: "video",
        duration: "32 mins"
      },
      {
        id: "1y6WNVuRvnIAcV7mvEaxQcjkGaR5bP9gV",
        title: "লেকচার ৪ (Conclusion)",
        type: "video",
        duration: "24 mins"
      },
      {
        id: "1S0H0aYh9ljYXKNUQgnxPkvPyOy3oCVTc",
        title: "লেকচার ৫ (Misconceptions)",
        type: "video",
        duration: "20 mins"
      },
      {
        id: "15-G7RbsGBEvieNZ57Y5mh4uBcSuEVdIE",
        title: "লেকচার ৬ (Key points you must follow for Writing Task 2)",
        type: "video",
        duration: "33 mins"
      }
    ]
  }
];
