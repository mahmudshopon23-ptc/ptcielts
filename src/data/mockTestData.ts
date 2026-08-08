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
  correctAnswer: string;
  explanation: string;
  evidence: string;
  paragraph: string; // paragraph letter/ID e.g. "A"
}

export const passages: Passage[] = [
  {
    id: 1,
    title: "The Psychology of Resilience in Extreme Environments",
    subtitle: "How isolated, confined, and extreme (ICE) environments teach us about human mental endurance.",
    wordCount: 810,
    paragraphs: [
      {
        id: "A",
        text: "Human beings have long been fascinated by the limits of endurance. From the earliest polar expeditions to contemporary space missions, the capacity to withstand psychological strain in hostile settings has drawn the attention of researchers seeking to understand what separates those who break under pressure from those who adapt and thrive. This field, known broadly as extreme-environment psychology, has undergone significant transformation over the past five decades, shifting from anecdotal accounts of heroic survival towards rigorous empirical investigation."
      },
      {
        id: "B",
        text: "The modern era of systematic study began in the 1960s, when scientists first established research stations in Antarctica. What emerged from these early studies was a recognition that psychological resilience in isolated, confined, and extreme (ICE) environments is not a single trait but a dynamic interplay of cognitive, emotional, and social factors. Initial findings suggested that individuals who coped well shared certain characteristics: emotional stability, a tendency towards task-focused coping, and the ability to derive meaning from adversity. However, these early models tended to oversimplify resilience as a fixed personality attribute, neglecting the extent to which it could be developed and trained."
      },
      {
        id: "C",
        text: "Subsequent research at the turn of the century refined this understanding considerably. Longitudinal studies conducted by the European Space Agency, tracking astronauts during prolonged missions aboard the International Space Station, revealed that resilience fluctuates significantly over time. Crew members typically passed through three distinct phases: an initial period of adjustment lasting roughly two to three weeks, characterised by heightened vigilance and occasional anxiety; a middle phase of stabilised performance and routine adaptation; and a final phase approaching mission completion, marked by declining motivation and increased irritability. This temporal pattern challenged the assumption that resilience, once established, remains stable."
      },
      {
        id: "D",
        text: "One of the most influential frameworks to emerge from this research is the 'Resilience Reservoir' model, proposed by psychologists at the University of Cambridge's Institute for Psychological Research. The model posits that each individual possesses a finite reservoir of psychological resources that can be drawn upon during periods of stress. These resources include cognitive flexibility, emotional regulation capacity, social support networks, and physical health. Crucially, the reservoir can be replenished through restorative activities such as adequate sleep, meaningful social interaction, and engagement with personally significant tasks, but it can also be depleted through prolonged stress without adequate recovery. The model explains why even highly resilient individuals may eventually exhibit signs of breakdown if stressors persist beyond their capacity for replenishment."
      },
      {
        id: "E",
        text: "A particularly compelling line of investigation concerns the role of sleep in maintaining psychological resilience. Research conducted at the Institute for Circadian and Sleep Science in Oslo examined winter-over crews at the Concordia Research Station in Antarctica, where periods of total darkness extend for several months. The study found that even modest sleep disruption — defined as a reduction of one to two hours per night over consecutive weeks — produced measurable declines in emotional regulation, social cohesion, and decision-making accuracy. Participants who maintained consistent sleep schedules, despite the absence of natural daylight cues, demonstrated markedly better psychological outcomes. This finding carries profound implications for long-duration space travel, particularly planned missions to Mars, where astronauts will face extended periods without Earth-normal day-night cycles."
      },
      {
        id: "F",
        text: "Social dynamics within small, isolated groups have also attracted considerable scholarly attention. Research by Dr. Elena Marchetti at the University of Melbourne's Centre for Extreme Environments examined the diaries and psychological assessments of crews participating in simulated Mars missions in the Utah desert. Marchetti identified a phenomenon she termed 'social thinning', whereby the quality of interpersonal relationships deteriorates progressively over time in the absence of external social input. Crew members who initially reported high levels of cohesion and mutual support began, after approximately four months, to exhibit patterns of withdrawal, heightened sensitivity to minor disagreements, and the formation of informal subgroups. Interestingly, groups that engaged in structured communal activities — shared meal preparation, collaborative problem-solving exercises, and scheduled recreational periods — experienced significantly slower rates of social thinning than those that did not."
      },
      {
        id: "G",
        text: "The implications of this research extend beyond space exploration. Professionals working in remote mining operations, offshore oil rigs, military deployments, and even contemporary work-from-home arrangements face analogous challenges. The COVID-19 pandemic provided an unexpected natural experiment, as millions of people worldwide suddenly found themselves navigating prolonged isolation and uncertainty. Studies published in the Journal of Applied Psychology during 2021 and 2022 confirmed that the same protective factors identified in ICE environments — structured routines, meaningful goal pursuit, social connectivity, and adequate rest — predicted better psychological outcomes among home-bound populations."
      },
      {
        id: "H",
        text: "Nevertheless, questions remain. Critics of the resilience paradigm argue that the concept has been over-extended, used to place undue responsibility on individuals for circumstances that are fundamentally structural or systemic. They contend that focusing on individual resilience can obscure the need for organisational and policy-level interventions that address the root causes of psychological distress. This critique has particular force in the context of extreme environments, where institutional decisions about mission duration, resource allocation, and communication infrastructure exert enormous influence on crew wellbeing regardless of individual psychological characteristics."
      },
      {
        id: "I",
        text: "Despite these debates, the trajectory of research in this domain points towards increasingly sophisticated interventions. Emerging work in real-time physiological monitoring, using wearable sensors to track heart rate variability, electrodermal activity, and sleep architecture, offers the possibility of detecting resilience depletion before it manifests as psychological breakdown. Machine learning algorithms trained on these data streams may soon enable mission support teams to predict which crew members are at greatest risk and intervene proactively."
      },
      {
        id: "J",
        text: "For now, the central lesson of extreme-environment psychology remains both simple and profound: resilience is not the absence of struggle but the capacity to navigate it. Understanding how that capacity operates, how it can be sustained, and how it sometimes fails, holds value not only for astronauts and polar explorers, but for anyone confronting the ordinary adversities of human life."
      }
    ]
  },
  {
    id: 2,
    title: "The Rise and Fall of Industrial Cities: A Comparative Archaeology",
    subtitle: "Exploring urban abandonment, archaeological records, and structural resilience across different historical periods.",
    wordCount: 880,
    paragraphs: [
      {
        id: "A",
        text: "The earliest known cities devoted primarily to manufacturing emerged not in the Industrial Revolution, but several millennia earlier. Tell Hamoukar, located in modern-day northeastern Syria, was a thriving urban centre of specialised production by approximately 3500 BCE. Excavations directed by the University of Chicago's Oriental Institute uncovered extensive workshop districts where mass-produced obsidian tools and ceramic vessels were manufactured for regional trade networks spanning hundreds of kilometres. What is remarkable about Hamoukar is not its early industrial character, but the suddenness of its collapse. Stratigraphic evidence indicates that the city was violently destroyed around 3200 BCE, with layers of burning and destruction debris separating the industrial phase from later, smaller-scale occupation. For decades, archaeologists attributed this destruction to military conquest by expanding Mesopotamian powers. However, recent chemical analysis of soil samples from the destruction layer has revealed elevated concentrations of sulphur and iron compounds inconsistent with ordinary building fires but consistent with bitumen-based incendiary weapons. This suggests that Hamoukar's downfall was not an accidental byproduct of regional conflict but a deliberate military target precisely because of its industrial wealth — a pattern that would repeat itself across history."
      },
      {
        id: "B",
        text: "The Roman imperial period offers another instructive example. The city of Ostia, situated at the mouth of the Tiber River, functioned as Rome's primary commercial and manufacturing hub during the first and second centuries CE. Archaeological surveys have mapped over one hundred warehouses, dozens of fulling workshops for textile processing, and extensive facilities for milling grain, baking bread, and producing fish sauce — the ancient world's equivalent of an industrial estate. Ostia's prosperity depended on the efficient movement of goods between the Mediterranean Sea and the capital, a system that required constant maintenance of harbour infrastructure and political stability in the provinces supplying raw materials. By the late third century, however, silting of the harbour had rendered it increasingly difficult for large ships to dock, while political instability in North Africa disrupted grain shipments. Rather than investing in new infrastructure or alternative technologies, Ostia's elite gradually withdrew their capital to Rome itself. Population declined steadily, and by the fifth century, the once-bustling manufacturing centre had contracted to a small village. Ostia's decline was not sudden but gradual, the product of cumulative infrastructural neglect and economic disinvestment — what one historian has called 'death by a thousand cuts'. The lesson is pertinent: urban industrial economies are vulnerable not only to catastrophic shocks but to slow erosion of the systems that sustain them."
      },
      {
        id: "C",
        text: "The medieval period provides a striking contrast in the form of the Flemish cloth towns — Bruges, Ghent, and Ypres — which dominated European textile production from the twelfth through the fifteenth centuries. Unlike the centralised manufacturing of Hamoukar and Ostia, the Flemish industrial economy was organised through an elaborate guild system that distributed production across numerous small workshops. This decentralised structure conferred remarkable resilience. When Bruges suffered the silting of its Zwin river access in the late fifteenth century, effectively cutting off maritime trade routes, Ghent quickly emerged as the region's dominant textile centre, having invested in canal infrastructure and river dredging technologies. The system as a whole adapted, even as individual cities rose and fell. What ultimately undermined the Flemish cloth industry was not infrastructure failure but technological displacement: the emergence of lighter, cheaper woollen fabrics produced in England using water-powered fulling mills. These mills dramatically reduced labour costs and enabled English producers to undercut Flemish prices across European markets. The guild-based system that had sustained the Flemish cities for centuries proved incapable of adopting the new mechanised technology, partly because of regulatory barriers and partly because the guilds' social structure resisted the centralisation of production that water-powered mills required."
      },
      {
        id: "D",
        text: "The modern era's most iconic industrial decline — the deindustrialisation of the American Rust Belt — has been extensively documented, but comparative archaeological perspectives enrich this understanding in unexpected ways. Archaeologist Dr. Sarah Thornton of the University of Pittsburgh has conducted extensive surveys of abandoned manufacturing sites in Pennsylvania, Ohio, and Michigan, documenting the physical remains of twentieth-century industry. Her work reveals striking parallels with earlier industrial collapses. In cities such as Youngstown, Ohio, the physical infrastructure of manufacturing — mills, factories, rail yards — was abandoned so rapidly that entire industrial landscapes were left largely intact, a phenomenon Thornton terms 'accelerated abandonment'. Unlike the gradual decay of Ostia, where buildings were systematically dismantled and materials recycled over centuries, Rust Belt abandonment occurred within a single generation, preserving industrial sites as what she describes as 'instant archaeological landscapes'. These sites present unique research opportunities, revealing the spatial organisation of labour, the material culture of industrial work, and the abrupt transition from production to abandonment."
      },
      {
        id: "E",
        text: "Perhaps the most significant insight from this comparative survey concerns the role of adaptability. Cities that survived economic transitions shared a capacity for institutional innovation. London, which evolved from a medieval manufacturing centre into a global financial hub, succeeded not because its industrial base remained strong, but because its economic institutions — banks, markets, legal frameworks — enabled the reallocation of capital from declining industries to emerging ones. Conversely, cities that tied their identities and institutions too tightly to a single industrial sector, whether obsidian tools, woollen cloth, or steel production, proved brittle. The pattern holds across millennia: economic monocultures, whether ancient or modern, are fragile."
      },
      {
        id: "F",
        text: "This is not to suggest that decline is inevitable or that cities are passive victims of larger economic forces. The archaeological record demonstrates that deliberate political choices — about infrastructure investment, technological adoption, educational systems, and institutional reform — shape urban trajectories decisively. In this sense, the ruins of Hamoukar, Ostia, and Youngstown are not merely warnings about the fragility of industrial civilisation, but also reminders that the fate of cities is, to a significant extent, written by the decisions their inhabitants make."
      }
    ]
  },
  {
    id: 3,
    title: "The Nature of Consciousness: Integrated Information and the Search for a Unified Theory",
    subtitle: "Exploring subjective experience, integrated information theory (IIT), global workspace theory (GWT), and clinical applications.",
    wordCount: 920,
    paragraphs: [
      {
        id: "A",
        text: "Consciousness presents a peculiar paradox for scientific inquiry. On one hand, nothing is more intimately familiar to us than our own subjective experience — the vivid panorama of sensations, thoughts, and emotions that constitutes our inner lives. On the other hand, this very familiarity has proven extraordinarily resistant to objective explanation. How does the electrical and chemical activity of billions of neurons give rise to the qualitative richness of experience? Why should any physical system be accompanied by subjective awareness at all? These questions, which the philosopher David Chalmers famously termed the 'hard problem of consciousness', have moved from the periphery of scientific respectability to occupy a central position in contemporary neuroscience, psychology, and philosophy of mind."
      },
      {
        id: "B",
        text: "Among the most ambitious theoretical frameworks to emerge in the last two decades is the Integrated Information Theory (IIT), developed principally by the neuroscientist Giulio Tononi at the University of Wisconsin-Madison. IIT begins from a striking premise: consciousness is identical to integrated information. More precisely, the theory proposes that any physical system that possesses a certain quantity of integrated information — denoted by the Greek letter phi (Φ) — is conscious, and that the quality of its conscious experience is determined by the specific structure of that information integration. A system's Φ value represents the extent to which its constituent parts interact in a way that generates information that is irreducible to the sum of its parts. A simple digital camera, for example, has many photoreceptors that respond independently to light, but the information each generates is not integrated across the system; the camera's Φ value is near zero, and according to IIT, it is not conscious. The human brain, by contrast, exhibits extraordinarily high integration, with countless neural interactions that produce information whose whole exceeds the sum of its parts."
      },
      {
        id: "C",
        text: "Empirical support for IIT has grown substantially. Perhaps the most compelling evidence comes from studies using transcranial magnetic stimulation (TMS) combined with electroencephalography (EEG) to assess the level of consciousness in patients with severe brain injuries. Researchers led by Dr. Marcello Massimini at the University of Milan developed a procedure known as the 'perturbational complexity index' (PCI), which involves delivering a brief magnetic pulse to the cortex and measuring the complexity of the resulting electrical response. In wakeful, conscious individuals, the brain's response is both widespread and differentiated — it activates diverse neural populations in complex, non-repeating patterns. In deep sleep, under anaesthesia, or in patients in a vegetative state, the response is either localised and simple or, conversely, a global but stereotyped wave that lacks differentiation. The PCI effectively measures a practical approximation of Φ, and studies have shown it can distinguish between conscious and unconscious states with remarkable accuracy, including identifying residual consciousness in patients diagnosed as vegetative who later recovered awareness."
      },
      {
        id: "D",
        text: "Despite its empirical traction, IIT has attracted substantial criticism. One major objection concerns the theory's commitment to panpsychism — the view that consciousness might be far more widespread in the universe than commonly assumed. Because IIT identifies consciousness with integrated information in any sufficiently organised system, it implies that certain artificial neural networks, perhaps even relatively simple ones, could possess some degree of phenomenal experience. This conclusion strikes many philosophers and scientists as implausible, even absurd. The philosopher John Searle has argued that IIT confuses the mere processing of information with genuine subjective experience, which he contends requires specific biological machinery that artificial systems lack. Tononi and his collaborators have responded by clarifying that IIT does not predict consciousness in current digital computers, because digital architectures operate through discrete, sequential processing rather than the dense, bidirectional integration characteristic of biological neural networks. Nevertheless, the spectre of conscious machines remains a point of vigorous debate."
      },
      {
        id: "E",
        text: "A second line of criticism targets the theory's explanatory scope. Critics, including the neuroscientist Anil Seth, have argued that IIT offers a powerful account of the level of consciousness — that is, whether a system is conscious at all — but provides limited insight into the specific contents of consciousness. How does integrated information theory explain why the experience of seeing red differs from the experience of tasting cinnamon, or why the quality of auditory perception differs from that of visual perception? Tononi has attempted to address this through the concept of the 'qualitative structure' of information integration, arguing that each conscious experience corresponds to a unique 'shape' in a high-dimensional informational space. However, critics maintain that this remains a promissory note rather than a working explanation, and that the theory has yet to generate specific, testable predictions about the relationship between neural activity and particular experiential qualities."
      },
      {
        id: "F",
        text: "An alternative approach, the Global Workspace Theory (GWT), originally formulated by the psychologist Bernard Baars and later developed by Stanislas Dehaene and others, offers a competing framework. GWT proposes that consciousness arises when information gains access to a central 'workspace' — a distributed network of neural processes that makes information available to a wide range of cognitive systems, including attention, memory, language, and voluntary action. Unconscious information, by contrast, remains confined to specialised, modular processors. The theory has generated a substantial body of experimental evidence, particularly through studies of 'subliminal' processing, in which stimuli presented below the threshold of awareness nonetheless activate specialised brain regions without engaging the broader workspace. GWT's strength lies in its detailed account of the cognitive and neural mechanisms that distinguish conscious from unconscious processing. Its weakness, according to critics, is that it largely sidesteps the hard problem: it explains the functional role of conscious information but does not explain why that information should be accompanied by subjective experience at all."
      },
      {
        id: "G",
        text: "In recent years, efforts have emerged to reconcile these competing frameworks. Some theorists have suggested that IIT and GWT may be complementary rather than contradictory — IIT addressing the ontological question of what consciousness is, and GWT addressing the functional question of how conscious information is accessed and used. The philosopher Andy Clark has proposed an 'extended consciousness' framework, drawing on his earlier work on the extended mind, which suggests that conscious experience may sometimes extend beyond the biological brain into technological and environmental structures. Meanwhile, advances in artificial intelligence have given the debate new urgency. As AI systems become increasingly sophisticated, the question of whether they could possess consciousness — or even whether we could reliably detect it if they did — has moved from speculative philosophy to pressing practical concern."
      },
      {
        id: "H",
        text: "What unites these diverse approaches is a shared recognition that consciousness research has entered a genuinely interdisciplinary phase, requiring collaboration between neuroscience, psychology, philosophy, computer science, and physics. The stakes are considerable. A mature science of consciousness would not only transform our understanding of the human mind but would carry profound ethical implications — for the treatment of patients with disorders of consciousness, for the design of artificial systems, and for our place in the natural order. The path forward remains contested, but the question no longer seems unanswerable. For the first time in human history, the tools exist to investigate consciousness with scientific rigour, and the only certainty is that the answers will be more surprising than we can presently imagine."
      }
    ]
  }
];

export const questions: Question[] = [
  // PASSAGE 1: Q1 - Q13
  {
    id: 1,
    passage: 1,
    type: 'TFNG',
    prompt: "Early research into extreme-environment psychology was based entirely on personal narratives of survival.",
    correctAnswer: "FALSE",
    explanation: "Paragraph A states that extreme-environment psychology shifted from anecdotal accounts (personal narratives) toward rigorous empirical investigation over the past five decades, and Paragraph B mentions systematic studies starting in the 1960s with Antarctic research stations. This means early research had some anecdotal basis but systematic research began with station crews, so it wasn't based entirely on personal narratives.",
    evidence: "This field, known broadly as extreme-environment psychology, has undergone significant transformation over the past five decades, shifting from anecdotal accounts of heroic survival towards rigorous empirical investigation.",
    paragraph: "A"
  },
  {
    id: 2,
    passage: 1,
    type: 'TFNG',
    prompt: "The 'Resilience Reservoir' model was developed at a single European research institution.",
    correctAnswer: "TRUE",
    explanation: "Paragraph D states that the 'Resilience Reservoir' model was proposed by psychologists at the University of Cambridge's Institute for Psychological Research. The University of Cambridge is located in the UK (Europe), making it a single European research institution.",
    evidence: "One of the most influential frameworks to emerge from this research is the 'Resilience Reservoir' model, proposed by psychologists at the University of Cambridge's Institute for Psychological Research.",
    paragraph: "D"
  },
  {
    id: 3,
    passage: 1,
    type: 'TFNG',
    prompt: "Crew members on the International Space Station showed consistent psychological performance throughout their missions.",
    correctAnswer: "FALSE",
    explanation: "Paragraph C states that tracking astronauts on the ISS revealed that resilience fluctuates significantly over time rather than remaining stable or consistent.",
    evidence: "Longitudinal studies conducted by the European Space Agency, tracking astronauts during prolonged missions aboard the International Space Station, revealed that resilience fluctuates significantly over time.",
    paragraph: "C"
  },
  {
    id: 4,
    passage: 1,
    type: 'TFNG',
    prompt: "The Oslo study found that sleep disruption in Antarctic crews affected teamwork as well as individual cognition.",
    correctAnswer: "TRUE",
    explanation: "Paragraph E explains that sleep disruption produced declines in emotional regulation and decision-making accuracy (individual cognition) and also in social cohesion (teamwork).",
    evidence: "The study found that even modest sleep disruption — defined as a reduction of one to two hours per night over consecutive weeks — produced measurable declines in emotional regulation, social cohesion, and decision-making accuracy.",
    paragraph: "E"
  },
  {
    id: 5,
    passage: 1,
    type: 'TFNG',
    prompt: "Dr. Marchetti's research was conducted exclusively at a field site in North America.",
    correctAnswer: "NOT GIVEN",
    explanation: "Paragraph F mentions Dr. Elena Marchetti's research examined crews in the Utah desert (which is in North America), but there is no information about whether her research was conducted exclusively at this site.",
    evidence: "Research by Dr. Elena Marchetti at the University of Melbourne's Centre for Extreme Environments examined the diaries and psychological assessments of crews participating in simulated Mars missions in the Utah desert.",
    paragraph: "F"
  },
  {
    id: 6,
    passage: 1,
    type: 'SUMMARY_COMPLETION',
    prompt: "The 'Resilience Reservoir' model describes psychological resources as finite. These resources include [cognitive flexibility], the capacity to regulate emotions, access to social support, and physical wellbeing.",
    correctAnswer: "cognitive flexibility",
    explanation: "Paragraph D explicitly lists cognitive flexibility as one of the finite psychological resources.",
    evidence: "These resources include cognitive flexibility, emotional regulation capacity, social support networks, and physical health.",
    paragraph: "D"
  },
  {
    id: 7,
    passage: 1,
    type: 'SUMMARY_COMPLETION',
    prompt: "The model suggests that restorative activities such as obtaining adequate sleep and engaging in [personally significant tasks] can replenish these resources.",
    correctAnswer: "personally significant tasks",
    explanation: "Paragraph D states that the reservoir can be replenished through restorative activities such as adequate sleep, meaningful social interaction, and engagement with personally significant tasks.",
    evidence: "Crucially, the reservoir can be replenished through restorative activities such as adequate sleep, meaningful social interaction, and engagement with personally significant tasks...",
    paragraph: "D"
  },
  {
    id: 8,
    passage: 1,
    type: 'SUMMARY_COMPLETION',
    prompt: "However, if stress continues without sufficient [recovery], even resilient individuals may experience psychological breakdown.",
    correctAnswer: "recovery",
    explanation: "Paragraph D states that the reservoir can be depleted through prolonged stress without adequate recovery, leading to signs of breakdown.",
    evidence: "but it can also be depleted through prolonged stress without adequate recovery. The model explains why even highly resilient individuals may eventually exhibit signs of breakdown if stressors persist beyond their capacity for replenishment.",
    paragraph: "D"
  },
  {
    id: 9,
    passage: 1,
    type: 'SUMMARY_COMPLETION',
    prompt: "The model provides a useful framework for understanding why the [resilience] of individuals may alter over time.",
    correctAnswer: "resilience",
    explanation: "Paragraph C and D discuss how and why resilience fluctuates and alters over time instead of remaining static.",
    evidence: "This temporal pattern challenged the assumption that resilience, once established, remains stable.",
    paragraph: "C"
  },
  {
    id: 10,
    passage: 1,
    type: 'MULTIPLE_CHOICE',
    prompt: "According to Paragraph E, what did the study at Concordia Research Station find regarding sleep disruption?",
    options: [
      "A It only had a negative impact on physical health markers.",
      "B It was experienced by all participants to the same degree.",
      "C Even modest reductions in sleep led to drops in social cohesion and decision-making accuracy.",
      "D It was completely prevented by the presence of natural daylight."
    ],
    correctAnswer: "C",
    explanation: "Paragraph E states that even modest sleep disruption — defined as a reduction of one to two hours per night — produced measurable declines in emotional regulation, social cohesion, and decision-making accuracy.",
    evidence: "The study found that even modest sleep disruption — defined as a reduction of one to two hours per night over consecutive weeks — produced measurable declines in emotional regulation, social cohesion, and decision-making accuracy.",
    paragraph: "E"
  },
  {
    id: 11,
    passage: 1,
    type: 'MULTIPLE_CHOICE',
    prompt: "What did Dr. Elena Marchetti observe about small, isolated groups in her simulated Mars missions research?",
    options: [
      "A Interpersonal relations tended to improve over longer durations.",
      "B Crew members experienced a progressive deterioration of relationships over time.",
      "C The formation of informal subgroups always prevented conflicts.",
      "D Group cohesion remained high and stable without any external social input."
    ],
    correctAnswer: "B",
    explanation: "Paragraph F mentions Dr. Marchetti identified 'social thinning', a phenomenon where the quality of interpersonal relationships deteriorates progressively over time in the absence of external social input.",
    evidence: "Marchetti identified a phenomenon she termed 'social thinning', whereby the quality of interpersonal relationships deteriorates progressively over time in the absence of external social input.",
    paragraph: "F"
  },
  {
    id: 12,
    passage: 1,
    type: 'MULTIPLE_CHOICE',
    prompt: "Which of the following slower-down methods for 'social thinning' is highlighted in Dr. Marchetti's findings?",
    options: [
      "A Scheduling separate individual recreational periods.",
      "B Engaging in structured communal tasks such as shared food preparation.",
      "C Avoiding sensitive topics during minor disagreements.",
      "D Reducing the frequency of collaborative problem-solving exercises."
    ],
    correctAnswer: "B",
    explanation: "Paragraph F notes that groups engaging in structured communal activities, such as shared meal preparation, experienced significantly slower rates of social thinning.",
    evidence: "Interestingly, groups that engaged in structured communal activities — shared meal preparation, collaborative problem-solving exercises, and scheduled recreational periods — experienced significantly slower rates of social thinning than those that did not.",
    paragraph: "F"
  },
  {
    id: 13,
    passage: 1,
    type: 'MULTIPLE_CHOICE',
    prompt: "What did the research published during the COVID-19 pandemic confirm about protective factors?",
    options: [
      "A Protective factors from extreme environments were ineffective for home-bound populations.",
      "B Only individuals with prior space travel training maintained psychological wellbeing.",
      "C The same protective factors from ICE settings predicted better mental outcomes for isolated populations.",
      "D Social connectivity was less important than physical rest during pandemic lockdowns."
    ],
    correctAnswer: "C",
    explanation: "Paragraph G mentions that studies confirmed the same protective factors identified in ICE environments predicted better psychological outcomes among home-bound populations.",
    evidence: "Studies published in the Journal of Applied Psychology during 2021 and 2022 confirmed that the same protective factors identified in ICE environments — structured routines, meaningful goal pursuit, social connectivity, and adequate rest — predicted better psychological outcomes among home-bound populations.",
    paragraph: "G"
  },

  // PASSAGE 2: Q14 - Q26
  {
    id: 14,
    passage: 2,
    type: 'MATCHING_INFO',
    prompt: "A reference to a change in infrastructure that directly contributed to urban economic decline.",
    correctAnswer: "B",
    explanation: "Paragraph B explains that the silting of Ostia's harbor, rendering it difficult for large vessels to dock, directly contributed to its gradual decline and loss of prosperity.",
    evidence: "By the late third century, however, silting of the harbour had rendered it increasingly difficult for large ships to dock...",
    paragraph: "B"
  },
  {
    id: 15,
    passage: 2,
    type: 'MATCHING_INFO',
    prompt: "A comparison between rapid and gradual forms of urban industrial collapse.",
    correctAnswer: "D",
    explanation: "Paragraph D contrasts the gradual, multi-century decay of Ostia with the extremely rapid 'accelerated abandonment' of the American Rust Belt occurring within a single generation.",
    evidence: "Unlike the gradual decay of Ostia, where buildings were systematically dismantled and materials recycled over centuries, Rust Belt abandonment occurred within a single generation...",
    paragraph: "D"
  },
  {
    id: 16,
    passage: 2,
    type: 'MATCHING_INFO',
    prompt: "The identification of a weapon used in the destruction of an ancient city.",
    correctAnswer: "A",
    explanation: "Paragraph A states that soil analyses of Tell Hamoukar's destruction layer revealed residue consistent with bitumen-based incendiary weapons.",
    evidence: "However, recent chemical analysis of soil samples from the destruction layer has revealed elevated concentrations of sulphur and iron compounds inconsistent with ordinary building fires but consistent with bitumen-based incendiary weapons.",
    paragraph: "A"
  },
  {
    id: 17,
    passage: 2,
    type: 'MATCHING_INFO',
    prompt: "An example of an urban economic system that demonstrated flexibility through decentralisation.",
    correctAnswer: "C",
    explanation: "Paragraph C describes the Flemish cloth towns' decentralized system organized around guilds, which distributed production across small workshops, conferring remarkable resilience when individual cities declined.",
    evidence: "Unlike the centralised manufacturing of Hamoukar and Ostia, the Flemish industrial economy was organised through an elaborate guild system that distributed production across numerous small workshops. This decentralised structure conferred remarkable resilience.",
    paragraph: "C"
  },
  {
    id: 18,
    passage: 2,
    type: 'MATCHING_INFO',
    prompt: "A description of how industrial sites from the twentieth century have been preserved in their original state.",
    correctAnswer: "D",
    explanation: "Paragraph D describes Dr. Sarah Thornton's work documenting Youngstown, Ohio, where the rapid abandonment preserved entire industrial landscapes largely intact as 'instant archaeological landscapes'.",
    evidence: "In cities such as Youngstown, Ohio, the physical infrastructure of manufacturing — mills, factories, rail yards — was abandoned so rapidly that entire industrial landscapes were left largely intact... preserving industrial sites as what she describes as 'instant archaeological landscapes'.",
    paragraph: "D"
  },
  {
    id: 19,
    passage: 2,
    type: 'MATCHING_INFO',
    prompt: "A mention of the role of capital reallocation in successful urban economic transformation.",
    correctAnswer: "E",
    explanation: "Paragraph E highlights London's transformation from a medieval manufacturing center to a global financial hub due to flexible economic institutions that enabled capital to reallocate from declining to emerging sectors.",
    evidence: "London, which evolved from a medieval manufacturing centre into a global financial hub, succeeded not because its industrial base remained strong, but because its economic institutions — banks, markets, legal frameworks — enabled the reallocation of capital...",
    paragraph: "E"
  },
  {
    id: 20,
    passage: 2,
    type: 'MULTIPLE_CHOICE',
    prompt: "According to the passage, what was the primary reason for Ostia's decline?",
    options: [
      "A Military conquest by an invading force",
      "B A catastrophic fire that destroyed harbour facilities",
      "C Progressive deterioration of key infrastructure combined with reduced investment",
      "D Competition from rival manufacturing centres in North Africa"
    ],
    correctAnswer: "C",
    explanation: "Paragraph B explicitly states that Ostia's decline was gradual, the product of cumulative infrastructural neglect (such as harbour silting) and economic disinvestment.",
    evidence: "Ostia's decline was not sudden but gradual, the product of cumulative infrastructural neglect and economic disinvestment — what one historian has called 'death by a thousand cuts'.",
    paragraph: "B"
  },
  {
    id: 21,
    passage: 2,
    type: 'MULTIPLE_CHOICE',
    prompt: "What does the passage suggest about the Flemish guild system?",
    options: [
      "A It was more efficient than English textile production methods",
      "B It hindered the adoption of labour-saving technology",
      "C It was deliberately dismantled by political authorities",
      "D It originated in response to harbour silting at Bruges"
    ],
    correctAnswer: "B",
    explanation: "Paragraph C explains that the guild system's social structure and regulatory barriers resisted the adoption and centralisation required by the newly emerging water-powered fulling mills of England.",
    evidence: "The guild-based system that had sustained the Flemish cities for centuries proved incapable of adopting the new mechanised technology, partly because of regulatory barriers and partly because the guilds' social structure resisted the centralisation...",
    paragraph: "C"
  },
  {
    id: 22,
    passage: 2,
    type: 'MULTIPLE_CHOICE',
    prompt: "How does Dr. Thornton's research contribute to the study of industrial decline?",
    options: [
      "A It demonstrates that modern industrial collapse was slower than ancient examples",
      "B It provides evidence that American industrial sites are older than previously thought",
      "C It shows that contemporary deindustrialisation preserved physical evidence for study",
      "D It proves that rapid abandonment was unique to the twentieth century"
    ],
    correctAnswer: "C",
    explanation: "Paragraph D states that Dr. Thornton's work on rapidly abandoned Rust Belt sites preserves entire industrial landscapes as intact 'instant archaeological landscapes', revealing spatial organization and material culture.",
    evidence: "Rust Belt abandonment occurred within a single generation, preserving industrial sites as what she describes as 'instant archaeological landscapes'. These sites present unique research opportunities...",
    paragraph: "D"
  },
  {
    id: 23,
    passage: 2,
    type: 'MATCHING_ENDINGS',
    prompt: "The destruction of Tell Hamoukar []",
    options: [
      "A: was driven by the deliberate targeting of its productive capacity.",
      "B: was enabled by institutional frameworks that allowed economic restructuring.",
      "C: was caused primarily by widespread disease within the workforce.",
      "D: was facilitated by a production system that did not rely on centralisation.",
      "E: was the result of a single catastrophic natural disaster.",
      "F: was accelerated by the introduction of tariffs on imported goods.",
      "G: was characterised by the systematic salvage and reuse of building materials.",
      "H: was preceded by a period of sustained population growth."
    ],
    correctAnswer: "A",
    explanation: "Paragraph A states that chemical analysis indicates Tell Hamoukar was deliberately targeted and destroyed with bitumen-based incendiary weapons due to its industrial wealth.",
    evidence: "This suggests that Hamoukar's downfall was not an accidental byproduct of regional conflict but a deliberate military target precisely because of its industrial wealth...",
    paragraph: "A"
  },
  {
    id: 24,
    passage: 2,
    type: 'MATCHING_ENDINGS',
    prompt: "The resilience of the Flemish cloth towns []",
    options: [
      "A: was driven by the deliberate targeting of its productive capacity.",
      "B: was enabled by institutional frameworks that allowed economic restructuring.",
      "C: was caused primarily by widespread disease within the workforce.",
      "D: was facilitated by a production system that did not rely on centralisation.",
      "E: was the result of a single catastrophic natural disaster.",
      "F: was accelerated by the introduction of tariffs on imported goods.",
      "G: was characterised by the systematic salvage and reuse of building materials.",
      "H: was preceded by a period of sustained population growth."
    ],
    correctAnswer: "D",
    explanation: "Paragraph C states that the Flemish industrial economy's decentralized structure (organized via guilds across small workshops) conferred remarkable resilience on the system.",
    evidence: "Unlike the centralised manufacturing of Hamoukar and Ostia, the Flemish industrial economy was organised through an elaborate guild system that distributed production across numerous small workshops. This decentralised structure conferred remarkable resilience.",
    paragraph: "C"
  },
  {
    id: 25,
    passage: 2,
    type: 'MATCHING_ENDINGS',
    prompt: "The transition of London's economy []",
    options: [
      "A: was driven by the deliberate targeting of its productive capacity.",
      "B: was enabled by institutional frameworks that allowed economic restructuring.",
      "C: was caused primarily by widespread disease within the workforce.",
      "D: was facilitated by a production system that did not rely on centralisation.",
      "E: was the result of a single catastrophic natural disaster.",
      "F: was accelerated by the introduction of tariffs on imported goods.",
      "G: was characterised by the systematic salvage and reuse of building materials.",
      "H: was preceded by a period of sustained population growth."
    ],
    correctAnswer: "B",
    explanation: "Paragraph E highlights that London succeeded in transition because its financial institutions, markets, and legal systems enabled the reallocation of capital to emerging industries.",
    evidence: "London... succeeded not because its industrial base remained strong, but because its economic institutions — banks, markets, legal frameworks — enabled the reallocation of capital from declining industries to emerging ones.",
    paragraph: "E"
  },
  {
    id: 26,
    passage: 2,
    type: 'MATCHING_ENDINGS',
    prompt: "The urban decline of Ostia []",
    options: [
      "A: was driven by the deliberate targeting of its productive capacity.",
      "B: was enabled by institutional frameworks that allowed economic restructuring.",
      "C: was caused primarily by widespread disease within the workforce.",
      "D: was facilitated by a production system that did not rely on centralisation.",
      "E: was the result of a single catastrophic natural disaster.",
      "F: was accelerated by the introduction of tariffs on imported goods.",
      "G: was characterised by the systematic salvage and reuse of building materials.",
      "H: was preceded by a period of sustained population growth."
    ],
    correctAnswer: "G",
    explanation: "Paragraph D contrasts Ostia's gradual decay, where buildings were systematically dismantled and materials recycled, with the American Rust Belt.",
    evidence: "Unlike the gradual decay of Ostia, where buildings were systematically dismantled and materials recycled over centuries...",
    paragraph: "D"
  },

  // PASSAGE 3: Q27 - Q40
  {
    id: 27,
    passage: 3,
    type: 'MATCHING_INFO',
    prompt: "A description of a technique used to assess consciousness levels in non-responsive patients.",
    correctAnswer: "C",
    explanation: "Section C introduces the 'perturbational complexity index' (PCI) developed by Dr. Marcello Massimini, which measures cortical response complexity via EEG after a magnetic pulse, to accurately assess consciousness levels in non-responsive (e.g., vegetative) patients.",
    evidence: "Researchers led by Dr. Marcello Massimini at the University of Milan developed a procedure known as the 'perturbational complexity index' (PCI), which involves delivering a brief magnetic pulse to the cortex and measuring the complexity of the resulting electrical response... distinguish between conscious and unconscious states... including identifying residual consciousness in patients diagnosed as vegetative...",
    paragraph: "C"
  },
  {
    id: 28,
    passage: 3,
    type: 'MATCHING_INFO',
    prompt: "A philosophical objection to Integrated Information Theory concerning the possible consciousness of non-biological systems.",
    correctAnswer: "D",
    explanation: "Section D outlines the objection that IIT's definition of integrated information implies that artificial neural networks or simple non-biological systems could possess phenomenal experience (panpsychism), which John Searle and others critique as implausible.",
    evidence: "Because IIT identifies consciousness with integrated information in any sufficiently organised system, it implies that certain artificial neural networks... could possess some degree of phenomenal experience. ... The philosopher John Searle has argued that IIT confuses the mere processing of information with genuine subjective experience...",
    paragraph: "D"
  },
  {
    id: 29,
    passage: 3,
    type: 'MATCHING_INFO',
    prompt: "An account of how one theory fails to address the fundamental question of why subjective experience exists.",
    correctAnswer: "F",
    explanation: "Section F notes that the Global Workspace Theory (GWT) explains the cognitive and functional roles of conscious information processing but, according to critics, sidesteps the 'hard problem' of why those processes are accompanied by subjective experience.",
    evidence: "Its weakness, according to critics, is that it largely sidesteps the hard problem: it explains the functional role of conscious information but does not explain why that information should be accompanied by subjective experience at all.",
    paragraph: "F"
  },
  {
    id: 30,
    passage: 3,
    type: 'MATCHING_INFO',
    prompt: "A reference to the potential ethical consequences of a complete scientific understanding of consciousness.",
    correctAnswer: "H",
    explanation: "Section H highlights that a mature science of consciousness would carry profound ethical implications for designing artificial systems, treating disorders of consciousness in patients, and understanding our place in nature.",
    evidence: "A mature science of consciousness would not only transform our understanding of the human mind but would carry profound ethical implications — for the treatment of patients with disorders of consciousness, for the design of artificial systems, and for our place in the natural order.",
    paragraph: "H"
  },
  {
    id: 31,
    passage: 3,
    type: 'MATCHING_INFO',
    prompt: "A comparison of the explanatory strengths of two major theories of consciousness.",
    correctAnswer: "G",
    explanation: "Section G suggests that IIT and GWT might be complementary, with IIT addressing the ontological question (what consciousness is) and GWT addressing the functional question (how information is accessed/used).",
    evidence: "Some theorists have suggested that IIT and GWT may be complementary rather than contradictory — IIT addressing the ontological question of what consciousness is, and GWT addressing the functional question of how conscious information is accessed and used.",
    paragraph: "G"
  },
  {
    id: 32,
    passage: 3,
    type: 'MATCHING_INFO',
    prompt: "A statement that the degree of integrated information in a simple electronic device is essentially zero.",
    correctAnswer: "B",
    explanation: "Section B uses a simple digital camera as an example of a physical device whose information is not integrated across photoreceptors, resulting in a Φ value near zero.",
    evidence: "A simple digital camera, for example, has many photoreceptors that respond independently to light... the camera's Φ value is near zero, and according to IIT, it is not conscious.",
    paragraph: "B"
  },
  {
    id: 33,
    passage: 3,
    type: 'MATCHING_INFO',
    prompt: "A proposal regarding the possible extension of conscious experience beyond the brain.",
    correctAnswer: "G",
    explanation: "Section G details Andy Clark's proposed 'extended consciousness' framework, drawing on the extended mind, where conscious experience may extend into technological and environmental structures.",
    evidence: "The philosopher Andy Clark has proposed an 'extended consciousness' framework, drawing on his earlier work on the extended mind, which suggests that conscious experience may sometimes extend beyond the biological brain into technological and environmental structures.",
    paragraph: "G"
  },
  {
    id: 34,
    passage: 3,
    type: 'SENTENCE_COMPLETION',
    prompt: "In IIT, the symbol Φ is used to denote the amount of [integrated information] in a physical system.",
    correctAnswer: "integrated information",
    explanation: "Section B explains that Φ represents the quantity of integrated information within a physical system.",
    evidence: "any physical system that possesses a certain quantity of integrated information — denoted by the Greek letter phi (Φ) — is conscious",
    paragraph: "B"
  },
  {
    id: 35,
    passage: 3,
    type: 'SENTENCE_COMPLETION',
    prompt: "The 'qualitative structure' of integrated information is described as having a distinct [shape] in a high-dimensional space.",
    correctAnswer: "shape",
    explanation: "Section E details that Tononi's response to qualitative differences is that each conscious experience corresponds to a unique 'shape' in high-dimensional informational space.",
    evidence: "arguing that each conscious experience corresponds to a unique 'shape' in a high-dimensional informational space.",
    paragraph: "E"
  },
  {
    id: 36,
    passage: 3,
    type: 'SENTENCE_COMPLETION',
    prompt: "Massimini's PCI technique uses a magnetic pulse and [electroencephalography] to measure brain responses.",
    correctAnswer: "electroencephalography",
    explanation: "Section C details that Massimini's TMS-EEG approach delivers magnetic cortical pulses and measures complexity using electroencephalography (EEG).",
    evidence: "using transcranial magnetic stimulation (TMS) combined with electroencephalography (EEG) to assess the level of consciousness",
    paragraph: "C"
  },
  {
    id: 37,
    passage: 3,
    type: 'YNNG',
    prompt: "Integrated Information Theory has been more influential than Global Workspace Theory in clinical settings.",
    correctAnswer: "NOT GIVEN",
    explanation: "The passage mentions clinical evaluations (TMS-EEG, PCI) based on IIT's premise, but does not compare the relative clinical influence of GWT and IIT.",
    evidence: "The PCI effectively measures a practical approximation of Φ, and studies have shown it can distinguish between conscious and unconscious states with remarkable accuracy...",
    paragraph: "C"
  },
  {
    id: 38,
    passage: 3,
    type: 'YNNG',
    prompt: "The author believes that the 'hard problem' of consciousness is now solvable using existing scientific methods.",
    correctAnswer: "NO",
    explanation: "The author mentions that while we have tools to investigate consciousness with scientific rigour and the question is no longer unanswerable, the path forward is still highly contested and far from solved.",
    evidence: "The path forward remains contested, but the question no longer seems unanswerable. For the first time in human history, the tools exist to investigate consciousness with scientific rigour...",
    paragraph: "H"
  },
  {
    id: 39,
    passage: 3,
    type: 'YNNG',
    prompt: "Critics of IIT claim that it has failed to provide detailed explanations of qualitative differences between conscious experiences.",
    correctAnswer: "YES",
    explanation: "Section E explains that neuroscientist critics like Anil Seth argue IIT provides limited insight into specific conscious contents and differences (e.g., seeing red vs. tasting cinnamon), and that Tononi's 'shapes' concept remains a promissory note rather than a working explanation.",
    evidence: "Critics, including the neuroscientist Anil Seth, have argued that IIT... provides limited insight into the specific contents of consciousness. ... critics maintain that this remains a promissory note rather than a working explanation...",
    paragraph: "E"
  },
  {
    id: 40,
    passage: 3,
    type: 'YNNG',
    prompt: "The Global Workspace Theory provides a complete answer to the question of why consciousness accompanies certain neural processes.",
    correctAnswer: "NO",
    explanation: "Section F notes that GWT's primary weakness is that it sidesteps the hard problem, failing to explain why certain functional workspace processes should be accompanied by subjective experience at all.",
    evidence: "Its weakness, according to critics, is that it largely sidesteps the hard problem: it explains the functional role of conscious information but does not explain why that information should be accompanied by subjective experience at all.",
    paragraph: "F"
  }
];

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

