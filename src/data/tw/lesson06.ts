import type { TwLesson } from "../../types/content";

const lesson: TwLesson = {
  id: "tw-06",
  number: 6,
  title: "IT Job Description",
  subtitle: "Write one that attracts the right people, and read one to match your CV to it",
  weeks: "Week 6",
  clos: { official: ["CSLO1"], practiced: [] },
  objectives: [
    "Explain who uses a **job description** and what each part is for.",
    "Write **responsibilities** as clear tasks and **requirements** that can be checked.",
    "Separate what is **essential** from what is only **desirable**.",
    "Use **inclusive wording** that describes the work and not a type of person.",
    "Read a job description as an applicant and match your own **evidence** to it.",
  ],
  concepts: [
    {
      title: "One document, four readers",
      body: `A **job description** says what a person in a position does, what they need to know, and how the job is organized.

| Reader | Uses it to |
| --- | --- |
| Applicant | decide whether to apply, and prepare the CV |
| Recruiter | compare candidates fairly |
| New employee | know what is expected in the first months |
| Manager | plan the work and give feedback |

You will read many job descriptions in your last year at university. Later, as a team leader, you will be asked to write one, because only the team knows what the work really is.`,
    },
    {
      title: "Job description or advertisement?",
      body: `| | Job description | Job advertisement |
| --- | --- | --- |
| **Purpose** | defines the job | brings good candidates |
| **Reader** | inside and outside | outside |
| **Length** | one to two pages | half a page |
| **Content** | all main tasks and conditions | the most important points, plus how to apply |

In practice, many companies publish one text that does both jobs. The text in this lesson is of this kind: complete enough to define the work, and short enough to read on a phone.`,
      callout: { tone: "warn", text: "An advertisement may be attractive, but it must still be true. A person who finds a different job on the first day will soon leave." },
    },
    {
      title: "Common entry-level IT jobs",
      body: `The same title can mean different work in two companies, so always read the tasks.

| Title | A typical day |
| --- | --- |
| **IT support technician** | answers tickets, installs computers, helps users |
| **QA tester** | tests new features, writes bug reports, checks fixes |
| **Junior web developer** | builds pages, fixes bugs, reviews code with the team |
| **Network technician** | installs switches and cables, finds connection faults |
| **Junior data analyst** | writes SQL queries, checks data, prepares reports |
| **Junior systems administrator** | updates servers, manages accounts, checks backups |

Which of these days would you enjoy? That is a better question than "Which title sounds best?"`,
    },
    {
      title: "Responsibilities: verb + object + detail",
      body: `Write five to eight tasks. Start each one with a **verb**, and add how often, for whom, or why.

| Vague | Clear |
| --- | --- |
| Support | Answer about 15 support tickets per day from the office staff |
| Responsible for backups | Check the nightly backup each morning and restore a test file once a month |
| Work with the team | Join a 15-minute team meeting each morning and present your progress |
| Other duties | Help to move equipment when an office opens or closes (about twice a year) |

Put the tasks that take most of the time **first**. A share helps the reader: "Testing new features (about 60% of your time)".`,
      callout: { tone: "tip", text: "Not sure what the tasks are? Ask the person who does the job now: \"What did you do yesterday, hour by hour?\"" },
    },
    {
      title: "Essential or desirable?",
      body: `**Essential:** without this, the person cannot do the job from the start.

**Desirable:** this helps, but the person can learn it here.

| Signal words | Meaning |
| --- | --- |
| must have, required, essential, you need | essential |
| a plus, preferred, nice to have, ideally | desirable |

Test for each line: *Would I reject an otherwise excellent candidate who does not have this?* If the answer is no, it is desirable.

Keep four to six essential points. Each one must be **checkable**: "can write a SQL query that joins two tables", not "strong database skills".`,
      callout: { tone: "warn", text: "\"Junior\" together with \"five years of experience\" is a contradiction. Good graduates will not apply, and experienced people will not accept a junior position." },
    },
    {
      title: "Inclusive wording",
      body: `Describe the **work**, not the kind of person you imagine. Otherwise good candidates stop reading.

| Avoid | Write |
| --- | --- |
| He will manage his team | You will manage a team of three |
| salesman, manpower | salesperson, staff |
| young and energetic | (describe the task) visits up to four clients per day |
| native English speaker | able to write clear emails and reports in English |
| coding ninja, rock star | software developer |
| must be able to stand all day | (only if it is a real part of the work) |

In many countries, the law forbids some of these requirements, such as age or gender. The rules differ, so ask the human resources department before you publish.`,
    },
    {
      title: "Read it as an applicant",
      body: `1. **Underline** each requirement, and mark it E (essential) or D (desirable).
2. **Look for repeated words.** A skill that appears in the title, the tasks and the requirements is the heart of the job.
3. **Write your evidence** next to each point.
4. **Decide.** Do you have evidence for the essential points, or for most of them? Then apply. Nobody needs all the desirable ones.
5. **Use the same terms** in your CV if they are true for you. If the text says "version control (Git)", write "Git", not only "GitHub user".`,
      code: `Requirement                    Evidence
E: can install Ubuntu Server   installed it on 3 machines for a course
E: basic scripting             two Bash scripts for log files
D: experience with Docker      none; followed one tutorial`,
      lang: "prose",
      callout: { tone: "tip", text: "A line without evidence is your study plan for this month." },
    },
    {
      title: "Conditions and how to apply",
      body: `Applicants have practical questions. If the text answers them, you receive fewer emails and better applications.

- **Place:** office, remote, or both? How many days?
- **Hours and contract:** full time or part time, permanent or for a fixed period, trial period
- **Pay:** give a range if your company allows it. It saves time for both sides.
- **Start date**
- **Learning:** who will help the new person?
- **How to apply:** what to send, to whom, by when, and what happens next`,
      code: `Send your CV as a PDF and a link to one project to
jobs@example.com by 15 March. We will answer every
application by 25 March.`,
      lang: "prose",
    },
  ],
  visual: {
    kind: "anatomy",
    document: "Job description: Junior Systems Administrator",
    parts: [
      { name: "Job title", job: "Names the work and the level with words that people really search for.", example: "Junior Systems Administrator (Linux), full time", mistake: "\"IT Wizard\" or \"IT Specialist Level 3B\". Nobody searches for these words, and they do not say what the work is." },
      { name: "About us", job: "Tells the reader in two or three sentences who the employer is and which team they would join.", example: "Marj Hosting runs servers for 300 small companies. You will join a team of five administrators.", mistake: "Ten lines about the \"leading company in the region\". The reader wants to know what you do and who the team is." },
      { name: "Purpose of the job", job: "Explains in one sentence why the position exists.", example: "You keep our customers' servers updated, backed up and available.", mistake: "Leaving it out. Then the list of tasks has no center, and the reader must guess what matters most." },
      { name: "Responsibilities", job: "Lists the main tasks, the most time-consuming first.", example: "Install security updates on about 80 Linux servers each month. Check the nightly backups each morning.", mistake: "\"Any other tasks that the manager asks for\" as the main point. It worries good candidates." },
      { name: "Essential requirements", job: "Says what a person must be able to do on the first day.", example: "You can use the Linux command line to read logs, manage users and restart services.", mistake: "Fifteen essential points, copied from three other advertisements. Good candidates count what they lack and close the page." },
      { name: "Desirable requirements", job: "Shows what helps but can be learned in the job.", example: "Experience with a monitoring tool is a plus.", mistake: "Mixing these points with the essential ones, so that nobody knows which are flexible." },
      { name: "What we offer", job: "Answers the practical questions about place, hours, pay and support.", example: "Office in Ramallah, two days per week from home. An experienced colleague will guide you for six months.", mistake: "\"Attractive salary and friendly atmosphere\" without any fact. Every advertisement says it." },
      { name: "How to apply", job: "Tells the reader exactly what to send, where and by when, and what happens next.", example: "Send a CV (PDF) to jobs@example.com by 10 April. We will invite candidates by 20 April.", mistake: "Only an email address. Applicants do not know whether you want a letter, and you receive ten different kinds of file." },
    ],
  },
  visualIntro: "Click the parts of this job description. For each part, decide who needs it most: the applicant, the recruiter, the new employee or the manager. Which parts are missing in advertisements you have seen?",
  rewrites: [
    {
      title: "The superhero advertisement",
      context: "A start-up looks for its first employee in customer support. The founder wrote this text. Few people applied.",
      weak: "We are looking for a young IT ninja who lives for technology! He should be available 24/7, love pressure and wear many hats. He will do everything from support to sales. If you are the best, join our family!",
      strong: `**Customer Support Technician, full time**

You help the 120 shops that use our payment app.

- Answer calls and chat messages from Sunday to Thursday, 08:00 to 16:00
- Solve common problems, and pass technical errors to the developers with clear steps
- Visit new customers to install the app (about two visits per week)

One evening per week, you are on call for urgent problems. This time is paid.`,
      edits: [
        { reason: "Clarity", before: "IT ninja", after: "Customer Support Technician, full time", why: "People search for the name of the job. A joke title also does not say what the work is." },
        { reason: "Audience", before: "a young", after: "You help the 120 shops that use our payment app.", why: "Age says nothing about the ability to help a customer, and in many places it may not be a requirement. Speak about the work." },
        { reason: "Tone", before: "He should be", after: "Answer calls and chat messages", why: "\"He\" tells half of the readers that you do not expect them. Commands or \"you\" include everyone." },
        { reason: "Accuracy", before: "available 24/7", after: "One evening per week, you are on call for urgent problems.", why: "Nobody can work all the time. The real rule is easier to accept than the exaggeration." },
        { reason: "Clarity", before: "He will do everything from support to sales.", after: "Visit new customers to install the app (about two visits per week)", why: "\"Everything\" is a warning sign. The list shows real tasks and how often they happen." },
        { reason: "Tone", before: "join our family!", after: "This time is paid.", why: "Applicants trust facts about the conditions more than emotional promises." },
      ],
    },
    {
      title: "Requirements that nobody can meet",
      context: "A company wants to hire a graduate as a junior mobile developer. The team leader collected wishes from the whole team in one list.",
      weak: `**Requirements for Junior Mobile Developer**

- 5+ years of experience
- Excellent knowledge in Android, iOS, Flutter, back-end and design
- Perfect English
- Must to have strong personality
- Master degree is preferred but required`,
      strong: `**You need:**

- one Android app that you built yourself, in a course or at home
- basic Kotlin or Java, and the wish to learn more
- enough English to read documentation and write short emails

**Helpful, but not required:**

- experience with Flutter
- an app in an app store

A degree is welcome, but a good project can replace it.`,
      edits: [
        { reason: "Accuracy", before: "5+ years of experience", after: "one Android app that you built yourself, in a course or at home", why: "A junior does not have five years of experience. One finished app is a realistic proof." },
        { reason: "Clarity", before: "Excellent knowledge in Android, iOS, Flutter, back-end and design", after: "basic Kotlin or Java, and the wish to learn more", why: "Five fields are five jobs. The new text names what the first tasks really need." },
        { reason: "Accuracy", before: "Perfect English", after: "enough English to read documentation and write short emails", why: "Nobody can measure \"perfect\". The new text says what the person will do in English." },
        { reason: "Grammar", before: "Must to have strong personality", after: "Helpful, but not required:", why: "After \"must\" there is no \"to\". The point itself is deleted, because \"strong personality\" cannot be checked." },
        { reason: "Structure", before: "Master degree is preferred but required", after: "a good project can replace it", why: "A point cannot be preferred and required at the same time. Two separate lists remove the contradiction." },
      ],
    },
    {
      title: "From \"I have all the skills\" to a real match",
      context: "An applicant answers a job description for a junior data center operator. It asks for shift work, careful documentation and basic Linux.",
      weak: "I read your job description and I am perfect for this job because I have all the skills that you wrote. I am very careful person and I know Linux very well. I have no problem with anything.",
      strong: "Your job description asks for three things. **Linux:** I managed two Ubuntu servers for our department's student projects for one year. **Documentation:** I kept a log of every change, and the next administrator still uses it. **Shift work:** I worked evening shifts in a bakery for two years, so I know what to expect.",
      edits: [
        { reason: "Structure", before: "I have all the skills that you wrote", after: "Your job description asks for three things.", why: "The recruiter can now compare point by point, in the order of the job description." },
        { reason: "Evidence", before: "I know Linux very well", after: "I managed two Ubuntu servers for our department's student projects for one year", why: "\"Very well\" is an opinion. The number of servers and the time are facts." },
        { reason: "Evidence", before: "I am very careful person", after: "I kept a log of every change, and the next administrator still uses it", why: "The habit proves the quality. The original also needs an article: \"**a** very careful person\"." },
        { reason: "Audience", before: "I have no problem with anything.", after: "I worked evening shifts in a bakery for two years", why: "The sentence was meant to answer the point about shifts. Say it directly, with evidence from any job." },
      ],
    },
  ],
  model: {
    title: "A complete job description: Junior QA Tester",
    intro: "A fictional company with 25 employees looks for a graduate. The text defines the job and is also published as an advertisement. Read it as an applicant first: would you apply? Then open the notes.",
    parts: [
      { label: "Title and basic facts", text: "**Junior QA Tester**\nZaytoun Software · Nablus, or up to three days per week from home · full time · start: 1 September 2027", note: "The title is a standard name. The line below it answers the first four questions of every applicant: where, how, how much time, when." },
      { label: "Company and team", text: "Zaytoun Software makes booking systems for hotels and small clinics. You will join a product team of four developers, one designer and one experienced tester.", note: "Two sentences: what the company makes, and with whom you will work. There is no \"leading\" and no \"dynamic\"." },
      { label: "Purpose", text: "You find problems before our customers do. You also help the developers to understand and repeat each problem.", note: "The reason for the job in plain words. It shows that the work is about communication as well as finding errors." },
      {
        label: "Responsibilities",
        text: `**What you will do**

- Test new features on computers and phones (about 60% of your time)
- Write bug reports with steps, expected result and actual result
- Check that reported bugs are really fixed
- Add automated tests in Python for the most important pages
- Tell the team each Thursday which parts are ready for release`,
        note: "Five parallel items that start with a verb. The largest task is first and has a share of the time. \"Expected and actual result\" shows the standard of the team.",
      },
      {
        label: "Essential requirements",
        text: `**What you need**

- You have tested or debugged at least one project, in a course or at home.
- You can explain a technical problem clearly in written English and spoken Arabic.
- You know the basics of one programming language.
- You can work with a list of tasks and finish it on time.`,
        note: "Four points, and a graduate can meet all of them. Each one can be checked with a question or a short exercise in the interview.",
      },
      {
        label: "Desirable requirements",
        text: `**Helpful, but you can learn it here**

- Python
- Git
- a testing tool such as Selenium`,
        note: "The heading removes the fear of candidates who lack one point. The list is short, so it is honest.",
      },
      {
        label: "What we offer",
        text: `**What we offer**

- a mentor for your first six months
- a paid online course of your choice each year
- a salary range that we share in the first interview`,
        note: "Facts instead of \"friendly atmosphere\". The company does not publish the salary, but it says when it will talk about it. Many applicants prefer to see the range here.",
      },
      {
        label: "How to apply",
        text: `Please send your CV (PDF) and **one bug report** that you have written, for any program, to jobs@example.com by 1 August 2027. We will answer every applicant by 10 August.

You do not meet every point? If you can do the main tasks, we would like to hear from you.`,
        note: "The small work sample tells the company more than a long letter. The last lines invite people who are good but modest. Exact dates show respect.",
      },
    ],
  },
  activity: [
    "**Collect (before class).** Bring one real advertisement for a junior IT job, on paper or on your phone.",
    "**Mark (5 min).** In groups of three, mark each requirement with E (essential), D (desirable) or ? (unclear). Which signal words helped you?",
    "**Repair (10 min).** Choose the weakest advertisement of your group. Rewrite its title, three tasks and three requirements.",
    "**Interview a colleague (10 min).** One student plays a systems administrator and answers only the question \"What did you do yesterday?\". The others write five responsibilities from the answers.",
    "**Match (10 min).** Exchange advertisements. For each essential point, write one line of evidence from your own studies. Mark the gaps honestly.",
    "**Discuss (5 min).** Which wording in the advertisements could stop a good candidate from applying? Suggest a better version.",
  ],
  drills: [
    {
      kind: "match",
      prompt: "In which part of a job description does each line belong?",
      choices: ["Responsibilities", "Essential requirements", "Desirable requirements", "What we offer"],
      items: [
        { text: "Replace broken keyboards, screens and cables in five offices", answer: 0, why: "It is a task that starts with a verb." },
        { text: "You must have a driving license, because you will visit customers alone.", answer: 1, why: "\"Must\" shows that it is essential, and the reason explains why." },
        { text: "Knowledge of Turkish is a plus.", answer: 2, why: "\"A plus\" means that it helps, but nobody is rejected without it." },
        { text: "You receive a laptop and 20 days of paid holiday.", answer: 3, why: "It answers a practical question about the conditions." },
        { text: "Write a short report about network faults each month", answer: 0, why: "It says what the person will do and how often." },
        { text: "Ideally, you have already used a ticket system.", answer: 2, why: "\"Ideally\" is a signal word for a desirable point." },
      ],
    },
    {
      kind: "spot",
      prompt: "Which part of this job description could stop good candidates without any reason that comes from the work?",
      parts: ["You install and repair computers", "in our three offices.", "He must be under 28,", "and have a basic knowledge of networks."],
      wrong: 2,
      fixed: "You can lift equipment of up to 15 kg,",
      why: "Age and gender do not show whether a person can repair a computer. If the work has a physical part, describe that part.",
    },
    {
      kind: "rewrite",
      prompt: "Rewrite this responsibility so that an applicant can imagine the work. Facts: the person installs updates on 60 school computers, each month.",
      weak: "Responsible for computers and other things.",
      model: "Install updates on 60 school computers each month",
      points: ["Starts with a verb", "Names the object and the number", "Says how often"],
      maxWords: 12,
      avoid: ["responsible", "other things"],
      include: ["60", "month"],
    },
    {
      kind: "rewrite",
      prompt: "Make this requirement inclusive and checkable. The person will write reports for customers in English.",
      weak: "He must be a native English speaker with an excellent personality.",
      model: "You can write clear reports for customers in English.",
      points: ["Uses \"you\" or a neutral form", "Describes the ability that the work needs", "Can be tested, for example with a short writing task"],
      maxWords: 15,
      avoid: ["he must", "native", "personality"],
      include: ["English"],
    },
    {
      kind: "order",
      prompt: "You want to apply for a job. Put these steps into the right order.",
      items: [
        "Read the whole job description once.",
        "Mark each requirement as essential or desirable.",
        "Write your evidence next to each marked point.",
        "Decide whether your evidence covers the essential points.",
        "Change the order of your CV so that this evidence comes first.",
      ],
      why: "You can add evidence only to points you have marked, and you can decide only when you see the evidence. The CV comes last, because it depends on the result.",
    },
    {
      kind: "spot",
      prompt: "The job is for a graduate. Which part of the text contradicts the rest?",
      parts: ["Junior Network Technician.", "You install switches together with a senior colleague.", "You need eight years of experience in large networks.", "We will train you in our tools for three months."],
      wrong: 2,
      fixed: "You have set up a small network, for example in a university lab.",
      why: "A junior with training and a senior partner does not need eight years of experience. The new requirement is realistic and can be checked.",
    },
  ],
  check: {
    question: "A job description lists five essential and four desirable points. You have good evidence for all five essential points and for none of the desirable ones. What should you do?",
    options: [
      "Do not apply, because you do not meet four of the nine points",
      "Apply, and show your evidence for the essential points clearly",
      "Apply, and write in your CV that you have the desirable skills too",
      "Write to the company and ask it to remove the desirable points",
    ],
    answer: 1,
    explanation: "Essential points decide whether you can do the job. Desirable points only help the company to choose between good candidates. A false claim would be discovered in the interview.",
  },
  labs: [
    {
      id: "tw-06-lab1",
      title: "Write a job description",
      scenario: `A private school with 600 students needs an **IT support technician**. The headteacher asks you to write the job description, because you did this work during your training. You made these notes:

- helps teachers when a projector, a computer or the Wi-Fi does not work
- 70 computers in two labs and 25 in offices; updates once a month
- creates accounts for new students in September
- small budget: repairs more often than buys
- works Sunday to Thursday, 07:30 to 14:30, in the school
- the headteacher said: "We want a strong young man with 5 years of experience and a master's degree." In fact, the last technician was a graduate with a diploma and did very good work.

Write the job description. If you prefer, write one for another IT job that you know well, with the same requirements.`,
      requirements: [
        "Give a clear title, and one or two sentences about the school and the purpose of the job.",
        "Write five to seven responsibilities as parallel items, with numbers or frequency where possible.",
        "Separate essential and desirable requirements. Each essential point must be realistic and checkable.",
        "Deal with the headteacher's sentence in a sensible way: use inclusive wording and explain nothing in the text itself.",
        "Give the conditions, and say how to apply, by when, and what happens next.",
      ],
      template: "job-description",
      minWords: 170,
      maxWords: 380,
      rubric: [
        { text: "The title, the school and the purpose are clear in the first lines", points: 3, clo: "CSLO1" },
        { text: "Responsibilities are parallel, concrete and in a sensible order", points: 5, clo: "CSLO1" },
        { text: "Essential points are few, realistic and checkable; desirable points are separate", points: 4, clo: "CSLO1" },
        { text: "The wording is inclusive: no age, gender or other personal conditions without a reason from the work", points: 3, clo: "CSLO1" },
        { text: "Conditions and application steps are complete", points: 3, clo: "CSLO1" },
        { text: "Grammar and spelling are correct", points: 2, clo: "CSLO1" },
      ],
      model: `**IT Support Technician**
Al-Karmel School · full time, Sunday to Thursday, 07:30 to 14:30 · start: 15 August 2027

**About the job**

Our school has 600 students, two computer labs and a small team of teachers and office staff. You keep our computers, projectors and Wi-Fi working, so that lessons can start on time.

**What you will do**

- Help teachers when a projector, a computer or the Wi-Fi does not work
- Repair or replace faulty parts in 95 computers
- Install updates on all computers once a month
- Create accounts for new students each September
- Keep a list of the equipment and its condition
- Tell the headteacher early which equipment must be bought

**What you need**

- a diploma or degree in an IT field, or similar practical experience
- experience in finding and repairing common computer faults, for example during a training period
- basic knowledge of networks: you can find out why one computer has no connection
- patience and clear language with people who are not technical

**Helpful, but not required**

- experience in a school
- basic knowledge of Linux

**What we offer**

- quiet weeks during the school holidays for larger repairs
- one week together with the present technician at the start
- a contract for one year, which can be extended

**How to apply**

Send your CV as a PDF to jobs@example.com by 10 July 2027. In a few lines, describe one computer problem that you solved. We will invite candidates by 20 July and ask them to solve a small practical task.`,
    },
    {
      id: "tw-06-lab2",
      title: "Do I match this job?",
      scenario: `You found this job description. The company is invented.

*"**Junior Web Developer.** You build and improve pages for our online courses together with two developers. **You need:** HTML, CSS and JavaScript; one project that reads data from an API; Git; enough English to read documentation. **A plus:** React; experience with right-to-left pages in Arabic; automated tests. Send your CV by 30 June."*

Write an email to a mentor, for example a former trainer or an older colleague. Show how well you match the job, and ask for advice. Use your own real evidence.`,
      requirements: [
        "Say in the first two sentences which job you want and what you ask the mentor to do.",
        "Cover every essential point with evidence or an honest gap.",
        "Use a table or a parallel list, so that the mentor can compare quickly.",
        "Mention at least one desirable point.",
        "Give your own conclusion: will you apply, and how will you deal with the gap?",
        "Ask one or two specific questions, with a date for the answer.",
      ],
      template: "email",
      minWords: 150,
      maxWords: 320,
      rubric: [
        { text: "The purpose and the request are clear in the first two sentences", points: 3, clo: "CSLO1" },
        { text: "Every essential point has specific evidence or an honest gap", points: 6, clo: "CSLO1" },
        { text: "The comparison is easy to scan and uses the words of the job description", points: 3, clo: "CSLO1" },
        { text: "The conclusion is reasonable and includes a plan for the gap", points: 3, clo: "CSLO1" },
        { text: "The questions are specific, polite and have a date", points: 3, clo: "CSLO1" },
        { text: "Email form, grammar and spelling are correct", points: 2, clo: "CSLO1" },
      ],
      model: `**Subject:** Your advice on a junior web developer job, by 20 June if possible

Dear Firas,

I would like to apply for a position as a junior web developer in a company that makes online courses. Could you read my comparison below and tell me whether you agree?

| They need | My evidence |
| --- | --- |
| HTML, CSS, JavaScript | two course projects and the website of my uncle's garage |
| a project with an API | a weather page that reads its data from a public API |
| Git | used in both course projects, in a team of three |
| English for documentation | I read the documentation of all my tools in English |
| *Plus:* React | one small to-do app, from a tutorial |
| *Plus:* right-to-left pages | the garage website is in Arabic |
| *Plus:* automated tests | none yet |

I have evidence for all four essential points, so I plan to apply. My weak point is testing. Before the deadline on 30 June, I will write ten tests for the weather page, so that I can speak about them in an interview.

I have two questions:

1. Is the garage website good enough to be my first project in the CV, or is the weather page better?
2. Would you mention React if you had only finished a tutorial?

An answer by 20 June would leave me time to change the CV. Thank you very much for your help.

Best regards,
Yasmin Rabie
059-000-0000`,
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "Which responsibility gives an applicant the clearest picture of the work?",
      options: [
        "Responsible for all matters that are related to the servers",
        "Supporting the server team in its many interesting daily tasks",
        "Ensure excellence in server management at all times",
        "Restart failed services on 20 servers and record the cause",
      ],
      answer: 3,
      explanation: "It has a verb, an object, a number and a result that others can see. The other lines could describe almost any job around servers.",
    },
    {
      kind: "mcq",
      prompt: "A job description says: \"You must be able to write SQL queries. Experience with Power BI is preferred.\" What do you understand?",
      options: [
        "SQL is essential, and Power BI helps but can be missing",
        "Both are essential, but Power BI is more important than SQL",
        "Both are desirable, because the text does not say \"required\"",
        "SQL can be learned in the job, but Power BI cannot be learned",
      ],
      answer: 0,
      explanation: "\"Must\" signals an essential point, and \"preferred\" signals a desirable one. If you know SQL and have never used Power BI, you can still apply.",
    },
    {
      kind: "mcq",
      prompt: "Which requirement can the company check fairly in an interview?",
      options: [
        "You have a strong and attractive personality.",
        "You are passionate about everything digital.",
        "You can find an error in a 30-line Python script.",
        "You are the kind of person who never gives up.",
      ],
      answer: 2,
      explanation: "The company can put a script on the table and watch. The other lines are opinions about a person, and two interviewers would judge them differently.",
    },
    {
      kind: "mcq",
      prompt: "A small company writes: \"We need a salesman for our software. He should be a native English speaker.\" Which version describes the same work without excluding good candidates?",
      options: [
        "We need a salesman or a saleswoman. He or she should be a native English speaker.",
        "We need a salesperson who can present our software to customers in fluent English.",
        "We need a young and dynamic person with perfect English for our sales department.",
        "We need a salesperson. Please apply only if English is your mother tongue.",
      ],
      answer: 1,
      explanation: "It names the real task, presenting in English, and it is open to everyone who can do it. \"Native speaker\" and \"mother tongue\" still exclude fluent speakers who learned English later, and \"young\" adds a condition about age.",
    },
    {
      kind: "tf",
      prompt: "A long list of essential requirements helps the company, because only the best candidates will apply.",
      answer: false,
      explanation: "A long list also frightens good candidates who are honest about their gaps, while others apply without reading. A short, realistic list with a separate desirable part works better.",
    },
    {
      kind: "short",
      prompt: "A job description asks for \"experience in working with users who are not technical\". You have never had an IT job. Write two or three sentences for your application that answer this point, and say why your evidence is relevant. You may invent a realistic example.",
      modelAnswer: `"As a volunteer in a community center, I helped about 30 older people to set up video calls on their phones. I wrote the steps on one page with large pictures, and most of them could then make a call alone."

This is relevant because it shows the same ability: understanding a problem that is described without technical words, and explaining the solution simply. The place was not an IT company, but the skill is the same.`,
      rubric: [
        "Uses a specific example and not a general claim such as \"I am good with people\" (1 point)",
        "Shows contact with people who are not technical (1 point)",
        "Gives a detail or a result: a number, a method or an effect (1 point)",
        "Explains the connection to the requirement (1 point)",
      ],
    },
    {
      kind: "order",
      prompt: "Put the parts of a published job description into the usual order.",
      items: [
        "Job title and place of work",
        "One or two sentences about the company and the team",
        "Responsibilities",
        "Essential and desirable requirements",
        "How to apply and by when",
      ],
      explanation: "The reader first asks \"What and where?\", then \"With whom?\", \"What will I do?\", \"Can I do it?\", and finally \"How do I apply?\". The application details come last, because only readers who have decided to apply need them.",
    },
    {
      kind: "bugfix",
      prompt: "A company needs a graduate for basic support work. The text below brought no suitable applications. What is the **main** problem?",
      buggyCode: `IT Support (Junior)
Requirements: Windows, Linux, macOS, Cisco, cloud, cyber security,
programming in 3 languages, 4+ years of experience, excellent English,
German is an advantage, works well alone and in a team.`,
      fixedCode: `Junior IT Support Technician
You help 80 office employees with their computers and accounts.
You need:
- experience in solving Windows problems, also for friends or in a course
- clear, friendly explanations in Arabic and simple English
Helpful, but not required:
- basic networks or Linux`,
      lang: "prose",
      options: [
        "The text does not describe the history and the values of the company",
        "The text is in English, although the job may be in an Arabic-speaking office",
        "The list has no pictures, so it is difficult to read on a phone",
        "The requirements do not fit a junior job, and no task is described",
      ],
      answer: 3,
      explanation: "Four years of experience in seven fields is not a junior profile, and the reader never learns what the work is. The new version starts with the task and asks only for what the task needs.",
    },
  ],
};

export default lesson;
