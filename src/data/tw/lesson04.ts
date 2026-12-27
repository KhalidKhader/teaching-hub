import type { TwLesson } from "../../types/content";

const lesson: TwLesson = {
  id: "tw-04",
  number: 4,
  title: "Emails and Memos",
  subtitle: "Clear subject lines, polite requests, honest apologies and useful refusals",
  weeks: "Week 4",
  clos: { official: ["CSLO1"], practiced: [] },
  objectives: [
    "Choose between an **email**, a **memo** and another channel for a message.",
    "Write **subject lines** that tell the reader what the message is about and what you need.",
    "Organize an email so that the purpose, the details and the request are easy to find.",
    "Make requests, apologize and refuse in a tone that is **polite and direct**.",
    "Write a memo that announces a change and tells each reader what to do.",
  ],
  concepts: [
    {
      title: "Email, memo, or something else?",
      body: `| | Email | Memo |
| --- | --- | --- |
| **Reader** | anyone, inside or outside | people in your organization |
| **Typical use** | a question, a request, an answer | a rule, a change, a decision |
| **Reply** | usually expected | often not needed |
| **Greeting and signature** | yes | no: the heading shows To and From |
| **Life** | short | kept and used later |

Memos are often sent **as an attachment or inside an email**. The difference is the job of the text, not the way it travels.

Use something else when it works better: a **call** for an emergency, a **chat** for a one-line question, a **ticket** for a bug.`,
      callout: { tone: "tip", text: "If the text must still be true and easy to find in six months, write a memo or a page of documentation, not a chat message." },
    },
    {
      title: "The subject line is the first sentence",
      body: `Many people decide from the subject line **when** they will read a message. Name the topic and the action or date.

| Weak | Strong |
| --- | --- |
| Hello | Question about the Lab 3 deadline |
| Urgent!!! | Payment page is down since 08:15 |
| Project | Database project: please approve the ER diagram by Tuesday |
| Meeting | Meeting on 14 March moved to 11:00 |
| (empty) | Sick today: Nour cannot attend Lab 5, section 2 |

- About 4 to 10 words. Phones cut long subjects.
- Start a new email for a new topic. Do not reply to an old one about something else.`,
    },
    {
      title: "Purpose first, story second",
      body: `Put the reason for the email in the **first sentence after the greeting**. Give the details after it.

1. **Greeting**
2. **Purpose:** why you are writing
3. **Details:** only what the reader needs to answer
4. **Request:** one clear action, with a date
5. **Closing and full name**`,
      code: `Dear Dr. Haddad,

I am writing to ask for two more days for Assignment 2.

My laptop stopped working on Saturday, and the repair shop will
return it on Monday. I have finished questions 1 to 3 on a lab
computer and attached them.

Could I submit questions 4 and 5 by Wednesday, 17 March?

Kind regards,
Ibrahim Zaid
Student number 2025001, section 3`,
      lang: "prose",
    },
    {
      title: "Greetings and closings",
      body: `Match the greeting to the relationship.

| Reader | Greeting | Closing |
| --- | --- | --- |
| Someone you do not know | Dear Ms. Odeh, | Kind regards, |
| A lecturer | Dear Dr. Haddad, | Kind regards, |
| An office or a role | Dear Dean, / Dear Hiring Manager, | Yours faithfully, *or* Kind regards, |
| A colleague | Hi Aya, | Best regards, *or* Thanks, |

- International readers expect the title with the **family name**: "Dr. Haddad". In many Arab universities, "Dr. Samir" is normal too. When you are not sure, look at how the person signs.
- Do not guess Mr. or Ms. The full name is safe: "Dear Nour Salem,".
- Avoid "Hey", "Hi Dr", "Respected Sir" and "Dear all" for one person.`,
    },
    {
      title: "Polite and direct requests",
      body: `A polite request has three parts: **what** you need, **why**, and **when**. It leaves the reader some choice.

| Sounds like an order | Polite and clear |
| --- | --- |
| I want my mark. | Could you please check my mark for Quiz 2? |
| Send me the file now. | Could you send me the file by 15:00? The client is waiting for it. |
| You must give us a room. | Would it be possible to use Room 210 on Sunday? |
| Why did you not reply? | I am writing to follow up on my email of 3 March. |

"I want" is a direct translation that sounds like an order. Use **"I would like"** or **"Could you"**.`,
      callout: { tone: "warn", text: "Too humble is also a problem. \"I am so sorry to waste your very precious time\" makes the reader search for the request. One \"please\" and one \"thank you\" are enough." },
    },
    {
      title: "Say sorry, and say no",
      body: `**An apology** has four parts: what happened, "I am sorry", what you are doing, and how you will prevent it. Do not explain for ten lines, and do not blame others.

**A refusal** has three parts: a clear no, a short reason, and an alternative if there is one. "Maybe we will see" is not polite. It makes the reader wait for nothing.`,
      code: `APOLOGY
We sent you the wrong invoice this morning. I am sorry for the
confusion. The correct invoice is attached, and a second person now
checks each invoice before we send it.

REFUSAL
Thank you for inviting me to speak on 9 May. I cannot come because I
have an exam that day. My colleague Ruba gave the same talk last
month and is free on 9 May. Shall I put you in contact?`,
      lang: "prose",
    },
    {
      title: "The form of a memo",
      body: `A memo starts with a heading block and then goes straight to the point.

1. **To, From, Date, Subject**
2. **The decision or change**, in the first sentence
3. **The reason**, in one or two sentences
4. **What the readers must do**, usually as a list with dates
5. **Contact** for questions

There is no "Dear …" and no "Kind regards". Keep a memo to one page.`,
      code: `To:       All developers
From:     Hamza Shaheen, Team Leader
Date:     2 May 2027
Subject:  Code reviews needed before every merge from 9 May

From 9 May, every change needs a review by one other developer
before it is merged. ...`,
      lang: "prose",
      callout: { tone: "tip", text: "If two groups must do different things, use two small headings: \"If you use Windows\" and \"If you use Linux\"." },
    },
    {
      title: "Ten seconds before you send",
      body: `- **Address:** Is it the right person? The computer completes names for you, sometimes wrongly.
- **Cc and Bcc:** *Cc* shows a copy to others. *Bcc* hides the addresses. Use Bcc for a large group that should not see each other's addresses.
- **Reply all:** Does everyone need your answer?
- **Attachment:** Is it there, and does its name make sense? "CV_Nour_Salem.pdf" is better than "new2final.pdf".
- **Names, dates, numbers:** Are they correct?
- **Tone:** Would you say this sentence to the person's face?`,
      callout: { tone: "warn", text: "Never answer an angry email at once. Write the answer, save it, and read it again after an hour. An email can be forwarded to anyone." },
    },
  ],
  visual: {
    kind: "anatomy",
    document: "A professional email",
    parts: [
      { name: "Sender address", job: "Shows who you are before the email is opened. Use your university or work account.", example: "dana.khoury@example.com", mistake: "cool_dana_2005@example.com. A joke address looks careless, and the email may land in the spam folder." },
      { name: "To and Cc", job: "\"To\" is for people who must act. \"Cc\" is for people who only need to know.", example: "To: networks-lab@example.com. Cc: the other two members of the project group", mistake: "Five people in \"To\" and no name in the text. Each of them thinks that another person will answer." },
      { name: "Subject line", job: "Says what the email is about and what you need, so the reader can plan.", example: "Request: evening access to the networks lab, 4 to 8 April", mistake: "\"Request\" or \"Important!\". The reader learns nothing before opening the email and cannot find it again later." },
      { name: "Greeting", job: "Addresses the reader correctly and sets the tone.", example: "Dear Ms. Odeh,", mistake: "\"Hi,\" to a person you have never met, or a wrongly spelled name. Copy the name from the person's own signature." },
      { name: "Purpose sentence", job: "Tells the reader in one sentence why you are writing.", example: "I am writing to ask whether our project group can use the networks lab from 16:00 to 19:00 on 4 to 8 April.", mistake: "Starting with \"My name is Dana and I am a student and I have a problem\". The request then appears at the end, if the reader gets there." },
      { name: "Details", job: "Gives the facts the reader needs to decide, and no more.", example: "We are three students in the fourth year. We need the two routers in the lab to test our project, and the lab is full during the day.", mistake: "A long personal story, or no details at all, so the reader must write back and ask \"How many students? Which lab?\"." },
      { name: "Request and date", job: "Asks for one clear action and says by when.", example: "Could you let us know by Thursday, 1 April? If the evenings are not possible, we could also come on Saturday morning.", mistake: "\"I hope you can help me.\" The reader does not know what to do, or when." },
      { name: "Closing", job: "Ends politely in one short line.", example: "Thank you for your help. Kind regards,", mistake: "\"Waiting for your reply ASAP!!\" sounds like an order. Four lines of thanks are too much." },
      { name: "Signature", job: "Says who you are and how to reach you.", example: "Dana Khoury, student number 2023001, Computer Engineering, phone 059-000-0000", mistake: "Only \"Dana\", or \"Sent from my phone\". The reader must look for your number and your group." },
    ],
  },
  visualIntro: "This is an email from a student to a lab supervisor. Click each part to see its job, an example and a common mistake. Cover the examples first and guess: what would you write there?",
  rewrites: [
    {
      title: "An email to a lecturer about a mark",
      context: "A student thinks that a quiz question was not counted. The lecturer teaches four sections and does not know every student.",
      weak: `**Subject:** mark!!

hi dr,

how are you? i hope you are fine. i want my mark in the quiz because it is wrong and i solved all the questions right. my friend wrote the same answers and he took 9 and i took 6. please fix it fast because i need it.

thanks`,
      strong: `**Subject:** Question about my Quiz 2 mark, section 4

Dear Dr. Nasser,

Could you please check my mark for Quiz 2? I received 6 out of 10, but I think that question 5 was not counted.

My answer to question 5 is on the back of the second page. A photo of my paper is attached.

I can come to your office hours on Monday if that is easier for you.

Thank you,
Maysa Barakat
Student number 2024001, section 4`,
      edits: [
        { reason: "Clarity", before: "mark!!", after: "Question about my Quiz 2 mark, section 4", why: "The lecturer teaches several sections. The new subject says which quiz and which group, without shouting." },
        { reason: "Tone", before: "i want my mark in the quiz because it is wrong", after: "Could you please check my mark for Quiz 2?", why: "\"I want\" sounds like an order, and \"it is wrong\" accuses the lecturer. A question asks for the same action politely." },
        { reason: "Evidence", before: "i solved all the questions right", after: "I think that question 5 was not counted", why: "The lecturer can check one question in a minute. \"All right\" gives nothing to look for." },
        { reason: "Tone", before: "my friend wrote the same answers and he took 9", after: "My answer to question 5 is on the back of the second page.", why: "Do not bring other students into the request. It can also create a problem for the friend. In English you \"get\" a mark. You do not \"take\" it." },
        { reason: "Audience", before: "please fix it fast because i need it", after: "I can come to your office hours on Monday if that is easier for you.", why: "It offers a time and makes the task easy for the reader, instead of adding pressure." },
        { reason: "Grammar", before: "hi dr,", after: "Dear Dr. Nasser,", why: "Use the name, capital letters and the full greeting. A \"Dr\" without a name looks like a message to anybody." },
      ],
    },
    {
      title: "Saying no to a client",
      context: "A client asks a small software company to add online payment to a shop, one week before the launch. The company cannot do it in time. The relationship must stay good.",
      weak: "Dear Client, Unfortunately your request is impossible because you did not tell us from the beginning and it is not in the contract. We are very busy these days. Maybe we can see it later. Regards",
      strong: `Dear Mr. Awad,

Thank you for your suggestion to add online payment. We cannot add it before the launch on 20 June, because a payment system needs about three weeks of work and testing.

We suggest this plan:

- launch on 20 June with payment on delivery
- add online payment by 15 July, as a separate task

If you agree, I will send you a price by Sunday.

Kind regards,
Salma Tamimi`,
      edits: [
        { reason: "Tone", before: "your request is impossible", after: "We cannot add it before the launch on 20 June", why: "The no is still clear, but it is limited to a date. \"Impossible\" closes the door." },
        { reason: "Tone", before: "because you did not tell us from the beginning", after: "because a payment system needs about three weeks of work and testing", why: "The first reason blames the client. The second explains the work, and the client can accept it." },
        { reason: "Clarity", before: "Maybe we can see it later.", after: "add online payment by 15 July, as a separate task", why: "\"Maybe\" and \"later\" create false hope. The date makes a real offer." },
        { reason: "Conciseness", before: "We are very busy these days.", after: "We suggest this plan:", why: "The client does not need your workload. The space is better used for a solution." },
        { reason: "Audience", before: "Dear Client,", after: "Dear Mr. Awad,", why: "A person who pays for your work has a name. In this case the writer knows the client and the right title." },
      ],
    },
    {
      title: "A memo that asks, not attacks",
      context: "The IT manager of a clinic writes to all employees. Some people leave their computers unlocked, and patients could read the files.",
      weak: `**To:** Everyone
**Subject:** Computers

It has been noticed that some careless employees are leaving their computers open. This behavior is totally unacceptable and it must be stopped immediately. Everyone must be careful or there will be consequences!`,
      strong: `**To:** All clinic employees
**From:** Tareq Mansour, IT Manager
**Date:** 6 June 2027
**Subject:** Please lock your computer when you leave your desk

Please lock your computer every time you leave your desk, even for one minute. Last week, we found five unlocked computers in rooms where patients were waiting. Their screens showed patient files, which we must keep private.

- **To lock Windows:** press the Windows key + L.
- **From 13 June:** every computer will lock itself after three minutes without use.

If this causes a problem in your work, please call me at extension 000 before 13 June.`,
      edits: [
        { reason: "Clarity", before: "Computers", after: "Please lock your computer when you leave your desk", why: "Even a person who reads only the subject now knows what to do." },
        { reason: "Tone", before: "some careless employees", after: "we found five unlocked computers", why: "The fact is enough. An insult makes careful people angry and changes nobody." },
        { reason: "Evidence", before: "This behavior is totally unacceptable", after: "Their screens showed patient files, which we must keep private.", why: "A reason convinces better than anger. Employees now see the risk for the patients." },
        { reason: "Clarity", before: "Everyone must be careful", after: "press the Windows key + L", why: "\"Be careful\" is not an action. The key combination is." },
        { reason: "Tone", before: "there will be consequences!", after: "every computer will lock itself after three minutes without use", why: "The threat is replaced by a solution and a date. Employees can prepare." },
        { reason: "Structure", before: "It has been noticed that", after: "All clinic employees", why: "The memo now has a complete heading block, so the passive opening is not needed. Readers see who writes, to whom and when." },
      ],
    },
  ],
  model: {
    title: "A one-page memo about a change",
    intro: "The visual shows an email, so this model is a memo. A small company changes the time of its daily backup. Some employees must do something, and others only need to know. The company and the people are fictional.",
    parts: [
      {
        label: "Heading block",
        text: `**To:** All employees who save files on the shared drive
**From:** Lina Qasem, Systems Administrator
**Date:** 10 October 2027
**Subject:** Backup of the shared drive moves to 22:00 from 17 October`,
        note: "Four lines answer who, to whom, when and what. \"To\" names exactly the people who are concerned. The subject contains the change and the date.",
      },
      { label: "The change", text: "From Sunday, 17 October, we will back up the shared drive every day at **22:00** instead of 14:00.", note: "The first sentence gives the whole news: from when, what, new time, old time. A reader who stops here still knows the main point." },
      { label: "The reason", text: "The backup slows down the drive for about 40 minutes. At 14:00 this disturbed many of you. At 22:00 the offices are empty.", note: "Two or three short sentences are enough. People accept a change more easily when they see the benefit for themselves." },
      {
        label: "What to do",
        text: `**If you leave the office before 22:00:**

- Save and close your files on the shared drive before you leave. Open files are not copied.

**If you work in the evening:**

- Expect a slow drive between 22:00 and 22:40.`,
        note: "Each group finds its own instruction. The memo also gives the reason for closing files, because people forget rules that seem to have no reason.",
      },
      { label: "What stays the same", text: "We still keep each backup for 30 days. To get back a deleted file, use the same request form as before.", note: "This answers the next question before it is asked. It saves the writer many emails." },
      { label: "Contact", text: "If 22:00 is a problem for your team, please write to lina.qasem@example.com by Thursday, 14 October.", note: "One name, one address, one date before the change begins. A memo has no \"Kind regards\", because the sender is in the heading." },
    ],
  },
  activity: [
    "**Subject lines (5 min).** Open your own sent emails. Find two subject lines that are weak and improve them. Remove private details before you share them.",
    "**Tone scale (5 min).** The lecturer writes one request on the board: \"I need the lab key.\" The class writes three versions: for a friend, for a colleague, and for a head of department.",
    "**Write (10 min).** In pairs, write an email to a hotel. Your team has booked a meeting room and needs a projector and a later start.",
    "**Exchange (5 min).** Give the email to another pair, who are the hotel. They answer three questions: What must we do? By when? What information is missing?",
    "**Reply (10 min).** The \"hotel\" writes a reply that refuses one of the two wishes and offers an alternative.",
    "**Discuss (5 min).** Read one refusal aloud. Is the \"no\" clear? Would you book this hotel again?",
  ],
  drills: [
    {
      kind: "match",
      prompt: "A student writes to a lecturer. How does each sentence sound?",
      choices: ["Too informal", "Too aggressive", "Too humble", "Polite and clear"],
      items: [
        { text: "Could you please tell us which chapters the exam covers?", answer: 3, why: "It asks one clear question and says please once." },
        { text: "Hey doc, any news about the exam? :)", answer: 0, why: "\"Hey doc\" and the smiley belong in a chat with friends." },
        { text: "You still have not answered my email, and I need an answer today.", answer: 1, why: "It blames the reader and gives an order. Write \"I am following up on my email of Sunday\"." },
        { text: "I am extremely sorry to disturb your valuable time with my unimportant question.", answer: 2, why: "The apology is longer than the question. A normal question needs no apology." },
        { text: "I would like to change my project topic. May I see you on Monday at 10:00?", answer: 3, why: "It gives the purpose first and then asks for a specific time." },
        { text: "u said the slides will b online but i cant find them", answer: 0, why: "Chat spelling makes the writer look careless. Write full words and capital letters." },
      ],
    },
    {
      kind: "rewrite",
      prompt: "Rewrite this as a polite request to a colleague. Give the reason (the client presentation) and a time.",
      weak: "I want from you to send me the logo now.",
      model: "Could you please send me the logo by 13:00? I need it for the client presentation this afternoon.",
      points: ["Uses a question form such as \"Could you\"", "Gives the reason", "Gives an exact time instead of \"now\""],
      maxWords: 25,
      avoid: ["I want"],
      include: ["please", "logo", "presentation"],
    },
    {
      kind: "order",
      prompt: "Put the parts of this email into the right order.",
      items: [
        "Dear Ms. Sabri,",
        "I would like to report a broken chair in Lab 2.",
        "It is the third chair in the last row. The back came off this morning, and nobody was hurt.",
        "Could you have it removed before the next lab at 14:00?",
        "Thank you for your help.",
        "Yousef Amer, lab assistant",
      ],
      why: "Greeting, purpose, details, request with a time, closing, name. The word \"it\" in the details only makes sense after the chair is mentioned.",
    },
    {
      kind: "rewrite",
      prompt: "Write a better subject line. The email asks Hiba to check the budget of the web project before Tuesday.",
      weak: "Important!!! please read",
      model: "Web project: please check the budget by Monday",
      points: ["Names the project or topic", "Names the action", "Gives the date", "Has no exclamation marks and no \"urgent\""],
      maxWords: 10,
      avoid: ["!", "important", "please read"],
      include: ["budget"],
    },
    {
      kind: "spot",
      prompt: "This apology goes to a customer. Which part makes it weaker?",
      parts: ["We delivered your order two days late,", "and we are sorry.", "This was the fault of our new driver.", "We have returned the delivery fee to your card."],
      wrong: 2,
      fixed: "We had planned too many deliveries for that day.",
      why: "The customer bought from the company, not from the driver. Blaming one employee looks unprofessional. Say what went wrong in your own process.",
    },
    {
      kind: "spot",
      prompt: "Which part does **not** belong in a memo?",
      parts: ["To: All lab assistants. From: Ruba Saad. Date: 5 May 2027.", "Subject: Lab 4 closed on 12 May.", "Dear respected colleagues, I hope this memo finds you well.", "Lab 4 will be closed on 12 May while new network cables are installed."],
      wrong: 2,
      fixed: "(Delete this part.)",
      why: "A memo has no greeting. The heading block already says who writes to whom, so the text starts with the news.",
    },
  ],
  check: {
    question: "You must tell 40 employees that the office Wi-Fi password changes on Sunday. Everyone must reconnect their devices, and new employees will need the information later. What do you write?",
    options: [
      "A memo with the date, the reason and the steps to reconnect",
      "An email to one person in each room, who should tell the others",
      "A chat message on Sunday morning, after the password has changed",
      "An email to everyone that asks for opinions about the password",
    ],
    answer: 0,
    explanation: "It is an internal change, it affects everyone in the same way, and people will need it again. This is the typical job of a memo. It must arrive **before** the change. The new password itself should be given in a safer way than in a widely shared document.",
  },
  labs: [
    {
      id: "tw-04-lab1",
      title: "An email to the dean",
      scenario: `This is the course assignment for this week.

You are the leader of a student programming club. The club wants to hold a one-day programming contest for beginners in your faculty. You need permission from the **Dean of the Faculty** to use a computer lab on a Saturday.

Write the email. Use these facts, or change them for a similar event:

- date and time: Saturday, 8 May 2027, 09:00 to 14:00
- 30 students in 10 teams; one lab with at least 10 computers
- two lecturers have agreed to be present
- no budget is needed; the club brings water and prints the tasks
- you must know by 20 April to announce the contest`,
      requirements: [
        "Write a subject line that names the request and the date.",
        "Address the dean by the role, \"Dear Dean,\", and say who you are in one short sentence.",
        "Make the request in the first two sentences.",
        "Give only the details that the dean needs to decide. Think about cost, safety and benefit.",
        "Ask for an answer by a date, and explain the date politely.",
        "Close with your full name, role, student number and phone number. Use invented contact details in this exercise.",
      ],
      template: "email",
      minWords: 110,
      maxWords: 220,
      rubric: [
        { text: "The subject line names the request and the date", points: 2, clo: "CSLO1" },
        { text: "The greeting, closing and signature are correct and complete", points: 3, clo: "CSLO1" },
        { text: "The request is clear and appears in the first two sentences", points: 4, clo: "CSLO1" },
        { text: "The details answer the dean's likely questions: who, when, supervision, cost, benefit", points: 4, clo: "CSLO1" },
        { text: "The next step and the answer date are clear and politely explained", points: 2, clo: "CSLO1" },
        { text: "The tone is respectful and direct: no orders, and no exaggerated praise", points: 3, clo: "CSLO1" },
        { text: "Grammar, spelling and capital letters are correct", points: 2, clo: "CSLO1" },
      ],
      model: `**Subject:** Request to use a computer lab for a student contest, Saturday 8 May

Dear Dean,

I am the leader of the student programming club. I am writing to ask for permission to use one computer lab on Saturday, 8 May 2027, from 09:00 to 14:00, for a programming contest.

The contest is for beginners. Thirty students will work in ten teams and solve six short problems. It will help first-year students to practise for their final exams and to meet students from other sections.

- **Room:** one lab with at least ten computers
- **Supervision:** two lecturers have agreed to be present all day
- **Cost:** none for the faculty; the club brings water and prints the tasks
- **After the event:** the club will clean the room and check every computer with the lab assistant

If you agree, could you please let us know by 20 April? We would then have two weeks to announce the contest.

I would be happy to come to your office if you have any questions. Thank you for considering our request.

Kind regards,
Bilal Jaber
Leader, Student Programming Club
Student number 2024002
059-000-0000`,
    },
    {
      id: "tw-04-lab2",
      title: "A memo about shared laptops",
      scenario: `You coordinate the equipment in a small software company. The company has six laptops that employees can borrow for client visits. There are problems:

- Last month, two laptops were missing when a team needed them. Employees had taken them without telling anyone.
- One laptop came back with an empty battery just before a client visit.
- The new rules start on Monday, 7 June 2027: book the laptop in the shared calendar, keep it for at most three days, and return it charged to the cabinet in Room 5.
- An employee who needs a laptop for longer than three days should ask you.

Write the memo to all employees. Some of the readers caused the problems, and you must work with them tomorrow.`,
      requirements: [
        "Use a complete heading block: To, From, Date, Subject.",
        "Announce the change and its start date in the first sentence.",
        "Explain the reason with facts, without blaming anyone.",
        "Give the new rules as a parallel list of commands.",
        "Say what to do in the special case, and give one contact.",
        "Do not use a greeting or a closing.",
      ],
      template: "memo",
      minWords: 110,
      maxWords: 220,
      rubric: [
        { text: "The heading block is complete and the subject names the change", points: 3, clo: "CSLO1" },
        { text: "The first sentence gives the change and the start date", points: 3, clo: "CSLO1" },
        { text: "The reason uses facts and blames nobody", points: 4, clo: "CSLO1" },
        { text: "The rules are complete, correct and written as parallel commands", points: 4, clo: "CSLO1" },
        { text: "The special case and the contact are clear", points: 2, clo: "CSLO1" },
        { text: "The memo is easy to scan and fits on one page", points: 2, clo: "CSLO1" },
        { text: "Grammar, spelling and dates are correct", points: 2, clo: "CSLO1" },
      ],
      model: `**To:** All employees
**From:** Aya Darwish, Equipment Coordinator
**Date:** 31 May 2027
**Subject:** New booking rules for the shared laptops from 7 June

From Monday, 7 June, please book a shared laptop in the calendar before you take it.

We have six laptops for client visits. Last month, two of them were not in the cabinet when a team needed them, and nobody knew where they were. One laptop also had an empty battery just before a visit. With the calendar, everyone can see which laptops are free.

**When you borrow a laptop:**

1. Book it in the shared calendar "Laptops" with your name and the dates.
2. Take it from the cabinet in Room 5.
3. Keep it for at most three days.
4. Charge it fully before you return it.
5. Put it back in the cabinet, and end your booking in the calendar.

**If you need a laptop for more than three days,** write to me before you book. I will try to find one that you can keep longer.

If you have a laptop at home today, please return it or book it by Thursday, 3 June.

Questions and suggestions: aya.darwish@example.com`,
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "You need your supervisor's signature on a training form before Thursday. Which subject line is best?",
      options: [
        "Urgent request, please read as soon as possible",
        "Training form",
        "Training form: signature needed by Thursday, 6 May",
        "A small question from your student about a form",
      ],
      answer: 2,
      explanation: "It names the document, the action and the date. The supervisor can plan the task without opening the email. \"Urgent\" gives pressure but no information.",
    },
    {
      kind: "mcq",
      prompt: "A customer asks for a refund after 60 days. Your shop accepts returns for 30 days only. Which reply is the most professional?",
      options: [
        "We are sorry, but as you should know, refunds are only possible for 30 days.",
        "We cannot refund an order after 30 days. We can repair the device for free, because it has a two-year guarantee.",
        "Thank you for your message. We will look at your request and may contact you at some time in the future.",
        "Unfortunately, the system does not allow us to do this, so there is nothing that we can do for you.",
      ],
      answer: 1,
      explanation: "It says no clearly, gives the rule, and offers a real alternative. \"As you should know\" blames the customer, \"we will look at your request\" avoids the answer, and \"the system does not allow us\" hides behind a machine.",
    },
    {
      kind: "mcq",
      prompt: "Which sentence is the best **opening** for an email to a company that you do not know?",
      options: [
        "I hope you are having a great day and that all your family is well.",
        "My name is Firas, I am 21 years old, I live in a small town, and I study software engineering.",
        "You probably receive many emails, so I am sorry to send you one more.",
        "I am writing to ask whether you accept summer trainees in web development.",
      ],
      answer: 3,
      explanation: "The reader understands the purpose in one sentence and can forward the email to the right person. The name belongs in the signature. A short kind wish is acceptable, but it should not replace the purpose.",
    },
    {
      kind: "mcq",
      prompt: "You send an invitation to 200 former students who do not know each other. Where do you put their addresses?",
      options: ["In \"Bcc\", with your own address in \"To\"", "In \"To\", because they all are readers", "In \"Cc\", so that everyone gets a copy", "In the text of the email, as a list"],
      answer: 0,
      explanation: "With \"To\" or \"Cc\", every person sees 199 private addresses, and one \"Reply all\" reaches everyone. \"Bcc\" hides the addresses.",
    },
    {
      kind: "tf",
      prompt: "A memo should end with \"Kind regards\" and the name of the sender, like an email.",
      answer: false,
      explanation: "The **From** line already names the sender. A memo ends with the last useful information, often a contact for questions.",
    },
    {
      kind: "short",
      prompt: "You promised a client a report for Sunday, but it will be ready on Tuesday. Write the message in 3 to 5 sentences.",
      modelAnswer: `Dear Ms. Farah,

The test report will reach you on Tuesday, 11 May, and not on Sunday as I promised. I am sorry for the delay. Two of the tests gave unclear results, and we are repeating them today. I can send you the finished sections on Sunday if they help you to prepare your meeting.

Kind regards, Omar Saleh`,
      rubric: [
        "States the new date clearly, near the beginning (1 point)",
        "Apologizes once, in a direct way (1 point)",
        "Gives a short and honest reason without blaming a person (1 point)",
        "Offers something useful or says what happens next, in a polite tone (1 point)",
      ],
    },
    {
      kind: "order",
      prompt: "Put the parts of this memo into the right order.",
      items: [
        "To: All sales staff · From: Dana Issa · Date: 1 March 2027",
        "Subject: Customer database closed on Friday, 5 March",
        "The customer database will be closed on Friday, 5 March, from 12:00 to 18:00.",
        "During this time, we will move it to a faster server.",
        "Before 12:00, please print the customer list that you need for the afternoon.",
        "If you have a question, call me at extension 000.",
      ],
      explanation: "Heading block, subject, the change, the reason, the action, the contact. \"During this time\" and \"it\" refer to the sentence with the closing times.",
    },
    {
      kind: "bugfix",
      prompt: "An assistant sends this email to a supplier of network equipment. What is the **main** weakness?",
      buggyCode: `Subject: Order

Dear Ms. Rahhal,

We ordered some switches from you some time ago, and there is a
problem with them. We are not happy about this. We hope that you will
do something about it soon.

Kind regards,
Nour Salem`,
      fixedCode: `Subject: Order 1182: two of ten switches do not start

Dear Ms. Rahhal,

Two of the ten switches in order 1182, delivered on 4 April, do not
start. We tested them with three different power cables.

Could you send two replacements by 15 April? We open a new office on
that day. I can return the faulty switches this week.

Kind regards,
Nour Salem, IT Department, 059-000-0000`,
      lang: "prose",
      options: [
        "The greeting is too formal for a supplier",
        "The complaint has no facts and no clear request",
        "The email is too polite, so the supplier will ignore it",
        "The email should be a memo, because it is about an order",
      ],
      answer: 1,
      explanation: "The supplier cannot act: which order, how many switches, what problem, and what should happen by when? The improved email answers these questions and stays polite. A memo is for readers inside your own organization.",
    },
  ],
};

export default lesson;
