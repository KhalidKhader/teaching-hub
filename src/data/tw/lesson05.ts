import type { TwLesson } from "../../types/content";

const lesson: TwLesson = {
  id: "tw-05",
  number: 5,
  title: "CV and Cover Letter",
  subtitle: "Your first CV: one page of evidence, and a letter that connects it to the job",
  weeks: "Week 5",
  clos: { official: ["CSLO1"], practiced: [] },
  objectives: [
    "Organize a **one-page CV** for a graduate with little work experience.",
    "Turn duties and adjectives into **evidence**: action, tool and result.",
    "Describe your skills honestly, at a level that you can defend in an interview.",
    "Decide which personal details to include for the country and the company.",
    "Write a **cover letter** that answers a specific job advertisement.",
  ],
  concepts: [
    {
      title: "What a CV is for",
      body: `A CV does not get you a job. It gets you an **interview**. The person who reads it may have a large pile of CVs and little time, so they scan before they read.

They look for quick answers:

- Can this person do the **main tasks** of the job?
- Where is the **proof**?
- When can they start, and how do I contact them?

A CV is a technical document. It has a reader, a purpose and facts. It is not the story of your life.`,
      callout: { tone: "tip", text: "Give your CV to a friend for 15 seconds, then take it away. Ask: \"What job do I want, and what am I good at?\" If they cannot answer, change the top third of the page." },
    },
    {
      title: "CV and cover letter: two jobs",
      body: `| | CV | Cover letter |
| --- | --- | --- |
| **Answers** | What have you done? | Why you, for this job, in this company? |
| **Form** | headings and short bullets | three or four paragraphs |
| **Style** | no "I", no full sentences needed | "I", full sentences |
| **Changes for each job** | order and emphasis | almost everything |
| **Length** | one page for a graduate | less than one page |

The letter should not repeat the CV. It chooses **two facts** from the CV and explains why they matter for this job.

In the United States, the short version is called a *résumé*, and *CV* often means a long academic document. In most other countries, *CV* is the normal word.`,
    },
    {
      title: "Order of sections for a new graduate",
      body: `Put your strongest evidence near the top. If you have no job experience, your **projects** are your experience.

1. **Name and contact**
2. **Profile:** two or three lines
3. **Education**
4. **Technical skills**
5. **Projects**
6. **Experience and training:** also part-time work and volunteering
7. **Languages, certificates, activities**

Inside a section, start with the **newest** entry. Write dates in the same form everywhere, for example "Feb. 2026 – Jun. 2026".

This order is common, not a law. If you have a relevant job, move "Experience" above "Projects".`,
      callout: { tone: "info", text: "Is a part-time job in a shop worth a line? Yes. It shows that you arrive on time and speak with customers. Keep it short." },
    },
    {
      title: "Bullets that prove something",
      body: `Use this pattern: **action verb + what + tool + result**.

| Weak | Strong |
| --- | --- |
| Worked on a hospital project | Built the booking page of a clinic system with React; 12 test users booked without help |
| Responsible for the database | Designed a MySQL database with 9 tables for patients, doctors and visits |
| Helped students | Taught weekly Java exercises to 20 first-year students for one semester |

- Past tense for finished work: *built, tested, designed*.
- Useful verbs: *automated, configured, documented, fixed, measured, reduced, repaired, wrote*.
- No number? Name the **scope**: how many screens, users, weeks or people.`,
      callout: { tone: "warn", text: "In a group project, write what **you** did. \"Team of 4; I wrote the payment part\" is honest and easy to discuss in an interview." },
    },
    {
      title: "Skills you can defend",
      body: `Every word in this section can become an interview question.

- **Group** your skills: languages, web, databases, tools.
- Put the skills from the job advertisement **first**, if you really have them.
- Show your level through your projects. A bar with "Java 85%" means nothing, because nobody knows what 100% is.
- Leave out what every graduate can do, such as "Internet" or "Windows".
- Do not list "leadership, creativity, hard work". Show them in a bullet.`,
      code: `WEAK
Skills: Java, C++, Python, C#, PHP, AI, networks, Word, hard worker

STRONG
Languages:  Java (three course projects), Python (basic scripts)
Databases:  MySQL, SQLite
Tools:      Git, Linux command line, Postman`,
      lang: "prose",
    },
    {
      title: "Personal details: rules differ",
      body: `| Detail | Advice |
| --- | --- |
| Name, phone, email, city | Always |
| GitHub or LinkedIn link | Yes, if the page is tidy and the link works |
| Average (GPA) | Your choice. Include it if it helps you or if the advertisement asks for it |
| Photo | Depends on the country. Common in many Arab countries, usually left out in the UK and the USA |
| Date of birth, marital status, religion | Not needed for the job. Many international companies prefer not to receive them |
| ID or passport number | Never in a CV |
| References | Not needed until the employer asks |

If you are not sure, read the advertisement and the company's website, or leave the detail out.`,
    },
    {
      title: "A cover letter in four paragraphs",
      body: `1. **Opening:** which job, where you saw it, and your strongest reason in one sentence
2. **Evidence:** one or two examples that match the **main requirements**
3. **Why this company:** one specific fact, not praise
4. **Closing:** when you can start, how to reach you, and thanks

Read the advertisement with a pen. Underline what they need. Each underlined word should find an answer in your letter or your CV.`,
      code: `Weak:   I am writing to apply for any suitable job in your
        respected company.
Strong: I am applying for the position of Junior Network Technician
        (reference NT-07). In my graduation project, I set up and
        documented a network with 3 routers and 24 computers.`,
      lang: "prose",
      callout: { tone: "tip", text: "Missing one requirement? Say what you have that is close, and what you are learning. Do not apologize for being new." },
    },
    {
      title: "Layout, file and final check",
      body: `Many companies store CVs in software that reads the text. Simple pages work best, for people and for software.

- One column, standard headings, one font, black text, clear space
- No text inside pictures; no icons instead of words
- Save as **PDF**, unless the advertisement asks for Word
- File name: \`Omar_Saleh_CV.pdf\`, not \`cv_final3.pdf\`

**Before you send it:**

1. Call the number and click every link.
2. Check the company name in the letter.
3. Ask someone with good English to read both documents.
4. Can you talk for two minutes about each line?`,
      callout: { tone: "warn", text: "An AI tool can check grammar. If it writes your CV, it may add skills that you do not have. You are the one who will sit in the interview." },
    },
  ],
  visual: {
    kind: "anatomy",
    document: "A one-page CV of an IT graduate",
    parts: [
      { name: "Name and contact", job: "Tells the reader who you are and how to reach you today.", example: "Rania Khalil · Jenin · 059-000-0000 · rania.khalil@example.com · github.com/example-rania", mistake: "The title \"Curriculum Vitae\" in large letters and the name in small letters. The page is obviously a CV. Your name is the title." },
      { name: "Profile", job: "Says in two or three lines what you are, what you can prove, and what you want.", example: "Computer Science graduate (June 2027) with two web projects in Java and React. Looking for a junior back-end position.", mistake: "\"Ambitious and hard-working person looking for a challenging position in a respected company.\" Anyone could write this, for any job." },
      { name: "Education", job: "Shows your degree, university and dates, newest first.", example: "BSc in Computer Science, Arab American University, 2023 – June 2027. Graduation project: a bus tracking app.", mistake: "Listing primary school, or writing only \"University\". Your degree and your graduation date are what the reader needs." },
      { name: "Technical skills", job: "Lets the reader compare you with the requirements in seconds.", example: "Languages: Java, JavaScript, SQL. Web: React, Spring Boot. Tools: Git, Docker (basic)", mistake: "Twenty technologies in one line, most of them seen once in a lecture. One simple interview question will show it." },
      { name: "Projects", job: "Proves the skills. For a graduate, this is the most important section.", example: "Bus Tracker (team of 3, 2027): wrote the server in Spring Boot; tested it with 200 simulated buses.", mistake: "Only the title: \"Bus Tracker app\". The reader does not know what it does, what you did, or which tools you used." },
      { name: "Experience and training", job: "Shows that you have worked with other people under real conditions.", example: "IT trainee, a local clinic, Jul. – Aug. 2026: installed 15 computers and wrote a two-page guide for the staff.", mistake: "Leaving the section out because the job \"was not in IT\", or calling two weeks of training \"IT specialist\"." },
      { name: "Languages", job: "Tells an international employer how you can communicate.", example: "Arabic: native. English: good (B2), comfortable with technical documents and meetings", mistake: "\"English: excellent\" in a CV with spelling mistakes. Use a level that you can show in the interview." },
      { name: "Certificates and activities", job: "Adds one or two facts that support your application.", example: "Volunteer, programming club, 2025 – 2026: prepared the tasks for a weekly training evening", mistake: "\"Hobbies: reading, traveling, football\". They take space and prove nothing, unless you organized or built something." },
      { name: "Layout and file", job: "Makes the page easy to scan and easy to find again.", example: "One page, one column, one font, PDF, file name Rania_Khalil_CV.pdf", mistake: "Colored side columns, skill bars and small gray text. They look modern but are hard to read, especially for software." },
    ],
  },
  visualIntro: "Here is the map of a graduate's CV. Click a part to see its job, an example and a common mistake. Which part of your own CV would be the weakest today?",
  rewrites: [
    {
      title: "The profile at the top of the CV",
      context: "A graduate applies for a junior position in software testing. The recruiter reads these lines first.",
      weak: "I am a very motivated and ambitious person with excellent communication skills and I can work under pressure. I am looking for a challenging job in a respected company where I can develop myself and get experience.",
      strong: "Information Technology graduate (June 2027) with a focus on software testing. Wrote 60 automated tests in Python for a course project and reported 14 errors, all with steps to repeat them. Looking for a junior tester position, available from July.",
      edits: [
        { reason: "Clarity", before: "a very motivated and ambitious person", after: "Information Technology graduate (June 2027) with a focus on software testing", why: "The first words now say what the person is. Every applicant is \"motivated\"." },
        { reason: "Evidence", before: "excellent communication skills", after: "reported 14 errors, all with steps to repeat them", why: "A clear error report **is** communication. The reader sees the skill and does not have to believe an adjective." },
        { reason: "Evidence", before: "I can work under pressure", after: "Wrote 60 automated tests in Python for a course project", why: "The general claim is replaced by a task that belongs to the job." },
        { reason: "Audience", before: "where I can develop myself and get experience", after: "available from July", why: "The original says what the company should give. The new version gives a fact that the company needs." },
        { reason: "Conciseness", before: "a challenging job in a respected company", after: "a junior tester position", why: "Name the job. \"Challenging\" and \"respected\" fit every advertisement and therefore say nothing." },
      ],
    },
    {
      title: "Project bullets",
      context: "The same project in two versions of a CV. The student worked in a team of three on a web application for a library.",
      weak: `**Library project**

- I made a website for library with my friends.
- I was responsible about the database.
- We used many technologies.
- The project was very good and the doctor liked it.`,
      strong: `**Library Loans**, web application, team of 3, Feb. – Jun. 2026

- Designed a PostgreSQL database with 8 tables for books, members and loans
- Wrote the loan rules in Java, with 35 unit tests
- Presented the system to 30 students and answered their questions
- Code and screenshots: github.com/example/library-loans`,
      edits: [
        { reason: "Structure", before: "Library project", after: "web application, team of 3, Feb. – Jun. 2026", why: "The title line now gives the type, the team and the dates, so the bullets can speak about your work." },
        { reason: "Grammar", before: "I was responsible about the database.", after: "Designed a PostgreSQL database with 8 tables", why: "English says \"responsible **for**\". A strong verb is better still: it says what you did, not what your duty was." },
        { reason: "Accuracy", before: "We used many technologies.", after: "Wrote the loan rules in Java, with 35 unit tests", why: "Name the technologies next to the work. The recruiter searches for exactly these words." },
        { reason: "Evidence", before: "the doctor liked it", after: "github.com/example/library-loans", why: "An opinion from the lecturer cannot be checked. A link can. (\"Doctor\" also means a physician to many readers. Write \"lecturer\".)" },
        { reason: "Clarity", before: "with my friends", after: "Presented the system to 30 students", why: "Classmates in a project are a **team**. The new bullet shows another skill that employers want." },
      ],
    },
    {
      title: "The first paragraph of a cover letter",
      context: "A company advertises for a junior web developer who knows React and can work with designers. The recruiter's name is in the advertisement.",
      weak: "Dear Sir, I saw your advertisement and I want to work in your great company. I am a fresh graduate and I do not have experience, but I am a fast learner and I promise I will do my best. Please give me a chance.",
      strong: `Dear Ms. Zahran,

I am applying for the position of Junior Web Developer (reference WD-12). For the last five months, I have worked with a design student on a React website for a sports club. The club's trainers have used it since March to publish their weekly timetable.`,
      edits: [
        { reason: "Audience", before: "Dear Sir,", after: "Dear Ms. Zahran,", why: "The name was in the advertisement. \"Dear Sir\" also ignores the possibility that the reader is a woman." },
        { reason: "Clarity", before: "I want to work in your great company", after: "I am applying for the position of Junior Web Developer (reference WD-12)", why: "A company may have five open positions. Say which one." },
        { reason: "Tone", before: "I do not have experience", after: "I have worked with a design student on a React website for a sports club", why: "Do not begin with what is missing. The project answers both requirements: React and work with designers." },
        { reason: "Evidence", before: "I am a fast learner", after: "The club's trainers have used it since March", why: "A product that people use is the best proof of learning." },
        { reason: "Tone", before: "Please give me a chance.", after: "to publish their weekly timetable", why: "Asking for a favor makes you look weak. A useful result makes the reader want to know more." },
      ],
    },
  ],
  model: {
    title: "A complete cover letter",
    intro: "Sami answers this advertisement: \"Junior Back-End Developer (reference BE-21). You know Java and SQL, write tests, and explain your work clearly. Experience with maps or location data is a plus.\" The company and all people are fictional.",
    parts: [
      {
        label: "Sender and date",
        text: `Sami Hijazi
Nablus · 059-000-0000 · sami.hijazi@example.com
3 June 2027`,
        note: "The same contact line as in the CV, so the two documents look like one application. If you send the letter as the text of an email, put these details in the signature.",
      },
      {
        label: "Subject and greeting",
        text: `**Application for Junior Back-End Developer (reference BE-21)**

Dear Ms. Shami,`,
        note: "The reference number helps a company with several open jobs. If the advertisement gives no name, write \"Dear Hiring Manager,\".",
      },
      { label: "Opening", text: "I am applying for the position of Junior Back-End Developer, which I found on your website. I will graduate in Computer Science in June, and my graduation project uses three things from your advertisement: Java, SQL and location data.", note: "Job, source and strongest reason in two sentences. The writer has clearly read the advertisement." },
      { label: "Evidence 1", text: "The project is a system that shows parents where the school bus is. I wrote the server in Java and designed the database. The positions of 40 simulated buses arrive every ten seconds, and the first version became slow after one hour. I moved old positions into a separate table, and the system then ran for a full day without problems.", note: "A small story: task, problem, action, result. It proves more than \"I am good at problem solving\", and it gives the interviewer an easy first question." },
      { label: "Evidence 2", text: "I like to make technical work easy to understand. I wrote 45 tests with names that describe the rules of the system. I also wrote a four-page guide, and a new team member used it to run the project on the first day.", note: "This paragraph answers two more requirements: tests and clear explanations. Each paragraph has one topic." },
      { label: "Why this company", text: "Your article about planning delivery routes in cities without exact street addresses interested me, because our project had the same difficulty. I would like to work on this kind of problem with an experienced team.", note: "One specific fact connects the company to the writer. Compare it with \"your company is one of the best in the region\"." },
      {
        label: "Closing",
        text: `My CV is attached, and the project is at github.com/example/bus-system. I can start on 1 July and would be happy to explain the project in an interview.

Thank you for your time.`,
        note: "It contains the practical information: attachment, link and start date. There is no \"I hope\" or \"please give me a chance\".",
      },
      {
        label: "Signature",
        text: `Kind regards,
Sami Hijazi`,
        note: "The full name, as in the CV and in the file name. The letter has about 230 words and fits on one page.",
      },
    ],
  },
  activity: [
    "**Collect evidence (5 min).** Write down everything you have built, repaired, taught or organized in the last three years. Include course projects and help for family businesses. Do not judge yet.",
    "**Three bullets (10 min).** Choose three items and write one bullet for each: action verb, what, tool, result or scope.",
    "**Interview (10 min).** In pairs, ask two questions about each bullet: \"How many?\" and \"What exactly did you do?\". Improve the bullet with the answers.",
    "**15-second test (5 min).** Exchange CV drafts or bullets with another pair. Look for 15 seconds, turn the page over, and say what you remember.",
    "**Match (5 min).** Read a real advertisement for a junior job together. Underline five requirements and decide which bullet answers each one.",
    "**Plan (5 min).** Write down one gap that you found, and one thing that you will do this month to close it.",
  ],
  drills: [
    {
      kind: "match",
      prompt: "In which section of a graduate's CV does each fact belong?",
      choices: ["Profile", "Technical skills", "Projects", "Experience and training"],
      items: [
        { text: "Repaired 25 printers during a two-month summer training", answer: 3, why: "It was training in a real workplace. Add the place and the dates." },
        { text: "Networks graduate looking for a junior support position", answer: 0, why: "It says who you are and which job you want." },
        { text: "Built a chat program in C# as part of a team of two", answer: 2, why: "It describes something you built and your team." },
        { text: "C#, SQL Server, Git, Wireshark", answer: 1, why: "It is a list of tools that a reader can compare with the advertisement." },
        { text: "Served customers in a phone shop on weekends, 2025 – 2026", answer: 3, why: "Work outside IT also counts. It shows contact with customers." },
      ],
    },
    {
      kind: "rewrite",
      prompt: "Turn this line into a CV bullet. Facts: the student wrote 12 lessons about Excel, taught them to 18 employees of a local charity, in summer 2026.",
      weak: "I was responsible for helping some people with computers.",
      model: "Wrote 12 Excel lessons and taught them to 18 employees of a local charity (summer 2026)",
      points: ["Starts with an action verb in the past tense", "Contains the numbers 12 and 18", "Has no \"I\" and no \"responsible for\""],
      maxWords: 20,
      avoid: ["responsible", "some people", "helping"],
      include: ["12", "18", "Excel"],
    },
    {
      kind: "spot",
      prompt: "Which part of this CV entry weakens it?",
      parts: ["IT trainee, city library, Jul. – Aug. 2026:", "installed Linux on 10 public computers,", "was a very active and helpful person,", "and wrote a one-page guide for visitors."],
      wrong: 2,
      fixed: "answered about 15 questions from visitors each day,",
      why: "The other parts are facts. \"Active and helpful\" is an opinion about yourself. Show it with an action.",
    },
    {
      kind: "order",
      prompt: "Put the paragraphs of this cover letter into the right order.",
      items: [
        "I am applying for the position of IT Support Trainee, which you advertised on 2 May.",
        "Last summer, I answered support calls in a hospital and closed about 20 tickets per week.",
        "This work also taught me to explain a problem without technical words, which your advertisement asks for.",
        "I read that you open two new branches this year, and I would like to help to prepare them.",
        "My CV is attached, and I can start on 1 August. Thank you for your time.",
      ],
      why: "Job, evidence, second evidence, this company, practical closing. \"This work\" must follow the sentence about the hospital.",
    },
    {
      kind: "rewrite",
      prompt: "Rewrite this opening sentence of a cover letter. The job is \"Junior Database Assistant\", and the writer built a database for a pharmacy with 5,000 products.",
      weak: "I am writing to you to apply for a suitable job because I am a hard worker.",
      model: "I am applying for the position of Junior Database Assistant. For a course project, I built a database that manages 5,000 products of a pharmacy.",
      points: ["Names the exact job", "Gives evidence in place of \"hard worker\"", "Is direct and confident"],
      maxWords: 30,
      avoid: ["hard worker", "suitable"],
      include: ["Junior Database Assistant", "5,000"],
    },
    {
      kind: "spot",
      prompt: "Which of these details should **never** be in a CV that you send by email?",
      parts: ["Phone: 059-000-0000", "City: Tulkarm", "Identity card number: 000000000", "Portfolio: github.com/example"],
      wrong: 2,
      fixed: "(Delete this line.)",
      why: "An identity number does not help to choose a candidate, and someone could misuse it. The employer can ask for it when you sign a contract.",
    },
  ],
  check: {
    question: "You apply for a job that asks for Python. You have used Python in one course only, and Java in four projects. What is the best way to write this?",
    options: [
      "\"Python (expert), Java (expert)\", because the company will teach you the rest",
      "\"Programming languages\", without names, so that nobody asks about Python",
      "\"Java (four projects), Python (one course, small data scripts)\"",
      "\"Java\", because skills with a low level always make a bad impression",
    ],
    answer: 2,
    explanation: "It is honest and still contains the required word. The four Java projects show that you can learn another language. A false \"expert\" fails at the first question, and leaving Python out hides something useful.",
  },
  labs: [
    {
      id: "tw-05-lab1",
      title: "Your first CV",
      scenario: `This is the course assignment for this week.

Create your own one-page CV for a real type of job that you would like after graduation: developer, tester, network technician, support, data analyst or similar.

Use your **real** education, projects and experience. For this exercise, replace your phone number and address with invented ones, especially if classmates will review the text. The sample answer shows the CV of an invented student.`,
      requirements: [
        "Write a profile of two or three lines that names your degree and the job you want.",
        "Give your education, newest first, with dates.",
        "Group your technical skills, and list only skills that you can explain.",
        "Describe at least two projects, each with your own role, the tools, and a result or scope.",
        "Add experience, training or volunteering, and languages with a realistic level.",
        "Start each bullet with an action verb. Do not use \"I\".",
        "Keep dates, punctuation and bullets in the same form everywhere.",
      ],
      template: "cv",
      minWords: 170,
      maxWords: 450,
      rubric: [
        { text: "The profile names the degree, the target job and one piece of evidence", points: 3, clo: "CSLO1" },
        { text: "All needed sections are present, in a good order, newest entry first", points: 3, clo: "CSLO1" },
        { text: "Projects show the student's own role, the tools and a result or scope", points: 5, clo: "CSLO1" },
        { text: "Skills are grouped, relevant and supported by projects or courses", points: 3, clo: "CSLO1" },
        { text: "Bullets start with action verbs and contain no empty adjectives", points: 3, clo: "CSLO1" },
        { text: "The form is consistent and easy to scan, and private data is left out", points: 1, clo: "CSLO1" },
        { text: "Spelling and grammar are correct", points: 2, clo: "CSLO1" },
      ],
      model: `**HAMZA ODEH**
Ramallah · 059-000-0000 · hamza.odeh@example.com · github.com/example-hamza

**Profile**

Computer Engineering student, graduating in June 2027, with practical experience in small networks and Linux servers. Looking for a position as a junior network technician.

**Education**

BSc in Computer Engineering, Arab American University, Oct. 2022 – Jun. 2027

- Graduation project: monitoring system for a school network
- Relevant courses: Computer Networks, Operating Systems, Network Security

**Technical skills**

- **Networks:** IP addressing, VLANs, routing between small networks, Wireshark
- **Systems:** Ubuntu Server, Windows 11, VirtualBox
- **Programming:** Python and Bash for small automation scripts
- **Tools:** Git, Cisco Packet Tracer

**Projects**

**School Network Monitor**, team of 2, Oct. 2026 – Jun. 2027

- Wrote a Python program that checks 30 devices every minute
- Built a page that shows each failed device in red within two minutes
- Documented the installation in a six-page guide

**Office Network Design**, individual course project, Mar. – May 2026

- Planned a network with 4 VLANs for an office of 50 people
- Tested the design in Packet Tracer and corrected two routing errors

**Experience and training**

**Network trainee**, a local internet provider, Jul. – Sep. 2026

- Installed routers in 40 homes together with a senior technician
- Recorded each visit in the ticket system

**Sales assistant (part-time)**, family electronics shop, 2023 – 2025

- Advised customers about routers and cables

**Languages**

- Arabic: native
- English: good (B2)

**Activities**

- Volunteer, university open day, 2025 and 2026: guided visitors through the networks lab`,
    },
    {
      id: "tw-05-lab2",
      title: "A cover letter for one advertisement",
      scenario: `Read this advertisement. The company is invented.

*"**Junior Data Analyst, reference DA-03.** Zad Delivery brings food from 80 restaurants to customers in three cities. You will prepare weekly reports about orders and delivery times, check data for errors, and explain your results to people without a technical background. You know SQL and Excel. Python is a plus. Send your CV and a cover letter to Nour Hamdan, jobs@example.com, by 20 May."*

Write the cover letter. Use your own projects and experience. If you want to apply for a different job, write a similar advertisement first and put its main points at the top of your letter in one line.`,
      requirements: [
        "Name the job and the reference number, and give your strongest reason in the first paragraph.",
        "Answer at least three points of the advertisement with evidence from your own work.",
        "Explain one example in detail: task, action, result.",
        "Write one or two sentences about this company that you could not send to another company.",
        "Be honest about a requirement that you do not fully meet.",
        "Close with your start date, the attachment and thanks. Stay on one page.",
      ],
      template: "cover-letter",
      minWords: 170,
      maxWords: 330,
      rubric: [
        { text: "The opening names the job and gives a strong, relevant reason", points: 3, clo: "CSLO1" },
        { text: "At least three requirements are answered with evidence", points: 5, clo: "CSLO1" },
        { text: "One example is told clearly with task, action and result", points: 3, clo: "CSLO1" },
        { text: "The part about the company is specific", points: 2, clo: "CSLO1" },
        { text: "The tone is confident, honest and polite; there is no begging and no empty praise", points: 3, clo: "CSLO1" },
        { text: "Greeting, closing and layout follow the conventions of a letter", points: 2, clo: "CSLO1" },
        { text: "Grammar and spelling are correct", points: 2, clo: "CSLO1" },
      ],
      model: `Hiba Mansour
Jenin · 059-000-0000 · hiba.mansour@example.com
10 May 2027

**Application for Junior Data Analyst (reference DA-03)**

Dear Nour Hamdan,

I am applying for the position of Junior Data Analyst. In my graduation project, I analyzed two years of sales data from a small bakery. The owner now uses the weekly report that I built from it.

The owner wanted to know why so much bread was left on some evenings. I collected 14,000 sales in a database, removed 300 double entries, and compared the days with SQL. The result was clear: on rainy days, the shop sold about a fifth less. I showed this in one Excel chart with a short explanation in plain Arabic. The owner now bakes less when rain is expected.

Your advertisement also asks for clear explanations. As a volunteer, I taught Excel to a group of ten adults who had never used it, so I have learned to avoid technical words. My Python is basic: I can read and clean data files with it, and I am taking an online course this month.

Your customers feel every late delivery directly. This is why I would enjoy working on your delivery times: a good report could show which hours or streets cause the delay.

My CV is attached. I finish my last exam on 10 June and can start on 15 June. I would be happy to show you the bakery report in an interview.

Thank you for your time.

Kind regards,
Hiba Mansour`,
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "Which bullet is the strongest for a graduate's CV?",
      options: [
        "Responsible for the login part of a university project",
        "Have excellent knowledge of security and all login methods",
        "Wrote the login module in Python and tested it with 25 cases",
        "Participated successfully in a very important security project",
      ],
      answer: 2,
      explanation: "It has an action verb, a specific piece of work, a tool and a number. The others describe a duty, an opinion or only participation.",
    },
    {
      kind: "mcq",
      prompt: "A student has no job experience but has three good course projects. How should the CV be organized?",
      options: [
        "Place the projects above \"Experience and training\", and describe each one with tools and results",
        "Write \"No experience\" under the heading \"Experience\", so that the CV is honest and complete",
        "Describe the course projects as jobs, with the university as the employer for each of them",
        "Fill the page with school certificates and hobbies, because projects are not real experience",
      ],
      answer: 0,
      explanation: "Projects are real evidence, so they deserve a high place. You should call them projects, because presenting them as jobs would be false. An empty section only draws attention to what is missing.",
    },
    {
      kind: "mcq",
      prompt: "Which sentence works best in a cover letter to a company that makes software for hospitals?",
      options: [
        "Your company is one of the leading companies, and it would be an honor to join it.",
        "I volunteered at a clinic, and I saw how much time nurses lose with paper forms.",
        "I have wanted to work in an office with modern computers since I was a child.",
        "As my CV shows, I studied at university, I have skills, and I speak two languages.",
      ],
      answer: 1,
      explanation: "It connects the writer's own experience to the work of this company. \"One of the leading companies\" fits any company, modern computers are about the writer's comfort, and \"as my CV shows\" only repeats the CV without details.",
    },
    {
      kind: "mcq",
      prompt: "An advertisement from a British company does not mention a photo. You usually have a photo on your CV. What is the best decision?",
      options: [
        "Send a photo in a separate file and explain why it is not in the CV",
        "Keep the photo, because a CV without a photo is incomplete everywhere",
        "Ask the company by email whether they would like to receive a photo",
        "Leave the photo out, because it is usually not expected in that country",
      ],
      answer: 3,
      explanation: "Conventions differ. In the UK, a photo is normally left out, so that the choice depends on skills. For a local company, a photo may be normal. When an advertisement gives instructions, follow them.",
    },
    {
      kind: "tf",
      prompt: "You should use the same cover letter for every company, because this shows that you are consistent.",
      answer: false,
      explanation: "A cover letter answers **one** advertisement. You can keep the structure and some sentences, but the evidence and the part about the company must fit the job.",
    },
    {
      kind: "short",
      prompt: "Improve this profile for a graduate who wants a job in web development, and explain two changes: \"I am a creative and responsible person who loves computers and I search for a good job.\" You may invent realistic facts.",
      modelAnswer: `**Improved:** "Software Engineering graduate (June 2027) with two web projects in React and Node.js, including an online menu used by a local café. Looking for a junior front-end position."

**Changes:** I replaced "creative and responsible" with a project that people use, because adjectives cannot be checked. I replaced "a good job" with the exact position, so that the recruiter knows at once where the CV belongs.`,
      rubric: [
        "Names the degree or field of study (1 point)",
        "Gives at least one concrete piece of evidence, such as a project or a tool (1 point)",
        "Names the type of job (1 point)",
        "Explains two changes with a reason that refers to the reader (1 point)",
      ],
    },
    {
      kind: "order",
      prompt: "Put these steps for one job application into a sensible order.",
      items: [
        "Read the advertisement and underline the requirements.",
        "Choose the projects and skills that answer these requirements.",
        "Adapt the CV and write the cover letter.",
        "Ask another person to check both documents.",
        "Save both documents as PDF with your name in the file names.",
        "Send the email with the two attachments before the deadline.",
      ],
      explanation: "The requirements decide which evidence you choose, and the evidence decides what you write. Another person can check only a finished text. The PDF is made after the last correction.",
    },
    {
      kind: "bugfix",
      prompt: "This is the \"Projects\" section of a CV. What is the **main** weakness for a recruiter?",
      buggyCode: `Projects
- E-commerce website (very big project)
- AI project, which got a high mark
- Mobile application with my team`,
      fixedCode: `Projects
Used Books Shop, website, team of 4, 2026
- Wrote the search and the shopping cart in PHP and MySQL
- Fixed 11 errors that classmates found in a test
Plant Doctor, mobile app, individual work, 2027
- Trained a model in Python that recognizes 5 leaf diseases
- Reached 88% correct answers on 200 test photos`,
      lang: "prose",
      options: [
        "The projects should be in alphabetical order",
        "The reader cannot see what the student did or which tools they used",
        "The section should mention the marks of all three projects",
        "The section has no introduction that explains what a project is",
      ],
      answer: 1,
      explanation: "\"Very big\", \"AI\" and \"with my team\" give no evidence. The improved version names the product, the student's own part, the tools and a result. Two projects with details are stronger than three titles.",
    },
  ],
};

export default lesson;
