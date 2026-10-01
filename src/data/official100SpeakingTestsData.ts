export interface OfficialSpeakingTestItem {
  id: string;
  testNumber: number;
  testCode: string;
  topic: string;
  part1: string[];
  part2: {
    topic: string;
    points: string[];
  };
  part3: string[];
}

export const OFFICIAL_100_SPEAKING_PDF_URL = "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/sign/Practice%20Asset/SPEAKING%20PRACTICE%20ASSET/100%20SPEAKING%20TEST.pdf?token=eyJraWQiOiIwNjViOGFlOC01OTU3LTQ0MTUtYWQ0Zi03MjdkMjUwOWUxMDIiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJQcmFjdGljZSBBc3NldC9TUEVBS0lORyBQUkFDVElDRSBBU1NFVC8xMDAgU1BFQUtJTkcgVEVTVC5wZGYiLCJzY29wZSI6ImRvd25sb2FkIiwiaWF0IjoxNzg4MjY2NDk1LCJleHAiOjIxMDM2MjY0OTV9.q-QU2nGsVB87tHBd9sDe51EcQ7C3qCadMg9pz-NMXDA";

export const official100SpeakingTestsList: OfficialSpeakingTestItem[] = [
  {
    id: "spk_1",
    testNumber: 1,
    testCode: "TEST 001",
    topic: "Digital Media & Community Connection",
    part1: [
      "Do you prefer reading physical books, or reading on modern digital tablets?",
      "How do you usually stay in touch with your close friends and family members?",
      "Do you think people spend too much time on social networking platforms nowadays?",
      "Is it easy to meet new people and build genuine relationships in your hometown?"
    ],
    part2: {
      topic: "Describe a memorable journey or travel experience that has influenced your perspective on life.",
      points: [
        "Where you went and who accompanied you",
        "What activities you engaged in during the trip",
        "Why you decided to go on this particular journey",
        "And explain how this travel experience changed your personal worldview."
      ]
    },
    part3: [
      "In your view, how does international travel contribute to mutual cultural understanding?",
      "What are some of the long-term environmental impacts associated with mass global tourism?",
      "Do you believe that virtual reality or video technology will ever completely replace physical travel in the future?"
    ]
  },
  {
    id: "spk_2",
    testNumber: 2,
    testCode: "TEST 002",
    topic: "Environmental Conservation & Cities",
    part1: [
      "What is the weather usually like in your hometown throughout the year?",
      "Do you prefer living in a bustling city or in a quiet countryside area?",
      "Are there many public parks and green spaces in your neighborhood?",
      "How do people in your country protect the local environment?"
    ],
    part2: {
      topic: "Describe an environmental initiative or green project you know about.",
      points: [
        "What the project is and where it is located",
        "Who organizes and funds this initiative",
        "What specific actions are taken to protect nature",
        "And explain why you think this initiative is important."
      ]
    },
    part3: [
      "Why is it difficult for big cities to manage industrial waste effectively?",
      "Should governments or individual citizens take primary responsibility for climate action?",
      "How can educational institutions teach young children to respect nature?"
    ]
  },
  {
    id: "spk_3",
    testNumber: 3,
    testCode: "TEST 003",
    topic: "Modern Technology & Artificial Intelligence",
    part1: [
      "What electronic device do you use most frequently every day?",
      "Did you learn to use computers at an early age in school?",
      "Do you prefer sending text messages or making voice phone calls?",
      "How has technology changed the way students complete homework?"
    ],
    part2: {
      topic: "Describe a piece of technology that you find extremely useful in your daily routine.",
      points: [
        "What device or software it is",
        "How often you use it and what features it has",
        "How you learned to operate it effectively",
        "And explain how your daily life would change without this technology."
      ]
    },
    part3: [
      "Will artificial intelligence replace human professions in the next two decades?",
      "What ethical problems might arise from facial recognition algorithms?",
      "How can older generations be supported in adopting modern digital services?"
    ]
  },
  {
    id: "spk_4",
    testNumber: 4,
    testCode: "TEST 004",
    topic: "Arts, Architecture & Cultural Heritage",
    part1: [
      "Do you enjoy visiting historical museums and art galleries?",
      "What kind of music do you prefer listening to when studying or relaxing?",
      "Did you learn to draw or paint when you were a child?",
      "Are there any famous historical buildings in your hometown?"
    ],
    part2: {
      topic: "Describe a historic monument or architectural building that impressed you.",
      points: [
        "Where the building is located",
        "What architectural style and materials were used",
        "What historical events are associated with it",
        "And explain why this building holds significant cultural value."
      ]
    },
    part3: [
      "Why is it important for a nation to preserve its ancient historical landmarks?",
      "Should governments allocate public budget to traditional arts during economic crises?",
      "How does modern skyscraper architecture reflect contemporary cultural values?"
    ]
  },
  {
    id: "spk_5",
    testNumber: 5,
    testCode: "TEST 005",
    topic: "Higher Education, Career & Work-Life Balance",
    part1: [
      "What subject or major did you enjoy most during your school years?",
      "Do you prefer working independently or collaborating in a team?",
      "Is it common for people in your country to change career paths frequently?",
      "How do you usually unwind and relax after a busy working day?"
    ],
    part2: {
      topic: "Describe an ambitious goal or career milestone you hope to achieve in the future.",
      points: [
        "What the goal is and what skills it requires",
        "When you first decided to pursue this ambition",
        "What steps you have already taken toward it",
        "And explain why achieving this goal is personally meaningful to you."
      ]
    },
    part3: [
      "How has remote work influenced modern work-life balance for families?",
      "Is a university degree still essential for achieving high career success today?",
      "What qualities distinguish an exceptional corporate leader from an ordinary manager?"
    ]
  },
  {
    id: "spk_6",
    testNumber: 6,
    testCode: "TEST 006",
    topic: "Health, Nutrition & Sporting Culture",
    part1: [
      "Do you participate in any outdoor sports or regular fitness exercises?",
      "How important is breakfast in your daily dietary routine?",
      "Do people in your country prefer home-cooked meals or dining at restaurants?",
      "What type of physical activity is most popular among young people today?"
    ],
    part2: {
      topic: "Describe a healthy habit or lifestyle routine that you have adopted.",
      points: [
        "What the habit is and when you started it",
        "How difficult it was to maintain at the beginning",
        "How often you practice this healthy routine",
        "And explain what physical or mental benefits you have noticed."
      ]
    },
    part3: [
      "What policies can municipal governments introduce to promote active public health?",
      "Should high-sugar and fast-food items be subject to special public health taxes?",
      "How do professional athletes inspire young generations to pursue physical discipline?"
    ]
  }
];
