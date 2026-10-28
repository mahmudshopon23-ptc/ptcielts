export interface SpeakingExaminer {
  id: string;
  name: string;
  title: string;
  affiliation: string;
  photoUrl: string;
  accent: string;
  voicePitch: number;
  voiceRate: number;
  description: string;
}

export const SPEAKING_EXAMINERS: SpeakingExaminer[] = [
  {
    id: "sarah",
    name: "Dr. Sarah Jenkins",
    title: "Senior British Council Examiner",
    affiliation: "British Council & Cambridge Assessment",
    photoUrl: "/assets/examiner/option1.jpg",
    accent: "British (RP)",
    voicePitch: 0.94,
    voiceRate: 0.92,
    description: "14+ years evaluating international IELTS candidates in London. Clear British RP accent, warm academic tone, and authentic Cambridge assessment cadence."
  },
  {
    id: "eleanor",
    name: "Examiner Eleanor Vance",
    title: "Senior Cambridge ESOL Evaluator",
    affiliation: "University of Cambridge Local Examinations Syndicate",
    photoUrl: "/assets/examiner/option2.jpg",
    accent: "British (RP)",
    voicePitch: 0.90,
    voiceRate: 0.90,
    description: "12+ years conducting IELTS Speaking interviews in Oxford. Formal, measured articulation adhering strictly to official IELTS band descriptors."
  },
  {
    id: "victoria",
    name: "Examiner Victoria Hughes",
    title: "IDP IELTS Master Examiner",
    affiliation: "IDP Education Australia & IELTS Testing Network",
    photoUrl: "/assets/examiner/option3.jpg",
    accent: "British (RP)",
    voicePitch: 0.88,
    voiceRate: 0.93,
    description: "15+ years certifying IELTS examiners across the Commonwealth. Calm, steady, encouraging yet rigorous evaluator with pristine clarity."
  }
];

export interface SpeakingTestScript {
  id: number;
  title: string;
  topic: string;
  part1: string[];
  part2: {
    topic: string;
    points: string[];
    prepSeconds?: number;
    speakSeconds?: number;
    followUpQuestion?: string;
  };
  part3: string[];
  conclusion?: string;
}

export const SPEAKING_TESTS_DATA: Record<number, SpeakingTestScript> = {
  1: {
    id: 1,
    title: "Speaking Test 1: Travel Experiences, Cultural Tourism & Society",
    topic: "Travel Experiences, Cultural Tourism & Society",
    part1: [
      "Good afternoon. My name is {{EXAMINER_NAME}}. Could you tell me your full name, please?",
      "Thank you. And what can I call you?",
      "Where are you from?",
      "Could I see your identification, please? ... Thank you, that's fine.",
      "Now, in this first part, I'd like to ask you some questions about yourself. Let's talk about what you do. Do you work or are you a student?",
      "What do you find most interesting about your studies or your work?",
      "Is there anything you would like to change about your daily routine?",
      "Now let us talk about holidays and travel. Do you prefer traveling to quiet natural places or bustling modern cities?",
      "What was the most memorable trip you have taken with your family or friends?",
      "Do you think it is important for young people to travel abroad?"
    ],
    part2: {
      topic: "Describe a memorable journey or travel experience that has significantly influenced your perspective on life.",
      points: [
        "Where you went and who accompanied you on this journey",
        "What activities you engaged in during the trip",
        "Why you decided to go on this particular journey",
        "And explain how this travel experience changed your personal worldview."
      ],
      prepSeconds: 60,
      speakSeconds: 120,
      followUpQuestion: "Thank you. Do you prefer traveling alone or with companions?"
    },
    part3: [
      "We've been talking about travel experiences, and I'd like to discuss with you one or two more general questions related to this. Let's consider first of all cultural exchange. How does international travel contribute to mutual understanding between different cultures?",
      "What are some of the negative environmental impacts associated with mass global tourism?",
      "Do you believe virtual reality technology could ever replace the experience of physical travel in the future?",
      "How can local governments protect delicate historical and cultural heritage sites from overcrowding?"
    ],
    conclusion: "Thank you very much. That is the end of the speaking test."
  },

  2: {
    id: 2,
    title: "Speaking Test 2: Urban Living, Green Spaces & Sustainability",
    topic: "Urban Living, Green Spaces & Sustainability",
    part1: [
      "Good afternoon. My name is {{EXAMINER_NAME}}. Could you tell me your full name, please?",
      "Thank you. And what can I call you?",
      "Where are you from?",
      "May I see your identification, please? ... Thank you, that's fine.",
      "Now, in this first part, I'd like to ask you some questions about yourself. Let's talk about the place where you live. Do you live in a house or an apartment?",
      "What is your favorite room in your home, and why do you like it?",
      "What do you like most about the neighborhood where you currently reside?",
      "Now let us discuss public parks and green spaces. How often do you visit parks or gardens in your area?",
      "Do you think cities should have more outdoor recreational spaces for citizens?",
      "What activities do people in your country usually enjoy doing in public parks?"
    ],
    part2: {
      topic: "Describe an environmentally friendly practice or initiative that you have adopted in your daily routine.",
      points: [
        "What the practice is and when you first started doing it",
        "How you learned about this environmental practice",
        "What challenges or difficulties you faced when trying to maintain it",
        "And explain why you feel this habit is beneficial for our environment."
      ],
      prepSeconds: 60,
      speakSeconds: 120,
      followUpQuestion: "Thank you. Do your family members or close friends also practice this habit?"
    },
    part3: [
      "We've been talking about environmental habits. Now let us examine broader issues of urban sustainability. What are the primary causes of air and noise pollution in modern megacities?",
      "In your opinion, who holds greater responsibility for protecting the environment: individual citizens or national governments?",
      "How effective are public policies that encourage citizens to switch to electric vehicles and public transit?",
      "Looking ahead, do you think future cities will become more self-sufficient in terms of energy and food production?"
    ],
    conclusion: "Thank you very much. That is the end of the speaking test."
  },

  3: {
    id: 3,
    title: "Speaking Test 3: Daily Routine, Modern Technology & Digital Life",
    topic: "Daily Routine, Modern Technology & Digital Life",
    part1: [
      "Good afternoon. My name is {{EXAMINER_NAME}}. Could you tell me your full name, please?",
      "Thank you. And what can I call you?",
      "Where are you from?",
      "Could I see your identification, please? ... Thank you, that's fine.",
      "Now, in this first part, I'd like to ask you some questions about yourself. Let's talk about your morning routine. What is the first thing you usually do when you wake up?",
      "Do you prefer having a set routine each day, or do you like spontaneous plans?",
      "Is your morning routine on weekends very different from weekdays?",
      "Now let's talk about electronic devices and technology. Which piece of electronic equipment do you rely on the most each day?",
      "How often do you replace or upgrade your smartphone or computer?",
      "Do you think modern gadgets have made people more or less patient?"
    ],
    part2: {
      topic: "Describe a useful piece of electronic equipment or gadget that you purchased recently and find indispensable.",
      points: [
        "What the electronic equipment is and when you purchased it",
        "What specific functions or features make it so practical",
        "How often you use this equipment in your daily routine",
        "And explain why this device has simplified or enhanced your daily life."
      ],
      prepSeconds: 60,
      speakSeconds: 120,
      followUpQuestion: "Thank you. Do you think people your age rely too heavily on this kind of technology?"
    },
    part3: [
      "We've been talking about electronic gadgets. Now let us explore technology in society. In what ways has artificial intelligence begun to reshape ordinary workplace tasks?",
      "What are the psychological consequences of individuals spending excessive time on digital screens?",
      "Do you believe that increasing automation will lead to widespread unemployment or create new types of jobs?",
      "How can older generations be supported as digital public services replace traditional paper-based systems?"
    ],
    conclusion: "Thank you very much. That is the end of the speaking test."
  },

  4: {
    id: 4,
    title: "Speaking Test 4: Schooling, Mentors & Future Education",
    topic: "Schooling, Mentors & Future Education",
    part1: [
      "Good afternoon. My name is {{EXAMINER_NAME}}. Could you tell me your full name, please?",
      "Thank you. And what can I call you?",
      "Where are you from?",
      "May I inspect your identification, please? ... Thank you, that's fine.",
      "Now, in this first part, I'd like to ask you some questions about yourself. Let's talk about your school days. What was your favorite subject when you were in secondary school?",
      "Did you prefer studying individually or collaborating in study groups with classmates?",
      "Do you keep in touch with any of your childhood school friends?",
      "Now let us talk about reading books. Do you prefer reading printed physical books or digital e-books on a tablet?",
      "What kind of books or articles do you enjoy reading in your spare time?",
      "Do you think reading books is still popular among young children today?"
    ],
    part2: {
      topic: "Describe a teacher, mentor, or instructor who has had a profound and positive influence on your academic or personal life.",
      points: [
        "Who this person was and what subject or skill they taught you",
        "What teaching style or approach they used that made them distinctive",
        "What specific advice, guidance, or encouragement they shared with you",
        "And explain why this person left such an enduring impression on your personal growth."
      ],
      prepSeconds: 60,
      speakSeconds: 120,
      followUpQuestion: "Thank you. Are you still in contact with this teacher today?"
    },
    part3: [
      "We've been talking about teachers and mentors. Now let us consider the broader future of education. How has the rise of online learning platforms transformed traditional university degrees?",
      "Do you believe artificial intelligence tutors could ever completely replace human teachers in classrooms?",
      "Should school curriculums focus more on practical life skills like financial literacy rather than purely academic theory?",
      "How can educational institutions ensure equal learning opportunities for students from disadvantaged economic backgrounds?"
    ],
    conclusion: "Thank you very much. That is the end of the speaking test."
  },

  5: {
    id: 5,
    title: "Speaking Test 5: Health, Fitness & Modern Lifestyles",
    topic: "Health, Fitness & Modern Lifestyles",
    part1: [
      "Good afternoon. My name is {{EXAMINER_NAME}}. Could you tell me your full name, please?",
      "Thank you. And what can I call you?",
      "Where are you from?",
      "Could I see your identification, please? ... Thank you, that's fine.",
      "Now, in this first part, I'd like to ask you some questions about yourself. Let's talk about physical exercise. What type of physical exercise or sport do you enjoy doing?",
      "How often do you manage to do exercise or go for a brisk walk during a typical week?",
      "Did you enjoy physical education classes when you were a child in school?",
      "Now let us talk about food and healthy diet. Do you usually prepare meals at home, or do you prefer eating out?",
      "How easy is it to find fresh fruits and vegetables in your local markets?",
      "Do you think people are more conscious of their nutritional intake today than in the past?"
    ],
    part2: {
      topic: "Describe a healthy lifestyle habit or physical routine that you started to improve your well-being.",
      points: [
        "What the healthy habit or activity is and when you began doing it",
        "Why you decided to make this positive lifestyle change",
        "What difficulties or resistance you encountered when establishing the routine",
        "And explain what positive improvements in your health or energy you noticed as a result."
      ],
      prepSeconds: 60,
      speakSeconds: 120,
      followUpQuestion: "Thank you. Was it challenging to remain consistent with this routine at the start?"
    },
    part3: [
      "We've been discussing personal health habits. Now let us examine public health on a larger scale. Why is a sedentary lifestyle becoming such a widespread health risk in developed countries?",
      "Should national governments place higher taxes on sugary drinks and heavily processed fast foods to curb obesity?",
      "How can employers create workplace environments that foster both physical fitness and mental health?",
      "What role does community sports infrastructure play in encouraging active living across all age groups?"
    ],
    conclusion: "Thank you very much. That is the end of the speaking test."
  },

  6: {
    id: 6,
    title: "Speaking Test 6: Art, Music, Cultural Heritage & Creativity",
    topic: "Art, Music, Cultural Heritage & Creativity",
    part1: [
      "Good afternoon. My name is {{EXAMINER_NAME}}. Could you tell me your full name, please?",
      "Thank you. And what can I call you?",
      "Where are you from?",
      "May I see your identification, please? ... Thank you, that's fine.",
      "Now, in this first part, I'd like to ask you some questions about yourself. Let's talk about music. What genre of music do you listen to most frequently?",
      "Do you prefer listening to music through headphones in private, or live at concerts?",
      "Have you ever learned to play a musical instrument, or would you like to?",
      "Now let us discuss art and museums. Have you ever visited an art gallery or historical museum?",
      "Do you have any paintings, photographs, or artwork displayed on the walls of your home?",
      "Do you think arts and crafts should be compulsory subjects for primary school pupils?"
    ],
    part2: {
      topic: "Describe a piece of artwork, painting, sculpture, or traditional handicraft that you find particularly impressive.",
      points: [
        "What the artwork is and where you first encountered or saw it",
        "What it looks like and what materials or techniques were used to create it",
        "What theme, emotion, or story the artist intended to communicate",
        "And explain why this piece of art left such a memorable impression on you."
      ],
      prepSeconds: 60,
      speakSeconds: 120,
      followUpQuestion: "Thank you. Have you ever attempted to create something artistic yourself?"
    },
    part3: [
      "We've been talking about artwork and creativity. Now let us discuss the broader role of art in society. Why is public government funding for national museums and art galleries essential?",
      "Can artificial intelligence tools create authentic artistic expression, or is genuine creativity uniquely human?",
      "How does the preservation of traditional folk crafts help maintain a nation's cultural identity?",
      "In what ways can exposure to music and visual arts benefit children's cognitive development?"
    ],
    conclusion: "Thank you very much. That is the end of the speaking test."
  },

  7: {
    id: 7,
    title: "Speaking Test 7: Shopping, Retail Trends & Consumer Culture",
    topic: "Shopping, Retail Trends & Consumer Culture",
    part1: [
      "Good afternoon. My name is {{EXAMINER_NAME}}. Could you tell me your full name, please?",
      "Thank you. And what can I call you?",
      "Where are you from?",
      "Could I see your identification, please? ... Thank you, that's fine.",
      "Now, in this first part, I'd like to ask you some questions about yourself. Let's talk about shopping. Do you prefer buying things online or visiting physical retail shops?",
      "What was the last item of clothing or personal gear that you bought for yourself?",
      "Do you usually compare prices and customer reviews before making a purchase?",
      "Now let us talk about advertising. What kind of advertisements do you encounter most often each day?",
      "Have you ever bought a product solely because you were persuaded by a compelling commercial?",
      "Do you think modern advertising influences children too aggressively?"
    ],
    part2: {
      topic: "Describe a memorable celebration or traditional festival in your country that you thoroughly enjoyed.",
      points: [
        "What the celebration or festival is called and when it takes place",
        "What preparations people make leading up to this special occasion",
        "What traditional meals, attire, or activities are central to the festival",
        "And explain why this celebration holds special personal meaning for you."
      ],
      prepSeconds: 60,
      speakSeconds: 120,
      followUpQuestion: "Thank you. Is this festival celebrated differently now compared to when your grandparents were young?"
    },
    part3: [
      "We've been talking about traditional celebrations. Now let us explore consumer culture and traditions. To what extent has commercial marketing transformed authentic religious and cultural celebrations into shopping events?",
      "What are the environmental drawbacks of fast fashion and disposable consumer goods?",
      "Will physical retail shopping malls eventually disappear as automated drone and online delivery expands?",
      "How can consumers be encouraged to make more ethical purchasing choices to support fair-trade artisans?"
    ],
    conclusion: "Thank you very much. That is the end of the speaking test."
  },

  8: {
    id: 8,
    title: "Speaking Test 8: Weather, Personal Goals & Overcoming Obstacles",
    topic: "Weather, Personal Goals & Overcoming Obstacles",
    part1: [
      "Good afternoon. My name is {{EXAMINER_NAME}}. Could you tell me your full name, please?",
      "Thank you. And what can I call you?",
      "Where are you from?",
      "May I inspect your identification, please? ... Thank you, that's fine.",
      "Now, in this first part, I'd like to ask you some questions about yourself. Let's talk about weather and climate. What is your favorite season of the year, and why?",
      "Does the weather outside influence your daily mood or productivity?",
      "What do you typically like to do when it is raining heavily outdoors?",
      "Now let us discuss personal ambitions and goals. Do you usually write down long-term goals or keep them in mind?",
      "How do you stay motivated when working on a long, demanding task?",
      "Who do you usually turn to when you need advice on important decisions?"
    ],
    part2: {
      topic: "Describe an ambitious goal or challenging project that you successfully achieved through perseverance and discipline.",
      points: [
        "What the goal or project was and when you set out to accomplish it",
        "What concrete steps or sacrifices were required to achieve it",
        "What unforeseen setbacks or challenges you encountered along the way",
        "And explain how you felt once you reached this milestone."
      ],
      prepSeconds: 60,
      speakSeconds: 120,
      followUpQuestion: "Thank you. Did someone support or encourage you while working toward this goal?"
    },
    part3: [
      "We've been discussing personal goals and discipline. Now let us examine ambition and success in society. Why do many young people struggle to maintain long-term discipline in today's fast-paced environment?",
      "What is more vital for achieving lasting career success: innate talent or relentless daily discipline?",
      "How should parents and schools teach children to handle failure and constructive criticism constructively?",
      "Do societal definitions of success place excessive pressure on material wealth rather than personal fulfillment?"
    ],
    conclusion: "Thank you very much. That is the end of the speaking test."
  },

  9: {
    id: 9,
    title: "Speaking Test 9: Human Communication, Languages & Wisdom",
    topic: "Human Communication, Languages & Wisdom",
    part1: [
      "Good afternoon. My name is {{EXAMINER_NAME}}. Could you tell me your full name, please?",
      "Thank you. And what can I call you?",
      "Where are you from?",
      "Could I see your identification, please? ... Thank you, that's fine.",
      "Now, in this first part, I'd like to ask you some questions about yourself. Let's talk about staying in touch. How do you prefer communicating with close friends: phone calls, voice notes, or text messages?",
      "Do you think video calling is better than a traditional voice telephone call?",
      "How many languages can you speak, and which was the hardest to learn?",
      "Now let us talk about learning English. What aspect of English do you find most challenging: grammar, listening, or pronunciation?",
      "How do you practice expanding your English vocabulary each week?",
      "Do you think English will remain the dominant global language in the decades ahead?"
    ],
    part2: {
      topic: "Describe a meaningful conversation you had with an elderly person or mentor that gave you valuable perspective.",
      points: [
        "Who the person was and what setting the conversation took place in",
        "What specific life experience or philosophical topic you discussed",
        "What memorable advice, wisdom, or perspective they shared with you",
        "And explain how that conversation influenced your subsequent choices or worldview."
      ],
      prepSeconds: 60,
      speakSeconds: 120,
      followUpQuestion: "Thank you. Did that conversation fundamentally alter the way you approach problems?"
    },
    part3: [
      "We've been talking about meaningful conversations. Now let us explore intergenerational communication. Why is there often a communication gap between teenagers and their grandparents?",
      "Has the prevalence of instant messaging and short emojis eroded people's capacity for deep face-to-face dialogue?",
      "How does the worldwide dominance of major international languages affect indigenous and regional minority tongues?",
      "What qualities make a public speaker truly persuasive and trusted by diverse audiences?"
    ],
    conclusion: "Thank you very much. That is the end of the speaking test."
  },

  10: {
    id: 10,
    title: "Speaking Test 10: Transport, Historical Architecture & Modern Cities",
    topic: "Transport, Historical Architecture & Modern Cities",
    part1: [
      "Good afternoon. My name is {{EXAMINER_NAME}}. Could you tell me your full name, please?",
      "Thank you. And what can I call you?",
      "Where are you from?",
      "May I see your identification, please? ... Thank you, that's fine.",
      "Now, in this first part, I'd like to ask you some questions about yourself. Let's talk about commuting and transportation. How do you typically travel to work or your educational institution each day?",
      "What do you think is the most reliable mode of public transit in your city?",
      "Do traffic jams or public transit delays cause significant problems in your hometown?",
      "Now let us discuss punctuality and time management. Is being on time considered very important in your culture?",
      "How do you feel when someone is late for an appointment with you?",
      "Do you use a calendar or smartphone app to manage your daily schedule?"
    ],
    part2: {
      topic: "Describe a historical place, ancient monument, or heritage building that you visited and found captivating.",
      points: [
        "What the historical place or monument is and where it is situated",
        "When you visited it and who accompanied you during the visit",
        "What historical events, architectural features, or legends are associated with it",
        "And explain why you found this historical site so fascinating and memorable."
      ],
      prepSeconds: 60,
      speakSeconds: 120,
      followUpQuestion: "Thank you. Would you like to revisit this historical landmark again in the future?"
    },
    part3: [
      "We've been talking about historical monuments. Now let us discuss architectural preservation and urban development. Why is it vital for modern societies to preserve historical buildings rather than demolishing them for new skyscrapers?",
      "Should public taxpayer funds be allocated to restore ancient monuments, or should commercial sponsors finance them?",
      "How can modern city planners harmoniously blend innovative contemporary architecture with centuries-old historic neighborhoods?",
      "To what extent does a city's architectural identity influence the pride and community spirit of its citizens?"
    ],
    conclusion: "Thank you very much. That is the end of the speaking test."
  }
};
