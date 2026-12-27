import type { TwLesson } from "../../types/content";

const lesson: TwLesson = {
  id: "tw-10",
  number: 10,
  title: "Reports and Proposals",
  subtitle: "The general structure: from the front matter to the appendices, and how to ask for a project",
  weeks: "Week 10",
  clos: { official: ["CSLO2"], practiced: [] },
  objectives: [
    "Name the parts of a **technical report** and say what question each part answers.",
    "Keep **results**, **discussion**, **conclusion**, and **recommendations** separate.",
    "Choose between an **informal** and a **formal** report for a given reader.",
    "Write an **executive summary** that a manager can use without reading the rest.",
    "Plan a **proposal** with a problem, objectives, method, schedule, budget, and benefits.",
  ],
  concepts: [
    {
      title: "A report answers a question",
      body: `A report gives **facts to a reader who must decide or act**. Before you write, complete this sentence:

*"After reading, [the reader] will know … and can decide …"*

| Reader's question | Type of report |
| --- | --- |
| What happened? | incident report |
| How far are you? | progress report |
| Which one should we buy? | comparison or recommendation report |
| Does it work? | test report |
| Can we do it? | feasibility report |

A **proposal** is different: it comes *before* the work and asks for a yes.`,
      callout: { tone: "tip", text: "Write the question at the top of your draft. Remove every paragraph that does not help to answer it." },
    },
    {
      title: "Informal or formal?",
      body: `The difference is the **size and the distance** to the reader, not the quality.

| | Informal report | Formal report |
| --- | --- | --- |
| Reader | your manager or team | a client, management, an examiner |
| Length | about 1 to 5 pages | longer, with chapters |
| Form | memo, email, or short document | title page, summary, contents, appendices |
| Person | *I* and *we* are normal | often *we* or no person: ask for the house style |
| Example | "Printer failures in March" | "Security Audit of the Student Portal" |

Both need facts, headings, and a clear answer.`,
    },
    {
      title: "The map of a formal report",
      body: `A formal report has three zones.

| Zone | Parts | Job |
| --- | --- | --- |
| **Front matter** | title page, executive summary, table of contents, lists of figures and tables | help the reader choose and find |
| **Body** | introduction, method, results, discussion, conclusion, recommendations | answer the question |
| **Back matter** | references, appendices | support the answer |

Page numbers in the front matter are often roman (i, ii, iii). The body then starts at page 1. A company or a department may use another order. **Its template wins.**`,
    },
    {
      title: "The introduction makes a promise",
      body: `The introduction prepares the reader for one question. Four short parts are enough:

1. **Situation:** what the reader already knows
2. **Problem:** what is wrong or unknown
3. **Purpose:** what this report does about it
4. **Scope:** what is included and what is not

It contains no results.`,
      code: `Lab 3 has 20 computers, which are used in six courses.
Students often wait more than a minute before they can log in.
This report tests whether solid-state drives (SSDs) shorten this
time, and what an upgrade would cost. It covers start-up time only.
It does not test other programs or other labs.`,
      lang: "prose",
      callout: { tone: "warn", text: "Avoid openings such as \"Since the beginning of time, computers are very important.\" Start with your reader's own situation." },
    },
    {
      title: "Four sections that students mix",
      body: `Follow one fact through the report:

| Section | Its question | Example |
| --- | --- | --- |
| **Results** | What did you measure? | The mean start-up time fell from 94 s to 21 s. |
| **Discussion** | What does it mean, and why? | The old disks were the main cause of the delay, because nothing else was changed. |
| **Conclusion** | What is the answer? | An SSD solves the start-up problem in Lab 3. |
| **Recommendation** | What should the reader do? | Install SSDs in the other 15 computers before the next semester. |

The conclusion looks **back** and adds no new facts. The recommendation looks **forward** and starts with a verb.`,
    },
    {
      title: "The executive summary is the report in small",
      body: `Many managers read only this page. It must work **alone**.

| Executive summary | Introduction |
| --- | --- |
| gives the answer | gives the question |
| has the main numbers and the recommendation | has no results |
| can replace the report for a busy reader | leads into the report |

Put these in it, in this order: the problem, what you did, the main result, the recommendation, the cost. A common guide is 5 to 10% of the report, and at most one or two pages.`,
      callout: { tone: "tip", text: "It comes first in the document, but you write it last, when you know the answer." },
    },
    {
      title: "A proposal asks for a yes",
      body: `The reader has one worry in each section. Answer it.

| Part | The reader's worry |
| --- | --- |
| **Problem** | Is this problem real, and is it mine? |
| **Objectives** | What exactly will I get? |
| **Method** | Will this plan work? |
| **Schedule** | When is it ready? |
| **Budget** | What does it cost, in total? |
| **Benefits** | Is it worth the money? |
| **Next step** | What must I do now? |

Start with the reader's problem, not with your technology. "We will use React and Node.js" is not a reason to say yes.`,
    },
    {
      title: "Write in another order than you read",
      body: `The reader goes from the first page to the last. The writer does not have to.

1. Make the **tables and figures** from your data.
2. Write the **method** and the **results**. You know these facts already.
3. Write the **discussion**, then the **conclusion** and **recommendations**.
4. Write the **introduction**, so that it asks the question you really answered.
5. Write the **executive summary**.
6. Check the references, the numbering, and the contents page.

This order also cures the empty page: you start with facts, not with a beautiful first sentence.`,
      callout: { tone: "info", text: "Test: read only the summary, the headings, and the conclusion. Do they tell the same story with the same numbers?" },
    },
  ],
  visual: {
    kind: "anatomy",
    document: "A technical report: \"Reducing the Start-up Time of the Computers in Lab 3\"",
    parts: [
      {
        name: "Title page",
        job: "Identifies the report: title, authors, reader or organization, and date.",
        example: "Reducing the Start-up Time of the Computers in Lab 3. Prepared for the lab supervisor by Dana and Majd, 14 March 2027.",
        mistake: "A title that only names the topic, such as \"Computers\" or \"Lab Report\".",
      },
      {
        name: "Executive summary",
        job: "Gives the problem, the answer, and the recommendation to a reader who stops here.",
        example: "Lab 3 computers need 94 seconds to start. In a test on five computers, SSDs reduced this to 21 seconds. We recommend SSDs for the other 15 computers, at a cost of 1,800 shekels.",
        mistake: "\"This report will talk about SSDs.\" It announces the topic and hides the answer.",
      },
      {
        name: "Table of contents",
        job: "Shows the structure and helps the reader find a page.",
        example: "3 Results ........ 4   and below it   3.1 Start-up time ........ 4",
        mistake: "Typed by hand, so the page numbers are wrong after the last change. Let the word processor create it from the heading styles.",
      },
      {
        name: "Introduction",
        job: "Explains the situation, the problem, the purpose, and the scope.",
        example: "Students in Lab 3 lose class time while the computers start. This report tests whether SSDs shorten this time.",
        mistake: "One page about the history of computers before the problem appears.",
      },
      {
        name: "Method",
        job: "Says what you did, in enough detail for another person to repeat it.",
        example: "We replaced the hard disk with an SSD in five computers. We started each computer ten times before and ten times after the change, and measured the time from the power button to the login screen.",
        mistake: "\"We tested the computers many times.\" How many computers, how many times, and what was measured?",
      },
      {
        name: "Results",
        job: "Presents what you measured or observed, without explaining it.",
        example: "The mean start-up time fell from 94 s to 21 s (Table 1).",
        mistake: "Mixing in opinions: \"The amazing result was 21 seconds, which proves that SSDs are the best.\"",
      },
      {
        name: "Discussion",
        job: "Explains what the results mean, why they happened, and how far they can be trusted.",
        example: "Only the disk was changed, so the disk was the main cause of the delay. The test did not include computers with other software.",
        mistake: "Repeating the numbers of the results section and explaining nothing.",
      },
      {
        name: "Conclusion",
        job: "Answers the question of the introduction in a few sentences.",
        example: "Replacing the hard disk reduces the start-up time by 73 seconds, which is enough to solve the problem in Lab 3.",
        mistake: "Adding a new fact or a new test that the report has not mentioned before.",
      },
      {
        name: "Recommendations",
        job: "Tells the reader what to do, who should do it, and by when.",
        example: "1. Buy 15 SSDs (1,800 shekels). 2. Install them before the summer semester. 3. Measure the start-up time again after one month.",
        mistake: "\"Something should be done about the disks.\" No action, no person, and no date.",
      },
      {
        name: "References",
        job: "Lists every source that is cited in the text, in IEEE style.",
        example: "[1] [Author], [Title of the source], [Publisher], [Year].",
        mistake: "Listing sources that are never cited, or giving only a web address.",
      },
      {
        name: "Appendices",
        job: "Holds details that support the report but would interrupt the reader.",
        example: "Appendix A: All 100 start-up times. Appendix B: Price offers from two shops.",
        mistake: "Putting the main table there, so that the reader must search for the most important result.",
      },
    ],
  },
  visualIntro: "Click the parts from top to bottom. For each part, first say its job in your own words, then compare. Which three parts would a busy manager read?",
  rewrites: [
    {
      title: "An executive summary",
      context: "Dana and Majd summarize their lab report for the lab supervisor, who controls the budget.",
      weak: `In this report we will talk about the computers of Lab 3 and the SSD disks. First we will explain what is SSD and the history of it, then we will show our experiment and the results of the experiment, and in the end we will give the conclusion and the recommendations. We hope that this report will be useful and we thank everyone helped us.`,
      strong: `The 20 computers in Lab 3 need 94 seconds on average to start, and students lose class time. We replaced the hard disk with a solid-state drive (SSD) in five computers and measured the time again. The average fell to 21 seconds.

We recommend SSDs for the other 15 computers. They cost 1,800 shekels in total and can be installed in one day, before the summer semester.`,
      edits: [
        { reason: "Audience", before: "In this report we will talk about", after: "The 20 computers in Lab 3 need 94 seconds on average to start", why: "The supervisor needs the problem, not an announcement. The first sentence now contains a fact." },
        { reason: "Conciseness", before: "First we will explain what is SSD and the history of it", after: "a solid-state drive (SSD)", why: "A summary does not list the chapters. Four words are enough to introduce the term." },
        { reason: "Evidence", before: "the results of the experiment", after: "The average fell to 21 seconds.", why: "The summary gives the result itself. It does not say that a result exists." },
        { reason: "Structure", before: "in the end we will give the conclusion and the recommendations", after: "We recommend SSDs for the other 15 computers.", why: "Many readers stop after this page, so the recommendation must be here, with its cost." },
        { reason: "Grammar", before: "we thank everyone helped us", after: "can be installed in one day", why: "The clause needs *who*: *everyone who helped us*. Thanks do not belong in a summary, so the space is used for a useful fact." },
      ],
    },
    {
      title: "Results that stay results",
      context: "A team tests the registration page of a training center and reports to the center's IT manager.",
      weak: `The website was very slow when there is many users and this is a disaster for the center. At first it was good but after that the time increased too much and some requests failed. This proves that the server is bad and the programmer did not make optimization.`,
      strong: `Table 2 shows the response time of the registration page. With 50 users at the same time, the mean response time was 1.2 seconds, and no request failed. With 200 users, it was 6.8 seconds, and 12 of the 200 requests failed with error 503.

The cause of the delay is discussed in Section 4.`,
      edits: [
        { reason: "Accuracy", before: "very slow when there is many users", after: "With 200 users, it was 6.8 seconds", why: "The load and the time are stated. The reader can decide whether this is slow." },
        { reason: "Tone", before: "this is a disaster for the center", after: "Table 2 shows the response time of the registration page.", why: "Emotional words weaken a report. The section now begins with the evidence." },
        { reason: "Evidence", before: "some requests failed", after: "12 of the 200 requests failed with error 503", why: "A number and an error code are evidence that the reader can check." },
        { reason: "Structure", before: "This proves that the server is bad", after: "The cause of the delay is discussed in Section 4.", why: "Causes belong in the discussion. One test rarely *proves* something. It *suggests* or *shows* it." },
        { reason: "Tone", before: "the programmer did not make optimization", after: "no request failed", why: "The report describes the system, not the person. It also reports the good result, which is fair and useful." },
      ],
    },
    {
      title: "The first paragraph of a proposal",
      context: "Two students offer to build a stock system for the owner of a small bookstore.",
      weak: `We are two creative students and we have a big passion for programming. We want to make for you a modern system by using React, Node.js and MongoDB. Nowadays technology is everywhere and each business must have a system. Our system will solve all your problems and the price is good.`,
      strong: `Your staff look for a book by walking along the shelves. On the Saturday we visited, this took about six minutes for each request, and four customers left before the book was found.

We propose a simple stock system. It will show whether a book is in the store and on which shelf, in less than 10 seconds. The system will be ready in eight weeks and will cost 2,400 shekels.`,
      edits: [
        { reason: "Audience", before: "We are two creative students and we have a big passion for programming.", after: "Your staff look for a book by walking along the shelves.", why: "The owner cares first about the store. Information about the team comes later, under *Qualifications*." },
        { reason: "Audience", before: "by using React, Node.js and MongoDB", after: "whether a book is in the store and on which shelf", why: "The owner buys a result, not a list of tools." },
        { reason: "Evidence", before: "Nowadays technology is everywhere and each business must have a system.", after: "this took about six minutes for each request", why: "A general truth persuades nobody. An observation in the owner's own store does." },
        { reason: "Accuracy", before: "solve all your problems", after: "in less than 10 seconds", why: "A promise must be possible to check. *All your problems* cannot be checked and sounds dishonest." },
        { reason: "Clarity", before: "the price is good", after: "will cost 2,400 shekels", why: "The reader decides whether a price is good. Give the number." },
      ],
    },
  ],
  model: {
    title: "A short recommendation report: Wi-Fi in the library",
    intro: "A student IT team measured the wireless network in a library and reports to the head of IT services. The report is short, but it has every important part. The data were made up for this sample.",
    parts: [
      {
        label: "Title block",
        text: `**Weak Wi-Fi in the Library: Cause and Solution**

Prepared for: Head of IT Services

Prepared by: Student IT Team (Aseel, Karam, Noor)

Date: 21 March 2027`,
        note: "The title names the place, the problem, and what the report offers. A short report needs a block, not a full title page.",
      },
      {
        label: "Summary",
        text: `**Summary**

Students in the back reading area of the library cannot use the university Wi-Fi reliably. We measured the speed in three areas for five days. The mean speed in the back area was 4 Mbit/s, below the library's target of 10 Mbit/s. The signal there is weak at all times of day. We recommend one additional access point in the back area.`,
        note: "Problem, method, main result, cause, recommendation: five facts in five sentences. The head of IT can decide after this paragraph.",
      },
      {
        label: "Introduction",
        text: `**1. Introduction**

The library received 17 complaints about Wi-Fi in February. Most of them mention the back reading area. This report finds out where and when the network is slow, and suggests a solution. It covers the ground floor only.`,
        note: "Situation, problem, purpose, scope. There are no results here.",
      },
      {
        label: "Method",
        text: `**2. Method**

We measured the download speed and the signal strength with the same laptop in three areas: the entrance, the middle, and the back. We measured at 9:00, 12:00, and 15:00 from Sunday to Thursday. This gives 15 measurements for each area.`,
        note: "Another team could repeat this test. Past tense is used, because the work is finished. The number 15 can be checked: 3 times × 5 days.",
      },
      {
        label: "Results",
        text: `**3. Results**

| Area | Mean speed (Mbit/s) | Mean signal (dBm) | Measurements below 10 Mbit/s |
| --- | --- | --- | --- |
| Entrance | 48 | −51 | 0 of 15 |
| Middle | 31 | −63 | 1 of 15 |
| Back | 4 | −82 | 14 of 15 |

Table 1 shows that only the back area is below the target in most measurements. The speed in this area was almost the same at 9:00, when the library was nearly empty, and at 12:00, when it was full.`,
        note: "The table carries the numbers, and the text points to the important one. The writer does not explain the cause yet. In a full report the table would have a caption above it.",
      },
      {
        label: "Discussion",
        text: `**4. Discussion**

The number of users is probably not the cause, because the back area was also slow when the library was nearly empty. The signal is a more likely cause. The nearest access point is 28 m away, behind two concrete walls. We tested with one laptop only, so other devices may give different values.`,
        note: "Here the writers explain. *Probably* and *more likely* are honest: the test supports the cause but does not prove it. The limitation is stated.",
      },
      {
        label: "Conclusion",
        text: `**5. Conclusion**

The Wi-Fi in the back reading area does not reach the target of 10 Mbit/s. The weak signal is the most likely reason.`,
        note: "Two sentences answer the question of the introduction: where, and why. Nothing is new.",
      },
      {
        label: "Recommendations",
        text: `**6. Recommendations**

1. Install one access point on the ceiling of the back area.
2. Repeat the 15 measurements one week after the installation.
3. If the mean speed is still below 10 Mbit/s, check the cable between the library and the server room.`,
        note: "Each line starts with a verb and can be checked later. The third line prepares for the case that the first solution is not enough.",
      },
    ],
  },
  activity: [
    "**Sort (6 min).** Each group gets ten sentences from one report on paper strips. Put each strip under the right section: introduction, method, results, discussion, conclusion, or recommendation.",
    "**Defend (5 min).** Exchange places with another group. Move at most two strips, and give a reason for each move.",
    "**Measure (8 min).** Collect small data in the room: ask ten students how many minutes they needed to reach the university today. Write one *results* sentence and one *discussion* sentence.",
    "**Summarize (8 min).** Write an executive summary of the Wi-Fi report in at most 60 words without looking at the original summary.",
    "**Propose (10 min).** Choose one problem on campus. Write only three lines: the problem with one fact, one objective with a number, and the next step that you want from the reader.",
    "**Vote (5 min).** Read the three lines aloud. The class votes yes or no and names the line that decided the vote.",
  ],
  drills: [
    {
      kind: "spot",
      prompt: "This is the conclusion of a report that compares two chat tools. Which part should not be here?",
      parts: ["Tool A meets all five requirements of the support team.", "Tool B does not store messages longer than 30 days.", "A third tool, which we tested yesterday, is even faster.", "Tool A is therefore the better choice for the team."],
      wrong: 2,
      fixed: "(Remove it, or add the third tool to the method and the results.)",
      why: "A conclusion contains no new material. The reader has seen no method and no results for a third tool, so the claim has no support.",
    },
    {
      kind: "rewrite",
      prompt: "Turn this weak sentence into a recommendation for the lab supervisor. Name the action, the number, and the time. Use at most 20 words.",
      weak: "It would be a good thing if somebody could maybe do something about the old monitors in the lab because eight of them are broken.",
      model: "Replace the eight broken monitors in the lab before the first week of the next semester.",
      points: ["Starts with an action verb", "Gives the number: eight", "Gives a date or a time limit", "Has no *maybe*, *somebody*, or *something*"],
      maxWords: 20,
      avoid: ["maybe", "somebody", "something", "would be"],
      include: ["eight", "monitors"],
    },
    {
      kind: "match",
      prompt: "In which section of a report about electronic exams does each sentence belong?",
      choices: ["Introduction", "Method", "Results", "Discussion", "Recommendations"],
      items: [
        { text: "This report examines why some students lose their answers during electronic exams.", answer: 0, why: "It states the purpose of the report." },
        { text: "We simulated a lost connection on 12 laptops, 20 minutes after the start of the exam.", answer: 1, why: "It says what the team did and with how many laptops." },
        { text: "Answers were lost on 9 of the 12 laptops.", answer: 2, why: "It is a measured fact without an explanation." },
        { text: "The loss probably happens because the page saves answers only when the student selects Next.", answer: 3, why: "It explains the result, and *probably* shows that it is an interpretation." },
        { text: "Save each answer automatically every 15 seconds.", answer: 4, why: "It tells the reader what to do and starts with a verb." },
      ],
    },
    {
      kind: "match",
      prompt: "Which part of a proposal answers each question from a client?",
      choices: ["Problem", "Objectives", "Schedule", "Budget", "Benefits"],
      items: [
        { text: "\"How much must I pay, and what is included?\"", answer: 3, why: "The budget lists every cost and gives the total." },
        { text: "\"Why should I change anything? My shop works.\"", answer: 0, why: "The problem section shows the cost of doing nothing." },
        { text: "\"When can my staff start to use it?\"", answer: 2, why: "The schedule gives the dates of the main stages." },
        { text: "\"What exactly will the system do when you finish?\"", answer: 1, why: "Objectives are results that can be checked at the end." },
        { text: "\"Will I save more than I spend?\"", answer: 4, why: "The benefits section compares the gain with the cost." },
      ],
    },
    {
      kind: "rewrite",
      prompt: "Write this as an executive summary for the owner of a small hotel. Keep the problem, the result, and the recommendation. Use at most 45 words.",
      weak: "This report is about the booking system of the hotel. We looked at the bookings of January and we counted them. There were 120 bookings and we found that 18 of them were entered two times. The staff write them on paper and after that in the computer. In the last chapter we give a recommendation, which is to enter the bookings directly in the computer.",
      model: "In January, 18 of the hotel's 120 bookings were entered twice. The mistake can happen because staff write each booking on paper first and then type it. We recommend that staff enter every booking directly in the computer.",
      points: ["Starts with the problem and its size", "Gives the numbers 18 and 120", "Contains the recommendation itself", "Does not say \"this report is about\""],
      maxWords: 45,
      avoid: ["this report", "chapter", "we looked"],
      include: ["18", "120", "recommend"],
    },
    {
      kind: "order",
      prompt: "The same story moves through a report. Put the sentences in the order in which the reader meets them.",
      items: [
        "The help desk needs too long to answer simple questions.",
        "We recorded the topic and the answering time of 200 requests.",
        "Of the 200 requests, 84 were about a forgotten password.",
        "Password requests are frequent because users cannot reset a password alone.",
        "Add a page where users can reset their own password.",
      ],
      why: "Problem (introduction), what was done (method), what was found (result), why (discussion), and what to do (recommendation).",
    },
  ],
  check: {
    question: "A director has two minutes and will read only one part of your 30-page report before a budget meeting. Which part must contain the answer, the main numbers, and the cost?",
    options: ["The introduction", "The executive summary", "The conclusion", "The table of contents"],
    answer: 1,
    explanation: "The executive summary is written to be read alone. The introduction gives the question and not the answer. The conclusion gives the answer but expects that the reader knows the rest, and it often has no costs.",
  },
  labs: [
    {
      id: "tw-10-lab1",
      title: "A short technical report",
      scenario: "Choose a small technical question that you can answer with your own measurements in one hour: How long do the lab computers need to open a program? How strong is the Wi-Fi in three rooms? How much battery does a video use? Collect the data and report to a reader who can act on the answer.",
      requirements: [
        "Name the reader and write a title that shows the question.",
        "Begin with a summary of 3 to 5 sentences that contains the main result and the recommendation.",
        "Describe the method so that a classmate can repeat it.",
        "Show the results in one small table and mention the table in the text.",
        "Keep results and discussion in separate sections, and state one limitation.",
        "Use only data that you really collected. If something failed, report that too.",
      ],
      template: "report",
      minWords: 250,
      maxWords: 450,
      rubric: [
        { text: "The summary works alone: problem, main number, and recommendation.", points: 4, clo: "CSLO2" },
        { text: "The introduction gives the problem, the purpose, and the scope, and no results.", points: 2, clo: "CSLO2" },
        { text: "The method can be repeated: devices, numbers, and conditions are given.", points: 4, clo: "CSLO2" },
        { text: "The results are facts in a readable table with units.", points: 3, clo: "CSLO2" },
        { text: "The discussion explains the results and names a limitation.", points: 3, clo: "CSLO2" },
        { text: "The conclusion and recommendations follow from the data and add no new facts.", points: 2, clo: "CSLO2" },
        { text: "The language is clear and correct, with no emotional words.", points: 2, clo: "CSLO2" },
      ],
      model: `**Can We Restore Our Backups? A Test of the Student Club Server**

Prepared for: the coordinator of the Programming Club

Prepared by: Mira, second-year student

**Summary**

The club makes a backup of its server every night, but nobody has tested whether the files can be restored. I tried to restore three backups. Two worked. The third, which contains the member database, was damaged. I recommend a new database backup today and a restore test every month.

**1. Introduction**

The club server stores the website, the project files, and the list of members. A backup is useful only if it can be restored. This report tests the most recent backup of each part. It does not examine the security of the server.

**2. Method**

I copied the three backup files of 2 March to a separate laptop. I restored each file with the same program that creates the backups. I then compared the number of restored files with the number on the server and opened ten files from each backup.

**3. Results**

| Backup | Size | Restore time | Result |
| --- | --- | --- | --- |
| Website | 310 MB | 2 min | complete |
| Project files | 4.2 GB | 19 min | complete |
| Member database | 0.4 MB | stopped after 5 s | error: unexpected end of file |

As the table shows, the member database could not be restored. The database on the server is 26 MB, but its backup is only 0.4 MB.

**4. Discussion**

The backup of the database is much smaller than the database, so it is probably incomplete. The backup starts at 02:00, and the server restarts at 02:01 every night. The restart may stop the backup before it is finished. I tested only one night, so I do not know whether older backups are damaged too.

**5. Conclusion**

The club can restore its website and its project files, but not its member data.

**6. Recommendations**

1. Make a new backup of the database today and test it.
2. Move the restart of the server to 04:00.
3. Restore one backup every month and write down the result.`,
    },
    {
      id: "tw-10-lab2",
      title: "A proposal that can get a yes",
      scenario: "Find a real problem in a place you know: a shop, a school, a club, or the university. Write a short proposal to the person who can approve a solution. You may offer a software system, a training session, or a change in a process.",
      requirements: [
        "Describe the problem from the reader's side, with at least one fact that you observed or counted.",
        "Give 2 to 4 objectives that can be checked at the end.",
        "Explain the method in words that the reader understands.",
        "Give a schedule and a budget with a correct total.",
        "End with the benefits and one clear next step.",
      ],
      template: "proposal",
      minWords: 250,
      maxWords: 450,
      rubric: [
        { text: "The problem is real, belongs to the reader, and has at least one fact.", points: 4, clo: "CSLO2" },
        { text: "The objectives can be checked with a number, a date, or a yes or no.", points: 4, clo: "CSLO2" },
        { text: "The method is realistic and free of unexplained technical terms.", points: 3, clo: "CSLO2" },
        { text: "The schedule and the budget are complete, and the total is right.", points: 4, clo: "CSLO2" },
        { text: "The benefits follow from the problem, without exaggerated promises.", points: 2, clo: "CSLO2" },
        { text: "The text ends with a clear next step and is polite and correct.", points: 3, clo: "CSLO2" },
      ],
      model: `**Proposal: Online Booking for the Project Rooms**

To: the library director

From: Sami and Rahaf, computer engineering students

Date: 4 April 2027

**The problem**

The library has five project rooms and one paper list at the desk. Students must come to the desk to see whether a room is free. We counted for two weeks: 60 groups came for a room, and 23 of them found no free room and left. During the same time, some booked rooms stayed empty because the group did not come.

**Objectives**

At the end of the project:

1. students can see free rooms and book one from a phone
2. a booking is canceled automatically if the group does not arrive within 15 minutes
3. the desk staff can change any booking in fewer than three steps

**Method**

We will build a small website that works on phones and computers. Students will log in with their student number. A tablet at the desk will show the bookings of the day. We will first test the system with one room for two weeks, correct the problems, and then add the other four rooms.

**Schedule**

| Weeks | Work |
| --- | --- |
| 1 | Interviews with the desk staff |
| 2 to 5 | Design and programming |
| 6 to 7 | Test with one room |
| 8 | Corrections, all rooms, training for staff |

**Budget**

| Item | Cost (shekels) |
| --- | --- |
| Web hosting, 12 months at 40 | 480 |
| One tablet for the desk | 900 |
| Reserve for unexpected costs, 10% | 138 |
| **Total** | **1,518** |

Our work is part of a course project and is free. After the first year, the library pays only for the hosting.

**Benefits**

Students will not walk to the desk for nothing. Empty rooms will become free after 15 minutes, so more groups can use the same five rooms. The staff will answer fewer questions.

**Next step**

We would like to show you a drawing of the main screen in a 20-minute meeting. Could you please suggest a day in the week of 11 April? You can reach us at sami@example.com.`,
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "Which sentence belongs in the **results** section of a report about a backup power unit?",
      options: [
        "The unit is a good choice for a small office.",
        "The unit kept the server running for 42 minutes.",
        "The battery probably lost capacity because of its age.",
        "Buy a second battery before the winter.",
      ],
      answer: 1,
      explanation: "It states what was measured. *Good choice* is a conclusion, *probably lost capacity* is an explanation (discussion), and *Buy a second battery* is a recommendation.",
    },
    {
      kind: "mcq",
      prompt: "Your team lead asks: \"Why was the website down this morning? Send me a page today.\" Which form fits best?",
      options: [
        "A short informal report in an email or a memo",
        "A formal report with a title page and appendices",
        "A proposal with a problem, a budget, and a schedule",
        "A chat message that says the site is working again",
      ],
      answer: 0,
      explanation: "The reader is close, the topic is small, and the time is short. A formal report is too slow, a proposal asks for a future project, and a chat message does not answer the question *why*.",
    },
    {
      kind: "mcq",
      prompt: "Which is the best first sentence of a proposal to a school that records absence on paper?",
      options: [
        "We are a team of five students with strong skills in mobile programming.",
        "In today's digital world, every school must use modern technology.",
        "Our application uses a cloud database, a REST API, and push messages.",
        "Your teachers spend about 10 minutes of every first lesson on absence lists.",
      ],
      answer: 3,
      explanation: "It starts with the reader's own problem and gives a fact. The other sentences are about the writers, about the world in general, or about tools.",
    },
    {
      kind: "mcq",
      prompt: "An executive summary ends like this: \"Details of the solution are explained in Chapter 5.\" What is the best correction?",
      options: [
        "Add the page number of Chapter 5",
        "Move the sentence to the introduction",
        "State the solution and its cost here",
        "Copy the whole of Chapter 5 here",
      ],
      answer: 2,
      explanation: "The summary must work alone. A page number still sends the reader away, and a full chapter is not a summary. One or two sentences with the solution and the cost are right.",
    },
    {
      kind: "tf",
      prompt: "It is good practice to write the executive summary last, although the reader sees it first.",
      answer: true,
      explanation: "True. You can summarize only what is finished. If you write it first, its numbers and conclusions may not match the final report.",
    },
    {
      kind: "short",
      prompt: "A student ends a report with one section called \"Conclusion and results\", which contains the measurements, the reasons, and some advice. Explain how you would **divide** this section and why.",
      modelAnswer: "I would make four parts. **Results** give only the measurements, in a table or in sentences with numbers. **Discussion** explains the reasons and the limits of the test. **Conclusion** answers the question of the report in a few sentences and adds nothing new. **Recommendations** tell the reader what to do, as actions with a time or a person. The division helps the reader to see what is a fact, what is an interpretation, and what is advice. A reader who disagrees with the advice can still trust and use the measurements.",
      rubric: [
        "Results contain only measurements or observations",
        "Discussion contains the reasons or the meaning of the results",
        "Conclusion answers the question, and recommendations give actions",
        "Gives a reason: the reader can separate facts from opinions or advice",
      ],
    },
    {
      kind: "order",
      prompt: "Put these parts of a formal report in the usual order.",
      items: ["Title page", "Executive summary", "Introduction", "Method", "Results", "Conclusion"],
      explanation: "The front matter comes first. The body then moves from the question (introduction) through the work (method) and the facts (results) to the answer (conclusion).",
    },
    {
      kind: "bugfix",
      prompt: "This is the objectives section of a proposal for a clothing shop. What is its **main** weakness?",
      lang: "prose",
      buggyCode: "The objectives of the project are to improve the shop, to make the customers happier, and to use modern technology in the best way.",
      fixedCode: "At the end of the project, customers can see all sizes and colors on the shop's website, staff can update the stock in one place, and the number of phone calls about sizes falls by half within three months.",
      options: [
        "There are three objectives, and a proposal should have only one.",
        "The objectives cannot be checked, because no result is defined.",
        "The objectives should come after the budget and the schedule.",
        "The section does not explain which programming language is used.",
      ],
      answer: 1,
      explanation: "Nobody can prove that the shop is \"improved\". The new objectives describe results that the client can see or count. Several objectives are normal, and the client does not need the programming language here.",
    },
  ],
};

export default lesson;
