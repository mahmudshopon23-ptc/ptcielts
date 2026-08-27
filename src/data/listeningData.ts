export interface Question {
  id: number;
  part: number;
  prompt: string;
  correctAnswer: string;
  explanation: string;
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

export const listeningQuestions: Question[] = [
  // ==================== MOCK TEST 1 ====================
  // Part 1: Oyster Bay Sailing Club Courses
  {
    id: 1,
    part: 1,
    prompt: "small groups (max 1 ................... people)",
    correctAnswer: "8",
    explanation: "The receptionist specifies: 'The maximum is 8 people per group.'",
    testId: 1
  },
  {
    id: 2,
    part: 1,
    prompt: "basic theory e.g. understanding the 2 ................... and tides",
    correctAnswer: "weather",
    explanation: "The receptionist points out: 'you'll learn about understanding the weather and tides, which is vital.'",
    testId: 1
  },
  {
    id: 3,
    part: 1,
    prompt: "basic sailing skills including 3 ................... information",
    correctAnswer: "safety",
    explanation: "The woman confirms: 'basic sailing skills, including safety information.'",
    testId: 1
  },
  {
    id: 4,
    part: 1,
    prompt: "4 ................... available for club members",
    correctAnswer: "discount",
    explanation: "She mentions: 'we have a discount available for club members.'",
    testId: 1
  },
  {
    id: 5,
    part: 1,
    prompt: "all inclusive (plus a useful 5 ...................)",
    correctAnswer: "logbook",
    explanation: "The guide states: 'and we also provide a useful logbook to help you keep track.'",
    testId: 1
  },
  {
    id: 6,
    part: 1,
    prompt: "a 6 ................... at the end of the course for all participants",
    correctAnswer: "certificate",
    explanation: "She confirms: 'you'll receive a certificate at the end of the course for all participants.'",
    testId: 1
  },
  {
    id: 7,
    part: 1,
    prompt: "Bring suitable clothing, a 7 ................... and toiletries (e.g. shampoo)",
    correctAnswer: "towel",
    explanation: "The receptionist states: 'We recommend bringing suitable clothing. Also, a towel and toiletries...'",
    testId: 1
  },
  {
    id: 8,
    part: 1,
    prompt: "There is a 8 ................... at the club",
    correctAnswer: "cafe",
    explanation: "She highlights: 'Yes, there is a cafe at the club where you can get drinks and food...'",
    testId: 1
  },
  {
    id: 9,
    part: 1,
    prompt: "Online training 9 ................... are recommended",
    correctAnswer: "videos",
    explanation: "The receptionist advises: 'watching some online training videos before you start.'",
    testId: 1
  },
  {
    id: 10,
    part: 1,
    prompt: "10 ................... are available for course participants",
    correctAnswer: "lockers",
    explanation: "The club receptionist informs: 'We have lockers available for course participants...'",
    testId: 1
  },

  // ==================== MOCK TEST 4 ====================
  // Part 1: Moving to Banford City
  {
    id: 1,
    part: 1,
    prompt: "Average rent: £ [1] a month",
    correctAnswer: "850",
    explanation: "The speaker mentions that the average rent in Dalton is 850 pounds a month.",
    testId: 4
  },
  {
    id: 2,
    part: 1,
    prompt: "Linda travels to work by [2]",
    correctAnswer: "bike",
    explanation: "Linda specifies: 'I travel to work by bike, or bicycle.'",
    testId: 4
  },
  {
    id: 3,
    part: 1,
    prompt: "Limited [3] in city centre",
    correctAnswer: "parking",
    explanation: "She mentions that parking is extremely limited in the city centre.",
    testId: 4
  },
  {
    id: 4,
    part: 1,
    prompt: "Trains to London every [4] minutes",
    correctAnswer: "30",
    explanation: "Trains run to London every thirty (30) minutes.",
    testId: 4
  },
  {
    id: 5,
    part: 1,
    prompt: "Poor train service at [5]",
    correctAnswer: "weekends",
    explanation: "She notes that the train service is poor at the weekend or weekends.",
    testId: 4
  },
  {
    id: 6,
    part: 1,
    prompt: "New [6] opened recently",
    correctAnswer: "cinema",
    explanation: "A new cinema has opened recently in Banford.",
    testId: 4
  },
  {
    id: 7,
    part: 1,
    prompt: "[7] has excellent reputation",
    correctAnswer: "hospital",
    explanation: "The local hospital has an excellent reputation.",
    testId: 4
  },
  {
    id: 8,
    part: 1,
    prompt: "Good [8] on Bridge Street",
    correctAnswer: "dentist",
    explanation: "She mentions a good dentist on Bridge Street.",
    testId: 4
  },
  {
    id: 9,
    part: 1,
    prompt: "Meet Linda on [9] after 5.30 pm",
    correctAnswer: "Thursday",
    explanation: "They agree to meet Linda on Thursday after 5:30 pm.",
    testId: 4
  },
  {
    id: 10,
    part: 1,
    prompt: "In the [10] opposite the station",
    correctAnswer: "cafe",
    explanation: "They arrange to meet in the café (or cafe) opposite the station.",
    testId: 4
  },

  // Part 2: Gym Activities & Goal Setting
  {
    id: 11,
    part: 2,
    prompt: "using a gym (A-G matching)",
    correctAnswer: "F",
    explanation: "The speaker mentions that in the gym you can get fast results.",
    testId: 4
  },
  {
    id: 12,
    part: 2,
    prompt: "running (A-G matching)",
    correctAnswer: "D",
    explanation: "The speaker explains that for running, your fitness level is unimportant when you start.",
    testId: 4
  },
  {
    id: 13,
    part: 2,
    prompt: "swimming (A-G matching)",
    correctAnswer: "A",
    explanation: "The speaker notes that swimming is not dependent on the season since most pools are indoors.",
    testId: 4
  },
  {
    id: 14,
    part: 2,
    prompt: "cycling (A-G matching)",
    correctAnswer: "B",
    explanation: "The speaker highlights cycling as being highly enjoyable.",
    testId: 4
  },
  {
    id: 15,
    part: 2,
    prompt: "doing yoga (A-G matching)",
    correctAnswer: "C",
    explanation: "The speaker says doing yoga has a very low risk of injury.",
    testId: 4
  },
  {
    id: 16,
    part: 2,
    prompt: "training with a personal trainer (A-G matching)",
    correctAnswer: "G",
    explanation: "The speaker emphasizes that a personal trainer is highly motivating.",
    testId: 4
  },
  {
    id: 17,
    part: 2,
    prompt: "Reasons for giving up the gym (Choose TWO: B, C)",
    correctAnswer: "B",
    explanation: "People give up going to the gym due to a loss of confidence (B) and too much effort required (C).",
    testId: 4
  },
  {
    id: 18,
    part: 2,
    prompt: "Reasons for giving up the gym (Choose TWO: B, C)",
    correctAnswer: "C",
    explanation: "People give up going to the gym due to a loss of confidence (B) and too much effort required (C).",
    testId: 4
  },
  {
    id: 19,
    part: 2,
    prompt: "Advice for setting goals (Choose TWO: B, D)",
    correctAnswer: "B",
    explanation: "The speaker recommends setting achievable aims (B) and giving yourself rewards (D).",
    testId: 4
  },
  {
    id: 20,
    part: 2,
    prompt: "Advice for setting goals (Choose TWO: B, D)",
    correctAnswer: "D",
    explanation: "The speaker recommends setting achievable aims (B) and giving yourself rewards (D).",
    testId: 4
  },

  // Part 3: Fabric Dye Project
  {
    id: 21,
    part: 3,
    prompt: "What first inspired Jim to choose this project? (A, B, C)",
    correctAnswer: "C",
    explanation: "Jim was inspired by beautiful hand-woven carpets he saw on holiday.",
    testId: 4
  },
  {
    id: 22,
    part: 3,
    prompt: "Jim eventually decided to do a practical investigation which involved (A, B, C)",
    correctAnswer: "A",
    explanation: "Jim decided to investigate using a range of dyes with different fibres.",
    testId: 4
  },
  {
    id: 23,
    part: 3,
    prompt: "When doing his experiments, Jim was surprised by (A, B, C)",
    correctAnswer: "A",
    explanation: "Jim was highly surprised by how much natural material was needed to make the dye.",
    testId: 4
  },
  {
    id: 24,
    part: 3,
    prompt: "What problem did Jim have with using tartrazine as a fabric dye? (A, B, C)",
    correctAnswer: "B",
    explanation: "Jim mentions tartrazine was not a permanent dye on cotton, as it washed out easily.",
    testId: 4
  },
  {
    id: 25,
    part: 3,
    prompt: "turmeric (A-H problem matching)",
    correctAnswer: "C",
    explanation: "Jim states that turmeric's colour is not long-lasting, as it fades in sunlight.",
    testId: 4
  },
  {
    id: 26,
    part: 3,
    prompt: "beetroot (A-H problem matching)",
    correctAnswer: "F",
    explanation: "Jim reports that beetroot's colour can be highly unexpected, often turning brown.",
    testId: 4
  },
  {
    id: 27,
    part: 3,
    prompt: "Tyrian purple (A-H problem matching)",
    correctAnswer: "H",
    explanation: "Tyrian purple is extremely rare and thus not generally available.",
    testId: 4
  },
  {
    id: 28,
    part: 3,
    prompt: "logwood (A-H problem matching)",
    correctAnswer: "D",
    explanation: "Logwood is highly effective but very poisonous.",
    testId: 4
  },
  {
    id: 29,
    part: 3,
    prompt: "cochineal (A-H problem matching)",
    correctAnswer: "A",
    explanation: "Cochineal produces brilliant red, but it is expensive to buy.",
    testId: 4
  },
  {
    id: 30,
    part: 3,
    prompt: "metal oxide (A-H problem matching)",
    correctAnswer: "E",
    explanation: "Metal oxides can cause damage to the fabric over time.",
    testId: 4
  },

  // Part 4: The Sleepy Lizard Study
  {
    id: 31,
    part: 4,
    prompt: "recognizable by their blue [31]",
    correctAnswer: "tongue",
    explanation: "The sleepy lizard is recognizable by its bright blue tongue (or tongues).",
    testId: 4
  },
  {
    id: 32,
    part: 4,
    prompt: "Their diet consists mainly of [32]",
    correctAnswer: "plants",
    explanation: "The speaker explains that their diet consists mainly of plants.",
    testId: 4
  },
  {
    id: 33,
    part: 4,
    prompt: "Their main predators are large birds and [33]",
    correctAnswer: "snakes",
    explanation: "The main predators of the sleepy lizard are large birds and snakes.",
    testId: 4
  },
  {
    id: 34,
    part: 4,
    prompt: "lizards can use the [34] to help them navigate",
    correctAnswer: "sun",
    explanation: "A study found that sleepy lizards can use the sun to help them navigate.",
    testId: 4
  },
  {
    id: 35,
    part: 4,
    prompt: "lizards keep the same [35] for several years",
    correctAnswer: "partner",
    explanation: "Observations show that sleepy lizards keep the same partner (or mate) for several years.",
    testId: 4
  },
  {
    id: 36,
    part: 4,
    prompt: "little [36] has been noted between parents and children",
    correctAnswer: "contact",
    explanation: "The study notes that little contact or interaction is recorded between parents and offspring.",
    testId: 4
  },
  {
    id: 37,
    part: 4,
    prompt: "to provide [37] for female lizards",
    correctAnswer: "protection",
    explanation: "A potential reason is to provide protection or safety for female lizards.",
    testId: 4
  },
  {
    id: 38,
    part: 4,
    prompt: "GPS systems attached to the [38] of the lizards",
    correctAnswer: "back",
    explanation: "GPS tracking devices were attached to the back (or backs) of the lizards.",
    testId: 4
  },
  {
    id: 39,
    part: 4,
    prompt: "even the number of [39] taken",
    correctAnswer: "steps",
    explanation: "The GPS tracker logged locations and even counted the number of steps taken.",
    testId: 4
  },
  {
    id: 40,
    part: 4,
    prompt: "reduce chances of [40]",
    correctAnswer: "injury",
    explanation: "Lizards avoid one another, possibly in order to reduce the chances of injury from conflicts.",
    testId: 4
  }
];

export const getPartDetails = (partNum: number, testId: number = 1) => {
  if (testId === 4) {
    switch (partNum) {
      case 1:
        return {
          title: "Moving to Banford City",
          duration: 180,
          transcript: `[BANFORD TOWN INFORMATION CENTER - PHONE CALL]

Man: Hello, Linda?

Linda: Yes, hi.

Man: Hi, I'm calling about the information you offered to give me about moving to Banford.

Linda: Oh, yes, of course. Well, first of all, Dalton is a lovely suburb to live in.

Man: Great. What about rent?

Linda: Well, the average rent in Dalton is about £850 a month.

Man: That's quite reasonable. And how do you travel to work?

Linda: I travel to work by bike, or bicycle. It's really quick.

Man: Is parking easy in the city centre?

Linda: No, parking is actually very limited in the city centre.

Man: I see. What about trains?

Linda: There are trains to London every 30 minutes, which is very convenient. But the train service is poor at weekends.

Man: Oh, that's a pity. What are the advantages of living in Banford?

Linda: Well, a new cinema opened recently, which is great. And the local hospital has an excellent reputation. Also, there's a very good dentist on Bridge Street.

Man: That's reassuring. Can we meet?

Linda: Yes, let's meet on Thursday after 5.30 pm in the cafe opposite the station.

Man: Perfect, see you then!`
        };
      case 2:
        return {
          title: "Sports and Physical Activity Briefing",
          duration: 180,
          transcript: `[SPORTS CLUB HALL - PRESENTATION]

Speaker: Welcome, everyone, to the sports and physical activity briefing. Today I want to discuss some popular physical activities and their benefits, as well as why some people give up and how to set goals.

First, let's talk about using a gym. Gyms are great because you can get very fast results due to the range of equipment and expert help.

Next is running. Many people love running because your fitness level is unimportant when you start; you can go at your own pace.

Then there's swimming. Swimming is fantastic because it is not dependent on the season, as most pools are indoor and heated.

Cycling is highly recommended because it is simply enjoyable, especially when riding outdoors in pleasant surroundings.

Doing yoga is popular because there is a very low risk of injury compared to high-impact sports.

Finally, training with a personal trainer is highly motivating and helps you stay on track.

Now, why do people give up going to the gym? Well, many people experience a loss of confidence when they compare themselves to others, or they find that too much effort is required.

When setting goals, the most important advice is to have achievable aims, and to give yourself rewards along the way to stay motivated.`
        };
      case 3:
        return {
          title: "Using Natural Dyes in Fabrics",
          duration: 180,
          transcript: `[TUTOR'S OFFICE - UNIVERSITY RESEARCH COLLOQUIUM]

Jim: Hi, tutor. I'd like to talk about our project on using natural dyes to colour fabrics.

Tutor: Of course, Jim. What first inspired you to choose this project?

Jim: Well, I saw some beautiful hand-woven carpets on holiday, and that really got me interested.

Tutor: Excellent. And what did you decide to do for your practical investigation?

Jim: I decided to do a practical investigation involving using a range of dyes with different fibres.

Tutor: Good. Were you surprised by anything during the experiments?

Jim: Yes, I was really surprised by how much natural material was needed to make the dye!

Tutor: Yes, it takes quite a lot. And what about tartrazine, the fabric dye?

Jim: I had a problem with tartrazine because it was not a permanent dye on cotton. It washed out easily.

Tutor: I see. Let's look at other natural dyes. What about turmeric?

Jim: Turmeric is vibrant, but the colour is not long-lasting. It fades in sunlight.

Tutor: And beetroot?

Jim: Beetroot is tricky because the colour may be unexpected—it often turns brown rather than pink.

Tutor: What about Tyrian purple?

Jim: Tyrian purple is famous, but it is not generally available today because it is so rare.

Tutor: And logwood?

Jim: Logwood is highly effective, but it is very poisonous, so you must be careful.

Tutor: What about cochineal?

Jim: Cochineal produces a brilliant red, but it is expensive to buy.

Tutor: And metal oxides?

Jim: Metal oxides can damage the fabric over time.

Tutor: Well, you've done a lot of research, Jim!`
        };
      case 4:
        return {
          title: "The Sleepy Lizard Study",
          duration: 180,
          transcript: `[BIOLOGY LECTURE HALL - AUSTRALIAN WILDLIFE RESEARCH]

Speaker: Good afternoon, everyone. Today we'll be discussing the sleepy lizard, scientific name Tiliqua rugosa.

These lizards are common in Western and South Australia. They are brown but easily recognizable by their bright blue tongue, or tongues.

They are relatively large. Their diet consists mainly of plants, and their main predators are large birds and snakes.

Regarding navigation, one study found that these lizards can use the sun to help them navigate.

In terms of social behavior, observations in the wild show that these lizards keep the same partner for several years.

This is unusual for lizards. Possible reasons include improving the survival of their young, although little contact has been noted between parents and children.

Another reason might be to provide protection or safety for female lizards.

In a recent tracking study, GPS systems were attached to the back, or backs, of the lizards. This provided information on their location and even the number of steps taken.

It appeared that the lizards tried to avoid one another. This may be in order to reduce the chances of injury or injuries from fights.`
        };
      default:
        return {
          title: "Awaiting Data",
          duration: 0,
          transcript: "Awaiting Mock Test 4 listening data."
        };
    }
  }

  // Fallback to Test 1
  switch (partNum) {
    case 1:
      return {
        title: "Oyster Bay Sailing Club Courses",
        duration: 180,
        transcript: `[RYA BEGINNER SAILING ADMISSION - INTAKE DESK]

Receptionist: Good morning. Oyster Bay Sailing Club, can I help you?

Man: Oh, yes, hello. I’m looking for some information about sailing courses you run.

Woman: Of course. We have a few different options. For complete beginners, we run a Taster Day. This is an introduction to sailing, and it’s priced at £120 if you are booking one place.

Man: I see. How many people are in a group?

Woman: We keep our groups very small to ensure safety and individual attention. The maximum is 8 people per group.

Man: Oh, that sounds perfect. 8 is a great size.

Woman: Yes, indeed. If you’d like to commit to a longer course, we have our Level 1 course. This is also for beginners and covers basic theory. For instance, you'll learn about understanding the weather and tides, which is vital.

Man: Absolutely. Weather is so unpredictable. What about hands-on skills?

Woman: Yes, you will learn basic sailing skills, including safety information. You'll practice rigging a boat, launching, and sailing in all directions.

Man: Great. And how much does the Level 1 course cost?

Woman: The standard price is £200. However, we have a discount available for club members. If you join the club first, you can save quite a bit.

Man: That’s good to know. Is that price all-inclusive?

Woman: Yes, it is all-inclusive, and we also provide a useful logbook to help you keep track of your progress and the skills you have mastered.

Man: That’s really handy. Do we get any certification at the end?

Woman: Yes, you’ll receive a certificate at the end of the course for all participants who complete it successfully. It's a nice thing to have.

Man: Definitely. Now, are there any general requirements or things we need to bring?

Woman: Well, first of all, all participants must be able to swim. It's a basic safety requirement since you'll be on the water.

Man: Yes, I can swim, so that’s fine. What should we wear or bring?

Woman: We recommend bringing suitable clothing. Also, a towel and toiletries such as shampoo, because you'll likely want to shower afterwards.

Man: Okay. Are there showers at the clubhouse?

Woman: Yes, there is a cafe at the club where you can get drinks and food, and we have fully equipped changing rooms with hot showers.

Man: Oh, lovely. Is there any pre-course preparation recommended?

Woman: Yes, we highly recommend watching some online training videos before you start. They cover the basic sailing concepts and will help you get a head start.

Man: Perfect. I’ll look for those. And where do we keep our bags and personal items during the course?

Woman: We have lockers available for course participants, so you can safely store your belongings while you're on the water.

Man: That's reassuring. Well, thank you very much for all the information. I think I'll go ahead and book...`
      };
    case 2:
    case 3:
    case 4:
    default:
      return {
        title: "Under Construction",
        duration: 0,
        transcript: "[Awaiting audio content and transcript for this part of Mock Test 1.]"
      };
  }
};

export const getScriptLines = (testId: number, partNum: number): ScriptLine[] => {
  if (testId === 4) {
    switch (partNum) {
      case 1:
        return [
          { speaker: "Man", text: "Hello, Linda?" },
          { speaker: "Linda", text: "Yes, hi." },
          { speaker: "Man", text: "Hi, I'm calling about the information you offered to give me about moving to Banford." },
          { speaker: "Linda", text: "Oh, yes, of course. Well, first of all, Dalton is a lovely suburb to live in." },
          { speaker: "Man", text: "Great. What about rent?" },
          { speaker: "Linda", text: "Well, the average rent in Dalton is about 850 pounds a month." },
          { speaker: "Man", text: "That's quite reasonable. And how do you travel to work?" },
          { speaker: "Linda", text: "I travel to work by bike, or bicycle. It's really quick." },
          { speaker: "Man", text: "Is parking easy in the city centre?" },
          { speaker: "Linda", text: "No, parking is actually very limited in the city centre." },
          { speaker: "Man", text: "I see. What about trains?" },
          { speaker: "Linda", text: "There are trains to London every 30 minutes, which is very convenient. But the train service is poor at weekends." },
          { speaker: "Man", text: "Oh, that's a pity. What are the advantages of living in Banford?" },
          { speaker: "Linda", text: "Well, a new cinema opened recently, which is great. And the local hospital has an excellent reputation. Also, there's a very good dentist on Bridge Street." },
          { speaker: "Man", text: "That's reassuring. Can we meet?" },
          { speaker: "Linda", text: "Yes, let's meet on Thursday after 5.30 pm in the cafe opposite the station." },
          { speaker: "Man", text: "Perfect, see you then!" }
        ];
      case 2:
        return [
          { speaker: "Speaker", text: "Welcome, everyone, to the sports and physical activity briefing." },
          { speaker: "Speaker", text: "Today I want to discuss some popular physical activities and their benefits, as well as why some people give up and how to set goals." },
          { speaker: "Speaker", text: "First, let's talk about using a gym. Gyms are great because you can get very fast results due to the range of equipment and expert help." },
          { speaker: "Speaker", text: "Next is running. Many people love running because your fitness level is unimportant when you start; you can go at your own pace." },
          { speaker: "Speaker", text: "Then there's swimming. Swimming is fantastic because it is not dependent on the season, as most pools are indoor and heated." },
          { speaker: "Speaker", text: "Cycling is highly recommended because it is simply enjoyable, especially when riding outdoors in pleasant surroundings." },
          { speaker: "Speaker", text: "Doing yoga is popular because there is a very low risk of injury compared to high-impact sports." },
          { speaker: "Speaker", text: "Finally, training with a personal trainer is highly motivating and helps you stay on track." },
          { speaker: "Speaker", text: "Now, why do people give up going to the gym? Well, many people experience a loss of confidence when they compare themselves to others, or they find that too much effort is required." },
          { speaker: "Speaker", text: "When setting goals, the most important advice is to have achievable aims, and to give yourself rewards along the way to stay motivated." }
        ];
      case 3:
        return [
          { speaker: "Jim", text: "Hi, tutor. I'd like to talk about our project on using natural dyes to colour fabrics." },
          { speaker: "Tutor", text: "Of course, Jim. What first inspired you to choose this project?" },
          { speaker: "Jim", text: "Well, I saw some beautiful hand-woven carpets on holiday, and that really got me interested." },
          { speaker: "Tutor", text: "Excellent. And what did you decide to do for your practical investigation?" },
          { speaker: "Jim", text: "I decided to do a practical investigation involving using a range of dyes with different fibres." },
          { speaker: "Tutor", text: "Good. Were you surprised by anything during the experiments?" },
          { speaker: "Jim", text: "Yes, I was really surprised by how much natural material was needed to make the dye!" },
          { speaker: "Tutor", text: "Yes, it takes quite a lot. And what about tartrazine, the fabric dye?" },
          { speaker: "Jim", text: "I had a problem with tartrazine because it was not a permanent dye on cotton. It washed out easily." },
          { speaker: "Tutor", text: "I see. Let's look at other natural dyes. What about turmeric?" },
          { speaker: "Jim", text: "Turmeric is vibrant, but the colour is not long-lasting. It fades in sunlight." },
          { speaker: "Tutor", text: "And beetroot?" },
          { speaker: "Jim", text: "Beetroot is tricky because the colour may be unexpected—it often turns brown rather than pink." },
          { speaker: "Tutor", text: "What about Tyrian purple?" },
          { speaker: "Jim", text: "Tyrian purple is famous, but it is not generally available today because it is so rare." },
          { speaker: "Tutor", text: "And logwood?" },
          { speaker: "Jim", text: "Logwood is highly effective, but it is very poisonous, so you must be careful." },
          { speaker: "Tutor", text: "What about cochineal?" },
          { speaker: "Jim", text: "Cochineal produces a brilliant red, but it is expensive to buy." },
          { speaker: "Tutor", text: "And metal oxides?" },
          { speaker: "Jim", text: "Metal oxides can damage the fabric over time." },
          { speaker: "Tutor", text: "Well, you've done a lot of research, Jim!" }
        ];
      case 4:
        return [
          { speaker: "Speaker", text: "Good afternoon, everyone. Today we'll be discussing the sleepy lizard, scientific name Tiliqua rugosa." },
          { speaker: "Speaker", text: "These lizards are common in Western and South Australia. They are brown but easily recognizable by their bright blue tongue, or tongues." },
          { speaker: "Speaker", text: "They are relatively large. Their diet consists mainly of plants, and their main predators are large birds and snakes." },
          { speaker: "Speaker", text: "Regarding navigation, one study found that these lizards can use the sun to help them navigate." },
          { speaker: "Speaker", text: "In terms of social behavior, observations in the wild show that these lizards keep the same partner for several years." },
          { speaker: "Speaker", text: "This is unusual for lizards. Possible reasons include improving the survival of their young, although little contact has been noted between parents and children." },
          { speaker: "Speaker", text: "Another reason might be to provide protection or safety for female lizards." },
          { speaker: "Speaker", text: "In a recent tracking study, GPS systems were attached to the back, or backs, of the lizards. This provided information on their location and even the number of steps taken." },
          { speaker: "Speaker", text: "It appeared that the lizards tried to avoid one another. This may be in order to reduce the chances of injury or injuries from fights." }
        ];
      default:
        return [];
    }
  }

  // Default to Test 1 SCRIPT_LINES for Part 1
  if (partNum === 1) {
    return [
      { speaker: "Receptionist", text: "Good morning. Oyster Bay Sailing Club, can I help you?" },
      { speaker: "Man", text: "Oh, yes, hello. I’m looking for some information about sailing courses you run." },
      { speaker: "Receptionist", text: "Of course. We have a few different options. For complete beginners, we run a Taster Day. This is an introduction to sailing, and it’s priced at 120 pounds if you are booking one place." },
      { speaker: "Man", text: "I see. How many people are in a group?" },
      { speaker: "Receptionist", text: "We keep our groups very small to ensure safety and individual attention. The maximum is 8 people per group." },
      { speaker: "Man", text: "Oh, that sounds perfect. 8 is a great size." },
      { speaker: "Receptionist", text: "Yes, indeed. If you’d like to commit to a longer course, we have our Level 1 course. This is also for beginners and covers basic theory. For instance, you'll learn about understanding the weather and tides, which is vital." },
      { speaker: "Man", text: "Absolutely. Weather is so unpredictable. What about hands-on skills?" },
      { speaker: "Receptionist", text: "Yes, you will learn basic sailing skills, including safety information. You'll practice rigging a boat, launching, and sailing in all directions." },
      { speaker: "Man", text: "Great. And how much does the Level 1 course cost?" },
      { speaker: "Receptionist", text: "The standard price is 200 pounds. However, we have a discount available for club members. If you join the club first, you can save quite a bit." },
      { speaker: "Man", text: "That’s good to know. Is that price all-inclusive?" },
      { speaker: "Receptionist", text: "Yes, it is all-inclusive, and we also provide a useful logbook to help you keep track of your progress and the skills you have mastered." },
      { speaker: "Man", text: "That’s really handy. Do we get any certification at the end?" },
      { speaker: "Receptionist", text: "Yes, you’ll receive a certificate at the end of the course for all participants who complete it successfully. It's a nice thing to have." },
      { speaker: "Man", text: "Definitely. Now, are there any general requirements or things we need to bring?" },
      { speaker: "Receptionist", text: "Well, first of all, all participants must be able to swim. It's a basic safety requirement since you'll be on the water." },
      { speaker: "Man", text: "Yes, I can swim, so that’s fine. What should we wear or bring?" },
      { speaker: "Receptionist", text: "We recommend bringing suitable clothing. Also, a towel and toiletries such as shampoo, because you'll likely want to shower afterwards." },
      { speaker: "Man", text: "Okay. Are there showers at the clubhouse?" },
      { speaker: "Receptionist", text: "Yes, there is a cafe at the club where you can get drinks and food, and we have fully equipped changing rooms with hot showers." },
      { speaker: "Man", text: "Oh, lovely. Is there any pre-course preparation recommended?" },
      { speaker: "Receptionist", text: "Yes, we highly recommend watching some online training videos before you start. They cover the basic sailing concepts and will help you get a head start." },
      { speaker: "Man", text: "Perfect. I’ll look for those. And where do we keep our bags and personal items during the course?" },
      { speaker: "Receptionist", text: "We have lockers available for course participants, so you can safely store your belongings while you're on the water." },
      { speaker: "Man", text: "That's reassuring. Well, thank you very much for all the information. I think I'll go ahead and book..." }
    ];
  }
  return [];
};
