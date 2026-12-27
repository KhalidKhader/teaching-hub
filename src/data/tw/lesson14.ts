import type { TwLesson } from "../../types/content";

const lesson: TwLesson = {
  id: "tw-14",
  number: 14,
  title: "Making Good Presentations I: Plan and Slides",
  subtitle: "One clear message for the talk, and one clear message for every slide",
  weeks: "Week 14",
  clos: { official: ["CSLO3"], practiced: [] },
  objectives: [
    "Write the **message** of a talk in one sentence for a specific audience.",
    "Plan a talk as a **story**: problem, solution, evidence, next step.",
    "Write **assertion headings** that state the message of each slide.",
    "Design slides that can be read from the last row: text size, contrast, and one strong visual.",
    "Choose an honest **chart**, and write an opening and a closing that people remember.",
  ],
  concepts: [
    {
      title: "Start with one sentence, not with a slide",
      body: `Close the slide program. Take a sheet of paper and complete this sentence:

*"After my talk, [the audience] will [know, believe, or do] … because …"*

| Weak goal | Strong goal |
| --- | --- |
| I will talk about password managers. | After my talk, first-year students will install a password manager, because they have seen that it takes three minutes. |

Then ask three questions about the audience:

- What do they already know?
- What do they care about?
- What could stop them from agreeing?

Remove everything that does not support the sentence.`,
      callout: { tone: "tip", text: "If you cannot say the message in one sentence, the audience will not find it in twenty slides." },
    },
    {
      title: "A talk is not a report read aloud",
      body: `A reader can stop, go back, and look at a table for five minutes. A listener cannot.

| Report | Talk |
| --- | --- |
| all details | the three points that matter most |
| the reader chooses the speed | you choose the speed |
| complete sentences on the page | the sentences come from **you** |
| method in full | one picture of the method |

A simple structure works for most project talks:

**Problem → Solution → Evidence → Next step**

Put the details of the method, the full tables, and the extra tests on **backup slides** after the last slide.`,
    },
    {
      title: "One slide, one message",
      body: `If a slide has two messages, make two slides. More slides do not cost more time. More **messages** do.

Write the message as a full sentence in the heading. This is called an **assertion heading**.

| Topic heading | Assertion heading |
| --- | --- |
| Results | The sensor saved 35% of the water |
| Architecture | All data stays on the user's phone |
| Problem | Half of the donors never get the call |

The rest of the slide has only one job: to **support** the heading with a picture, a chart, or a few words.`,
      callout: { tone: "tip", text: "Test: read only your headings, from the first slide to the last. They should tell the whole story." },
    },
    {
      title: "Text that the last row can read",
      body: `People cannot read and listen to you at the same time. Short text helps them to do both.

| Element | Good starting point |
| --- | --- |
| Heading | 32 to 40 points, one or two lines |
| Body text | at least 24 points |
| Labels in charts | at least 18 points |
| Amount | up to about 30 words on a slide |
| Font | one simple font, for example Calibri or Arial |

These are guides, not laws. The real test: open the slide on your laptop, walk back 3 meters, and read it.

If the text does not fit, do not make it smaller. **Remove words**, or say them.`,
    },
    {
      title: "Contrast and color",
      body: `A projector shows colors weaker than your screen, especially in a bright room.

- Dark text on a light background is safe in most rooms.
- Yellow on white, gray on gray, and red on blue are hard to read.
- Use **one** strong color for the thing you talk about, and gray for the rest.
- Do not use color alone to give information. Some people cannot tell red from green. Add a label or a shape.

The web accessibility guidelines (WCAG) ask for a contrast ratio of at least 4.5 to 1 for normal text and 3 to 1 for large text. Free contrast checkers calculate it from two color codes.`,
      callout: { tone: "warn", text: "Background photos behind text, animated letters, and spinning slides take attention away from your message." },
    },
    {
      title: "Choose the visual for the message",
      body: `| Your message | Visual |
| --- | --- |
| A is larger than B | bar chart |
| it grows or falls over time | line chart |
| parts of a whole, two or three parts | bar, or a simple pie chart |
| how things are connected | block diagram |
| what the user sees | one cropped screenshot |
| one important number | the number, very large |

Keep charts honest and simple:

- The axis of a **bar chart starts at 0**. If it starts at 80, a small difference looks huge.
- Write labels directly at the bars or lines, not in a separate legend.
- Show units and the number of measurements.
- Give the source of data or images that are not yours.`,
    },
    {
      title: "The opening: the first 30 seconds",
      body: `The audience decides early whether to listen. Begin with **their** world, then give your name and topic.

| Opening | Example |
| --- | --- |
| a short scene | "It is 2 a.m. A hospital needs a rare blood type. A nurse opens a paper list with 300 phone numbers." |
| a number | "In this room, we tested 40 charging cables. Eleven were dangerous." |
| a question | "Who has lost a file in the last month?" |

Do not open with an apology ("Sorry, my English is not good") or with a list of chapters.

After the opening, say what the audience will get: "In eight minutes, you will see how the nurse can reach 20 donors with one message."`,
    },
    {
      title: "The closing: the last thing they hear",
      body: `Many talks end with "So … yeah … that's it. Any questions?" The strongest place of the talk is lost.

Close in three steps:

1. **Repeat the message** in one sentence.
2. **Ask for something** or name the next step.
3. **Stop.** Say "Thank you", and wait.

Leave your summary slide on the screen during the questions. A slide that only says "Thank you" or "Questions?" helps nobody. A slide with your three points and your contact address helps people to ask.`,
      callout: { tone: "info", text: "Before you send the file, export it as a PDF as well. The fonts and the layout then stay the same on another computer." },
    },
  ],
  visual: {
    kind: "slides",
    pairs: [
      {
        title: "Opening slide",
        weak: ["Graduation Project Presentation", "Faculty, department, course name and number, semester", "Names and ID numbers of four students", "Outline: Introduction, Problem, Objectives, Tools, Results, Conclusion, Questions"],
        strong: ["DonorCall: reach the right blood donors in five minutes", "Ali, Farah, Nour, Omar"],
        visual: "One photo of a phone with the message \"Your blood type is needed today\".",
        why: "The title gives the product and its benefit. ID numbers and the list of chapters can be left out or go into the file information, unless your department asks for them.",
      },
      {
        title: "Problem slide",
        weak: ["Problem Statement", "There are many problems in the blood donation process", "The process is manual and takes a long time and a lot of effort", "Sometimes the donors do not answer and sometimes the numbers are old"],
        strong: ["A nurse needs 2 hours to find three donors", "300 numbers on paper", "1 of 4 numbers is wrong"],
        visual: "A photo of the paper list with one highlighted line, and a large \"2 h\".",
        why: "The heading is now the problem itself. Two numbers replace three general sentences, and the speaker tells the story behind them.",
      },
      {
        title: "Architecture slide",
        weak: ["System Architecture", "The system consists of a mobile application, a server, a database and a notification service", "The mobile application communicates with the server using HTTPS", "The server communicates with the database and the notification service"],
        strong: ["One request reaches only the donors who can help", "Filter: blood type, distance, last donation"],
        visual: "Block diagram from left to right: Nurse, Server with filter, Phones of 20 donors. The filter is in color, the rest is gray.",
        why: "Connections are easier to see than to read. The heading says why this design is good, and the color shows where to look.",
      },
      {
        title: "Results slide",
        weak: ["Results", "A table with 6 columns and 14 rows in 11-point text", "All details of the test in three lines under the table"],
        strong: ["The time to find three donors fell from 120 to 5 minutes", "Test with 60 volunteers, 10 requests"],
        visual: "Bar chart with two bars, \"Paper list: 120 min\" in gray and \"DonorCall: 5 min\" in color. The axis starts at 0.",
        why: "The audience cannot read 84 cells. Two bars show the message in one second. The complete table is on a backup slide.",
      },
      {
        title: "Closing slide",
        weak: ["THANK YOU FOR LISTENING!!!", "ANY QUESTIONS???", "An animated image of clapping hands"],
        strong: ["Three donors in five minutes, not in two hours", "Next step: a three-month trial with one blood bank", "farah@example.com"],
        visual: "The two bars of the results slide, small, at the right side.",
        why: "This slide stays on the screen during the questions. It repeats the message, says what happens next, and gives a contact address.",
      },
    ],
  },
  visualIntro: "Each pair shows the same content on a weak and on a strong slide. Before you open the strong version, say the message of the slide in one sentence. That sentence is a good heading.",
  rewrites: [
    {
      title: "A text slide about password managers",
      context: "Bilal wants first-year students to install a password manager. This is the main slide.",
      weak: `**Password Managers**

- A password manager is a software application which is used for storing and managing the passwords of the user in an encrypted way
- It has many advantages such as that you don't need to remember the passwords and also it can generate a strong passwords
- There is many types of it and some of them is free
- So it is very important to use it for your security`,
      strong: `**Remember one password instead of thirty**

- Stores every password in an encrypted file
- Creates a new, strong password for each site
- Free options are available

*Speaker says:* "I counted my own accounts last week. I have 34. I know exactly one password, the one that opens this program. Let me show you how it logs in."`,
      edits: [
        { reason: "Structure", before: "Password Managers", after: "Remember one password instead of thirty", why: "The topic heading becomes a benefit. A student at the back understands the slide from this line alone." },
        { reason: "Conciseness", before: "is a software application which is used for storing and managing the passwords of the user in an encrypted way", after: "Stores every password in an encrypted file", why: "Twenty words become seven. The speaker can explain the rest." },
        { reason: "Grammar", before: "it can generate a strong passwords", after: "Creates a new, strong password for each site", why: "*A* needs a singular noun. All three lines also have a similar short form now." },
        { reason: "Conciseness", before: "There is many types of it and some of them is free", after: "Free options are available", why: "Only the information that affects the decision stays: it can cost nothing. (Grammar: *there are many types*, *some are free*.)" },
        { reason: "Audience", before: "So it is very important to use it for your security", after: "Let me show you how it logs in.", why: "A demonstration persuades more than the word *important*. It also shows how easy the tool is." },
      ],
    },
    {
      title: "The opening of a talk",
      context: "Salma presents a study about dangerous charging cables to students of all faculties.",
      weak: `Good morning. First of all sorry because my English is not very good and I am a little nervous. My name is Salma and today I will talk about the cables. My presentation is divided to five parts: introduction, types of cables, the experiment, results and conclusion. So let's start with the introduction.`,
      strong: `Please look at the cable that you used to charge your phone last night.

*(Pause.)*

We tested 40 cables like yours. Eleven of them became hotter than 60 degrees. My name is Salma, and in the next eight minutes I will show you how to recognize a dangerous cable with your eyes and your fingers.`,
      edits: [
        { reason: "Tone", before: "sorry because my English is not very good and I am a little nervous", after: "Please look at the cable that you used to charge your phone last night.", why: "An apology makes people look for mistakes. A small task gets their attention for the topic." },
        { reason: "Audience", before: "today I will talk about the cables", after: "how to recognize a dangerous cable with your eyes and your fingers", why: "The audience hears what they will get, not only the name of the topic." },
        { reason: "Structure", before: "My presentation is divided to five parts", after: "in the next eight minutes I will show you", why: "In a short talk, a list of chapters is not needed. The time and the promise are enough. (Grammar: *divided into*.)" },
        { reason: "Evidence", before: "So let's start with the introduction.", after: "Eleven of them became hotter than 60 degrees.", why: "The talk has already started with a fact. An introduction that announces itself loses time." },
      ],
    },
    {
      title: "The closing of a talk",
      context: "A team asks the student council to pay for lockers with charging sockets.",
      weak: `So that was our presentation about the lockers. I think I said everything. I hope you liked it and I'm sorry if I was too long. Maybe you can think about it if you want. Thank you for your listening. Any questions?`,
      strong: `Every day, about 90 students in this building search for a free socket. Twelve lockers with sockets would let them charge a laptop safely while they are in class.

We ask you to approve 3,600 shekels for a trial in the main hall this semester. If fewer than half of the lockers are used, we will move them to another building.

Thank you. We are happy to answer your questions.`,
      edits: [
        { reason: "Structure", before: "So that was our presentation about the lockers.", after: "Every day, about 90 students in this building search for a free socket.", why: "The closing repeats the problem and the solution. It does not only announce the end." },
        { reason: "Tone", before: "I think I said everything.", after: "Twelve lockers with sockets would let them charge a laptop safely while they are in class.", why: "Doubt about your own talk weakens it. The last sentences should carry the message." },
        { reason: "Clarity", before: "Maybe you can think about it if you want.", after: "We ask you to approve 3,600 shekels for a trial in the main hall this semester.", why: "The council now knows the action, the amount, the place, and the time." },
        { reason: "Tone", before: "I'm sorry if I was too long", after: "If fewer than half of the lockers are used, we will move them to another building.", why: "An apology is replaced by an answer to the worry that the council probably has." },
        { reason: "Grammar", before: "Thank you for your listening.", after: "Thank you.", why: "The usual forms are *Thank you* or *Thank you for listening*, without *your*." },
      ],
    },
  ],
  model: {
    title: "A slide plan: \"Water the plant, not the clock\"",
    intro: "This is the complete plan of an eight-minute talk about a soil sensor that controls irrigation. The audience is a group of farmers and an agricultural advisor. For each slide you see the heading, the content, and what the speaker says. The data were made up for this sample.",
    parts: [
      {
        label: "Message of the talk (not a slide)",
        text: `**Message:** After our talk, the farmers will try the soil sensor on one field, because it saves about a third of the water and pays for itself in about 12 weeks.

**The audience cares about:** cost, harvest, and simple use.

**Possible objection:** "Less water means a smaller harvest."`,
        note: "The plan starts on paper. The objection is known before the talk, so one slide can answer it.",
      },
      {
        label: "Slide 1: opening",
        text: `**Water the plant, not the clock**

*Visual:* photo of a wet field in the rain, with the irrigation running.

*Say:* "We took this photo in March. It rained for three hours, and the irrigation was on. The timer did not know about the rain. We are Haneen and Tareq, and we built a timer that asks the soil first."`,
        note: "A scene from the world of the audience. The names come after the scene, and nobody reads a list of chapters.",
      },
      {
        label: "Slide 2: problem",
        text: `**A timer gives the same water on dry and on wet days**

*Visual:* two small calendars of one week. Water is given on the same four days, although it rained on two of them.

*Say:* "The timer is not stupid. It simply has no information about the soil."`,
        note: "The heading is a full sentence. The picture proves it without a paragraph.",
      },
      {
        label: "Slide 3: solution",
        text: `**The sensor opens the valve only when the soil is dry**

*Visual:* block diagram with three parts: sensor in the soil, control box, valve. An arrow shows the order.

*Say:* "The sensor measures the soil every 30 minutes. If it is dry, the box opens the valve. If not, nothing happens. You set the limit with one button."`,
        note: "Three blocks and one arrow. Technical details, such as the microcontroller and the radio, are on a backup slide.",
      },
      {
        label: "Slide 4: evidence",
        text: `**The sensor field used 35% less water**

*Visual:* two bars that start at 0: "Timer: 140 m³" in gray and "Sensor: 91 m³" in blue. Small text: two fields of 1,000 m², tomatoes, 4 weeks.

*Say:* "Two fields, the same plants, the same four weeks. This field used 140 cubic meters. This one used 91."`,
        note: "One number in the heading, two bars, and the test conditions. The difference is 49 m³, and 49 of 140 is 35%.",
      },
      {
        label: "Slide 5: objection",
        text: `**The harvest stayed almost the same**

*Visual:* two bars of nearly equal height: 2,120 kg with the timer and 2,090 kg with the sensor.

*Say:* "You may ask: what about my tomatoes? The difference is 30 kilograms, or 1.4%. We tested one season only, so we want to repeat it with you."`,
        note: "The speaker says the objection before the audience does, and is honest about the limit of the test.",
      },
      {
        label: "Slide 6: cost",
        text: `**The system pays for itself in about 12 weeks**

*On the slide:* 590 shekels once. 196 shekels saved every 4 weeks.

*Say:* "We used a water price of 4 shekels for a cubic meter. If you pay more, it is even faster."`,
        note: "Two numbers and one assumption. The farmers can check them: 49 × 4 = 196, and three times 196 is almost 590.",
      },
      {
        label: "Slide 7: closing",
        text: `**Try it on one field this season**

*On the slide:* 35% less water. Almost the same harvest. 12 weeks. haneen@example.com

*Say:* "Water the plant, not the clock. We have five systems ready for a free trial of four weeks. Who would like to have one? Thank you."`,
        note: "The three points return, followed by one clear request. The slide stays on the screen during the questions.",
      },
      {
        label: "Backup slides",
        text: `**A:** Parts list with prices

**B:** Water use for each week and each field

**C:** What happens if the sensor or the power fails

**D:** Settings for other plants`,
        note: "They are shown only if somebody asks. Preparing them is also a good way to practice the questions.",
      },
    ],
  },
  activity: [
    "**One sentence (4 min).** Write the message of your next talk: \"After my talk, … will …, because …\". Read it to a partner. The partner says who the audience is. If they cannot, write it again.",
    "**Headings (6 min).** Turn these topic headings into assertion headings: *Introduction, Tools, Results, Problems we faced*. Use a project that you know.",
    "**Paper slides (10 min).** Draw four slides on paper: problem, solution, evidence, next step. Each has one heading sentence and one visual. Do not open the computer.",
    "**Five-second test (6 min).** Show one paper slide to another group for five seconds, then hide it. They say the message. If they say something different, change the slide.",
    "**Last-row test (5 min).** Show one real slide on the projector. A student in the last row reads it aloud. Discuss size, contrast, and the number of words.",
    "**Open and close (8 min).** Write your first two sentences and your last two sentences. Stand up and say them to your group without reading.",
  ],
  drills: [
    {
      kind: "spot",
      prompt: "These are the headings of a short talk. Which one does not say a message?",
      parts: ["Students lose 20 minutes a day in the printing queue", "A phone app shows the length of each queue", "Implementation and Technologies", "In our test, the waiting time fell by half"],
      wrong: 2,
      fixed: "Two cameras count the people without storing their faces",
      why: "It names a topic and could be in any talk. The others are full sentences that tell the story.",
    },
    {
      kind: "spot",
      prompt: "A student describes the design of a results slide. Which decision makes the chart misleading?",
      parts: ["The heading says that version B is faster.", "The two bars have direct labels.", "The axis starts at 90 to make the difference larger.", "The number of tests is written under the chart."],
      wrong: 2,
      fixed: "The axis starts at 0.",
      why: "The length of a bar shows its value. If the axis starts at 90, then 98 looks twice as large as 94. The audience gets a wrong picture.",
    },
    {
      kind: "rewrite",
      prompt: "Turn the text of this slide into an assertion heading. Use at most 10 words.",
      weak: "Results: We made a test with two groups of students and the group that used the flashcards app got 14 marks more than the other group in the vocabulary exam.",
      model: "The flashcards app raised vocabulary marks by 14 points",
      points: ["Is a full sentence with a verb", "Contains the number 14", "Names the app or the flashcards", "Does not begin with *Results*"],
      maxWords: 10,
      avoid: ["results", "we made"],
      include: ["14", "flashcards"],
    },
    {
      kind: "rewrite",
      prompt: "Rewrite this opening for new students who will hear about a free online library. Ask one question and say what they will get. Use at most 35 words.",
      weak: "Hello everybody, sorry for my voice, today I am going to talk about the online library of the university, first I will give the definition of the online library and the history of it and then the benefits.",
      model: "Who bought a textbook this week? In the next five minutes, I will show you how to find most of your course books in the online library, for free.",
      points: ["Starts with a question or a scene about the audience", "Says what the audience will get", "Contains no apology", "Does not list the parts of the talk"],
      maxWords: 35,
      avoid: ["sorry", "definition", "history", "going to talk about"],
      include: ["?", "library"],
    },
    {
      kind: "match",
      prompt: "Which visual fits each message best?",
      choices: ["Bar chart", "Line chart", "Block diagram", "Cropped screenshot", "One large number"],
      items: [
        { text: "The number of users grew every month from January to June.", answer: 1, why: "A line shows a change over time." },
        { text: "Team C solved more tickets than the other four teams.", answer: 0, why: "Bars compare values of separate groups." },
        { text: "The sensor talks to the server only through the gateway.", answer: 2, why: "Boxes and arrows show connections." },
        { text: "The new form asks for only two things.", answer: 3, why: "The audience can see the form itself. The rest of the screen is cut away." },
        { text: "One charge of the battery lasts for 41 days.", answer: 4, why: "There is nothing to compare. The number alone is the message." },
      ],
    },
    {
      kind: "order",
      prompt: "Put these headings in an order that tells a convincing story to a school principal.",
      items: [
        "Every Monday, 60 parents call to ask about homework",
        "One shared page can answer them all",
        "In a four-week test, the calls fell from 60 to 11",
        "Let us start with two more classes in March",
      ],
      why: "Problem, solution, evidence, next step. The test makes sense only after the page is known, and the request is easier to accept after the evidence.",
    },
  ],
  check: {
    question: "A slide has the heading \"Performance Analysis\" and a chart in which your search needs 0.8 s and the old one needs 3.2 s. Which heading helps the audience most?",
    options: [
      "Performance Analysis of the Search Function",
      "Chart 4: Comparison of the Two Systems",
      "The new search is four times faster",
      "Search Performance: Results and Discussion",
    ],
    answer: 2,
    explanation: "The heading states the message of the chart: 3.2 divided by 0.8 is 4. The audience knows at once what to look for. The other headings name a topic, so every listener has to find the message alone.",
  },
  labs: [
    {
      id: "tw-14-lab1",
      title: "Make a good presentation: the slide plan",
      scenario: "Plan a talk of 5 to 8 minutes that asks an audience to do something: use a tool, support a project, change a habit. Write the plan in the studio. Then build the slides in the program that you prefer. Topics from your senior project are welcome.",
      requirements: [
        "Write the message in one sentence, and describe the audience and one possible objection.",
        "Plan 5 to 8 slides. Each has an assertion heading, a visual, and the main sentences that you will say.",
        "Follow the story: problem, solution, evidence, next step.",
        "Use at most 30 words of text on each slide.",
        "Write your first two and your last two sentences word for word.",
        "Give the source for every number or image that is not yours.",
      ],
      template: "presentation",
      minWords: 280,
      maxWords: 500,
      rubric: [
        { text: "The message is one sentence with an audience, an action, and a reason.", points: 3, clo: "CSLO3" },
        { text: "Every heading is a full sentence, and the headings alone tell the story.", points: 5, clo: "CSLO3" },
        { text: "Each slide has one message, little text, and a visual that supports it.", points: 4, clo: "CSLO3" },
        { text: "The evidence is specific and honest, with conditions or sources.", points: 3, clo: "CSLO3" },
        { text: "The opening starts with the audience, and the closing asks for one clear action.", points: 3, clo: "CSLO3" },
        { text: "The language is correct and sounds natural when it is spoken.", points: 2, clo: "CSLO3" },
      ],
      model: `**Plan: "Never lose your team's code again"**

**Message:** After my talk, second-year students will put their next team project in a Git repository, because it saves them from lost and mixed files.

**Audience:** 30 second-year students. They write programs in teams of three and send files by chat.

**Possible objection:** "Git is too difficult for a small project."

**Slide 1: final_v2_new_REALLY_final.zip**

*Visual:* the file name, very large, in the middle of the slide.

*Say:* "Who has a file with a name like this? I had seven of them last year, and I sent the wrong one to my lecturer."

**Slide 2: Sending files by chat costs a team hours**

*Visual:* three phones with arrows in all directions.

*Say:* "In our last project, we lost four hours because two of us changed the same file on the same evening."

**Slide 3: A repository keeps one project and its whole history**

*Visual:* one line with five points. Each point has a date and a short message.

*Say:* "Every point is a version that you can return to. Nobody needs to write *final* in a file name."

**Slide 4: Five commands are enough to start**

*On the slide:* clone, pull, add, commit, push

*Say:* "Git has more than a hundred commands. I used only these five in my first semester."

**Slide 5: Demo: I delete a file and bring it back**

*Visual:* terminal with large text. A recorded video is ready if the demo fails.

*Say:* "I delete our main file. Now I restore it. That took ten seconds."

**Slide 6: Our next project had no lost files**

*On the slide:* Project 1, chat: 4 hours lost. Project 2, Git: 0 hours lost, 86 commits.

*Say:* "This is only one team, not a study. But we will not go back."

**Slide 7: Create your repository today**

*On the slide:* 1. Create an account. 2. Invite your team. 3. Make your first commit.

*Say:* "Your next team project starts on Sunday. Create the repository before you write the first line. I will stay for 20 minutes and help you with the first commit. Thank you."

**Sources:** All numbers come from my own two team projects. I drew all pictures myself.`,
    },
    {
      id: "tw-14-lab2",
      title: "From one report page to three slides",
      scenario: "Take one page of a report: your own, or the page of a classmate. The page should contain a result. Turn it into three slides for an audience that has not read the report, and explain what you left out.",
      requirements: [
        "Write the message of the page in one sentence.",
        "Create three slides with assertion headings and at most 30 words each.",
        "Use a different visual on each slide and say why it fits.",
        "Write two or three spoken sentences for each slide.",
        "List at least three details that you moved to a backup slide or removed, with a reason.",
      ],
      template: "presentation",
      minWords: 200,
      maxWords: 380,
      rubric: [
        { text: "The message is the real result of the page, in one sentence.", points: 3, clo: "CSLO3" },
        { text: "The three headings are full sentences and build one argument.", points: 5, clo: "CSLO3" },
        { text: "Each visual fits its message, and charts start at 0 and show units.", points: 4, clo: "CSLO3" },
        { text: "The spoken text adds something and does not repeat the slide.", points: 4, clo: "CSLO3" },
        { text: "The removed details are named with a good reason.", points: 2, clo: "CSLO3" },
        { text: "The language is short, correct, and easy to say.", points: 2, clo: "CSLO3" },
      ],
      model: `**From page 27 of our report "A Solar Bench for Charging Phones"**

**Message of the page:** The bench charges enough phones on a sunny day, but not on a cloudy day.

**Slide 1: On a sunny day, the bench charges 34 phones**

*Visual:* the number 34, very large, above a photo of the bench. Small text: average of 9 sunny days. One large number fits, because there is nothing to compare yet.

*Say:* "Our goal was 25 phones a day. On sunny days, the bench did better than we hoped."

**Slide 2: On a cloudy day, it charges only 11**

*Visual:* bar chart with two bars, 34 and 11, and a dashed line at the goal of 25. The axis starts at 0. A bar chart fits, because I compare two groups.

*Say:* "Here is the honest part. In five cloudy days, we were far below the goal. Most students came after noon, and the battery was already empty."

**Slide 3: A second battery can carry sun into the next day**

*Visual:* block diagram: panel, battery 1, battery 2, sockets. The new battery is orange, and the rest is gray. A diagram fits, because the message is about how the parts are connected.

*Say:* "On sunny days, the battery is full at 1 p.m., and the energy after that is lost. A second battery for 420 shekels can store it. We would like to test this in February."

**What I left out**

- The table with 14 rows of daily values. Nobody can read it from a chair. It is on backup slide A.
- The model number of the solar panel. It does not change the message. I can answer this if somebody asks.
- The formula for the size of the battery. It is important for the examiners, so it is on backup slide B with one worked example.
- The paragraph about the history of solar energy. It does not support the message.`,
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "You have 6 minutes to ask a manager for a budget. Which plan is best?",
      options: [
        "Outline, history of the topic, tools, all results, conclusion, questions",
        "Team members, technologies, screenshots, source code, live demo, thanks",
        "Definitions, literature, method, full tables, limitations, future work",
        "The problem and its cost, the solution, the evidence, the amount needed",
      ],
      answer: 3,
      explanation: "The manager must decide about money. The plan shows why the money is needed, what it buys, and that it works. The other plans fit a lecture, a demo, or a report.",
    },
    {
      kind: "mcq",
      prompt: "A slide has nine lines of text in 14 points. The text is correct and important. What is the best change?",
      options: [
        "Keep the main point as a heading and say the rest",
        "Reduce the text to 12 points and add more space",
        "Read the nine lines aloud, slowly and clearly",
        "Show the nine lines one after the other with animation",
      ],
      answer: 0,
      explanation: "The audience cannot read nine small lines while you speak. The details belong in your spoken text, on a backup slide, or in a handout. Animation and reading aloud do not solve the problem.",
    },
    {
      kind: "mcq",
      prompt: "In a test, version A needs 98 ms and version B needs 95 ms. A student draws a bar chart with an axis from 94 to 99. What is the problem?",
      options: [
        "The axis should show seconds and not milliseconds",
        "The two bars should have two colors and a legend",
        "The bars make a very small difference look dramatic",
        "The chart needs a third version for comparison",
      ],
      answer: 2,
      explanation: "The bar for A becomes four times as high as the bar for B, although the times differ by only about 3%. With an axis from 0, the bars look almost equal, which is the truth.",
    },
    {
      kind: "mcq",
      prompt: "Which slide should be on the screen while the audience asks questions?",
      options: [
        "A slide with the words \"Thank you\" and \"Questions?\"",
        "A slide with your message, three points, and an address",
        "The first slide with the title and the names of the team",
        "A black screen, so that nobody reads during the answers",
      ],
      answer: 1,
      explanation: "This slide may be visible longer than any other. It should repeat the message and help people to form a question. The other choices give the audience nothing to use.",
    },
    {
      kind: "tf",
      prompt: "A talk with 12 slides always takes longer than a talk with 6 slides, so you should put more content on each slide to save time.",
      answer: false,
      explanation: "False. The time depends on how much you say, not on the number of slides. Twelve slides with one message each are easier to follow than six crowded ones.",
    },
    {
      kind: "short",
      prompt: "A team shows this results slide: heading \"Results\", a table with 40 numbers, and the sentence \"As you can see, our system is better.\" Explain **what is wrong** and describe the slide that you would show.",
      modelAnswer: "The heading names a topic and gives no message. Nobody can read 40 numbers in a few seconds, so the audience cannot see that the system is better. *Better* is also vague. I would write the message as a heading, for example \"Our system finds an error in 2 minutes instead of 9\". Below it, I would show a bar chart with two labeled bars, an axis that starts at 0, and the number of tests. The full table goes on a backup slide, in case an examiner asks for it.",
      rubric: [
        "The heading should be a sentence with the message",
        "Forty numbers are too many for a slide, or the audience cannot read them",
        "Suggests a simple chart or one main number, with a fair axis, a unit, or test conditions",
        "Moves the table to a backup slide or to the report",
      ],
    },
    {
      kind: "order",
      prompt: "Put the steps of preparing a presentation in a sensible order.",
      items: [
        "Find out who the audience is and what they need.",
        "Write the message of the talk in one sentence.",
        "Choose the three points that support the message.",
        "Write one heading sentence for each slide.",
        "Add a visual to each slide.",
        "Rehearse the talk aloud with the finished slides.",
      ],
      explanation: "The audience decides the message, the message decides the points, and the points become headings. Visuals come after the headings, because each visual supports one heading.",
    },
    {
      kind: "bugfix",
      prompt: "This is the text of one slide in a talk to shop owners. What is its **main** weakness?",
      lang: "prose",
      buggyCode: "Advantages of the System\n- The system provides the ability to manage the stock in an efficient way\n- The system provides reports for the sales that are useful for the owner\n- The system provides notifications when products are finished\n- The system is easy and secure and fast",
      fixedCode: "You never run out of your best-selling product\n- A message arrives when only 5 pieces are left\nVisual: phone with the message \"Milk: 5 left. Order now?\"",
      options: [
        "It has four messages, and none of them speaks to the shop owner.",
        "It uses bullet points, which are not allowed in a presentation.",
        "It should also give the programming language and the database.",
        "It is too short, because the owners want to read all the details.",
      ],
      answer: 0,
      explanation: "The slide lists general features under a topic heading. The improved slide has one benefit, one number, and one picture. The other advantages can have their own slides or be left out. Bullet points are allowed when they are short.",
    },
  ],
};

export default lesson;
