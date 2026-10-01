export interface VocabWordItem {
  id: string;
  word: string;
  pronunciation?: string;
  partOfSpeech: "noun" | "verb" | "adjective" | "adverb" | "collocation" | "idiom";
  meaning: string;
  synonyms: string[];
  collocations?: string[];
  ieltsBand: "Band 7.0+" | "Band 7.5+" | "Band 8.0+" | "Band 8.5+";
  topic: "Environment & Climate" | "Technology & AI" | "Education & Learning" | "Society & Culture" | "Economy & Business" | "Health & Medicine" | "Arts & Architecture" | "Urbanization & Cities" | "Science & Research";
  exampleSentence: string;
}

export const VOCAB_2500_PDF_URL = "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/sign/Practice%20Asset/ADVANCE%20VOCAB/IELTS_Vocab_2500.pdf?token=eyJraWQiOiIwNjViOGFlOC01OTU3LTQ0MTUtYWQ0Zi03MjdkMjUwOWUxMDIiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJQcmFjdGljZSBBc3NldC9BRFZBTkNFIFZPQ0FCL0lFTFRTX1ZvY2FiXzI1MDAucGRmIiwic2NvcGUiOiJkb3dubG9hZCIsImlhdCI6MTc4OTc5ODQ2MSwiZXhwIjoyMTA1MTU4NDYxfQ.eNVTdI9VosibwOekQNpwRkv7EFaYF74hBjoJNYtyd6c";

export const officialVocabList: VocabWordItem[] = [
  {
    id: "v-1",
    word: "Mitigate",
    pronunciation: "/ˈmɪt.ɪ.ɡeɪt/",
    partOfSpeech: "verb",
    meaning: "To make something less severe, harmful, or painful.",
    synonyms: ["Alleviate", "Attenuate", "Diminish", "Lessen"],
    collocations: ["mitigate the impact", "mitigate climate risk", "mitigate negative effects"],
    ieltsBand: "Band 8.0+",
    topic: "Environment & Climate",
    exampleSentence: "Governments must enforce green industrial regulations to mitigate the adverse impacts of global carbon emissions."
  },
  {
    id: "v-2",
    word: "Ubiquitous",
    pronunciation: "/juːˈbɪk.wɪ.təs/",
    partOfSpeech: "adjective",
    meaning: "Present, appearing, or found everywhere.",
    synonyms: ["Omnipresent", "Pervasive", "Universal"],
    collocations: ["ubiquitous presence", "become ubiquitous", "ubiquitous technology"],
    ieltsBand: "Band 8.5+",
    topic: "Technology & AI",
    exampleSentence: "Smartphones have become ubiquitous across modern urban society, revolutionizing daily interpersonal communication."
  },
  {
    id: "v-3",
    word: "Exacerbate",
    pronunciation: "/ɪɡˈzæs.ə.beɪt/",
    partOfSpeech: "verb",
    meaning: "To make a problem, situation, or negative feeling worse.",
    synonyms: ["Aggravate", "Worsen", "Intensify"],
    collocations: ["exacerbate the problem", "exacerbate poverty", "exacerbate inequality"],
    ieltsBand: "Band 8.0+",
    topic: "Society & Culture",
    exampleSentence: "Unplanned urbanization can exacerbate traffic congestion and place immense strain on public healthcare systems."
  },
  {
    id: "v-4",
    word: "Proliferation",
    pronunciation: "/prəˌlɪf.əˈreɪ.ʃən/",
    partOfSpeech: "noun",
    meaning: "Rapid increase in the number or amount of something.",
    synonyms: ["Escalation", "Surge", "Multiplication"],
    collocations: ["proliferation of digital devices", "nuclear proliferation", "rapid proliferation"],
    ieltsBand: "Band 8.5+",
    topic: "Technology & AI",
    exampleSentence: "The rapid proliferation of generative artificial intelligence has initiated widespread educational restructuring."
  },
  {
    id: "v-5",
    word: "Detrimental",
    pronunciation: "/ˌdet.rɪˈmen.təl/",
    partOfSpeech: "adjective",
    meaning: "Causing harm, damage, or disadvantage.",
    synonyms: ["Damaging", "Inimical", "Deleterious", "Adverse"],
    collocations: ["detrimental effect", "detrimental to health", "detrimental consequences"],
    ieltsBand: "Band 7.5+",
    topic: "Health & Medicine",
    exampleSentence: "Excessive consumption of highly processed foods has a severely detrimental impact on adolescent cognitive health."
  },
  {
    id: "v-6",
    word: "Discrepancy",
    pronunciation: "/dɪˈskrep.ən.si/",
    partOfSpeech: "noun",
    meaning: "An illogical or surprising difference between two things that should be identical.",
    synonyms: ["Inconsistency", "Divergence", "Disparity"],
    collocations: ["significant discrepancy", "wage discrepancy", "apparent discrepancy"],
    ieltsBand: "Band 7.5+",
    topic: "Economy & Business",
    exampleSentence: "The statistical chart demonstrates a significant discrepancy in household expenditure between rural and urban demographics."
  },
  {
    id: "v-7",
    word: "Paradigm Shift",
    pronunciation: "/ˈpær.ə.daɪm ʃɪft/",
    partOfSpeech: "collocation",
    meaning: "A fundamental change in approach or underlying assumptions.",
    synonyms: ["Radical transformation", "Fundamental reform", "Revolutionary change"],
    collocations: ["represent a paradigm shift", "trigger a paradigm shift"],
    ieltsBand: "Band 8.5+",
    topic: "Education & Learning",
    exampleSentence: "The transition to remote blended classrooms represents a paradigm shift in tertiary educational pedagogy."
  },
  {
    id: "v-8",
    word: "Sustainable",
    pronunciation: "/səˈsteɪ.nə.bəl/",
    partOfSpeech: "adjective",
    meaning: "Able to be maintained at a certain rate or level without depleting natural resources.",
    synonyms: ["Renewable", "Eco-friendly", "Viable"],
    collocations: ["sustainable development", "sustainable agriculture", "sustainable practices"],
    ieltsBand: "Band 7.0+",
    topic: "Environment & Climate",
    exampleSentence: "Investing in solar and wind infrastructures is imperative for fostering sustainable economic growth."
  },
  {
    id: "v-9",
    word: "Incentivize",
    pronunciation: "/ɪnˈsen.tɪ.vaɪz/",
    partOfSpeech: "verb",
    meaning: "To motivate or encourage someone to do something through incentives.",
    synonyms: ["Encourage", "Stimulate", "Spur"],
    collocations: ["incentivize green behavior", "incentivize employees", "tax incentives"],
    ieltsBand: "Band 8.0+",
    topic: "Economy & Business",
    exampleSentence: "Tax credits can effectively incentivize multinational corporations to reduce their reliance on fossil fuels."
  },
  {
    id: "v-10",
    word: "Pivotal",
    pronunciation: "/ˈpɪv.ə.təl/",
    partOfSpeech: "adjective",
    meaning: "Of crucial importance in relation to the development or success of something else.",
    synonyms: ["Crucial", "Vital", "Decisive", "Paramount"],
    collocations: ["play a pivotal role", "pivotal moment", "pivotal factor"],
    ieltsBand: "Band 7.5+",
    topic: "Education & Learning",
    exampleSentence: "Early childhood literacy plays a pivotal role in determining lifelong academic and occupational success."
  },
  {
    id: "v-11",
    word: "Egalitarian",
    pronunciation: "/ɪˌɡæl.ɪˈteə.ri.ən/",
    partOfSpeech: "adjective",
    meaning: "Believing in or based on the principle that all people are equal and deserve equal rights and opportunities.",
    synonyms: ["Democratic", "Equal", "Equitable"],
    collocations: ["egalitarian society", "egalitarian values", "egalitarian principles"],
    ieltsBand: "Band 8.5+",
    topic: "Society & Culture",
    exampleSentence: "Free universal tertiary education is a fundamental cornerstone of a truly egalitarian society."
  },
  {
    id: "v-12",
    word: "Congestion",
    pronunciation: "/kənˈdʒes.tʃən/",
    partOfSpeech: "noun",
    meaning: "The state of being congested with traffic or people.",
    synonyms: ["Overcrowding", "Bottleneck", "Gridlock"],
    collocations: ["traffic congestion", "alleviate congestion", "urban congestion"],
    ieltsBand: "Band 7.0+",
    topic: "Urbanization & Cities",
    exampleSentence: "Introducing comprehensive underground subway networks can alleviate chronic traffic congestion in megacities."
  }
];
