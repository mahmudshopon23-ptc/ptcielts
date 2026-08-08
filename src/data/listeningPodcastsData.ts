export interface PodcastQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface VocabularyItem {
  word: string;
  phonetic: string;
  definition: string;
  example: string;
}

export interface VideoPodcast {
  id: string;
  title: string;
  channel: string;
  category: "Celebrity Interview" | "Science & Tech" | "Culture & Society" | "Business & Leadership" | "IELTS Academic";
  accent: "British English" | "American English" | "Australian English" | "International Blend";
  difficulty: string;
  duration: string;
  youtubeId: string;
  fallbackVideoUrl?: string;
  thumbnail: string;
  description: string;
  keyTakeaways: string[];
  vocabulary: VocabularyItem[];
  questions: PodcastQuestion[];
  transcript: string;
}

export const videoPodcasts: VideoPodcast[] = [
  // ================= CELEBRITY INTERVIEWS (1 - 10) =================
  {
    id: "pod-1",
    title: "Emma Watson UN Speech & Celebrity Interview on Gender Equality",
    channel: "English Speeches & UN Women",
    category: "Celebrity Interview",
    accent: "British English",
    difficulty: "Band 7.5-8.0",
    duration: "13:15",
    youtubeId: "c9SUAcNlVQU",
    thumbnail: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80",
    description: "Hollywood actress Emma Watson delivers a landmark address at the United Nations launching the HeForShe campaign, followed by a press interview detailing her vision for equal opportunity.",
    keyTakeaways: [
      "Analyzing formal British rhetorical phrasing and pitch variation.",
      "Distinguishing subtle emotive pauses from structural pauses.",
      "Key vocabulary regarding diplomacy, social advocacy, and public engagement."
    ],
    vocabulary: [
      { word: "Inadvertently", phonetic: "/ˌɪn.ədˈvɜː.tənt.li/", definition: "Without intention; accidentally.", example: "She inadvertently raised an issue that sparked nationwide debate." },
      { word: "Perpetuate", phonetic: "/pəˈpetʃ.u.eɪt/", definition: "Make an undesirable situation or belief continue indefinitely.", example: "Relying on stereotypes can perpetuate societal divisions." },
      { word: "Imperative", phonetic: "/ɪmˈper.ə.tɪv/", definition: "Of vital importance; crucial.", example: "It is an absolute imperative that young people participate in dialogue." }
    ],
    questions: [
      {
        id: "q1",
        question: "According to Emma Watson's opening remarks, why did she decide to accept the UN Goodwill Ambassador role?",
        options: [
          "To promote her upcoming theatrical film releases",
          "Because gender equality must involve both men and women actively",
          "To fulfill a mandatory celebrity philanthropic contract",
          "Because she was requested by British political leaders"
        ],
        correctIndex: 1,
        explanation: "Emma highlights that gender equality cannot be achieved without actively inviting men and boys into the advocacy conversation."
      },
      {
        id: "q2",
        question: "Which rhetorical device is most prominent throughout the address?",
        options: [
          "Technical economic jargon",
          "Personal anecdotes paired with direct invitations to act",
          "Rapid informal humor and slang",
          "Continuous recitation of statistical tables"
        ],
        correctIndex: 1,
        explanation: "She balances her personal experiences as a young actress with clear, direct invitations asking listeners 'If not me, who? If not now, when?'."
      }
    ],
    transcript: "Distinguished guests, today we are launching a campaign called HeForShe. I am reaching out to you because I need your help. We want to end gender inequality, and to do that, we need everyone to be involved. This is the first campaign of its kind at the UN. We want to try and mobilize as many men and boys as possible to be advocates for change..."
  },
  {
    id: "pod-2",
    title: "Tom Holland Interview: Spider-Man Set Stories & Accent Mastery",
    channel: "GQ Celebrity Interviews",
    category: "Celebrity Interview",
    accent: "British English",
    difficulty: "Band 7.5-8.0",
    duration: "14:20",
    youtubeId: "8S0FDjFBj8o",
    thumbnail: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80",
    description: "British actor Tom Holland shares funny film set anecdotes, how he disguised his native London accent for American superhero roles, and physical training challenges.",
    keyTakeaways: [
      "Spotting speech reductions and connected speech in casual London English.",
      "Analyzing accent shifting between American RP and British dialects.",
      "Understanding idiomatic expressions used in film production."
    ],
    vocabulary: [
      { word: "Improvise", phonetic: "/ˈɪm.prə.vaɪz/", definition: "Create and perform spontaneously without preparation.", example: "The director encouraged Tom to improvise during the comedic scenes." },
      { word: "Intensive", phonetic: "/ɪnˈten.sɪv/", definition: "Concentrated on a single area or subject or into a short time.", example: "He underwent three months of intensive acrobatics training." }
    ],
    questions: [
      {
        id: "q1",
        question: "How did Tom Holland practice his American accent for film auditions?",
        options: [
          "By listening strictly to formal radio news broadcasts",
          "By attending an American high school incognito for a short period",
          "By hiring three voice coaches simultaneously",
          "By avoiding speaking to his family"
        ],
        correctIndex: 1,
        explanation: "Tom spent time inside an American high school in New York under a pseudonym to absorb authentic student slang and rhythm."
      }
    ],
    transcript: "Welcome back to GQ! Today I'm answering burning questions from fans on the internet. First question: how did you get rid of your accent? Well, it wasn't easy..."
  },
  {
    id: "pod-3",
    title: "Benedict Cumberbatch: Voice Acting, Shakespeare & Film Craft",
    channel: "BAFTA Guru & Speeches",
    category: "Celebrity Interview",
    accent: "British English",
    difficulty: "Band 8.5-9.0",
    duration: "16:45",
    youtubeId: "g4M-hT6o6-w",
    thumbnail: "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=800&q=80",
    description: "Acclaimed actor Benedict Cumberbatch reflects on classical theatrical training, vocal resonance, character immersion, and performing complex monologues.",
    keyTakeaways: [
      "Mastering Received Pronunciation (RP) clarity and formal lexicon.",
      "Observing breath control and rhythmic cadence in dramatic delivery.",
      "Advanced vocabulary regarding literary arts and stage performance."
    ],
    vocabulary: [
      { word: "Articulate", phonetic: "/ɑːˈtɪk.jə.lət/", definition: "Having or showing the ability to speak fluently and coherently.", example: "He is exceptionally articulate when describing character psychology." },
      { word: "Resonance", phonetic: "/ˈrez.ən.əns/", definition: "The quality in a sound of being deep, full, and reverberating.", example: "Vocal resonance gives Shakespearean lines power on stage." }
    ],
    questions: [
      {
        id: "q1",
        question: "What advice does Benedict Cumberbatch offer regarding character preparation?",
        options: [
          "Memorize lines without thinking about emotion",
          "Deeply investigate historical background and physical posture",
          "Rely entirely on director instructions on set",
          "Avoid reading classical literature"
        ],
        correctIndex: 1,
        explanation: "He emphasizes researching character motivations and physical nuances long before stepping onto the set."
      }
    ],
    transcript: "Acting is at its heart a discipline of empathy. When you step into the shoes of another human being, you set aside your own ego..."
  },
  {
    id: "pod-4",
    title: "Anne Hathaway: Overcoming Public Criticism & Hollywood Career",
    channel: "The Tonight Show & Interviews",
    category: "Celebrity Interview",
    accent: "American English",
    difficulty: "Band 8.0-8.5",
    duration: "12:50",
    youtubeId: "p3S48T3Xh3Y",
    thumbnail: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
    description: "Academy Award winner Anne Hathaway speaks candidly about navigating media scrutiny, growing resilience, and finding creative freedom in film roles.",
    keyTakeaways: [
      "Observing natural American intonation and emotional expressiveness.",
      "Understanding media commentary vocabulary.",
      "Practicing listening to high-speed conversational stories."
    ],
    vocabulary: [
      { word: "Resilience", phonetic: "/rɪˈzɪl.jəns/", definition: "Capacity to recover quickly from psychological stress or adversity.", example: "Building resilience helped her thrive despite public criticism." },
      { word: "Scrutiny", phonetic: "/ˈskruː.tɪ.ni/", definition: "Critical observation or examination.", example: "Public figures often live under intense media scrutiny." }
    ],
    questions: [
      {
        id: "q1",
        question: "What lesson did Anne Hathaway take away from early media pressure?",
        options: [
          "To stop acting completely",
          "That self-validation matters far more than public consensus",
          "To move to another country",
          "To avoid giving live press interviews"
        ],
        correctIndex: 1,
        explanation: "She highlights how learning not to internalize external opinions unlocked personal peace and artistic confidence."
      }
    ],
    transcript: "When you are young in this business, you think everyone's opinion defines who you are. It takes time to realize that your worth comes from within..."
  },
  {
    id: "pod-5",
    title: "Robert Downey Jr.: Reinvention, Iron Man & The Art of Acting",
    channel: "Howard Stern & Celebrity Clips",
    category: "Celebrity Interview",
    accent: "American English",
    difficulty: "Band 8.0-8.5",
    duration: "15:30",
    youtubeId: "_QdPW8JrYzQ",
    thumbnail: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
    description: "Robert Downey Jr. discusses personal transformation, comedic timing, playing Tony Stark for over a decade, and his passion for green technology investments.",
    keyTakeaways: [
      "Deciphering rapid-fire witty humor and figurative metaphors.",
      "Recognizing turn-taking and playful interruptions in podcasts.",
      "Vocabulary relating to personal development and environmental ventures."
    ],
    vocabulary: [
      { word: "Redemption", phonetic: "/rɪˈdemp.ʃən/", definition: "The action of saving or being saved from error or evil.", example: "His career trajectory is widely regarded as a story of redemption." },
      { word: "Charismatic", phonetic: "/ˌkær.ɪzˈmæt.ɪk/", definition: "Exercising a compelling charm which inspires devotion.", example: "His charismatic dialogue captivated Marvel audiences globally." }
    ],
    questions: [
      {
        id: "q1",
        question: "What key factor does RDJ attribute to the success of the first Iron Man film?",
        options: [
          "An immense CGI budget",
          "Collaborative improvisation between the cast and director Jon Favreau",
          "Strict adherence to comic book pages without changes",
          "A multi-million dollar marketing campaign"
        ],
        correctIndex: 1,
        explanation: "He notes that many iconic scenes were refined organically through on-set improvisations."
      }
    ],
    transcript: "We didn't know if anyone would care about Iron Man in 2008. We were working out of a warehouse, writing lines on coffee napkins..."
  },
  {
    id: "pod-6",
    title: "Keanu Reeves: Philosophy, Generosity & John Wick Stunt Training",
    channel: "The Late Show & Interviews",
    category: "Celebrity Interview",
    accent: "American English",
    difficulty: "Band 7.5-8.0",
    duration: "13:40",
    youtubeId: "fLJsdqxnZb0",
    thumbnail: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=800&q=80",
    description: "Hollywood legend Keanu Reeves shares insightful thoughts on mortality, physical martial arts training for John Wick, and why he remains humble.",
    keyTakeaways: [
      "Listening to slow, deliberate, thoughtful speech patterns.",
      "Analyzing philosophical reflections in standard conversational English.",
      "Vocabulary regarding martial discipline and personal humility."
    ],
    vocabulary: [
      { word: "Humility", phonetic: "/hjuːˈmɪl.ə.ti/", definition: "A modest or low view of one's own importance.", example: "Despite massive fame, Keanu is renowned for genuine humility." },
      { word: "Choreography", phonetic: "/ˌkɒr.iˈɒɡ.rə.fi/", definition: "The sequence of steps and movements in dance or stunt performance.", example: "The action choreography required eight months of daily practice." }
    ],
    questions: [
      {
        id: "q1",
        question: "When asked what happens after we die, what was Keanu's famous response?",
        options: [
          "He launched into a complex scientific lecture",
          "He said, 'I know that the ones who love us will miss us.'",
          "He declined to answer the question",
          "He joked about movie sequels"
        ],
        correctIndex: 1,
        explanation: "Keanu's profoundly simple and touching answer went viral for its genuine warmth."
      }
    ],
    transcript: "You know, when you do action movies, you're trying to tell a story through physical movement. It's dance, really..."
  },
  {
    id: "pod-7",
    title: "Zendaya Interview: From Disney Child Star to Dune & Euphoria",
    channel: "Vogue 73 Questions & GQ",
    category: "Celebrity Interview",
    accent: "American English",
    difficulty: "Band 7.5-8.0",
    duration: "11:10",
    youtubeId: "zIW4oo-4L98",
    thumbnail: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80",
    description: "Zendaya discusses creative producing, fashion design, navigating young fame, and working alongside auteur film directors.",
    keyTakeaways: [
      "Fast-paced conversational rhythm typical of young American pop culture.",
      "Vocabulary on creative direction, fashion curation, and performance.",
      "Understanding informal idioms in rapid Q&A formats."
    ],
    vocabulary: [
      { word: "Auteur", phonetic: "/əʊˈtɜːr/", definition: "A filmmaker whose personal influence and artistic control over a movie are so great that the filmmaker is regarded as the author.", example: "Working with auteur directors allowed her to stretch as an actress." },
      { word: "Authenticity", phonetic: "/ˌɔː.θenˈtɪs.ə.ti/", definition: "The quality of being authentic or genuine.", example: "Audience members resonate with her commitment to authenticity." }
    ],
    questions: [
      {
        id: "q1",
        question: "What field does Zendaya express strong interest in exploring alongside acting?",
        options: [
          "Professional sports coaching",
          "Directing and producing feature films",
          "Becoming a full-time university lecturer",
          "Architectural engineering"
        ],
        correctIndex: 1,
        explanation: "Zendaya highlights her goal to step behind the camera as a film director and producer."
      }
    ],
    transcript: "I've always loved telling stories. Being in front of the camera is wonderful, but learning how to build a world from behind the lens is my ultimate dream..."
  },
  {
    id: "pod-8",
    title: "Cillian Murphy: Oppenheimer, Peaky Blinders & Acting Isolation",
    channel: "BBC Radio 4 & Film Interviews",
    category: "Celebrity Interview",
    accent: "International Blend",
    difficulty: "Band 8.0-8.5",
    duration: "15:15",
    youtubeId: "m3A3xZ8eS4U",
    thumbnail: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=80",
    description: "Irish actor Cillian Murphy speaks about preparing for the role of J. Robert Oppenheimer, working with Christopher Nolan, and avoiding celebrity lifestyle noise.",
    keyTakeaways: [
      "Listening to soft Irish English intonation and deliberate phrasing.",
      "Analyzing historical biopic preparation and physical transformation.",
      "Vocabulary regarding nuclear physics history and theatrical solitude."
    ],
    vocabulary: [
      { word: "Enigmatic", phonetic: "/ˌen.ɪɡˈmæt.ɪk/", definition: "Difficult to understand or interpret; mysterious.", example: "Oppenheimer was an intensely enigmatic figure in American history." },
      { word: "Quietude", phonetic: "/ˈkwaɪ.ə.tʃuːd/", definition: "A state of stillness, calmness, and quiet in life.", example: "Cillian prefers living in quietude far away from Hollywood events." }
    ],
    questions: [
      {
        id: "q1",
        question: "Why does Cillian Murphy prefer living in Ireland rather than Los Angeles?",
        options: [
          "Due to strict film studio contracts",
          "To maintain a normal family life removed from red carpet publicity",
          "Because he dislikes traveling by airplane",
          "To pursue a career in professional soccer"
        ],
        correctIndex: 1,
        explanation: "He values keeping his private family life grounded away from constant media spotlight."
      }
    ],
    transcript: "When Christopher Nolan calls you to play Oppenheimer, you don't hesitate. You take a deep breath and start reading six-hundred-page biographies..."
  },
  {
    id: "pod-9",
    title: "Margot Robbie: Producing Barbie, Hollywood Studios & Acting",
    channel: "Variety Actors on Actors",
    category: "Celebrity Interview",
    accent: "Australian English",
    difficulty: "Band 8.0-8.5",
    duration: "16:10",
    youtubeId: "Y8Tko2YC5hA",
    thumbnail: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
    description: "Australian actress and producer Margot Robbie breaks down launching her production company LuckyChap, pitching Barbie to Warner Bros, and supporting female directors.",
    keyTakeaways: [
      "Distinctive Australian English vowel shifts and energetic delivery.",
      "Understanding film industry financing and executive pitching.",
      "Vocabulary regarding cinema distribution and creative leadership."
    ],
    vocabulary: [
      { word: "Entrepreneurial", phonetic: "/ˌɒn.trə.prəˈnɜː.ri.əl/", definition: "Characterized by the taking of financial risks in the hope of profit.", example: "Her entrepreneurial vision led her to found a top production company." },
      { word: "Subvert", phonetic: "/səbˈvɜːt/", definition: "Undermine the power and authority of an established system or expectation.", example: "The movie subverts traditional pop-culture tropes in clever ways." }
    ],
    questions: [
      {
        id: "q1",
        question: "What core objective motivated Margot Robbie to co-found LuckyChap Entertainment?",
        options: [
          "To secure higher acting salaries for herself",
          "To champion female-driven stories and emerging female directors",
          "To produce low-budget horror movies exclusively",
          "To avoid working with major Hollywood studios"
        ],
        correctIndex: 1,
        explanation: "LuckyChap was created to provide opportunities and backing for women writers and filmmakers."
      }
    ],
    transcript: "When we pitched Barbie to the studio heads, we told them it would be a billion-dollar cultural event if they gave Greta Gerwig complete artistic freedom..."
  },
  {
    id: "pod-10",
    title: "Taylor Swift: NYU Commencement Address & Creative Songwriting",
    channel: "English Speeches & NYU",
    category: "Celebrity Interview",
    accent: "American English",
    difficulty: "Band 7.5-8.0",
    duration: "18:20",
    youtubeId: "1m2U_J8i_q8",
    thumbnail: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80",
    description: "Global music icon Taylor Swift delivers her Honorary Doctorate address at New York University, offering life lessons on resilience, cringing at past mistakes, and artistic evolution.",
    keyTakeaways: [
      "Analyzing structured motivational speaking with humor and personal vulnerability.",
      "Clear American pronunciation with rhythmic pauses.",
      "Vocabulary regarding personal growth, self-compassion, and creative discipline."
    ],
    vocabulary: [
      { word: "Unsolicited", phonetic: "/ˌʌn.səˈlɪs.ɪ.tɪd/", definition: "Not asked for; given voluntarily.", example: "I won't give you unsolicited advice, but I will share what worked for me." },
      { word: "Navigating", phonetic: "/ˈnæv.ɪ.ɡeɪ.tɪŋ/", definition: "Planning and directing the route or course of one's life or career.", example: "Navigating early adulthood involves accepting unexpected detours." }
    ],
    questions: [
      {
        id: "q1",
        question: "What perspective does Taylor Swift share about making mistakes in youth?",
        options: [
          "Mistakes should be erased and hidden from memory",
          "Mistakes are inevitable and lead to the best things in life if embraced gracefully",
          "Mistakes prove a person lacks talent",
          "One should never attempt anything risky"
        ],
        correctIndex: 1,
        explanation: "She reassures graduates that missteps are a natural part of growth and often inspire resilience."
      }
    ],
    transcript: "Hi, I'm Taylor. Last time I was in a stadium this size, I was wearing sparkles and high heels. Today I'm wearing a cap and gown..."
  },

  // ================= SCIENCE & TECH (11 - 20) =================
  {
    id: "pod-11",
    title: "BBC 6 Minute English: Artificial Intelligence & Future of Jobs",
    channel: "BBC Learning English",
    category: "Science & Tech",
    accent: "British English",
    difficulty: "Band 6.0-7.0",
    duration: "06:15",
    youtubeId: "g53iZ3E3Jd8",
    thumbnail: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
    description: "Neil and Sam discuss machine learning, generative AI, automated workplaces, and how human workers can adapt to technological transformation.",
    keyTakeaways: [
      "Structured BBC dialogue with target vocabulary definitions.",
      "Intermediate RP British accent clarity.",
      "Useful for IELTS Writing Task 2 essays on technology and employment."
    ],
    vocabulary: [
      { word: "Automation", phonetic: "/ˌɔː.təˈmeɪ.ʃən/", definition: "The use of largely automatic equipment in a system or operation.", example: "Automation is re-shaping traditional logistics and manufacturing." },
      { word: "Redundant", phonetic: "/rɪˈdʌn.dənt/", definition: "No longer needed or useful; superfluous.", example: "Some repetitive administrative roles may become redundant." }
    ],
    questions: [
      {
        id: "q1",
        question: "According to the BBC presenters, what skill remains uniquely human and difficult for AI to replicate?",
        options: [
          "Calculating long math equations",
          "Deep emotional empathy, creative intuition, and complex social negotiation",
          "Storing gigabytes of text data",
          "Typing fast on a keyboard"
        ],
        correctIndex: 1,
        explanation: "The presenters highlight that human soft skills and genuine empathy cannot be easily automated by code."
      }
    ],
    transcript: "Hello and welcome to 6 Minute English from BBC Learning English. Today we are looking at artificial intelligence and what it means for our careers..."
  },
  {
    id: "pod-12",
    title: "Neuroscience of Sleep & Memory - Dr. Matthew Walker TED Podcast",
    channel: "TED Official Podcast",
    category: "Science & Tech",
    accent: "British English",
    difficulty: "Band 8.5-9.0",
    duration: "19:10",
    youtubeId: "p2S-jC-iV3Y",
    thumbnail: "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=800&q=80",
    description: "Sleep scientist Dr. Matthew Walker explains the biological mechanisms of REM sleep, memory consolidation, cardiovascular health, and brain cleansing during deep rest.",
    keyTakeaways: [
      "Academic lecture format matching IELTS Listening Section 4.",
      "Biological processes and neurological terminology.",
      "Analyzing cause-and-effect connectives in medical science."
    ],
    vocabulary: [
      { word: "Consolidation", phonetic: "/kənˌsɒl.ɪˈdeɪ.ʃən/", definition: "The action or process of making something stronger or more solid.", example: "Deep sleep is vital for memory consolidation in the brain." },
      { word: "Cardiovascular", phonetic: "/ˌkɑː.di.əʊˈvæs.kjə.lər/", definition: "Relating to the heart and blood vessels.", example: "Sleep deprivation exerts severe stress on the cardiovascular system." }
    ],
    questions: [
      {
        id: "q1",
        question: "What function does the brain's glymphatic system perform during deep sleep?",
        options: [
          "It produces adrenaline for morning exercise",
          "It washes away toxic metabolic waste products like beta-amyloid protein",
          "It burns calories at twice the waking rate",
          "It stops all electrical activity in the cerebral cortex"
        ],
        correctIndex: 1,
        explanation: "Dr. Walker explains that sleep operates as an automated neurological sanitation system."
      }
    ],
    transcript: "Sleep is your superpower. When you sleep, your brain actively clears away metabolic toxins and rewires memory circuits for the next day..."
  },
  {
    id: "pod-13",
    title: "Quantum Computing Explained by a Physicist - WIRED 5 Levels",
    channel: "WIRED",
    category: "Science & Tech",
    accent: "American English",
    difficulty: "Band 8.5-9.0",
    duration: "18:40",
    youtubeId: "_4xM_o-wX1A",
    thumbnail: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=800&q=80",
    description: "A quantum physicist explains qubits, superposition, and quantum entanglement to five different people: a child, a teenager, an undergrad, a grad student, and an expert.",
    keyTakeaways: [
      "Observing how explanation complexity scales across age levels.",
      "Quantum physics vocabulary and technical analogies.",
      "Practice extracting main concepts from dense scientific discourse."
    ],
    vocabulary: [
      { word: "Superposition", phonetic: "/ˌsuː.pə.pəˈzɪʃ.ən/", definition: "A principle of quantum mechanics where a system can exist in multiple states simultaneously.", example: "A quantum bit can exist in a superposition of zero and one." },
      { word: "Entanglement", phonetic: "/ɪnˈtæŋ.ɡəl.mənt/", definition: "A phenomenon where quantum particles remain connected regardless of distance.", example: "Quantum entanglement enables ultra-secure communication encryption." }
    ],
    questions: [
      {
        id: "q1",
        question: "How does a qubit differ fundamentally from a classical computing bit?",
        options: [
          "Qubits are made of copper wire",
          "A classical bit is strictly 0 or 1, whereas a qubit can represent 0, 1, or any proportion of both simultaneously",
          "Qubits operate without electricity",
          "Qubits can only store text files"
        ],
        correctIndex: 1,
        explanation: "Superposition allows quantum computers to process massive parallel computations exponentially faster."
      }
    ],
    transcript: "Classical computers use bits like light switches—on or off. Quantum mechanics allows particles to be both on and off at the same time..."
  },
  {
    id: "pod-14",
    title: "Deep Ocean Exploration & Alien Sea Life - Dr. Robert Ballard",
    channel: "TED Official Podcast",
    category: "Science & Tech",
    accent: "American English",
    difficulty: "Band 8.0-8.5",
    duration: "17:25",
    youtubeId: "l1sS8Z2yM-Y",
    thumbnail: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80",
    description: "Oceanographer Dr. Robert Ballard, discoverer of the Titanic wreck, presents stunning deep-sea hydrothermal vents, chemosynthetic ecosystems, and underwater mountain ranges.",
    keyTakeaways: [
      "Marine biology and geological science terminology.",
      "Descriptive narrative speech with spatial indicators.",
      "Answering detailed factual items (IELTS Section 4 style)."
    ],
    vocabulary: [
      { word: "Chemosynthesis", phonetic: "/ˌkiː.məʊˈsɪn.θə.sɪs/", definition: "Synthesis of organic compounds by bacteria using energy derived from reactions involving inorganic chemicals.", example: "Hydrothermal vent tubeworms rely on chemosynthesis rather than sunlight." },
      { word: "Abyssal", phonetic: "/əˈbɪs.əl/", definition: "Relating to or denoting the depths or bed of the ocean.", example: "Abyssal plains cover over 50 percent of the Earth's surface." }
    ],
    questions: [
      {
        id: "q1",
        question: "What revolutionary biological discovery was made near deep ocean hydrothermal vents?",
        options: [
          "Life forms thriving completely without sunlight using sulfur-eating bacteria",
          "Underground freshwater rivers beneath the sea bed",
          "Fossilized dinosaur skeletons in pristine condition",
          "Giant ocean plants that produce electricity"
        ],
        correctIndex: 0,
        explanation: "Scientists discovered entire ecosystems powered by chemosynthesis rather than solar photosynthesis."
      }
    ],
    transcript: "We sent our robotic cameras down 10,000 feet into pitch black water. What we found changed biology textbooks forever..."
  },
  {
    id: "pod-15",
    title: "CRISPR Gene Editing & Bioethics - Jennifer Doudna TED Talk",
    channel: "TED Official Podcast",
    category: "Science & Tech",
    accent: "American English",
    difficulty: "Band 8.5-9.0",
    duration: "15:40",
    youtubeId: "3Y1xP7881O0",
    thumbnail: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=800&q=80",
    description: "Nobel laureate Dr. Jennifer Doudna explains how the CRISPR-Cas9 molecular scissors allow precise DNA editing, while raising profound bioethical questions for humanity.",
    keyTakeaways: [
      "Genetics and biotechnology vocabulary.",
      "Analyzing ethical arguments and conditional cause-effect structures.",
      "Academic lecture listening comprehension."
    ],
    vocabulary: [
      { word: "Genome", phonetic: "/ˈdʒiː.nəʊm/", definition: "The complete set of genes or genetic material present in a cell or organism.", example: "CRISPR allows scientists to rewrite specific letters in the human genome." },
      { word: "Therapeutic", phonetic: "/ˌθer.əˈpjuː.tɪk/", definition: "Relating to the healing of disease.", example: "Gene editing holds vast therapeutic potential for genetic blood disorders." }
    ],
    questions: [
      {
        id: "q1",
        question: "How did bacteria originally evolve the CRISPR mechanism naturally?",
        options: [
          "To digest complex plant cellulose",
          "As an adaptive immune system to destroy invading viral DNA",
          "To adapt to freezing arctic ocean water",
          "To generate light in deep caves"
        ],
        correctIndex: 1,
        explanation: "CRISPR originated as a bacterial immune defense mechanism that cuts viral DNA."
      }
    ],
    transcript: "CRISPR technology allows us to make precise edits to the DNA code inside living cells. It originated from a humble bacterial immune defense system..."
  },
  {
    id: "pod-16",
    title: "Robotics Revolution & AI Hardware - Boston Dynamics Engineering",
    channel: "Tech Vision & Engineering",
    category: "Science & Tech",
    accent: "American English",
    difficulty: "Band 8.0-8.5",
    duration: "14:15",
    youtubeId: "u403uGk1x2Y",
    thumbnail: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=800&q=80",
    description: "Robotics engineers demonstrate bipedal humanoid mobility, hydraulic actuators, real-time spatial awareness, and industrial autonomous navigation.",
    keyTakeaways: [
      "Mechanical and electrical engineering vocabulary.",
      "Descriptive technical demonstrations in formal English.",
      "Understanding process diagrams and hardware descriptions."
    ],
    vocabulary: [
      { word: "Kinematics", phonetic: "/ˌkɪn.ɪˈmæt.ɪks/", definition: "The branch of mechanics concerned with the motion of objects without reference to the forces which cause the motion.", example: "Advanced inverse kinematics algorithms allow the robot to maintain balance on ice." },
      { word: "Autonomous", phonetic: "/ɔːˈtɒn.ə.məs/", definition: "Having the freedom to act independently.", example: "Autonomous drones inspect hazardous offshore oil rigs safely." }
    ],
    questions: [
      {
        id: "q1",
        question: "What engineering breakthrough allowed humanoid robots to execute gymnastics flips and jumps?",
        options: [
          "Using lightweight wooden frames",
          "High-torque custom electric actuators paired with real-time balance algorithms",
          "Remote control operators steering every joint via joysticks",
          "Thicker rubber tires on robot feet"
        ],
        correctIndex: 1,
        explanation: "Rapid sensor feedback and custom torque control enable dynamic agile balance."
      }
    ],
    transcript: "Making a robot walk on two legs sounds simple, but maintaining dynamic equilibrium on uneven terrain requires millions of computations per second..."
  },
  {
    id: "pod-17",
    title: "Renewable Fusion Energy & Clean Power - MIT Plasma Science Lab",
    channel: "MIT News & Speeches",
    category: "Science & Tech",
    accent: "American English",
    difficulty: "Band 8.5-9.0",
    duration: "16:30",
    youtubeId: "Yocja_N5s1I",
    thumbnail: "https://images.unsplash.com/photo-1509391365360-2e959784a276?auto=format&fit=crop&w=800&q=80",
    description: "Physicists outline tokamak magnetic confinement reactors, high-temperature superconducting magnets, and how nuclear fusion could deliver limitless zero-carbon electricity.",
    keyTakeaways: [
      "Physics, thermodynamics, and energy grid terminology.",
      "Analyzing long-term scientific solutions to climate change.",
      "High-level IELTS Section 4 lecture practice."
    ],
    vocabulary: [
      { word: "Confinement", phonetic: "/kənˈfaɪn.mənt/", definition: "The action of confining or state of being confined.", example: "Magnetic confinement keeps 100-million-degree plasma away from reactor walls." },
      { word: "Abundant", phonetic: "/əˈbʌn.dənt/", definition: "Existing or available in large quantities; plentiful.", example: "Hydrogen isotopes from seawater provide an abundant fuel source for fusion." }
    ],
    questions: [
      {
        id: "q1",
        question: "Why is nuclear fusion considered superior to nuclear fission for long-term energy?",
        options: [
          "Fusion reactors require no electricity to operate",
          "Fusion produces no long-lived high-level radioactive waste and carries zero risk of meltdowns",
          "Fission is illegal in all countries",
          "Fusion fuel is found inside coal mines"
        ],
        correctIndex: 1,
        explanation: "Fusion combines light hydrogen nuclei without creating long-term toxic nuclear waste."
      }
    ],
    transcript: "Fusion is the reaction that powers the sun and stars. Our goal is to recreate a miniature star inside a magnetic donut right here on Earth..."
  },
  {
    id: "pod-18",
    title: "Microplastics in Ocean Food Chains - Environmental Science Report",
    channel: "National Geographic",
    category: "Science & Tech",
    accent: "International Blend",
    difficulty: "Band 7.5-8.0",
    duration: "11:45",
    youtubeId: "5a2xS12_k1s",
    thumbnail: "https://images.unsplash.com/photo-1621451537084-482c73073a0f?auto=format&fit=crop&w=800&q=80",
    description: "Ecologists track synthetic polymer breakdown in marine environments, bioaccumulation in plankton, and implications for seafood consumer health.",
    keyTakeaways: [
      "Environmental chemistry and aquatic ecology vocabulary.",
      "Understanding scientific research reports and data findings.",
      "Target vocabulary for IELTS environmental writing tasks."
    ],
    vocabulary: [
      { word: "Bioaccumulation", phonetic: "/ˌbaɪ.əʊ.əˌkjuː.mjəˈleɪ.ʃən/", definition: "The accumulation of substances, such as pesticides or chemicals, in an organism.", example: "Toxins experience bioaccumulation as they move up the marine food chain." },
      { word: "Synthetic", phonetic: "/sɪnˈθet.ɪk/", definition: "Made by chemical synthesis, especially to imitate a natural product.", example: "Synthetic micro-fibers from synthetic clothing end up in municipal wastewater." }
    ],
    questions: [
      {
        id: "q1",
        question: "How do microplastics enter microscopic marine plankton at the base of the food web?",
        options: [
          "Plankton mistake plastic particles for natural food debris due to size and algae coating",
          "Microplastics dissolve into oxygen molecules",
          "Plankton synthesize plastics internally",
          "Plankton filter only pure water"
        ],
        correctIndex: 0,
        explanation: "Microscopic plastic fragments coated in organic biofilm trick filter-feeding plankton."
      }
    ],
    transcript: "Every synthetic fleece jacket washed in a washing machine releases thousands of microscopic plastic fibers into the sewage network..."
  },
  {
    id: "pod-19",
    title: "The Human Microbiome & Gut Health - Scientific American",
    channel: "Scientific American",
    category: "Science & Tech",
    accent: "American English",
    difficulty: "Band 8.0-8.5",
    duration: "10:30",
    youtubeId: "0mInJ1U13J8",
    thumbnail: "https://images.unsplash.com/photo-1507413245164-6160d8298b31?auto=format&fit=crop&w=800&q=80",
    description: "Discover how trillions of gut bacteria communicate with the central nervous system via the vagus nerve, influencing mood, immunity, and metabolism.",
    keyTakeaways: [
      "Medical biology, bacteriology, and gastroenterology vocabulary.",
      "Analyzing gut-brain axis scientific research.",
      "Practice taking notes on medical causes and effects."
    ],
    vocabulary: [
      { word: "Microbiota", phonetic: "/ˌmaɪ.krəʊ.baɪˈəʊ.tə/", definition: "The microorganisms of a particular environment or region of the body.", example: "A diverse gut microbiota supports a resilient immune system." },
      { word: "Metabolic", phonetic: "/ˌmet.əˈbɒl.ɪk/", definition: "Relating to or deriving from the metabolism of a living organism.", example: "Short-chain fatty acids produced by gut microbes regulate metabolic health." }
    ],
    questions: [
      {
        id: "q1",
        question: "What biological pathway serves as the primary physical superhighway between gut microbes and the brain?",
        options: [
          "The optic nerve",
          "The vagus nerve",
          "The auditory canal",
          "Skeletal muscle tissue"
        ],
        correctIndex: 1,
        explanation: "The vagus nerve directly transmits biochemical signals from the gut lining up to the brainstem."
      }
    ],
    transcript: "Your gut contains over one hundred trillion microorganisms. They don't just digest dietary fiber; they manufacture neuro-transmitters like serotonin..."
  },
  {
    id: "pod-20",
    title: "Space Exploration & James Webb Telescope Discoveries - NASA",
    channel: "NASA Official & Astronomy",
    category: "Science & Tech",
    accent: "American English",
    difficulty: "Band 8.0-8.5",
    duration: "15:20",
    youtubeId: "v3pYRn5j73I",
    thumbnail: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80",
    description: "Astrophysicists present infrared imagery capturing the earliest galaxies formed after the Big Bang, exoplanet atmospheric spectra, and stellar nurseries.",
    keyTakeaways: [
      "Astronomy, optics, and cosmology terminology.",
      "Describing visual spatial data and astronomical scales.",
      "High-yield vocabulary for academic science passages."
    ],
    vocabulary: [
      { word: "Infrared", phonetic: "/ˌɪn.frəˈred/", definition: "Electromagnetic radiation with wavelengths longer than visible light.", example: "The Webb telescope uses infrared optics to peer through dense cosmic dust." },
      { word: "Exoplanet", phonetic: "/ˈek.səʊˌplæn.ɪt/", definition: "A planet that orbits a star outside the solar system.", example: "Spectroscopy revealed water vapor in the atmosphere of a distant exoplanet." }
    ],
    questions: [
      {
        id: "q1",
        question: "Why was the James Webb Space Telescope designed to detect infrared light rather than visible light?",
        options: [
          "Infrared mirrors are cheaper to manufacture",
          "Light from the earliest distant galaxies has been redshifted into the infrared spectrum by cosmic expansion",
          "Infrared light is brighter in dark rooms",
          "Visible light cannot travel through outer space"
        ],
        correctIndex: 1,
        explanation: "Cosmological expansion stretches light waves into infrared wavelengths over billions of light years."
      }
    ],
    transcript: "When we unfolded Webb's golden sunshield one million miles from Earth, we opened a new eye onto the ancient universe..."
  },

  // ================= CULTURE & SOCIETY (21 - 30) =================
  {
    id: "pod-21",
    title: "Sir Ken Robinson: Do Schools Kill Creativity? (TED Talk Podcast)",
    channel: "TED Official Podcast",
    category: "Culture & Society",
    accent: "British English",
    difficulty: "Band 8.5-9.0",
    duration: "19:24",
    youtubeId: "iG9CE55wbtY",
    thumbnail: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=800&q=80",
    description: "Sir Ken Robinson makes an entertaining and profoundly moving case for creating an education system that nurtures rather than undermines creativity.",
    keyTakeaways: [
      "Mastering witty academic humor and rapid idiomatic transitions.",
      "Understanding narrative storytelling in educational lectures.",
      "Analyzing pitch, stress, and intonation in formal public discourse."
    ],
    vocabulary: [
      { word: "Hierarchy", phonetic: "/ˈhaɪə.rɑː.ki/", definition: "A system in which members are ranked according to relative status.", example: "There is a strict hierarchy of subjects in traditional education systems." },
      { word: "Stigmatize", phonetic: "/ˈstɪɡ.mə.taɪz/", definition: "Describe or regard as worthy of disgrace or disapproval.", example: "Mistakes are heavily stigmatized in modern school testing." }
    ],
    questions: [
      {
        id: "q1",
        question: "What is Sir Ken Robinson's central argument regarding errors and creativity?",
        options: [
          "Students should never make mistakes in academic exams",
          "If you are not prepared to be wrong, you will never come up with anything original",
          "Errors are indicative of poor teaching methodology",
          "Schools should eliminate art and music from the curriculum"
        ],
        correctIndex: 1,
        explanation: "Robinson stresses that kids are naturally willing to take chances and be wrong, whereas traditional schooling educates them out of creative risk-taking."
      }
    ],
    transcript: "Good morning. How are you? It's been great, hasn't it? I've been blown away by the whole thing. There have been three themes running through the conference..."
  },
  {
    id: "pod-22",
    title: "The Power of Introverts in a World That Can't Stop Talking - Susan Cain",
    channel: "TED Official Podcast",
    category: "Culture & Society",
    accent: "American English",
    difficulty: "Band 8.0-8.5",
    duration: "19:04",
    youtubeId: "c0KYU2j0TM4",
    thumbnail: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=800&q=80",
    description: "Author Susan Cain argues passionately that society dramatically undervalues introverted minds, advocating for quieter environments in schools and workplaces.",
    keyTakeaways: [
      "Mastering persuasive thesis statements and rhetorical narrative arcs.",
      "Psychology and sociology vocabulary.",
      "Clear articulation with balanced pauses and emphasis."
    ],
    vocabulary: [
      { word: "Introversion", phonetic: "/ˌɪn.trəˈvɜː.ʃən/", definition: "The state of being predominantly interested in one's own mental self.", example: "Introversion is often confused with social anxiety, though they are distinct concepts." },
      { word: "Solitude", phonetic: "/ˈsɒl.ɪ.tʃuːd/", definition: "The state or situation of being alone.", example: "Solitude is essential for deep creative work." }
    ],
    questions: [
      {
        id: "q1",
        question: "According to Susan Cain, how do open-plan office layouts affect introverted workers?",
        options: [
          "They dramatically boost creative output for everyone",
          "They create constant over-stimulation, lowering focus and original deep thought",
          "They encourage quiet meditation sessions",
          "They have zero impact on human psychology"
        ],
        correctIndex: 1,
        explanation: "Susan Cain shows that solitude is often a crucial ingredient for deep creative focus."
      }
    ],
    transcript: "When I was nine years old, I went to summer camp for the first time. And my mother packed me a suitcase full of books..."
  },
  {
    id: "pod-23",
    title: "Minimalism: Less Is Now - Living a Purposeful Life",
    channel: "The Minimalists & Documentary",
    category: "Culture & Society",
    accent: "American English",
    difficulty: "Band 7.5-8.0",
    duration: "14:10",
    youtubeId: "L3oO-s8o0w0",
    thumbnail: "https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=800&q=80",
    description: "Joshua Fields Millburn and Ryan Nicodemus share how rejecting hyper-consumerism and decluttering physical spaces unlocked mental clarity and freedom.",
    keyTakeaways: [
      "Sociological critiques of modern consumer culture.",
      "Vocabulary regarding lifestyle design, intentionality, and mental health.",
      "Conversational English dialogue with emotional depth."
    ],
    vocabulary: [
      { word: "Consumerism", phonetic: "/kənˈsjuː.mə.rɪz.əm/", definition: "The protection or promotion of the interests of consumers or inclination to buy goods.", example: "Hyper-consumerism encourages people to buy items they do not need." },
      { word: "Intentionality", phonetic: "/ɪnˌten.ʃəˈnæl.ə.ti/", definition: "The fact of being deliberate or done on purpose.", example: "Living with intentionality means prioritizing relationships over possessions." }
    ],
    questions: [
      {
        id: "q1",
        question: "What core philosophy defines the Minimalist movement?",
        options: [
          "Throwing away all money immediately",
          "Love people and use things, because the opposite never works",
          "Moving into isolated wilderness cabins permanently",
          "Refusing to wear modern clothes"
        ],
        correctIndex: 1,
        explanation: "The speakers emphasize using material items as tools while reserving deep value for human connections."
      }
    ],
    transcript: "Imagine a life with less—less stuff, less stress, less debt, less discontent. A life with more time, more meaningful relationships..."
  },
  {
    id: "pod-24",
    title: "The Art & Philosophy of Stoicism - Ryan Holiday",
    channel: "Daily Stoic & Speeches",
    category: "Culture & Society",
    accent: "American English",
    difficulty: "Band 8.0-8.5",
    duration: "15:45",
    youtubeId: "5NvM_xXq0R8",
    thumbnail: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80",
    description: "Author Ryan Holiday breaks down ancient Greco-Roman philosophy from Marcus Aurelius and Seneca, applying emotional control and virtue ethics to modern stress.",
    keyTakeaways: [
      "Classical philosophy and mental resilience vocabulary.",
      "Persuasive speech patterns with historical quotations.",
      "Useful for IELTS Speaking Part 3 abstract discussions."
    ],
    vocabulary: [
      { word: "Dichotomy", phonetic: "/daɪˈkɒt.ə.mi/", definition: "A division or contrast between two things that are represented as being opposed.", example: "The dichotomy of control separates what is up to us from what is not." },
      { word: "Equanimity", phonetic: "/ˌek.wəˈnɪm.ə.ti/", definition: "Mental calmness, composure, and evenness of temper, especially in a difficult situation.", example: "Stoicism trains the mind to maintain equanimity under chaos." }
    ],
    questions: [
      {
        id: "q1",
        question: "What is the Stoic 'Dichotomy of Control'?",
        options: [
          "Distinguishing between physical health and mental health",
          "Sorting things into what is within our direct control (our actions, thoughts) and what is outside our control (external events)",
          "Controlling other people's choices in business",
          "Dividing time strictly between work and sleep"
        ],
        correctIndex: 1,
        explanation: "Epictetus taught that peace comes from focusing energy solely on internal choices rather than uncontrollable external circumstances."
      }
    ],
    transcript: "You don't control the world around you, but you always control how you respond. That single insight is the bedrock of Stoic wisdom..."
  },
  {
    id: "pod-25",
    title: "Digital Nomad Life & Remote Work Globalization - DW Documentary",
    channel: "DW Documentary",
    category: "Culture & Society",
    accent: "International Blend",
    difficulty: "Band 7.5-8.0",
    duration: "17:30",
    youtubeId: "9bZkp7q19f0",
    thumbnail: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80",
    description: "Investigating how remote tech workers leverage location independence, foreign tax visas, housing affordability shifts, and local community impacts in Southeast Asia and Southern Europe.",
    keyTakeaways: [
      "Economic geography and global sociology vocabulary.",
      "Analyzing pros and cons of remote work migration.",
      "Documentary listening with multi-country speaker accents."
    ],
    vocabulary: [
      { word: "Gentrification", phonetic: "/ˌdʒen.trɪ.fɪˈkeɪ.ʃən/", definition: "The process of changing the character of a neighborhood through the influx of more affluent residents.", example: "High concentrations of digital nomads can accelerate neighborhood gentrification." },
      { word: "Nomadic", phonetic: "/nəʊˈmæd.ɪk/", definition: "Living the life of a nomad; wandering.", example: "A nomadic lifestyle requires flexible travel logistics and remote income." }
    ],
    questions: [
      {
        id: "q1",
        question: "What local economic challenge can arise in popular nomad destinations like Bali or Lisbon?",
        options: [
          "Complete closure of international airports",
          "Rising rent costs making housing less affordable for local long-term residents",
          "A shortage of mobile internet towers",
          "Overproduction of traditional handicrafts"
        ],
        correctIndex: 1,
        explanation: "DW reports that foreign purchasing power often drives up local property lease rates."
      }
    ],
    transcript: "Equipped with a laptop and a fast Wi-Fi connection, millions of workers have abandoned traditional offices to work from tropical beaches..."
  },
  {
    id: "pod-26",
    title: "Fast Fashion Environmental Impact & Textile Recycling - DW",
    channel: "DW Planet A",
    category: "Culture & Society",
    accent: "International Blend",
    difficulty: "Band 7.5-8.0",
    duration: "13:40",
    youtubeId: "2Xv_E6N4dO4",
    thumbnail: "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=800&q=80",
    description: "Uncovering the global textile waste crisis, synthetic polyester pollution, water consumption in cotton farming, and circular economy solutions.",
    keyTakeaways: [
      "Environmental sustainability and manufacturing vocabulary.",
      "Understanding cause-effect arguments in ecological reports.",
      "Essential vocabulary for IELTS essay writing on pollution."
    ],
    vocabulary: [
      { word: "Obsolescence", phonetic: "/ˌɒb.səˈles.əns/", definition: "The process of becoming obsolete or outdated.", example: "Planned obsolescence in clothing leads to rapid landfill buildup." },
      { word: "Circular Economy", phonetic: "/ˈsɜː.kjə.lər iˈkɒn.ə.mi/", definition: "An economic system aimed at eliminating waste and the continual use of resources.", example: "A circular economy reclaims post-consumer garments into new yarn." }
    ],
    questions: [
      {
        id: "q1",
        question: "Why is synthetic polyester particularly damaging to aquatic ecosystems when discarded?",
        options: [
          "It dissolves instantly into toxic gas",
          "It takes hundreds of years to biodegrade and sheds micro-fibers during washing",
          "It attracts sharks to coastal beaches",
          "It consumes heavy rainwater"
        ],
        correctIndex: 1,
        explanation: "Polyester is a petroleum-derived plastic that persists indefinitely in marine environments."
      }
    ],
    transcript: "Every second, the equivalent of one garbage truck full of clothes is burned or dumped in a landfill somewhere on Earth..."
  },
  {
    id: "pod-27",
    title: "Vox Explainers: How Cities Are Designed for People, Not Cars",
    channel: "Vox Media",
    category: "Culture & Society",
    accent: "American English",
    difficulty: "Band 7.5-8.0",
    duration: "10:45",
    youtubeId: "NX_280iG0i4",
    thumbnail: "https://images.unsplash.com/photo-1477959858617-67f30ac4ce78?auto=format&fit=crop&w=800&q=80",
    description: "An investigative mini-podcast looking at urban planning, pedestrianized city centers, cycling infrastructure, and transit design in European capitals.",
    keyTakeaways: [
      "Urban planning and infrastructure vocabulary.",
      "Analyzing urban statistics and comparative transport maps.",
      "Relevant for IELTS urban development essays."
    ],
    vocabulary: [
      { word: "Pedestrianized", phonetic: "/pəˈdes.tri.ə.naɪzd/", definition: "Converted into an area for the use of pedestrians only.", example: "Pedestrianized streets boost foot traffic for local businesses." },
      { word: "Infrastructure", phonetic: "/ˈɪn.frəˌstrʌk.tʃər/", definition: "Basic physical structures needed for operation of a society.", example: "Investing in cycling infrastructure reduces urban carbon emissions." }
    ],
    questions: [
      {
        id: "q1",
        question: "What transformation occurred in Amsterdam during the 1970s?",
        options: [
          "They demolished all canals to build highways",
          "A civic movement shifted city policy from car priority to protected cycling networks",
          "Private vehicle ownership was banned completely by law",
          "Subways replaced all bus transportation"
        ],
        correctIndex: 1,
        explanation: "Vox details how public protests and urban policy shifts transformed Dutch cities into bicycle havens."
      }
    ],
    transcript: "If you walk through the streets of Copenhagen or Amsterdam today, you'll notice something striking: bicycles outnumber cars..."
  },
  {
    id: "pod-28",
    title: "Preservation of Endangered Languages & Indigenous Heritage - UNESCO",
    channel: "UNESCO & Cultural Studies",
    category: "Culture & Society",
    accent: "British English",
    difficulty: "Band 8.0-8.5",
    duration: "14:20",
    youtubeId: "sZ5x_P_9k9U",
    thumbnail: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80",
    description: "Linguists report on the rapid extinction of regional indigenous languages, digital archive preservation efforts, and oral storytelling traditions.",
    keyTakeaways: [
      "Linguistics, anthropology, and cultural heritage vocabulary.",
      "Understanding academic research arguments on language vitality.",
      "IELTS Reading & Listening topic coverage."
    ],
    vocabulary: [
      { word: "Linguistic", phonetic: "/lɪŋˈɡwɪs.tɪk/", definition: "Relating to language or linguistics.", example: "Linguistic diversity reflects thousands of years of human cultural evolution." },
      { word: "Revitalization", phonetic: "/riːˌvaɪ.təl.aɪˈzeɪ.ʃən/", definition: "The action of imbuing something with new life and vitality.", example: "Language revitalization programs in schools help young generations speak their mother tongue." }
    ],
    questions: [
      {
        id: "q1",
        question: "What proportion of the world's 7,000 spoken languages are at risk of disappearing by the end of this century?",
        options: [
          "Less than 1 percent",
          "Nearly 50 percent",
          "Exactly 100 percent",
          "About 5 percent"
        ],
        correctIndex: 1,
        explanation: "UNESCO estimates that roughly half of human languages may fall silent without active preservation."
      }
    ],
    transcript: "Every two weeks, a language dies, taking with it an entire universe of oral history, ecological wisdom, and unique poetry..."
  },
  {
    id: "pod-29",
    title: "Luke's English Podcast: British Social Etiquette & Understatement",
    channel: "Luke's English Podcast",
    category: "Culture & Society",
    accent: "British English",
    difficulty: "Band 7.0-8.0",
    duration: "16:20",
    youtubeId: "sZ5x_P_9k9U",
    thumbnail: "https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=800&q=80",
    description: "CELTA-qualified English teacher and comedian Luke Thompson explores British social etiquette, tea culture, understated humor, and polite speech.",
    keyTakeaways: [
      "Natural unscripted British speech with clear teacher explanations.",
      "Understanding cultural understatements (e.g. 'not bad', 'a bit tricky').",
      "Boosting listening stamina for longer conversational podcasts."
    ],
    vocabulary: [
      { word: "Understatement", phonetic: "/ˌʌn.dəˈsteɪt.mənt/", definition: "The presentation of something as being smaller or less important than it actually is.", example: "Calling an Arctic blizzard 'a bit chilly' is a classic British understatement." },
      { word: "Etiquette", phonetic: "/ˈet.ɪ.ket/", definition: "The customary code of polite behavior in society.", example: "Queueing patiently is considered essential social etiquette in the UK." }
    ],
    questions: [
      {
        id: "q1",
        question: "What does Luke identify as a core characteristic of British polite conversation?",
        options: [
          "Direct loud confrontation",
          "Heavy use of understatement, self-deprecating humor, and queueing respect",
          "Refusing to talk about the weather",
          "Speaking at ultra-fast speeds exclusively"
        ],
        correctIndex: 1,
        explanation: "Luke explains that subtlety and modesty play central roles in everyday British communication."
      }
    ],
    transcript: "Hello listeners and welcome back to Luke's English Podcast. In today's episode, we're taking a deep dive into British culture..."
  },
  {
    id: "pod-30",
    title: "The Evolution of Cinema & Sound Engineering - Film History",
    channel: "Filmmaker IQ",
    category: "Culture & Society",
    accent: "American English",
    difficulty: "Band 8.0-8.5",
    duration: "18:10",
    youtubeId: "m1S0_U3eE2o",
    thumbnail: "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=800&q=80",
    description: "Tracing silent film projection, the 1927 transition to synchronized sound 'talkies', multi-track stereo sound, and Dolby Atmos spatial audio.",
    keyTakeaways: [
      "Film history and acoustic engineering vocabulary.",
      "Timeline transition markers in historical lectures.",
      "High-yield academic audio listening."
    ],
    vocabulary: [
      { word: "Synchronized", phonetic: "/ˈsɪŋ.krə.naɪzd/", definition: "Occurring at the same time or operating at the same rate.", example: "The Jazz Singer in 1927 revolutionized movies with synchronized vocal sound." },
      { word: "Spatial", phonetic: "/ˈspeɪ.ʃəl/", definition: "Relating to or occupying space.", example: "Spatial audio allows sound designers to place whispers anywhere around the audience." }
    ],
    questions: [
      {
        id: "q1",
        question: "How did early silent film actors initially react to the arrival of sound recording microphones?",
        options: [
          "They celebrated enthusiastically without reservation",
          "Many struggled because voice delivery required subtle acoustic control unlike exaggerated pantomime acting",
          "They refused to act in color movies",
          "They launched immediate sound protests"
        ],
        correctIndex: 1,
        explanation: "Microphones exposed vocal accents and required a shift away from theatrical facial pantomime."
      }
    ],
    transcript: "Before 1927, cinema was a silent art form accompanied by live piano players inside grand movie palaces. Then sound arrived..."
  },

  // ================= BUSINESS & LEADERSHIP (31 - 40) =================
  {
    id: "pod-31",
    title: "Steve Jobs Stanford Commencement Address: How to Live Before You Die",
    channel: "Stanford University",
    category: "Business & Leadership",
    accent: "American English",
    difficulty: "Band 8.0-8.5",
    duration: "15:04",
    youtubeId: "wX78iKhInsc",
    thumbnail: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80",
    description: "Apple co-founder Steve Jobs delivers his iconic address sharing three life stories: connecting the dots, love and loss, and staying hungry, staying foolish.",
    keyTakeaways: [
      "Pristine storytelling structure with narrative hooks.",
      "Rhetorical elegance and memorable motivational phrasing.",
      "Key vocabulary on entrepreneurship, resilience, and mortality."
    ],
    vocabulary: [
      { word: "Calligraphy", phonetic: "/kəˈlɪɡ.rə.fi/", definition: "Decorative handwriting or handwritten lettering.", example: "Taking a calligraphy class inspired the typography on the Macintosh computer." },
      { word: "Intuition", phonetic: "/ˌɪn.tʃuːˈɪʃ.ən/", definition: "The ability to understand something instinctively, without the need for conscious reasoning.", example: "Have the courage to follow your heart and intuition." }
    ],
    questions: [
      {
        id: "q1",
        question: "What lesson did Steve Jobs draw from being fired from Apple in 1985?",
        options: [
          "To never start another company",
          "That the heaviness of being successful was replaced by the lightness of being a beginner again",
          "That college degrees are mandatory for leaders",
          "To avoid working in Silicon Valley"
        ],
        correctIndex: 1,
        explanation: "He described getting fired as a painful blessing that freed him to enter his most creative life phase founding NeXT and Pixar."
      }
    ],
    transcript: "I am honored to be with you today at your commencement from one of the finest universities in the world. Today I want to tell you three stories from my life..."
  },
  {
    id: "pod-32",
    title: "Simon Sinek: Why Good Leaders Make You Feel Safe - TED Talk",
    channel: "TED Official Podcast",
    category: "Business & Leadership",
    accent: "American English",
    difficulty: "Band 8.0-8.5",
    duration: "11:55",
    youtubeId: "8KkKuTCFvzI",
    thumbnail: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=800&q=80",
    description: "Leadership expert Simon Sinek explores how outstanding military commanders and corporate CEOs create a 'Circle of Safety' where trust thrives and fear is eliminated.",
    keyTakeaways: [
      "Corporate management and organizational psychology vocabulary.",
      "Analyzing persuasive military and business analogies.",
      "Clear articulation and rhetorical pausing."
    ],
    vocabulary: [
      { word: "Organizational", phonetic: "/ˌɔː.ɡən.aɪˈzeɪ.ʃən.əl/", definition: "Relating to an organization or its decisions.", example: "Organizational culture determines whether employees take creative risks." },
      { word: "Empowerment", phonetic: "/ɪmˈpaʊə.mənt/", definition: "Authority or power given to someone to do something.", example: "True leadership is about empowering others to succeed." }
    ],
    questions: [
      {
        id: "q1",
        question: "According to Simon Sinek, what happens when leaders prioritize short-term profit over employee safety?",
        options: [
          "Employees work faster without breaks",
          "Internal anxiety grows, causing team members to expend energy protecting themselves from each other rather than external threats",
          "The company automatically wins international awards",
          "Communication improves overnight"
        ],
        correctIndex: 1,
        explanation: "Sinek explains that lacking safety forces employees into defensive politics rather than trust and innovation."
      }
    ],
    transcript: "What makes someone a great leader? In the military, they give medals to people who sacrifice themselves so that others may gain..."
  },
  {
    id: "pod-33",
    title: "The Future of Remote Work & Hybrid Management - Harvard Business Review",
    channel: "HBR IdeaCast",
    category: "Business & Leadership",
    accent: "American English",
    difficulty: "Band 8.0-8.5",
    duration: "16:40",
    youtubeId: "U8aRryy8N1s",
    thumbnail: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80",
    description: "Harvard Business School professors discuss asynchronous workflows, remote performance metrics, avoiding employee burnout, and managing international teams.",
    keyTakeaways: [
      "Corporate management, human resources, and business analytics vocabulary.",
      "Analyzing expert interviews on workplace trends.",
      "High-yield phrasing for IELTS Writing Task 2 business topics."
    ],
    vocabulary: [
      { word: "Asynchronous", phonetic: "/eɪˈsɪŋ.krə.nəs/", definition: "Not occurring at the same time.", example: "Asynchronous communication allows remote workers across different time zones to collaborate efficiently." },
      { word: "Productivity", phonetic: "/ˌprɒd.ʌkˈtɪv.ə.ti/", definition: "The state or quality of being productive.", example: "Measuring output quality rather than seat hours redefines modern productivity." }
    ],
    questions: [
      {
        id: "q1",
        question: "What potential flaw in traditional management is exposed by remote work systems?",
        options: [
          "Over-reliance on written email communication",
          "Confusing presence at a physical desk with actual meaningful job output",
          "Paying employees via electronic bank transfers",
          "Using digital calendar scheduling tools"
        ],
        correctIndex: 1,
        explanation: "HBR experts highlight that managers must measure tangible results rather than physical office attendance."
      }
    ],
    transcript: "Welcome to HBR IdeaCast from Harvard Business Review. Today we are examining how hybrid workplace models are reshaping leadership..."
  },
  {
    id: "pod-34",
    title: "Financial Literacy, Inflation & Wealth Creation - The Diary Of A CEO",
    channel: "DOAC Podcast",
    category: "Business & Leadership",
    accent: "British English",
    difficulty: "Band 7.5-8.0",
    duration: "18:40",
    youtubeId: "rK81uQ_L2aU",
    thumbnail: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=800&q=80",
    description: "Steven Bartlett interviews financial advisors on compound interest, understanding inflation risk, stock market index funds, and building long-term financial security.",
    keyTakeaways: [
      "Finance, macro-economics, and wealth management vocabulary.",
      "Understanding British conversational pacing and Q&A flow.",
      "Useful for business listening comprehension."
    ],
    vocabulary: [
      { word: "Compounding", phonetic: "/kəmˈpaʊn.dɪŋ/", definition: "The process where interest is earned on both the principal and previously earned interest.", example: "Compound interest is often called the eighth wonder of the financial world." },
      { word: "Diversification", phonetic: "/daɪˌvɜː.sɪ.fɪˈkeɪ.ʃən/", definition: "The process of allocating capital in a way that reduces the exposure to any one particular asset.", example: "Portfolio diversification protects investors against market crashes." }
    ],
    questions: [
      {
        id: "q1",
        question: "Why is holding excess cash savings in low-interest bank accounts risky over a decade?",
        options: [
          "Banks will confiscate cash paper notes",
          "Inflation erodes purchasing power over time, meaning cash loses real value every year",
          "Paper money turns fragile",
          "Digital bank servers shut down on weekends"
        ],
        correctIndex: 1,
        explanation: "If inflation rates exceed bank interest rates, idle cash loses purchasing power year after year."
      }
    ],
    transcript: "Welcome back to the podcast. Today we are breaking down a subject that was never taught properly in schools: how money actually works..."
  },
  {
    id: "pod-35",
    title: "Mastering Boardroom Negotiations - BBC Business English",
    channel: "BBC Learning English",
    category: "Business & Leadership",
    accent: "British English",
    difficulty: "Band 7.0-8.0",
    duration: "11:30",
    youtubeId: "7V2Xg5tT3G0",
    thumbnail: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80",
    description: "Learn formal polite phrases for corporate contract negotiations, handling counter-offers, making concessions, and closing win-win deals.",
    keyTakeaways: [
      "Formal corporate diplomacy and agreement phrasing.",
      "Recognizing polite disagreement signals in professional settings.",
      "High utility for IELTS Speaking and business scenarios."
    ],
    vocabulary: [
      { word: "Concession", phonetic: "/kənˈseʃ.ən/", definition: "A thing that is granted, especially in response to demands.", example: "Offering a minor price concession helped secure the contract agreement." },
      { word: "Counteroffer", phonetic: "/ˈkaʊn.tərˌɒf.ər/", definition: "An offer made in response to another.", example: "The client presented a counteroffer proposing extended payment terms." }
    ],
    questions: [
      {
        id: "q1",
        question: "Which phrase is recommended for proposing a compromise during corporate bargaining?",
        options: [
          "Take this price or leave immediately",
          "If you can meet us halfway on delivery timelines, we can consider revising our unit pricing",
          "We refuse to make any adjustments",
          "Let's vote on this tomorrow"
        ],
        correctIndex: 1,
        explanation: "Conditional linkers like 'If you can... then we can...' allow flexible negotiation without losing leverage."
      }
    ],
    transcript: "Welcome to English at Work! Today Anna faces a high-stakes negotiation with international suppliers..."
  },
  {
    id: "pod-36",
    title: "Startup Founders Pitching to Venture Capitalists - Y Combinator",
    channel: "Y Combinator",
    category: "Business & Leadership",
    accent: "American English",
    difficulty: "Band 8.0-8.5",
    duration: "14:50",
    youtubeId: "wX78iKhInsc",
    thumbnail: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=800&q=80",
    description: "Silicon Valley investors critique 2-minute elevator pitches from tech founders, highlighting value propositions, customer acquisition metrics, and total addressable market.",
    keyTakeaways: [
      "Venture capital, startup metrics, and market traction vocabulary.",
      "High-speed persuasive pitching and immediate feedback loops.",
      "Deciphering concise business English."
    ],
    vocabulary: [
      { word: "Monetization", phonetic: "/ˌmʌn.ɪ.taɪˈzeɪ.ʃən/", definition: "The process of converting something into money or revenue.", example: "Their software gained millions of users before launching a monetization model." },
      { word: "Scalability", phonetic: "/ˌskeɪ.ləˈbɪl.ə.ti/", definition: "The capacity to be changed in size or scale easily.", example: "Investors prefer cloud software businesses due to high scalability." }
    ],
    questions: [
      {
        id: "q1",
        question: "What core element must a founder clarify within the first 30 seconds of an elevator pitch?",
        options: [
          "The company's founding date and office street address",
          "The exact customer problem being solved and why the current solution is inadequate",
          "The founder's personal hobbies",
          "The legal firm representing the company"
        ],
        correctIndex: 1,
        explanation: "Y Combinator partners emphasize clearly stating the pain point before discussing technical details."
      }
    ],
    transcript: "If you can't explain what your company does in one clear sentence, investors will assume you don't know either..."
  },
  {
    id: "pod-37",
    title: "Global E-Commerce Logistics & Supply Chain Crises - CNBC Reports",
    channel: "CNBC International",
    category: "Business & Leadership",
    accent: "American English",
    difficulty: "Band 8.0-8.5",
    duration: "13:15",
    youtubeId: "2Xv_E6N4dO4",
    thumbnail: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80",
    description: "Analyzing container shipping bottlenecks, automated fulfillment centers, maritime canal routes, and last-mile delivery economics.",
    keyTakeaways: [
      "International trade, logistics, and freight terminology.",
      "Understanding macro-economic reporting with charts.",
      "IELTS Listening factual data extraction."
    ],
    vocabulary: [
      { word: "Bottleneck", phonetic: "/ˈbɒt.əl.nek/", definition: "A point of congestion in a system that stops or slows progress.", example: "Port congestion created severe supply chain bottlenecks globally." },
      { word: "Fulfillment", phonetic: "/fʊlˈfɪl.mənt/", definition: "The process of storing, packing, and shipping orders to customers.", example: "Robotic fulfillment centers ship customer orders within hours." }
    ],
    questions: [
      {
        id: "q1",
        question: "What role does 'last-mile delivery' play in e-commerce operational costs?",
        options: [
          "It is the cheapest leg of transportation",
          "It accounts for up to 50 percent of total shipping costs due to urban traffic and individual drop-offs",
          "It requires cargo airplanes exclusively",
          "It has been completely eliminated by email"
        ],
        correctIndex: 1,
        explanation: "Delivering individual packages directly to residential doorsteps remains the most expensive phase of shipping."
      }
    ],
    transcript: "Behind every one-click purchase lies a complex global web of container ships, freight trains, and automated warehouses..."
  },
  {
    id: "pod-38",
    title: "Emotional Intelligence in Corporate Leadership - Daniel Goleman",
    channel: "World Economic Forum",
    category: "Business & Leadership",
    accent: "American English",
    difficulty: "Band 8.0-8.5",
    duration: "15:10",
    youtubeId: "8KkKuTCFvzI",
    thumbnail: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80",
    description: "Psychologist Daniel Goleman explains why EQ (self-awareness, self-regulation, empathy, social skills) predicts executive success far better than technical IQ.",
    keyTakeaways: [
      "Psychology and executive performance vocabulary.",
      "Analyzing research findings on leadership effectiveness.",
      "IELTS Speaking Part 3 abstract reasoning practice."
    ],
    vocabulary: [
      { word: "Regulation", phonetic: "/ˌreɡ.jəˈleɪ.ʃən/", definition: "The action or process of managing or controlling a rate or condition.", example: "Emotional self-regulation prevents impulsive reactions under high stress." },
      { word: "Empathy", phonetic: "/ˈem.pə.θi/", definition: "The ability to understand and share the feelings of another.", example: "Empathy allows leaders to understand unstated team concerns." }
    ],
    questions: [
      {
        id: "q1",
        question: "According to Daniel Goleman's research, what distinguishes top-performing executives from average ones?",
        options: [
          "Superior coding abilities",
          "High emotional intelligence competencies like self-awareness and empathy",
          "Working 100 hours per week continuously",
          "Attending more formal meetings"
        ],
        correctIndex: 1,
        explanation: "While technical IQ gets you hired, emotional intelligence determines whether you can inspire and manage teams successfully."
      }
    ],
    transcript: "For decades, business schools assumed IQ was the sole metric of talent. Our research proved that emotional intelligence accounts for nearly ninety percent of executive leadership success..."
  },
  {
    id: "pod-39",
    title: "Brand Storytelling & Consumer Marketing Psychology - Seth Godin",
    channel: "TED Official Podcast",
    category: "Business & Leadership",
    accent: "American English",
    difficulty: "Band 8.0-8.5",
    duration: "17:05",
    youtubeId: "iG9CE55wbtY",
    thumbnail: "https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?auto=format&fit=crop&w=800&q=80",
    description: "Marketing pioneer Seth Godin presents why traditional mass advertising is dead, urging creators to build remarkable products for specific passionate tribes.",
    keyTakeaways: [
      "Marketing, consumer behavior, and branding vocabulary.",
      "Deciphering metaphorical illustrations in business speeches.",
      "Clear, engaging American presentation style."
    ],
    vocabulary: [
      { word: "Remarkable", phonetic: "/rɪˈmɑː.kə.bəl/", definition: "Worthy of attention; striking.", example: "If your product isn't remarkable, it is invisible in a crowded marketplace." },
      { word: "Tribe", phonetic: "/traɪb/", definition: "A group of people linked by social ties and shared interests.", example: "Great brands connect with a dedicated tribe of true fans." }
    ],
    questions: [
      {
        id: "q1",
        question: "What does Seth Godin mean by his 'Purple Cow' marketing concept?",
        options: [
          "Painting farm animals for television commercials",
          "Creating a product that is so intrinsically remarkable that people naturally talk about it",
          "Selling milk products in purple containers",
          "Targeting rural agricultural markets exclusively"
        ],
        correctIndex: 1,
        explanation: "A purple cow stands out instantly in a field of brown cows, symbolizing undeniable uniqueness."
      }
    ],
    transcript: "If you drive past a field of cows, you don't stop because they look like every other cow. But if you saw a purple cow..."
  },
  {
    id: "pod-40",
    title: "Strategic Decision Making in High-Stakes Environments - McKinsey",
    channel: "McKinsey Insights",
    category: "Business & Leadership",
    accent: "International Blend",
    difficulty: "Band 8.5-9.0",
    duration: "16:20",
    youtubeId: "7V2Xg5tT3G0",
    thumbnail: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80",
    description: "Senior management consultants share analytical frameworks for risk mitigation, scenario planning, overcoming cognitive bias, and decisive board execution.",
    keyTakeaways: [
      "Strategic consulting, risk assessment, and decision logic vocabulary.",
      "Listening to structured corporate panel discussions.",
      "IELTS Listening Section 3 and 4 academic skills."
    ],
    vocabulary: [
      { word: "Mitigation", phonetic: "/ˌmɪt.ɪˈɡeɪ.ʃən/", definition: "The action of reducing the severity, seriousness, or painfulness of something.", example: "Effective risk mitigation plans prevent unexpected financial losses." },
      { word: "Scenario", phonetic: "/səˈnɑː.ri.əʊ/", definition: "A written outline of a movie, novel, or possible sequence of future events.", example: "Firms model best-case and worst-case economic scenarios before expanding." }
    ],
    questions: [
      {
        id: "q1",
        question: "What cognitive trap often causes corporate boards to double down on failing projects?",
        options: [
          "The sunk cost fallacy",
          "Reading too many books",
          "Over-funding employee sports clubs",
          "Excessive vacation time"
        ],
        correctIndex: 0,
        explanation: "The sunk cost fallacy tempts leaders to continue wasting resources on a bad decision simply because they have already spent heavily on it."
      }
    ],
    transcript: "Making sound decisions under high uncertainty requires stripping away confirmation bias and stress-testing your core business assumptions..."
  },

  // ================= IELTS ACADEMIC & SPEAKING LABS (41 - 50) =================
  {
    id: "pod-41",
    title: "Academic Lecture: Global Climate Systems & Ocean Currents",
    channel: "IELTS Academic Audio Lab",
    category: "IELTS Academic",
    accent: "British English",
    difficulty: "Band 8.5-9.0",
    duration: "18:15",
    youtubeId: "Zz_pE3K-J20",
    thumbnail: "https://images.unsplash.com/photo-1466611653911-95081537e5b7?auto=format&fit=crop&w=800&q=80",
    description: "A university professor delivers a comprehensive Section 4 style lecture on the Atlantic Meridional Overturning Circulation (AMOC) and thermo-haline salinity density.",
    keyTakeaways: [
      "Exact replication of IELTS Listening Section 4 lecture style.",
      "Oceanography, meteorology, and climate physics vocabulary.",
      "Practice taking linear lecture notes without pauses."
    ],
    vocabulary: [
      { word: "Thermohaline", phonetic: "/ˌθɜː.məʊˈheɪ.laɪn/", definition: "Relating to or denoting ocean currents driven by temperature and salinity gradients.", example: "Thermohaline circulation acts as a global conveyor belt transporting heat." },
      { word: "Gradient", phonetic: "/ˈɡreɪ.di.ənt/", definition: "An increase or decrease in the magnitude of a property observed in passing from one point to another.", example: "The temperature gradient between the equator and poles drives atmospheric winds." }
    ],
    questions: [
      {
        id: "q1",
        question: "What mechanism causes warm surface ocean water to sink as it reaches northern sub-polar latitudes?",
        options: [
          "Water cools down and becomes denser as salt concentration increases through sea ice formation",
          "Underwater earthquakes pull surface water downward",
          "Wind turbines push the ocean water down",
          "Evaporation creates a vacuum at the sea floor"
        ],
        correctIndex: 0,
        explanation: "Colder water combined with higher salt salinity increases water density, causing it to plunge to deep ocean basins."
      }
    ],
    transcript: "Good morning class. Today we will examine the global ocean conveyor belt, known in climate physics as thermohaline circulation..."
  },
  {
    id: "pod-42",
    title: "Section 4 Academic Lecture: Archaeological Discoveries in Ancient Egypt",
    channel: "IELTS Academic Audio Lab",
    category: "IELTS Academic",
    accent: "British English",
    difficulty: "Band 8.0-8.5",
    duration: "16:50",
    youtubeId: "iG9CE55wbtY",
    thumbnail: "https://images.unsplash.com/photo-1503177119275-0aa32b3a9368?auto=format&fit=crop&w=800&q=80",
    description: "An archaeological lecture examining ground-penetrating radar scans, satellite imagery of lost Nile branches, and burial ritual evolution in Old Kingdom dynasties.",
    keyTakeaways: [
      "Archaeology, history, and ancient architecture vocabulary.",
      "Identifying chronological sequence markers.",
      "IELTS Section 4 fill-in-the-blank listening drills."
    ],
    vocabulary: [
      { word: "Hieroglyphic", phonetic: "/ˌhaɪə.rəˈɡlɪf.ɪk/", definition: "Enigmatic or incomprehensible symbols or writing.", example: "Hieroglyphic inscriptions carved into limestone tombs provided calendar records." },
      { word: "Excavation", phonetic: "/ˌeks.kəˈveɪ.ʃən/", definition: "The action of excavating something, especially an archaeological site.", example: "Recent excavations revealed an underground papyrus workshop." }
    ],
    questions: [
      {
        id: "q1",
        question: "How did satellite radar imaging help archaeologists locate previously unknown ancient settlements?",
        options: [
          "By measuring heat from gold artifacts",
          "By detecting subtle soil density variations caused by buried mud-brick walls beneath desert sands",
          "By photographing tourists from space",
          "By reading subterranean water wells"
        ],
        correctIndex: 1,
        explanation: "Satellite synthetic aperture radar can penetrate dry desert sand to map buried ancient city foundations."
      }
    ],
    transcript: "In today's lecture on Near Eastern archaeology, we turn our attention to non-invasive survey techniques utilized in the Nile Delta..."
  },
  {
    id: "pod-43",
    title: "Section 3 University Dialogue: Research Methodology & Survey Design",
    channel: "IELTS Official Prep",
    category: "IELTS Academic",
    accent: "British English",
    difficulty: "Band 7.5-8.0",
    duration: "12:40",
    youtubeId: "1vR_s0Dk1wY",
    thumbnail: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80",
    description: "Two university students consult their academic tutor regarding questionnaire sample size bias, qualitative interviews, and statistical data visualization.",
    keyTakeaways: [
      "Replicating IELTS Section 3 multi-speaker academic discussions.",
      "Recognizing agreement, disagreement, and modification of plans.",
      "Academic research methodology vocabulary."
    ],
    vocabulary: [
      { word: "Methodology", phonetic: "/ˌmeθ.əˈdɒl.ə.dʒi/", definition: "A system of methods used in a particular area of study or activity.", example: "Our research methodology combines quantitative surveys with qualitative focus groups." },
      { word: "Qualitative", phonetic: "/ˈkwɒl.ɪ.tə.tɪv/", definition: "Relating to, measuring, or measured by the quality of something rather than its quantity.", example: "Qualitative data captured rich personal stories from interview participants." }
    ],
    questions: [
      {
        id: "q1",
        question: "Why does Professor Evans advise Sarah and Mark to revise their initial survey questions?",
        options: [
          "The survey was too short",
          "The questions contained leading wording that could bias respondent answers",
          "The paper color was incorrect",
          "The survey was written in the wrong font"
        ],
        correctIndex: 1,
        explanation: "Professor Evans points out that leading questions compromise objectivity and skew research results."
      }
    ],
    transcript: "Professor Evans: Come in Sarah, hello Mark. Take a seat. I've reviewed your draft proposal for the environmental attitude study..."
  },
  {
    id: "pod-44",
    title: "Section 1 Dialogue: Community Sports Center Membership & Facilities",
    channel: "IELTS Official Prep",
    category: "IELTS Academic",
    accent: "British English",
    difficulty: "Band 6.0-7.0",
    duration: "08:15",
    youtubeId: "4b0L7k7xH1U",
    thumbnail: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80",
    description: "A customer calls a local sports center receptionist to inquire about peak time pool access, locker fees, family discounts, and booking schedules.",
    keyTakeaways: [
      "Exact Section 1 transactional form-filling listening practice.",
      "Catching numbers, postcodes, opening hours, and spelling corrections.",
      "Everyday transactional British dialogue."
    ],
    vocabulary: [
      { word: "Off-peak", phonetic: "/ˌɒfˈpiːk/", definition: "Not at the most popular or expensive time.", example: "Off-peak memberships allow access on weekdays before 5 PM." },
      { word: "Concession", phonetic: "/kənˈseʃ.ən/", definition: "A reduction in price for a certain category of person.", example: "Students and senior citizens qualify for concessionary rates." }
    ],
    questions: [
      {
        id: "q1",
        question: "What time does the swimming pool open for adult lap swimming on Saturday mornings?",
        options: [
          "6:00 AM",
          "7:30 AM",
          "9:00 AM",
          "8:15 AM"
        ],
        correctIndex: 1,
        explanation: "The receptionist clarifies that while the gym opens at 6:00 AM, pool lap lanes open at 7:30 AM on weekends."
      }
    ],
    transcript: "Receptionist: Good morning, Riverside Sports Centre. How can I help you today? Customer: Hello, I'm calling to inquire about joining the swimming pool..."
  },
  {
    id: "pod-45",
    title: "Section 2 Presentation: City Museum Guided Tour & New Gallery Map",
    channel: "IELTS Official Prep",
    category: "IELTS Academic",
    accent: "British English",
    difficulty: "Band 7.0-8.0",
    duration: "10:20",
    youtubeId: "iG9CE55wbtY",
    thumbnail: "https://images.unsplash.com/photo-1518998053901-5348d3961a04?auto=format&fit=crop&w=800&q=80",
    description: "A museum tour guide explains building safety procedures, audio guide rentals, and room locations on a floor plan map for visitors.",
    keyTakeaways: [
      "Mastering IELTS Section 2 map labeling and directional listening.",
      "Recognizing spatial prepositions (adjacent to, opposite, west wing).",
      "Public announcement monologues."
    ],
    vocabulary: [
      { word: "Adjacent", phonetic: "/əˈdʒeɪ.sənt/", definition: "Next to or adjoining something else.", example: "The Impressionist gallery is located adjacent to the gift shop." },
      { word: "Mezzanine", phonetic: "/ˈmet.sə.niːn/", definition: "An intermediate floor in a building which is open to the floor below.", example: "Special photography exhibits are housed on the mezzanine level." }
    ],
    questions: [
      {
        id: "q1",
        question: "Where can visitors pick up their interactive audio tour headsets?",
        options: [
          "Inside the main cafeteria",
          "At the information desk located immediately to the left of the main entrance archway",
          "In the basement cloakroom",
          "At the outdoor sculpture garden exit"
        ],
        correctIndex: 1,
        explanation: "The guide specifies that audio headsets are distributed at the information desk beside the entrance."
      }
    ],
    transcript: "Welcome everyone to the Royal City Museum. Before we begin our tour of the new Renaissance collection, let me orient you with our floor plan..."
  },
  {
    id: "pod-46",
    title: "Band 9 Speaking Model Interview: Native Candidate Full Mock Test",
    channel: "IELTS Official Prep",
    category: "IELTS Academic",
    accent: "International Blend",
    difficulty: "Band 8.5-9.0",
    duration: "15:45",
    youtubeId: "1vR_s0Dk1wY",
    thumbnail: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=800&q=80",
    description: "Observe a complete Band 9.0 candidate navigating Speaking Parts 1, 2, and 3 with examiner commentary on lexical resource, fluency, and grammar.",
    keyTakeaways: [
      "Examining real test timing and prompt transitions.",
      "Observing natural idiomatic collocations and discourse markers.",
      "Analyzing examiner evaluation band descriptors."
    ],
    vocabulary: [
      { word: "Cohesive", phonetic: "/kəʊˈhiː.sɪv/", definition: "Characterized by or causing cohesion; logical and unified.", example: "Using cohesive linkers ensures smooth transitions between points." },
      { word: "Idiomatic", phonetic: "/ˌɪd.i.əˈmæt.ɪk/", definition: "Using, containing, or denoting expressions that are natural to a native speaker.", example: "The candidate deployed idiomatic phrasing with complete natural ease." }
    ],
    questions: [
      {
        id: "q1",
        question: "How does the Band 9 candidate handle a complex Part 3 question about abstract urban planning?",
        options: [
          "By giving a one-word yes or no answer",
          "By structuring an analytical argument presenting short-term economic gains against long-term ecological sustainability",
          "By asking to change the topic to food",
          "By reciting a memorized essay paragraph"
        ],
        correctIndex: 1,
        explanation: "High band candidates flex abstract vocabulary by analyzing multi-faceted sides of a topic naturally."
      }
    ],
    transcript: "Examiner: Good afternoon. My name is Dr. Harrison. Could you state your full name for the record please? Candidate: Good afternoon, my name is..."
  },
  {
    id: "pod-47",
    title: "Pronunciation & Connected Speech Masterclass - BBC Learning English",
    channel: "BBC Learning English",
    category: "IELTS Academic",
    accent: "British English",
    difficulty: "Band 7.5-8.0",
    duration: "14:10",
    youtubeId: "4b0L7k7xH1U",
    thumbnail: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80",
    description: "BBC voice coaches break down elision, assimilation, intrusion, and weak forms in natural spoken English to boost listening accuracy.",
    keyTakeaways: [
      "Phonology rules for fast native speech.",
      "Understanding why words sound different when connected in sentences.",
      "Targeted ear training for IELTS Listening."
    ],
    vocabulary: [
      { word: "Elision", phonetic: "/iˈlɪʒ.ən/", definition: "The omission of a sound or syllable when speaking.", example: "In 'next door', the 't' sound experiences elision, sounding like 'nex door'." },
      { word: "Assimilation", phonetic: "/əˌsɪm.ɪˈleɪ.ʃən/", definition: "The process by which a speech sound becomes similar to a neighboring sound.", example: "In 'ten cars', the 'n' becomes an 'm' sound in rapid speech." }
    ],
    questions: [
      {
        id: "q1",
        question: "What phonological process occurs in the phrase 'law and order' when spoken at natural speed?",
        options: [
          "The phrase becomes silent",
          "An intrusive 'r' sound is inserted between 'law' and 'and' to smooth the vowel transition",
          "The word 'order' is omitted",
          "The vowels turn into consonants"
        ],
        correctIndex: 1,
        explanation: "In RP British English, intrusive /r/ links trailing open vowels to preceding initial vowels."
      }
    ],
    transcript: "When native speakers talk quickly, they don't pronounce every letter separately. Words blend together according to clear phonetic rules..."
  },
  {
    id: "pod-48",
    title: "Idioms & High-Yield Phrasal Verbs for IELTS Band 8.5+",
    channel: "IELTS Official Prep",
    category: "IELTS Academic",
    accent: "International Blend",
    difficulty: "Band 8.0-8.5",
    duration: "13:30",
    youtubeId: "sZ5x_P_9k9U",
    thumbnail: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80",
    description: "Master 50 idiomatic collocations and natural phrasal verbs commonly heard in IELTS Section 3 dialogues and Speaking Part 2 cue cards.",
    keyTakeaways: [
      "Natural idiomatic collocations for natural fluency.",
      "Differentiating formal academic style from natural informal speech.",
      "Boosting Lexical Resource band score."
    ],
    vocabulary: [
      { word: "Collocation", phonetic: "/ˌkɒl.əˈkeɪ.ʃən/", definition: "The habitual juxtaposition of a particular word with another word or words with a frequency greater than chance.", example: "'Bitterly cold' is a strong natural English collocation." },
      { word: "Phrasal", phonetic: "/ˈfreɪ.zəl/", definition: "Relating to or consisting of a phrase or phrasal verb.", example: "'Bring about change' is a useful phrasal verb for essays and interviews." }
    ],
    questions: [
      {
        id: "q1",
        question: "Which phrasal verb means to encounter an unexpected difficulty or obstacle?",
        options: [
          "Run into a brick wall / Come up against an obstacle",
          "Fly over a building",
          "Look down on a map",
          "Turn off the lights"
        ],
        correctIndex: 0,
        explanation: "'Come up against' or 'run into' naturally expresses encountering unexpected hurdles."
      }
    ],
    transcript: "Welcome to today's lexical masterclass. To achieve Band 8.0 or higher in Speaking, you must deploy natural idiomatic phrasing with precision..."
  },
  {
    id: "pod-49",
    title: "Advanced Linking Words & Cohesion in Spoken Discourse",
    channel: "IELTS Official Prep",
    category: "IELTS Academic",
    accent: "British English",
    difficulty: "Band 8.0-8.5",
    duration: "11:50",
    youtubeId: "7V2Xg5tT3G0",
    thumbnail: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=800&q=80",
    description: "Learn sophisticated discourse markers (nevertheless, subsequently, in contrast, conversely, notwithstanding) to structure complex spoken answers effortlessly.",
    keyTakeaways: [
      "Discourse markers and cohesive devices.",
      "Building logical transitions in long speech turns.",
      "Essential for IELTS Speaking Part 3 & Writing Task 2."
    ],
    vocabulary: [
      { word: "Notwithstanding", phonetic: "/ˌnɒt.wɪθˈstæn.dɪŋ/", definition: "In spite of; despite.", example: "Notwithstanding financial hurdles, the research team completed the trial." },
      { word: "Conversely", phonetic: "/kənˈvɜːs.li/", definition: "In an opposite way; on the other hand.", example: "High tariffs protect local producers; conversely, they raise prices for consumers." }
    ],
    questions: [
      {
        id: "q1",
        question: "When should 'conversely' be used in academic spoken discourse?",
        options: [
          "To introduce a statement that presents an opposite or contrasting relationship to the previous point",
          "To repeat the same sentence word for word",
          "To conclude a speech without giving reasons",
          "To ask the examiner a personal question"
        ],
        correctIndex: 0,
        explanation: "'Conversely' highlights an inverse logical relationship between two contrasting conditions."
      }
    ],
    transcript: "Cohesion is the glue that holds high-scoring IELTS responses together. Today we examine advanced linkers that elevate your speech rhythm..."
  },
  {
    id: "pod-50",
    title: "IELTS Listening Multiple Choice & Distractor Tactics Masterclass",
    channel: "IELTS Official Prep",
    category: "IELTS Academic",
    accent: "British English",
    difficulty: "Band 8.0-8.5",
    duration: "15:10",
    youtubeId: "4b0L7k7xH1U",
    thumbnail: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=800&q=80",
    description: "Examine how test writers construct traps, false options, mid-sentence plan changes ('however', 'actually', 'on second thought'), and paraphrase synonyms in Section 2 and 3 multiple choice questions.",
    keyTakeaways: [
      "Analyzing examiner distractor strategies.",
      "Recognizing mid-conversation plan reversals.",
      "Maximizing listening test accuracy on multiple choice options."
    ],
    vocabulary: [
      { word: "Distractor", phonetic: "/dɪˈstræk.tər/", definition: "An incorrect option in a multiple-choice question designed to test candidate precision.", example: "Test writers use distractors containing keywords mentioned in the audio." },
      { word: "Paraphrase", phonetic: "/ˈpær.ə.freɪz/", definition: "Express the meaning of using different words, especially to achieve greater clarity.", example: "The correct option is almost always a paraphrase of the audio transcript." }
    ],
    questions: [
      {
        id: "q1",
        question: "Why do candidates frequently fall for distractor options in IELTS Listening multiple choice?",
        options: [
          "Because distractors copy exact words from the audio right before a speaker changes their mind with 'however'",
          "Because the audio is played backwards",
          "Because the answer options are written in Latin",
          "Because there is not enough time to read"
        ],
        correctIndex: 0,
        explanation: "Distractors trap candidates who match surface keywords without listening to the full clause or contradiction signal."
      }
    ],
    transcript: "Multiple choice questions in IELTS Listening are notorious for traps. Today I will show you how to identify distractors before you mark your answer sheet..."
  }
];
