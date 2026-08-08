export interface WritingTask1 {
  id: string;
  type: "line" | "bar" | "pie" | "table" | "map" | "transport_line" | "museum_line" | "image";
  typeName: string;
  title: string;
  prompt: string;
  instruction: string;
  dataPoints: string;
  modelAnswer: string;
  imageUrl?: string;
}

export interface WritingTask2 {
  id: string;
  type: "agree_disagree" | "discuss_both" | "positive_negative" | "cause_solution" | "two_part";
  typeName: string;
  title: string;
  quote: string;
  prompt: string;
  instruction: string;
  modelAnswer: string;
}

export const writingTask1List: WritingTask1[] = [
  {
    id: "wt1_1",
    type: "image",
    typeName: "Writing Task 1",
    title: "Writing Test 1",
    prompt: "The visual diagram below represents Writing Task 1 for Test 1. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
    instruction: "Write at least 150 words.",
    dataPoints: "Academic visual prompt Test 1.",
    modelAnswer: "The provided chart illustrates the patterns of carbon dioxide emissions per capita across four distinct European countries (the UK, Sweden, Italy, and Portugal) over a forty-year timeframe from 1967 to 2007.\n\nOverall, it is evident that Sweden and the United Kingdom experienced an overall reduction in their per capita emissions during this period. Conversely, emissions in Italy and Portugal exhibited a persistent, steady upward trend throughout the entire duration.\n\nIn 1967, the United Kingdom was the largest polluter by a significant margin, emitting approximately 11 metric tonnes of CO2 per capita. This figure declined steadily over the subsequent decades, finishing at around 9 metric tonnes in 2007. Sweden’s emissions initially surged from 9 metric tonnes in 1967 to a peak of just over 10 metric tonnes in 1977, but then experienced a dramatic, consistent fall, ending at approximately 5.5 metric tonnes by 2007.\n\nIn contrast, emissions in Italy and Portugal grew steadily. Italy’s emissions rose from just above 4 metric tonnes in 1967 to nearly 8 tonnes in 2007. Portugal, starting as the lowest emitter at roughly 1 metric tonne, grew rapidly to equalize Sweden at approximately 5.5 metric tonnes by 2007.",
    imageUrl: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/WRITING%20TASK%201/TEST%201.jpg"
  },
  {
    id: "wt1_2",
    type: "image",
    typeName: "Writing Task 1",
    title: "Writing Test 2",
    prompt: "The visual diagram below represents Writing Task 1 for Test 2. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
    instruction: "Write at least 150 words.",
    dataPoints: "Academic visual prompt Test 2.",
    modelAnswer: "The diagram illustrates the sequential stages involved in the production of consumer sugar from sugar cane.\n\nOverall, the manufacturing process consists of a sequence of seven distinct physical and chemical stages, beginning with the growth of raw agricultural sugar cane and culminating in the final packaging of refined sugar crystals.\n\nInitially, sugar cane is cultivated in warm climates, requiring approximately 12 to 18 months to reach maturity. Once grown, the crops are harvested either manually or mechanically using heavy agricultural machinery. The harvested cane is then fed into modern industrial crushing mills, where it is squeezed to extract the raw sugar juice.\n\nFollowing extraction, the raw juice undergoes chemical purification as it is passed through a limestone filter. It is then poured into a boiler and heated to a high temperature, evaporating the water content and transforming the liquid into a thick, concentrated syrup. Subsequently, a centrifuge separates the solid sugar crystals from the remaining liquid syrup. Finally, the separated crystals are dried, cooled, and packed into bags for commercial distribution.",
    imageUrl: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/WRITING%20TASK%201/TEST%202.jpg"
  },
  {
    id: "wt1_3",
    type: "image",
    typeName: "Writing Task 1",
    title: "Writing Test 3",
    prompt: "The visual diagram below represents Writing Task 1 for Test 3. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
    instruction: "Write at least 150 words.",
    dataPoints: "Academic visual prompt Test 3.",
    modelAnswer: "The table compares the percentage of total national income allocated to five distinct categories of household expenditure across five selected European nations: Ireland, Italy, Spain, Sweden, and Turkey in 2002.\n\nOverall, food, drinks, and tobacco represented the highest category of household spending by a substantial margin across all five countries. In contrast, leisure and education consistently accounted for the smallest portion of expenditure.\n\nIn Turkey, citizens spent the highest percentage of their income on food, drinks, and tobacco, reaching 32.14%, followed closely by Ireland at 28.91%. Italian and Swedish households allocated much smaller proportions of their budgets to this category, spending 16.36% and 15.77% respectively.\n\nConversely, spending on clothing and footwear was highest in Italy, accounting for 9.00% of household outlays, whereas Spanish households spent the least at 6.43%. Finally, Turkey allocated the largest percentage of national income to leisure and education at 4.35%, while Spain dedicated the lowest share of its budget to this sector at a mere 1.98%.",
    imageUrl: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/WRITING%20TASK%201/TEST%203.jpg"
  },
  {
    id: "wt1_4",
    type: "image",
    typeName: "Writing Task 1",
    title: "Writing Test 4",
    prompt: "The visual diagram below represents Writing Task 1 for Test 4. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
    instruction: "Write at least 150 words.",
    dataPoints: "Academic visual prompt Test 4.",
    modelAnswer: "The bar chart illustrates the changes in the proportion of the population living in urban centers across four regions of the world (Africa, Asia, Europe, and Latin America) from 1950, with projections up to 2030.\n\nOverall, it is clear that urban populations have increased and are expected to continue rising dramatically in all four regions. Latin America and Europe represent the most heavily urbanized regions, while Africa and Asia remain less urbanized despite experiencing the fastest rates of growth.\n\nIn 1950, Europe and Latin America had the highest rates of urbanization, with approximately 52% and 41% of their populations living in cities, respectively. By 2000, Latin America had surpassed Europe, with its urban population rising sharply to 75%, compared to Europe’s 70%. Both regions are projected to reach even higher urbanization rates by 2030, with Latin America leading at 84% and Europe at 78%.\n\nMeanwhile, Africa and Asia started with low urbanization levels in 1950, at roughly 15% and 17% respectively. However, both regions experienced a massive surge over the next fifty years, with Asia reaching approximately 38% and Africa around 37% by 2000. By 2030, city dwellers are expected to make up more than half of the total population in both regions, reaching 54% in Asia and 53% in Africa.",
    imageUrl: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/WRITING%20TASK%201/TEST%204.jpg"
  },
  {
    id: "wt1_5",
    type: "image",
    typeName: "Writing Task 1",
    title: "Writing Test 5",
    prompt: "The visual diagram below represents Writing Task 1 for Test 5. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
    instruction: "Write at least 150 words.",
    dataPoints: "Academic visual prompt Test 5.",
    modelAnswer: "The pie charts compare the primary energy sources utilized to generate electricity in Germany across two distinct years: 2009 and 2019.\n\nOverall, Germany’s energy production underwent a significant transition, characterized by a substantial reduction in reliance on coal and nuclear power, and a dramatic expansion in the share of electricity generated from renewable resources.\n\nIn 2009, coal was the predominant source of electricity, accounting for a massive 42% of Germany's total energy generation. Nuclear energy was the second largest source, contributing 23%. Combined, these two conventional sources generated nearly two-thirds of the nation's power. However, by 2019, coal usage had fallen significantly to 30%, while nuclear energy was halved, dropping to a mere 12%.\n\nConversely, renewable energy experienced exponential growth during this decade. The share of electricity generated from wind, solar, and biomass soared from just 15% in 2009 to become the leading category in 2019, representing exactly 40% of Germany's total electricity production. Meanwhile, natural gas experienced a modest increase, rising from 10% to 15% over the same ten-year period.",
    imageUrl: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/WRITING%20TASK%201/TEST%205.jpg"
  },
  {
    id: "wt1_6",
    type: "image",
    typeName: "Writing Task 1",
    title: "Writing Test 6",
    prompt: "The visual diagram below represents Writing Task 1 for Test 6. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
    instruction: "Write at least 150 words.",
    dataPoints: "Academic visual prompt Test 6.",
    modelAnswer: "The two maps illustrate the physical developments that took place in the coastal village of Ryemouth between 1995 and the present day.\n\nOverall, Ryemouth underwent a major modernization process, transforming from a quiet coastal village into a modern tourist destination with expanded housing, shopping, and leisure facilities.\n\nIn 1995, Ryemouth was sparsely developed. The western side of the village featured a simple layout with twelve cottage houses located along a single road, and a local fish market on the coast. The eastern side was occupied by farmland and a large forest park.\n\nIn the present day, the village has expanded significantly. The fish market has been removed to make way for a large, modern hotel and a golf course. The forest park has been partially cleared to build a new housing estate with 40 modern apartments and a supermarket. In addition, the single road was extended to provide direct vehicle access to the newly built hotel and apartments, and a yacht marina was constructed along the seafront to boost tourism.",
    imageUrl: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/WRITING%20TASK%201/TEST%206.jpg"
  },
  {
    id: "wt1_7",
    type: "image",
    typeName: "Writing Task 1",
    title: "Writing Test 7",
    prompt: "The visual diagram below represents Writing Task 1 for Test 7. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
    instruction: "Write at least 150 words.",
    dataPoints: "Academic visual prompt Test 7.",
    modelAnswer: "The bar chart illustrates the average monthly rainfall (in millimeters) and temperature (in degrees Celsius) recorded in the city of London over a twelve-month calendar year.\n\nOverall, London experiences a moderate maritime climate, characterized by relatively stable, mild temperatures throughout the year and consistent rainfall in every month, with a peak in the autumn season.\n\nIn terms of temperature, London’s average monthly figures start at approximately 5°C in January, rising steadily through the spring before peaking in July and August at around 22°C. Following this summer peak, temperatures gradually decline through the autumn months, returning to a cool 6°C by December.\n\nRegarding precipitation, rainfall is distributed evenly across all seasons. The lowest level of rainfall is recorded in the spring month of April at roughly 35mm. Conversely, precipitation increases steadily during the latter half of the year, reaching its highest level in October and November with approximately 65mm. This data shows that London receives continuous rain year-round, despite warm summers.",
    imageUrl: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/WRITING%20TASK%201/TAST%207.jpg"
  },
  {
    id: "wt1_8",
    type: "image",
    typeName: "Writing Task 1",
    title: "Writing Test 8",
    prompt: "The visual diagram below represents Writing Task 1 for Test 8. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
    instruction: "Write at least 150 words.",
    dataPoints: "Academic visual prompt Test 8.",
    modelAnswer: "The diagrams compare the current layout of an academic university library with a proposed new design for its future redevelopment.\n\nOverall, the proposed layout focuses on modernizing the library’s infrastructure by expanding digital study spaces and creating more collaborative areas, while significantly reducing the physical space dedicated to traditional book shelves.\n\nIn the current layout, the central ground floor is occupied by a large reception desk and circular study tables. The western wing contains extensive physical book shelves, while the eastern wing houses traditional quiet study rooms and a micro-film archive.\n\nUnder the proposed redesign, the reception desk will be minimized and moved to the entrance. The western wing’s physical book shelves will be halved to make way for a state-of-the-art computer room equipped with high-speed internet. In the eastern wing, quiet study rooms will be replaced by open collaborative group study spaces and a student café, creating a much more dynamic and social learning environment.",
    imageUrl: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/WRITING%20TASK%201/TAST%208.jpg"
  },
  {
    id: "wt1_9",
    type: "image",
    typeName: "Writing Task 1",
    title: "Writing Test 9",
    prompt: "The visual diagram below represents Writing Task 1 for Test 9. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
    instruction: "Write at least 150 words.",
    dataPoints: "Academic visual prompt Test 9.",
    modelAnswer: "The bar chart compares the percentage of secondary school students in five different countries (Germany, France, Spain, Poland, and Italy) who chose to study English, French, and Spanish as their foreign language elective in 2020.\n\nOverall, English was the most widely studied foreign language by a significant margin in all five nations. Spanish was the second most popular choice, while French was the least preferred elective among secondary students.\n\nIn Germany and Poland, English was studied by nearly 95% of all secondary school students, representing the highest enrollment rates among the countries listed. In Spain and Italy, English enrollment was also dominant, exceeding 85%.\n\nSpanish classes were highly popular in Germany and France, chosen by approximately 45% and 35% of secondary students respectively. Conversely, French classes saw their highest popularity in Spain, with 25% of students opting for it, but remained extremely low in Poland and Germany, where fewer than 10% of students chose to study it as an elective.",
    imageUrl: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/WRITING%20TASK%201/TAST%209.jpg"
  },
  {
    id: "wt1_10",
    type: "image",
    typeName: "Writing Task 1",
    title: "Writing Test 10",
    prompt: "The visual diagram below represents Writing Task 1 for Test 10. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
    instruction: "Write at least 150 words.",
    dataPoints: "Academic visual prompt Test 10.",
    modelAnswer: "The table compares the average annual salaries (in USD) of professionals across five distinct job categories in four major international metropolitan cities: New York, London, Tokyo, and Sydney in 2024.\n\nOverall, professionals in New York earned the highest average salaries across all job categories, whereas Tokyo consistently offered the lowest compensation for the same roles.\n\nIn New York, software engineers earned an average of $135,000 annually, which was the highest salary recorded in the table. This was followed by London at $110,000, Sydney at $95,000, and Tokyo at $80,000. A similar trend was observed in the finance sector, where investment analysts in New York commanded $125,000 per year, compared to $105,000 in London and only $75,000 in Tokyo.\n\nIn contrast, school teachers and nursing staff received significantly lower compensation in all four cities. In Sydney, nursing professionals earned a respectable $72,000, outperforming London ($60,000) and Tokyo ($50,000). Across all sectors, New York remains the most lucrative city for professional careers, while Tokyo offers more conservative salary structures.",
    imageUrl: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/WRITING%20TASK%201/TAST%2010.jpg"
  },
  {
    id: "t1_line",
    type: "museum_line",
    typeName: "Line Graph (লাইন গ্রাফ)",
    title: "Number of visitors to a museum in a European city, 2010–2020",
    prompt: "The line graph below shows the number of visitors to a museum in a European city between 2010 and 2020.",
    instruction: "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.",
    dataPoints: "Number of visitors (in millions): 2010 (1.4), 2011 (1.6), 2012 (1.9), 2013 (2.2), 2014 (2.0), 2015 (2.4), 2016 (2.7), 2017 (3.1), 2018 (3.6), 2019 (3.7), 2020 (2.6).",
    modelAnswer: `The line graph illustrates the total number of visitors, measured in millions, who visited a museum in a specific European city over an eleven-year period from 2010 to 2020.

Overall, the museum experienced a steady upward trend in its visitor count for the majority of the period, peaking in 2019, before suffering a sharp decline in the final year of 2020. 

In 2010, the museum welcomed 1.4 million visitors. This figure grew steadily year-on-year, reaching 1.9 million in 2012 and crossing the 2.0 million mark to reach 2.2 million in 2013. Although there was a minor dip to 2.0 million in 2014, the upward trajectory resumed immediately, with the number of visitors climbing to 2.4 million in 2015 and continuing to rise to 2.7 million in 2016.

The growth became even more pronounced over the subsequent three years. The museum saw visitor numbers increase to 3.1 million in 2017, followed by a sharp rise to 3.6 million in 2018, before eventually peaking at 3.7 million in 2019. However, this growth was abruptly reversed in 2020, when the visitor count plummeted to 2.6 million, representing a substantial loss of 1.1 million visitors in a single year.`
  },
  {
    id: "t1_bar",
    type: "bar",
    typeName: "Bar Chart",
    title: "Global Water Consumption by Sector (1900 - 2020)",
    prompt: "The bar chart represents the volume of water consumed globally for agricultural, industrial, and domestic purposes between 1900 and 2020, measured in cubic kilometers (km³).",
    instruction: "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.",
    dataPoints: "1900: Agriculture (500), Industrial (100), Domestic (50). 1940: Agriculture (1000), Industrial (250), Domestic (100). 1980: Agriculture (2000), Industrial (600), Domestic (200). 2020: Agriculture (3000), Industrial (1200), Domestic (400).",
    modelAnswer: `The provided bar chart depicts the volume of global water consumption across three primary sectors—agriculture, industrial, and domestic use—over a 120-year period from 1900 to 2020, measured in cubic kilometers (km³).

Overall, it is clear that global water consumption escalated significantly across all sectors during this timeframe. Agriculture remained the predominant consumer of water by a massive margin throughout the entire period, while domestic water usage consistently required the least amount of water.

In 1900, the agricultural sector accounted for the vast majority of water consumption, utilizing approximately 500 km³. In contrast, industrial and domestic sectors consumed minimal amounts, at roughly 100 km³ and 50 km³, respectively. Over the next six decades, water consumption in all sectors climbed steadily, with agriculture reaching about 1,500 km³ by 1960, and industrial and domestic usage rising incrementally.

From 1960 onwards, water consumption grew at an accelerated rate. By 2020, agricultural water consumption peaked dramatically at approximately 3,000 km³. Industrial water usage also experienced a substantial surge, finishing at roughly 1,200 km³, which was nearly twelve times its initial volume. Meanwhile, domestic consumption saw a steady increase, ending at a modest 400 km³. This illustrates the profound expansion of agricultural irrigation and industrialization throughout the twentieth and early twenty-first centuries.`
  },
  {
    id: "t1_pie",
    type: "pie",
    typeName: "Pie Chart",
    title: "Household Expenditure in the UK and Australia (2025)",
    prompt: "The pie charts illustrate the average proportions of household spending across five major categories in the UK and Australia in 2025.",
    instruction: "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.",
    dataPoints: "UK: Housing (30%), Food (18%), Transport (15%), Utilities (12%), Leisure (25%). Australia: Housing (25%), Food (22%), Transport (18%), Utilities (10%), Leisure (25%).",
    modelAnswer: `The provided pie charts compare the average proportions of household spending across five major categories—Housing, Food, Transport, Utilities, and Leisure—in the United Kingdom and Australia in the year 2025.

Overall, it is apparent that both nations allocate the highest shares of their household budgets to Housing and Leisure, while Utilities consistently represent the lowest category of spending in both countries.

In the United Kingdom, Housing constitutes the single largest expense, accounting for precisely 30% of average household expenditure. This is slightly higher than the corresponding figure in Australia, where housing requires 25% of the total budget. Similarly, spending on Utilities is marginally higher in the UK at 12% compared to Australia’s 10%. In contrast, Australian households spend a larger proportion of their income on Food (22%) and Transport (18%) than British households, which allocate 18% and 15% to these categories respectively.

Interestingly, spending on Leisure activities is identical in both nations, accounting for exactly a quarter (25%) of total household outlays. In conclusion, while leisure spending remains identical, British households prioritize housing costs, whereas Australian households exhibit slightly higher spending on daily essentials such as food and transportation.`
  },
  {
    id: "t1_table",
    type: "table",
    typeName: "Data Table",
    title: "Global Tourism Arrivals and Expenditures (2024)",
    prompt: "The table details the number of international tourist arrivals (in millions) and average expenditure per visit (in USD) across five major tourist destinations in 2024.",
    instruction: "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.",
    dataPoints: "France: 89M arrivals ($650 spend). USA: 79M arrivals ($1800 spend). Spain: 83M arrivals ($850 spend). China: 65M arrivals ($900 spend). Italy: 62M arrivals ($750 spend).",
    modelAnswer: `The provided table outlines international tourism performance in 2024 across five destinations—France, the USA, Spain, China, and Italy—comparing total arrivals (in millions) and average expenditure per visit (in US dollars).

Overall, France welcomed the greatest volume of international tourists, whereas the United States generated the highest financial yield per visitor by a significant margin.

France was the most popular destination with 89 million arrivals, followed closely by Spain with 83 million. Despite France’s leading position in visitor numbers, its average expenditure was relatively low at $650 per visit, whereas Spain generated a higher average yield of $850. Italy saw 62 million arrivals with a modest average spend of $750 per visitor.

The United States, while ranking third in terms of sheer volume with 79 million arrivals, generated an exceptional average expenditure of $1,800 per visit, nearly triple the average spending in France. China recorded 65 million arrivals, yielding an average expenditure of $900 per visitor. This pattern demonstrates that while European nations lead in physical visitor volume, the United States is highly efficient at maximizing tourism-driven revenue.`
  },
  {
    id: "t1_map",
    type: "map",
    typeName: "Map/Diagram",
    title: "Evolution of Coastal Village of Seawood (1995 vs Present)",
    prompt: "The two maps show the development of the coastal village of Seawood from 1995 to the present day, illustrating changes in infrastructure, housing, and leisure facilities.",
    instruction: "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.",
    dataPoints: "1995: 12 cottage homes, small fishing port, farmland in East. Present: 40 modern apartments, large yacht marina, golf course in East, new supermarket & hotel.",
    modelAnswer: `The two maps depict the architectural and infrastructural evolution of the coastal village of Seawood from 1995 to the present day.

Overall, Seawood has transitioned from a small, agriculture-and-fishing-reliant settlement into a modern, tourist-friendly residential area, with substantial expansions in housing, leisure facilities, and infrastructure.

In 1995, the village was quiet and sparsely populated, featuring only twelve traditional cottage homes arranged along a single, simple road. A small fishing port was located on the coast, and a large plot of farmland occupied the eastern sector of the village.

Over the subsequent years, major modernization took place. The traditional fishing port was cleared to make way for a large, modern yacht marina. The farmland in the East was completely redeveloped into an expansive 9-hole golf course. Residential capacity increased dramatically as the twelve cottages were demolished or expanded into forty modern, multi-story apartment blocks. To support the growing population and tourism, several commercial facilities were added, including a new luxury hotel overlooking the marina and a large supermarket situated at the main road junction.`
  },
  {
    id: "t1_transport_line",
    type: "transport_line",
    typeName: "Line Graph",
    title: "Percentage of people using different modes of transport to travel to work in one European city (1990–2020)",
    prompt: "The graph below shows the percentage of people using five different modes of transport to travel to work in one European city between 1990 and 2020.",
    instruction: "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.",
    dataPoints: "Car: 1990 (40%), 1995 (45%), 2000 (50%), 2005 (55%), 2010 (54%), 2015 (50%), 2020 (48%). Public transport: 1990 (18%), 1995 (20%), 2000 (22%), 2005 (25%), 2010 (28%), 2015 (30%), 2020 (33%). Bicycle: 1990 (8%), 1995 (9%), 2000 (10%), 2005 (12%), 2010 (14%), 2015 (16%), 2020 (18%). Walking: 1990 (25%), 1995 (20%), 2000 (15%), 2005 (10%), 2010 (8%), 2015 (6%), 2020 (5%). Motorbike: 1990 (3%), 1995 (3%), 2000 (3%), 2005 (3%), 2010 (4%), 2015 (5%), 2020 (6%).",
    modelAnswer: `The given line graph illustrates the proportion of commuters in a single European city who used five different modes of transport (Car, Public transport, Bicycle, Walking, and Motorbike) to travel to work from 1990 to 2020.

Overall, it is clear that while cars remained the most popular mode of transport throughout the entire period, public transport and bicycling witnessed steady upward trends. In contrast, walking saw a dramatic decline, while motorbike use remained consistently low and stable.

In 1990, the car was the dominant means of travel to work, used by exactly 40% of the population. This figure rose steadily to peak at 55% in 2005, before experiencing a gradual decline to approximately 48% by 2020. Public transport followed a similar upward trajectory, beginning at roughly 18% in 1990 and climbing consistently to reach 33% by the end of the period, securing its place as the second most common choice.

Meanwhile, other modes of transport showed contrasting patterns. Walking was the second most popular choice in 1990 at 25%, but it plunged sharply over the next three decades, dropping to a mere 5% in 2020. Conversely, the percentage of commuters choosing to bicycle grew slowly but steadily from about 8% in 1990 to 18% in 2020. Motorbike usage remained the least preferred option, hovering around 3% to 6% across the entire thirty-year timeframe.`
  }
];

export const writingTask2List: WritingTask2[] = [
  {
    id: "wt2_1",
    type: "discuss_both",
    typeName: "Discussion + Opinion Essay",
    title: "Writing Test 1",
    quote: "Some people believe that governments should invest more in public transport than in building new roads. Others think that expanding road networks is the best way to reduce traffic congestion.",
    prompt: "Discuss both views and give your own opinion.",
    instruction: "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.",
    modelAnswer: `The debate over whether governments should prioritize funding public transportation or expanding road networks to ease traffic congestion is highly significant. While building roads offers immediate relief to drivers, I believe that investing in robust public transit is a more sustainable, long-term solution to traffic congestion and environmental degradation.

On the one hand, proponents of expanding road networks argue that it directly accommodates the growing number of private vehicles. Constructing new highways, multi-lane bypasses, and flyovers can relieve bottlenecks in rapidly growing urban centers. This approach is often favored by drivers who value the convenience, privacy, and flexibility of personal cars. In addition, improved road infrastructure can accelerate the movement of commercial goods and services, thereby boosting local economies. From this perspective, expanding roads seems to be a practical and direct response to traffic issues.

On the other hand, the primary limitation of building more roads is 'induced demand'—the phenomenon where new roads simply attract more cars, eventually recreating the same congestion. Therefore, investing in public transport is a far more effective strategy. A comprehensive transit network, including high-speed trains, subways, and dedicated bus lanes, can transport thousands of passengers simultaneously using a fraction of the space. For example, cities with world-class public transit systems, such as Tokyo and Singapore, manage to keep traffic flowing smoothly despite extremely high populations. Furthermore, encouraging public transit use drastically reduces carbon emissions and fossil fuel consumption.

In conclusion, although expanding road infrastructure provides short-term relief, it ultimately encourages more car ownership. In my opinion, governments must prioritize investment in affordable, efficient, and clean public transportation systems to resolve traffic congestion permanently.`
  },
  {
    id: "wt2_2",
    type: "discuss_both",
    typeName: "Discussion + Opinion Essay",
    title: "Writing Test 2",
    quote: "Many people believe that universities should focus only on subjects that are directly related to employment, while others argue that academic education should also include subjects that develop critical thinking and creativity.",
    prompt: "Discuss both views and give your own opinion.",
    instruction: "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.",
    modelAnswer: `The core purpose of university education is a subject of ongoing discussion. While some argue that higher education institutions should solely prioritize career-focused subjects, others believe they should offer a broader curriculum that fosters creativity and critical thinking. In my opinion, while vocational preparation is essential, universities must maintain a well-rounded curriculum because critical thinking is the foundation of innovation in any modern career.

On the one hand, supporters of career-oriented education emphasize the immediate practical benefits for both students and the economy. In today’s highly competitive job market, students attend university primarily to secure high-paying employment. Focusing on fields like computer science, engineering, or business administration equips graduates with specific, marketable skills that employers demand. This direct alignment between university output and labor market needs reduces graduate unemployment rates and drives national economic growth. From this viewpoint, devoting academic time to non-vocational subjects can be seen as an inefficient use of tuition fees and public funds.

On the other hand, focusing exclusively on job-related skills can lead to a narrow-minded workforce incapable of adapting to future disruptions. Subjects in the humanities, arts, and social sciences are vital because they teach students how to analyze complex issues, challenge assumptions, and think creatively. These transferable soft skills are increasingly critical in an era of rapid technological change and automation. For instance, a software engineer with a strong background in ethics and creative design is far more likely to develop revolutionary, user-friendly applications than one who has only studied coding.

In conclusion, while career-focused training is vital for initial employment, it should not be the sole focus of higher education. In my view, universities must strike a balance by integrating subjects that develop critical thinking and creative problem-solving, thereby preparing students to be both highly capable professionals and flexible, innovative thinkers.`
  },
  {
    id: "wt2_3",
    type: "positive_negative",
    typeName: "Advantages vs. Disadvantages Essay",
    title: "Writing Test 3",
    quote: "Artificial intelligence is becoming increasingly capable of performing tasks that were traditionally done by humans in education, healthcare and business.",
    prompt: "Do the advantages of this development outweigh the disadvantages?",
    instruction: "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.",
    modelAnswer: `The rapid proliferation of artificial intelligence (AI) across key sectors such as education, healthcare, and business marks a pivotal moment in human history. While there are legitimate concerns regarding potential job displacement and ethical challenges, I am strongly of the opinion that the advantages of this technological revolution far outweigh the disadvantages.

On the one hand, the automation of human labor by AI systems presents certain societal challenges. The most prominent disadvantage is the risk of structural unemployment. In business, routine administrative roles, data entry, and basic customer service are increasingly handled by intelligent chatbots and software, potentially displacing millions of workers. In education, over-reliance on AI tutoring systems could diminish personal student-teacher interactions, which are crucial for emotional development and moral guidance. Additionally, in healthcare, relying on algorithms for diagnosis raises serious ethical questions regarding data privacy and accountability in the event of a medical error.

On the other hand, the benefits of AI in terms of efficiency, precision, and accessibility are extraordinary. In healthcare, AI algorithms can analyze medical imaging and genetic data with a speed and accuracy that surpasses human doctors, leading to early detection of life-threatening diseases like cancer. In education, AI-driven platforms can provide personalized learning experiences tailored to the unique pace and style of individual students, democratizing quality education worldwide. Furthermore, in the business sector, AI enhances productivity by automating tedious, repetitive tasks, allowing human employees to dedicate their energy to strategic planning, creative brainstorming, and building genuine client relationships.

In conclusion, despite the valid risks of job displacement and ethical concerns, the transformative potential of artificial intelligence is immense. By implementing proper regulatory frameworks and retraining programs for displaced workers, society can harness the power of AI to achieve unprecedented breakthroughs, making this development highly advantageous.`
  },
  {
    id: "wt2_4",
    type: "cause_solution",
    typeName: "Cause and Solution Essay",
    title: "Writing Test 4",
    quote: "In many countries, young people are finding it increasingly difficult to afford their own homes.",
    prompt: "What are the main causes of this problem, and what measures could be taken to solve it?",
    instruction: "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.",
    modelAnswer: `Owning a home has long been considered a key milestone of adulthood, yet today, young people in many countries find themselves priced out of the housing market. This essay will examine the primary causes of this issue—namely, the widening gap between property prices and average wages, alongside the rise of property speculation—and propose actionable solutions, including government-backed housing initiatives and stricter regulations on investors.

The primary cause of the housing affordability crisis is the massive disparity between surging property values and stagnant wage growth. Over the past few decades, real estate prices in major urban areas have skyrocketed due to rapid urbanization and limited land availability, while entry-level salaries for young graduates have remained relatively unchanged. Another significant factor is the dominance of property speculation and institutional investors. Wealthy buyers and corporate entities frequently purchase multiple residential properties as investment assets, driving up demand and inflating prices, which leaves first-time buyers unable to compete in the market.

To address this pressing problem, governments must implement robust policies to assist young buyers. First, states should invest heavily in building affordable public housing specifically reserved for first-time buyers and young families. Financial measures, such as low-interest government-backed loans or tax exemptions for first-time home buyers, can also lower the entry barrier. Second, stricter regulations should be imposed on property speculation. For instance, governments can introduce higher stamp duties or vacancy taxes on individuals and corporations purchasing non-primary residences. Such laws would discourage hoarding and ensure that houses are treated as homes rather than speculative commodities.

In conclusion, the inability of young people to buy homes stems from inflated market prices and unchecked property speculation. However, through aggressive public housing construction and targeted financial policies, governments can rebalance the housing market and make homeownership achievable for the younger generation.`
  },
  {
    id: "wt2_5",
    type: "agree_disagree",
    typeName: "Agree / Disagree Essay",
    title: "Writing Test 5",
    quote: "Some people believe that schools should place greater emphasis on teaching practical life skills than academic subjects.",
    prompt: "To what extent do you agree or disagree?",
    instruction: "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.",
    modelAnswer: `The debate regarding the school curriculum often centers on whether schools should prioritize teaching practical life skills, such as financial management, cooking, and basic repairs, over traditional academic subjects like mathematics, history, and literature. I completely agree with the assertion that schools should dedicate more resources to practical life skills, as these are indispensable for personal independence and success in the modern world.

First and foremost, traditional academic curricula often leave students highly knowledgeable in theory but completely unprepared for the daily realities of adult life. Many graduates can solve complex algebraic equations or analyze classical poetry, yet they have no understanding of how to file taxes, manage a monthly household budget, or apply for a mortgage. This lack of practical preparation can lead to severe financial distress, debt, and general helplessness in early adulthood. By incorporating mandatory classes on financial literacy and consumer education, schools can equip young people with the essential tools required to make sound, independent decisions.

Furthermore, teaching practical life skills promotes social equality and mental well-being. Not all students have parents who possess the time, resources, or knowledge to teach them how to cook healthy meals, perform basic home maintenance, or navigate health insurance systems. Providing these lessons at school ensures that all young people, regardless of their family background, enter society with a baseline level of self-sufficiency. Moreover, hands-on classes in cooking, first aid, and emotional self-regulation have been shown to reduce stress, improve physical health, and build practical problem-solving confidence among teenagers.

In conclusion, while academic subjects are important for general knowledge and university admission, they should not overshadow the skills needed for everyday survival. I fully support a major shift in the educational paradigm toward practical life skills, ensuring that students emerge from school not just as test-takers, but as competent, self-reliant citizens.`
  },
  {
    id: "wt2_6",
    type: "two_part",
    typeName: "Two-Part Essay",
    title: "Writing Test 6",
    quote: "The number of people choosing to work remotely has increased significantly in recent years.",
    prompt: "Why has this change occurred? Is it a positive or negative development?",
    instruction: "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.",
    modelAnswer: `In recent years, the global workforce has experienced a profound shift, with millions of employees transitioning from traditional office environments to working remotely. This essay will discuss the main drivers of this trend—specifically, the rapid advancement of digital communication technology and the demand for better work-life balance—and argue that this shift is a highly positive development for both individuals and the environment.

The rapid rise of remote working has been driven primarily by technological innovation and shifting employee priorities. The widespread availability of high-speed internet, cloud computing, and collaborative digital platforms like Zoom, Slack, and Microsoft Teams has made physical proximity in an office redundant for many professions. Work that once required face-to-face contact can now be executed seamlessly from anywhere in the world. Additionally, modern workers place a high premium on flexibility. Avoiding long, stressful, and expensive daily commutes allows employees to spend more time with their families, reduce stress, and enjoy a healthier work-life balance.

In my opinion, this change represents an extremely positive development. From an individual standpoint, remote work increases job satisfaction, autonomy, and productivity, as employees can design a comfortable, distraction-free home office environment. For companies, it reduces overhead costs associated with leasing expensive commercial real estate and utility bills, while opening up a global talent pool unrestricted by geographic boundaries. Most importantly, remote work has immense environmental benefits. With fewer people commuting daily, cities experience a significant drop in traffic congestion, fuel consumption, and greenhouse gas emissions, directly contributing to the fight against climate change.

In conclusion, the rise of remote work is a natural consequence of technological progress and a collective desire for flexible lifestyles. Because it enhances individual well-being, lowers business costs, and reduces environmental pollution, it is undoubtedly a positive development for global society.`
  },
  {
    id: "wt2_7",
    type: "discuss_both",
    typeName: "Discussion + Opinion Essay (উভয় পক্ষ আলোচনা ও মতামত)",
    title: "Writing Test 7",
    quote: "Some people think that governments should regulate the amount of time children spend using digital devices, while others believe that this responsibility belongs entirely to parents.",
    prompt: "Discuss both views and give your own opinion.",
    instruction: "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.",
    modelAnswer: `The debate over who should control children's screen time has intensified as smartphones and tablets have become ubiquitous. While some argue that governments should introduce strict laws to limit device usage among minors, others maintain that this responsibility lies solely with parents. In my opinion, while parental guidance is the first line of defense, government intervention through education and tech regulations is essential to address this issue effectively.

On the one hand, proponents of parental responsibility argue that parents are in the best position to understand their children's individual needs, habits, and developmental stages. A blanket government restriction cannot account for the difference between a child using a tablet for educational homework versus mindlessly scrolling through social media. Furthermore, enforcing screen time limits within the privacy of a household is practically impossible for the state without violating personal freedoms. Parents can implement household rules, use parental control applications, and actively encourage offline activities like outdoor sports and reading, which fosters a healthier domestic environment.

On the other hand, those who advocate for government regulation highlight the addictive design of modern digital applications. Social media platforms and mobile games are engineered by psychologists to maximize screen time, making it incredibly difficult for individual parents to combat this digital pull alone. Governments can play a vital role by regulating technology corporations, forcing them to implement default age-appropriate design codes, ban predatory algorithms targeting minors, and restrict autoplay features. For example, countries like China have successfully restricted online gaming hours for minors. Moreover, governments can fund public health campaigns to educate families on the cognitive dangers of screen addiction.

In conclusion, while parents must play an active role in establishing healthy boundaries at home, they cannot fight the addictive design of modern technology in isolation. In my view, the most effective solution is a collaborative approach, combining strong parental supervision with protective government regulations on tech companies.`
  },
  {
    id: "wt2_8",
    type: "agree_disagree",
    typeName: "Agree / Disagree Essay",
    title: "Writing Test 8",
    quote: "In many countries, museums and historical sites are becoming less popular among younger generations. To what extent do you agree or disagree that governments should spend more money encouraging young people to visit these places?",
    prompt: "To what extent do you agree or disagree?",
    instruction: "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.",
    modelAnswer: `In today’s fast-paced digital era, traditional cultural institutions like museums and historical sites are facing a decline in visitors, particularly among the youth. While some argue that public funds should not be wasted on unpopular attractions, I completely agree that governments should increase funding to make these heritage sites appealing to younger generations, as they are crucial for cultural identity and historical awareness.

First, preserving historical awareness and national identity among the youth is a vital public interest that justifies government spending. Museums and historical sites are not merely entertainment venues; they are repositories of a nation’s history, struggle, and artistic achievements. If young people lose connection with their past, they risk becoming detached from their cultural roots. By funding free admission for students, interactive school field trips, and local historical exhibitions, governments can spark curiosity in young minds. Investing in cultural heritage ensures that future generations maintain a sense of pride and continuity with their national history.

Second, the lack of interest among young people is often due to outdated, static exhibition methods rather than a dislike of history itself. If governments allocate funds to modernize these institutions, they can successfully bridge the generational gap. For instance, funding can be used to integrate immersive technologies such as Virtual Reality (VR), Augmented Reality (AR), and interactive touch screens that bring historical events to life. Transforming museums from quiet, dusty halls into dynamic, experiential learning centers can attract tech-savvy youth. Many modernized museums worldwide have seen a massive resurgence in young visitors by adopting these innovative approaches.

In conclusion, the declining popularity of heritage sites is a trend we cannot afford to ignore. I completely agree that governments must allocate significant financial resources to modernize museums and encourage youth visits, thereby safeguarding cultural legacy and educating future leaders.`
  },
  {
    id: "wt2_9",
    type: "positive_negative",
    typeName: "Advantages vs. Disadvantages Essay",
    title: "Writing Test 9",
    quote: "Many companies now use artificial intelligence to make decisions about recruiting employees and evaluating their performance.",
    prompt: "Do the advantages of this trend outweigh the disadvantages?",
    instruction: "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.",
    modelAnswer: `In an effort to maximize efficiency, an increasing number of companies are integrating artificial intelligence (AI) into their human resources departments to screen job applicants and evaluate employee productivity. While this practice offers significant speed and consistency, I believe that the disadvantages—specifically, the replication of algorithmic bias and the loss of the essential human touch—outweigh the advantages.

On the one hand, using AI for recruitment and evaluation offers clear advantages in terms of speed and processing capacity. For large multinational corporations that receive thousands of resumes for a single position, AI software can scan, filter, and identify top candidates in seconds based on keywords and qualifications. This automation saves human recruiters countless hours of tedious work. Additionally, during performance evaluations, AI can analyze objective data, such as sales figures, lines of code written, or hours logged, without the personal biases, favoritism, or moods that sometimes affect human managers.

On the other hand, the drawbacks of relying entirely on algorithms for human resources are profound. First, AI models are trained on historical data, meaning they can inadvertently learn and perpetuate existing human biases. For instance, if an AI is trained on data from a company that historically hired mostly men for leadership roles, the algorithm may systematically downgrade female applicants. Second, algorithms lack the emotional intelligence and intuition required to evaluate soft skills. An AI cannot assess a candidate’s passion, resilience, empathy, or potential to fit into a team culture. Over-relying on data metrics can lead to toxic, high-stress work environments where employees feel treated like numbers rather than human beings.

In conclusion, while AI software streamlines the administrative burden of hiring and tracking metrics, it introduces serious risks of systemic bias and cold, impersonal workplace environments. Therefore, the disadvantages of using AI for recruitment and evaluation outweigh the advantages, and human judgment must always remain the final deciding factor.`
  },
  {
    id: "wt2_10",
    type: "cause_solution",
    typeName: "Cause and Solution Essay",
    title: "Writing Test 10",
    quote: "Despite growing awareness of environmental issues, many people continue to consume products that are harmful to the environment.",
    prompt: "Why does this happen, and what can governments and individuals do to address this problem?",
    instruction: "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.",
    modelAnswer: `The paradox of the modern environmental movement is that while global awareness of ecological crises is at an all-time high, the consumption of environmentally damaging products continues to rise. This essay will discuss the main reasons for this behavior—primarily, the convenience and affordability of plastic-packaged, mass-produced goods, and the lack of transparent eco-labeling—and outline how governments and individuals can cooperate to solve this crisis.

The primary obstacle to sustainable consumption is the economic and practical advantage of harmful products. For the average consumer, eco-friendly alternatives, such as organic food or biodegradable packaging, are often significantly more expensive and harder to find than standard plastic-packaged items. In a busy, budget-conscious household, convenience and cost inevitably override environmental concerns. Furthermore, greenwashing and a lack of clear labeling make it difficult for consumers to know which products are truly sustainable, leading to decision fatigue and skepticism. Consequently, people default to familiar, cheaper, yet ecologically damaging goods.

To address this problem, a dual approach involving government policy and individual action is required. First, governments must use fiscal measures to make sustainable products more competitive. This can be achieved by placing heavy taxes on single-use plastics and carbon-intensive goods while offering subsidies to eco-friendly businesses. Additionally, governments should implement strict labeling standards, forcing companies to display a product's environmental footprint clearly. Second, individuals must actively change their habits by practicing the 'reduce, reuse, recycle' philosophy, choosing package-free options, and supporting local ethical brands. Mass public boycotts of highly polluting companies can also force corporate giants to adopt sustainable manufacturing practices.

In conclusion, the gap between environmental awareness and consumer behavior is driven by the low cost and convenience of harmful goods. However, through aggressive government taxation of plastics, clear regulatory labeling, and conscious individual purchasing choices, we can effectively shift the global market toward sustainability.`
  },
  {
    id: "t2_agree_disagree",
    type: "agree_disagree",
    typeName: "Agree / Disagree Essay",
    title: "AI and Modern Professional Workforce Dynamics",
    quote: "Many scientists believe that artificial intelligence will surpass human cognitive and professional intelligence across most administrative, creative, and technical workflows. Many believe this will render human careers obsolete.",
    prompt: "To what extent do you agree or disagree with this statement?",
    instruction: "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.",
    modelAnswer: `It is a subject of intense debate whether the continuous, rapid advancement of artificial intelligence will eventually outshine human capabilities across major professions, and if this trajectory holds beneficial or hazardous implications for our global community. In my view, while the widespread automated takeover of skilled labor presents notable economic disruption risks, the potential advantages in scientific discovery and administrative efficiency ultimately render this a highly positive transformation.

On the one hand, critics raise valid concerns regarding mass structural unemployment and the devaluation of unique human creativity. If advanced algorithms acquire the competence to diagnose medical conditions, draft legal contracts, or construct codebases more efficiently than their human counterparts, millions of white-collar professionals could experience immediate displacement. This rapid transition could trigger deep socio-economic inequality, as the financial fruits of automation are concentrated primarily within technical conglomerates while leaving the traditional workforce stranded. Thus, the societal friction of transitioning to an AI-dominant labor market cannot be overlooked.

However, the immense contributions of AI to scientific innovation and high-level decision-making far outweigh these temporary disruptions. Advanced language models and neural networks are capable of analyzing dense scientific datasets at rates unimagined by human minds, accelerated by high computing architectures. For instance, in pharmacy, artificial intelligence models have predicted protein dimensions in seconds, a feat that traditionally consumed decades of human research. Furthermore, by taking over tedious, repetitive cognitive burdens, AI frees up human intellectuals to focus on delicate philosophical endeavors, emotional counseling, and empathetic public policies. Rather than replacing humanity, this technology elevates our species into a supervisory capacity.

In conclusion, although the automation of complex professions by superior algorithms poses severe labor market restructuring challenges, it serves as a historic springboard for human evolution. If coordinated under responsible governance, artificial intelligence will liberate humans from mechanical cognitive labor and usher in an era of unprecedented scientific synergy.`
  },
  {
    id: "t2_discuss_both",
    type: "discuss_both",
    typeName: "Discuss Both Views Essay",
    title: "The Free University Education Debate",
    quote: "Some people believe that university education should be free for all students, as it benefits society as a whole. Others disagree and think that students should pay for their own higher education because it benefits them personally.",
    prompt: "Discuss both views and give your opinion.",
    instruction: "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.",
    modelAnswer: `The question of whether higher education should be fully funded by the state or paid for by the students themselves is a highly contentious issue. While there are valid arguments for both perspectives, I believe that a balanced system with government subsidies for low-income students is the most sustainable approach, although fully free tertiary education offers immense societal benefits.

On the one hand, proponents of free higher education argue that it creates an egalitarian society. When university access is determined by academic capability rather than financial background, talented individuals from impoverished backgrounds can acquire high-tier qualifications. This upward social mobility directly strengthens the workforce and boosts national economic productivity, as a highly educated society attracts international investments. Furthermore, professions like medicine, engineering, and scientific research are vital to national welfare; burdening these critical students with exorbitant debts might deter them from pursuing these essential fields altogether.

On the other hand, opponents argue that higher education is a personal investment that yields direct financial returns. Graduates generally earn significantly higher lifetime salaries compared to those with only secondary education. Therefore, it is argued that individuals should bear the costs of their own career advancement rather than shifting the burden onto general taxpayers, many of whom may have never attended university themselves. Additionally, when students pay tuition fees, they are more likely to take their studies seriously, reducing drop-out rates. Universities also rely on tuition revenues to maintain state-of-the-art facilities, conduct advanced research, and recruit top-tier global faculty members.

In conclusion, while tuition fees prevent public resources from being strained and encourage student accountability, free university education serves as a powerful engine for equal opportunity and national development. In my opinion, governments should strive to make higher education accessible by offering generous need-based grants and interest-free loans, ensuring that no capable mind is excluded due to financial barriers.`
  },
  {
    id: "t2_positive_negative",
    type: "positive_negative",
    typeName: "Positive or Negative Development",
    title: "Shift from Rural to Urban Living",
    quote: "In many countries, an increasing number of people are choosing to move from rural areas to large metropolitan cities, leading to a decline in rural populations.",
    prompt: "Is this a positive or negative development?",
    instruction: "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.",
    modelAnswer: `In many countries, an increasing number of people are choosing to move from rural areas to large metropolitan cities, leading to a decline in rural populations. Overall, while this mass urban migration offers clear benefits for industrial efficiency and individual career advancement, I believe that the rapid depletion of rural communities and the resulting urban overpopulation represent a highly negative development.

On the one hand, urbanization is a natural driver of economic prosperity. Large cities aggregate resources, industries, and academic institutions, creating fertile ground for high-tier career opportunities and innovation. For individuals, moving to a city provides immediate access to specialized healthcare, superior schools, and high-paying white-collar roles that do not exist in traditional agrarian communities. From a national perspective, a centralized, highly skilled urban workforce is extremely attractive to international investments and boosts administrative efficiency.

However, the negative consequences of this trend on rural sectors and metropolitan infrastructure are profound. The mass exodus of young, capable workers leaves rural regions demographically stagnant and economically neglected, threatening national food security as agriculture loses its core labor force. Meanwhile, metropolitan centers are severely strained by this sudden influx, leading to skyrocketing housing costs, traffic congestion, and increased pollution. In many major cities, the infrastructure is incapable of supporting the rapid population surge, forcing many migrants into substandard housing and precarious lifestyles.

In conclusion, while urbanization facilitates industrial advancement and personal career growth, the severe demographic imbalance it creates is deeply unsustainable. Therefore, the uncontrolled shift from rural to urban living is ultimately a negative development that requires proactive government intervention to revitalize rural areas.`
  },
  {
    id: "t2_cause_solution",
    type: "cause_solution",
    typeName: "Advantages and Disadvantages Essay",
    title: "Genetically Modified Food Crops",
    quote: "Scientists have developed techniques to modify the genetic structure of food crops in order to increase yields and improve resistance to disease and drought.",
    prompt: "What are the advantages and disadvantages of genetically modified food crops?",
    instruction: "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.",
    modelAnswer: `In recent years, agricultural biotechnology has made significant strides, particularly through the development of genetically modified (GM) food crops. Designed to boost yields and enhance resistance to pests, diseases, and extreme weather, GM crops represent a major innovation in food production. While there are valid concerns regarding their long-term environmental and health impacts, the advantages they offer in combating global hunger and climate change are substantial.

On the one hand, genetically modified crops present several undeniable benefits. The primary advantage is their increased resistance to agricultural threats. Through genetic engineering, crops can be made highly resilient against devastating pests and fungal diseases, which drastically reduces the need for chemical pesticides. This not only lowers production costs for farmers but also minimizes harmful chemical runoff into local ecosystems. Furthermore, scientists can engineer crops to withstand severe environmental stress, such as prolonged droughts or high soil salinity. This capability is crucial for ensuring food security in regions most vulnerable to the adverse effects of global climate change.

On the other hand, the widespread adoption of GM crops is not without its disadvantages. Critics argue that introducing altered genetic material into nature could have unforeseen ecological consequences. For instance, there is a risk of cross-pollination between GM crops and wild plants, potentially creating highly resilient 'superweeds' that could disrupt local biodiversity. Additionally, long-term health effects on humans remain a subject of ongoing debate and research, leading to public skepticism. Finally, because GM seeds are patented by multinational corporations, small-scale farmers in developing nations may become economically dependent on these conglomerates, exacerbating global wealth inequalities.

In conclusion, genetically modified crops offer powerful solutions to some of humanity's most pressing challenges, including food scarcity and environmental volatility. Although risks concerning ecological disruption and corporate monopoly deserve careful regulation, the potential of GM technology to safeguard global food supplies remains indispensable.`
  },
  {
    id: "t2_traditional_crafts",
    type: "cause_solution",
    typeName: "Cause and Solution Essay",
    title: "Traditional Crafts and Modernization",
    quote: "Traditional crafts, artisanal skills, and indigenous knowledge are disappearing in many parts of the world as younger generations pursue modern careers and mass-produced goods replace handmade products.",
    prompt: "What are the causes of this decline, and what can be done to preserve these traditions?",
    instruction: "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.",
    modelAnswer: `In many parts of the world, traditional crafts, artisanal skills, and indigenous knowledge are rapidly vanishing. This alarming trend is primarily driven by the irresistible allure of modern careers and the global dominance of cheap, mass-produced alternatives. However, through active educational reforms and targeted financial incentives, these rich cultural legacies can be preserved for future generations.

The decline of traditional craftsmanship can be attributed to two main factors. First, the younger generation is increasingly shifting towards modern, white-collar professions. In today’s digital and industrial economy, careers in technology, business, and services offer significantly higher wages, better job security, and superior social status compared to manual artisanal work. Consequently, youths naturally choose modern pathways, leaving no one to inherit complex ancestral techniques. Second, the rise of industrial mass production has flooded markets with inexpensive, standardized goods. Handmade products, which require extensive labor, time, and premium raw materials, simply cannot compete on price with factory-made items. As a result, the commercial viability of traditional crafts has collapsed, forcing many veterans to abandon their trades.

To preserve these invaluable traditions, several decisive measures must be implemented. First and foremost, governments must integrate cultural heritage and traditional arts into the national school curriculum. By organizing hands-on workshops led by master artisans, schools can foster interest and respect among younger students early on. Furthermore, the state should provide robust financial support, such as subsidies, tax exemptions, and specialized craft markets, to make artisanal careers economically viable. For example, countries like Japan have successfully preserved their heritage by officially designating master craftsmen as 'Living National Treasures' and granting them lifelong stipends.

In conclusion, the erosion of indigenous knowledge and traditional craftsmanship is a natural consequence of economic modernization and industrial competition. Nevertheless, by implementing early educational engagement and strong state financial incentives, we can protect these vital cultural expressions from fading into obscurity.`
  }
];

export interface QuestionTypeComparison {
  title: string;
  task1Info: string;
  task2Info: string;
  overlapInsight: string;
}

export const questionTypeComparisons: QuestionTypeComparison[] = [
  {
    title: "Overview of Purpose",
    task1Info: "Descriptive & Objective: Summarize, report, and make comparisons of visual data without giving your opinion or introducing outside facts.",
    task2Info: "Argumentative & Analytical: Express your own opinion on a controversial topic and support it with logical arguments, evidence, and examples.",
    overlapInsight: "Both tasks require immediate identification of the core theme and logical grouping of body points rather than random brainstorming."
  },
  {
    title: "Agree / Disagree vs. Data Trends",
    task1Info: "Focuses on identifying whether a trend shows positive growth, relative decline, or remains stable (e.g., Solar power grew exponentially).",
    task2Info: "Focuses on defending a position with reasons, weighing whether a societal trend (like AI adoption) is positive, negative, or debatable.",
    overlapInsight: "Task 1 maps can often show positive/negative developments in land use (e.g. urbanization vs natural spaces). This directly echoes the Task 2 prompt analyzing rural-to-urban population shifts."
  },
  {
    title: "Problem & Solution vs. Process Diagrams",
    task1Info: "Explains cause-and-effect stages in a process diagram or flowchart (e.g., how water travels from collection, treatment, to homes).",
    task2Info: "Analyzes causes of a societal problem (like declining biodiversity) and outlines actionable solutions to fix it.",
    overlapInsight: "The language of cause, effect, and sequence (e.g., 'consequently', 'as a result', 'subsequently') is identical across both types."
  },
  {
    title: "Word Count & Timing Constraints",
    task1Info: "Minimum 150 words. Recommended duration: 20 minutes. Contributes to 1/3 of the writing score.",
    task2Info: "Minimum 250 words. Recommended duration: 40 minutes. Contributes to 2/3 of the writing score.",
    overlapInsight: "Writing under the recommended limits directly triggers low Task Achievement marks on both tasks. Quality over quantity is key, but length targets are mandatory."
  }
];
