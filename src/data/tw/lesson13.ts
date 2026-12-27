import type { TwLesson } from "../../types/content";

const lesson: TwLesson = {
  id: "tw-13",
  number: 13,
  title: "Report Review Workshop",
  subtitle: "Figures, tables, captions, numbering, and peer review: the details that examiners see first",
  weeks: "Week 13",
  clos: { official: ["CSLO2"], practiced: ["CSLO1"] },
  objectives: [
    "Revise a report in **three passes**: structure, evidence, sentences.",
    "Write **captions** and refer to every figure, table, equation, and code listing in the text.",
    "Use **automatic numbering** and cross references that stay right after a change.",
    "Check the **front matter** and the **back matter** against your department's template.",
    "Give and use **peer review** comments that name the place, the problem, and a suggestion.",
  ],
  concepts: [
    {
      title: "Revise from large to small",
      body: `If you correct commas first, you may later delete the whole paragraph. Work in three passes, and look for only one kind of problem in each pass.

| Pass | Question | Look at |
| --- | --- | --- |
| **1 Structure** | Is every part there, in the right order? | headings, objectives, conclusion |
| **2 Evidence** | Is every claim supported and every visual explained? | figures, tables, numbers, citations |
| **3 Sentences** | Is it correct and easy to read? | grammar, long sentences, terms |

Before you start, open your department's report template. If a rule on this page differs from it, **the template wins**.`,
      callout: { tone: "tip", text: "Leave one night between writing and revising. For pass 3, read aloud. You will hear a missing word that your eyes do not see." },
    },
    {
      title: "A figure needs three things",
      body: `1. A **number and caption**, usually **below** the figure
2. A sentence in the text that **mentions** it before it appears
3. A sentence that says **what to notice**

| Weak caption | Strong caption |
| --- | --- |
| Figure 3 | Figure 3. Delay of the bus position on the passenger's phone during one day |
| Screenshot | Figure 7. Passenger screen with the three nearest stops |

- Text inside a figure should be about as large as the caption.
- Label both axes of a chart, with units.
- Crop a screenshot to the part you discuss.
- Give the source if the figure is not yours.`,
      callout: { tone: "info", text: "IEEE papers write \"Fig. 3\" in the text. Many university templates prefer \"Figure 3\". Choose one form and keep it." },
    },
    {
      title: "A table that can be read in ten seconds",
      body: `The caption of a table usually stands **above** it. Put the unit in the heading, not in every cell.

**Table 4. Battery life of the bus unit for three update intervals**

| Interval (s) | Mean current (mA) | Battery life (h) |
| --- | --- | --- |
| 5 | 98 | 51 |
| 15 | 61 | 82 |
| 60 | 40 | 125 |

- Use the same number of decimals in one column.
- Put the numbers that the reader compares in one **column**.
- Never insert a table as a picture.
- Do not repeat the whole table in the text. Say what it means: "An interval of 60 s gives more than twice the battery life of 5 s."`,
    },
    {
      title: "Let the software count",
      body: `If you type "Figure 5" by hand and then insert a new figure, every later number is wrong.

| Task | In Word | In LaTeX |
| --- | --- | --- |
| Headings | styles *Heading 1, 2, 3* | \`\\section\`, \`\\subsection\` |
| Captions | *References*, *Insert Caption* | \`\\caption\` and \`\\label\` |
| Mention a figure | *Cross-reference* | \`\\ref\` |
| Contents page | *Table of Contents* | \`\\tableofcontents\` |

In Word, press **Ctrl + A** and then **F9** to update all fields before you create the PDF.

Write "as Figure 5 shows", never "in the figure below". After a page change, the figure may be above.`,
      callout: { tone: "warn", text: "Search the final PDF for \"Error! Reference source not found\" and for \"??\". They mark broken references in Word and in LaTeX." },
    },
    {
      title: "Equations and code listings",
      body: `**Equations:** one per line, with a number in parentheses at the right. Explain every symbol directly after the equation, with its unit.

**Code listings:** short, with a caption, line numbers if you discuss lines, and a fixed-width font. Copy the text, not a screenshot: a dark screenshot is hard to read on paper.

Then **use** them. An equation or a listing that the text never mentions can be removed.`,
      code: `The remaining time t is calculated from the distance and the speed:

        t = d / v                                        (2)

where t is the remaining time in minutes, d is the distance to the
stop in meters, and v is the mean speed in meters per minute.
We calculate v from the last five positions, so (2) does not react
to one short stop at a traffic light.`,
      lang: "prose",
    },
    {
      title: "Front matter and back matter",
      body: `| Part | Check |
| --- | --- |
| Title page | exact title, all names, supervisor, department, date |
| Declaration, acknowledgments | only if your template asks for them; signed if needed |
| Abstract | one page or less, final numbers, no citations |
| Contents, lists of figures and tables | created automatically, updated last |
| Abbreviations | every abbreviation used more than once |
| References | IEEE style; every entry is cited, and every citation has an entry |
| Appendices | letters A, B, C; each one is mentioned in the text |

Define an abbreviation at its first use in the text too: "Global Positioning System (GPS)". After that, use only the short form.`,
    },
    {
      title: "Peer review: place, problem, suggestion",
      body: `A useful comment can be used in five minutes. It has three parts.

| Comment | Useful? |
| --- | --- |
| "Very good, well done!" | Kind, but nothing can be improved. |
| "Chapter 4 is bad." | No place, no reason, and it hurts. |
| "Section 4.2, second paragraph: I cannot see which server you tested. Add the model or the memory." | Yes: **place, problem, suggestion**. |

- Speak about the text, not about the writer: "This sentence has two meanings", not "You write badly".
- Start with one specific thing that works.
- As the writer, do not defend yourself. A question from a reader is a fact about your text.`,
    },
    {
      title: "The last hour before you submit",
      body: `Work with the **PDF**, not with the Word file.

1. Read only the headings. Do they tell the story?
2. Compare each objective with the conclusion.
3. Compare every number in the abstract with the results.
4. Go through all figures and tables: number, caption, mention in the text.
5. Go through the citations: [1], [2], [3], and compare them with the list.
6. Search for your team's typical errors, for *will*, and for double spaces.
7. Print two pages, one with a chart. Is everything readable in black and white?
8. Check the file name and the format that the department asks for.`,
      callout: { tone: "tip", text: "Give each team member one kind of check for the whole report. One pair of eyes finds inconsistencies that four separate chapters hide." },
    },
  ],
  visual: {
    kind: "anatomy",
    document: "Details that examiners check in a final report: \"A Live Map for the Campus Bus\"",
    parts: [
      {
        name: "Table of contents",
        job: "Shows the structure and leads the reader to a page.",
        example: "4 Evaluation ........ 31   and below it   4.1 Delay of the bus position ........ 31",
        mistake: "The page numbers are old, because the table was not updated before the PDF was created.",
      },
      {
        name: "Figure",
        job: "Shows a structure, a screen, or a trend that is hard to explain in words.",
        example: "A line chart of the delay from 7:00 to 17:00, with the axes \"Time of day\" and \"Delay (s)\".",
        mistake: "A full-screen screenshot with tiny text, open browser tabs, and the student's private messages.",
      },
      {
        name: "Figure caption",
        job: "Tells the reader what the figure shows. It usually stands below the figure.",
        example: "Figure 9. Delay of the bus position on the passenger's phone during one weekday",
        mistake: "\"Figure 9. Chart\" or a caption with only the file name.",
      },
      {
        name: "Mention in the text",
        job: "Connects the figure with the argument and tells the reader what to notice.",
        example: "Figure 9 shows that the delay is longest between 8:00 and 9:00, when most buses are on the road.",
        mistake: "\"See the figure below.\" There is no number and no message, and the figure may move to another page.",
      },
      {
        name: "Table",
        job: "Gives exact values that the reader wants to compare.",
        example: "Columns: Interval (s), Mean current (mA), Battery life (h).",
        mistake: "Units repeated in every cell, a different number of decimals in each row, or a table pasted as a picture.",
      },
      {
        name: "Table caption",
        job: "Names what is compared and under which condition. It usually stands above the table.",
        example: "Table 4. Battery life of the bus unit for three update intervals",
        mistake: "The caption is on one page and the table on the next.",
      },
      {
        name: "Equation",
        job: "States a calculation exactly, so that it can be repeated.",
        example: "t = d / v   (2), where t is the remaining time in minutes, d is the distance in meters, and v is the mean speed in meters per minute.",
        mistake: "Symbols that are never explained, or one symbol with two meanings.",
      },
      {
        name: "Code listing",
        job: "Shows the few lines that carry an idea.",
        example: "Listing 2. Function that ignores positions with a low accuracy (8 lines)",
        mistake: "Three pages of code with no explanation, or a dark screenshot of the editor.",
      },
      {
        name: "References",
        job: "Lets the reader find every source.",
        example: "Every number from [1] to the last one appears in the text, in the order of first citation.",
        mistake: "The list was sorted by name after the numbers were given, so [4] points to the wrong source.",
      },
      {
        name: "Appendix",
        job: "Holds long material that supports the report, such as a questionnaire or all test data.",
        example: "\"The complete questionnaire is in Appendix B.\"",
        mistake: "An appendix that the text never mentions. No reader knows why it is there.",
      },
    ],
  },
  visualIntro: "Use this map as a checklist. Open your own report, click one part here, and look for the typical mistake in your pages. Follow your department's template where it differs.",
  rewrites: [
    {
      title: "A figure and its text",
      context: "A team describes the delay of its live bus map in the evaluation chapter.",
      weak: `The delay was tested and the result is in the figure below.

**Figure: Delay**

As we see in the figure the delay is sometimes high and sometimes low and this is normal because of the network. The screenshot is taken from Excel program.`,
      strong: `We measured the delay between the real position of the bus and the position on the passenger's phone. Figure 9 shows the mean delay for each hour of one weekday.

**Figure 9. Delay of the bus position on the passenger's phone during one weekday**

The delay is between 4 and 6 seconds for most of the day. It rises to 14 seconds between 8:00 and 9:00, when all six buses send their position at the same time.`,
      edits: [
        { reason: "Clarity", before: "The delay was tested", after: "We measured the delay between the real position of the bus and the position on the passenger's phone.", why: "*Delay* can mean several things. The sentence now defines what was measured." },
        { reason: "Structure", before: "in the figure below", after: "Figure 9 shows the mean delay for each hour of one weekday.", why: "The figure has a number, and the text mentions it before it appears. The number stays right if the page changes." },
        { reason: "Clarity", before: "Figure: Delay", after: "Figure 9. Delay of the bus position on the passenger's phone during one weekday", why: "A reader who only looks at the figures can understand this one alone." },
        { reason: "Accuracy", before: "sometimes high and sometimes low", after: "between 4 and 6 seconds for most of the day", why: "The text gives the values and the time. The reader knows where to look in the chart." },
        { reason: "Evidence", before: "this is normal because of the network", after: "when all six buses send their position at the same time", why: "*Normal* explains nothing. A specific cause can be checked." },
        { reason: "Conciseness", before: "The screenshot is taken from Excel program.", after: "It rises to 14 seconds between 8:00 and 9:00", why: "The tool that drew the chart is not important. The most important value is." },
      ],
    },
    {
      title: "A results table",
      context: "A team compares two ways of saving photos in its report. The first draft has no caption and is hard to compare.",
      weak: `Here is the table of the results:

| Type | results |
| --- | --- |
| First | 2.41 MB and it took 310 milliseconds |
| the second type | 0.9 mb, 0.52 sec |

So the second is better.`,
      strong: `Table 6 compares the size and the saving time of one photo in the two formats.

**Table 6. Mean file size and saving time for 100 photos**

| Format | File size (MB) | Saving time (s) |
| --- | --- | --- |
| JPEG | 2.4 | 0.31 |
| WebP | 0.9 | 0.52 |

WebP needs less than half of the space, but saving takes 0.21 s longer. We chose WebP, because the phone storage is small and users did not notice the longer time.`,
      edits: [
        { reason: "Structure", before: "Here is the table of the results:", after: "Table 6. Mean file size and saving time for 100 photos", why: "The table gets a number, a caption, and the number of photos behind each mean value." },
        { reason: "Clarity", before: "the second type", after: "WebP", why: "The reader should not search for the meaning of *second*. Use the real name." },
        { reason: "Structure", before: "2.41 MB and it took 310 milliseconds", after: "File size (MB)", why: "One cell contained two values. Each value now has its own column, and the unit is in the heading." },
        { reason: "Accuracy", before: "0.52 sec", after: "Saving time (s)", why: "The draft mixed milliseconds and seconds. One column uses one unit, so 0.31 and 0.52 can be compared directly." },
        { reason: "Evidence", before: "So the second is better.", after: "WebP needs less than half of the space, but saving takes 0.21 s longer.", why: "*Better* depends on what matters. The text shows the advantage, the price, and the reason for the choice." },
      ],
    },
    {
      title: "A peer review comment",
      context: "Tala reviews the design chapter of another team. The other team must submit in five days.",
      weak: `Hi, I read your chapter. Honestly it is not clear and there is many mistakes in English. You didn't explain the diagram good. The tables also. You must rewrite all the chapter again. Good luck.`,
      strong: `Hi team, your reasons for choosing a local database in Section 3.1 are easy to follow. Three changes would help most:

1. **Section 3.2, Figure 5:** I cannot tell what the dashed arrows mean. Please add a legend or explain them in the text.
2. **Section 3.3, Table 2:** The columns "Time" and "Size" have no units.
3. **Section 3.4, first paragraph:** "It sends it to it" has three possible meanings. Please repeat the names of the modules.

I marked small grammar errors in the PDF. I am happy to read the chapter again on Sunday.`,
      edits: [
        { reason: "Tone", before: "Honestly it is not clear", after: "your reasons for choosing a local database in Section 3.1 are easy to follow", why: "One specific strength tells the team what to keep, and makes the rest easier to accept." },
        { reason: "Clarity", before: "You didn't explain the diagram good.", after: "I cannot tell what the dashed arrows mean.", why: "The comment names the figure and the exact detail. It speaks about the reader's problem, not about the writer. (Grammar: *explain it well*.)" },
        { reason: "Accuracy", before: "The tables also.", after: "The columns \"Time\" and \"Size\" have no units.", why: "The team can correct this in one minute, because the problem has a place and a name." },
        { reason: "Evidence", before: "there is many mistakes in English", after: "\"It sends it to it\" has three possible meanings.", why: "An example from the text shows the kind of problem. General blame does not." },
        { reason: "Tone", before: "You must rewrite all the chapter again.", after: "I am happy to read the chapter again on Sunday.", why: "Five days are left. Three clear changes and an offer help more than an order to start again." },
      ],
    },
  ],
  model: {
    title: "One page of an evaluation chapter",
    intro: "This sample page has a figure, a table, an equation, and a code listing, each one with a number, a caption or label, and a mention in the text. The data were made up for this sample.",
    parts: [
      {
        label: "Section opening",
        text: `**4.3 Accuracy of the Arrival Time**

This section tests Objective 3: the predicted arrival time shall have a mean error of at most 2 minutes. Section 4.3.1 explains the calculation, and Section 4.3.2 gives the results.`,
        note: "The reader learns the objective and the map of the section in two sentences. The section numbers are cross references, not typed numbers.",
      },
      {
        label: "Figure with caption",
        text: `**4.3.1 Calculation**

Figure 11 shows the path of the data. The bus sends its position every 15 seconds. The server calculates the arrival time, so the phone only displays it.

\`Bus unit (GPS) → Server → Passenger's phone\`

\`Server → Database\`

**Figure 11. Path of a bus position from the bus to the passenger's phone**`,
        note: "The text mentions the figure first and says what to notice. The caption is below the figure and makes sense alone.",
      },
      {
        label: "Code listing",
        text: `Listing 3 shows the calculation. If the bus is almost standing, the function gives no time, because a division by a very small speed would give a wrong and very large value.

\`def arrival_minutes(distance_m, speed_kmh):\`
\`    if speed_kmh < 3:  # the bus is standing\`
\`        return None\`
\`    return distance_m / (speed_kmh * 1000 / 60)\`

**Listing 3. Calculation of the arrival time in minutes**`,
        note: "Four lines of code that carry one idea, and a sentence that explains the difficult line. The rest of the program is in the repository.",
      },
      {
        label: "Equation",
        text: `We measured the quality of the prediction with the mean absolute error:

E = (1/n) × Σ |pᵢ − mᵢ|   (4)

where E is the mean absolute error in minutes, n is the number of stops, pᵢ is the predicted time, and mᵢ is the measured time for stop i.`,
        note: "The equation has a number, and every symbol is explained with its unit. The next paragraph can refer to it as (4).",
      },
      {
        label: "Table with caption",
        text: `**4.3.2 Results**

Table 7 compares the predicted and the measured times for one trip from the main gate.

**Table 7. Predicted and measured arrival times at five stops**

| Stop | Predicted (min) | Measured (min) | Error (min) |
| --- | --- | --- | --- |
| Library | 4.0 | 4.5 | 0.5 |
| Engineering | 9.0 | 8.5 | 0.5 |
| Sports hall | 13.0 | 14.5 | 1.5 |
| Dormitories | 18.0 | 20.0 | 2.0 |
| City center | 26.0 | 29.5 | 3.5 |`,
        note: "The caption stands above the table. Units are in the heading, and every value has one decimal.",
      },
      {
        label: "Text that uses the visuals",
        text: `With (4), the mean absolute error of this trip is 1.6 minutes, which meets Objective 3. However, Table 7 also shows that the error grows with the distance. It is 0.5 minutes at the first stop and 3.5 minutes at the last one. Passengers in the city center should therefore see a range, such as "26 to 30 minutes", and not one exact number.`,
        note: "The paragraph does not repeat the table. It gives the main value, a pattern, and a consequence. Check: (0.5 + 0.5 + 1.5 + 2.0 + 3.5) / 5 = 1.6.",
      },
      {
        label: "Link to the appendix",
        text: `This test covers one trip on one day. Appendix C contains the data of nine more trips. Their mean errors are between 1.2 and 1.9 minutes.`,
        note: "The appendix is mentioned with its letter and its content. The reader knows why it exists and can still continue without it.",
      },
    ],
  },
  activity: [
    "**Prepare (3 min).** Bring at least three printed or PDF pages of your report, with one figure or table. Exchange them with another group.",
    "**Pass 1, structure (7 min).** Read only the headings, captions, and first sentences. Write down the question that these pages answer. If you cannot, tell the writers.",
    "**Pass 2, evidence (10 min).** For each figure, table, equation, and listing, check four things: number, caption, mention in the text, and message. Mark each missing item with F, T, E, or L.",
    "**Pass 3, sentences (8 min).** Choose one page. Underline every sentence of more than 25 words and every term that changes its name.",
    "**Write (7 min).** Give one strength and three comments. Each comment has a place, a problem, and a suggestion.",
    "**Answer (5 min).** The writers read the comments and say only \"We will change this\" or \"Could you explain this?\". Defending the text is not allowed.",
  ],
  drills: [
    {
      kind: "spot",
      prompt: "One of these captions does not help the reader. Which one?",
      parts: ["Table 2. Cost of the parts for one bus unit (shekels)", "Figure 4. Passenger screen with the nearest stop marked in green", "Figure 5. Image 2 final new", "Listing 1. Function that removes repeated positions"],
      wrong: 2,
      fixed: "Figure 5. Bus unit in its plastic case, seen from above",
      why: "The caption is a file name. A caption must say what the reader sees.",
    },
    {
      kind: "spot",
      prompt: "Which sentence will be wrong when a new figure is added or the page layout changes?",
      parts: ["Table 3 lists the test devices.", "The chart on the next page shows the errors.", "Appendix A contains the questions.", "As (2) shows, the time depends on the speed."],
      wrong: 1,
      fixed: "Figure 6 shows the errors.",
      why: "*On the next page* describes a position that can change. A cross reference with a number is updated by the software.",
    },
    {
      kind: "rewrite",
      prompt: "Write a caption for a bar chart. It shows how many support requests a help desk received on each day of one week in May. Start with \"Figure 2.\" Use at most 18 words.",
      weak: "Figure 2. Here you can see a very important chart that is about the requests.",
      model: "Figure 2. Number of support requests on each day of the first week of May",
      points: ["Starts with the number of the figure", "Says what is counted: support requests", "Says for which period: each day of one week in May", "Has no *here you can see*"],
      maxWords: 18,
      avoid: ["here you can see", "important", "chart"],
      include: ["Figure 2.", "requests", "May"],
    },
    {
      kind: "rewrite",
      prompt: "Turn this into a peer review comment with a place, a problem, and a suggestion. The table is Table 5 in Section 4.1, and it has no units. Use at most 25 words.",
      weak: "Your table is very bad and nobody can understand anything from it.",
      model: "Section 4.1, Table 5: I cannot tell whether the times are seconds or minutes. Please add the unit to the column heading.",
      points: ["Names the section and the table", "Describes the problem of the reader", "Suggests one small change", "Does not judge the writer"],
      maxWords: 25,
      avoid: ["bad", "nobody", "anything"],
      include: ["Table 5", "unit"],
    },
    {
      kind: "match",
      prompt: "You have these materials for a report. Where does each one belong?",
      choices: ["Figure in the text", "Table in the text", "Code listing in the text", "Appendix"],
      items: [
        { text: "The exact costs of four parts that the reader should compare", answer: 1, why: "Exact values that are compared need rows and columns." },
        { text: "How the delay rises and falls during the day", answer: 0, why: "A trend is easier to see in a line chart than in a list of numbers." },
        { text: "The complete questionnaire with 24 questions", answer: 3, why: "It supports the report but would interrupt the reader for two pages." },
        { text: "Six lines that show how repeated messages are removed", answer: 2, why: "The lines are short and carry one idea that the text explains." },
        { text: "The raw data of 300 measurements", answer: 3, why: "The text needs only a summary. The full data allow another person to check it." },
        { text: "How four hardware modules are connected", answer: 0, why: "Connections are seen at once in a block diagram." },
      ],
    },
    {
      kind: "order",
      prompt: "Put the steps of a final revision in the order that saves the most time.",
      items: [
        "Check that every chapter of the template exists and is in the right place.",
        "Check that each figure and table is explained in the text.",
        "Correct grammar and shorten long sentences.",
        "Update the numbering, the cross references, and the contents page.",
        "Create the PDF and look at every page.",
      ],
      why: "Work from large to small. Update the numbering only when no text will move any more, and check the PDF last, because it is the file that you submit.",
    },
  ],
  check: {
    question: "On page 34 you write: \"As shown in the figure below, the delay is short.\" You then add a new figure on page 20. Which version stays correct and helps the reader most?",
    options: [
      "\"As shown in the figure above or below, the delay is short.\"",
      "\"As shown in the chart on page 34, the delay is short.\"",
      "\"Figure 9 shows that the delay stays below 6 s after 9:00.\"",
      "\"The delay is short, as everyone can see in the picture.\"",
    ],
    answer: 2,
    explanation: "A numbered cross reference is updated by the software, and the sentence says exactly what to notice. Positions such as *below* and page numbers typed by hand become wrong when the text moves.",
  },
  labs: [
    {
      id: "tw-13-lab1",
      title: "One page with a figure or table that works",
      scenario: "Choose one page of your senior project report that has at least one table, one figure or code listing, and one equation or calculation. Rewrite it so that each visual has a number, a caption, a mention, and a message. If you have no report yet, use data from a lab in another course. Describe a figure in words where the studio cannot show it.",
      requirements: [
        "Mention every visual in the text before it appears.",
        "Give each one a number and a caption that makes sense alone.",
        "Put the units in the table headings and use the same number of decimals in a column.",
        "Explain every symbol of the equation with its unit.",
        "Say in one or two sentences what each visual shows. Do not repeat all of its values.",
        "Check the arithmetic, and write the conclusion that the reader should remember.",
      ],
      template: "senior-project",
      minWords: 200,
      maxWords: 400,
      rubric: [
        { text: "Every visual has a number and a caption that can be understood alone.", points: 4, clo: "CSLO2" },
        { text: "Every visual is mentioned before it appears, with a number and not with *below*.", points: 4, clo: "CSLO2" },
        { text: "The table has units in the headings and consistent decimals.", points: 3, clo: "CSLO2" },
        { text: "The equation or calculation is complete, explained, and correct.", points: 3, clo: "CSLO2" },
        { text: "The text says what the visuals mean and does not only repeat values.", points: 4, clo: "CSLO2" },
        { text: "The language is clear, and terms are consistent.", points: 2, clo: "CSLO2" },
      ],
      model: `**4.2 Battery Life of the Window Sensor**

The sensor reports whether a window is open. Requirement NFR3 says that it shall work for at least 90 days on one battery. This section calculates the battery life for three report intervals and compares one of them with a test.

The sensor is active for 2 seconds in each interval and sleeps for the rest of the time. Its mean current is calculated with (5):

I = (120 × 2 + 0.1 × (T − 2)) / T   (5)

where I is the mean current in mA and T is the report interval in seconds. We measured a current of 120 mA when the sensor is active and 0.1 mA when it sleeps. The battery has a capacity of 2,000 mAh, so the battery life in hours is 2,000 / I.

Table 8 gives the results of the calculation.

**Table 8. Calculated battery life for three report intervals**

| Interval (s) | Mean current (mA) | Battery life (days) |
| --- | --- | --- |
| 60 | 4.10 | 20 |
| 300 | 0.90 | 93 |
| 600 | 0.50 | 167 |

As Table 8 shows, an interval of 60 seconds is far below the requirement of 90 days. An interval of 300 seconds reaches it, but only with a reserve of 3 days.

We tested the shortest interval with one sensor. It worked for 18 days, which is 10% less than the calculated 20 days. The cold nights during the test may explain the difference, because a battery gives less energy at low temperatures. If the same loss occurs with 300 seconds, the battery life is about 84 days, and the requirement is not met.

We therefore chose an interval of 600 seconds. Figure 12 shows the settings page, on which the user can select a shorter interval and sees the expected battery life for it.

**Figure 12. Settings page with the report interval and the expected battery life in days**

The user can therefore decide between faster reports and a longer battery life. With the standard setting, the sensor should meet NFR3 even if the real battery life is 10% shorter than the calculated one.`,
    },
    {
      id: "tw-13-lab2",
      title: "A peer review memo",
      scenario: "Read at least three pages of another team's report. Write a memo to the team with your review. The team has one week before the final submission, so it needs the most important changes first.",
      requirements: [
        "Use memo headings: To, From, Date, Subject.",
        "Say which pages or sections you read, and give a summary in one or two sentences.",
        "Name one specific strength.",
        "Give 4 to 6 comments, sorted by importance. Each has a place, a problem, and a suggestion.",
        "Ask at least one real question.",
        "Do not write about the writers. Write about the text.",
      ],
      template: "memo",
      minWords: 180,
      maxWords: 350,
      rubric: [
        { text: "The memo has complete headings and a subject line that names the document.", points: 2, clo: "CSLO1" },
        { text: "The summary and the specific strength show that the pages were really read.", points: 3, clo: "CSLO2" },
        { text: "Every comment has a place, a problem, and a suggestion that can be used.", points: 6, clo: "CSLO2" },
        { text: "The comments are sorted from the most important to the smallest.", points: 3, clo: "CSLO2" },
        { text: "The comments deal with structure and evidence, not only with grammar.", points: 3, clo: "CSLO2" },
        { text: "The tone is polite and speaks about the text.", points: 3, clo: "CSLO1" },
      ],
      model: `**MEMO**

**To:** Team 4 (Parcel Locker project)

**From:** Jana, Team 7

**Date:** 9 May 2027

**Subject:** Review of Chapter 5, "Testing", pages 38 to 44

I read Chapter 5 of your report. The chapter shows that the locker opens reliably with a code from a phone, but some results cannot be checked yet. The changes below should take less than one day.

**What works well**

Table 9 connects each test with a requirement number. I found every requirement from Chapter 3 in one minute.

**Suggested changes, most important first**

1. **Section 5.2, first paragraph:** The text says that the locker opened "almost always". I cannot compare this with requirement NFR2, which asks for 99%. Please give the number of attempts and the number of failures.
2. **Section 5.3:** Requirement FR6 (open the locker without electricity) has no test. If you did not test it, please say so and explain why.
3. **Figure 14:** The text never mentions this figure, and the labels on the axes are too small to read on paper. Please add a sentence that says what to notice, and make the labels larger.
4. **Table 10:** One row is in seconds and the others are in milliseconds. One unit in the heading would make the comparison easier.
5. **Section 5.4:** The sentence "This proves that the system is secure" is stronger than the test, which tried 200 random codes. "No random code opened the locker in 200 attempts" fits the evidence.
6. **Whole chapter:** The same part is called *door*, *box*, and *cell*. Please choose one name.

**One question**

Did the same person test all lockers? If not, a short note about how you compared the results would help the reader.

I marked small spelling errors in the PDF. If a comment is not clear, please write to me at jana@example.com. I can also read the new version on 13 May.`,
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "Which sentence introduces a figure best?",
      options: [
        "The next figure is about the memory of the program.",
        "Figure 8 shows that memory use doubles after 30 minutes.",
        "Look at the figure to understand the memory results.",
        "A figure of the memory was created and added here.",
      ],
      answer: 1,
      explanation: "It uses the number of the figure and tells the reader what to notice. The other sentences only say that a figure exists.",
    },
    {
      kind: "mcq",
      prompt: "A table has the cells \"12 ms\", \"0.03 s\", and \"41\" in one column named \"Time\". What is the best correction?",
      options: [
        "Add a color to the slowest value so that it is easy to find",
        "Write the unit after each number and leave the heading",
        "Move the table to the appendix and describe it in the text",
        "Use \"Time (ms)\" as the heading and write 12, 30, and 41",
      ],
      answer: 3,
      explanation: "One column needs one unit, and the heading is the right place for it. The writer must also check that 41 is really in milliseconds. A color or a new place does not make the values comparable.",
    },
    {
      kind: "mcq",
      prompt: "Which peer review comment is the most useful for a team that submits tomorrow?",
      options: [
        "Section 2.4: source [6] is not in your reference list. Please add it.",
        "The report is nice, and I can see that you worked hard on it.",
        "Your literature review is weak. You should do more research.",
        "I would use another font, because this one is a little boring.",
      ],
      answer: 0,
      explanation: "It names the place, the problem, and the change, and it can be done in minutes. Praise alone gives no work to do, \"more research\" is too general for one day, and the font is a matter of taste or of the template.",
    },
    {
      kind: "mcq",
      prompt: "Your department's template puts figure captions **above** the figures. A guide on the internet puts them below. What do you do?",
      options: [
        "Follow the guide, because it is used in more countries",
        "Use both positions, so that every examiner is satisfied",
        "Follow the template of the department in the whole report",
        "Leave out the captions and explain the figures in the text",
      ],
      answer: 2,
      explanation: "Conventions differ. The department that receives your report defines the rules for it. The most important point is to use one form everywhere.",
    },
    {
      kind: "tf",
      prompt: "It is best to correct grammar and spelling first, before you check whether chapters or paragraphs should be moved or removed.",
      answer: false,
      explanation: "False. You may correct sentences that you later delete. Check the structure first, then the evidence, then the sentences.",
    },
    {
      kind: "short",
      prompt: "A report page contains a screenshot with the caption \"Figure 1\", and the text says: \"We can see the interface.\" Name the **problems** and explain how you would correct the caption and the text.",
      modelAnswer: "The caption has a number but does not say what the figure shows. I would write: \"Figure 1. Order screen with the list of open orders and the total price.\" The text does not mention the number of the figure and does not say what the reader should notice. I would write before the figure: \"Figure 1 shows the order screen. The waiter sees all open orders on the left and can close an order with one button.\" I would also crop the screenshot, so that it shows only the part I discuss and its text is large enough to read.",
      rubric: [
        "The caption must describe what the figure shows",
        "The text must refer to the figure by its number",
        "The text must say what to notice or what the figure means",
        "Gives a concrete corrected caption or sentence",
      ],
    },
    {
      kind: "order",
      prompt: "A page of a report contains a table. Put its parts in the usual order.",
      items: [
        "We measured the range of three routers. Table 5 gives the results.",
        "Table 5. Range of three routers in the same building",
        "Heading row: Router, Range (m)",
        "Data rows: A, 24; B, 41; C, 30",
        "Router B covers the longest distance, so we use it in the final design.",
      ],
      explanation: "First the text mentions the table. The caption stands above the table, then come the heading row and the data. The interpretation follows after the reader has seen the values.",
    },
    {
      kind: "bugfix",
      prompt: "This text stands under an equation in a report. What is its **main** weakness?",
      lang: "prose",
      buggyCode: "C = n × (s + h)   (3)\n\nThe equation above is very important in our project, and we used it to know the capacity.",
      fixedCode: "C = n × (s + h)   (3)\n\nwhere C is the storage per day in megabytes, n is the number of photos per day, s is the size of one photo, and h is the size of its description, both in megabytes. With n = 400, s = 2.4, and h = 0.1, (3) gives C = 1,000 MB per day.",
      options: [
        "The equation should be a picture, so that the symbols are larger.",
        "The equation should not have a number, because it is short.",
        "The text should not mention the project next to an equation.",
        "The symbols and units are not explained, so nobody can use it.",
      ],
      answer: 3,
      explanation: "The reader cannot know what C, n, s, and h mean. The improved text explains each symbol with its unit and shows one calculation: 400 × 2.5 = 1,000 MB. The number (3) is right and lets the text refer to the equation.",
    },
  ],
};

export default lesson;
