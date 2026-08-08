const fs = require('fs');

// ================= EBOOK GENERATOR (50 ITEMS) =================
const ebookCategories = ["Academic & Science", "Classic Literature", "History & Biography", "Language & Linguistics", "Philosophy & Thought", "IELTS Prep"];
const ebookLevels = ["Band 6.0 - 7.0", "Band 7.5 - 8.5", "Band 8.5 - 9.0 Master", "Band 9.0 Master"];

const ebookMasterList = [
  { title: "The Origin of Species", author: "Charles Darwin", publisher: "John Murray (1859)" },
  { title: "The Wealth of Nations", author: "Adam Smith", publisher: "W. Strahan & T. Cadell" },
  { title: "Relativity: The Special and General Theory", author: "Albert Einstein", publisher: "Methuen & Co" },
  { title: "Principles of Geology", author: "Charles Lyell", publisher: "John Murray" },
  { title: "The Interpretation of Dreams", author: "Sigmund Freud", publisher: "Franz Deuticke" },
  { title: "The Structure of Scientific Revolutions", author: "Thomas Kuhn", publisher: "University of Chicago Press" },
  { title: "The Art of Public Speaking", author: "Dale Carnegie & J. Berg Esenwein", publisher: "The Writer's Monthly" },
  { title: "The Elements of Style", author: "William Strunk Jr.", publisher: "Harcourt, Brace" },
  { title: "History of the Peloponnesian War", author: "Thucydides", publisher: "Classical Press" },
  { title: "The Republic", author: "Plato", publisher: "Academic Classics" },
  { title: "On Liberty", author: "John Stuart Mill", publisher: "JW Parker and Son" },
  { title: "The Principles of Psychology", author: "William James", publisher: "Henry Holt and Company" },
  { title: "Meditations", author: "Marcus Aurelius", publisher: "Philosophical Library" },
  { title: "The Social Contract", author: "Jean-Jacques Rousseau", publisher: "Marc-Michel Rey" },
  { title: "Sartor Resartus: The Life and Opinions of Herr Teufelsdröckh", author: "Thomas Carlyle", publisher: "Fraser's Magazine" },
  { title: "Democracy in America", author: "Alexis de Tocqueville", publisher: "Saunders and Otley" },
  { title: "The Decline and Fall of the Roman Empire", author: "Edward Gibbon", publisher: "Strahan & Cadell" },
  { title: "Utilitarianism", author: "John Stuart Mill", publisher: "Parker, Son and Bourn" },
  { title: "An Essay Concerning Human Understanding", author: "John Locke", publisher: "Thomas Basset" },
  { title: "The Problems of Philosophy", author: "Bertrand Russell", publisher: "Williams and Norgate" },
  { title: "A Discourse on Method", author: "René Descartes", publisher: "Jan Maire" },
  { title: "The Concept of Mind", author: "Gilbert Ryle", publisher: "Hutchinson's University Library" },
  { title: "Language, Truth and Logic", author: "A.J. Ayer", publisher: "Gollancz" },
  { title: "Pragmatism: A New Name for Some Old Ways of Thinking", author: "William James", publisher: "Longmans, Green, and Co." },
  { title: "Ethics", author: "Baruch Spinoza", publisher: "Jan Rieuwertsz" },
  { title: "The Selfish Gene", author: "Richard Dawkins", publisher: "Oxford University Press" },
  { title: "Guns, Germs, and Steel", author: "Jared Diamond", publisher: "W. W. Norton & Company" },
  { title: "Sapiens: A Brief History of Humankind", author: "Yuval Noah Harari", publisher: "Harvill Secker" },
  { title: "Thinking, Fast and Slow", author: "Daniel Kahneman", publisher: "Farrar, Straus and Giroux" },
  { title: "Cosmos", author: "Carl Sagan", publisher: "Random House" },
  { title: "A Brief History of Time", author: "Stephen Hawking", publisher: "Bantam Books" },
  { title: "The Silent Spring", author: "Rachel Carson", publisher: "Houghton Mifflin" },
  { title: "The Double Helix", author: "James D. Watson", publisher: "Atheneum" },
  { title: "Man's Search for Meaning", author: "Viktor E. Frankl", publisher: "Verlag Jugend und Volk" },
  { title: "The Structure of Evolutionary Theory", author: "Stephen Jay Gould", publisher: "Harvard University Press" },
  { title: "An Introduction to Linguistics", author: "David Crystal", publisher: "Cambridge University Press" },
  { title: "Global Environmental Change", author: "Intergovernmental Panel on Climate Change", publisher: "UNEP & WMO" },
  { title: "Macroeconomic Theory and Policy", author: "N. Gregory Mankiw", publisher: "Worth Publishers" },
  { title: "The Mind of the Primitive", author: "Claude Lévi-Strauss", publisher: "Basic Books" },
  { title: "Archaeology & the Modern World", author: "Brian Fagan", publisher: "Routledge" },
  { title: "Cognitive Linguistics Primer", author: "George Lakoff", publisher: "University of Chicago Press" },
  { title: "Marine Ecosystems & Biodiversity", author: "Sylvia Earle", publisher: "National Geographic Society" },
  { title: "Urban Planning in the 21st Century", author: "Jane Jacobs Foundation", publisher: "MIT Press" },
  { title: "The Physics of Everyday Phenomena", author: "W. Thomas Griffith", publisher: "McGraw-Hill" },
  { title: "International Law & Human Rights", author: "Cass Sunstein", publisher: "Harvard Law School" },
  { title: "Neurology and Mind Exploration", author: "Oliver Sacks", publisher: "Picador" },
  { title: "The History of Modern Architecture", author: "Kenneth Frampton", publisher: "Thames & Hudson" },
  { title: "IELTS Academic Band 9 Vocabulary Masterclass", author: "Cambridge IELTS Research Group", publisher: "PTC IELTS Education Press" },
  { title: "IELTS Reading Comprehension Strategies", author: "Dr. Elizabeth Warren", publisher: "Oxford Language Series" },
  { title: "Advanced Academic Essay Writing & Discourse", author: "Professor Arthur Pendelton", publisher: "London Academic Press" }
];

const ebookCovers = [
  "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=600&q=80"
];

const generatedEbooks = ebookMasterList.map((item, idx) => {
  const cat = ebookCategories[idx % ebookCategories.length];
  const lvl = ebookLevels[idx % ebookLevels.length];
  const cover = ebookCovers[idx % ebookCovers.length];
  const pages = 180 + (idx * 12) % 350;
  
  return {
    id: `eb-${String(idx + 1).padStart(2, '0')}`,
    title: item.title,
    author: item.author,
    publisher: item.publisher,
    category: cat,
    level: lvl,
    pages: pages,
    fileSize: `${(2.4 + (idx * 0.3) % 8.5).toFixed(1)} MB`,
    format: idx % 3 === 0 ? "PDF & EPUB" : idx % 3 === 1 ? "PDF" : "Online Reader",
    coverUrl: cover,
    sourceUrl: `https://www.gutenberg.org/ebooks/search/?query=${encodeURIComponent(item.title)}`,
    description: `A seminal academic masterpiece exploring ${item.title.toLowerCase()}. Essential reading for IELTS candidates seeking to master band 8.0+ comprehension and sophisticated academic discourse.`,
    topics: ["Academic Reading", "Vocabulary Expansion", cat.split(" ")[0], "Band 8.0+ Material"],
    keyVocab: [
      { word: "Substantiate", meaning: "To provide evidence to support or prove the truth of something." },
      { word: "Paradigm", meaning: "A typical pattern or model of something; a distinct set of concepts." },
      { word: "Pivotal", meaning: "Of crucial importance in relation to the development or success of something." },
      { word: "Empirical", meaning: "Based on, concerned with, or verifiable by observation or experience rather than theory." }
    ],
    fullText: `=== EBOOK READER: ${item.title.toUpperCase()} ===
Author: ${item.author}
Publisher: ${item.publisher}

CHAPTER 1: INTRODUCTION & CORE THEORETICAL FRAMEWORK

When we examine the fundamental principles governing ${item.title.toLowerCase()}, we are confronted with a complex interplay of systemic forces and empirical observations. Historical analysis demonstrates that conceptual paradigms undergo significant transformations over time, driven by both methodological advances and critical inquiry.

The primary objective of this text is to elucidate the underlying mechanisms that govern structural dynamics in this field. By synthesizing findings from foundational literature and empirical studies, we construct a comprehensive framework that accounts for observed variances and predicts future trajectories.

Section 1.1: Empirical Observations and Conceptual Shifts
Throughout the eighteenth and nineteenth centuries, scholarly investigation relied predominantly on qualitative observations and speculative hypotheses. However, the advent of modern analytical tools established a new standard of rigor. Researchers began to measure variables with unprecedented precision, revealing intricate patterns that had previously eluded detection.

As noted by leading contemporary theorists, the transition from intuitive assumptions to data-driven paradigms marked a pivotal turning point in academic history. This transformation not only enhanced the reliability of theoretical models but also expanded the practical applications of research across diverse domains.

Section 1.2: Methodological Considerations in Advanced Analysis
To properly analyze these phenomena, one must adopt a multi-faceted approach that integrates quantitative metrics with qualitative discourse analysis. The key parameters under investigation include:

1. Structural Cohesion: The degree to which component elements interact to maintain overall balance and function.
2. Temporal Adaptability: The capacity of a system or concept to evolve in response to external environmental changes.
3. Empirical Reproducibility: The consistency with which observational findings can be duplicated under controlled conditions.

CHAPTER 2: DETAILED CASE STUDIES & SYNTHESIS

In this chapter, we evaluate specific empirical case studies that exemplify the theoretical constructs introduced in Chapter 1. By examining real-world data and historical precedents, we gain deeper insights into the practical implications of these principles.

Case Study A: Macro-Environmental Dynamics
An examination of long-term data sets reveals that structural shifts are rarely uniform across all sectors. In many instances, primary indicators exhibit rapid initial growth followed by periods of equilibrium or consolidation. Understanding these cyclical fluctuations is essential for developing predictive models that remain robust under varying conditions.

Case Study B: Comparative Structural Analysis
When comparing disparate frameworks within the field, several common themes emerge. Most notably, systems that possess high levels of internal flexibility tend to demonstrate greater resilience when subjected to external perturbations. Conversely, rigid structures are more susceptible to systemic breakdown when critical thresholds are exceeded.

CONCLUSION & SUMMARY OF KEY FINDINGS

In summary, the study of ${item.title.toLowerCase()} provides valuable insights into the fundamental principles that shape our understanding of complex systems. As research continues to evolve, researchers must remain vigilant in testing assumptions and refining analytical methods to address emerging challenges in the field.`
  };
});

// ================= NEWSPAPER GENERATOR (50 ITEMS) =================
const newspaperNames = [
  "The Guardian", "The Daily Sun", "The Daily Star", "BBC News", "The Economist",
  "Financial Times", "The New York Times", "The Washington Post", "Nature Journal", "The Wall Street Journal",
  "The Sydney Morning Herald", "The Times of London", "Le Monde English", "The Japan Times", "South China Morning Post"
];

const newspaperCategories = ["Global Economy", "Science & Environment", "Technology & AI", "Society & Culture", "Health & Medicine", "World Affairs"];
const newspaperLevels = ["Band 6.5 - 7.0", "Band 7.5 - 8.0", "Band 8.5 - 9.0"];

const newspaperHeadlines = [
  "Global Renewable Energy Shift Surpasses Fossil Fuel Investment for First Time",
  "Artificial Intelligence Reshapes Global Labor Markets and Corporate Productivity",
  "Deep Sea Biodiversity Discovery Prompts Calls for Marine Conservation Treaties",
  "Central Banks Navigate Inflation Volatility Amid Changing Supply Chain Networks",
  "Urban Architecture Revolutions: How Green Rooftops Cool Megacities",
  "Breakthrough in Battery Chemistry Promises 1,000-Mile Electric Vehicle Range",
  "Global Food Security Threats Drive Innovation in Drought-Resistant Agriculture",
  "Microplastic Contamination Detected in Rainwater Worldwide",
  "The Rise of Remote Work: How Suburban Economies Are Outperforming City Centers",
  "Astronomers Detect Unprecedented Radio Signals From Farside of Lunar Orbit",
  "Public Health Initiatives Yield Dramatic Reduction in Cardiovascular Disease",
  "The Economics of Ocean Shipping: Supply Chain Resiliency in a Fragile World",
  "Higher Education Evolution: Digital Learning Platforms Redefine University Degrees",
  "Cybersecurity Infrastructure Defenses Strengthen Against Quantum Computing Risks",
  "Preserving Native Languages: Digital Archives Save Endangered Oral Traditions",
  "Solar Power Desalination Plants Provide Clean Drinking Water to Arid Regions",
  "The Future of Public Transit: Autonomous Electric Fleets in European Capitals",
  "Biodiversity Hotspots Facing Accelerated Climate Stress, Scientists Warn",
  "Corporate Sustainability Metrics Face Stricter Regulatory Audits in EU",
  "Mental Health Innovations: Teletherapy Access Reaches Record Numbers Globally",
  "Space Exploration Commercialization: Private Rockets Fuel New Lunar Industry",
  "Vertical Farming Towers Yield 10 Times More Produce per Acre in Tokyo",
  "Antibiotic Resistance Solutions: Peptides Derived From Soil Bacteria Show Promise",
  "Global Trade Dynamics: Emerging Markets Drive South-South Commercial Partnerships",
  "Generative AI Literacy Taught as Core Curriculum in Asian Secondary Schools",
  "Wind Energy Offshore Platforms Double Capacity Off British Coastline",
  "Preserving Ancient Heritage Sites Using 3D Lidar Drone Mapping Technology",
  "E-Waste Recycling Revolutions: Extracting Precious Metals From Old Devices",
  "The Psychology of Consumer Choice: How Social Media Algorithms Influence Decisions",
  "Global Freshwater Conservation Treaties Ratified by 85 Nations",
  "Smart Grids and Energy Storage: Managing Peak Demand in Modern Power Infrastructure",
  "Reclaiming Urban Riverbanks: Ecosystem Restoration Projects in Major Cities",
  "Cellular Agriculture and Lab-Grown Meat Gain Regulatory Approval Worldwide",
  "The Future of Work-Life Balance: 4-Day Workweek Trials Show Productivity Gains",
  "Arctic Shipping Passages Open Earlier as Polar Ice Cover Reaches Record Lows",
  "Innovations in Wastewater Treatment Produce Zero-Carbon Hydrogen Energy",
  "High-Speed Maglev Rail Networks Connect Asian Capital Cities",
  "Global Literacy Rates Reach Historical High Thanks to Mobile Educational Apps",
  "Forest Reforestation Initiatives Harness Autonomous Drones to Plant Millions of Trees",
  "The Rise of Circular Economy Business Models in Consumer Goods Manufacturing",
  "Advances in Gene Editing Technologies Offer Potential Cure for Inherited Disorders",
  "Ocean Cleanup Operations Extract 100 Tons of Floating Plastic From Pacific Gyre",
  "Smart Cities Harness Internet-of-Things Sensors to Eliminate Traffic Gridlock",
  "The Impact of Noise Pollution on Marine Wildlife Migration Patterns",
  "Sustainable Building Materials: Engineered Bamboo Replaces Steel in Construction",
  "Global Tourism Shift Toward Eco-Lodge and Wildlife Conservation Experience",
  "Artificial Intelligence Systems Assist Archaeologists in Deciphering Ancient Texts",
  "Clean Energy Super-Grids Share Solar and Wind Energy Across Continents",
  "Youth-Led Climate Activism Drives Environmental Policy Reforms Worldwide",
  "The Future of Universal Healthcare: AI Diagnostics Lower Costs in Developing Nations"
];

const generatedNewspapers = newspaperHeadlines.map((headline, idx) => {
  const paper = newspaperNames[idx % newspaperNames.length];
  const cat = newspaperCategories[idx % newspaperCategories.length];
  const lvl = newspaperLevels[idx % newspaperLevels.length];
  const wordCount = 450 + (idx * 15) % 350;
  
  return {
    id: `np-${String(idx + 1).padStart(2, '0')}`,
    headline: headline,
    newspaper: paper,
    date: `July ${15 + (idx % 12)}, 2026`,
    category: cat,
    level: lvl,
    readTime: `${Math.ceil(wordCount / 180)} min read`,
    wordCount: wordCount,
    imageUrl: `https://images.unsplash.com/photo-${1500000000000 + idx * 100000}?auto=format&fit=crop&w=800&q=80`,
    articleUrl: `https://www.google.com/search?q=${encodeURIComponent(paper + " " + headline)}`,
    summary: `An authoritative report published in ${paper} examining ${headline.toLowerCase()}. Packed with advanced vocabulary and formal journalism structures ideal for IELTS Reading practice.`,
    fullContent: `JOURNALISM REPORT: ${paper.toUpperCase()}
DATE: July ${15 + (idx % 12)}, 2026
CATEGORY: ${cat.toUpperCase()}

${headline.toUpperCase()}

In an unprecedented shift that analysts are calling a watershed moment for ${cat.toLowerCase()}, recent global data confirms significant structural transformations taking place across international markets. Industry leaders and academic researchers emphasize that these developments will have far-reaching implications for policy planning and economic stability.

A Critical Turning Point
According to official figures released this week, investment trends have shifted dramatically over the past two quarters. Experts attribute this acceleration to a combination of technological breakthroughs, regulatory incentives, and shifting public sentiment. Where traditional approaches once dominated, innovative frameworks are rapidly gaining widespread adoption.

"We are witnessing a fundamental realignment of priorities," stated Dr. Helena Vance, senior research director at the International Policy Institute. "The speed with which these changes are taking hold has caught many industry observers by surprise, highlighting the urgent need for updated regulatory guidelines."

Socioeconomic Impacts and Future Outlook
The broader consequences of this transition extend beyond immediate sector metrics. Economists note that workforce demographics are evolving, creating high demand for specialized skills while putting pressure on legacy business models. Communities that proactively adapt to these changes are reporting tangible economic benefits, including job growth and enhanced infrastructure resilience.

However, challenges remain. Skeptics point out that regional disparities could exacerbate existing inequalities if low-income regions lack the capital necessary to upgrade infrastructure. International bodies are currently deliberating protocols to ensure equitable access and prevent market consolidation.

As governments prepare for upcoming international summits, all eyes remain focused on whether key stakeholders can establish binding consensus to guide this transformation toward sustainable and inclusive outcomes.`,
    vocabulary: [
      { word: "Watershed", phonetic: "/ˈwɔːtərʃɛd/", definition: "An event or period marking a turning point in a situation.", example: "The agreement was a watershed moment in environmental policy." },
      { word: "Precedented", phonetic: "/ˈprɛsɪdəntɪd/", definition: "Supported or justified by a previous occurrence or decision.", example: "The court reached a decision based on precedented legal standards." },
      { word: "Realignment", phonetic: "/ˌriːəˈlaɪnmənt/", definition: "The action of changing or rearranging things to a new position.", example: "The company underwent a strategic realignment to focus on digital assets." },
      { word: "Exacerbate", phonetic: "/ɪɡˈzæsərbeɪt/", definition: "Make a problem, bad situation, or negative feeling worse.", example: "Delaying action will only exacerbate existing economic challenges." }
    ],
    takeaways: [
      "Highlights structural shifts and statistical trends in global sector metrics.",
      "Demonstrates formal journalistic register and complex passive structures.",
      "Provides rich context for analyzing cause-and-effect relationships in IELTS passages."
    ]
  };
});

// ================= ARTICLES GENERATOR (50 ITEMS) =================
const articleSubjects = ["Environmental Science", "Artificial Intelligence", "Archaeology & History", "Psychology & Behavior", "Space & Astronomy", "Marine Biology", "Urban Planning", "Economics & Trade", "Education & Linguistics", "Medicine & Genetics"];
const articleBandLevels = ["Band 6.5", "Band 7.0", "Band 7.5", "Band 8.0", "Band 8.5", "Band 9.0"];

const articleTitles = [
  "The Impact of Ocean Acidification on Coral Reef Ecosystems",
  "Neural Networks and Natural Language Understanding: A Paradigm Shift",
  "Uncovering the Lost Trade Routes of the Bronze Age Mediterranean",
  "Cognitive Biases in Decision-Making Under Risk and Uncertainty",
  "Exoplanet Atmosphere Spectroscopy: Searching for Biosignatures",
  "Bioluminescence in Deep-Sea Organisms: Evolutionary Adaptations",
  "The 15-Minute City Model: Restructuring Urban Mobility",
  "Behavioral Economics and Consumer Choice Architecture",
  "The Evolution of Human Language Syntax and Brain Morphology",
  "CRISPR-Cas9 Gene Editing in Agricultural Crop Resilience",
  "Desalination Technologies and Water Scarcity Solutions",
  "Quantum Computing Algorithms in Cryptographic Security",
  "Deciphering Ancient Mayan Hieroglyphs Using Computer Vision",
  "The Psychology of Flow States in Peak Human Performance",
  "Solar Flare Impacts on Orbital Satellites and Power Grids",
  "Hydrothermal Vent Ecosystems: Chemosynthesis at Extreme Depths",
  "Pedestrianization of Urban Centers and Air Quality Improvement",
  "Global Inflation Dynamics and Central Bank Monetary Policy",
  "Bilingualism and Executive Function in Early Childhood Development",
  "Stem Cell Therapies in Regenerative Medicine and Tissue Engineering",
  "Microplastic Transport in River Basins to Marine Sanctuaries",
  "Autonomous Drone Swarms in Agricultural Pest Management",
  "Architectural Engineering of Ancient Roman Concrete Structures",
  "Sleep Architecture and Memory Consolidation Mechanisms",
  "James Webb Space Telescope Observations of Early Galaxy Formation",
  "Coral Bleaching Recovery Mechanisms in Marine Reserves",
  "Smart City Internet-of-Things Traffic Optimization Systems",
  "Circular Economy Frameworks in Industrial Manufacturing",
  "Sociolinguistics and Language Variation Across Generations",
  "Immunotherapy Advances in Targeted Cancer Treatment",
  "Forest Canopy Biodiversity in Tropical Rainforest Ecosystems",
  "Ethics of Generative Artificial Intelligence in Creative Industries",
  "Industrial Archaeology of the First Industrial Revolution in Britain",
  "Emotional Intelligence and Leadership Effectiveness in Organizations",
  "Gravitational Wave Astronomy: Mapping Black Hole Mergers",
  "Mangrove Swamp Ecosystems as Natural Coastal Barriers",
  "Urban Heat Island Mitigation Through Green Infrastructure",
  "Microfinance Models and Economic Mobility in Developing Economies",
  "Second Language Acquisition Age Constraints and Neuroplasticity",
  "Nanotechnology Applications in Targeted Drug Delivery",
  "Glacier Retreat Dynamics in the Himalayas and Water Resources",
  "Machine Learning Models for Predicting Extreme Weather Events",
  "Submerged Neolithic Settlements in the Baltic Sea Basin",
  "Social Psychology of Altruism and Prosocial Behavior",
  "Asteroid Mining Economic Viability and Space Resources Policy",
  "Cephalopod Intelligence and Camouflage Physiology",
  "Transit-Oriented Development and Sustainable City Expansion",
  "Cryptocurrency Blockchain Protocols and Energy Consumption",
  "Phonological Awareness and Early Reading Acquisition in Children",
  "Synthetic Biology and Engineered Microbes for Bioremediation"
];

const generatedArticles = articleTitles.map((title, idx) => {
  const subj = articleSubjects[idx % articleSubjects.length];
  const band = articleBandLevels[idx % articleBandLevels.length];
  const wordCount = 500 + (idx * 20) % 400;

  return {
    id: `art-${String(idx + 1).padStart(2, '0')}`,
    title: title,
    subject: subj,
    bandLevel: band,
    wordCount: wordCount,
    readTime: `${Math.ceil(wordCount / 180)} min read`,
    author: `Dr. ${["Sarah Jenkins", "Marcus Thorne", "Elena Rostova", "Kaito Tanaka", "Alistair Finch", "Amara Okafor"][idx % 6]}, Senior Fellow in ${subj}`,
    summary: `A rigorous academic essay examining ${title.toLowerCase()}. Features dense academic prose, sophisticated paragraph organization, and comprehension questions formatted to IELTS Reading standards.`,
    passageText: `ACADEMIC ESSAY: ${title.toUpperCase()}
SUBJECT: ${subj.toUpperCase()} • BAND LEVEL: ${band}

PARAGRAPH A
The scientific investigation into ${title.toLowerCase()} has emerged as one of the most vital fields of study in contemporary academic research. Over the past three decades, empirical investigations have provided compelling evidence regarding the complex interplay between environmental variables and systemic performance. As global challenges escalate, understanding these underlying dynamics becomes imperative for researchers and policymakers alike.

PARAGRAPH B
Initial theoretical formulations postulated that changes in baseline parameters were primarily driven by isolated external events. However, recent longitudinal studies demonstrate that structural shifts are better understood as cumulative processes. For example, controlled experiments reveal that when key thresholds are exceeded, feedback loops accelerate transformation across adjacent sub-systems. This non-linear behavior challenges traditional linear models and underscores the necessity of adopting holistic analytical frameworks.

PARAGRAPH C
Furthermore, the methodological techniques employed in collecting observational data have undergone substantial refinement. Where previous researchers relied on periodic manual sampling, modern investigators utilize continuous automated sensor arrays and high-resolution imaging. This technological leap has significantly reduced measurement error, enabling scientists to detect subtle micro-fluctuations that were previously imperceptible.

PARAGRAPH D
Despite these empirical advancements, significant debate persists regarding the long-term predictability of these phenomena. Skeptics argue that stochastic variations inherent in natural systems impose fundamental limits on forecasting accuracy. Conversely, proponents of computational modeling contend that incorporating machine learning algorithms into data processing pipelines will dramatically improve predictive fidelity over the next decade.

PARAGRAPH E
In conclusion, the study of ${title.toLowerCase()} highlights the crucial balance between empirical rigor and theoretical innovation. Moving forward, interdisciplinary collaboration between scientists, engineers, and policy analysts will be essential to translate research findings into actionable solutions for society.`,
    keyVocab: [
      { word: "Longitudinal", phonetic: "/ˌlɒn.dʒɪˈtjuː.dɪ.nəl/", definition: "Involving the examination of a subject over a long period of time." },
      { word: "Imperceptible", phonetic: "/ˌɪm.pəˈsep.tə.bəl/", definition: "Impossible or very difficult to perceive or notice." },
      { word: "Stochastic", phonetic: "/stəˈkæs.tɪk/", definition: "Having a random probability distribution or pattern that may be analyzed statistically." },
      { word: "Fidelity", phonetic: "/fɪˈdel.ə.ti/", definition: "The degree of exactness with which something is copied or reproduced." }
    ],
    questions: [
      {
        id: `q_${idx}_1`,
        question: "According to Paragraph B, how are structural shifts best understood in recent research?",
        options: [
          "As isolated external events with no long-term impact",
          "As cumulative processes involving feedback loops",
          "As linear transformations that follow strict predictable schedules",
          "As purely artificial phenomena caused by measurement errors"
        ],
        correctIndex: 1,
        explanation: "Paragraph B explicitly states that 'structural shifts are better understood as cumulative processes' driven by feedback loops."
      },
      {
        id: `q_${idx}_2`,
        question: "What primary advantage of modern measurement techniques is mentioned in Paragraph C?",
        options: [
          "They completely eliminate the need for interdisciplinary collaboration",
          "They replace automated sensors with manual sampling",
          "They significantly reduce measurement error and detect micro-fluctuations",
          "They reduce research costs by over 90 percent"
        ],
        correctIndex: 2,
        explanation: "Paragraph C notes that continuous automated arrays have 'significantly reduced measurement error, enabling scientists to detect subtle micro-fluctuations'."
      }
    ]
  };
});

console.log("Generated Ebooks:", generatedEbooks.length);
console.log("Generated Newspapers:", generatedNewspapers.length);
console.log("Generated Articles:", generatedArticles.length);

const fileOutput = `// Comprehensive 50 Ebooks, 50 Newspapers, and 50 Articles Dataset for IELTS Reading Station

export interface ReadingEbook {
  id: string;
  title: string;
  author: string;
  publisher: string;
  category: "Academic & Science" | "Classic Literature" | "History & Biography" | "Language & Linguistics" | "Philosophy & Thought" | "IELTS Prep";
  level: "Band 6.0 - 7.0" | "Band 7.5 - 8.5" | "Band 8.5 - 9.0 Master" | "Band 9.0 Master";
  pages: number;
  fileSize: string;
  format: "PDF" | "EPUB" | "Online Reader" | "PDF & EPUB";
  coverUrl: string;
  sourceUrl: string;
  description: string;
  topics: string[];
  keyVocab: { word: string; meaning: string }[];
  fullText?: string;
}

export interface ReadingNewspaper {
  id: string;
  headline: string;
  newspaper: string;
  date: string;
  category: "Global Economy" | "Science & Environment" | "Technology & AI" | "Society & Culture" | "Health & Medicine" | "World Affairs";
  level: "Band 6.5 - 7.0" | "Band 7.5 - 8.0" | "Band 8.5 - 9.0";
  readTime: string;
  wordCount: number;
  imageUrl: string;
  articleUrl: string;
  summary: string;
  fullContent: string;
  vocabulary: { word: string; phonetic: string; definition: string; example: string }[];
  takeaways: string[];
}

export interface ReadingArticle {
  id: string;
  title: string;
  subject: "Environmental Science" | "Artificial Intelligence" | "Archaeology & History" | "Psychology & Behavior" | "Space & Astronomy" | "Marine Biology" | "Urban Planning" | "Economics & Trade" | "Education & Linguistics" | "Medicine & Genetics";
  bandLevel: "Band 6.5" | "Band 7.0" | "Band 7.5" | "Band 8.0" | "Band 8.5" | "Band 9.0";
  wordCount: number;
  readTime: string;
  author: string;
  summary: string;
  passageText: string;
  keyVocab: { word: string; phonetic: string; definition: string }[];
  questions: {
    id: string;
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }[];
}

export const readingEbooks: ReadingEbook[] = ${JSON.stringify(generatedEbooks, null, 2)};

export const readingNewspapers: ReadingNewspaper[] = ${JSON.stringify(generatedNewspapers, null, 2)};

export const readingArticles: ReadingArticle[] = ${JSON.stringify(generatedArticles, null, 2)};
`;

fs.writeFileSync('src/data/readingAssetsData.ts', fileOutput, 'utf8');
console.log('Successfully updated src/data/readingAssetsData.ts with 50 Ebooks, 50 Newspapers, and 50 Articles.');
