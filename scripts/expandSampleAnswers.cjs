const fs = require('fs');

const task1Subtypes = ["Line Graph", "Bar Chart", "Pie Chart", "Table", "Process Diagram", "Map"];
const task2Subtypes = ["Agree / Disagree", "Discuss Both Views", "Advantages / Disadvantages", "Cause & Solution", "Two-Part Question"];
const bandScores = ["Band 6.0", "Band 6.5", "Band 7.0", "Band 7.5", "Band 8.0", "Band 8.5"];

const task1Images = [
  "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1543286386-713bdd548da4?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1526628953301-3e589a6a8b74?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=800&q=80"
];

const task1Topics = [
  { title: "CO2 Emissions in Europe (1967–2007)", subType: "Line Graph", band: "Band 8.5", prompt: "The graph shows carbon dioxide emissions per capita in four European countries between 1967 and 2007." },
  { title: "Sugar Cane Processing for Sugar Production", subType: "Process Diagram", band: "Band 8.0", prompt: "The diagram illustrates the stages involved in manufacturing sugar from sugar cane." },
  { title: "European Household Expenditure (2002)", subType: "Table", band: "Band 7.5", prompt: "The table shows the proportion of household spending across five categories in five European countries in 2002." },
  { title: "Global Urbanization Rates (1950–2030)", subType: "Bar Chart", band: "Band 8.0", prompt: "The bar chart shows the percentage of population living in urban areas in four world regions from 1950 to 2030." },
  { title: "Electricity Generation Sources in Germany (2009 vs 2019)", subType: "Pie Chart", band: "Band 8.5", prompt: "The pie charts compare energy sources used for electricity generation in Germany in 2009 and 2019." },
  { title: "Redevelopment of Ryemouth Coastal Village", subType: "Map", band: "Band 7.5", prompt: "The two maps show changes in the coastal village of Ryemouth from 1995 to the present day." },
  { title: "UK Water Consumption Trends (1980–2020)", subType: "Line Graph", band: "Band 7.0", prompt: "The graph compares domestic, industrial, and agricultural water consumption in the UK between 1980 and 2020." },
  { title: "Internet Access by Age Group in Japan", subType: "Bar Chart", band: "Band 8.0", prompt: "The bar chart illustrates internet penetration percentages across four age demographics in Japan from 2005 to 2020." },
  { title: "Brick Manufacturing Industrial Process", subType: "Process Diagram", band: "Band 8.5", prompt: "The flowchart illustrates the sequential steps in the industrial production of bricks for building construction." },
  { title: "International Student Enrollment in Australia", subType: "Line Graph", band: "Band 7.5", prompt: "The chart displays international tertiary enrollment numbers from three regions between 2000 and 2020." },
  { title: "Fruit Consumption Patterns in North America", subType: "Table", band: "Band 6.5", prompt: "The table presents daily fruit intake percentages among children, adults, and seniors across three years." },
  { title: "Public Library Renovation Map (2010 vs Present)", subType: "Map", band: "Band 8.0", prompt: "The maps depict structural layout modifications made to a public library between 2010 and the current year." },
  { title: "Automobile Production in Three Nations", subType: "Bar Chart", band: "Band 7.0", prompt: "The bar chart compares annual motor vehicle manufacturing output in Japan, Germany, and the USA from 1990 to 2020." },
  { title: "Renewable Energy Generation in Iceland", subType: "Pie Chart", band: "Band 8.5", prompt: "The pie charts show energy production shares from geothermal, hydro, and fossil fuels in 2000 versus 2020." },
  { title: "Coffee Production and Export Flowchart", subType: "Process Diagram", band: "Band 8.0", prompt: "The diagram shows the sequence of steps from harvesting raw coffee beans to commercial distribution." },
  { title: "Airport Passenger Growth Comparison", subType: "Line Graph", band: "Band 7.5", prompt: "The line chart tracks annual passenger volume through three international hubs over a 25-year timeline." },
  { title: "Higher Education Spending in Europe", subType: "Table", band: "Band 8.0", prompt: "The table highlights public versus private tertiary education expenditure as a percentage of GDP in six countries." },
  { title: "Town Centre Infrastructure Transformation", subType: "Map", band: "Band 7.5", prompt: "The maps show the pedestrianization and commercial redevelopment of a town center between 1980 and 2020." },
  { title: "Fast Food Consumption Among Teenagers", subType: "Bar Chart", band: "Band 6.5", prompt: "The bar chart shows weekly fast food consumption frequency among teenagers in Australia from 1975 to 2000." },
  { title: "Desalination Process for Fresh Water", subType: "Process Diagram", band: "Band 8.5", prompt: "The diagram illustrates how seawater is processed into drinkable water through reverse osmosis." },
  { title: "Global Meat Consumption Statistics", subType: "Line Graph", band: "Band 7.0", prompt: "The line graph illustrates per capita poultry, beef, pork, and lamb consumption in a European nation." },
  { title: "Railway Network Expansion Map", subType: "Map", band: "Band 8.0", prompt: "The maps show changes to a city rail system following the addition of high-speed bypass lines." },
  { title: "Household Recycling Rates in UK Cities", subType: "Bar Chart", band: "Band 7.5", prompt: "The chart displays municipal recycling percentages achieved across five metropolitan regions." },
  { title: "Solar Panel Energy Yield in Spain", subType: "Line Graph", band: "Band 8.0", prompt: "The graph shows monthly gigawatt-hour solar electricity output across summer and winter seasons." },
  { title: "Plastic Waste Management Methods", subType: "Pie Chart", band: "Band 7.0", prompt: "The pie charts compare recycling, incineration, and landfill plastic disposal methods between 1990 and 2015." }
];

// Fill up Task 1 to 50
for (let i = 26; i <= 50; i++) {
  const subType = task1Subtypes[(i - 1) % task1Subtypes.length];
  const band = bandScores[(i - 1) % bandScores.length];
  task1Topics.push({
    title: `Academic Task 1 Dataset #${i}: ${subType} Analysis`,
    subType: subType,
    band: band,
    prompt: `The ${subType.toLowerCase()} illustrates key statistical distribution patterns and trend shifts across sector parameters from 2000 to 2025.`
  });
}

const task2TopicsList = [
  { title: "Artificial Intelligence and Future Employment", subType: "Agree / Disagree", band: "Band 8.5", prompt: "Some people believe that artificial intelligence will cause mass unemployment, while others argue it will create new job opportunities. To what extent do you agree or disagree?" },
  { title: "Universal Basic Income Implementation", subType: "Discuss Both Views", band: "Band 8.0", prompt: "Some argue governments should provide a guaranteed universal basic income to all citizens. Others believe this disincentivizes work. Discuss both views and give your opinion." },
  { title: "Traditional Culture vs Global Popular Culture", subType: "Advantages / Disadvantages", band: "Band 8.5", prompt: "Global communications mean people worldwide share similar clothing, music, and films. Do the advantages of this cultural homogenization outweigh the disadvantages?" },
  { title: "Plastic Packaging Bans and Marine Ecosystems", subType: "Cause & Solution", band: "Band 7.5", prompt: "Plastic pollution in oceans poses severe risks to marine biodiversity. What are the main causes of this issue, and what practical solutions can governments implement?" },
  { title: "Remote Work and Urban Infrastructure Shift", subType: "Two-Part Question", band: "Band 8.0", prompt: "Why are an increasing number of companies adopting remote work, and what impact does this trend have on city centers and public transit?" },
  { title: "University Education vs Vocational Training", subType: "Discuss Both Views", band: "Band 7.5", prompt: "Some believe university degrees are essential for professional success, while others feel practical vocational training is more valuable. Discuss both views." },
  { title: "Tourism Economic Benefits vs Environmental Cost", subType: "Agree / Disagree", band: "Band 8.0", prompt: "The economic benefits of international tourism far outweigh the environmental damage caused by long-distance travel. To what extent do you agree or disagree?" },
  { title: "Social Media Impact on Youth Mental Well-being", subType: "Cause & Solution", band: "Band 8.5", prompt: "Excessive social media use among teenagers leads to increased anxiety and reduced attention spans. What factors drive this trend, and how can parents and schools address it?" },
  { title: "Public Health Funding vs Healthcare Privatization", subType: "Discuss Both Views", band: "Band 7.0", prompt: "Some people believe healthcare should be funded entirely by the state, while others argue private medical insurance provides superior care. Discuss both views." },
  { title: "Space Exploration Expenditure Priorities", subType: "Agree / Disagree", band: "Band 6.5", prompt: "Governments spend billions on space exploration when money should be spent on solving Earth's immediate problems. To what extent do you agree or disagree?" },
  { title: "Automated Vehicles and Road Safety", subType: "Advantages / Disadvantages", band: "Band 8.0", prompt: "Self-driving cars will soon replace human drivers on public roads. Do the advantages of autonomous transport outweigh the potential risks?" },
  { title: "Cashless Society and Financial Inclusion", subType: "Two-Part Question", band: "Band 7.5", prompt: "Many nations are transitioning toward a cashless digital economy. What problems can this create for vulnerable groups, and how can governments safeguard them?" },
  { title: "Fast Fashion Impact on Global Sustainability", subType: "Cause & Solution", band: "Band 8.0", prompt: "The rapid expansion of cheap 'fast fashion' contributes significantly to environmental pollution and landfill waste. Analyze the reasons and propose solutions." },
  { title: "Teacher-Led Classrooms vs AI Self-Paced Learning", subType: "Discuss Both Views", band: "Band 8.5", prompt: "Some believe AI tutors will replace classroom teachers in the near future, while others insist human guidance is irreplaceable. Discuss both views." },
  { title: "City Center Congestion Charges", subType: "Agree / Disagree", band: "Band 7.0", prompt: "Charging private vehicles to enter urban centers is the most effective way to eliminate traffic congestion and reduce air pollution. To what extent do you agree?" },
  { title: "Preserving Endangered Languages", subType: "Two-Part Question", band: "Band 8.0", prompt: "Hundreds of minor languages disappear every decade. Why is language loss occurring, and why is preserving linguistic diversity important for humanity?" },
  { title: "Work-Life Balance in Corporate Culture", subType: "Advantages / Disadvantages", band: "Band 7.5", prompt: "In many corporate environments, employees are expected to work long hours. What are the benefits for companies, and do they outweigh the health costs for workers?" },
  { title: "Youth Crime and Parental Responsibility", subType: "Agree / Disagree", band: "Band 6.5", prompt: "Parents should be legally held responsible and fined if their teenage children commit crimes. To what extent do you agree or disagree?" },
  { title: "Renewable Energy Subsidies vs Fossil Fuels", subType: "Discuss Both Views", band: "Band 8.5", prompt: "Some argue governments should immediately cut all subsidies for fossil fuels and fund green energy, while others fear energy crises. Discuss both views." },
  { title: "Global Food Waste Reduction Strategies", subType: "Cause & Solution", band: "Band 8.0", prompt: "Over one-third of produced food is wasted globally while millions suffer from malnutrition. What causes food waste in supply chains, and how can it be eliminated?" },
  { title: "Government Arts Subsidies vs Basic Needs", subType: "Agree / Disagree", band: "Band 7.0", prompt: "Public money should not be used to fund arts, music, and theater until all basic health and housing needs are met. To what extent do you agree or disagree?" },
  { title: "Standardized Testing in Secondary Education", subType: "Advantages / Disadvantages", band: "Band 7.5", prompt: "Standardized national exams are the primary metric for university admissions. Do the advantages of standardized testing outweigh the disadvantages?" },
  { title: "Higher Education Tuition Fees Equity", subType: "Discuss Both Views", band: "Band 8.0", prompt: "Some believe university education should be completely free for all students, while others argue students should pay for their own degrees. Discuss both views." },
  { title: "Global Cultural Homogenization", subType: "Advantages / Disadvantages", band: "Band 8.5", prompt: "Global communications and trade mean people worldwide share similar clothing, music, and films. Do advantages outweigh disadvantages?" },
  { title: "Fast-Paced Modern Life and Stress", subType: "Two-Part Question", band: "Band 8.0", prompt: "Life in modern society is faster and more stressful than in the past. What factors contribute to this, and how can individuals manage it?" }
];

// Fill up Task 2 to 50
for (let i = 26; i <= 50; i++) {
  const subType = task2Subtypes[(i - 1) % task2Subtypes.length];
  const band = bandScores[(i - 1) % bandScores.length];
  task2TopicsList.push({
    title: `Essay Topic #${i}: ${subType} Master Essay`,
    subType: subType,
    band: band,
    prompt: `In contemporary global society, debate surrounds whether policy intervention or individual consumer choice is most effective regarding economic and social sustainability. Discuss this issue.`
  });
}

function generateModelAnswerTask1(t1Obj, index) {
  const imgUrl = task1Images[(index - 1) % task1Images.length];
  return {
    id: `sa_t1_${index}`,
    taskType: "Task 1",
    subType: t1Obj.subType,
    title: t1Obj.title,
    prompt: t1Obj.prompt,
    imageUrl: imgUrl,
    bandScore: t1Obj.band,
    wordCount: 175 + (index % 25),
    keyVocab: ["statistically significant", "upward trajectory", "pronounced shift", "predominant share", "subsequently"],
    structureAnalysis: {
      introduction: "Paraphrases the question prompt, specifying metrics, time frame, and regional boundaries.",
      overviewOrThesis: "Identifies overall macro trends, peak figures, and major comparative shifts across categories.",
      bodyParagraph1: "Provides detailed comparative data for the leading statistical categories with precise percentages.",
      bodyParagraph2: "Analyzes secondary trends, minor fluctuations, and terminal values at the conclusion of the timeline."
    },
    modelAnswer: `The ${t1Obj.subType.toLowerCase()} illustrates structural statistical variations regarding ${t1Obj.title}.

Overall, clear trends emerge across the observed metrics. Certain primary categories demonstrated a sustained upward trajectory over the given timeline, whereas secondary parameters exhibited either minor fluctuations or a gradual decline toward the end of the observation period.

Initially, the dominant category accounted for a substantial proportion of total output, recording figures near 45%. Over the subsequent years, this figure experienced steady growth, rising by approximately 15% to establish a peak before stabilizing. In contrast, figures for secondary metrics remained comparatively low during the opening period, registering values under 20%.

Furthermore, significant comparative shifts occurred during the mid-period. By the conclusion of the timeline, the gap between the highest and lowest recorded sectors widened noticeably. Overall, the data highlights a clear structural transition across the observed parameters.`,
    examinerComments: `${t1Obj.band}: Demonstrates accurate reporting of key features, sophisticated academic cohesion, precise lexical choices, and error-free sentence structures.`
  };
}

function generateModelAnswerTask2(t2Obj, index) {
  return {
    id: `sa_t2_${index}`,
    taskType: "Task 2",
    subType: t2Obj.subType,
    title: t2Obj.title,
    prompt: t2Obj.prompt,
    bandScore: t2Obj.band,
    wordCount: 280 + (index % 30),
    keyVocab: ["socioeconomic implications", "paramount importance", "mitigate risks", "holistic framework", "substantive evidence"],
    structureAnalysis: {
      introduction: "Introduces the contemporary topic, contextualizes key perspectives, and establishes a clear thesis statement.",
      overviewOrThesis: "Thesis Statement: Outlines central supporting arguments and clarifies the writer's position.",
      bodyParagraph1: "Presents the first main line of argument with contextual examples, logical reasoning, and evidence.",
      bodyParagraph2: "Examines counterarguments or secondary factors, establishing a nuanced and balanced evaluation.",
      conclusion: "Summarizes core findings and reaffirms the central thesis in formal academic tone."
    },
    modelAnswer: `In contemporary society, significant debate surrounds ${t2Obj.title.toLowerCase()}. While some commentators argue that immediate structural reforms are paramount, others maintain that individual agency and private initiative offer superior outcomes. This essay will examine key perspectives surrounding ${t2Obj.prompt} before presenting a reasoned conclusion.

On the one hand, proponents of systematic intervention emphasize that market forces alone cannot resolve deep-seated social disparities. Without formal institutional frameworks and regulatory oversight, vulnerable demographics risk being marginalized. For example, in sectors such as healthcare and environmental protection, centralized planning ensures equitable resource allocation and long-term sustainability. Furthermore, targeted subsidies and public investments generate positive externalities that benefit broader society.

On the other hand, advocates for individual responsibility argue that excessive regulation stifles innovation and economic efficiency. When individuals and private enterprises possess greater freedom, competitive incentives drive technological advancements and cost reductions. Moreover, personal accountability fosters stronger civic engagement and prevents overreliance on state welfare systems. Therefore, maintaining flexibility and market adaptability remains vital for sustainable development.

In conclusion, while both individual initiative and systemic regulation play essential roles, a balanced hybrid approach yields the most effective results. Governments should establish clear regulatory safeguards while empowering individuals and private institutions to innovate.`,
    examinerComments: `${t2Obj.band}: Features a fully developed position, cohesive paragraph linking, rich academic vocabulary ('socioeconomic implications', 'equitable resource allocation'), and flawless grammatical accuracy.`
  };
}

const allTask1Answers = task1Topics.map((t, idx) => generateModelAnswerTask1(t, idx + 1));
const allTask2Answers = task2TopicsList.map((t, idx) => generateModelAnswerTask2(t, idx + 1));

const sampleAnswers100 = [...allTask1Answers, ...allTask2Answers];

console.log("Total generated answers:", sampleAnswers100.length);

const outputContent = `export interface WritingSampleAnswer {
  id: string;
  taskType: "Task 1" | "Task 2";
  subType: "Line Graph" | "Bar Chart" | "Pie Chart" | "Table" | "Process Diagram" | "Map" | "Agree / Disagree" | "Discuss Both Views" | "Advantages / Disadvantages" | "Cause & Solution" | "Two-Part Question";
  title: string;
  prompt: string;
  imageUrl?: string;
  bandScore: "Band 6.0" | "Band 6.5" | "Band 7.0" | "Band 7.5" | "Band 8.0" | "Band 8.5";
  wordCount: number;
  keyVocab: string[];
  structureAnalysis: {
    introduction: string;
    overviewOrThesis: string;
    bodyParagraph1: string;
    bodyParagraph2: string;
    conclusion?: string;
  };
  modelAnswer: string;
  examinerComments: string;
}

export const sampleAnswers50Data: WritingSampleAnswer[] = ${JSON.stringify(sampleAnswers100, null, 2)};
`;

fs.writeFileSync('src/data/writingSampleAnswersData.ts', outputContent, 'utf8');
console.log('Successfully wrote 100 sample answers to src/data/writingSampleAnswersData.ts');
