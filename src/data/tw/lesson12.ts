import type { TwLesson } from "../../types/content";

const lesson: TwLesson = {
  id: "tw-12",
  number: 12,
  title: "The Senior Project Report II",
  subtitle: "Explain what you built, prove that it works, and be honest about its limits",
  weeks: "Week 12",
  clos: { official: ["CSLO2"], practiced: [] },
  objectives: [
    "Describe the **design** as decisions with reasons, and the **implementation** without copying the code.",
    "Connect each requirement to a **test** and report every result, also the failed ones.",
    "Report **results** as facts, then **discuss** what they mean, without claiming too much.",
    "Write **limitations**, a **conclusion**, and **future work** that answer the objectives of Report I.",
    "Choose the right **tense** for each section and keep terms and numbers **consistent**.",
  ],
  concepts: [
    {
      title: "From plan to proof",
      body: `Report I was a promise. Report II shows what happened to the promise.

| Report I | Report II |
| --- | --- |
| "The system **will** be tested with …" | "The system **was** tested with …" |
| expected results | measured results |
| requirements | requirements **and** their test results |
| plan and risks | what changed, and why |

Read your old objectives before you write. Every one must appear again: reached, partly reached, or not reached. Examiners compare the two reports.`,
      callout: { tone: "warn", text: "If your department's Senior Project II template has other chapter names or another order, **follow the template**. The content rules on this page still help." },
    },
    {
      title: "Design: decisions and reasons",
      body: `A design chapter is not a gallery of diagrams. For each important decision, answer three questions: **What did we need? What could we choose? Why this one?**

| Decision | Options | Choice | Reason |
| --- | --- | --- | --- |
| Where to analyze the photo | on a server, on the phone | on the phone | farmers often have no signal in the field |
| Size of the model | 90 MB, 14 MB | 14 MB | the large one needed 6 s on a cheap phone |

Introduce every diagram in the text, and tell the reader what to notice: "Figure 4 shows that no photo leaves the phone."`,
    },
    {
      title: "Implementation: what a new developer needs",
      body: `Imagine a student who continues your project next year. They can read the code. They cannot read your **reasons**.

**Include**
- the structure: main modules and what each one does
- the difficult part and how you solved it
- short code, about 5 to 15 lines, only when it shows an idea
- versions of the important tools

**Leave out**
- how to install an editor
- definitions of HTML, Java, or Firebase
- ten pages of screenshots
- complete source files: put them in a repository or an appendix`,
      callout: { tone: "tip", text: "Test for each paragraph: could it be in the report of any other team? Then it says nothing about your project. Remove it." },
    },
    {
      title: "Testing: one row for each requirement",
      body: `A test needs a **condition**, an **expected** result, and an **actual** result.

| ID | Test | Expected | Actual | Status |
| --- | --- | --- | --- | --- |
| FR1 | Analyze a photo in flight mode | result appears | result appears | passed |
| NFR1 | Time for 50 photos on phone A | under 2 s each | 1.4 s on average, 1.9 s at most | passed |
| NFR2 | App size | under 40 MB | 47 MB | **failed** |

Report the failed test and explain it. A table with only "passed" looks less believable, not better.

Say also **who** tested, **when**, on **which device**, and with **how many** examples.`,
    },
    {
      title: "Discussion: do not claim too much",
      body: `The strength of your words must match the strength of your evidence.

| Your evidence | Too strong | Right |
| --- | --- | --- |
| 5 users liked it | Users love the app. | All five test users completed the task. |
| one test set | This proves that it works everywhere. | The results suggest that it works for clear photos. |
| no comparison | It is better than all other apps. | We did not compare it with other apps. |

A good discussion paragraph has four moves: the **result**, its **meaning** for the objective, a possible **reason**, and a **limit**.`,
      code: `[Result]  The app classified 185 of 200 photos correctly (92.5%).
[Meaning] This is above the 90% that we set in Objective 1.
[Reason]  Most of the 15 errors were photos with drops of water, which
          look similar to the early spots of the disease.
[Limit]   All photos came from two farms, so other varieties of olive
          trees may give a different result.`,
      lang: "prose",
    },
    {
      title: "Limitations, conclusion, future work",
      body: `| Section | Job | Good example |
| --- | --- | --- |
| **Limitations** | what your evidence cannot show | "We tested on two phones only." |
| **Conclusion** | the answer to each objective | "The app reached the target for accuracy and speed, but not for size." |
| **Future work** | the next useful step | "Train the model with photos taken in direct sunlight." |

- A limitation is not an apology. "We had no time" explains nothing to the reader.
- The conclusion has no new data.
- Future work should come **from** a limitation. "Add artificial intelligence and an iOS version" is only a wish.`,
    },
    {
      title: "Which tense?",
      body: `| You write about | Tense | Example |
| --- | --- | --- |
| what you did | past simple | We **collected** 1,200 photos. |
| what you found | past simple | The mean time **was** 1.4 s. |
| how the system works now | present simple | The app **stores** the result on the phone. |
| what a figure or table shows | present simple | Table 5 **shows** the errors. |
| facts that are always true | present simple | A smaller model **needs** less memory. |
| what others have done so far | present perfect | Several groups **have studied** this disease. |
| what comes next | *will*, *can*, *should* | A later version **can** include more diseases. |

The tense may change inside a paragraph if the meaning changes.`,
      callout: { tone: "tip", text: "Search your file for the word \"will\". In Report II, most of these sentences come from Report I and are now wrong." },
    },
    {
      title: "Consistency: one team, one voice",
      body: `Four people wrote the report. The reader should not notice it. Agree on a style sheet with one line for each choice:

| Choice | Our rule |
| --- | --- |
| Name of the product | OliveCheck, never "the program" or "Olive check" |
| The person who uses it | *farmer*, not *user* or *client* |
| Numbers | 92.5%, one decimal; space before units: 1.4 s |
| Spelling | American: *color*, *analyze* |
| References to visuals | Figure 3, Table 2 (capital letter) |

Then check the **numbers**. The abstract, the results, and the conclusion must give the same value. A report with 92.5% on page 2 and 93% on page 40 loses the reader's trust.`,
    },
  ],
  visual: {
    kind: "audience",
    fact: "The OliveCheck app recognized leaf spot disease correctly in 185 of 200 test photos (92.5%) and needed 1.4 seconds for each photo on a mid-range phone. In direct sunlight, only 29 of 40 photos were correct (72.5%).",
    versions: [
      {
        reader: "Abstract: a researcher or student who decides whether to read the report",
        needs: "The problem, the method, the main numbers, and the main limit in very few sentences. No tables and no citations.",
        text: "We present OliveCheck, an Android app that recognizes olive leaf spot from a photo without an internet connection. On a test set of 200 photos, it reached an accuracy of 92.5% with a mean processing time of 1.4 s. The accuracy fell to 72.5% for photos taken in direct sunlight.",
      },
      {
        reader: "Results section: an examiner who checks your evidence",
        needs: "Complete numbers, the test conditions, and a pointer to the table. No explanation yet.",
        text: "Table 4 shows the results for the test set of 100 infected and 100 healthy leaves. The app classified 91 infected and 94 healthy leaves correctly, an accuracy of 92.5%. The mean processing time on phone A was 1.4 s. In a second test with 40 photos taken in direct sunlight, 29 were classified correctly.",
      },
      {
        reader: "Executive summary: the manager of an agricultural cooperative",
        needs: "What the app does for farmers, how far they can trust it, and what to do next. Everyday words.",
        text: "OliveCheck tells a farmer in about two seconds whether an olive leaf has leaf spot disease. It gave the right answer for 9 of 10 photos, but it makes more mistakes in strong sunlight. We recommend a trial with 20 farmers this autumn. They should take photos in the shade and ask an expert before they spray.",
      },
      {
        reader: "Conclusion: an examiner who remembers your objectives",
        needs: "The answer to each objective, without new data and without a table.",
        text: "The app reached the first two objectives: its accuracy was above 90%, and it needed less than 2 seconds for each photo. It works without an internet connection. It is not yet reliable in direct sunlight, which is a common condition in the field.",
      },
      {
        reader: "Future work: the team that continues the project next year",
        needs: "The next useful step, connected with a limit that you measured.",
        text: "The training photos were taken in the shade or on cloudy days. The next team should add photos taken in direct sunlight and repeat the test with 40 photos. A message that asks the farmer to move into the shade may also help.",
      },
    ],
  },
  visualIntro: "One result, five readers. Read the fact first and say which numbers each reader needs. Then open the versions and look at what was kept, removed, or translated into everyday words.",
  rewrites: [
    {
      title: "Implementation: a barcode app for a food bank",
      context: "A team explains to the examiners how its app records donated food in a store room with a poor connection.",
      weak: `For the implementation we used Android Studio which is the best program for making the Android apps and it is made by Google. We also used Firebase because it is easy and famous. First we made the login screen, then we made the scan screen and then the list screen. We faced a lot of problems with the internet but finally we solved them.`,
      strong: `The app has three modules: scanning, storage, and synchronization. The synchronization module was the most difficult, because the store room often has no connection.

Each scan is first saved in a database on the phone. When the phone is connected again, the module sends all new scans to the server. In our first version, a scan was sometimes sent twice when the connection failed in the middle. We therefore give each scan a unique ID on the phone. The server ignores an ID that it already has.`,
      edits: [
        { reason: "Conciseness", before: "which is the best program for making the Android apps and it is made by Google", after: "The app has three modules: scanning, storage, and synchronization.", why: "The reader knows Android Studio or does not need it. The structure of your own app is the information that only you can give." },
        { reason: "Evidence", before: "because it is easy and famous", after: "because the store room often has no connection", why: "A technical choice needs a reason from the project. *Famous* is not a reason." },
        { reason: "Structure", before: "First we made the login screen, then we made the scan screen", after: "Each scan is first saved in a database on the phone.", why: "The diary of your work is replaced by how the system works. The present simple is used, because it still works this way." },
        { reason: "Clarity", before: "We faced a lot of problems with the internet", after: "a scan was sometimes sent twice when the connection failed in the middle", why: "Now the problem is specific. Another developer can learn from it." },
        { reason: "Accuracy", before: "but finally we solved them", after: "The server ignores an ID that it already has.", why: "The solution itself is described, not only the fact that there was one." },
      ],
    },
    {
      title: "Discussion: the olive leaf app",
      context: "The team explains the accuracy of OliveCheck to the examiners.",
      weak: `As we see the results are excellent and this proves that our app is better than the other apps and it can be used by all farmers in the world. There is a few mistakes but they are not important and it is because of the photos. The app will be very useful for the farmers.`,
      strong: `The app classified 92.5% of the test photos correctly, which is above the target of 90%. For clear photos taken in the shade, it can support a farmer's first check.

Six healthy leaves were classified as infected. In five of these photos, drops of water covered a part of the leaf. Nine infected leaves were missed. This error is more serious, because the farmer may not treat the tree. The app should therefore not replace an expert.

We did not test other apps with the same photos, so we cannot say which one is more accurate.`,
      edits: [
        { reason: "Evidence", before: "the results are excellent", after: "The app classified 92.5% of the test photos correctly, which is above the target of 90%.", why: "The number is compared with the objective. The reader decides whether it is excellent." },
        { reason: "Accuracy", before: "this proves that our app is better than the other apps", after: "We did not test other apps with the same photos, so we cannot say which one is more accurate.", why: "Without a comparison there is no proof. Saying so makes the rest more believable." },
        { reason: "Accuracy", before: "it can be used by all farmers in the world", after: "For clear photos taken in the shade, it can support a farmer's first check.", why: "The claim now has the same size as the test." },
        { reason: "Clarity", before: "There is a few mistakes but they are not important", after: "Nine infected leaves were missed. This error is more serious, because the farmer may not treat the tree.", why: "Errors are counted and judged by their effect. (Grammar: *there are a few mistakes*.)" },
        { reason: "Clarity", before: "it is because of the photos", after: "In five of these photos, drops of water covered a part of the leaf.", why: "The team looked at the wrong cases and found a visible reason." },
      ],
    },
    {
      title: "Conclusion and future work: a noise monitor",
      context: "A team finishes its report about a device that shows the noise level in study rooms. Two objectives were set: an error of at most 3 dB, and a lower noise level.",
      weak: `In conclusion, we learned many things in this project and it was a great experience. We used Arduino and a sound sensor. Unfortunately we didn't have the enough time to finish everything. In the future we will add AI and mobile application and make it for all universities.`,
      strong: `The project had two objectives. The first was reached: compared with a reference sound meter, the monitor had a mean error of 2.1 dB. The second was partly reached: the mean noise level fell from 58 dB to 54 dB in the first week, but it returned to 57 dB in the third week.

The display alone does not seem to change behavior for a long time. The next step is to test whether a short weekly reminder from the staff keeps the noise level low.`,
      edits: [
        { reason: "Audience", before: "we learned many things in this project and it was a great experience", after: "The project had two objectives.", why: "Examiners look for the answer to the objectives. Personal thanks and feelings fit in the acknowledgments." },
        { reason: "Evidence", before: "We used Arduino and a sound sensor.", after: "the monitor had a mean error of 2.1 dB", why: "A list of parts is not a conclusion. The measured result is." },
        { reason: "Accuracy", before: "Unfortunately we didn't have the enough time to finish everything.", after: "it returned to 57 dB in the third week", why: "The excuse hides what was not reached. The new text says it openly. (Grammar: *enough time*, without *the*.)" },
        { reason: "Structure", before: "In the future we will add AI and mobile application", after: "The next step is to test whether a short weekly reminder from the staff keeps the noise level low.", why: "Future work follows from the finding. It is a small and useful next step, not a wish." },
      ],
    },
  ],
  model: {
    title: "Extracts from a Senior Project II report: OliveCheck",
    intro: "Each extract shows one section of the final report. Follow the number 92.5% and the three objectives through the document. The project and its data were made up for this sample.",
    parts: [
      {
        label: "Abstract",
        text: `**Abstract**

Olive leaf spot is a fungal disease that can make olive trees lose their leaves. Farmers often notice it late. We developed OliveCheck, an Android app that recognizes the disease from a photo of a leaf without an internet connection. The app uses a small image classification model, which we trained with 1,200 photos from two farms. On a separate test set of 200 photos, it reached an accuracy of 92.5% and needed 1.4 s for each photo. For photos taken in direct sunlight, the accuracy was 72.5%. The app can support a first check in the field, but it does not replace an expert.`,
        note: "Problem, product, method, results, limit, meaning. The past tense is used for the work and the present for the app. The weak result is included, because a reader needs it.",
      },
      {
        label: "Objectives (repeated from Report I)",
        text: `**1.3 Objectives**

- **O1:** Classify at least 90% of a test set of 200 photos correctly.
- **O2:** Show the result in under 2 seconds, without an internet connection.
- **O3:** Keep the size of the app below 40 MB.`,
        note: "The objectives have the same words as in Report I. The conclusion will answer them one by one.",
      },
      {
        label: "Design decision",
        text: `**3.2 Where the Photo Is Analyzed**

The photo can be analyzed on a server or on the phone. A server can run a larger and more accurate model, but it needs a connection. In our interviews, 11 of 14 farmers said that they have a weak signal or no signal among the trees. We therefore run the model on the phone. The price of this decision is a smaller model and a larger app.`,
        note: "Options, evidence, decision, and its price. Naming the disadvantage shows that the team understood the choice.",
      },
      {
        label: "Implementation",
        text: `**4.3 Preparing the Photo**

The app cuts the photo to a square and reduces it to 224 by 224 pixels, which is the input size of the model. In the first version, farmers often held the phone too far away, so the leaf filled only a small part of the square. We added a green frame to the camera screen. The app takes the photo only when the leaf fills at least half of the frame.`,
        note: "The paragraph explains a problem and a solution that only this team knows. No editor, no definition of Android, no full source file.",
      },
      {
        label: "Testing",
        text: `**5.1 Requirement Tests**

| ID | Requirement | Result | Status |
| --- | --- | --- | --- |
| FR1 | The app shall work without a connection. | worked in flight mode on 2 phones | passed |
| NFR1 | The app shall show the result in under 2 s. | 1.4 s mean, 1.9 s maximum | passed |
| NFR2 | The app shall be smaller than 40 MB. | 47 MB | failed |

The app is larger than planned, because it contains the library that runs the model for four types of processor.`,
        note: "The failed requirement is visible and explained. The table gives values and not only the word *passed*.",
      },
      {
        label: "Results",
        text: `**5.2 Classification Results**

| | Classified as infected | Classified as healthy |
| --- | --- | --- |
| Infected leaf (100) | 91 | 9 |
| Healthy leaf (100) | 6 | 94 |

The app classified 185 of the 200 photos correctly (92.5%). In the additional test in direct sunlight, it classified 29 of 40 photos correctly (72.5%).`,
        note: "Facts only. The reader can check the numbers: 91 + 94 = 185, and 185 of 200 is 92.5%.",
      },
      {
        label: "Discussion and limitations",
        text: `**5.3 Discussion**

The accuracy is above the target of 90%. The nine missed infections are the more serious errors, because the farmer may not treat the tree. The lower accuracy in sunlight is probably caused by bright reflections on the leaf. The training photos contain almost no such cases.

The results have two limits. All photos came from two farms, so the app may behave differently with other varieties. We also tested only one disease. A leaf with another disease can be classified incorrectly.`,
        note: "Result, meaning, reason, limit. *Probably* is used for the reason, because the team did not test it separately.",
      },
      {
        label: "Conclusion",
        text: `**6.1 Conclusion**

OliveCheck reached O1 and O2: it classified 92.5% of the test photos correctly and showed each result in under 2 seconds without a connection. It did not reach O3, because the app is 47 MB in size. In its present form, the app can help a farmer decide when to ask an expert.`,
        note: "Three objectives, three answers. The same number appears in the abstract, the results, and here. Nothing is new.",
      },
      {
        label: "Future work",
        text: `**6.2 Future Work**

1. Add at least 300 photos taken in direct sunlight to the training set, and repeat the test with 40 photos.
2. Create a separate version of the app for each processor type, to reduce its size below 40 MB.
3. Test the app with leaves of other olive varieties.`,
        note: "Each item answers a limit that the report has shown. A new team could start on Monday.",
      },
    ],
  },
  activity: [
    "**Objective check (5 min).** Write the objectives of your project, or of the noise monitor in the third rewrite, on the board. For each one, say what number or fact would prove it.",
    "**Two boxes (8 min).** Each group gets eight sentences about one test. Put them in two boxes: *results* and *discussion*. Explain the difficult ones to the class.",
    "**Too strong (6 min).** Your lecturer reads five claims such as \"Users love the app\". Rewrite each one so that it fits this evidence: five users, one afternoon, one phone.",
    "**Tense hunt (6 min).** Take one page of Report I or a sample page. Mark every *will* and decide: past, present, or still future?",
    "**Two readers (10 min).** Write the main result of your project in two sentences for an examiner. Then write it in two sentences for the person who will use the system.",
    "**Number check (5 min).** Exchange pages. Find every number and check that it is the same everywhere and has a unit.",
  ],
  drills: [
    {
      kind: "spot",
      prompt: "This paragraph is from the results section. Which sentence belongs in the discussion?",
      parts: ["We measured the battery life on three phones.", "It was 9.2, 8.7, and 5.1 hours.", "The third phone probably ran for a shorter time because of its old battery.", "Table 6 lists all measurements."],
      wrong: 2,
      fixed: "(Move it to the discussion, or remove it from the results.)",
      why: "*Probably* and *because* show an explanation. Results say what was measured. The discussion says why.",
    },
    {
      kind: "spot",
      prompt: "Which part of this sentence uses the wrong tense in a **final** report?",
      parts: ["The app stores each photo on the phone,", "and we will test it with ten farmers in March.", "All ten completed the task,", "as Table 3 shows."],
      wrong: 1,
      fixed: "and we tested it with ten farmers in March.",
      why: "The test is finished, because the next part gives its result. *Will* was right in Report I. *Stores* and *shows* stay in the present: they are still true.",
    },
    {
      kind: "rewrite",
      prompt: "Rewrite this claim so that it matches the evidence: six students used a revision app for one week, and five passed the quiz. Use at most 25 words.",
      weak: "The results prove that our app is the best way for studying and all students will get high marks with it.",
      model: "Five of the six students who used the app for one week passed the quiz. A larger test is needed to confirm the effect.",
      points: ["Gives the numbers: five of six", "Gives the time: one week", "Does not use *prove*, *best*, or *all*", "Mentions the small size of the test"],
      maxWords: 25,
      avoid: ["prove", "best", "all students"],
      include: ["five", "six", "week"],
    },
    {
      kind: "rewrite",
      prompt: "Turn this apology into a limitation that helps the reader. Use at most 25 words.",
      weak: "Unfortunately we had no time and no money, so we could not test the system on many phones, we only had two phones from Samsung.",
      model: "We tested the system on two phones from one manufacturer. Its speed and layout on other devices are therefore unknown.",
      points: ["States the exact condition of the test", "Says what remains unknown", "Contains no apology and no excuse"],
      maxWords: 25,
      avoid: ["unfortunately", "no time", "no money"],
      include: ["two phones"],
    },
    {
      kind: "match",
      prompt: "A system sorts emails for a help desk. In which section of the final report does each sentence belong?",
      choices: ["Design", "Implementation", "Results", "Limitations", "Future work"],
      items: [
        { text: "We chose rules instead of machine learning, because the help desk wants to see why an email was moved.", answer: 0, why: "It names a decision, an alternative, and a reason." },
        { text: "The filter module reads the subject first and opens the body only if no rule matches.", answer: 1, why: "It explains how the finished program works inside." },
        { text: "The system moved 412 of 450 emails to the right folder.", answer: 2, why: "It is a measured fact without an explanation." },
        { text: "The test emails were in English only, so the behavior with Arabic emails is unknown.", answer: 3, why: "It says what the evidence cannot show." },
        { text: "Add rules for Arabic subject lines and repeat the test with 450 Arabic emails.", answer: 4, why: "It is a next step that comes directly from the limitation." },
      ],
    },
    {
      kind: "order",
      prompt: "Put these sentences in the order of a good discussion paragraph.",
      items: [
        "The search page needed 3.4 seconds with 100 users.",
        "This is slower than the 2 seconds that we set in Objective 3.",
        "The delay is probably caused by the database, which reads the whole table for each search.",
        "We measured on one server only, so another server may give different times.",
      ],
      why: "Result, meaning for the objective, possible reason, limit. *This* and *the delay* point back to the sentence before them.",
    },
  ],
  check: {
    question: "Objective 2 of your project was \"Load the map in under 3 seconds\". Your tests show 4.2 seconds. What should the final report say?",
    options: [
      "Change Objective 2 to \"under 5 seconds\", so that it is reached",
      "Leave out the test and describe the design of the map instead",
      "Say only that the map is fast enough for most of the users",
      "Report 4.2 seconds, say it was not reached, and explain why",
    ],
    answer: 3,
    explanation: "An objective that was not reached is a normal result. The number, the reason, and a next step show that you understand your system. Changing the objective after the test, or hiding the test, is dishonest, and the examiners have your first report.",
  },
  labs: [
    {
      id: "tw-12-lab1",
      title: "Results and discussion",
      scenario: "Write the results and the discussion for one part of your senior project. If you have no results yet, test a program from another course: measure its speed, count its errors, or let three people use it. Use only data that you really collected.",
      requirements: [
        "Repeat the objective or requirement that you tested.",
        "Describe the test in 2 to 4 sentences: what, how many, on which device.",
        "Give the results in one table and mention the table in the text.",
        "Keep explanations out of the results section.",
        "In the discussion, compare with the objective, explain, and name a limit.",
        "Report at least one weak or unexpected result.",
      ],
      template: "senior-project",
      minWords: 220,
      maxWords: 420,
      rubric: [
        { text: "The objective and the test conditions are clear and can be repeated.", points: 4, clo: "CSLO2" },
        { text: "The results section contains facts only, with units and correct arithmetic.", points: 4, clo: "CSLO2" },
        { text: "The table is readable, and the text says what to notice.", points: 3, clo: "CSLO2" },
        { text: "The discussion compares with the objective and gives a reason in careful words.", points: 4, clo: "CSLO2" },
        { text: "A limit and a weak result are reported openly.", points: 3, clo: "CSLO2" },
        { text: "The tenses are right: past for the work, present for the system and the table.", points: 2, clo: "CSLO2" },
      ],
      model: `**5. Test of the Exam Timetable Generator**

**5.1 Objective and Test**

Objective 2 of the project was to create an exam timetable in which no student has two exams at the same time, and in which fewer than 5% of the students have two exams on one day.

We tested the generator with the course registrations of one faculty from a past semester: 46 courses and 812 students, without names. The timetable had 10 days with three periods each. We compared the result with the timetable that the staff had made by hand for the same semester. The generator ran on a laptop with 8 GB of memory.

**5.2 Results**

| | Made by hand | Generator |
| --- | --- | --- |
| Students with two exams at the same time | 7 | 0 |
| Students with two exams on one day | 96 (11.8%) | 31 (3.8%) |
| Days used | 10 | 10 |
| Time to create the timetable | not recorded | 2 min 10 s |

Table 5 shows that the generator removed all conflicts. It also reduced the number of students with two exams on one day from 96 to 31. However, it placed two large exams in rooms that were too small for them.

**5.3 Discussion**

The generator reached both parts of Objective 2: it produced no conflicts, and 3.8% is below the limit of 5%. Most of the 31 students repeat a course from an earlier year. They are therefore registered in courses that students do not normally take together, and it is harder to separate their exams.

The two room errors have a different cause. The generator uses the number of seats in a room, but in an exam only every second seat can be used. This rule was not in our requirements, because we did not ask the staff about it. Until it is added, a person must check the rooms.

We tested the generator with the data of one faculty and one semester. A faculty with more shared courses may give a weaker result. We also do not know how long the staff needed for their timetable, so we cannot say how much time the generator saves.`,
    },
    {
      id: "tw-12-lab2",
      title: "One project, two readers",
      scenario: "Summarize a finished project twice: an **abstract** for other students and researchers, and an **executive summary** for a manager who could use the product. Use your own project, a project from an earlier course, or a published project that you name clearly.",
      requirements: [
        "Write an abstract of one paragraph with the problem, the method, the main numbers, and the main limit.",
        "Write an executive summary with the benefit, the reliability in everyday words, a recommendation, and the cost or effort.",
        "Use the same facts in both texts. No number may differ.",
        "Do not use an unexplained technical term in the executive summary.",
        "Write what is finished in the past tense and what the product does in the present tense.",
      ],
      template: "executive-summary",
      minWords: 200,
      maxWords: 380,
      rubric: [
        { text: "The abstract works alone and has the problem, method, result, and limit.", points: 5, clo: "CSLO2" },
        { text: "The executive summary starts with what matters to the manager and gives a recommendation.", points: 5, clo: "CSLO2" },
        { text: "The facts and numbers agree in both texts.", points: 3, clo: "CSLO2" },
        { text: "The words fit each reader, and technical terms are explained or removed for the manager.", points: 4, clo: "CSLO2" },
        { text: "The tenses, grammar, and length are right.", points: 3, clo: "CSLO2" },
      ],
      model: `**Abstract**

Fake login pages imitate a real website to steal passwords. We developed a browser extension that compares the address and the design of a page with a list of 30 websites that students use often. If the design is similar but the address is different, the extension shows a warning. We tested it with 60 fake pages, which we built on a closed test server, and 60 real pages. It detected 51 of the fake pages (85%) and showed a wrong warning on 3 of the real pages (5%). We then asked 18 students to judge ten pages each, first without and later with the extension. The share of correct answers rose from 62% to 85%. The extension cannot recognize a fake copy of a website that is not on its list.

**Executive Summary for the Head of the IT Help Desk**

Students sometimes enter their password on a fake page that looks like a university page. The help desk must then block and restore the account.

We built a small addition to the browser that warns a student before they type a password on a suspicious page. In our test, it found 51 of 60 fake pages. It gave a wrong warning on 3 of 60 real pages. With the warning, students judged 85% of the pages correctly. Without it, they judged 62% correctly.

The tool knows only 30 websites, and it does not find every fake page. It should therefore support the current training for students and not replace it.

We recommend a trial in one computer lab for one semester. The software is free. A staff member needs about two hours to install it on 25 computers and about 15 minutes each month to update the list of websites. After the trial, the number of blocked accounts will show whether the tool should be offered to all students.`,
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "Which sentence fits best in the **implementation** chapter?",
      options: [
        "Java is an object-oriented language that was released in the 1990s.",
        "We opened the editor, created a new project, and chose a name for it.",
        "The app was accepted by all users and was a big success for the team.",
        "The server keeps the last result for 60 seconds to avoid equal queries.",
      ],
      answer: 3,
      explanation: "It explains how this system works and why. The sentence about Java is general knowledge, *We opened the editor* is a diary, and *a big success* is a claim about results.",
    },
    {
      kind: "mcq",
      prompt: "Four users tested a system for one hour, and three finished every task. Which sentence reports this correctly?",
      options: [
        "Three of the four test users finished every task in the one-hour session.",
        "The test proves that most people can use the system without any training.",
        "Users found the system easy, and only a few people had small problems.",
        "The system has a success rate of 75% and is ready for all departments.",
      ],
      answer: 0,
      explanation: "It gives the real numbers and claims nothing more. With four users, a percentage such as 75% looks more general than it is, and one hour of testing does not prove that the system is ready.",
    },
    {
      kind: "mcq",
      prompt: "The limitation of a project is: \"All test recordings were made in a quiet room.\" Which item of future work follows from it **best**?",
      options: [
        "Build an iOS version and publish it in the store",
        "Add artificial intelligence and more languages",
        "Test the system with recordings from a busy street",
        "Buy better computers for the members of the team",
      ],
      answer: 2,
      explanation: "The unknown is how the system behaves with noise, so the next step is a test with noise. The other ideas may be nice, but they do not come from this limit.",
    },
    {
      kind: "mcq",
      prompt: "The abstract says 88%, the results section says 87.6%, and the conclusion says \"almost 90%\". What is the best correction?",
      options: [
        "Keep them, because all three numbers are close to each other",
        "Use 87.6% in all three places",
        "Remove the number from the abstract and the conclusion",
        "Use \"almost 90%\" everywhere, because it is easy to read",
      ],
      answer: 1,
      explanation: "The same result needs the same value everywhere. Three versions make the reader ask which one is true. The abstract and the conclusion still need the number, because many readers see only these parts.",
    },
    {
      kind: "tf",
      prompt: "In a final report, the sentence \"The app saves the photo on the phone\" should be changed to the past tense, because the project is finished.",
      answer: false,
      explanation: "False. The present simple describes how the finished system works, and it still works this way. The past tense is for what you did and found: \"We tested the app\", \"The mean time was 1.4 s\".",
    },
    {
      kind: "short",
      prompt: "A report says: \"The accuracy was 81%. This is a very good result, and the system can be used in hospitals.\" The objective was at least 85%, and the test used 40 images from one hospital. Write what is **wrong with the discussion** and give a better version.",
      modelAnswer: "The writer calls the result *very good*, although it is below the objective of 85%. The claim about hospitals is too strong, because the test had only 40 images from one hospital. There is also no reason for the errors. Better: \"The accuracy was 81%, which is below the objective of 85%. Several of the errors were dark images, so the brightness probably affects the result. We tested 40 images from one hospital. The system needs a larger test before anyone uses it with patients.\"",
      rubric: [
        "Compares 81% with the objective of 85% and says that it was not reached",
        "Says that the claim about hospitals is too strong for 40 images from one place",
        "Asks for or gives a possible reason for the errors in careful words",
        "Gives a better version with a limit or a next step",
      ],
    },
    {
      kind: "order",
      prompt: "One requirement travels through the final report. Put the sentences in the order in which the reader meets them.",
      items: [
        "NFR4: The system shall send an alarm within 10 seconds.",
        "We chose a direct connection instead of email, because an email can arrive late.",
        "The alarm module opens the connection when the device starts and keeps it open.",
        "In 50 tests, the alarm arrived after 3.1 seconds on average and 8.4 seconds at most.",
        "The system therefore meets the time limit for alarms, but we tested it in one building only.",
      ],
      explanation: "Requirement, design decision, implementation, result, discussion. Each sentence needs the one before it.",
    },
    {
      kind: "bugfix",
      prompt: "This is the conclusion of a report about a robot that follows a line. What is its **main** weakness?",
      lang: "prose",
      buggyCode: "In conclusion, this project was a very useful experience, and we learned how to work as a team. Robots are the future of the world. We hope that our robot will be useful for everyone.",
      fixedCode: "The robot reached its first objective: it followed the test line in 19 of 20 runs. It did not reach the second. It needed 48 seconds for the course, but the target was 40 seconds. A lighter battery is the most direct way to increase its speed.",
      options: [
        "It is too short, because a conclusion must have at least one page.",
        "It uses *we* and *our*, which are never allowed in a project report.",
        "It does not answer the objectives or give any result of the project.",
        "It should describe the parts of the robot and the test course again.",
      ],
      answer: 2,
      explanation: "The reader does not learn whether the robot works. The improved version answers both objectives with numbers and names the next step. Many departments accept *we*. Follow your template.",
    },
  ],
};

export default lesson;
