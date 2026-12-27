import type { TwLesson } from "../../types/content";

const lesson: TwLesson = {
  id: "tw-02",
  number: 2,
  title: "Elements of Technical Writing",
  subtitle: "Clear, short, active and exact sentences, and a layout that readers can scan",
  weeks: "Week 2",
  clos: { official: ["CSLO1"], practiced: [] },
  objectives: [
    "Write sentences that have **one meaning** and one main idea.",
    "Remove words that add nothing, and keep every fact.",
    "Choose between **active** and **passive** voice for a reason.",
    "Replace vague words with numbers, units and names, and write them consistently.",
    "Organize a page with useful headings and **parallel** lists, and revise it in four passes.",
  ],
  concepts: [
    {
      title: "Clear: one reading, one meaning",
      body: `A clear sentence is understood **the first time**. Three habits help most.

- **One main idea per sentence.** If you have written "and" three times, use full stops.
- **Say what "it" is.** Repeat the noun when "it", "this" or "they" could mean two things.
- **One word for one thing.** Do not write "user", "client" and "customer" for the same person. In an essay, variety is nice. In a manual, the reader thinks you mean three people.`,
      code: `Unclear: When the client sends the token to the server, it checks it.
Clear:   The client sends the token to the server. The server checks
         that the token is valid.`,
      lang: "prose",
      callout: { tone: "tip", text: "Most of your sentences should have 10 to 20 words. A sentence longer than 25 words usually hides two sentences." },
    },
    {
      title: "Concise: every word works",
      body: `Concise does not mean "very short". It means **no wasted words**. Many long phrases have a short form.

| Instead of | Write |
| --- | --- |
| due to the fact that | because |
| in order to | to |
| at this point in time | now |
| has the ability to | can |
| make a decision | decide |
| perform an installation of | install |
| a large number of | many, or the number |

Watch the pattern "make a decision" or "perform an analysis". The real action is hiding in a noun. Bring back the verb: **decide**, **analyze**.`,
      callout: { tone: "warn", text: "Do not cut facts. \"The server failed\" is shorter than \"The server failed at 03:10\", but it is not better." },
    },
    {
      title: "Active voice first",
      body: `In the **active voice**, the subject does the action. The reader sees at once who does what.

| Voice | Example |
| --- | --- |
| Passive | The configuration file was deleted. |
| Active | The update script deleted the configuration file. |

The passive is right when:

- the person is unknown or not important: "The laptop **was stolen** on Friday."
- the receiver of the action is the topic: "Passwords **are stored** as hashes."

It is wrong when it hides who is responsible: "Mistakes were made during the update."`,
      callout: { tone: "tip", text: "Quick test: if you can add \"by someone\" after the verb, the sentence is passive. Then ask whether the reader needs to know who." },
    },
    {
      title: "Concrete words and real numbers",
      body: `Vague words make the reader guess. Ask the question behind the word, then write the answer.

| Vague | Ask | Concrete |
| --- | --- | --- |
| The page is **slow** | How many seconds? | The page opens in 9 seconds |
| **Many** users complained | How many? | 23 users complained |
| Update it **soon** | By when? | Update it by Thursday at 12:00 |
| There is a **problem** with the database | What happens? | The database rejects every new order |
| The files are **big** | How big? | Each file is about 2 GB |

If you do not know the number, say so: "We have not measured the time yet."`,
    },
    {
      title: "Numbers and units",
      body: `A wrong unit can break a system or a budget.

- Put a **space** between number and unit: 16 GB, 230 V, 40 ms.
- **MB** is megabytes and **Mb** is megabits. 1 byte = 8 bits, so a 100 Mbit/s line moves at most 12.5 MB in one second.
- Start a decimal with zero: **0.5 s**, not .5 s.
- Use one unit in one comparison: "0.8 s and 1.2 s", not "800 ms and 1.2 s".
- Write dates with the month as a word. **04/05/2027** is April in one country and May in another. **4 May 2027** is safe.
- Give only the digits you trust. An average of five tests is "2.4 s", not "2.41673 s".`,
      callout: { tone: "info", text: "Style guides differ about small numbers in words (\"three\" or \"3\"). A common choice: digits with every unit, words for one to nine in other sentences. Choose one rule and keep it." },
    },
    {
      title: "Parallel structure",
      body: `Items that do the same job should have the **same grammar**. The reader then compares the content and does not fight the form.

Check a list like this: read the opening words with **each** item. Every pair must make a correct sentence.`,
      code: `NOT PARALLEL                     PARALLEL
The app can:                     The app can:
- send messages                  - send messages
- sharing photos                 - share photos
- the user deletes a chat        - delete a chat
- notifications                  - show notifications`,
      lang: "prose",
      callout: { tone: "tip", text: "The same rule works inside a sentence: \"The tool is fast, free and easy to install\", not \"fast, free and it installs easily\"." },
    },
    {
      title: "Headings and lists that guide the eye",
      body: `Most readers scan a page before they read it.

**Headings** should say what the section tells the reader.

| Weak heading | Useful heading |
| --- | --- |
| Introduction | What this tool does |
| Information | Fees and deadlines |
| Problems | Why the upload fails |

**Lists**

- Introduce the list with a sentence.
- Use **numbers** when the order matters, and bullets when it does not.
- Keep three to seven items. Group a longer list under two headings.
- Do not turn every paragraph into a list. Reasons and explanations need full sentences.`,
    },
    {
      title: "Revise in four passes",
      body: `Nobody sees every problem in one reading. Look for one kind of problem at a time.

1. **Content:** Is it true? Is something missing? Can the reader act?
2. **Structure:** Is the main point first? Do the headings tell the story?
3. **Sentences:** Is each one clear, short and active? Are the lists parallel?
4. **Surface:** spelling, grammar, units, names, numbers.

Start with content. It makes no sense to correct the commas in a paragraph that you will delete.`,
      callout: { tone: "tip", text: "Read your text aloud, or let the computer read it to you. Your ear finds long sentences and missing words that your eye skips. In English, check three things twice: *the/a*, the *-s* in \"it works\", and *is/are*." },
    },
  ],
  visual: {
    kind: "trim",
    samples: [
      {
        text: "It is important to note that the server restarts automatically every night at 02:00.",
        cut: ["It is important to note that", "automatically"],
        result: "The server restarts every night at 02:00.",
      },
      {
        text: "The main function of this script is that it deletes old log files from the server in an automatic way.",
        cut: ["main function of this", "is that it", "in an automatic way"],
        result: "The script deletes old log files from the server.",
      },
      {
        text: "Each and every user must actually change their own personal password before the date of 1 May.",
        cut: ["and every", "actually", "own personal", "the date of"],
        result: "Each user must change their password before 1 May.",
      },
      {
        text: "As a matter of fact, the test failed because of the simple reason that the file was empty in nature.",
        cut: ["As a matter of fact,", "of the simple reason that", "in nature"],
        result: "The test failed because the file was empty.",
      },
      {
        text: "There are three developers who are currently working on the payment module at the present time.",
        cut: ["There are", "who", "currently", "at the present time"],
        result: "Three developers are working on the payment module.",
      },
      {
        text: "If you happen to have any questions at all about the new system, please do not hesitate to write to the help desk.",
        cut: ["happen to", "any", "at all", "do not hesitate to"],
        result: "If you have questions about the new system, please write to the help desk.",
      },
      {
        text: "The function returns back a list that contains all of the names which were found in the file.",
        cut: ["back", "of the", "which were"],
        result: "The function returns a list that contains all names found in the file.",
      },
    ],
  },
  visualIntro: "Remove the word groups that carry no information and watch the word count. Before you cut a group, ask: does the reader lose a fact? If not, it can go.",
  rewrites: [
    {
      title: "A status update that hides the date",
      context: "A project team writes to its team leader, who plans the release. The leader needs the new date and the reason.",
      weak: "Due to the fact that we had some problems with the API, we were not able to finish the work in time, and also there was a delay of a number of days because one member was sick, so for this reason the login page will be finished at a later time.",
      strong: "The login page will be ready on 12 April, three days late. The payment company's API rejected our test key for two days, and one team member was ill for one day. The other four pages are on schedule.",
      edits: [
        { reason: "Structure", before: "the login page will be finished at a later time", after: "The login page will be ready on 12 April", why: "The leader needs the date, so it comes first. \"A later time\" cannot be put in a plan." },
        { reason: "Conciseness", before: "Due to the fact that", after: "The payment company's API rejected", why: "This wordy opening means \"because\". A direct sentence with subject and verb does not need it." },
        { reason: "Clarity", before: "some problems with the API", after: "API rejected our test key for two days", why: "It names the problem. The leader can now call the right person." },
        { reason: "Accuracy", before: "a delay of a number of days", after: "three days late", why: "Every number is \"a number\". Say which one." },
        { reason: "Audience", before: "the work", after: "The other four pages are on schedule.", why: "\"The work\" could mean the whole project. The leader will worry about the rest, so answer the question before they ask it." },
      ],
    },
    {
      title: "A problem report that nobody can act on",
      context: "A student in a project group describes an error to the other members, who will continue the work tomorrow.",
      weak: "The problem was noticed in the application by some users and it was tried to be solved but it is still happen sometimes. The photos is maybe the reason. More testing should be done.",
      strong: "On Sunday, three users reported that the app closes when they upload a photo. Rania limited photos to 10 MB, but the app still closed in 2 of 15 tests. Both photos were in HEIC format, so the format may be the cause. Tareq will test 20 HEIC photos tomorrow.",
      edits: [
        { reason: "Clarity", before: "The problem was noticed in the application by some users", after: "three users reported that the app closes when they upload a photo", why: "The active sentence says who saw what, and when it happens. \"The problem\" told us nothing." },
        { reason: "Evidence", before: "it is still happen sometimes", after: "the app still closed in 2 of 15 tests", why: "\"Sometimes\" could be 1% or 50%. The count shows how serious the error is. The verb is also corrected: \"it still happens\"." },
        { reason: "Clarity", before: "it was tried to be solved", after: "Rania limited photos to 10 MB", why: "This passive form is not correct English, and it hides who did what. The next person must know what was already tried." },
        { reason: "Accuracy", before: "The photos is maybe the reason.", after: "so the format may be the cause", why: "\"May be\" shows honestly that this is not proved, and the sentence gives the reason for the guess." },
        { reason: "Structure", before: "More testing should be done.", after: "Tareq will test 20 HEIC photos tomorrow.", why: "A passive wish has no owner. A name, an action and a date make it a plan." },
      ],
    },
    {
      title: "A list in four different grammars",
      context: "A student writes the requirements of a clinic booking system for the programmers in the group.",
      weak: `**Some information**

The system should have good things for the users such as:

- The registration of patients.
- To book an appointment and also changing it.
- The doctor he can see his appointments.
- Fast.`,
      strong: `**What the booking system must do**

The system must:

- register patients with a name and a phone number
- let patients book, change and cancel an appointment
- show doctors their appointments for the day
- display every page in less than 2 seconds`,
      edits: [
        { reason: "Structure", before: "Some information", after: "What the booking system must do", why: "The heading now tells the programmers what they will find under it." },
        { reason: "Clarity", before: "should have good things for the users such as", after: "The system must:", why: "\"Good things\" has no meaning. The short opening works with every item in the list." },
        { reason: "Structure", before: "To book an appointment and also changing it.", after: "let patients book, change and cancel an appointment", why: "Every item now starts with a verb, and the three actions have the same form." },
        { reason: "Grammar", before: "The doctor he can see his appointments.", after: "show doctors their appointments for the day", why: "English does not repeat the subject (\"the doctor he\"). The plural also avoids \"his\", because doctors are women and men." },
        { reason: "Accuracy", before: "Fast.", after: "display every page in less than 2 seconds", why: "A programmer can test \"2 seconds\". Nobody can test \"fast\"." },
      ],
    },
  ],
  model: {
    title: "An annotated article: how websites check your password",
    intro: "A short article for a student magazine. The readers use computers every day but do not study computer science. Notice how each section answers one question, and how the difficult words arrive one at a time.",
    parts: [
      { label: "Title", text: "**How a Website Checks Your Password Without Storing It**", note: "It promises an answer to a question that the reader may really have. Compare it with \"Password Hashing\", which speaks only to people who already know the answer." },
      { label: "Opening", text: "A well-designed website does not know your password. It keeps only a kind of fingerprint of the password, called a **hash**. This article explains what a hash is, how it is used when you log in, and what it cannot protect you from.", note: "The main point is in the first sentence. The last sentence is a small map of the article: three topics in the order of the sections." },
      { label: "Definition", text: "A **hash** is a value of fixed length that a program calculates from a text. The same text always gives the same hash. However, nobody can calculate the text back from the hash. It is easy in one direction and practically impossible in the other.", note: "The new word is defined at once: the class (a value) and then the special features. The word \"hash\" is repeated instead of being replaced by \"code\" or \"key\"." },
      {
        label: "Process",
        text: `When you create an account, the website calculates the hash of your password and saves only this hash. Later, when you log in:

1. You type your password.
2. The website calculates the hash of what you typed.
3. It compares the new hash with the saved hash.
4. If the two are equal, you are logged in.`,
        note: "The steps happen in a fixed order, so they are numbered. All steps have the same form: subject, verb in the present tense, object.",
      },
      { label: "Reason", text: "Why is this safer? If criminals steal the database, they get hashes and not passwords. They must then guess passwords one by one and compare the results. Good systems use a hash method that is slow on purpose, and add a different random value, called a **salt**, to each password. Both make guessing much harder.", note: "A short question introduces the explanation. The passage says \"much harder\", not \"impossible\", because weak passwords can still be guessed." },
      { label: "Limits", text: "Hashing does not help if you use a short, common password such as a name with a birth year. It also does not help if you type your password into a false website. Use a long password that is different for every site.", note: "An honest limit makes the article more trustworthy. The last sentence turns the limit into advice that the reader can follow today." },
      { label: "Conclusion", text: "One practical sign is worth knowing. If you click \"Forgot password\" and a website sends you your **old** password, the website has saved the password itself. Change it, and do not use it anywhere else.", note: "The conclusion does not repeat the article. It gives the reader one useful thing to take away. Avoid \"In conclusion, we can say that …\"." },
    ],
  },
  activity: [
    "**Cut (5 min).** Each student writes a paragraph of five sentences about a problem with a computer or phone. Count the words.",
    "**Exchange (5 min).** Swap with a partner. Underline every word that could go without losing a fact. Write \"how many?\", \"when?\" or \"who?\" next to each vague word.",
    "**Rewrite (5 min).** The writer answers the questions and rewrites the paragraph with at most 70% of the original words.",
    "**Voice hunt (5 min).** In both versions, find every passive verb. Decide together: does the reader need to know who did it?",
    "**Share (5 min).** Two pairs show both versions on the board. The class names the edit that helped most: a cut, a number, an active verb or a better order.",
  ],
  drills: [
    {
      kind: "spot",
      prompt: "Which item breaks the parallel structure of this list?",
      parts: ["The script can compress the files,", "copy them to the server,", "deleting the old copies,", "and send a report by email."],
      wrong: 2,
      fixed: "delete the old copies,",
      why: "After \"can\", every item must be a base verb: compress, copy, **delete**, send.",
    },
    {
      kind: "rewrite",
      prompt: "Make this sentence shorter without losing a fact. The reader is a user of the system.",
      weak: "In order to have the ability to use the system, it is necessary for you to perform the installation of the certificate prior to 1 June.",
      model: "To use the system, install the certificate before 1 June.",
      points: ["Uses the verb \"install\" and not the noun \"installation\"", "Speaks to the reader directly", "Keeps both facts: the certificate and the date"],
      maxWords: 13,
      avoid: ["in order to", "installation", "prior to", "ability"],
      include: ["certificate", "1 June"],
    },
    {
      kind: "match",
      prompt: "What is the main weakness of each sentence?",
      choices: ["Vague", "Wordy", "Unclear \"it\" or \"this\"", "Passive hides the person"],
      items: [
        { text: "The backup takes quite a long time.", answer: 0, why: "How long? Give the minutes." },
        { text: "The router is connected to the switch, and it must be replaced.", answer: 2, why: "\"It\" may be the router or the switch. Repeat the noun." },
        { text: "The wrong table was deleted during the update.", answer: 3, why: "The team needs to know who or what deleted it, so that it does not happen again." },
        { text: "At this point in time, we are in the process of testing the printer.", answer: 1, why: "\"We are testing the printer now\" says the same in six words." },
        { text: "Several students had some issues with the exam page.", answer: 0, why: "How many students, and what happened to them?" },
        { text: "Omar sent Sami the new file, but this caused a conflict.", answer: 2, why: "\"This\" could be the sending or the file itself. Write \"the new file overwrote …\"." },
      ],
    },
    {
      kind: "rewrite",
      prompt: "Rewrite in the active voice. The people are Hiba (tested the module) and Bilal (found the error).",
      weak: "The module was tested on Monday and an error in the date format was found.",
      model: "Hiba tested the module on Monday, and Bilal found an error in the date format.",
      points: ["Each verb has the right person as its subject", "Keeps the day and the kind of error"],
      maxWords: 20,
      avoid: ["was tested", "was found"],
      include: ["Hiba", "Bilal", "Monday", "date format"],
    },
    {
      kind: "order",
      prompt: "Put the four revision passes, and the step after them, into an efficient order.",
      items: [
        "Check that the facts are true and complete.",
        "Move the main point to the start and check the headings.",
        "Shorten long sentences and make the lists parallel.",
        "Correct spelling, units and punctuation.",
        "Send the document to the reader.",
      ],
      why: "Work from large to small. If you correct spelling first, you may later delete the same paragraph, and new sentences bring new mistakes.",
    },
    {
      kind: "spot",
      prompt: "One part of this sentence uses a number or unit incorrectly. The writer means the size of a file in megabytes.",
      parts: ["On 4 May 2027,", "the server sent a 25 Mb file", "in 2.5 s", "over a 100 Mbit/s connection."],
      wrong: 1,
      fixed: "the server sent a 25 MB file",
      why: "**MB** is megabytes and **Mb** is megabits. 25 MB is 200 megabits, which needs at least 2 s on this line, so 2.5 s is realistic.",
    },
  ],
  check: {
    question: "A sentence in a user guide says: \"The settings file must be saved before the program is closed, or it will be lost.\" What is the best improvement?",
    options: [
      "Save the settings file before you close the program, or you will lose your changes.",
      "The settings file must be saved by the user before it is closed, or it will be lost.",
      "It is very important to save the settings file before the closing of the program.",
      "Settings files should always be saved, because losing a settings file is a problem.",
    ],
    answer: 0,
    explanation: "It speaks to the reader with an active verb, and it says exactly what is lost: the changes. In the original, \"it\" could be the file or the program. The other versions keep the passive or drop the consequence.",
  },
  labs: [
    {
      id: "tw-02-lab1",
      title: "Article: What Is Technical Writing?",
      scenario: `This is the course assignment for this week.

Write an article with the title **"What Is Technical Writing?"** for the website of your faculty. The readers are first-year IT and engineering students. They have never heard the term, and many of them believe that programmers do not need to write.

Your article should change their mind with clear examples. It should not sound like an advertisement.`,
      requirements: [
        "Answer the question of the title in your first two sentences, in your own words.",
        "Explain how technical writing differs from an essay **or** from marketing, with one example.",
        "Describe at least three qualities of good technical writing. Support each one with a short example.",
        "Show where IT people write in their work, with at least three kinds of documents.",
        "Use informative headings, short paragraphs and at most two lists.",
        "End with something the reader can do this week.",
        "Use your own words. If you take an idea or a sentence from a source, name the source.",
      ],
      template: "article",
      minWords: 300,
      maxWords: 500,
      rubric: [
        { text: "The first two sentences answer the question in the title", points: 3, clo: "CSLO1" },
        { text: "The difference from essays or marketing is explained with a clear example", points: 3, clo: "CSLO1" },
        { text: "Three qualities are described, each with a concrete example", points: 4, clo: "CSLO1" },
        { text: "Content fits first-year readers: terms are explained and examples are familiar", points: 3, clo: "CSLO1" },
        { text: "Headings are informative, paragraphs have one idea, and lists are parallel", points: 3, clo: "CSLO1" },
        { text: "Sentences are clear, concise and mostly active, with correct grammar", points: 3, clo: "CSLO1" },
        { text: "The text is the student's own, and any source is named", points: 1, clo: "CSLO1" },
      ],
      model: `**What Is Technical Writing?**

Technical writing gives people the information they need to do a task, to choose between options, or to understand how something works. If you have ever followed a lab sheet or read an error message, you have used it.

**How is it different from an essay?**

In a school essay, you discuss an idea and show your teacher how well you can write. A technical text has another job: the reader wants to finish something.

Imagine that you write about a washing machine. An essay might describe how machines changed family life. A technical text says: "Use at most 7 kg of clothes. Close the door until you hear a click."

**What makes it good?**

*It is clear.* The reader understands each sentence the first time. "Restart the router" is clear. "It should be restarted" leaves two questions: what is "it", and who should do it?

*It is exact.* "The update takes a while" does not help. "The update takes 20 minutes" lets the reader decide whether to start now or after lunch.

*It is short.* A technical text keeps every fact and removes the empty words. "Because" replaces "due to the fact that".

**Do programmers really write?**

Yes, every day. A programmer who builds a small online shop also writes:

- a README that explains how to run the project
- bug reports that help a teammate repeat an error
- emails that ask the client for a decision
- a user guide for the people who will manage the shop

Good code with bad documentation causes real trouble. If nobody can install your program, nobody can use it. If your bug report says only "it does not work", your teammate must come back and ask you what you did.

**Can you learn it?**

Yes. Technical writing needs no special talent and no difficult vocabulary. It needs one habit: think about the reader before you write. Who are they? What do they already know? What will they do next?

**Try it this week**

Choose something you know how to do, such as connecting a phone to a printer. Write the steps in fewer than 100 words. Then give them to a friend, and watch without speaking. The place where your friend stops is the place where your writing needs work.`,
    },
    {
      id: "tw-02-lab2",
      title: "Half the words, all the facts",
      scenario: `A colleague wrote this note for the manager of a small data center. The manager has two minutes to read it before a meeting.

*"I would like to inform you that in the past period of time there was a problem that happened in the server room which is related to the temperature. It was noticed by us that the temperature was increased and it reached to 31 degrees on 9 July in the afternoon at 14:00, whereas it is well known that the normal temperature is 22 degrees. After making an investigation of the reason, it was found that one of the two air conditioners was stopped because its filter was very dirty. The filter was cleaned by Firas and after two hours the temperature became normal again. No servers were stopped and this is a good thing. In order to avoid the repetition of this problem in the future, it is suggested that the filters should be cleaned every month and also the buying of a sensor that sends an alarm message, and its price is about 45 dollars. We need your approval for the sensor."*

Revise the note. Then explain three of your changes.`,
      requirements: [
        "Put the request to the manager in the first two sentences.",
        "Keep every fact that the manager needs: temperatures, date, cause, effect, action, prevention and price.",
        "Reduce the note itself to **at most 95 words**. The original has about 165.",
        "Use active verbs, and name who did the work.",
        "Under the heading \"Three changes\", explain three edits in one sentence each: what you changed and why it helps this reader.",
      ],
      template: "article",
      minWords: 110,
      maxWords: 190,
      rubric: [
        { text: "The request and its price are in the first two sentences", points: 4, clo: "CSLO1" },
        { text: "All needed facts are present and correct", points: 4, clo: "CSLO1" },
        { text: "The note has at most 95 words and no wordy phrases", points: 4, clo: "CSLO1" },
        { text: "Verbs are active and the actions have owners", points: 3, clo: "CSLO1" },
        { text: "Three changes are explained with a reason that refers to the reader", points: 3, clo: "CSLO1" },
        { text: "Grammar, spelling and units are correct", points: 2, clo: "CSLO1" },
      ],
      model: `**Server room temperature: approval for a sensor**

Please approve a temperature sensor for the server room. It costs about $45 and sends a message when the room becomes too warm.

On 9 July at 14:00, the server room reached 31 °C. The normal temperature is 22 °C. One of the two air conditioners had stopped because its filter was dirty. Firas cleaned the filter, and the temperature was normal again after two hours. No server stopped.

To prevent this problem, we will also clean both filters every month.

**Three changes**

1. I moved the request to the start, because the manager has two minutes and must decide.
2. I changed "The filter was cleaned by Firas" to "Firas cleaned the filter", which is shorter and shows who did the work.
3. I removed "this is a good thing" and "it is well known that", because they give the manager no information.`,
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "Which version of this warning is the clearest for a user?",
      options: [
        "It should be noted that disconnection during the update may result in damage.",
        "Damage could be caused if the device is disconnected while it is updating.",
        "The device must not be disconnected at any point in time during the update.",
        "Do not disconnect the device during the update. You could damage it.",
      ],
      answer: 3,
      explanation: "It gives a direct command and then the reason, in 12 words. The others hide the action in passive verbs or in the noun \"disconnection\".",
    },
    {
      kind: "mcq",
      prompt: "In which sentence is the **passive voice** the better choice?",
      options: [
        "The meeting was forgotten by me, and I am sorry about that.",
        "The road to the data center was closed because of heavy snow.",
        "The new version was installed by Dana on all of the lab computers.",
        "The decision was made by our team to change the database.",
      ],
      answer: 1,
      explanation: "The topic is the road, and nobody needs to know who closed it. In the other sentences the person is known and important, so the active voice is shorter and clearer.",
    },
    {
      kind: "mcq",
      prompt: "A list starts with \"Before the exam, check that you have:\". Which item keeps the list parallel?",
      options: [
        "a charged laptop",
        "charging your laptop",
        "to charge your laptop",
        "your laptop is charged",
      ],
      answer: 0,
      explanation: "\"You have\" needs a noun: \"you have a charged laptop\". Read the opening words with each item, and the error becomes easy to hear.",
    },
    {
      kind: "mcq",
      prompt: "You reduce \"In the event that the light is red in color, make contact with Aya, who is responsible for the server.\" Which result keeps **all** the useful information?",
      options: [
        "If the light is red, contact someone.",
        "Contact Aya about the light on the server.",
        "If the light is red, contact Aya, who is responsible for the server.",
        "In the event of a red light, make contact with Aya, the responsible person.",
      ],
      answer: 2,
      explanation: "It replaces \"in the event that\" with \"if\" and \"make contact with\" with \"contact\". The two shortest versions lose the person or the condition. The version with \"in the event of\" stays wordy and loses \"for the server\".",
    },
    {
      kind: "tf",
      prompt: "In a user manual, it is good style to call the same button \"Send\", \"Submit\" and \"Confirm\" in different sentences, so that the text does not become boring.",
      answer: false,
      explanation: "The reader will look for three buttons. In technical writing, use **one name for one thing**, and use the exact name that is on the screen.",
    },
    {
      kind: "short",
      prompt: "Revise this sentence and explain two of your changes: \"There was a big number of errors that was happened in the system last week because of the network.\"",
      modelAnswer: `**Revised:** "Last week, the ordering system failed 40 times because the network connection was lost."

**Changes:** I replaced "a big number of errors" with a number and a specific event, so that the reader can judge how serious it is. I removed "There was … that was happened", which is wordy and not correct, and used a direct subject and verb: "the ordering system failed". (The number and the system name are examples. In a real report, use the measured values.)`,
      rubric: [
        "The revised sentence has a direct subject and an active verb (1 point)",
        "\"A big number\" is replaced by a number or an honest estimate (1 point)",
        "\"Was happened\" is corrected: \"happened\" has no passive form (1 point)",
        "Two changes are explained with a reason, not only listed (1 point)",
      ],
    },
    {
      kind: "order",
      prompt: "These sentences form one paragraph about a failed update. Put them into a logical order for a manager.",
      items: [
        "The accounting program will be available again at 15:00 today.",
        "It stopped at 09:20, after an automatic update.",
        "The update needs a newer version of the database, which was not installed.",
        "Salma is installing that version now.",
        "To prevent this, we will test each update on one computer first.",
      ],
      explanation: "The manager first needs the effect and the time. Then come the event, its cause, the action now, and the prevention. The words \"it\", \"the update\", \"that version\" and \"this\" each point back to the sentence before.",
    },
    {
      kind: "bugfix",
      prompt: "This paragraph is from instructions for new lab assistants. What is the **main** problem?",
      buggyCode: `The computers and the projectors are checked every morning, and if they
have a problem it is written in the book and it is reported to them
before the first lecture, and they fix it.`,
      fixedCode: `Every morning before the first lecture:

1. Check all computers and projectors.
2. Write each fault in the lab book.
3. Report the fault to the technicians, who will repair it.`,
      lang: "prose",
      options: [
        "The paragraph uses too many technical terms for new assistants",
        "The paragraph should start with the history of the lab",
        "The reader cannot see who does what, because of passives and unclear pronouns",
        "The sentence is in the present tense, but instructions need the future tense",
      ],
      answer: 2,
      explanation: "\"They\" means the machines in one place and the technicians in another, and the passive verbs hide that the new assistant must do the work. Numbered commands with clear nouns solve both problems.",
    },
  ],
};

export default lesson;
