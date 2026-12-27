import type { TwLesson } from "../../types/content";

const lesson: TwLesson = {
  id: "tw-08",
  number: 8,
  title: "The Description Challenge",
  subtitle: "Describe an object, a process, and a system so well that a partner can draw or build it",
  weeks: "Week 8",
  clos: { official: ["CSLO1"], practiced: [] },
  objectives: [
    "Describe an **object** in a fixed order: what it is, overall shape, parts, positions, sizes.",
    "Describe a **process** as stages with a clear start, a clear end, and an actor in every stage.",
    "Describe a **system** by its parts, the connections between them, and what moves along each connection.",
    "Tell a description from **instructions**, and write a useful README and bug report.",
    "Review the main ideas of weeks 1 to 7 before the midterm exam.",
  ],
  concepts: [
    {
      title: "The test: can your partner draw it?",
      body: `A description is good when the reader can **draw, build, or check** the thing without asking you a question.

First decide what you are describing. Each kind answers different questions.

| Kind | Example | The reader asks |
| --- | --- | --- |
| **Object** | a card reader | What does it look like? Which parts does it have, and where? |
| **Process** | how a login works | What happens first, next, and last? Who or what does it? |
| **System** | a small office network | Which parts are there? How are they connected? |

Many real documents need all three, but not in the same paragraph.`,
      callout: { tone: "tip", text: "Every question your partner asks shows you a missing fact. Write the questions down. They are your list of corrections." },
    },
    {
      title: "Object: from the whole to the parts",
      body: `Start with the big picture. Then move in **one direction**: top to bottom, left to right, or outside to inside.

1. Name it and say what it does.
2. Give the overall shape, size, and color.
3. Say where the reader is standing: "seen from the front".
4. Describe the parts in order, each with its position.

If you start with a small detail, the reader has nowhere to put it.`,
      code: `The card reader is a wall-mounted box that reads student cards.
It is a white rectangle, 12 cm high, 8 cm wide, and 2 cm deep.
Seen from the front, it has three parts, from top to bottom:
a round status light, 1 cm wide, centered 1 cm below the top edge;
a black square reading area, 6 cm wide, in the middle;
and one line of gray text, "Hold card here", below the square.`,
      lang: "prose",
    },
    {
      title: "Replace opinions with facts",
      body: `Words such as *small*, *near*, and *fast* mean something different to every reader. A number, a comparison, or a position means the same to all of them.

| Vague | Precise |
| --- | --- |
| a small screen | a 7-inch touch screen |
| near the door | on the right of the door, 1.2 m above the floor |
| some ports | four Ethernet ports in one row |
| a nice blue button | a blue rectangular button with the white text "Pay" |
| the page loads slowly | the page loads in 9 seconds on the lab Wi-Fi |

If you cannot measure, compare with something the reader knows: "about the size of a bank card".`,
      callout: { tone: "warn", text: "Use one name for one thing. If you write *reader*, then *device*, then *scanner*, your partner will draw three boxes." },
    },
    {
      title: "Process: stages with a start and an end",
      body: `A process description explains **how something happens**. The reader wants to understand it, not to do it.

- Say what **starts** it and what **ends** it.
- Give one stage per sentence or list item.
- Name the actor: the app, the server, the user.
- Use the **present simple**: it happens the same way every time.
- Describe the branch: what happens when a check fails?`,
      code: `The process starts when a student holds a card near the reader.
1. The reader sends the card number to the server.
2. The server looks for the number in the list of allowed cards.
3. If the number is in the list, the server unlocks the door for 5 seconds.
   If it is not, the reader shows a red light and the door stays locked.
4. The server saves the time, the card number, and the result.
The process ends when the light turns off.`,
      lang: "prose",
    },
    {
      title: "System: parts, then connections",
      body: `A system is more than a list of parts. Describe it in three passes:

1. **Purpose and count:** "The network connects 12 office computers to the internet. It has three kinds of device."
2. **Parts:** one sentence for each part and its job.
3. **Connections:** what is connected to what, how, and what moves between them.

| Weak | Strong |
| --- | --- |
| The computers are connected with the switch and the router. | Each of the 12 computers has one cable to the switch. One cable connects the switch to the router. |

The weak sentence allows several different drawings. The strong one allows only one.`,
      callout: { tone: "tip", text: "Give the number of parts first. The reader then knows when the drawing is complete." },
    },
    {
      title: "Description or instructions?",
      body: `Both talk about steps, so students often mix them.

| | Description of a process | Instructions |
| --- | --- | --- |
| Reader wants to | **understand** it | **do** it |
| Verb form | "The app **sends** a code." | "**Enter** the code." |
| Subject | the part that acts | *you* (not written) |
| Numbered list | useful | almost always |
| Warnings | in the text | before the dangerous step |

Choose one form and keep it. "The user opens the app, then click Settings" changes from description to instruction in the middle of a sentence.`,
    },
    {
      title: "Two descriptions every developer writes",
      body: `**README:** describes a project to someone who has never seen it. It mixes both forms: a description first, then instructions.

- What it does and for whom
- What it needs, how to install and run it
- One example of input and output
- Known limits

**Bug report:** describes a failure so that another person can **repeat** it.

- Title: what fails, and where
- Steps to reproduce, numbered
- Expected result and actual result
- Environment: version, browser, operating system

"It doesn't work" is an opinion. "Save returns error 500 when the name contains an apostrophe" is a description.`,
    },
    {
      title: "Midterm review: weeks 1 to 7 on one page",
      body: `| Week | Ask yourself |
| --- | --- |
| 1 What it is | Who is the reader, and what will they do with my text? |
| 2 Elements | Is it accurate, clear, and concise? Can I cut words? |
| 3 Citation | Does every borrowed idea have an IEEE number, and every number a reference? |
| 4 Emails, memos | Does the subject line say what I want? Is the request near the top? |
| 5 CV, cover letter | Does each line show what I did and the result? |
| 6 Job description | Are duties and requirements separate and specific? |
| 7 Product, service | Did I give facts and benefits instead of praise? |`,
      callout: { tone: "info", text: "To study, take one old text of yours for each week and correct it. You learn more from one correction than from reading a rule again." },
    },
  ],
  visual: {
    kind: "trim",
    samples: [
      {
        text: "It can be clearly seen that the router has a total of four Ethernet ports, which are located on the back panel of the device.",
        cut: ["It can be clearly seen that ", "a total of ", ", which are located", " of the device"],
        result: "The router has four Ethernet ports on the back panel.",
      },
      {
        text: "The box is rectangular in shape, black in color, and approximately about 90 mm long.",
        cut: [" in shape", " in color", " approximately"],
        result: "The box is rectangular, black, and about 90 mm long.",
      },
      {
        text: "First of all, the reader scans the card, and after this step is finished, the server then goes ahead and checks the card number.",
        cut: ["First of all, ", "after this step is finished, ", " then goes ahead and"],
        result: "The reader scans the card, and the server checks the card number.",
      },
      {
        text: "Basically, the system consists of three main parts, namely a sensor, a controller, and a gate, which all work together with each other.",
        cut: ["Basically, ", " main", ", namely", ", which all work together with each other"],
        result: "The system consists of three parts: a sensor, a controller, and a gate.",
      },
      {
        text: "At the moment when I clicked on the Save button, what happened was that the page became completely blank.",
        cut: ["At the moment ", " on", "what happened was that ", " completely"],
        result: "When I clicked the Save button, the page became blank.",
      },
    ],
  },
  visualIntro: "These sentences come from descriptions. Remove the word groups that give the reader no fact. Before you remove one, ask: would the drawing change without it?",
  rewrites: [
    {
      title: "An object: the login screen",
      context: "A designer writes to a developer who will build the screen without seeing the design file.",
      weak: `The login screen it is very simple and beautiful. There is some fields in the middle for the user informations and a big button. The logo is up. Also there is a link if the user forgot his password, it is near the button. The colors are nice and comfortable for the eye.`,
      strong: `The login screen has a white background and one centered column, 320 pixels wide. From top to bottom, the column contains five items:

1. the company logo, 80 pixels high
2. a text field labeled "Email"
3. a text field labeled "Password", which hides the characters
4. a blue button with the white text "Log in", as wide as the fields
5. a gray text link, "Forgot your password?", centered below the button`,
      edits: [
        { reason: "Grammar", before: "The login screen it is", after: "The login screen has", why: "English uses one subject. *The login screen* is already the subject, so *it* is removed." },
        { reason: "Accuracy", before: "very simple and beautiful", after: "a white background and one centered column, 320 pixels wide", why: "*Beautiful* is an opinion. A developer can build a background, a column, and a width." },
        { reason: "Clarity", before: "some fields in the middle for the user informations", after: "a text field labeled \"Email\"", why: "*Some* hides the number. Each field now has its own line and its exact label. *Information* also has no plural." },
        { reason: "Clarity", before: "The logo is up", after: "From top to bottom", why: "The order is stated once, so the reader knows the position of every item." },
        { reason: "Accuracy", before: "a big button", after: "a blue button with the white text \"Log in\", as wide as the fields", why: "*Big* is replaced by a comparison that the developer can check." },
        { reason: "Tone", before: "if the user forgot his password", after: "Forgot your password?", why: "The exact text of the link is needed. It also avoids *his* for a user who can be anyone." },
      ],
    },
    {
      title: "A process: resetting a password",
      context: "A student explains the reset process in a design document. The readers are the other members of the team.",
      weak: `When the user forget the password he click on the link then the email will be sent and after that you should open it and click the link in it and write the new password and it will be saved and the old one is not working any more. The link will finish after some time.`,
      strong: `The reset process starts when a user selects "Forgot your password?" and enters an email address.

1. The server creates a random reset code and stores it with an expiry time of 30 minutes.
2. The server sends the user an email that contains a link with this code.
3. The user opens the link and enters a new password.
4. The server checks the code. If the code is valid, the server saves the new password. If it has expired, the page asks the user to start again.

The process ends when the user is returned to the login screen. The old password no longer works.`,
      edits: [
        { reason: "Structure", before: "When the user forget the password he click on the link then", after: "The reset process starts when a user selects", why: "The start of the process is named. The verbs also need *-s* after *the user*: *selects*, *enters*." },
        { reason: "Clarity", before: "the email will be sent", after: "The server sends the user an email", why: "The active sentence shows which part of the system does the work." },
        { reason: "Audience", before: "you should open it", after: "The user opens the link", why: "This is a description, not instructions. *You* changes the point of view in the middle." },
        { reason: "Accuracy", before: "The link will finish after some time", after: "an expiry time of 30 minutes", why: "*Some time* cannot be programmed or tested. A code *expires*; it does not *finish*." },
        { reason: "Structure", before: "and it will be saved", after: "If the code is valid, the server saves the new password.", why: "The weak text describes only the successful case. The team also needs the other branch." },
      ],
    },
    {
      title: "A bug report to a teammate",
      context: "Rami tests the team's grade calculator and reports a problem to Hala, who wrote the export feature.",
      weak: `Subject: PROBLEM!!!

Hi Hala, the export is not working. I tried many times and always the same problem. I think you have a mistake in your code. Please fix it as soon as possible because the deadline is close.`,
      strong: `**Title:** Export to CSV creates an empty file when a course name contains a comma

**Steps to reproduce**

1. Add a course named "Networks, Part 1" with one grade.
2. Select **Export**, then **CSV**.
3. Open the downloaded file.

**Expected result:** The file contains one row with the course and its grade.

**Actual result:** The file is empty (0 bytes). Courses without a comma export correctly.

**Environment:** version 0.4, Firefox, Ubuntu 24.04. The problem occurred in 5 of 5 attempts.`,
      edits: [
        { reason: "Clarity", before: "PROBLEM!!!", after: "Export to CSV creates an empty file when a course name contains a comma", why: "The title says what fails and under which condition. Hala can judge it without opening the report." },
        { reason: "Accuracy", before: "the export is not working", after: "The file is empty (0 bytes). Courses without a comma export correctly.", why: "The report says exactly what happens, and when it does *not* happen. The second fact often leads to the cause." },
        { reason: "Evidence", before: "I tried many times and always the same problem", after: "The problem occurred in 5 of 5 attempts.", why: "A count is evidence. *Many times* is a feeling." },
        { reason: "Tone", before: "I think you have a mistake in your code", after: "Actual result:", why: "A report describes the behavior of the program. It does not judge the person who wrote it." },
        { reason: "Structure", before: "Please fix it as soon as possible", after: "Steps to reproduce", why: "Pressure does not help Hala find the cause. Steps do. Set the priority in the issue tracker instead." },
      ],
    },
  ],
  model: {
    title: "Technical description: a parking counter",
    intro: "This description explains a small system to a student who will build a second copy of it. It uses all three kinds of description: system, object, and process.",
    parts: [
      {
        label: "Definition and purpose",
        text: `**Parking Counter: Technical Description**

The parking counter shows drivers how many places are free in a small car park. It is made for car parks that have one entrance lane and one exit lane.`,
        note: "The first two sentences say what the thing is, what it does, and where it can be used. The reader can stop here if it is the wrong product.",
      },
      {
        label: "Overview of the parts",
        text: `The system has four parts:

- an **entrance sensor**, which detects cars that enter
- an **exit sensor**, which detects cars that leave
- a **controller**, which keeps the count
- a **display**, which shows the number of free places`,
        note: "The number of parts comes first. Every part gets one name and one job. The same four names are used until the end.",
      },
      {
        label: "Connections",
        text: `Each sensor is connected to the controller by its own cable. A third cable connects the controller to the display. The sensors send one signal for each car. The controller sends a number from 0 to 99. The sensors are not connected to the display.`,
        note: "The writer says what is connected, how, and what moves along each cable. The last sentence removes a wrong drawing that a reader could make.",
      },
      {
        label: "One object in detail",
        text: `The display is a black metal box, 60 cm wide, 40 cm high, and 10 cm deep. It hangs above the entrance lane, 2.5 m above the ground. Seen from the road, it has two areas side by side. The left area, one third of the width, shows a white letter P on a blue background. The right area shows two green digits, each 25 cm high.`,
        note: "Whole first, then parts. The viewpoint is given (*seen from the road*), so *left* and *right* have only one meaning.",
      },
      {
        label: "The process",
        text: `The process starts when a car passes the entrance sensor.

1. The entrance sensor sends a signal to the controller.
2. The controller subtracts 1 from the number of free places.
3. The controller sends the new number to the display.
4. The display shows the new number in less than one second.

When a car passes the exit sensor, the controller adds 1 instead, and steps 3 and 4 are the same.`,
        note: "Present simple, one action per step, and an actor in each sentence. The second case is described by its difference, so nothing is repeated.",
      },
      {
        label: "Special cases",
        text: `If the count is 0, the two digits show 00 in red instead of green. The count never goes below 0 or above the size of the car park. If the power fails, the controller loses the count, and a staff member must enter it again.`,
        note: "A builder must know what happens at the limits. These cases are also the first ones that a tester will check.",
      },
      {
        label: "Limits",
        text: `The system counts vehicles, not places. A car that uses two places is counted once. The sensors do not detect bicycles.`,
        note: "Honest limits protect the reader from a wrong expectation. They are part of an accurate description.",
      },
    ],
  },
  activity: [
    "**Prepare (4 min).** Sit in pairs, back to back. Partner A draws a figure with exactly six simple shapes (a screen, a robot, a small network). Partner B must not see it.",
    "**Describe (6 min).** A writes a description of the figure in at most 100 words. No pictures and no hand movements.",
    "**Draw (4 min).** B draws the figure from the text only. B may not ask questions, but writes each question on the page.",
    "**Compare (4 min).** Put the two drawings side by side. For every difference, find the sentence that caused it: a missing number, a missing position, or two names for one thing.",
    "**Repair (4 min).** A corrects the text. Give it to another pair and check that their drawing is closer.",
    "**Change the kind (8 min).** Together, describe how to borrow a book from the library, first as a process description, then as instructions. Underline every verb that changed.",
  ],
  drills: [
    {
      kind: "spot",
      prompt: "This sentence is part of a process description. Which part does not belong?",
      parts: ["The camera takes a photo of the plate,", "the server reads the number,", "then check the list of allowed cars,", "and the gate opens."],
      wrong: 2,
      fixed: "then the server checks the list of allowed cars,",
      why: "*Check the list* is an instruction to the reader. The other parts describe what the system does, so this part also needs a subject and a present simple verb.",
    },
    {
      kind: "spot",
      prompt: "A partner must draw this keyboard. Which part cannot be drawn with certainty?",
      parts: ["The keypad is a gray rectangle, 9 cm high and 7 cm wide.", "It has 12 square keys in four rows of three.", "The Enter key is somewhere near the bottom.", "All keys are white with black numbers."],
      wrong: 2,
      fixed: "The Enter key is the right key in the bottom row.",
      why: "*Somewhere near the bottom* allows at least three positions. The row and the position in the row allow only one.",
    },
    {
      kind: "rewrite",
      prompt: "Rewrite this for a person who must find the server cabinet alone. Invent sensible facts. Use at most 35 words.",
      weak: "The server cabinet is a big metal thing which is located somewhere in the back of the lab near the window and it is quite tall and it has a small lock.",
      model: "The server cabinet is a black metal cabinet, 2 m high. It stands in the back left corner of the lab, beside the window. The lock is on the right side of its door.",
      points: ["The color, height, or another visible fact is given", "The position has one meaning", "The position of the lock is stated", "Words such as *big*, *somewhere*, and *quite* are gone"],
      maxWords: 35,
      avoid: ["big", "somewhere", "quite", "thing"],
      include: ["cabinet", "lock"],
    },
    {
      kind: "rewrite",
      prompt: "Turn this complaint into a title for a bug report. Use at most 14 words. Say what fails and when.",
      weak: "The search is broken!!! I wrote my name in Arabic and it shows nothing, but in English it is ok.",
      model: "Search returns no results for names written in Arabic",
      points: ["Names the feature: search", "Says what happens: no results", "Says when: names in Arabic", "No blame and no exclamation marks"],
      maxWords: 14,
      avoid: ["broken", "!", "I wrote"],
      include: ["search", "Arabic"],
    },
    {
      kind: "match",
      prompt: "What kind of text is each sentence from?",
      choices: ["Object description", "Process description", "System description", "Instructions"],
      items: [
        { text: "The remote control is a flat black bar with a red button at the top left.", answer: 0, why: "It gives shape, color, and position. Nothing moves or changes." },
        { text: "The sensor measures the temperature every minute and sends the value to the server.", answer: 1, why: "It says what happens and in which order." },
        { text: "Two printers and nine computers are connected to one switch by cable.", answer: 2, why: "It gives the parts and how they are connected." },
        { text: "Hold the power button for 10 seconds, then release it.", answer: 3, why: "The verbs *hold* and *release* tell the reader to act." },
        { text: "When the battery falls below 15%, the phone turns off background updates.", answer: 1, why: "It explains automatic behavior with a start condition. The reader does nothing." },
      ],
    },
    {
      kind: "order",
      prompt: "Put these sentences of an object description in the best order.",
      items: [
        "The badge is a plastic card that shows the name and role of a visitor.",
        "It is a white rectangle, 9 cm wide and 5 cm high.",
        "Seen from the front, a blue stripe, 1 cm high, runs along the top edge.",
        "The visitor's name is printed in black, in the center, below the stripe.",
        "The role is printed in gray, directly below the name.",
      ],
      why: "First the definition, then the whole shape, then the parts from top to bottom. The name needs the stripe as a reference, and the role needs the name.",
    },
  ],
  check: {
    question: "Two students describe the same network. Lina's partner draws it correctly at the first attempt. Omar's partner asks four questions first. What do the four questions tell Omar?",
    options: [
      "His partner has weak knowledge of networks",
      "His text is too short and needs more adjectives",
      "Four facts that the reader needs are missing or unclear",
      "The network is too complex to describe in words",
    ],
    answer: 2,
    explanation: "A question from the reader points to a gap in the text. Omar should add the missing number, position, or connection. Longer is not always better: Lina's text may even be shorter.",
  },
  labs: [
    {
      id: "tw-08-lab1",
      title: "Description challenge: draw it without seeing it",
      scenario: `Choose **one** simple picture or device that has 5 to 9 parts: a screen of an app, a remote control, a small network, a traffic light with its controller. Your partner will draw it from your text only.

Write the description. Then give it to a partner, collect the drawing, and correct your text.`,
      requirements: [
        "Start with one sentence that says what the thing is and what it is for.",
        "Give the overall shape and size, or the number of parts, before any detail.",
        "State the viewpoint and describe the parts in one direction.",
        "Give a position and a size (or a comparison) for every part.",
        "Describe one short process: what happens when somebody uses it.",
        "End with two sentences about what your partner drew wrong at first and what you changed.",
      ],
      template: "description-challenge",
      minWords: 180,
      maxWords: 320,
      rubric: [
        { text: "The first sentences say what the thing is, what it is for, and how it looks as a whole.", points: 3, clo: "CSLO1" },
        { text: "The parts follow one clear direction from a stated viewpoint.", points: 4, clo: "CSLO1" },
        { text: "Every part has a position and a size, count, or comparison.", points: 4, clo: "CSLO1" },
        { text: "The process has a start, ordered steps, and an end, in the present simple.", points: 3, clo: "CSLO1" },
        { text: "One name is used for each part, and there are no opinions such as *nice* or *big*.", points: 3, clo: "CSLO1" },
        { text: "The correction after the partner's drawing is specific, and the language is correct.", points: 3, clo: "CSLO1" },
      ],
      model: `**The Timer Screen of a Study App**

The timer screen helps a student study for a fixed time without checking the clock. It fills a phone screen that is held upright.

**Overall view**

The background is dark blue. The screen has six parts in one centered column. I describe them from top to bottom, as the user sees them.

**Parts**

1. The title "Focus" is at the top, in white capital letters. It is about as wide as one third of the screen.
2. Below the title is a circle. It is the largest part, and its width is two thirds of the screen. It has a thick orange border and no fill.
3. The remaining time, for example "24:59", is in the center of the circle in large white digits.
4. Four small white dots are in one row below the circle. A filled dot means a finished study period.
5. A white button with rounded corners is below the dots. It is half as wide as the screen and shows the word "Pause".
6. A gray text link, "End session", is 1 cm below the button.

**What happens during a session**

The process starts when the user opens the screen. The time decreases by one every second, and the orange border becomes shorter in the clockwise direction. When the time reaches 00:00, the phone vibrates and the next dot is filled. The session ends after the fourth dot.

**What I changed**

My partner drew the dots inside the circle because I first wrote "under the time". I now write "below the circle" and give the number of dots.`,
    },
    {
      id: "tw-08-lab2",
      title: "A README for a real project",
      scenario: "Choose a program that you wrote for another course. Write its README for a student who has never seen the project, has your operating system, and wants to run it in five minutes. Do not invent features that the program does not have.",
      requirements: [
        "Say in the first two sentences what the program does and who can use it.",
        "List what the reader must have before installing.",
        "Give numbered instructions to install and run it.",
        "Show one example with input and output.",
        "List at least two known limits.",
        "Keep description (present simple) and instructions (commands) in separate sections.",
      ],
      template: "readme",
      minWords: 150,
      maxWords: 300,
      rubric: [
        { text: "The purpose and the user are clear after two sentences.", points: 3, clo: "CSLO1" },
        { text: "The requirements are complete and give versions where they matter.", points: 3, clo: "CSLO1" },
        { text: "The steps are numbered, in the right order, and start with a verb.", points: 4, clo: "CSLO1" },
        { text: "The example shows exact input and exact output.", points: 4, clo: "CSLO1" },
        { text: "The limits are honest and specific.", points: 3, clo: "CSLO1" },
        { text: "Headings are clear, and the text has no praise such as *powerful* or *amazing*.", points: 3, clo: "CSLO1" },
      ],
      model: `**Duplicate Finder**

Duplicate Finder is a command-line program that lists files with the same content in a folder. It is for people who want to free disk space without deleting the wrong file.

**What it does**

The program reads every file in the folder and its subfolders. It calculates a SHA-256 hash for each file and groups the files that have the same hash. It only prints the groups. It never deletes or changes a file.

**Requirements**

- Python 3.10 or later
- Read permission for the folder you want to check

The program uses only the Python standard library, so there is nothing else to install.

**Install and run**

1. Download the project as a ZIP file and extract it.
2. Open a terminal in the extracted folder.
3. Run the program with the path of the folder to check:

\`python3 finder.py ~/Pictures\`

**Example**

The folder contains three files: cat.jpg, cat-copy.jpg, and dog.jpg. The first two have the same content. The program prints:

\`Group 1 (2 files): cat.jpg, cat-copy.jpg\`

\`Found 1 group. You can free 1.8 MB.\`

**Known limits**

- Files with a similar picture but different bytes are not found.
- The program reads each file completely, so a folder with many large videos can take several minutes.
- Folders that need administrator permission are skipped, and a warning is printed.

**Author**

Yazan, second-year student. To report a problem, write to yazan@example.com and include the command and the full error message.`,
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "A partner must draw an alarm box. Which sentence should come **first** in the description?",
      options: [
        "A red light, 1 cm wide, is in the top right corner.",
        "The alarm box is a white square, 15 cm wide, fixed to the wall.",
        "The small label under the light says \"Test\" in gray.",
        "The two screws are hidden behind a cover on the left side.",
      ],
      answer: 1,
      explanation: "The reader needs the whole shape first. Only then can they place the light, the label, and the screws.",
    },
    {
      kind: "mcq",
      prompt: "Which sentence about a network allows only **one** drawing?",
      options: [
        "The cameras and the recorder are all connected with network cables.",
        "Several cameras are linked directly to one recorder in the office.",
        "The recorder is at the center of the network, near the cameras.",
        "Each of the four cameras has its own cable to the one recorder.",
      ],
      answer: 3,
      explanation: "It gives the number of cameras and says where each cable goes. In the other sentences the reader must guess the number of cameras, the connections, or both.",
    },
    {
      kind: "mcq",
      prompt: "A tester writes: \"The upload is broken since yesterday, please check.\" Which addition helps the developer **most**?",
      options: [
        "The steps, the file used, and the exact error message",
        "The names of all the users who are angry about it",
        "A request to repair it before the end of the day",
        "An opinion about which programmer made the mistake",
      ],
      answer: 0,
      explanation: "The developer must repeat the failure before repairing it. Steps, input, and the exact message make that possible.",
    },
    {
      kind: "mcq",
      prompt: "Which sentence belongs in the section \"How the backup works\" of a **description**?",
      options: [
        "Connect the disk and select Start backup.",
        "You should always keep the disk in a safe place.",
        "At midnight, the program copies new files to the disk.",
        "Do not remove the disk while the light is on.",
      ],
      answer: 2,
      explanation: "It tells what the program does, in the present simple. The other three tell the reader what to do or not to do, so they are instructions, advice, and a warning.",
    },
    {
      kind: "tf",
      prompt: "In a good description, it is better to use different names for the same part, for example *reader*, *scanner*, and *device*, so that the text is not repetitive.",
      answer: false,
      explanation: "False. A new name looks like a new part. In technical writing, one thing keeps one name, even if the word is repeated.",
    },
    {
      kind: "short",
      prompt: "A classmate describes a vending machine like this: \"It is a big machine with many products and you pay and take your product.\" Explain **what is missing** and name the facts you would add.",
      modelAnswer: "The text gives opinions and no facts. I would add the overall size and shape (for example, a red box, 1.8 m high and 90 cm wide). Then I would describe the parts from a stated viewpoint, with positions: the glass window on the left, the keypad and card reader on the right, the exit door at the bottom. I would describe the process separately, with a start, ordered steps, and an end: the user enters a number and pays, the machine releases the product, and the user takes it from the exit door. I would also remove *you*, because this is a description and not instructions.",
      rubric: [
        "Says that *big* and *many* are vague and gives a size or a number instead",
        "Asks for the parts and their positions from a clear viewpoint",
        "Describes the process separately, in order, with a start and an end",
        "Notices the change to *you*, or says that description and instructions should not be mixed",
      ],
    },
    {
      kind: "order",
      prompt: "Put the parts of a bug report about a chat app in the usual order.",
      items: [
        "Title: Messages with an emoji are sent twice",
        "Open any chat and type a message that contains an emoji.",
        "Press Send once.",
        "Expected result: The message appears one time.",
        "Actual result: The message appears two times.",
      ],
      explanation: "The title gives the summary. The steps lead to the failure in the order in which they are done. The expected result comes before the actual result, so the reader sees what is wrong.",
    },
    {
      kind: "bugfix",
      prompt: "This passage describes how an online shop handles an order. What is the **main** weakness?",
      lang: "prose",
      buggyCode: "The order is received and it is checked. Then it is paid and a message is sent. After that it is prepared and it is given to the driver.",
      fixedCode: "The shop's server receives the order and checks that every item is in stock. The payment service then charges the customer's card, and the server sends a confirmation email. A warehouse worker packs the items and gives the package to the driver.",
      options: [
        "The stages are in the wrong order, so the reader cannot follow the process.",
        "The passage is too short to be a description and needs an introduction.",
        "The present simple is wrong here, because the order was made in the past.",
        "No stage says who or what does the action, so responsibilities are unknown.",
      ],
      answer: 3,
      explanation: "Every verb is passive and has no actor: is it the server, a payment service, or a person? The improved passage names the actor in each stage. The order and the tense were already right.",
    },
  ],
};

export default lesson;
