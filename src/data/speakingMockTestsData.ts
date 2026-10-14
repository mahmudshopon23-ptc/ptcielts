export interface SpeakingTestScript {
  id: number;
  title: string;
  topic: string;
  part1: string[];
  part2: {
    topic: string;
    points: string[];
  };
  part3: string[];
}

export const SPEAKING_TESTS_DATA: Record<number, SpeakingTestScript> = {
  1: {
    id: 1,
    title: "Speaking Test 1: Digital Media, Artificial Intelligence & Society",
    topic: "Digital Media, Artificial Intelligence & Society",
    part1: [
      "Let us begin with Part One of the test. Could you tell me your full name, please?",
      "Do you prefer reading physical books, or reading on modern digital tablets?",
      "How do you usually stay in touch with your close friends and family members?",
      "Do you think people spend too much time on social networking platforms nowadays?",
      "Is it easy to meet new people and build genuine relationships in your hometown?"
    ],
    part2: {
      topic: "Describe a memorable journey or travel experience that has significantly influenced your perspective on life.",
      points: [
        "Where you went and who accompanied you",
        "What activities you engaged in during the trip",
        "Why you decided to go on this particular journey",
        "And explain how this travel experience changed your personal worldview."
      ]
    },
    part3: [
      "We will now transition to Part Three. In your view, how does international travel contribute to mutual cultural understanding?",
      "What are some of the long-term environmental impacts associated with mass global tourism?",
      "Do you believe that virtual reality or immersive video technology will ever completely replace physical travel in the future?",
      "How can local governments protect cultural heritage sites from overcrowding?"
    ]
  },
  2: {
    id: 2,
    title: "Speaking Test 2: Urban Life, Architecture & Environmental Sustainability",
    topic: "Urban Life, Architecture & Environmental Sustainability",
    part1: [
      "Welcome to Part One. Could you tell me about the area or neighborhood where you currently live?",
      "What do you like most about living in your city or town?",
      "How do you typically commute to work or university every day?",
      "Are there enough public parks or recreational spaces in your locality?"
    ],
    part2: {
      topic: "Describe an environmentally friendly practice or initiative that you have adopted in your daily routine.",
      points: [
        "What the practice is and when you started doing it",
        "How you learned about this environmental practice",
        "What challenges you faced when trying to maintain it",
        "And explain why you feel this habit is beneficial for the environment."
      ]
    },
    part3: [
      "Let us discuss urban sustainability. What are the primary causes of air and noise pollution in modern megacities?",
      "How effective are government policies that encourage citizens to use electric vehicles?",
      "Should architects prioritize aesthetic beauty or environmental energy efficiency when designing high-rise buildings?",
      "Do you think future cities will become more self-sufficient in terms of food and renewable energy?"
    ]
  },
  3: {
    id: 3,
    title: "Speaking Test 3: Education Systems, Online Learning & Future Careers",
    topic: "Education Systems, Online Learning & Future Careers",
    part1: [
      "Let us start with Part One. Are you currently studying or working?",
      "What subject did you find most engaging when you were in secondary school?",
      "Do you prefer studying alone in a quiet room or collaborating in a study group?",
      "How important is learning a foreign language for young students today?"
    ],
    part2: {
      topic: "Describe a teacher, mentor, or instructor who has had a positive influence on your academic or professional life.",
      points: [
        "Who this person was and what subject they taught you",
        "What teaching style or methods they used in class",
        "What specific advice or encouragement they gave you",
        "And explain why this person left such a lasting impression on your development."
      ]
    },
    part3: [
      "Now let us examine modern education trends. How has the rise of online learning platforms transformed traditional university education?",
      "Will artificial intelligence and automated tutors eventually replace human teachers in classrooms?",
      "Do you believe schools place excessive emphasis on standardized examinations rather than practical life skills?",
      "How can educational institutions better prepare students for automated job markets?"
    ]
  },
  4: {
    id: 4,
    title: "Speaking Test 4: Health, Wellness & Modern Lifestyle Habits",
    topic: "Health, Wellness & Modern Lifestyle Habits",
    part1: [
      "In this first part, I would like to ask you about your lifestyle habits. What kind of physical exercise do you enjoy doing?",
      "Do you find it easy to maintain a balanced diet with your current schedule?",
      "How do you usually relax after a demanding day of work or study?",
      "Do you get enough quality sleep on weekdays?"
    ],
    part2: {
      topic: "Describe a healthy habit or lifestyle change that you started recently to improve your physical or mental well-being.",
      points: [
        "What the new habit is",
        "Why you decided to make this lifestyle change",
        "How difficult it was to establish this habit initially",
        "And explain what positive improvements you have noticed as a result."
      ]
    },
    part3: [
      "Let us discuss public health issues. Why is sedentary lifestyle becoming a widespread concern in developed nations?",
      "Should governments impose higher taxes on sugary beverages and ultra-processed fast food?",
      "How does mental stress in high-pressure workplaces affect overall public productivity?",
      "What role does community sports infrastructure play in encouraging active living?"
    ]
  },
  5: {
    id: 5,
    title: "Speaking Test 5: Global Trade, Consumerism & Modern Commerce",
    topic: "Global Trade, Consumerism & Modern Commerce",
    part1: [
      "Let us begin Part One. Do you enjoy shopping in physical retail stores or online e-commerce websites?",
      "What was the last significant item you purchased for yourself?",
      "Do you compare customer reviews and prices before buying something new?",
      "Have you ever returned a product that failed to meet your expectations?"
    ],
    part2: {
      topic: "Describe a product or piece of electronic equipment that you bought and found exceptionally useful.",
      points: [
        "What the item is and when you bought it",
        "How often you use this item",
        "What specific features make it so practical",
        "And explain how this item has simplified your daily life."
      ]
    },
    part3: [
      "Now let us discuss consumer behavior. How do advertising agencies manipulate psychological impulses to boost retail sales?",
      "What are the environmental drawbacks of fast fashion and disposable consumer goods?",
      "Will physical shopping malls disappear entirely as automated delivery takes over?",
      "How can consumers be encouraged to support ethical and fair-trade manufacturers?"
    ]
  },
  6: {
    id: 6,
    title: "Speaking Test 6: Art, Music, Cultural Heritage & Creativity",
    topic: "Art, Music, Cultural Heritage & Creativity",
    part1: [
      "Let us start Part One. What genre of music do you listen to most frequently?",
      "Do you play any musical instruments, or would you like to learn one?",
      "Have you ever attended a live concert or art exhibition in your country?",
      "Do you think arts and crafts should be taught to young children in primary school?"
    ],
    part2: {
      topic: "Describe a piece of artwork, painting, sculpture, or traditional craft that you find particularly impressive.",
      points: [
        "What the artwork is and where you first saw it",
        "What it looks like or what materials were used to create it",
        "What message or story it conveys",
        "And explain why this artwork left such a memorable impression on you."
      ]
    },
    part3: [
      "Let us explore the role of art in society. Why is government funding for public art galleries and museums essential?",
      "How does exposure to classical music or literature influence cognitive development?",
      "Can artificial intelligence create genuine, emotionally authentic art, or is creativity uniquely human?",
      "How does modern commercial globalization threaten traditional folk art and music?"
    ]
  },
  7: {
    id: 7,
    title: "Speaking Test 7: Science, Technology & Space Exploration",
    topic: "Science, Technology & Space Exploration",
    part1: [
      "In Part One, let us talk about science and technology. Did you enjoy studying science subjects like physics or biology in school?",
      "What piece of modern technology can you not imagine living without?",
      "Do you follow news regarding scientific discoveries or space missions?",
      "How frequently do you use smart appliances or voice assistants in your home?"
    ],
    part2: {
      topic: "Describe a recent scientific discovery or technological innovation that you find fascinating.",
      points: [
        "What the technology or discovery is",
        "How you learned about it",
        "What problems it aims to solve in the modern world",
        "And explain why you believe this innovation will have a major impact on humanity."
      ]
    },
    part3: [
      "Let us discuss the broader implications of scientific research. Is spending billions on space exploration justifiable given poverty on Earth?",
      "What ethical boundaries should be placed on genetic engineering and biotechnology?",
      "How can international scientific collaboration accelerate solutions to global crises?",
      "What steps should society take to protect personal data and privacy in an increasingly connected world?"
    ]
  },
  8: {
    id: 8,
    title: "Speaking Test 8: Communication, Language & Social Relationships",
    topic: "Communication, Language & Social Relationships",
    part1: [
      "Let us begin with Part One. How do you prefer to communicate with your colleagues or classmates?",
      "Do you think video calling is more intimate than sending voice or text messages?",
      "How many languages can you speak fluently?",
      "What is the most challenging aspect of mastering the English language for you?"
    ],
    part2: {
      topic: "Describe a meaningful conversation or discussion you had with an elderly person or mentor.",
      points: [
        "Who you spoke with and where the conversation took place",
        "What specific topic or life experience you discussed",
        "What valuable advice or perspective they shared with you",
        "And explain how that conversation influenced your thoughts or actions."
      ]
    },
    part3: [
      "Now let us examine modern communication styles. Has social media reduced the depth of face-to-face personal relationships?",
      "How does the dominance of the English language affect smaller endangered regional languages?",
      "What makes a public speaker persuasive and engaging to a diverse audience?",
      "How has workplace communication evolved with the shift toward remote and hybrid work?"
    ]
  },
  9: {
    id: 9,
    title: "Speaking Test 9: Work-Life Balance, Automation & Future Employment",
    topic: "Work-Life Balance, Automation & Future Employment",
    part1: [
      "Welcome to Part One. What career or profession are you aiming to pursue in the future?",
      "Do you think taking regular breaks during work hours improves productivity?",
      "How do you balance your personal commitments with academic or professional duties?",
      "Would you prefer working from home or in a collaborative office environment?"
    ],
    part2: {
      topic: "Describe an ambitious goal or project that you successfully achieved through discipline and effort.",
      points: [
        "What the goal or project was",
        "What steps you took to accomplish it",
        "What obstacles or setbacks you had to overcome",
        "And explain how you felt once you achieved this milestone."
      ]
    },
    part3: [
      "Let us discuss the future of work. What are the advantages and drawbacks of implementing a four-day working week?",
      "How should governments support workers whose jobs are displaced by robotic automation?",
      "Why is continuous professional upskilling more critical now than in previous generations?",
      "What strategies can companies adopt to prevent employee burnout in high-stress industries?"
    ]
  },
  10: {
    id: 10,
    title: "Speaking Test 10: Global Tourism, Hospitality & Cultural Exchange",
    topic: "Global Tourism, Hospitality & Cultural Exchange",
    part1: [
      "Let us start with Part One. Have you traveled to other countries or regions outside your home province?",
      "What type of holiday do you prefer: relaxing at a beach or exploring historical landmarks?",
      "Do you like trying authentic local cuisine when you visit a new place?",
      "How do you usually prepare and plan your travel itinerary?"
    ],
    part2: {
      topic: "Describe an interesting foreign country or historic culture that you would like to explore in depth.",
      points: [
        "Which country or culture it is",
        "What unique customs, food, or architecture it is famous for",
        "What you would like to do or see if you visited",
        "And explain why this particular culture appeals to you so strongly."
      ]
    },
    part3: [
      "Now let us discuss the global tourism industry. How does international tourism stimulate the economic growth of developing nations?",
      "In what ways can eco-tourism help protect fragile marine and rainforest ecosystems?",
      "Can tourism lead to cultural commercialization where authentic traditions lose their original meaning?",
      "How might global climate change alter international travel patterns over the next two decades?"
    ]
  }
};
