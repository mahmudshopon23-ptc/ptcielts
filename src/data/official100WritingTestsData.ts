export interface OfficialWritingTestItem {
  id: string;
  testNumber: number;
  testCode: string;
  dateSession: string;
  page: number;
  task1: {
    title: string;
    type: "Task 1";
    subType: string;
    prompt: string;
    instruction: string;
  };
  task2: {
    title: string;
    type: "Task 2";
    subType: string;
    prompt: string;
    instruction: string;
  };
}

export const OFFICIAL_100_WRITING_PDF_URL = "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/sign/Practice%20Asset/WRITING%20PRACTICE%20ASSET/1OO%20WRITING%20TEST.pdf?token=eyJraWQiOiIwNjViOGFlOC01OTU3LTQ0MTUtYWQ0Zi03MjdkMjUwOWUxMDIiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJQcmFjdGljZSBBc3NldC9XUklUSU5HIFBSQUNUSUNFIEFTU0VULzFPTyBXUklUSU5HIFRFU1QucGRmIiwic2NvcGUiOiJkb3dubG9hZCIsImlhdCI6MTc4ODI2MTU4NywiZXhwIjoyMTAzNjIxNTg3fQ.cLf84YEEFQohqSX6h5uR5h4CT5pSbQjzJDRrff7YbHA";

export const official100WritingTestsList: OfficialWritingTestItem[] = [
  {
    "id": "official_wt_1",
    "testNumber": 1,
    "testCode": "TEST 001",
    "dateSession": "July 2026",
    "page": 1,
    "task1": {
      "title": "Test 1 Task 1 - Bar Chart",
      "type": "Task 1",
      "subType": "Bar Chart",
      "prompt": "The bar chart below illustrates last year's greenhouse gas emissions for various sectors in New Zealand.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 1 Task 2 - Opinion / Agree-Disagree",
      "type": "Task 2",
      "subType": "Opinion / Agree-Disagree",
      "prompt": "Some people believe that hosting an international sporting event is beneficial for the country, while others disagree. Do the benefits of hosting a major sporting event outweigh the drawbacks?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_2",
    "testNumber": 2,
    "testCode": "TEST 002",
    "dateSession": "July 2026",
    "page": 2,
    "task1": {
      "title": "Test 2 Task 1 - Bar Chart",
      "type": "Task 1",
      "subType": "Bar Chart",
      "prompt": "The bar chart below illustrates the comparison of oil production and oil consumption in Canada.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 2 Task 2 - Advantages / Disadvantages",
      "type": "Task 2",
      "subType": "Advantages / Disadvantages",
      "prompt": "Public libraries will soon no longer be housed in buildings as all amenities and books are available to everyone. What are the advantages and disadvantages of public libraries on the Internet?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_3",
    "testNumber": 3,
    "testCode": "TEST 003",
    "dateSession": "July 2026",
    "page": 3,
    "task1": {
      "title": "Test 3 Task 1 - Bar Chart",
      "type": "Task 1",
      "subType": "Bar Chart",
      "prompt": "The bar chart below illustrates the percentage of people living in cities, towns, and rural areas in four countries in 2018.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 3 Task 2 - Causes & Solutions / Problem",
      "type": "Task 2",
      "subType": "Causes & Solutions / Problem",
      "prompt": "Mobile phones and the Internet are used by millions of people every day, but older people use these types of technologies the least. How can mobile phones and the Internet be useful for older people? What measures can be taken to encourage older people to use them more?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_4",
    "testNumber": 4,
    "testCode": "TEST 004",
    "dateSession": "July 2026",
    "page": 4,
    "task1": {
      "title": "Test 4 Task 1 - Process Diagram",
      "type": "Task 1",
      "subType": "Process Diagram",
      "prompt": "The diagrams below illustrate the public park when it first opened in 1980 and the same park today. 1980 Rose garden Pond Fountain Stage Seating Entrance Today Playground Cafe Cycle path Car park Pond Entrance",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 4 Task 2 - Causes & Solutions / Problem",
      "type": "Task 2",
      "subType": "Causes & Solutions / Problem",
      "prompt": "Car ownership has increased so rapidly over the past thirty years that there are constant traffic jams in many cities around the world. How true do you think this statement is? What measures can governments take to discourage people from owning cars?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_5",
    "testNumber": 5,
    "testCode": "TEST 005",
    "dateSession": "July 2026",
    "page": 5,
    "task1": {
      "title": "Test 5 Task 1 - Line Graph",
      "type": "Task 1",
      "subType": "Line Graph",
      "prompt": "The line chart below illustrates the number of international students enrolled at York University from 1990 to 2010.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 5 Task 2 - Two-Part Question",
      "type": "Task 2",
      "subType": "Two-Part Question",
      "prompt": "In some countries, more and more people are hiring a personal fitness trainer, rather than playing sport or doing exercise classes. What are the reasons for this? Is this a positive or a negative development?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_6",
    "testNumber": 6,
    "testCode": "TEST 006",
    "dateSession": "July 2026",
    "page": 6,
    "task1": {
      "title": "Test 6 Task 1 - Bar Chart",
      "type": "Task 1",
      "subType": "Bar Chart",
      "prompt": "The bar chart below shows the share of expenditure for five major categories of food, housing, transportation, health care and clothing in four countries in the year 2005.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 6 Task 2 - Opinion Essay",
      "type": "Task 2",
      "subType": "Opinion Essay",
      "prompt": "Some people believe that children of all ages should have extra responsibilities. Others believe that, outside of school, children should be free to enjoy their lives. Discuss both points of view and give your own opinion.",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_7",
    "testNumber": 7,
    "testCode": "TEST 007",
    "dateSession": "July 2026",
    "page": 7,
    "task1": {
      "title": "Test 7 Task 1 - Chart / Diagram",
      "type": "Task 1",
      "subType": "Chart / Diagram",
      "prompt": "The charts below show the percentage of American men and women in three different age groups who were employed in 1995, 2005 and 2015.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 7 Task 2 - Opinion / Agree-Disagree",
      "type": "Task 2",
      "subType": "Opinion / Agree-Disagree",
      "prompt": "It is a natural process when animal species become extinct, as dinosaurs died out in the past. There is no reason for people to prevent this from happening. To what extent do you agree or disagree?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_8",
    "testNumber": 8,
    "testCode": "TEST 008",
    "dateSession": "July 2026",
    "page": 8,
    "task1": {
      "title": "Test 8 Task 1 - Process Diagram",
      "type": "Task 1",
      "subType": "Process Diagram",
      "prompt": "The diagram below illustrates the process of milk production and how other milk-related products are produced. Cows graze Milking twice a day Refrigerated storage Tanker to dairy Pasteurisation Packaged milk Cheese Cream / butter Delivered to shops",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 8 Task 2 - Opinion / Agree-Disagree",
      "type": "Task 2",
      "subType": "Opinion / Agree-Disagree",
      "prompt": "Nowadays, most countries are improving their standard of living through economic development. But as a result, some social values are lost. Do you think the advantages of this phenomenon outweigh the disadvantages?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_9",
    "testNumber": 9,
    "testCode": "TEST 009",
    "dateSession": "July 2026",
    "page": 9,
    "task1": {
      "title": "Test 9 Task 1 - Bar Chart",
      "type": "Task 1",
      "subType": "Bar Chart",
      "prompt": "The bar chart below illustrates online shopping sales for retail sectors in New Zealand in 2008 and 2015.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 9 Task 2 - Opinion / Agree-Disagree",
      "type": "Task 2",
      "subType": "Opinion / Agree-Disagree",
      "prompt": "Many people believe that scientific research should be carried out and controlled by governments rather than private companies. To what extent do you agree or disagree?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_10",
    "testNumber": 10,
    "testCode": "TEST 010",
    "dateSession": "July 2026",
    "page": 10,
    "task1": {
      "title": "Test 10 Task 1 - Bar Chart",
      "type": "Task 1",
      "subType": "Bar Chart",
      "prompt": "The bar chart below illustrates information on urban population growth in certain parts of the world, including future projections from 1960 to 2030.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 10 Task 2 - Advantages / Disadvantages",
      "type": "Task 2",
      "subType": "Advantages / Disadvantages",
      "prompt": "In some countries, police officers do not carry weapons. How does this affect how they enforce law and order? Discuss the advantages and disadvantages of police officers carrying weapons.",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_11",
    "testNumber": 11,
    "testCode": "TEST 011",
    "dateSession": "July 2026",
    "page": 11,
    "task1": {
      "title": "Test 11 Task 1 - Chart / Diagram",
      "type": "Task 1",
      "subType": "Chart / Diagram",
      "prompt": "The chart below illustrates how families in one country spent their weekly income in 1985 and 2015.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 11 Task 2 - Opinion Essay",
      "type": "Task 2",
      "subType": "Opinion Essay",
      "prompt": "Some people believe that dangerous sports should be banned. Others think that people should be free to choose their sport. Discuss both perspectives and give your own opinion.",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_12",
    "testNumber": 12,
    "testCode": "TEST 012",
    "dateSession": "July 2026",
    "page": 12,
    "task1": {
      "title": "Test 12 Task 1 - Bar Chart",
      "type": "Task 1",
      "subType": "Bar Chart",
      "prompt": "The bar chart below illustrates the number of cases of diarrhoea and heart disease in Nigeria between 1988 and 2012.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 12 Task 2 - Opinion Essay",
      "type": "Task 2",
      "subType": "Opinion Essay",
      "prompt": "Some people believe that manufacturers and supermarkets are responsible for reducing the amount of product packaging. Others argue that shoppers should avoid buying items with a lot of packaging. Discuss both points of view and give your opinion.",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_13",
    "testNumber": 13,
    "testCode": "TEST 013",
    "dateSession": "July 2026",
    "page": 13,
    "task1": {
      "title": "Test 13 Task 1 - Pie Chart",
      "type": "Task 1",
      "subType": "Pie Chart",
      "prompt": "The pie charts below illustrate the five-year change in the number of volunteers in five different Natural Resource Management Service divisions.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 13 Task 2 - Causes & Solutions / Problem",
      "type": "Task 2",
      "subType": "Causes & Solutions / Problem",
      "prompt": "In many countries, more and more young people are dropping out of school but are unable to find work. What problems do you think youth unemployment causes for individuals and society? What measures need to be taken to reduce youth unemployment?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_14",
    "testNumber": 14,
    "testCode": "TEST 014",
    "dateSession": "July 2026",
    "page": 14,
    "task1": {
      "title": "Test 14 Task 1 - Line Graph",
      "type": "Task 1",
      "subType": "Line Graph",
      "prompt": "The line chart below illustrates the average monthly consumption of four different brands of mobile phones in a South American country.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 14 Task 2 - Opinion Essay",
      "type": "Task 2",
      "subType": "Opinion Essay",
      "prompt": "Some people think they have the right to use as much fresh water as they want, but others think that the government should control the use of fresh water as it is a limited resource. Discuss both points of view and give your opinion.",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_15",
    "testNumber": 15,
    "testCode": "TEST 015",
    "dateSession": "July 2026",
    "page": 15,
    "task1": {
      "title": "Test 15 Task 1 - Process Diagram",
      "type": "Task 1",
      "subType": "Process Diagram",
      "prompt": "The diagram below illustrates how solar panels can be used to provide electricity for domestic use. Sunlight Solar panels on roof Inverter (DC → AC) Home: lights, heating, appliances Battery storage National grid",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 15 Task 2 - Discuss Both Views",
      "type": "Task 2",
      "subType": "Discuss Both Views",
      "prompt": "Some people believe that the increasing business and cultural contacts between countries is a positive development, while others think that many countries will lose their national identity as a result. Discuss both views and give your opinion.",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_16",
    "testNumber": 16,
    "testCode": "TEST 016",
    "dateSession": "April 2026",
    "page": 16,
    "task1": {
      "title": "Test 16 Task 1 - Bar Chart",
      "type": "Task 1",
      "subType": "Bar Chart",
      "prompt": "The bar chart below illustrates the number of foreign visitors to four different European countries between 1990 and 2010.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 16 Task 2 - Opinion / Agree-Disagree",
      "type": "Task 2",
      "subType": "Opinion / Agree-Disagree",
      "prompt": "Rich countries often give money to poorer countries, but this does not solve the problem of poverty. Therefore, developed countries should provide other types of assistance to poor countries, rather than financial assistance. To what extent do you agree or disagree?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_17",
    "testNumber": 17,
    "testCode": "TEST 017",
    "dateSession": "April 2026",
    "page": 17,
    "task1": {
      "title": "Test 17 Task 1 - Bar Chart",
      "type": "Task 1",
      "subType": "Bar Chart",
      "prompt": "The bar chart below illustrates the average number of visitors entering a museum in summer and winter in 2012.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 17 Task 2 - Discuss Both Views",
      "type": "Task 2",
      "subType": "Discuss Both Views",
      "prompt": "Some people believe that schoolchildren should be allowed to make decisions about the school rules, while others think that teachers should be responsible for making the rules. Discuss both views and give your opinion.",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_18",
    "testNumber": 18,
    "testCode": "TEST 018",
    "dateSession": "April 2026",
    "page": 18,
    "task1": {
      "title": "Test 18 Task 1 - Bar Chart",
      "type": "Task 1",
      "subType": "Bar Chart",
      "prompt": "The bar chart below illustrates the number of people in Australia who were affected by four types of noise during the day and at night in cities.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 18 Task 2 - Causes & Solutions / Problem",
      "type": "Task 2",
      "subType": "Causes & Solutions / Problem",
      "prompt": "Fresh water has become a global problem for the whole world. What are the reasons for this? What measures should be taken by the government and the individual to solve the problem?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_19",
    "testNumber": 19,
    "testCode": "TEST 019",
    "dateSession": "February 2026",
    "page": 19,
    "task1": {
      "title": "Test 19 Task 1 - Line Graph",
      "type": "Task 1",
      "subType": "Line Graph",
      "prompt": "The line chart below illustrates the amount of waste generated by three companies from 2000 to 2020.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 19 Task 2 - Opinion Essay",
      "type": "Task 2",
      "subType": "Opinion Essay",
      "prompt": "Some people believe that the purpose of education is to prepare people to contribute to society. Others say that the purpose of education is to achieve personal ambitions. Discuss both points of view and give your opinion.",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_20",
    "testNumber": 20,
    "testCode": "TEST 020",
    "dateSession": "March 2026",
    "page": 20,
    "task1": {
      "title": "Test 20 Task 1 - Table",
      "type": "Task 1",
      "subType": "Table",
      "prompt": "The table below illustrates information about underground railway systems in five major cities from 1990 to 2020. Passengers per year (millions) City 1990 2000 2010 2020 London 650 720 890 1,100 Paris 800 950 1,200 1,350 Tokyo 1,400 1,600 1,850 2,100 New York 900 980 1,050 1,200 Moscow 700 850 1,100 1,250",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 20 Task 2 - Opinion / Agree-Disagree",
      "type": "Task 2",
      "subType": "Opinion / Agree-Disagree",
      "prompt": "Some people think that teenagers should do some unpaid work in the local community. Some people believe that it benefits both young people and society as a whole. To what extent do you agree or disagree?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_21",
    "testNumber": 21,
    "testCode": "TEST 021",
    "dateSession": "January 2026",
    "page": 21,
    "task1": {
      "title": "Test 21 Task 1 - Process Diagram",
      "type": "Task 1",
      "subType": "Process Diagram",
      "prompt": "The chart below shows the percentages of different types of household waste that were recycled in one city between 1992 and 2002.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 21 Task 2 - Opinion / Agree-Disagree",
      "type": "Task 2",
      "subType": "Opinion / Agree-Disagree",
      "prompt": "Some people believe that entertainment, such as games available on portable electronic devices, can be harmful to individuals and society. To what extent do you agree or disagree?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_22",
    "testNumber": 22,
    "testCode": "TEST 022",
    "dateSession": "January 2026",
    "page": 22,
    "task1": {
      "title": "Test 22 Task 1 - Line Graph",
      "type": "Task 1",
      "subType": "Line Graph",
      "prompt": "The line graph below shows the number of cyclones worldwide between 1975 and 2000, divided into three categories according to their severity: mild, bad, and severe.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 22 Task 2 - Opinion / Agree-Disagree",
      "type": "Task 2",
      "subType": "Opinion / Agree-Disagree",
      "prompt": "Some people believe that traditional and cultural values and behaviour will gradually disappear as societies become more modern. Do you agree or disagree?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_23",
    "testNumber": 23,
    "testCode": "TEST 023",
    "dateSession": "January 2026",
    "page": 23,
    "task1": {
      "title": "Test 23 Task 1 - Chart / Diagram",
      "type": "Task 1",
      "subType": "Chart / Diagram",
      "prompt": "The graph below shows the different types of transport used by tourists in a particular country between 1989 and 2009.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 23 Task 2 - Opinion / Agree-Disagree",
      "type": "Task 2",
      "subType": "Opinion / Agree-Disagree",
      "prompt": "Nowadays, educating young people is considered a priority in many countries, and some people believe that governments should invest more money in this area. To what extent do you agree or disagree?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_24",
    "testNumber": 24,
    "testCode": "TEST 024",
    "dateSession": "10 January 2026",
    "page": 24,
    "task1": {
      "title": "Test 24 Task 1 - Pie Chart",
      "type": "Task 1",
      "subType": "Pie Chart",
      "prompt": "The pie charts show the purposes of passengers (visiting friends, holiday, business, other) flying from four airports in the UK in 2016.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 24 Task 2 - Advantages / Disadvantages",
      "type": "Task 2",
      "subType": "Advantages / Disadvantages",
      "prompt": "Nowadays, some consumers are less influenced by advertising than in the past. What are the reasons? Is it a positive or negative development?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_25",
    "testNumber": 25,
    "testCode": "TEST 025",
    "dateSession": "24 January 2026",
    "page": 25,
    "task1": {
      "title": "Test 25 Task 1 - Bar Chart",
      "type": "Task 1",
      "subType": "Bar Chart",
      "prompt": "The bar chart below shows the percentage of people in five different age groups who prefer four specific genres of music.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 25 Task 2 - Two-Part Question",
      "type": "Task 2",
      "subType": "Two-Part Question",
      "prompt": "In some countries, the number of people who visit art galleries is declining. What are the reasons for this? How can we solve this problem?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_26",
    "testNumber": 26,
    "testCode": "TEST 026",
    "dateSession": "24 January 2026",
    "page": 26,
    "task1": {
      "title": "Test 26 Task 1 - Table",
      "type": "Task 1",
      "subType": "Table",
      "prompt": "The table compares changes in tourism in Australia at three different time points. Tourism in Australia Indicator 1995 2005 2015 Visitor arrivals (m) 3.7 5.5 7.4 Tourism jobs (000s) 380 490 610 Avg. stay (nights) 22 18 16 Spend per visitor (A$) 1,200 1,650 2,100",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 26 Task 2 - Opinion / Agree-Disagree",
      "type": "Task 2",
      "subType": "Opinion / Agree-Disagree",
      "prompt": "The government should protect culture. Therefore, some people believe that new buildings should be built in traditional styles. To what extent do you agree or disagree?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_27",
    "testNumber": 27,
    "testCode": "TEST 027",
    "dateSession": "31 January 2026",
    "page": 27,
    "task1": {
      "title": "Test 27 Task 1 - Table",
      "type": "Task 1",
      "subType": "Table",
      "prompt": "The table compares changes in tourism in Australia at three different time points. International visitors and spend Source market 2000 2010 2020 China 120 360 540 UK 280 310 250 USA 210 260 300 Japan 190 160 140 India 40 90 180",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 27 Task 2 - Two-Part Question",
      "type": "Task 2",
      "subType": "Two-Part Question",
      "prompt": "Some parents give their children everything that their children ask for or allow them to do whatever they want to do. Is this good for children? What could be the consequences for these children when they grow up?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_28",
    "testNumber": 28,
    "testCode": "TEST 028",
    "dateSession": "31 January 2026",
    "page": 28,
    "task1": {
      "title": "Test 28 Task 1 - Line Graph",
      "type": "Task 1",
      "subType": "Line Graph",
      "prompt": "The line chart shows the expectation of change among American young people in the next two decades in four different areas.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 28 Task 2 - Opinion / Agree-Disagree",
      "type": "Task 2",
      "subType": "Opinion / Agree-Disagree",
      "prompt": "Learning about the past has no value for those of us living in the present. To what extent do you agree or disagree?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_29",
    "testNumber": 29,
    "testCode": "TEST 029",
    "dateSession": "January 2026",
    "page": 29,
    "task1": {
      "title": "Test 29 Task 1 - Bar Chart",
      "type": "Task 1",
      "subType": "Bar Chart",
      "prompt": "The bar chart illustrates the main reasons why workers chose to work from home, as well as the hours men and women worked at home in 2018.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 29 Task 2 - Opinion Essay",
      "type": "Task 2",
      "subType": "Opinion Essay",
      "prompt": "Many people argue that in order to improve the quality of education, high school students should be encouraged to comment on or even criticise their teachers. Others believe that this will lead to a loss of respect and discipline in the classroom. Discuss both perspectives and give your opinion.",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_30",
    "testNumber": 30,
    "testCode": "TEST 030",
    "dateSession": "February 2026",
    "page": 30,
    "task1": {
      "title": "Test 30 Task 1 - Chart / Diagram",
      "type": "Task 1",
      "subType": "Chart / Diagram",
      "prompt": "The graph below shows the percentages of people in four age groups who had been to the cinema more than once a month, between 2000 and 2011.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 30 Task 2 - Advantages / Disadvantages",
      "type": "Task 2",
      "subType": "Advantages / Disadvantages",
      "prompt": "More and more people are choosing to have cosmetic surgery in order to improve their appearance. Why is this happening? Do you think this is a positive or negative development?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_31",
    "testNumber": 31,
    "testCode": "TEST 031",
    "dateSession": "February 2026",
    "page": 31,
    "task1": {
      "title": "Test 31 Task 1 - Pie Chart",
      "type": "Task 1",
      "subType": "Pie Chart",
      "prompt": "The pie charts below show the proportions of people in different age groups in Italy and Spain in 2005 and provide projections for 2055.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 31 Task 2 - Opinion / Agree-Disagree",
      "type": "Task 2",
      "subType": "Opinion / Agree-Disagree",
      "prompt": "Large companies sponsor sports as a way to advertise their products and services. Some people think that this affects sports in a negative way. Do you agree or disagree?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_32",
    "testNumber": 32,
    "testCode": "TEST 032",
    "dateSession": "February 2026",
    "page": 32,
    "task1": {
      "title": "Test 32 Task 1 - Pie Chart",
      "type": "Task 1",
      "subType": "Pie Chart",
      "prompt": "The pie charts below show the results of a survey conducted by a university library on the opinions of full-time and part-time students about its services.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 32 Task 2 - Two-Part Question",
      "type": "Task 2",
      "subType": "Two-Part Question",
      "prompt": "In some countries, it is believed that crime among young people is increasing. What do you think are the reasons for this trend? What types of punishment or approaches are most suitable for young offenders?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_33",
    "testNumber": 33,
    "testCode": "TEST 033",
    "dateSession": "February 2026",
    "page": 33,
    "task1": {
      "title": "Test 33 Task 1 - Chart / Diagram",
      "type": "Task 1",
      "subType": "Chart / Diagram",
      "prompt": "The chart below shows the way in which men and women used the Internet in Canada in 2000.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 33 Task 2 - Causes & Solutions / Problem",
      "type": "Task 2",
      "subType": "Causes & Solutions / Problem",
      "prompt": "In recent years, there has been a significant decline in the diversity of plant and animal species across numerous countries. What are the potential causes of this issue? How can we mitigate it?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_34",
    "testNumber": 34,
    "testCode": "TEST 034",
    "dateSession": "February 2026",
    "page": 34,
    "task1": {
      "title": "Test 34 Task 1 - Bar Chart",
      "type": "Task 1",
      "subType": "Bar Chart",
      "prompt": "The bar charts below provide information about marriage and divorce rates in five countries in 1985 and 2010.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 34 Task 2 - Opinion / Agree-Disagree",
      "type": "Task 2",
      "subType": "Opinion / Agree-Disagree",
      "prompt": "Access to clean water is a basic human right. Therefore, every home should receive a water supply free of charge. To what extent do you agree or disagree?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_35",
    "testNumber": 35,
    "testCode": "TEST 035",
    "dateSession": "February 2026",
    "page": 35,
    "task1": {
      "title": "Test 35 Task 1 - Pie Chart",
      "type": "Task 1",
      "subType": "Pie Chart",
      "prompt": "The pie charts illustrate the production and demand for steel in million tons, as well as the number of workers employed in the steel industry in Japan in 2018.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 35 Task 2 - Advantages / Disadvantages",
      "type": "Task 2",
      "subType": "Advantages / Disadvantages",
      "prompt": "Nowadays young people are admiring media and sports stars, even though they often do not set a good example. Do you think this is a positive or negative development?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_36",
    "testNumber": 36,
    "testCode": "TEST 036",
    "dateSession": "February 2026",
    "page": 36,
    "task1": {
      "title": "Test 36 Task 1 - Table",
      "type": "Task 1",
      "subType": "Table",
      "prompt": "The table illustrates the average retirement age of males and females in five countries from 2000 to 2020. Average retirement age Country 2000 M 2000 F 2020 M 2020 F France 59.0 59.4 60.8 61.2 Germany 61.0 60.5 63.2 63.0 UK 62.0 60.2 65.0 65.0 Japan 64.5 62.0 70.0 68.5 Italy 60.0 58.5 62.4 61.8",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 36 Task 2 - Opinion Essay",
      "type": "Task 2",
      "subType": "Opinion Essay",
      "prompt": "Some people think that history can tell us little, but others believe that studying the past can help us better understand the present. Discuss both points of view and give your opinion.",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_37",
    "testNumber": 37,
    "testCode": "TEST 037",
    "dateSession": "February 2026",
    "page": 37,
    "task1": {
      "title": "Test 37 Task 1 - Table",
      "type": "Task 1",
      "subType": "Table",
      "prompt": "The table chart illustrates the marriage and divorce statistics of five countries from 1985 to 2005. Marriages and divorces (thousands) Country 1985 mar. 1985 div. 2005 mar. 2005 div. USA 2,400 1,190 2,200 1,050 UK 390 160 250 140 Sweden 38 20 45 22 Italy 300 15 250 50 Japan 730 165 680 260",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 37 Task 2 - Opinion / Agree-Disagree",
      "type": "Task 2",
      "subType": "Opinion / Agree-Disagree",
      "prompt": "People around the world are now living longer than ever before. Some say that aging populations create problems for governments. Others believe that society benefits from more elderly people. To what extent do the advantages of an aging population outweigh the disadvantages?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_38",
    "testNumber": 38,
    "testCode": "TEST 038",
    "dateSession": "February 2026",
    "page": 38,
    "task1": {
      "title": "Test 38 Task 1 - Table",
      "type": "Task 1",
      "subType": "Table",
      "prompt": "The table illustrates the average retirement age of males and females in five countries from 2000 to 2020. Statutory pension age Country 2000 2010 2020 Australia 65 65 67 Canada 65 65 65 Denmark 65 65 67 Spain 65 65 66 Poland 65 65 65",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 38 Task 2 - Opinion Essay",
      "type": "Task 2",
      "subType": "Opinion Essay",
      "prompt": "Some believe that the government should set up free libraries in every city. Others think it is a waste of money as people can access the internet at home for information. Discuss both perspectives and give your opinion.",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_39",
    "testNumber": 39,
    "testCode": "TEST 039",
    "dateSession": "February 2026",
    "page": 39,
    "task1": {
      "title": "Test 39 Task 1 - Line Graph",
      "type": "Task 1",
      "subType": "Line Graph",
      "prompt": "The line graphs illustrate the production and demand for steel in million tonnes and the number of workers employed in the steel industry in America in 2015.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 39 Task 2 - Opinion Essay",
      "type": "Task 2",
      "subType": "Opinion Essay",
      "prompt": "International tourism brings great benefits to many places. However, there are serious concerns about its impact on the local environment and residents. Do the negative effects of international tourism outweigh the benefits?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_40",
    "testNumber": 40,
    "testCode": "TEST 040",
    "dateSession": "7 February 2026",
    "page": 40,
    "task1": {
      "title": "Test 40 Task 1 - Bar Chart",
      "type": "Task 1",
      "subType": "Bar Chart",
      "prompt": "The bar charts below provide information about marriage and divorce rates in five countries in 1985 and 2010.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 40 Task 2 - Advantages / Disadvantages",
      "type": "Task 2",
      "subType": "Advantages / Disadvantages",
      "prompt": "In some societies, sports and entertainment figures are more valued than professionals such as doctors and teachers. Why is this the case, and do you consider it a positive or negative trend?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_41",
    "testNumber": 41,
    "testCode": "TEST 041",
    "dateSession": "21 February 2026",
    "page": 41,
    "task1": {
      "title": "Test 41 Task 1 - Chart / Diagram",
      "type": "Task 1",
      "subType": "Chart / Diagram",
      "prompt": "The chart below shows waste disposal in one European country over four years: 2005, 2006, 2007 and 2008.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 41 Task 2 - Opinion / Agree-Disagree",
      "type": "Task 2",
      "subType": "Opinion / Agree-Disagree",
      "prompt": "Some people say the fashion industry is bad for the environment, as it encourages consumers to buy new clothes all the time. Do you agree or disagree?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_42",
    "testNumber": 42,
    "testCode": "TEST 042",
    "dateSession": "28 February 2026",
    "page": 42,
    "task1": {
      "title": "Test 42 Task 1 - Chart / Diagram",
      "type": "Task 1",
      "subType": "Chart / Diagram",
      "prompt": "The chart below shows waste disposal in one European country over four years: 2005, 2006, 2007 and 2008.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 42 Task 2 - Discuss Both Views",
      "type": "Task 2",
      "subType": "Discuss Both Views",
      "prompt": "Many people today are spending more and more time travelling to work or school. Some people believe this is a negative development while others think there are benefits to spending a long time travelling to work or school. Discuss both views and give your opinion.",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_43",
    "testNumber": 43,
    "testCode": "TEST 043",
    "dateSession": "March 2026",
    "page": 43,
    "task1": {
      "title": "Test 43 Task 1 - Line Graph",
      "type": "Task 1",
      "subType": "Line Graph",
      "prompt": "The line chart illustrates the changes in the ozone layer in the air from 6 to 24 o'clock every day for four years.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 43 Task 2 - Advantages / Disadvantages",
      "type": "Task 2",
      "subType": "Advantages / Disadvantages",
      "prompt": "Nowadays shopping has replaced many other activities that people choose as their hobby in their free time. What are the reasons for this? Is this a positive or negative development?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_44",
    "testNumber": 44,
    "testCode": "TEST 044",
    "dateSession": "14 March 2026",
    "page": 44,
    "task1": {
      "title": "Test 44 Task 1 - Bar Chart",
      "type": "Task 1",
      "subType": "Bar Chart",
      "prompt": "The bar chart shows the number of five different types of non-medical staff employed at a clinic in the UK between 2000 and 2015.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 44 Task 2 - Two-Part Question",
      "type": "Task 2",
      "subType": "Two-Part Question",
      "prompt": "In more and more countries, people choose to give money on special occasions rather than giving gifts chosen personally. Why might this be the case? Is it a positive or a negative development?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_45",
    "testNumber": 45,
    "testCode": "TEST 045",
    "dateSession": "21 March 2026",
    "page": 45,
    "task1": {
      "title": "Test 45 Task 1 - Bar Chart",
      "type": "Task 1",
      "subType": "Bar Chart",
      "prompt": "The bar chart shows the number of five different types of non-medical staff employed at a clinic in the UK between 2000 and 2015.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 45 Task 2 - Discuss Both Views",
      "type": "Task 2",
      "subType": "Discuss Both Views",
      "prompt": "Some people think that historical sites should be completely closed to the public. Others, however, believe that it is important for the public to visit these sites. Discuss both views and give your opinion.",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_46",
    "testNumber": 46,
    "testCode": "TEST 046",
    "dateSession": "28 March 2026",
    "page": 46,
    "task1": {
      "title": "Test 46 Task 1 - Table",
      "type": "Task 1",
      "subType": "Table",
      "prompt": "The table and graph below give information about Internet searches in the US between 2004 and 2010.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 46 Task 2 - Discuss Both Views",
      "type": "Task 2",
      "subType": "Discuss Both Views",
      "prompt": "Some people prefer staying in hotels when they travel, while others prefer renting holiday homes for a short period of time. Discuss both views and give your own opinion.",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_47",
    "testNumber": 47,
    "testCode": "TEST 047",
    "dateSession": "28 March 2026",
    "page": 47,
    "task1": {
      "title": "Test 47 Task 1 - Process Diagram",
      "type": "Task 1",
      "subType": "Process Diagram",
      "prompt": "The diagram below illustrates the seven-step process for producing olive oil. Hand picking Washing Crushing Pressing Separating oil Filtering Sale / storage",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 47 Task 2 - Two-Part Question",
      "type": "Task 2",
      "subType": "Two-Part Question",
      "prompt": "Young people are leaving their rural homes to study or work in cities. What are the reasons? Do the advantages of this development outweigh its disadvantages?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_48",
    "testNumber": 48,
    "testCode": "TEST 048",
    "dateSession": "1 March 2026",
    "page": 48,
    "task1": {
      "title": "Test 48 Task 1 - Table",
      "type": "Task 1",
      "subType": "Table",
      "prompt": "The given table chart illustrates information about underground railway systems in five major cities from 1990 to 2020. Passengers per year (millions) City 1990 2000 2010 2020 London 650 720 890 1,100 Paris 800 950 1,200 1,350 Tokyo 1,400 1,600 1,850 2,100 New York 900 980 1,050 1,200 Moscow 700 850 1,100 1,250",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 48 Task 2 - Two-Part Question",
      "type": "Task 2",
      "subType": "Two-Part Question",
      "prompt": "Many people do not feel safe either when they are at home or when they go out. What are the reasons for this? What can be done to solve this problem?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_49",
    "testNumber": 49,
    "testCode": "TEST 049",
    "dateSession": "2 March 2026",
    "page": 49,
    "task1": {
      "title": "Test 49 Task 1 - Process Diagram",
      "type": "Task 1",
      "subType": "Process Diagram",
      "prompt": "The process chart below illustrates the water cycle, the continuous movement of water on, above and below the Earth's surface. Evaporation Condensation Precipitation Run-off Groundwater Return to sea",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 49 Task 2 - Opinion / Agree-Disagree",
      "type": "Task 2",
      "subType": "Opinion / Agree-Disagree",
      "prompt": "The best way to teach children to cooperate is through team sports at school. To what extent do you agree or disagree?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_50",
    "testNumber": 50,
    "testCode": "TEST 050",
    "dateSession": "April 2026",
    "page": 50,
    "task1": {
      "title": "Test 50 Task 1 - Pie Chart",
      "type": "Task 1",
      "subType": "Pie Chart",
      "prompt": "The pie charts illustrate the amount of electricity generated by energy source in Scotland 20 years ago and last year.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 50 Task 2 - Opinion Essay",
      "type": "Task 2",
      "subType": "Opinion Essay",
      "prompt": "Nowadays, most of the information is available on the Internet, whereas in the past, knowledge was stored in books and on paper. Do you think the advantages of this situation outweigh its disadvantages?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_51",
    "testNumber": 51,
    "testCode": "TEST 051",
    "dateSession": "April 2026",
    "page": 51,
    "task1": {
      "title": "Test 51 Task 1 - Bar Chart",
      "type": "Task 1",
      "subType": "Bar Chart",
      "prompt": "The bar chart illustrates information on urban population growth in certain parts of the world, including future projections from 1960 to 2030.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 51 Task 2 - Opinion Essay",
      "type": "Task 2",
      "subType": "Opinion Essay",
      "prompt": "Some people believe that good teamwork makes a company successful; others believe that good leadership is the reason for a company's success. Discuss both points of view and give your opinion.",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_52",
    "testNumber": 52,
    "testCode": "TEST 052",
    "dateSession": "April 2026",
    "page": 52,
    "task1": {
      "title": "Test 52 Task 1 - Map / Layout",
      "type": "Task 1",
      "subType": "Map / Layout",
      "prompt": "The maps below show the layout of a bookshop before and after it was redeveloped. Before Fiction Non-fiction Children Till Entrance After Cafe Fiction E-books Non-fiction Events room Till / info",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 52 Task 2 - Opinion / Agree-Disagree",
      "type": "Task 2",
      "subType": "Opinion / Agree-Disagree",
      "prompt": "Some people believe that providing education to prisoners can help reduce crime after they are released. To what extent do you agree or disagree?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_53",
    "testNumber": 53,
    "testCode": "TEST 053",
    "dateSession": "11 April 2026",
    "page": 53,
    "task1": {
      "title": "Test 53 Task 1 - Bar Chart",
      "type": "Task 1",
      "subType": "Bar Chart",
      "prompt": "The bar chart below shows the proportions of Australians in five different age groups who owned their own homes in 1981, 1991, 2001 and 2011.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 53 Task 2 - Discuss Both Views",
      "type": "Task 2",
      "subType": "Discuss Both Views",
      "prompt": "Some people think governments should spend money on faster means of public transport. However, others think money should be spent on other priorities (for example cost and the environment). Discuss both views and give your own opinion.",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_54",
    "testNumber": 54,
    "testCode": "TEST 054",
    "dateSession": "11 April 2026",
    "page": 54,
    "task1": {
      "title": "Test 54 Task 1 - Bar Chart",
      "type": "Task 1",
      "subType": "Bar Chart",
      "prompt": "The bar chart below shows the proportions of Australians in five different age groups who owned their own homes in 1981, 1991, 2001 and 2011.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 54 Task 2 - Opinion / Agree-Disagree",
      "type": "Task 2",
      "subType": "Opinion / Agree-Disagree",
      "prompt": "To solve the problems of the present and the future, it is necessary to understand the past. To what extent do you agree or disagree?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_55",
    "testNumber": 55,
    "testCode": "TEST 055",
    "dateSession": "18 April 2026",
    "page": 55,
    "task1": {
      "title": "Test 55 Task 1 - Table",
      "type": "Task 1",
      "subType": "Table",
      "prompt": "The tables illustrate the three different countries from which international students in Canada and the United States came in March 2002 and April 2004, and the percentage changes. International students (thousands) To Canada 2002 2004 % change China 32 45 +41% India 12 18 +50% Korea 14 13 −7% To the USA 2002 2004 % change India 67 80 +19% China 55 62 +13% Korea 46 52 +13%",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 55 Task 2 - Opinion Essay",
      "type": "Task 2",
      "subType": "Opinion Essay",
      "prompt": "Some people think that news and media positively affect our lives, while others disagree. What is your opinion?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_56",
    "testNumber": 56,
    "testCode": "TEST 056",
    "dateSession": "24 April 2026",
    "page": 56,
    "task1": {
      "title": "Test 56 Task 1 - Bar Chart",
      "type": "Task 1",
      "subType": "Bar Chart",
      "prompt": "The bar charts show average weekly rents for houses and apartments in four Australian cities in 2016 and 2017.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 56 Task 2 - Opinion / Agree-Disagree",
      "type": "Task 2",
      "subType": "Opinion / Agree-Disagree",
      "prompt": "Too much money is wasted on repairing old buildings that should be knocked down so that new ones can be built. To what extent do you agree or disagree?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_57",
    "testNumber": 57,
    "testCode": "TEST 057",
    "dateSession": "May 2026",
    "page": 57,
    "task1": {
      "title": "Test 57 Task 1 - Pie Chart",
      "type": "Task 1",
      "subType": "Pie Chart",
      "prompt": "The pie charts below show the proportions of residential water usage for different purposes in 1980 and 2008.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 57 Task 2 - Opinion / Agree-Disagree",
      "type": "Task 2",
      "subType": "Opinion / Agree-Disagree",
      "prompt": "In many countries, a shortage of housing has become a serious problem. Some people believe that only governments can solve this issue. To what extent do you agree or disagree?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_58",
    "testNumber": 58,
    "testCode": "TEST 058",
    "dateSession": "2 May 2026",
    "page": 58,
    "task1": {
      "title": "Test 58 Task 1 - Bar Chart",
      "type": "Task 1",
      "subType": "Bar Chart",
      "prompt": "The bar chart shows the percentage of male and female students who graduated from a university in six different subjects in 2025.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 58 Task 2 - Discuss Both Views",
      "type": "Task 2",
      "subType": "Discuss Both Views",
      "prompt": "Some people believe that children should be taught how to manage money as a mandatory subject at school. Others think that this is a responsibility of the parents. Discuss both views and give your opinion.",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_59",
    "testNumber": 59,
    "testCode": "TEST 059",
    "dateSession": "9 May 2026",
    "page": 59,
    "task1": {
      "title": "Test 59 Task 1 - Line Graph",
      "type": "Task 1",
      "subType": "Line Graph",
      "prompt": "The line graph shows the number of visitors to three different types of museums in a city between 2000 and 2020.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 59 Task 2 - Causes & Solutions / Problem",
      "type": "Task 2",
      "subType": "Causes & Solutions / Problem",
      "prompt": "In many countries, people are now living longer than ever before. While this is a positive development, it also presents significant challenges for governments. What are these challenges, and what solutions can you suggest?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_60",
    "testNumber": 60,
    "testCode": "TEST 060",
    "dateSession": "16 May 2026",
    "page": 60,
    "task1": {
      "title": "Test 60 Task 1 - Process Diagram",
      "type": "Task 1",
      "subType": "Process Diagram",
      "prompt": "The diagram below illustrates the stages of recycling glass bottles, from collection to the production of new containers. Collection Sorting by colour Washing Crushing Melting Moulding new bottles",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 60 Task 2 - Discuss Both Views",
      "type": "Task 2",
      "subType": "Discuss Both Views",
      "prompt": "Some people think that it is more effective for students to study in a group, while others believe that they should study alone. Discuss both views and give your own opinion.",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_61",
    "testNumber": 61,
    "testCode": "TEST 061",
    "dateSession": "16 May 2026",
    "page": 61,
    "task1": {
      "title": "Test 61 Task 1 - Line Graph",
      "type": "Task 1",
      "subType": "Line Graph",
      "prompt": "The table and line charts below compare international tourist arrivals and revenue for four East Asian countries from 2000 to 2014.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 61 Task 2 - Opinion / Agree-Disagree",
      "type": "Task 2",
      "subType": "Opinion / Agree-Disagree",
      "prompt": "The education of young people is highly prioritized in many countries. However, educating adults who cannot read or write is even more important; governments should invest more in this. To what extent do you agree or disagree?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_62",
    "testNumber": 62,
    "testCode": "TEST 062",
    "dateSession": "16 May 2026",
    "page": 62,
    "task1": {
      "title": "Test 62 Task 1 - Pie Chart",
      "type": "Task 1",
      "subType": "Pie Chart",
      "prompt": "The pie charts show the proportion of electricity produced by different energy sources in four countries in 2008.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 62 Task 2 - Discuss Both Views",
      "type": "Task 2",
      "subType": "Discuss Both Views",
      "prompt": "Some people think participating in sports played in teams, like football, is more beneficial, while others think participating in individual sports, like tennis and swimming, is better. Discuss both views and give your own opinion.",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_63",
    "testNumber": 63,
    "testCode": "TEST 063",
    "dateSession": "23 May 2026",
    "page": 63,
    "task1": {
      "title": "Test 63 Task 1 - Chart / Diagram",
      "type": "Task 1",
      "subType": "Chart / Diagram",
      "prompt": "The charts below show the energy sources used in a country in 2010 and the projected usage for 2030.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 63 Task 2 - Discuss Both Views",
      "type": "Task 2",
      "subType": "Discuss Both Views",
      "prompt": "Some people believe that cheap, fast transportation is required for successful international business, while others believe that good technology is more important. Discuss both views and give your opinion.",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_64",
    "testNumber": 64,
    "testCode": "TEST 064",
    "dateSession": "30 May 2026",
    "page": 64,
    "task1": {
      "title": "Test 64 Task 1 - Map / Layout",
      "type": "Task 1",
      "subType": "Map / Layout",
      "prompt": "The two maps show the changes made to a coastal village to turn it into a tourist resort between 2015 and today. 2015 Fishing port Village Beach / dunes Today Marina Hotels Shops Apartments Promenade",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 64 Task 2 - Causes & Solutions / Problem",
      "type": "Task 2",
      "subType": "Causes & Solutions / Problem",
      "prompt": "The amount of household waste, particularly plastic packaging, is increasing at an alarming rate. What are the reasons for this trend, and what solutions can you suggest to reduce waste?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_65",
    "testNumber": 65,
    "testCode": "TEST 065",
    "dateSession": "May 2026",
    "page": 65,
    "task1": {
      "title": "Test 65 Task 1 - Bar Chart",
      "type": "Task 1",
      "subType": "Bar Chart",
      "prompt": "The bar chart below shows the percentage of people living in urban and rural areas in one country from 1990 to 2020.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 65 Task 2 - Causes & Solutions / Problem",
      "type": "Task 2",
      "subType": "Causes & Solutions / Problem",
      "prompt": "As more people move to cities, the sense of community in small towns is being lost. What are the causes of this, and what can be done to revive community spirit in rural areas?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_66",
    "testNumber": 66,
    "testCode": "TEST 066",
    "dateSession": "May 2026",
    "page": 66,
    "task1": {
      "title": "Test 66 Task 1 - Line Graph",
      "type": "Task 1",
      "subType": "Line Graph",
      "prompt": "The line graph shows university enrolment numbers in three countries between 2000 and 2020.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 66 Task 2 - Causes & Solutions / Problem",
      "type": "Task 2",
      "subType": "Causes & Solutions / Problem",
      "prompt": "In many cities, the increasing number of private vehicles is causing severe traffic congestion and air pollution. What are the causes of this, and what measures can be taken to solve these problems?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_67",
    "testNumber": 67,
    "testCode": "TEST 067",
    "dateSession": "May 2026",
    "page": 67,
    "task1": {
      "title": "Test 67 Task 1 - Bar Chart",
      "type": "Task 1",
      "subType": "Bar Chart",
      "prompt": "The bar chart compares the use of different energy sources in two regions in 2020.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 67 Task 2 - Opinion Essay",
      "type": "Task 2",
      "subType": "Opinion Essay",
      "prompt": "As more people use the internet for banking and shopping, personal data is becoming increasingly vulnerable to cybercrime. What are the problems associated with this, and how can individuals and governments protect themselves?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_68",
    "testNumber": 68,
    "testCode": "TEST 068",
    "dateSession": "May 2026",
    "page": 68,
    "task1": {
      "title": "Test 68 Task 1 - Table",
      "type": "Task 1",
      "subType": "Table",
      "prompt": "The table shows average weekly hours spent on leisure activities by age group. Average hours per week Activity 16–24 25–44 45–64 65+ TV / streaming 14 12 16 22 Sport 6 4 3 2 Reading 2 3 4 7 Social media 12 8 4 2 Hobbies 4 3 5 8",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 68 Task 2 - Causes & Solutions / Problem",
      "type": "Task 2",
      "subType": "Causes & Solutions / Problem",
      "prompt": "Recent studies show that young people today experience higher levels of stress and anxiety than previous generations. What are the causes of this increase, and what can be done to support the mental well-being of the youth?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_69",
    "testNumber": 69,
    "testCode": "TEST 069",
    "dateSession": "6 June 2026",
    "page": 69,
    "task1": {
      "title": "Test 69 Task 1 - Process Diagram",
      "type": "Task 1",
      "subType": "Process Diagram",
      "prompt": "The maps show the layout of a university campus before and after redevelopment. Before Arts block Science Car park Sports field Main gate After Library Science Student hub Labs Cycle park Sports hall",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 69 Task 2 - Causes & Solutions / Problem",
      "type": "Task 2",
      "subType": "Causes & Solutions / Problem",
      "prompt": "In every country, there are driving laws to ensure road safety. Some people, however, still break these laws, such as by speeding or using mobile phones while driving. What are the reasons for this? What measures could help solve this problem?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_70",
    "testNumber": 70,
    "testCode": "TEST 070",
    "dateSession": "18 June 2026",
    "page": 70,
    "task1": {
      "title": "Test 70 Task 1 - Bar Chart",
      "type": "Task 1",
      "subType": "Bar Chart",
      "prompt": "The bar chart below compares the main modes of transport used by people to travel to work in London in 2000 and 2020.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 70 Task 2 - Opinion / Agree-Disagree",
      "type": "Task 2",
      "subType": "Opinion / Agree-Disagree",
      "prompt": "People nowadays send text messages more frequently than they make phone calls. What are the reasons for this trend? Do the advantages of texting outweigh the disadvantages?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_71",
    "testNumber": 71,
    "testCode": "TEST 071",
    "dateSession": "20 June 2026",
    "page": 71,
    "task1": {
      "title": "Test 71 Task 1 - Map / Layout",
      "type": "Task 1",
      "subType": "Map / Layout",
      "prompt": "The maps below show the layout of a bookshop before and after it was redeveloped. Before Old warehouse Yard Side street After Bookshop Cafe Public square",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 71 Task 2 - Discuss Both Views",
      "type": "Task 2",
      "subType": "Discuss Both Views",
      "prompt": "Some people think it is important to keep and maintain old buildings rather than replacing them with modern buildings. Discuss both views and give your own opinion.",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_72",
    "testNumber": 72,
    "testCode": "TEST 072",
    "dateSession": "23 June 2026",
    "page": 72,
    "task1": {
      "title": "Test 72 Task 1 - Line Graph",
      "type": "Task 1",
      "subType": "Line Graph",
      "prompt": "The line graph below shows the number of overseas tourists (in millions) who visited France, Spain and Japan between 1990 and 2020.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 72 Task 2 - Causes & Solutions / Problem",
      "type": "Task 2",
      "subType": "Causes & Solutions / Problem",
      "prompt": "The increase in consumer goods production harms the natural environment. What are the causes of this? What can be done to solve this problem?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_73",
    "testNumber": 73,
    "testCode": "TEST 073",
    "dateSession": "27 June 2026",
    "page": 73,
    "task1": {
      "title": "Test 73 Task 1 - Table",
      "type": "Task 1",
      "subType": "Table",
      "prompt": "The table below shows the number of temporary migrant workers in four countries in 2003 and 2006 and the number of these workers per 1,000 people in 2006. Temporary migrant workers Country 2003 (000s) 2006 (000s) Per 1,000 (2006) Australia 90 140 7 Canada 110 160 5 UK 150 210 3 USA 600 680 2",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 73 Task 2 - Opinion / Agree-Disagree",
      "type": "Task 2",
      "subType": "Opinion / Agree-Disagree",
      "prompt": "The study of ancient culture is not a relevant subject in modern education. To what extent do you agree or disagree?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_74",
    "testNumber": 74,
    "testCode": "TEST 074",
    "dateSession": "June 2026",
    "page": 74,
    "task1": {
      "title": "Test 74 Task 1 - Pie Chart",
      "type": "Task 1",
      "subType": "Pie Chart",
      "prompt": "The two pie charts below show how an average household in Australia used energy for different purposes in 1995 and 2015.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 74 Task 2 - Opinion / Agree-Disagree",
      "type": "Task 2",
      "subType": "Opinion / Agree-Disagree",
      "prompt": "Some people believe that traditional classrooms will soon be replaced by virtual reality learning environments. To what extent do you agree or disagree?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_75",
    "testNumber": 75,
    "testCode": "TEST 075",
    "dateSession": "June 2026",
    "page": 75,
    "task1": {
      "title": "Test 75 Task 1 - Bar Chart",
      "type": "Task 1",
      "subType": "Bar Chart",
      "prompt": "The bar chart below compares the main modes of transport used by people to travel to work in London in 2000 and 2020.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 75 Task 2 - Opinion / Agree-Disagree",
      "type": "Task 2",
      "subType": "Opinion / Agree-Disagree",
      "prompt": "In many countries, the cost of fresh food is increasing while processed food remains cheap. Some suggest that governments should subsidise healthy food. Do the advantages of this outweigh the disadvantages?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_76",
    "testNumber": 76,
    "testCode": "TEST 076",
    "dateSession": "June 2026",
    "page": 76,
    "task1": {
      "title": "Test 76 Task 1 - Map / Layout",
      "type": "Task 1",
      "subType": "Map / Layout",
      "prompt": "The two maps show the changes made to a coastal village to turn it into a tourist resort between 2015 and today. Village 2015 Fields Houses Coast road Proposed town Housing School Shops Park Station",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 76 Task 2 - Discuss Both Views",
      "type": "Task 2",
      "subType": "Discuss Both Views",
      "prompt": "As cities become more crowded, some people think that high-rise buildings are the only solution for housing. Others believe that building new towns in the countryside is better. Discuss both views and give your opinion.",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_77",
    "testNumber": 77,
    "testCode": "TEST 077",
    "dateSession": "June 2026",
    "page": 77,
    "task1": {
      "title": "Test 77 Task 1 - Table",
      "type": "Task 1",
      "subType": "Table",
      "prompt": "The table shows average weekly hours spent on leisure activities by age group. Leisure hours per week Activity 16–24 25–44 45–64 65+ Sport 5 3 3 2 Screen time 22 16 14 18 Reading 2 3 5 8 Volunteering 1 1 2 4",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 77 Task 2 - Advantages / Disadvantages",
      "type": "Task 2",
      "subType": "Advantages / Disadvantages",
      "prompt": "Many companies now use artificial intelligence to screen job applications. Is this a positive or negative development?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_78",
    "testNumber": 78,
    "testCode": "TEST 078",
    "dateSession": "June 2026",
    "page": 78,
    "task1": {
      "title": "Test 78 Task 1 - Line Graph",
      "type": "Task 1",
      "subType": "Line Graph",
      "prompt": "The line graph below shows the number of overseas tourists who visited France, Spain and Japan between 1990 and 2020.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 78 Task 2 - Discuss Both Views",
      "type": "Task 2",
      "subType": "Discuss Both Views",
      "prompt": "Some people think that technological developments have made our lives more complicated. Others believe that technology has made life easier. Discuss both views and give your opinion.",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_79",
    "testNumber": 79,
    "testCode": "TEST 079",
    "dateSession": "June 2026",
    "page": 79,
    "task1": {
      "title": "Test 79 Task 1 - Bar Chart",
      "type": "Task 1",
      "subType": "Bar Chart",
      "prompt": "The bar chart below compares the main modes of transport used by people to travel to work in London in 2000 and 2020.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 79 Task 2 - Causes & Solutions / Problem",
      "type": "Task 2",
      "subType": "Causes & Solutions / Problem",
      "prompt": "In many countries, people spend longer hours at work. Why does this happen? What problems can this cause?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_80",
    "testNumber": 80,
    "testCode": "TEST 080",
    "dateSession": "June 2026",
    "page": 80,
    "task1": {
      "title": "Test 80 Task 1 - Pie Chart",
      "type": "Task 1",
      "subType": "Pie Chart",
      "prompt": "The two pie charts below show how an average household in Australia used energy in 1995 and 2015.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 80 Task 2 - Opinion / Agree-Disagree",
      "type": "Task 2",
      "subType": "Opinion / Agree-Disagree",
      "prompt": "Some people think that the media should not report details of crimes to the public. To what extent do you agree or disagree?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_81",
    "testNumber": 81,
    "testCode": "TEST 081",
    "dateSession": "June 2026",
    "page": 81,
    "task1": {
      "title": "Test 81 Task 1 - Table",
      "type": "Task 1",
      "subType": "Table",
      "prompt": "The table below shows the number of temporary migrant workers in four countries in 2003 and 2006. Temporary migrant workers (thousands) Country 2003 2006 Australia 88 142 Canada 108 158 UK 148 205 USA 590 675",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 81 Task 2 - Causes & Solutions / Problem",
      "type": "Task 2",
      "subType": "Causes & Solutions / Problem",
      "prompt": "In many countries, the gap between the rich and the poor is widening. What problems does this cause, and how can these problems be solved?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_82",
    "testNumber": 82,
    "testCode": "TEST 082",
    "dateSession": "11 July 2026",
    "page": 82,
    "task1": {
      "title": "Test 82 Task 1 - Pie Chart",
      "type": "Task 1",
      "subType": "Pie Chart",
      "prompt": "The pie charts show the proportion of electricity produced by different energy sources in four countries in 2008.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 82 Task 2 - Discuss Both Views",
      "type": "Task 2",
      "subType": "Discuss Both Views",
      "prompt": "Some people believe that social media has brought people closer together, while others think it has made us more isolated. Discuss both views and give your opinion.",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_83",
    "testNumber": 83,
    "testCode": "TEST 083",
    "dateSession": "July 2026",
    "page": 83,
    "task1": {
      "title": "Test 83 Task 1 - Process Diagram",
      "type": "Task 1",
      "subType": "Process Diagram",
      "prompt": "The diagram below illustrates the stages of recycling glass bottles, from collection to the production of new containers. Used bottles collected Sorted Cleaned Crushed to cullet Melted New bottles formed",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 83 Task 2 - Opinion / Agree-Disagree",
      "type": "Task 2",
      "subType": "Opinion / Agree-Disagree",
      "prompt": "In many countries, students are taking a gap year before starting university to work or travel. Do the advantages of this outweigh the disadvantages?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_84",
    "testNumber": 84,
    "testCode": "TEST 084",
    "dateSession": "July 2026",
    "page": 84,
    "task1": {
      "title": "Test 84 Task 1 - Process Diagram",
      "type": "Task 1",
      "subType": "Process Diagram",
      "prompt": "The two maps show the changes made to a coastal village between 2015 and today. 2015 Woodland Farm River Today Nature park Visitor centre Cycle path along river",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 84 Task 2 - Opinion / Agree-Disagree",
      "type": "Task 2",
      "subType": "Opinion / Agree-Disagree",
      "prompt": "Some people think that individuals can do little to improve the environment, and only large companies and governments can make a difference. To what extent do you agree or disagree?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_85",
    "testNumber": 85,
    "testCode": "TEST 085",
    "dateSession": "July 2026",
    "page": 85,
    "task1": {
      "title": "Test 85 Task 1 - Pie Chart",
      "type": "Task 1",
      "subType": "Pie Chart",
      "prompt": "The pie chart illustrates the production and demand for steel in million tons, as well as the number of workers employed in the steel industry in Japan in 2018.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 85 Task 2 - Opinion / Agree-Disagree",
      "type": "Task 2",
      "subType": "Opinion / Agree-Disagree",
      "prompt": "Many people believe that historical objects should be brought back to their country of origin. To what extent do you agree or disagree?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_86",
    "testNumber": 86,
    "testCode": "TEST 086",
    "dateSession": "January–April 2026",
    "page": 86,
    "task1": {
      "title": "Test 86 Task 1 - Line Graph",
      "type": "Task 1",
      "subType": "Line Graph",
      "prompt": "The line chart shows university enrolment numbers in three countries between 2000 and 2020.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 86 Task 2 - Opinion / Agree-Disagree",
      "type": "Task 2",
      "subType": "Opinion / Agree-Disagree",
      "prompt": "Employers should focus on personal qualities instead of qualifications and experience when choosing someone for a job. To what extent do you agree or disagree?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_87",
    "testNumber": 87,
    "testCode": "TEST 087",
    "dateSession": "January–April 2026",
    "page": 87,
    "task1": {
      "title": "Test 87 Task 1 - Bar Chart",
      "type": "Task 1",
      "subType": "Bar Chart",
      "prompt": "The bar chart compares the use of different energy sources in two regions in 2020.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 87 Task 2 - Opinion / Agree-Disagree",
      "type": "Task 2",
      "subType": "Opinion / Agree-Disagree",
      "prompt": "Some people say that schools must provide technology to students. Do you agree or disagree?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_88",
    "testNumber": 88,
    "testCode": "TEST 088",
    "dateSession": "January–April 2026",
    "page": 88,
    "task1": {
      "title": "Test 88 Task 1 - Table",
      "type": "Task 1",
      "subType": "Table",
      "prompt": "The table shows average weekly hours spent on leisure activities by age group. Hours per week Age Sport Culture Screen 16–24 6 2 20 25–44 3 3 15 45–64 3 4 13 65+ 2 6 16",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 88 Task 2 - Opinion / Agree-Disagree",
      "type": "Task 2",
      "subType": "Opinion / Agree-Disagree",
      "prompt": "Some people say that education should be free for everyone. To what extent do you agree or disagree?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_89",
    "testNumber": 89,
    "testCode": "TEST 089",
    "dateSession": "January–April 2026",
    "page": 89,
    "task1": {
      "title": "Test 89 Task 1 - Line Graph",
      "type": "Task 1",
      "subType": "Line Graph",
      "prompt": "The line graph shows university enrolment in three countries between 2000 and 2020.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 89 Task 2 - Opinion / Agree-Disagree",
      "type": "Task 2",
      "subType": "Opinion / Agree-Disagree",
      "prompt": "Computers today can quickly and accurately translate languages; therefore, it is a waste of time to learn a foreign language. To what extent do you agree or disagree?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_90",
    "testNumber": 90,
    "testCode": "TEST 090",
    "dateSession": "January–April 2026",
    "page": 90,
    "task1": {
      "title": "Test 90 Task 1 - Process Diagram",
      "type": "Task 1",
      "subType": "Process Diagram",
      "prompt": "The diagram below illustrates the stages of recycling glass bottles. Collection points Transport Sorting Washing Melting New products",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 90 Task 2 - Causes & Solutions / Problem",
      "type": "Task 2",
      "subType": "Causes & Solutions / Problem",
      "prompt": "Eco-tourism often involves visiting remote and fragile ecosystems, which raises concerns about the impact on local cultures and indigenous communities. What problems can this cause? How can these problems be resolved?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_91",
    "testNumber": 91,
    "testCode": "TEST 091",
    "dateSession": "January–April 2026",
    "page": 91,
    "task1": {
      "title": "Test 91 Task 1 - Bar Chart",
      "type": "Task 1",
      "subType": "Bar Chart",
      "prompt": "The bar chart compares the use of different energy sources in two regions in 2020.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 91 Task 2 - Causes & Solutions / Problem",
      "type": "Task 2",
      "subType": "Causes & Solutions / Problem",
      "prompt": "Many young people today spend too much time on smartphones. What problems does this cause, and what solutions can you suggest?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_92",
    "testNumber": 92,
    "testCode": "TEST 092",
    "dateSession": "January–April 2026",
    "page": 92,
    "task1": {
      "title": "Test 92 Task 1 - Table",
      "type": "Task 1",
      "subType": "Table",
      "prompt": "The table shows average weekly hours spent on leisure activities by age group. Leisure hours Group Indoor Outdoor Teenagers 18 6 Adults 12 5 Retired 14 8",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 92 Task 2 - Two-Part Question",
      "type": "Task 2",
      "subType": "Two-Part Question",
      "prompt": "Many first-year university students discover that their chosen subjects do not suit them. Why does this happen? What can be done to ensure that students can choose a suitable subject?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_93",
    "testNumber": 93,
    "testCode": "TEST 093",
    "dateSession": "January–April 2026",
    "page": 93,
    "task1": {
      "title": "Test 93 Task 1 - Line Graph",
      "type": "Task 1",
      "subType": "Line Graph",
      "prompt": "The line chart shows university enrolment numbers in three countries between 2000 and 2020.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 93 Task 2 - Opinion / Agree-Disagree",
      "type": "Task 2",
      "subType": "Opinion / Agree-Disagree",
      "prompt": "Nowadays, people opt to have children at a later age than they did in the past. Why is this so? Do the advantages outweigh the disadvantages?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_94",
    "testNumber": 94,
    "testCode": "TEST 094",
    "dateSession": "January–April 2026",
    "page": 94,
    "task1": {
      "title": "Test 94 Task 1 - Bar Chart",
      "type": "Task 1",
      "subType": "Bar Chart",
      "prompt": "The bar chart compares the use of different energy sources in two regions in 2020.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 94 Task 2 - Opinion Essay",
      "type": "Task 2",
      "subType": "Opinion Essay",
      "prompt": "Obesity rates have increased sharply among children in many countries. What are the reasons, and how can this problem be addressed?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_95",
    "testNumber": 95,
    "testCode": "TEST 095",
    "dateSession": "January–April 2026",
    "page": 95,
    "task1": {
      "title": "Test 95 Task 1 - Map / Layout",
      "type": "Task 1",
      "subType": "Map / Layout",
      "prompt": "The two maps show a coastal village in 2015 and today. Safari park 1990 Cages Car park Ticket office Safari park today Open range Education centre Hospital",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 95 Task 2 - Opinion Essay",
      "type": "Task 2",
      "subType": "Opinion Essay",
      "prompt": "Many people think that zoos are cruel. Others think they are helpful in protecting rare animals. Discuss both sides and give your own opinion.",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_96",
    "testNumber": 96,
    "testCode": "TEST 096",
    "dateSession": "January–February 2026",
    "page": 96,
    "task1": {
      "title": "Test 96 Task 1 - Line Graph",
      "type": "Task 1",
      "subType": "Line Graph",
      "prompt": "The line chart shows university enrolment numbers in three countries between 2000 and 2020.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 96 Task 2 - Advantages / Disadvantages",
      "type": "Task 2",
      "subType": "Advantages / Disadvantages",
      "prompt": "Some people believe children should be taught coding in primary school. Discuss the advantages and disadvantages.",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_97",
    "testNumber": 97,
    "testCode": "TEST 097",
    "dateSession": "January–February 2026",
    "page": 97,
    "task1": {
      "title": "Test 97 Task 1 - Bar Chart",
      "type": "Task 1",
      "subType": "Bar Chart",
      "prompt": "The bar chart compares the use of different energy sources in two regions in 2020.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 97 Task 2 - Opinion / Agree-Disagree",
      "type": "Task 2",
      "subType": "Opinion / Agree-Disagree",
      "prompt": "Governments should prioritise spending on public transport rather than on new roads. To what extent do you agree or disagree?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_98",
    "testNumber": 98,
    "testCode": "TEST 098",
    "dateSession": "January–February 2026",
    "page": 98,
    "task1": {
      "title": "Test 98 Task 1 - Table",
      "type": "Task 1",
      "subType": "Table",
      "prompt": "The table shows average weekly hours spent on leisure activities by age group. Hours per week Age Social media TV Outdoor 16–24 16 8 4 25–44 10 10 4 45–64 5 14 5 65+ 3 20 6",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 98 Task 2 - Advantages / Disadvantages",
      "type": "Task 2",
      "subType": "Advantages / Disadvantages",
      "prompt": "Many companies use social media to advertise. Is this positive or negative for society?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_99",
    "testNumber": 99,
    "testCode": "TEST 099",
    "dateSession": "January–April 2026",
    "page": 99,
    "task1": {
      "title": "Test 99 Task 1 - Line Graph",
      "type": "Task 1",
      "subType": "Line Graph",
      "prompt": "The line chart shows university enrolment numbers in three countries between 2000 and 2020.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 99 Task 2 - Advantages / Disadvantages",
      "type": "Task 2",
      "subType": "Advantages / Disadvantages",
      "prompt": "Competition for university study is becoming increasingly strong. Why are universities becoming more competitive? Is this a positive or negative development?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  },
  {
    "id": "official_wt_100",
    "testNumber": 100,
    "testCode": "TEST 100",
    "dateSession": "January–April 2026",
    "page": 100,
    "task1": {
      "title": "Test 100 Task 1 - Pie Chart",
      "type": "Task 1",
      "subType": "Pie Chart",
      "prompt": "The two pie charts show household energy use in Australia in 1995 and 2015.",
      "instruction": "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words."
    },
    "task2": {
      "title": "Test 100 Task 2 - Advantages / Disadvantages",
      "type": "Task 2",
      "subType": "Advantages / Disadvantages",
      "prompt": "Nowadays, the way many people interact with each other has changed because of technology. In what ways has technology affected the types of relationships people make? Has this become a positive or negative development?",
      "instruction": "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."
    }
  }
];
