import type { TwLesson } from "../../types/content";

const lesson: TwLesson = {
  id: "tw-11",
  number: 11,
  title: "The Senior Project Report I",
  subtitle: "Prove that the problem is real, that you know the existing work, and that your plan can succeed",
  weeks: "Week 11",
  clos: { official: ["CSLO2"], practiced: [] },
  objectives: [
    "Write a specific **title** and an **abstract** for a project that is not built yet.",
    "Write a **problem statement** with a situation, a gap, and a consequence, supported by evidence.",
    "Turn an aim into **measurable objectives**, and draw the border of the **scope**.",
    "Compare sources in a **literature review** that ends with a gap, instead of listing them.",
    "Write **requirements** that can be tested, and a project **plan** with visible results.",
  ],
  concepts: [
    {
      title: "What the first report must prove",
      body: `Senior Project I ends before the system is finished. The report must convince the examiners that the project is **worth doing** and that you **can do it**.

| Part | The examiner asks |
| --- | --- |
| Problem statement | Is there a real problem? |
| Objectives and scope | What exactly will you deliver? |
| Literature review | What exists already? What is missing? |
| Requirements | How will we know that it works? |
| Methodology and plan | Can this team do it in this time? |

The parts form one chain. Each objective answers the problem, and each requirement serves an objective.`,
      callout: { tone: "warn", text: "The order and names of chapters differ between departments. If your department's template differs from this page, **the template wins**." },
    },
    {
      title: "Title and abstract",
      body: `A good **title** names the thing you build, its users, and the special point. About 8 to 15 words are enough.

| Weak | Strong |
| --- | --- |
| Smart Clinic | A Waiting-List System for a Community Clinic with Remote Turn Tracking |

An **abstract** is one paragraph, often 150 to 250 words, that works alone. In the first report it answers:

1. What is the problem?
2. What will you build?
3. How will you build and evaluate it?
4. What do you expect to achieve?

It has no citations and no figures.`,
      callout: { tone: "info", text: "The results do not exist yet, so write \"The system **will** …\". In the second report, this sentence changes to the past or present tense." },
    },
    {
      title: "The problem statement: four moves",
      body: `1. **Situation:** how is it done today?
2. **Gap:** what goes wrong?
3. **Evidence:** how do you know?
4. **Consequence:** who loses what?

"There is no application for this" is **not** a problem. A missing application is only a problem if somebody loses time, money, or safety without it.`,
      code: `[Situation]   Students report lost items at the security desk, where a
              guard writes them in a notebook.
[Gap]         The notebook is not sorted, and found items are kept in
              three different buildings.
[Evidence]    In a sample of 50 reports from March, only 9 items were
              returned to their owners.
[Consequence] Students replace items that are still on the campus.`,
      lang: "prose",
      callout: { tone: "tip", text: "One hour of observation gives better evidence than ten general sentences about technology." },
    },
    {
      title: "One aim, several measurable objectives",
      body: `The **aim** is the general direction. The **objectives** are results that you can check on the last day.

| Not measurable | Measurable |
| --- | --- |
| Make the app easy to use | At least 8 of 10 new users report a lost item without help |
| Improve the search | The search returns results for 1,000 items in under 2 seconds |
| Learn React | (This is your personal goal. It is not a project objective.) |

Start each objective with a verb that has a visible result: *design, build, measure, compare, reduce*. Avoid *understand, learn, try, improve* without a number.`,
      callout: { tone: "tip", text: "Three to five objectives are usually enough. Ask for each one: what would I show the examiners as proof?" },
    },
    {
      title: "Scope: say no in writing",
      body: `The scope protects you. Without it, an examiner can ask why you did not build a mobile app, a payment system, and an Arabic version.

- **Included:** the functions, users, and places that you cover
- **Excluded:** things a reader could expect, but will not get
- **Assumptions:** facts that must be true for the project to work

"The system covers the main campus only. It does not handle found money or identity documents, which stay with the security office. We assume that every student has a university email address."

An exclusion is not a weakness. It shows that you made a decision.`,
    },
    {
      title: "Literature review: compare, do not list",
      body: `A list gives one paragraph to each source: "A did this. B did that." A **synthesis** groups the sources by idea and says what they mean together.

Build a table first. Then write one paragraph for each **column**, not for each row.

| Source | Works offline | Arabic text | Tested with users |
| --- | --- | --- | --- |
| [1] | yes | no | 12 users |
| [2] | no | yes | no |
| [3] | yes | no | no |

From the table: "Two of the three systems work offline [1], [3], but neither supports Arabic text. Only one was tested with users [1]. No reviewed system combines offline use with Arabic." The last sentence is your **gap**.`,
      callout: { tone: "warn", text: "Read a source before you cite it. Never add a reference that an AI tool suggests until you have found and opened the real publication." },
    },
    {
      title: "Requirements that can be tested",
      body: `Give each requirement an ID, one *shall*, and one behavior.

| Type | Weak | Testable |
| --- | --- | --- |
| **Functional** (what it does) | The system should manage the items. | FR3: The system **shall** notify the owner by email when a guard marks an item as found. |
| **Non-functional** (how well) | The system must be fast and secure. | NFR1: The search page **shall** load in under 2 seconds with 50 users. |

- *Shall* means required. *Should* means desired.
- If a sentence needs *and*, it often contains two requirements.
- If you cannot imagine the test, the requirement is not ready.`,
    },
    {
      title: "Methodology and plan",
      body: `**Methodology** says how you will work and **why** this way fits your project. "We will use Scrum" is only a name. "We will build in two-week steps, because the guards must try each version" is a reason.

A **plan** shows tasks, dates, and a result for each stage.

| Weeks | Task | Visible result |
| --- | --- | --- |
| 1 to 3 | Interview guards and students | list of requirements |
| 4 to 6 | Design the database and screens | approved design |
| 7 to 11 | Build the first version | working search and report pages |

Add the two or three most likely **risks** and your answer to each. Leave time at the end for writing.`,
      callout: { tone: "tip", text: "Keep minutes of every meeting with your supervisor. They record decisions and help you write this chapter. The studio has a template." },
    },
  ],
  visual: {
    kind: "anatomy",
    document: "Senior Project I report: \"A Lost-and-Found Matching System for a University Campus\"",
    parts: [
      {
        name: "Title",
        job: "Names the product, the users or place, and the special point.",
        example: "A Lost-and-Found Matching System for a University Campus",
        mistake: "\"Smart Campus App\": it could be about anything.",
      },
      {
        name: "Abstract",
        job: "Summarizes the problem, the planned solution, the method, and the expected result in one paragraph.",
        example: "Lost items on the campus are recorded in a paper notebook, and few are returned. This project will build a web system that matches reports of lost and found items. It will be tested with 20 students and three guards.",
        mistake: "Starting with a general paragraph about the importance of technology. The abstract has no space for that.",
      },
      {
        name: "Problem statement",
        job: "Shows with evidence that somebody has a real problem.",
        example: "In a sample of 50 reports from March, only 9 items were returned to their owners.",
        mistake: "\"There is no app for lost items.\" The missing app is not the problem. The unreturned items are.",
      },
      {
        name: "Aim and objectives",
        job: "Turns the solution into results that can be checked at the end.",
        example: "O2: Suggest the correct match among the first five results for at least 70% of a test set of 100 items.",
        mistake: "\"To learn machine learning\" is a personal goal, not a result of the project.",
      },
      {
        name: "Scope",
        job: "Says what is included, what is excluded, and what is assumed.",
        example: "The system covers the main campus. Money and identity documents are excluded, because the security office must handle them.",
        mistake: "Listing only what is included. The examiners then discover the missing parts themselves.",
      },
      {
        name: "Literature review",
        job: "Compares existing work and ends with the gap that this project fills.",
        example: "The reviewed systems search by category, but none compares the written descriptions of two items.",
        mistake: "One paragraph for each source, in the order in which it was found, with no comparison.",
      },
      {
        name: "Requirements",
        job: "Defines what the system shall do and how well, so that it can be tested.",
        example: "FR3: The system shall notify the owner by email when a guard marks an item as found.",
        mistake: "\"The system must be user-friendly.\" No test can prove or disprove it.",
      },
      {
        name: "Methodology",
        job: "Explains how the team will build and evaluate the system, and why this way was chosen.",
        example: "We will build the system in two-week steps, because the guards have never used a similar tool and must try each version.",
        mistake: "Copying a page about the history of Agile without one word about this project.",
      },
      {
        name: "Project plan and risks",
        job: "Shows that the work fits in the time, and that the team has thought about problems.",
        example: "Risk: the guards have no time for tests. Answer: we agree on two fixed 30-minute sessions in week 3.",
        mistake: "A Gantt chart with one bar called \"Programming\" that is ten weeks long.",
      },
      {
        name: "References",
        job: "Lists every cited source in IEEE style, in the order of first citation.",
        example: "[4] [Author], \"[Title of article],\" [Journal], vol. [x], no. [y], pp. [zz-zz], [Month Year].",
        mistake: "Ten sources in the list and only four citations in the text.",
      },
    ],
  },
  visualIntro: "Click each part and look for the chain: which objective answers the problem? Which requirement serves an objective? Compare the names and order with your department's template.",
  rewrites: [
    {
      title: "A problem statement about a greenhouse",
      context: "Two students introduce their project, a temperature monitor for greenhouses, to the examiners.",
      weak: `Agriculture is very important since ancient times and it is the backbone of the economy. The farmers suffering from many problems in the greenhouses like the temperature. There is no any system in our area to solve this problem, so we decided to make a smart IoT system that will solve it.`,
      strong: `The owner of the tomato greenhouse that we visited checks the temperature by hand at 7:00 and 16:00. Between these times, nobody knows when the greenhouse becomes too hot. We placed a sensor in it for 14 days. On 6 of these days, the temperature stayed above 35 °C for more than one hour around noon. The owner opened the windows only at 16:00 and reported that plants in the hottest row lost their flowers.

A warning at the right moment would let the owner open the windows in time.`,
      edits: [
        { reason: "Conciseness", before: "Agriculture is very important since ancient times", after: "The owner of the tomato greenhouse that we visited", why: "The examiners know that agriculture is important. The text now starts with the real situation." },
        { reason: "Accuracy", before: "many problems in the greenhouses like the temperature", after: "nobody knows when the greenhouse becomes too hot", why: "Temperature is not a problem by itself. The missing information at noon is." },
        { reason: "Evidence", before: "The farmers suffering from", after: "On 6 of these days, the temperature stayed above 35 °C", why: "A measurement supports the claim. The grammar also needs a full verb: *farmers suffer from*." },
        { reason: "Structure", before: "There is no any system in our area", after: "plants in the hottest row lost their flowers", why: "A missing system is not a consequence. Lost flowers mean a lost harvest. (Grammar: *there is no system*.)" },
        { reason: "Tone", before: "a smart IoT system that will solve it", after: "A warning at the right moment would let the owner open the windows in time.", why: "The solution is described by what it does for the owner. *Smart* says nothing." },
      ],
    },
    {
      title: "Objectives for a reading assistant",
      context: "A team plans a phone app that reads medicine labels aloud for people with low vision.",
      weak: `The objectives of our project are:

1. To make a good app for blind people.
2. To learn Flutter and text recognition.
3. The app should be fast and easy.
4. Help the users in all their life.`,
      strong: `The aim of the project is to help people with low vision identify their medicine without another person. The objectives are:

1. Build an Android app that reads the name and strength on a medicine box aloud in Arabic and English.
2. Read both correctly for at least 45 of 50 test boxes.
3. Start speaking within 3 seconds after the photo is taken.
4. Confirm in a test with five users that each can identify three boxes without help.`,
      edits: [
        { reason: "Clarity", before: "To make a good app for blind people.", after: "Build an Android app that reads the name and strength on a medicine box aloud in Arabic and English.", why: "The product and its main function are named. *Good* cannot be checked." },
        { reason: "Audience", before: "To learn Flutter and text recognition.", after: "Read both correctly for at least 45 of 50 test boxes.", why: "What the team learns is a personal benefit. The examiners check what the project delivers." },
        { reason: "Accuracy", before: "fast and easy", after: "Start speaking within 3 seconds after the photo is taken.", why: "*Fast* becomes a time limit. *Easy* moves to its own objective with a user test." },
        { reason: "Structure", before: "Help the users in all their life.", after: "help people with low vision identify their medicine without another person", why: "This was an aim, not an objective, and it was too large. It now stands above the list with a clear limit." },
        { reason: "Grammar", before: "The app should be", after: "Confirm in a test with five users", why: "All items in a list need the same form. Each one now starts with a verb: *build, read, start, confirm*." },
      ],
    },
    {
      title: "From a list to a synthesis",
      context: "A student reviews three systems that grade programming homework automatically. The numbers stand for the student's sources.",
      weak: `In [1] the authors made a system for correcting the homework and it was good. In [2] they also made a system and they used Java. In [3] the authors talked about the plagiarism between the students. All these studies are very useful for our project and we benefited from them.`,
      strong: `The three systems differ in what they check. Two of them compare the output of a program with the expected output [1], [2]. This is fast, but a student who prints the right result with the wrong method still receives full marks. The third compares the structure of programs to find copied code [3], but it does not test whether they work.

None of the systems tells students **why** their program failed. Our project addresses this gap: it will show the first test that fails and a hint for it.`,
      edits: [
        { reason: "Structure", before: "In [1] the authors made a system", after: "The three systems differ in what they check.", why: "The paragraph starts with an idea, not with a source. The sources then support the idea." },
        { reason: "Accuracy", before: "and it was good", after: "This is fast, but a student who prints the right result with the wrong method still receives full marks.", why: "*Good* is not an evaluation. The new text gives one strength and one weakness." },
        { reason: "Conciseness", before: "they also made a system and they used Java", after: "Two of them compare the output of a program with the expected output [1], [2].", why: "The programming language does not matter for this comparison. Sources that say the same are cited together." },
        { reason: "Clarity", before: "talked about the plagiarism between the students", after: "compares the structure of programs to find copied code [3]", why: "*Talked about* hides the contribution. The verb now says what the system does." },
        { reason: "Structure", before: "All these studies are very useful for our project", after: "Our project addresses this gap", why: "The review must end with the gap, because the gap is the reason for the project." },
      ],
    },
  ],
  model: {
    title: "Extracts from a Senior Project I report",
    intro: "These short extracts show how the parts of a report depend on each other. A real report is longer. The project and its data are fictional, and both references are real publications.",
    parts: [
      {
        label: "Title and abstract",
        text: `**A Waiting-List System for a Community Clinic with Remote Turn Tracking**

**Abstract**

Patients of a small community clinic wait 48 minutes on average in a crowded room, because they do not know when their turn will come. This project will build a web system that shows each patient their position and an expected waiting time on a phone. Patients without a phone will receive a printed number. The system will be developed in two-week steps with the clinic staff and tested for five working days. We expect that at least half of the patients will be able to wait outside the room without losing their turn.`,
        note: "Problem, solution, method, evaluation, expected result. The future tense is right, because nothing is built yet. *We expect* is honest: it is not a result.",
      },
      {
        label: "Problem statement",
        text: `**1.1 Problem Statement**

The clinic has one doctor and one receptionist. Patients write their names on a paper list and wait in a room with 16 chairs. We observed the clinic for five days. The 140 patients waited 48 minutes on average. On three days, some patients had to stand. The receptionist was asked "How long will it take?" 61 times and could not give an answer. Patients who leave the room for a few minutes risk losing their turn, so sick people stay close together for longer than necessary.`,
        note: "Situation, evidence, gap, consequence. The team counted things themselves. There is no sentence about the general importance of health.",
      },
      {
        label: "Aim and objectives",
        text: `**1.2 Aim and Objectives**

The aim is to let patients wait outside the clinic without losing their turn. The objectives are:

- **O1:** Show each patient their position in the list, updated within 10 seconds of a change.
- **O2:** Estimate the waiting time with a mean error of at most 10 minutes.
- **O3:** Add a new patient to the list in at most 20 seconds.
- **O4:** Reach a mean score of at least 70 in a standard usability questionnaire.`,
        note: "Each objective has a number, and each one answers something in the problem statement. O3 protects the receptionist, who is also a user.",
      },
      {
        label: "Scope",
        text: `**1.3 Scope**

The system manages the waiting list of one day for one doctor. It includes a page for patients, a page for the receptionist, and a screen in the waiting room. It does not store medical data, book future appointments, or handle payments. We assume that the clinic has a working internet connection.`,
        note: "The exclusions are things that a reader would expect from a clinic system. Medical data is excluded on purpose: it needs stronger protection than this project can offer.",
      },
      {
        label: "Literature review (extract)",
        text: `**2.3 Discussion of Existing Solutions**

Queueing theory gives a basic relation: the mean number of people in a system equals the arrival rate multiplied by the mean time that each person spends there [1]. The relation holds for long-term averages. It does not tell one patient when to come back.

We also examined three existing solutions. Printed numbers and ticket machines keep the order fair, but people must stay close enough to see the screen. Text message services let people leave, but the receptionist must send each message. None of the three gives an expected waiting time and works without extra work for the staff. This project addresses that gap.`,
        note: "The paragraphs are organized by idea: theory, fairness, freedom to leave. The last two sentences state the gap in a form that matches the objectives.",
      },
      {
        label: "Requirements (extract)",
        text: `**3.2 Requirements**

| ID | Requirement | Serves |
| --- | --- | --- |
| FR1 | The system shall let the receptionist add a patient with a first name and an optional phone number. | O3 |
| FR2 | The system shall show the patient's position and expected waiting time. | O1, O2 |
| FR5 | The system shall print a number for a patient who has no phone. | aim |
| NFR1 | The patient page shall show a change in the list within 10 seconds. | O1 |
| NFR3 | The system shall delete all names at the end of the day. | scope |`,
        note: "Each row can be tested with yes or no. The last column connects every requirement to an objective, so nothing is forgotten and nothing is extra.",
      },
      {
        label: "Methodology",
        text: `**3.1 Development and Evaluation Method**

We will build the system in two-week steps and show each version to the receptionist, because a tool that slows down the front desk will not be used. We will evaluate it for five working days. We will compare the expected and the real waiting time of each patient, and measure usability with the System Usability Scale (SUS), a questionnaire with ten statements [2].`,
        note: "The method has a reason that belongs to this project. The evaluation says what will be measured for O2 and O4.",
      },
      {
        label: "Plan and risks",
        text: `**3.4 Project Plan**

| Weeks | Task | Result |
| --- | --- | --- |
| 1 to 2 | Design of the database and pages | design approved by the clinic |
| 3 to 6 | List, patient page, printed numbers | version 1 used by the team |
| 7 to 10 | Waiting-time estimate, corrections | version 2 used by the receptionist |
| 11 to 12 | Evaluation in the clinic | data of five days |
| 13 to 14 | Final report and presentation | submitted report |

Main risk: the internet connection of the clinic fails. Answer: the receptionist can print the current list at any time and continue on paper.`,
        note: "Every stage ends with a result that the supervisor can see. The evaluation is not in the last week, so there is time to write.",
      },
      {
        label: "References",
        text: `**References**

[1] J. D. C. Little, "A proof for the queuing formula: L = λW," *Oper. Res.*, vol. 9, no. 3, pp. 383-387, 1961.

[2] J. Brooke, "SUS: A 'quick and dirty' usability scale," in *Usability Evaluation in Industry*, P. W. Jordan, B. Thomas, B. A. Weerdmeester, and I. L. McClelland, Eds. London, U.K.: Taylor & Francis, 1996, pp. 189-194.`,
        note: "IEEE style, numbered in the order of first citation. Both numbers appear in the extracts above.",
      },
    ],
  },
  activity: [
    "**Problem or solution? (5 min).** Each group writes its project idea in one sentence. Underline the problem and circle the solution. If nothing is underlined, start again with \"Today, … loses … because …\".",
    "**Evidence (6 min).** Write down one thing that you could count, measure, or ask this week to prove the problem. Name the place, the number of people, and the time you need.",
    "**Objectives (8 min).** Write three objectives. Exchange with another group. They play the examiner and ask one question for each: \"How will you prove it?\"",
    "**Scope (5 min).** The other group names three functions that they would expect. Decide for each one: included or excluded? Write the exclusions.",
    "**Synthesis table (10 min).** Search for two real sources or products that solve a similar problem. Fill a table with three columns that matter for your project. Write the gap in one sentence.",
    "**Chain check (5 min).** Read aloud: problem, first objective, one requirement. The class says where the chain breaks.",
  ],
  drills: [
    {
      kind: "spot",
      prompt: "A team wrote four objectives for a bus ticket app. Which one cannot be checked at the end of the project?",
      parts: ["Sell a ticket in at most four steps.", "Give passengers a comfortable and modern experience.", "Work without an internet connection for tickets that are already bought.", "Check a ticket at the door in under 2 seconds."],
      wrong: 1,
      fixed: "At least 8 of 10 test passengers buy a ticket without help.",
      why: "*Comfortable* and *modern* are opinions. The replacement tests the same idea with people and a number.",
    },
    {
      kind: "spot",
      prompt: "This is the abstract of a Senior Project I report. Which sentence does not fit?",
      parts: ["Teachers in small schools enter marks twice, on paper and in a spreadsheet.", "This project will build a web page that replaces both steps.", "The results show that teachers saved 40 minutes a week.", "The system will be tested by four teachers for two weeks."],
      wrong: 2,
      fixed: "We expect that teachers will need less than half of the time they need today.",
      why: "The system does not exist yet, so there are no results. An expectation is honest. An invented result is not.",
    },
    {
      kind: "rewrite",
      prompt: "Rewrite this as one testable functional requirement with an ID and the word *shall*. Invent a sensible detail. Use at most 25 words.",
      weak: "The system should be able to deal with the passwords of the users in a good way if they forget them.",
      model: "FR7: The system shall send a password reset link to the user's registered email address within one minute of a request.",
      points: ["Has an ID", "Uses *shall* one time", "Describes one behavior", "Can be tested with yes or no"],
      maxWords: 25,
      avoid: ["good way", "deal with", "should"],
      include: ["FR", "shall"],
    },
    {
      kind: "rewrite",
      prompt: "Rewrite this title. Name the product, the users, and the main point. Use at most 15 words.",
      weak: "Smart Learning App Using Modern Technology (the app is for first-year students and gives short daily exercises about programming, and it works offline)",
      model: "An Offline Mobile App for Daily Programming Exercises for First-Year Students",
      points: ["Names the product: a mobile app", "Names the users: first-year students", "Names the special point: offline or daily exercises", "Does not use *smart* or *modern*"],
      maxWords: 15,
      avoid: ["smart", "modern", "technology"],
      include: ["first-year", "programming"],
    },
    {
      kind: "match",
      prompt: "A project will count people in study halls. In which part does each sentence belong?",
      choices: ["Problem statement", "Objective", "Scope", "Literature review", "Requirement"],
      items: [
        { text: "Between 11:00 and 13:00, students visit three halls on average before they find a free seat.", answer: 0, why: "It shows with evidence what goes wrong today." },
        { text: "Count the people in a hall with an error of at most 5%.", answer: 1, why: "It is a result of the project that can be measured at the end." },
        { text: "The system does not identify or recognize individual persons.", answer: 2, why: "It excludes something that a reader could expect or fear." },
        { text: "Camera systems are accurate but raise privacy concerns [2], [5], while door sensors lose count over time [3].", answer: 3, why: "It compares groups of sources by strength and weakness." },
        { text: "NFR2: The system shall update the number of free seats every 30 seconds.", answer: 4, why: "It has an ID, *shall*, and one testable behavior." },
      ],
    },
    {
      kind: "order",
      prompt: "Put these sentences in the order of a clear problem statement.",
      items: [
        "Students of the electronics lab borrow measuring devices and sign on a sheet of paper.",
        "The sheet does not show who has a device today or when it will come back.",
        "In April, we found that 7 of 30 devices were missing from the shelf and that 4 of them had no name on the sheet.",
        "As a result, two lab sessions were canceled, because there were not enough devices.",
      ],
      why: "Situation, gap, evidence, consequence. *The sheet* needs the first sentence, and *as a result* needs the evidence before it.",
    },
  ],
  check: {
    question: "A team writes: \"The problem is that our city has no application for sharing used textbooks.\" An examiner says that this is not yet a problem statement. What should the team add **first**?",
    options: [
      "The name of the framework and the database that they will use",
      "Evidence of who loses money or time today, and how much",
      "A longer introduction about the importance of reading",
      "A list of applications for textbooks in other countries",
    ],
    answer: 1,
    explanation: "A missing application is not a problem unless somebody suffers from it. For example: students buy a new book for one semester while used copies are not sold. Tools and similar applications belong in later sections.",
  },
  labs: [
    {
      id: "tw-11-lab1",
      title: "Chapter 1: problem, objectives, and scope",
      scenario: "Write the first chapter of your senior project report. If you do not have a project yet, choose a problem that you can observe this week at home, at the university, or in a small business. Use the headings of your department's template if it has different ones.",
      requirements: [
        "Write a specific title of 8 to 15 words.",
        "Write a problem statement with a situation, a gap, evidence, and a consequence.",
        "State one aim and 3 to 5 measurable objectives.",
        "Write the scope: what is included, what is excluded, and one assumption.",
        "Do not name a technology unless it is part of the problem.",
        "Use evidence that you collected yourself, and say how you collected it.",
      ],
      template: "senior-project",
      minWords: 230,
      maxWords: 450,
      rubric: [
        { text: "The title names the product, the user or place, and the main point.", points: 2, clo: "CSLO2" },
        { text: "The problem statement shows the situation, the gap, and the consequence in a clear order.", points: 4, clo: "CSLO2" },
        { text: "The evidence is specific, and the reader knows how it was collected.", points: 4, clo: "CSLO2" },
        { text: "Every objective can be checked with a number or a yes or no.", points: 4, clo: "CSLO2" },
        { text: "The scope names real exclusions and an assumption.", points: 3, clo: "CSLO2" },
        { text: "The language is precise and correct, with no general introduction and no *smart* or *modern*.", points: 3, clo: "CSLO2" },
      ],
      model: `**A Water Level Monitor for Rooftop Tanks with Early Warning**

**1.1 Problem Statement**

In many homes in our area, public water arrives only on certain days. Families store it in tanks on the roof. To know how much water is left, somebody must climb to the roof and open the tank. Most families therefore check only when the water is already finished.

We asked 25 families in our neighborhood about the last three months. In this period, 14 families ran out of water at least once. Nine of them had to buy water from a private truck. Three older people told us that they cannot climb to the roof at all.

Families lose money and spend hours or days without water, although an early warning would let them reduce their use or order water in time.

**1.2 Aim and Objectives**

The aim is to tell a family early that the water in the tank will soon be finished. The objectives are:

1. Measure the water level with an error of at most 5 cm.
2. Show the level on a phone, not older than 15 minutes.
3. Send a warning when the level falls below a limit that the family chooses.
4. Work for at least 30 days on one battery charge.
5. Keep the cost of the parts for one tank below 150 shekels.

**1.3 Scope**

The project includes one sensor unit for a closed plastic tank, a small receiver inside the house, and a web page for the family. We will test it on two tanks for four weeks.

The project does not measure the quality of the water, control a pump, or find leaks. These functions need other sensors and more safety tests.

We assume that the home has a wireless internet connection and that the distance between the tank and the receiver is less than 30 m.

**1.4 How the Evidence Was Collected**

We visited 25 families in the same neighborhood between 1 and 10 October. We asked each family the same five questions. The sample is small and comes from one place, so it shows that the problem exists, but it does not show how common it is in other cities.`,
    },
    {
      id: "tw-11-lab2",
      title: "A literature review with a gap",
      scenario: "Write a short literature review for your project. Find three to five **real** sources: articles, conference papers, books, standards, or official product documentation. Open and read each one. Fill a comparison table before you write a sentence.",
      requirements: [
        "Begin with one sentence that says which question the review answers.",
        "Organize the paragraphs by idea, not by source.",
        "Compare at least three sources, and cite two of them together at least once.",
        "Name one strength and one weakness of the existing work.",
        "End with the gap and one sentence that connects it to your project.",
        "Add the references in IEEE style, in the order of first citation. Check every detail in the original source.",
      ],
      template: "senior-project",
      minWords: 230,
      maxWords: 450,
      rubric: [
        { text: "The review answers a stated question and does not only describe a topic.", points: 3, clo: "CSLO2" },
        { text: "Paragraphs are organized by idea, and sources are compared.", points: 5, clo: "CSLO2" },
        { text: "Strengths and weaknesses are explained with facts from the sources.", points: 4, clo: "CSLO2" },
        { text: "The gap follows from the comparison and leads to the project.", points: 3, clo: "CSLO2" },
        { text: "All sources are real, are cited in the text, and follow IEEE style.", points: 3, clo: "CSLO2" },
        { text: "The writer uses their own words and correct, neutral language.", points: 2, clo: "CSLO2" },
      ],
      model: `**2. Literature Review**

Our project will replace the shared password of the robotics club's website with personal accounts. This review asks: which login method is secure enough for the site and simple enough for members who visit it once a month?

**Weak passwords are an old and human problem**

Weak passwords are not a new discovery. In 1979, Morris and Thompson reported that many users of a UNIX system chose short passwords or passwords that were easy to guess [1]. Their technical answer, which includes storing each password with a random value called a salt, is still in use. It protects the stored passwords, but it does not change how people choose them.

Later studies looked at the users. Adams and Sasse found that people often break security rules because the rules do not fit their work, and because nobody explains the reasons to them [2]. Florêncio and Herley measured the behavior of about half a million users and found that people reuse the same password on several sites [3]. Together, [2] and [3] suggest that a stricter password rule alone will not help our members.

**Alternatives have costs too**

Many methods have been proposed to replace passwords. Bonneau et al. compared 35 of them by their usability, deployment, and security. Most are more secure than passwords, but none keeps all the practical advantages that passwords already have [4]. For example, a method that needs a special device is stronger, but every user must buy and carry the device.

**Gap and consequence for this project**

The sources describe large groups of users and general websites. They do not discuss a small club whose members log in rarely and all have a university email account. We will therefore test a login link that is sent to this account. Members will have no new password to forget or reuse. The security of our site will then depend on the email account, and we will discuss this limit in Chapter 5.

**References**

[1] R. Morris and K. Thompson, "Password security: A case history," *Commun. ACM*, vol. 22, no. 11, pp. 594-597, Nov. 1979.

[2] A. Adams and M. A. Sasse, "Users are not the enemy," *Commun. ACM*, vol. 42, no. 12, pp. 40-46, Dec. 1999.

[3] D. Florêncio and C. Herley, "A large-scale study of web password habits," in *Proc. 16th Int. Conf. World Wide Web (WWW)*, Banff, AB, Canada, 2007, pp. 657-666.

[4] J. Bonneau, C. Herley, P. C. van Oorschot, and F. Stajano, "The quest to replace passwords: A framework for comparative evaluation of web authentication schemes," in *Proc. IEEE Symp. Secur. Privacy*, San Francisco, CA, USA, 2012, pp. 553-567.`,
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "Which title tells an examiner most about the project?",
      options: [
        "Smart Attendance System Using Modern Artificial Intelligence",
        "The Importance of Attendance for Students in Universities",
        "A Card-Based Attendance System for Large Lecture Halls",
        "Attendance Project: Final Report of the Graduation Team",
      ],
      answer: 2,
      explanation: "It names the product, the method (cards), and the place. *Smart* and *modern* add nothing, *The Importance of …* is a topic for an essay, and *Final Report* names only the document.",
    },
    {
      kind: "mcq",
      prompt: "Which sentence gives the best **evidence** for a problem statement about long queues in a cafeteria?",
      options: [
        "Everybody knows that the queue in the cafeteria is too long.",
        "At noon on four days, 72 students waited 13 minutes on average.",
        "A long queue is a bad experience for students and for staff.",
        "Modern cafeterias in many countries use ordering applications.",
      ],
      answer: 1,
      explanation: "It says when, how many, and how long, so the reader can check it. *Everybody knows* is a claim without support, and the other sentences say nothing about this cafeteria.",
    },
    {
      kind: "mcq",
      prompt: "A review contains: \"In [1] the authors built a chatbot. In [2] the authors built a chatbot with Python. In [3] the authors built a chatbot for a bank.\" What is the best next step?",
      options: [
        "Group the chatbots by one feature and compare them",
        "Add three more sources with the same type of sentence",
        "Write the full names of the authors in each sentence",
        "Copy the abstracts of the sources to give more detail",
      ],
      answer: 0,
      explanation: "The passage is a list. A comparison by one feature, for example how each chatbot handles a question it does not know, shows similarities, differences, and finally the gap.",
    },
    {
      kind: "mcq",
      prompt: "Which requirement is ready to be tested?",
      options: [
        "The system shall be secure, fast, and easy for all users.",
        "The system should probably work on most of the browsers.",
        "The system shall use the latest technology for its reports.",
        "The system shall lock an account after five wrong passwords.",
      ],
      answer: 3,
      explanation: "A tester can enter five wrong passwords and see whether the account is locked. The other sentences use words with no test: *easy*, *probably*, *latest*.",
    },
    {
      kind: "tf",
      prompt: "The scope section should list only the functions that the project includes, because exclusions make the project look weak.",
      answer: false,
      explanation: "False. Exclusions show that the team made decisions, and they prevent wrong expectations. Examiners often ask about a function that was not mentioned.",
    },
    {
      kind: "short",
      prompt: "A team writes this objective: \"To develop a smart system that improves the communication between teachers and parents.\" Explain **two weaknesses** and write a better version.",
      modelAnswer: "First, *improves the communication* cannot be measured, so nobody can say at the end whether the objective was reached. Second, *smart system* does not say what will be built or for whom. A better version is: \"Build a web page on which a teacher can send a message to all parents of a class in under one minute, and show the teacher which parents have read it.\" The examiners can test this version with a watch and with one class.",
      rubric: [
        "Says that *improves* has no measure or cannot be checked",
        "Says that *smart* or *system* is vague about the product or its function",
        "The new version names a concrete function and its users",
        "The new version contains a number, a limit, or a yes-or-no test",
      ],
    },
    {
      kind: "order",
      prompt: "Put these steps of writing a literature review in a sensible order.",
      items: [
        "Write the question that the review must answer.",
        "Search for sources that deal with this question.",
        "Read the sources and write their features in a table.",
        "Group the sources by similarities and differences in the table.",
        "Write the comparison and end with the gap.",
      ],
      explanation: "The question guides the search. You can fill the table only after reading, and you can see the groups only when the table is full. The gap is the result of the comparison.",
    },
    {
      kind: "bugfix",
      prompt: "This is a problem statement for a project about electronic waste. What is its **main** weakness?",
      lang: "prose",
      buggyCode: "The problem is that there is no mobile application for old electronic devices in our city. Therefore, we will develop an application with Flutter and Firebase that has a map, a chat, and notifications.",
      fixedCode: "Families in our city have no easy way to find out where they can bring old electronic devices. In a survey of 40 families, 31 kept at least one broken device at home, and 12 had thrown a battery into the normal waste. Batteries in normal waste can cause fires and pollute the soil.",
      options: [
        "It describes a missing solution and tools, not a problem with evidence.",
        "It names only three functions, and the examiners expect a full list.",
        "It uses the future tense, which is not allowed in a project report.",
        "It should name the authors and thank the supervisor at the beginning.",
      ],
      answer: 0,
      explanation: "The weak text jumps to an application. The improved text shows what goes wrong today, how the team knows it, and why it matters. The future tense is normal for planned work.",
    },
  ],
};

export default lesson;
