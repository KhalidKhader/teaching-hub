import type { TwLesson } from "../../types/content";

const lesson: TwLesson = {
  id: "tw-01",
  number: 1,
  title: "What Is Technical Writing?",
  subtitle: "Readers, purpose, document types and the duty to be accurate",
  weeks: "Week 1",
  clos: { official: ["CSLO1"], practiced: [] },
  objectives: [
    "Define technical writing and tell it apart from an **essay** and from **marketing** text.",
    "Describe the **reader** of a document: what they know, what they need, and what they will do next.",
    "State the **purpose** of a document in one sentence before you write it.",
    "Choose the right **type of document** for a common situation in an IT job.",
    "Recognize claims that are exaggerated, unmeasured or misleading, and correct them.",
  ],
  concepts: [
    {
      title: "Writing that helps someone act",
      body: `**Technical writing** gives a specific reader the information they need to **do** something, **decide** something, or **understand** how something works.

You already read it every day:

- the error message that tells you which file is missing
- the README that explains how to install a library
- the lab sheet that lists the steps of an experiment

You will also write it every day. Developers write tickets, commit messages, emails, reports and documentation, often for people who will never see their code.`,
      callout: { tone: "tip", text: "Test for any technical text: after reading it, can the reader do the next step **without asking you**?" },
    },
    {
      title: "Not an essay, not an advertisement",
      body: `The topic can be the same. The job of the text is different.

| | Essay | Marketing | Technical |
| --- | --- | --- | --- |
| **Goal** | discuss an idea | make people want it | help people use or judge it |
| **Reader** | a teacher | a possible customer | a person with a task |
| **Opening** | a general introduction | a promise | the main point |
| **Language** | varied, personal | emotional | exact, plain |
| **Proof** | arguments | slogans, praise | numbers, tests, sources |

Your school essays began with a wide introduction. A technical text begins with the point, because its reader is busy.`,
    },
    {
      title: "One router, three texts",
      body: "The same device in three kinds of writing. Only the last one lets an engineer decide whether to buy it.",
      code: `ESSAY
The internet has changed the way families live. In the past, people
met in one room. Today, every person looks at a different screen.

MARKETING
Say goodbye to slow internet! Enjoy unbeatable speed in every corner
of your home.

TECHNICAL
The router supports Wi-Fi 6 on the 2.4 GHz and 5 GHz bands. It has
four Gigabit Ethernet ports. In our test, 30 laptops streamed video
at the same time for one hour, and no laptop lost its connection.`,
      lang: "prose",
      callout: { tone: "info", text: "Marketing text is not bad writing. It is the wrong tool when the reader needs facts." },
    },
    {
      title: "Know your reader",
      body: `Answer four questions before you write.

1. **Who** will read this? One person, a team, the public?
2. **What do they know?** Can you write "endpoint" without explaining it?
3. **What do they need?** A decision, a fix, a number, a set of steps?
4. **How will they read?** On a phone, in a meeting, during a system failure?

| Reader | Usually needs |
| --- | --- |
| Developer | cause, code, exact error |
| Manager | effect, cost, date, decision |
| Customer | what to do now |
| Support technician | symptoms, steps, who to call |`,
      callout: { tone: "warn", text: "\"Everyone\" is not a reader. If you have two very different readers, write two sections or two documents." },
    },
    {
      title: "Write the purpose first",
      body: `Complete this sentence before you open a new document:

**After reading this, [the reader] can [do or decide something].**

- Weak: "This document is about the printer."
- Strong: "After reading this, a new assistant can replace the toner of the lab printer in five minutes."

The strong purpose tells you what to include (the steps, the type of toner) and what to leave out (the history of the printer).`,
      callout: { tone: "tip", text: "If you cannot finish the sentence, you are not ready to write. Ask the person who requested the document what they will do with it." },
    },
    {
      title: "Documents you will write at work",
      body: `Each type answers one main question.

| Document | Usual reader | Question it answers |
| --- | --- | --- |
| Email | a colleague or client | What do you need from me? |
| Memo | people in your organization | What is changing for us? |
| README | a developer | How do I run this? |
| Bug report | the developer who will fix it | How do I see the problem? |
| User guide | a user | How do I do this task? |
| Report | a manager or supervisor | What did you do and find? |
| Proposal | a person who can say yes | Why should we approve this? |
| CV | a recruiter | Can this person do the job? |

You will practise most of these in this course.`,
    },
    {
      title: "Accuracy is part of your job",
      body: `People act on what you write. A wrong unit or a hidden failure can cost money, data or safety.

- **Separate fact from guess.** "The disk is full" and "The disk is probably full" are different messages.
- **Say how you know.** "In 20 test runs" is stronger than "always".
- **Report bad results too.** If 3 of 40 tests failed, write that 3 of 40 failed.
- **Do not hide a risk** in a footnote or in vague words.
- **Give credit** for text, code and data that are not yours. Week 3 shows how.`,
      code: `Misleading:  The backup system was tested successfully.
Honest:      We restored 5 of the 6 test databases. The sixth restore
             failed because its backup file was incomplete.`,
      lang: "prose",
    },
    {
      title: "Five minutes of planning",
      body: `Write five short lines before the first draft. They save time later.

1. **Reader:** who, and what they know
2. **Purpose:** what they can do after reading
3. **Main point:** the one sentence they must remember
4. **Content:** three to five points that support it
5. **Form:** type of document, length, deadline`,
      code: `Reader:     lab assistants; they know Windows, not Linux
Purpose:    they can restart the print server alone
Main point: restart the "cups" service, not the whole machine
Content:    when to do it, 4 steps, how to check, who to call
Form:       one printed page next to the server`,
      lang: "prose",
    },
  ],
  visual: {
    kind: "audience",
    fact: "On 3 March, the team added an index on the student_id and semester columns of the enrollments table. The query behind the \"My courses\" page now takes 40 ms. Before, it took 6.2 s.",
    versions: [
      {
        reader: "A developer on the same team",
        needs: "The exact change, so they can review it and use the same idea in other queries.",
        text: "I added a composite index on enrollments (student_id, semester). The \"My courses\" query no longer scans the whole table, and its time fell from 6.2 s to 40 ms on the production data. If you filter by semester only, this index will not help you much: student_id should be in the condition too.",
      },
      {
        reader: "The database administrator",
        needs: "The effect on the server, and how to undo the change.",
        text: "On 3 March we created one index, idx_enroll_student_sem, on the enrollments table. Expect slightly slower inserts and some extra disk space. To undo the change, drop the index. No data and no table structure were changed.",
      },
      {
        reader: "The help desk",
        needs: "What to tell students who call, and when to pass a problem on.",
        text: "The slow \"My courses\" page was fixed on 3 March. It should now open in about one second. If a student still waits longer than five seconds, ask for the time and the browser, and open a ticket for the web team.",
      },
      {
        reader: "A student",
        needs: "To know that the page works. The cause is not useful to them.",
        text: "The \"My courses\" page is now much faster. You do not need to change anything. If the page is still slow for you, please contact the help desk.",
      },
      {
        reader: "The IT manager",
        needs: "The effect on users, the cost, and whether there is a decision to make.",
        text: "The \"My courses\" page was the most common complaint during registration. We fixed the cause on 3 March: a database search that took 6.2 seconds now takes 0.04 seconds. The fix needed no new hardware. No action is needed from you.",
      },
    ],
  },
  visualIntro: "One technical fact, five readers. Read the fact first and say what you would tell each reader. Then open the version. Which details disappear, and which new ones appear?",
  rewrites: [
    {
      title: "From essay opening to technical opening",
      context: "A student writes the first lines of a help page for the course project. The readers are classmates who have never used Git.",
      weak: "In our modern life, technology became very important and everybody use it every day. One of the most important things in technology is Git, which is a great tool that make the life of programmers easy. In this page I will talk about Git and its benefits.",
      strong: "Git records every saved version of your project, so your team can see who changed each file and return to an earlier version. This page explains the four commands you need for the course project: `clone`, `add`, `commit` and `push`. You need 15 minutes and a GitHub account.",
      edits: [
        { reason: "Structure", before: "In our modern life, technology became very important and everybody use it every day.", after: "Git records every saved version of your project", why: "The general introduction is true of any topic, so it tells the reader nothing. Start with the subject of the page." },
        { reason: "Clarity", before: "a great tool that make the life of programmers easy", after: "your team can see who changed each file and return to an earlier version", why: "\"Great\" and \"easy\" are opinions. The strong version says what the tool does, and the reader can judge." },
        { reason: "Audience", before: "I will talk about Git and its benefits", after: "the four commands you need for the course project", why: "Classmates need to finish a task. They did not ask for a list of benefits." },
        { reason: "Clarity", before: "In this page", after: "You need 15 minutes and a GitHub account.", why: "Readers of instructions want to know the time and the requirements before they start." },
        { reason: "Grammar", before: "everybody use it", after: "your team can see", why: "\"Everybody\" is singular: \"everybody uses\". The new sentence removes the problem completely." },
      ],
    },
    {
      title: "From advertisement to facts for a decision",
      context: "A support engineer recommends a backup program to the owner of a small clinic, who must decide this week. The product name is fictional.",
      weak: "SafeCopy is the best backup solution in the market! It is super fast and 100% secure, and it will protect all your files forever. The price is very cheap. You will not regret it!",
      strong: "I recommend SafeCopy for the clinic's three computers. It copies changed files to an encrypted external disk every night at 22:00. In my test on one computer, the first backup of 80 GB took 55 minutes and later backups took under 5 minutes. The license costs $60 per year for three computers. SafeCopy does not protect files that change after the nightly backup, so up to one day of work can be lost.",
      edits: [
        { reason: "Evidence", before: "super fast", after: "the first backup of 80 GB took 55 minutes and later backups took under 5 minutes", why: "A measured time can be checked and compared. \"Super fast\" cannot." },
        { reason: "Accuracy", before: "100% secure", after: "encrypted external disk", why: "No system is 100% secure. Name the protection that really exists." },
        { reason: "Accuracy", before: "it will protect all your files forever", after: "SafeCopy does not protect files that change after the nightly backup", why: "An honest limit helps the owner decide and protects you later." },
        { reason: "Clarity", before: "The price is very cheap.", after: "The license costs $60 per year for three computers.", why: "The owner decides what is cheap. Your job is to give the price." },
        { reason: "Audience", before: "the best backup solution in the market!", after: "I recommend SafeCopy for the clinic's three computers.", why: "The owner needs a recommendation for this clinic, not a claim about the whole market." },
      ],
    },
    {
      title: "From a story to instructions",
      context: "A lab assistant writes a note for lecturers who want to use the projector in the lab. They will read it while students wait.",
      weak: "When I want to use the projector I first open the device from the button and I wait, because it needs some time. Then the cable should be connected to the laptop, and if there is no picture it can be from the source so it must be changed from the remote.",
      strong: `**Show your laptop on the lab projector (2 minutes)**

1. Press the power button on the wall. Wait 30 seconds until the light stops flashing.
2. Connect the HDMI cable on the desk to your laptop.
3. If there is no picture, press **Source** on the remote until you see "HDMI 1".

Still no picture? Call the lab assistant at extension 000.`,
      edits: [
        { reason: "Audience", before: "When I want to use the projector I first", after: "Show your laptop on the lab projector (2 minutes)", why: "The text is about the reader's task, not about the writer's habit. The title names the task and the time." },
        { reason: "Clarity", before: "open the device from the button", after: "Press the power button on the wall.", why: "In English we \"turn on\" a device or \"press\" a button. \"Open the device\" means to take it apart." },
        { reason: "Accuracy", before: "it needs some time", after: "Wait 30 seconds until the light stops flashing.", why: "The reader needs to know how long to wait and what to look for." },
        { reason: "Clarity", before: "the cable should be connected", after: "Connect the HDMI cable on the desk", why: "A command tells the reader who does the action. It also says which cable, and where it is." },
        { reason: "Structure", before: "if there is no picture it can be from the source so it must be changed from the remote", after: "If there is no picture, press", why: "Put the condition first and the action second. A numbered step is easy to find again." },
      ],
    },
  ],
  model: {
    title: "A one-page user guide: connect to the lab server",
    intro: "This guide is for second-year students who have never used SSH. Read it once as a student. Then open the notes and see what each part does for the reader. The server name and contact are fictional.",
    parts: [
      { label: "Title", text: "**Connect to the Lab Server from Your Own Laptop**", note: "The title names the task and the situation. \"SSH\" alone would mean nothing to a new student." },
      { label: "Purpose and reader", text: "This guide shows second-year students how to open a command line on the lab server with SSH (Secure Shell). You need about five minutes the first time.", note: "Two sentences: who should read, what they will be able to do, and how long it takes. The abbreviation is explained at its first use." },
      {
        label: "Before you start",
        text: `You need:

- your student username, for example \`s2025001\`
- the lab password that you received by email
- an internet connection`,
        note: "Requirements come before the steps. Nobody should discover at step 3 that a password is missing.",
      },
      {
        label: "Steps",
        text: `1. Open a terminal. On Windows, open **PowerShell**. On macOS or Linux, open **Terminal**.
2. Type \`ssh s2025001@lab.example.com\` and press **Enter**. Use your own username.
3. The first time only, the computer asks whether you trust the server. Compare the code (fingerprint) on the screen with the code in your welcome email. If they are the same, type \`yes\`. If they differ, type \`no\` and contact the lab team.
4. Type your lab password and press **Enter**. The screen shows nothing while you type. This is normal.`,
        note: "One main action per step, in the order the reader does it, with command verbs. The text warns about the empty password line exactly where the reader would worry.",
      },
      { label: "Expected result", text: "You see a welcome message and a line that ends with `$`. You can now type Linux commands. To leave the server, type `exit`.", note: "The reader can check their own success. Good instructions always say how the end looks." },
      {
        label: "If something goes wrong",
        text: `| You see | Do this |
| --- | --- |
| \`Permission denied\` | Check your username, then type the password again slowly. |
| \`Connection timed out\` | Check your internet connection. Some networks block SSH, so try another network. |
| \`ssh: command not found\` | Your computer has no SSH program. Ask the lab team for help. |`,
        note: "The left column uses the exact words on the screen, because the reader will look for them. The right column gives an action, not an explanation.",
      },
      { label: "Contact and date", text: "Questions? Write to lab-help@example.com and include the error message. This guide was last checked on 1 February 2027.", note: "It says what to include in the question, which saves one email. The date tells the reader whether they can still trust the guide." },
    ],
  },
  activity: [
    "**Collect (5 min).** In pairs, find three short texts on your phones: one advertisement for a device, one help page, and one error message. Write the reader and the purpose of each text.",
    "**Compare (5 min).** Read your advertisement aloud. Which claims can be measured? Replace one claim with a fact that a buyer could check.",
    "**Plan (5 min).** Choose a small task you know well, such as sharing a file or joining an online class. Write the five planning lines: reader, purpose, main point, content, form.",
    "**Write (10 min).** Write the instructions in at most six numbered steps. Start every step with a verb.",
    "**Test (5 min).** Give the steps to another pair. They do exactly what is written and nothing more. The writers watch and do not speak.",
    "**Fix (5 min).** Correct every place where your testers stopped or guessed. Share the most surprising problem with the class.",
  ],
  drills: [
    {
      kind: "match",
      prompt: "Decide where each sentence belongs.",
      choices: ["Essay", "Marketing", "Technical document"],
      items: [
        { text: "The battery lasts 9 hours when the screen brightness is 50%.", answer: 2, why: "It gives a measured value and the condition of the test." },
        { text: "Feel the freedom of all-day power!", answer: 1, why: "It sells a feeling and gives no fact that can be checked." },
        { text: "Perhaps our phones have made us forget how to be alone.", answer: 0, why: "It explores an idea and expresses a personal view." },
        { text: "Hold the power button for 10 seconds to restart the phone.", answer: 2, why: "It tells the reader exactly how to do a task." },
        { text: "Join thousands of happy customers today.", answer: 1, why: "It uses other people's happiness to push the reader to buy." },
        { text: "Every generation has feared its new machines, and ours is no different.", answer: 0, why: "It opens a discussion. No reader can act on it." },
      ],
    },
    {
      kind: "spot",
      prompt: "This line is from a data sheet for a USB drive. Which part does not belong in a technical text?",
      parts: ["The drive stores 128 GB,", "uses a USB 3.2 connection,", "gives you incredible speed,", "and weighs 9 grams."],
      wrong: 2,
      fixed: "reads files at up to 150 MB/s,",
      why: "The other parts can be checked. \"Incredible speed\" is praise. A data sheet needs the measured or rated speed.",
    },
    {
      kind: "rewrite",
      prompt: "Rewrite this message for a customer who cannot log in. The customer has no technical knowledge. Say what happened and what they should do now.",
      weak: "The auth service returned 503 because the connection pool was exhausted. We restarted the pods and the latency is back to normal.",
      model: "You could not log in this morning because our login system was overloaded. We fixed the problem at 10:20. Please try again now. Your account and data were not affected.",
      points: ["Says what the customer could not do, in everyday words", "Says that the problem is fixed, with a time", "Tells the customer what to do now", "Answers the question they will worry about: is my data safe?"],
      maxWords: 40,
      avoid: ["503", "pool", "pods", "latency"],
      include: ["log in"],
    },
    {
      kind: "order",
      prompt: "Put these steps for restoring a deleted file into the right order.",
      items: [
        "Open the backup program.",
        "Choose the date of the backup that still contains the file.",
        "Select the file in the list for that date.",
        "Click \"Restore\" and choose a folder.",
        "Open the restored file to check that it is complete.",
      ],
      why: "Each step needs the result of the step before it: the list of files depends on the date, and you can check only a file that was restored. Good instructions end with a check.",
    },
    {
      kind: "spot",
      prompt: "A team tested a mobile app on four phones. Which part of the sentence claims more than the test can prove?",
      parts: ["We installed the app", "on four Android phones,", "opened every screen once,", "and found that it has no bugs."],
      wrong: 3,
      fixed: "and found no errors in this test.",
      why: "One short test on four phones cannot prove that there are no bugs. Report what you tested and what you found, and stop there.",
    },
    {
      kind: "rewrite",
      prompt: "Turn this topic into a purpose sentence. Use the form: \"After reading this, … can …\". Name one real reader and one task.",
      weak: "This document is about the password system.",
      model: "After reading this, a new employee can choose a strong password and reset it without calling the help desk.",
      points: ["Names a specific reader", "Names an action that the reader can do", "Leaves out background that does not help the task"],
      maxWords: 30,
      include: ["After reading this", "can"],
    },
  ],
  check: {
    question: "Your program lost some customer orders last night. Your manager asks for a short note before a meeting with the client. What should the first sentence say?",
    options: [
      "Which function failed, and the line number of the error",
      "How many orders were lost, and what is being done about it",
      "How important reliable systems are for modern businesses",
      "Which technologies the ordering system uses, and since when",
    ],
    answer: 1,
    explanation: "The manager must speak to the client, so they need the **effect** and the **action** first. The function and line number are useful to a developer. General sentences about reliable systems or the technologies in use help nobody in this meeting.",
  },
  labs: [
    {
      id: "tw-01-lab1",
      title: "One event, two readers",
      scenario: `You work in the IT team of a small public library. Here are the facts:

- On Tuesday, the online catalog was offline from 09:10 to 11:40.
- The disk of the database server was full. Old log files had used 180 GB.
- The team deleted the old log files and started the service again.
- No data was lost. 14 online book reservations failed and must be made again.
- From now on, log files older than 14 days are deleted every night.

Write **two short texts** about the same event: one for the library's visitors (for the website) and one for the technician who works next week's shift.`,
      requirements: [
        "Write two texts with two clear headings. Each text must make sense alone.",
        "Start each text with the sentence that its reader needs most.",
        "In the visitors' text, use no technical terms, and say clearly who must act and how.",
        "In the technician's text, give the cause, the fix, the prevention, and how to check for the problem again.",
        "Use only the facts above. If you add a detail, such as a contact address, make it clearly fictional.",
      ],
      template: "article",
      minWords: 150,
      maxWords: 280,
      rubric: [
        { text: "Each text opens with the information its reader needs most", points: 4, clo: "CSLO1" },
        { text: "The visitors' text has no technical terms and tells the affected people what to do", points: 4, clo: "CSLO1" },
        { text: "The technician's text gives cause, fix, prevention and a check", points: 4, clo: "CSLO1" },
        { text: "All times, numbers and facts match the scenario; nothing is hidden or exaggerated", points: 4, clo: "CSLO1" },
        { text: "Sentences are short and direct, with correct grammar and spelling", points: 2, clo: "CSLO1" },
        { text: "Headings, order and layout make each text easy to scan", points: 2, clo: "CSLO1" },
      ],
      model: `**For visitors: the online catalog is working again**

You can search the catalog and reserve books as usual. The catalog was offline on Tuesday from 09:10 to 11:40 because of a technical fault.

**Did you reserve a book on Tuesday morning?** Fourteen reservations did not go through. Please open "My reservations" and check that your book is in the list. If it is missing, reserve it again or ask at the front desk.

Your account and your other reservations were not affected. We are sorry for the trouble.

**For the next technician: full disk on the database server**

The catalog was down on Tuesday from 09:10 to 11:40 because the disk of the database server was full. Old log files had used 180 GB.

- **Fix:** we deleted the old log files and started the service again.
- **Damage:** no data was lost, but 14 reservations failed. Visitors have been asked to repeat them.
- **Prevention:** log files older than 14 days are now deleted every night.

**Please check on your shift:** look at the free disk space each morning. If it falls from one day to the next, check first that the nightly deletion ran. If a visitor reports a missing reservation from Tuesday, make it again at the desk.`,
    },
    {
      id: "tw-01-lab2",
      title: "A getting-started guide for a small program",
      scenario: `A classmate wants to run a small program that you wrote in another course. They will use their own laptop, and you will not be there to help.

Write a one-page guide. Choose any program you know: a calculator, a to-do list, a small game. If you have no program, use the example in the sample answer as a guide to the level of detail and invent your own.`,
      requirements: [
        "Say in one or two sentences what the program does and who the guide is for.",
        "List what the reader needs before they start, with version numbers where they matter.",
        "Give numbered steps. Start each step with a verb and put one main action in each step.",
        "Show what the reader sees when the program works.",
        "Describe at least two likely problems and their solutions.",
        "State one honest limit of the program.",
      ],
      template: "readme",
      minWords: 150,
      maxWords: 350,
      rubric: [
        { text: "The opening says what the program does and who the guide is for", points: 3, clo: "CSLO1" },
        { text: "Requirements are complete and come before the steps", points: 3, clo: "CSLO1" },
        { text: "Steps are numbered, in the right order, and start with verbs", points: 5, clo: "CSLO1" },
        { text: "The expected result lets the reader check their success", points: 3, clo: "CSLO1" },
        { text: "Two real problems have clear solutions, and one limit is stated honestly", points: 4, clo: "CSLO1" },
        { text: "Language is plain, correct and free of praise", points: 2, clo: "CSLO1" },
      ],
      model: `**Room Finder: getting started**

Room Finder is a small Python program that lists the empty classrooms at a given hour. This guide is for students who want to run it on their own laptop. No programming is needed.

**What you need**

- Windows, macOS or Linux
- Python 3.10 or newer
- the file \`roomfinder.zip\`

**Steps**

1. Extract \`roomfinder.zip\` to your desktop. You get a folder called \`roomfinder\`.
2. Open a terminal in that folder.
3. Type \`python roomfinder.py\` and press Enter.
4. Type a day, for example \`Sunday\`, and press Enter.
5. Type an hour from 8 to 16 and press Enter.

**What you should see**

The program prints one line for each empty room, for example \`Room 204 (40 seats)\`. Then it asks for another day. Press Enter without typing anything to stop.

**If something goes wrong**

- **"python: command not found":** try \`python3 roomfinder.py\`. If this also fails, install Python first.
- **"rooms.csv not found":** the terminal is in the wrong folder. Go to the \`roomfinder\` folder and repeat step 3.

**Limit**

Room Finder reads the timetable from the file \`rooms.csv\`. It does not know about changes that were made after the date at the top of that file.

Questions: Yousef Hamdan, yousef@example.com`,
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "Which sentence is the best **first** sentence for a page called \"Reset your email password\"?",
      options: [
        "Passwords have become an essential part of our daily digital lives.",
        "Our new and improved reset page is faster and easier than ever.",
        "You can reset your password in two minutes if you have your phone with you.",
        "The reset page was developed by the web team using a modern framework.",
      ],
      answer: 2,
      explanation: "The reader has a task. This sentence confirms that they are on the right page and says what they need. The others are an essay opening, an advertisement, and a fact for a different reader.",
    },
    {
      kind: "mcq",
      prompt: "A report says: \"The new server is much faster.\" Which change makes the sentence most useful to a manager who must approve the purchase?",
      options: [
        "The new server is extremely fast, and everyone in the team was impressed.",
        "The new server creates the monthly report in 4 minutes; the old one needs 35.",
        "The new server has a faster processor, faster memory and a faster disk than the server we use today.",
        "The new server is, in our opinion, faster than the old one in most cases.",
      ],
      answer: 1,
      explanation: "It compares old and new on a task the manager knows, with numbers. The other versions add feeling, repeat \"faster\", or add doubt.",
    },
    {
      kind: "mcq",
      prompt: "You must tell the whole company that the VPN will be off on Friday from 18:00 to 20:00. Which text fits the readers?",
      options: [
        "The IPsec gateway firmware will be upgraded, so all tunnels will drop on Friday.",
        "Some services may possibly be affected at the end of the week. Please be careful.",
        "We are proud to announce an exciting upgrade that will improve your experience.",
        "You cannot work from home on Friday from 18:00 to 20:00. Save your files before 18:00.",
      ],
      answer: 3,
      explanation: "It gives the effect, the time and the action in words that everybody knows. The text about the IPsec gateway is for network engineers. \"Some services may possibly be affected\" is too vague to act on. The \"exciting upgrade\" hides the interruption.",
    },
    {
      kind: "mcq",
      prompt: "Your group tested its app with 6 classmates, and 5 of them finished the task. Which sentence is honest and useful?",
      options: [
        "In a small test, 5 of 6 classmates finished the task without help.",
        "Testing proved that about 83% of all users can use the app easily.",
        "Almost everyone who has tried the app was able to use it perfectly.",
        "The app was tested with real users, and the test was a success.",
      ],
      answer: 0,
      explanation: "It gives the real numbers and says that the test was small. A percentage of \"all users\" claims too much from six people. \"Almost everyone\" and \"a success\" hide the person who did not finish.",
    },
    {
      kind: "tf",
      prompt: "A good technical text includes everything the writer knows about the subject.",
      answer: false,
      explanation: "It includes what **the reader needs** for their task. Extra information hides the important part and costs reading time.",
    },
    {
      kind: "short",
      prompt: "A classmate begins a guide called \"How to print in the lab\" with a paragraph about the history of printers. Explain why this is a problem, and write a better opening sentence.",
      modelAnswer: `The reader is a student who wants to print now. The history of printers does not help with that task, so it delays the information they need. The classmate wrote about the **topic** and forgot the **reader and purpose**.

Better: "To print in the lab, you need your student card and a PDF file. The steps take about two minutes."`,
      rubric: [
        "Identifies the reader as someone with a task: printing now (1 point)",
        "Explains that the history does not help the task and delays the useful information (1 point)",
        "Writes an opening that is directly about printing in the lab (1 point)",
        "The new opening contains something useful, such as a requirement, a time or the first step (1 point)",
      ],
    },
    {
      kind: "order",
      prompt: "You are asked to write a guide for new staff. Put these actions into a sensible order.",
      items: [
        "Find out who the readers are and what they must be able to do.",
        "Make a short list of the points that the guide must contain.",
        "Write the first draft from your list.",
        "Ask a new employee to follow the draft while you watch.",
        "Correct the steps where the employee had problems.",
        "Publish the guide with the date and a contact address.",
      ],
      explanation: "The reader decides the content, the content list guides the draft, and only a draft can be tested. You correct what the test shows, and you publish last.",
    },
    {
      kind: "bugfix",
      prompt: "This text is from the help page of an online shop. A customer wants to return a product. What is the **main** problem?",
      buggyCode: `Our return service is one of the best in the region, and we are always
proud of our customers' trust. Returns are handled by our professional
team with great care.`,
      fixedCode: `You can return a product within 14 days of delivery.

1. Open "My orders" and click "Return" next to the product.
2. Print the label and put it on the box.
3. Give the box to the delivery driver.

You receive your money within 5 working days.`,
      lang: "prose",
      options: [
        "The text is too short to be placed on a help page",
        "The text praises the company and gives no steps",
        "The text uses the passive voice in one sentence",
        "The text needs technical terms to look more professional",
      ],
      answer: 1,
      explanation: "The customer has a task, but the text is an advertisement. The improved version gives the condition, the steps and the result. The passive sentence is a small problem compared with the missing information.",
    },
  ],
};

export default lesson;
