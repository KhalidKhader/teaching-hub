import type { TwLesson } from "../../types/content";

const lesson: TwLesson = {
  id: "tw-07",
  number: 7,
  title: "Description of a Product or a Service",
  subtitle: "Define it, show its parts, explain how it works, and prove what it can do",
  weeks: "Week 7",
  clos: { official: ["CSLO1"], practiced: [] },
  objectives: [
    "Define a product or service in **one sentence**: name, class and difference.",
    "Describe **parts** in an order that the reader can follow, and explain **how it works** step by step.",
    "Write **specifications** with values, units and conditions.",
    "Turn **features** into **benefits** for a specific reader, without exaggeration.",
    "Describe a **service** with its scope, process, times, price and limits.",
  ],
  concepts: [
    {
      title: "What a description must do",
      body: `A technical description lets a reader **picture, judge or use** something they may never have seen.

| Text | Reader | Main question |
| --- | --- | --- |
| Catalog or web page | buyer | Is this right for me? |
| Data sheet | engineer | Does it fit my system? |
| First chapter of a manual | user | What are these parts for? |
| Section of a report or proposal | manager | What will we receive? |

Before you write, choose **one** reader and **one** question. The same laptop needs three pages for an engineer and five lines for a parent who buys it for school.`,
      callout: { tone: "tip", text: "Look at the object, or use the program, while you write. Memory leaves out the parts that you no longer notice." },
    },
    {
      title: "The one-sentence definition",
      body: `Begin with a definition that has three parts:

**Name + class + what makes it different**

| Name | Class | Difference |
| --- | --- | --- |
| A label printer | is a small printer | that prints on a roll of stickers. |
| A web crawler | is a program | that visits web pages and collects their content. |
| A help desk | is a service | that receives and solves the problems of users. |

Common mistakes:

- **No class:** "A crawler is when a program visits pages."
- **A circle:** "A label printer is a printer for labels."
- **Too wide:** "A router is a device that is used in networks." So is a switch.`,
    },
    {
      title: "Parts, in a visible order",
      body: `Tell the reader how many parts there are, name them, and then describe them in **one direction**: top to bottom, outside to inside, or left to right.

For each part, give three things: **name, look or place, function**.

- Use the same name each time. If it is "the base" once, it is always "the base".
- Compare with a known object: "about the size of a credit card".
- For software, the parts are screens or modules: "The app has three screens: Search, Basket and Orders".
- Add a labeled picture when you can. The text and the labels must use the same words.`,
      code: `The desk lamp has three parts. The base is a flat metal disc
that keeps the lamp stable. The arm rises from the back of the
base and bends in two places. The head, at the end of the arm,
holds 24 small LEDs and a touch switch.`,
      lang: "prose",
    },
    {
      title: "How it works: follow the action",
      body: `Describe a process in the order in which it happens. Use the **present tense**, and make the thing that acts the subject.

1. Say what starts the process.
2. Give one action in each sentence or step.
3. Connect the steps: *first, then, when, as soon as, as a result*.
4. End with the result for the user.`,
      code: `HOW THE AUTOMATIC DOOR WORKS
When a person comes closer than two meters, the sensor above the
door detects the movement. The sensor sends a signal to the
control unit, and the motor opens the door. If the sensor detects
no movement for five seconds, the motor closes the door again.`,
      lang: "prose",
      callout: { tone: "info", text: "Do not mix this with instructions. \"The motor opens the door\" explains. \"Press the button\" instructs. A manual usually needs both, in different sections." },
    },
    {
      title: "Specifications that can be checked",
      body: `A specification needs a **value**, a **unit** and often a **condition**.

| Weak | Strong |
| --- | --- |
| Long battery life | Battery: up to 12 h of music at half volume |
| Light | Weight: 340 g without the cable |
| Works with all phones | Android 12 or newer; iOS 16 or newer |
| Big storage | Storage: 256 GB (about 230 GB free for the user) |
| Strong | Tested: 20 falls from 1 m onto wood |

Put more than three values in a **table**, and keep the order logical: size, power, performance, connections.

If a value comes from the manufacturer, say so: "according to the manufacturer". If you measured it, say how.`,
    },
    {
      title: "Features and benefits",
      body: `A **feature** is a fact about the product. A **benefit** is what this fact does for the reader. Connect them with "so" or "which means that".

| Feature | Reader | Benefit |
| --- | --- | --- |
| The app works offline | a driver in a valley without signal | so you can see the address when you have no connection |
| The keyboard has a cover against water | a café owner | so a spilled drink does not destroy the cash desk |
| The code is open source | a developer | so you can repair or extend it yourself |

One feature can have different benefits for different readers, and no benefit for some of them. Choose the ones that matter to **your** reader.`,
      callout: { tone: "warn", text: "A benefit is not an exaggeration. \"So you never lose data again\" is a promise that you cannot keep." },
    },
    {
      title: "Describing a service",
      body: `You cannot photograph a service, so the reader needs clear answers.

1. **What is it, and for whom?** One sentence.
2. **What is included, and what is not?** The second list prevents arguments.
3. **How does it work?** The steps from the first call to the end.
4. **When?** Working hours, response time, duration.
5. **How much?** The price, and what changes it.
6. **What if something goes wrong?** Guarantee, contact, cancellation.

Numbers need an explanation. "99.9% available" sounds perfect, but it allows about 43 minutes without service in a month of 30 days.`,
      callout: { tone: "tip", text: "\"Fast support\" is a slogan. \"We answer within two working hours, Sunday to Thursday, 08:00 to 16:00\" is a service description." },
    },
    {
      title: "Honest and complete",
      body: `Good descriptions also say what the product **cannot** do. This saves returns, angry calls and your reputation.

- **Limits:** "The camera does not record in complete darkness."
- **Requirements:** "Needs a 2.4 GHz Wi-Fi network."
- **Safety:** put a warning before the action, not after it.

**Avoid empty praise:** *revolutionary, unique, high quality, user-friendly, the best*. Replace each word with the fact behind it. Why is it user-friendly? "A new user can print the first label in two minutes."

If you describe a real product, take the values from the manufacturer's page and **cite it**. Do not copy its sentences.`,
    },
  ],
  visual: {
    kind: "anatomy",
    document: "Product description: ClassAir, a CO₂ monitor for classrooms",
    parts: [
      { name: "Name and definition", job: "Says what the thing is: name, class and difference.", example: "ClassAir is a wall monitor that measures the carbon dioxide (CO₂) in a classroom and shows when to open a window.", mistake: "\"ClassAir is the future of learning!\" After this sentence, the reader does not know whether it is an app, a lamp or a book." },
      { name: "Purpose and reader", job: "Explains the problem it solves, and for whom.", example: "In a full, closed room, the air becomes stale within one lesson. ClassAir reminds the teacher to let in fresh air.", mistake: "Describing the company and its history first. The reader looks for their own problem." },
      { name: "Main parts", job: "Helps the reader to picture the product, in one clear direction.", example: "The front has a number display, and below it a light bar. The sensor is behind small openings on the left side. The power cable goes into the bottom.", mistake: "Naming parts in a random order, or calling the same part \"bar\", \"lamp\" and \"indicator\"." },
      { name: "How it works", job: "Follows the action from the start to the result.", example: "Every minute, the sensor measures the air. The light is green below 1000 ppm, yellow from 1000 to 1400 ppm, and red above 1400 ppm.", mistake: "\"It works with a smart technology.\" This hides the fact that the writer does not know how it works." },
      { name: "Specifications", job: "Gives values that can be checked and compared.", example: "Range: 400 to 5000 ppm. Accuracy: ±50 ppm at 1000 ppm. Size: 140 × 90 × 30 mm. Power: USB-C, 5 V.", mistake: "\"Very accurate, small size.\" An engineer or a buyer cannot compare adjectives." },
      { name: "Benefits", job: "Connects the features with the life of the reader.", example: "The light can be seen from the last row, so students can open the window without interrupting the lesson.", mistake: "A list of features without a reader: \"RGB LED, USB-C, 32-bit processor\". Why should a teacher care?" },
      { name: "Limits and requirements", job: "Says what it does not do and what it needs.", example: "ClassAir does not clean the air, and it does not detect smoke. It needs a power socket within two meters.", mistake: "Leaving limits out. A school might believe that it is also a smoke alarm, and this would be dangerous." },
      { name: "Next step", job: "Tells the interested reader what to do now.", example: "For a free two-week test in one classroom, write to info@example.com.", mistake: "\"Contact us for more information\" without an address, or five different phone numbers." },
    ],
  },
  visualIntro: "ClassAir is an invented product. Click each part to see its job, an example and a common mistake. Before you open \"Limits and requirements\", think: what could a teacher wrongly believe about this device?",
  rewrites: [
    {
      title: "From slogan to description",
      context: "A student describes a power bank for the web page of a small electronics shop. The customers want to know whether it fits their phone and their day.",
      weak: "This amazing power bank is the best choice for you! It has a huge battery and it charges very fast. It is very small and light and you can take it with you everywhere. High quality and good price!",
      strong: `The V10 is a portable battery that charges phones and other small devices through USB. Its capacity is 10,000 mAh, which is enough to charge a phone with a 4,000 mAh battery about one and a half times.

It is as long as a pen, as wide as a phone, and weighs 220 g, so it fits in a jacket pocket. With its 20 W USB-C port, a modern phone reaches about 50% in half an hour. The V10 itself needs four hours to charge. A USB-C cable is included; a wall charger is not.`,
      edits: [
        { reason: "Structure", before: "This amazing power bank is the best choice for you!", after: "The V10 is a portable battery that charges phones", why: "The first sentence now defines the product: name, class and difference." },
        { reason: "Accuracy", before: "a huge battery", after: "enough to charge a phone with a 4,000 mAh battery about one and a half times", why: "The capacity in mAh is for experts. The number of charges is for everybody. Some energy is lost as heat, so it is less than 10,000 ÷ 4,000." },
        { reason: "Evidence", before: "it charges very fast", after: "a modern phone reaches about 50% in half an hour", why: "A customer can compare this with their own charger." },
        { reason: "Clarity", before: "It is very small and light", after: "weighs 220 g, so it fits in a jacket pocket", why: "A comparison with known objects and one number make the size visible." },
        { reason: "Accuracy", before: "High quality and good price!", after: "a wall charger is not", why: "Empty praise is replaced by a fact that prevents a complaint after the sale." },
      ],
    },
    {
      title: "From feature list to benefits",
      context: "A small company offers a cash desk program to the owner of a clothes shop. The owner has two employees and little time.",
      weak: "Our program is made by the newest technologies (.NET 8, SQL database, cloud sync). It contains reports, barcodes, multi users and backup. It is user friendly and suitable for all companies.",
      strong: `CashNote is a program for small shops that records sales and stock.

- **Barcode reader:** you scan a label and the price appears, so you do not have to remember or type it.
- **Two employee accounts:** each sale shows who made it, which makes a mistake easy to find.
- **Evening report:** at closing time, you see the sales of the day and the items that will soon run out.
- **Copy in the cloud:** if the computer breaks, you can continue on another one with the data of the last hour.

CashNote runs on Windows 10 and 11. It does not include accounting for taxes.`,
      edits: [
        { reason: "Audience", before: "made by the newest technologies (.NET 8, SQL database, cloud sync)", after: "a program for small shops that records sales and stock", why: "The shop owner does not buy a database. They buy a solution for sales and stock." },
        { reason: "Clarity", before: "barcodes", after: "you scan a label and the price appears", why: "One word becomes an action that the owner can imagine at their own desk." },
        { reason: "Clarity", before: "multi users", after: "each sale shows who made it, which makes a mistake easy to find", why: "The benefit is not \"many users\". It is knowing what happened." },
        { reason: "Accuracy", before: "backup", after: "you can continue on another one with the data of the last hour", why: "It says exactly what is saved, and also that up to one hour can be missing." },
        { reason: "Accuracy", before: "suitable for all companies", after: "It does not include accounting for taxes.", why: "No program fits everyone. The honest limit protects both sides." },
      ],
    },
    {
      title: "From a promise to a service",
      context: "Two graduates offer to set up Wi-Fi in homes. They write a text for a local web page.",
      weak: "We do the best service of internet in the city. Our professional team will solve all your problems with the lowest prices and very fast. Call us any time and you will be happy!",
      strong: `**Home Wi-Fi setup in one visit**

We install and test the Wi-Fi in your home so that it works in every room you use.

**Included:** connecting your router, choosing a safe password, measuring the signal in up to five rooms, and connecting up to six devices.

**Not included:** the internet contract, new cables in the walls, and the price of extra equipment.

A visit takes about 90 minutes and costs 100 shekels. We work from Saturday to Wednesday, 15:00 to 20:00. If the signal becomes weak within 30 days, we come back once for free.

To book, send your address and a photo of your router to wifi@example.com.`,
      edits: [
        { reason: "Clarity", before: "We do the best service of internet", after: "We install and test the Wi-Fi in your home", why: "Two verbs say what the team really does. \"Service of internet\" could also mean an internet provider." },
        { reason: "Accuracy", before: "solve all your problems", after: "new cables in the walls, and the price of extra equipment", why: "The list of what is **not** included prevents an argument at the door." },
        { reason: "Evidence", before: "the lowest prices", after: "costs 100 shekels", why: "The customer can compare a price. \"Lowest\" cannot be proved." },
        { reason: "Accuracy", before: "very fast", after: "A visit takes about 90 minutes", why: "The customer must plan the afternoon." },
        { reason: "Clarity", before: "Call us any time", after: "from Saturday to Wednesday, 15:00 to 20:00", why: "\"Any time\" is not true, and nobody wants a call at 3 a.m." },
        { reason: "Tone", before: "you will be happy!", after: "we come back once for free", why: "Do not promise a feeling. Promise an action." },
      ],
    },
  ],
  model: {
    title: "A complete product description: DoorTag",
    intro: "DoorTag is an invented device. The readers are managers of training centers who still take attendance on paper. They are not technicians, but a technician may check the table before they buy.",
    parts: [
      { label: "Name and definition", text: "**DoorTag: Attendance in One Second**\n\nDoorTag is a small card reader that records who enters a classroom and when.", note: "The title names one clear benefit. The definition has a class (card reader) and a difference (records who enters and when)." },
      { label: "Purpose", text: "In many training centers, the teacher reads a list of names at the start of each lesson. With 30 students, this can take five minutes. With DoorTag, students hold their card near the reader when they come in, and the list is ready when the lesson starts.", note: "The reader recognizes their own problem and sees the difference in time. The text says \"can take\", because not every class is the same." },
      { label: "Parts", text: "DoorTag is a flat box, about as large as a phone. The **card area** is in the center of the front and is marked with a white circle. Above it, a **light** shows green or red. The **USB-C socket** for power is on the bottom edge. The back has a **metal plate** with two screws for the wall.", note: "One direction: the center of the front, above, bottom edge, back. Each part has a name, a place and a function." },
      {
        label: "How it works",
        text: `1. A student holds a card up to 4 cm from the white circle.
2. DoorTag reads the number of the card and adds the time.
3. It sends both through Wi-Fi to the attendance page of your center.
4. The light turns green, and the student's name appears in the list.

If the Wi-Fi is off, DoorTag saves up to 5,000 entries and sends them later.`,
        note: "Present tense, one action per step, and the subject is the thing that acts. The last sentence answers the question \"And if the network is down?\".",
      },
      {
        label: "Specifications",
        text: `| Property | Value |
| --- | --- |
| Size | 120 × 75 × 20 mm |
| Weight | 150 g |
| Cards | 13.56 MHz contactless cards |
| Reading distance | up to 4 cm |
| Power | USB-C, 5 V, 1 A |
| Network | Wi-Fi, 2.4 GHz |
| Memory without network | 5,000 entries |`,
        note: "A table for the technician. Every line has a value and a unit. The values agree with the text above: 4 cm and 5,000 entries appear in both places.",
      },
      {
        label: "Benefits",
        text: `- **Teachers** begin the lesson on time.
- **The office** sees absent students in the first ten minutes, and can call them the same day.
- **Managers** get a monthly list as an Excel file, so nobody has to type names.`,
        note: "Three readers in the same building have three different benefits. Each one follows from a feature that was described before.",
      },
      { label: "Limits", text: "DoorTag records cards, not faces. If one student brings the card of another, DoorTag cannot see it. We recommend that teachers count the students from time to time. DoorTag does not open or lock doors.", note: "A weakness that every manager will think of. Naming it, with a simple solution, builds trust. The name \"DoorTag\" could suggest a lock, so the text makes this clear." },
      { label: "In the box and next step", text: "The box contains DoorTag, a 2 m USB-C cable, two screws and 50 cards. A power adapter is not included. To try DoorTag in one classroom for two weeks, write to test@example.com.", note: "It says exactly what the buyer receives and what is missing. One clear next step is better than three phone numbers." },
    ],
  },
  activity: [
    "**Mystery object (10 min).** In pairs, describe an object in the room in five sentences without naming it. Give its parts, sizes and function. Another pair guesses, and says which sentence helped most.",
    "**Define (5 min).** Write one-sentence definitions for *USB stick*, *search engine* and *online banking*. Check each one: name, class, difference.",
    "**Feature to benefit (5 min).** Choose one feature of your phone. Write its benefit for a doctor, a farmer and a student.",
    "**Slogan repair (10 min).** Find a product advertisement. List its empty words and write the question behind each one. Which answers can you find on the manufacturer's page?",
    "**Limits (5 min).** What does the product not do? Write one honest sentence that does not frighten the buyer.",
    "**Plan the assignment (5 min).** Choose the product for the writing task. Note your reader, their main question and three facts that you still have to find.",
  ],
  drills: [
    {
      kind: "match",
      prompt: "The sentences describe a portable speaker. What is the job of each one?",
      choices: ["Definition", "How it works", "Specification", "Benefit"],
      items: [
        { text: "The Tone 3 is a portable speaker that plays music from a phone.", answer: 0, why: "Name, class and difference in one sentence." },
        { text: "It weighs 480 g and is 18 cm long.", answer: 2, why: "Values with units." },
        { text: "You can clean it under water, so sand from the beach is no problem.", answer: 3, why: "It says what a feature does for the user." },
        { text: "When you press the blue button, the speaker looks for phones that are near.", answer: 1, why: "It explains what happens after an action." },
        { text: "The battery lasts up to 10 h at half volume.", answer: 2, why: "A value with a unit and a condition." },
        { text: "Two speakers connect to each other, which means that you can fill a larger room.", answer: 3, why: "\"Which means that\" connects the feature with its use." },
      ],
    },
    {
      kind: "rewrite",
      prompt: "Correct this definition. A QR code is a square pattern that a phone camera can read, and it usually contains a link.",
      weak: "A QR code is when you use your phone to open something.",
      model: "A QR code is a square pattern that a phone camera reads to open a link or show a text.",
      points: ["Has a class: a square pattern", "Does not use \"is when\"", "Says how it differs from other patterns or pictures"],
      maxWords: 25,
      avoid: ["is when", "something"],
      include: ["pattern"],
    },
    {
      kind: "spot",
      prompt: "This line is in the specification table of a monitor. Which part is not a specification?",
      parts: ["Screen: 24 inches, 1920 × 1080 pixels", "Connections: HDMI, USB-C", "Picture: very beautiful colors", "Power: 22 W in normal use"],
      wrong: 2,
      fixed: "Picture: 99% of the sRGB color range",
      why: "\"Very beautiful\" is an opinion. A specification has a value that another person can measure.",
    },
    {
      kind: "order",
      prompt: "Put these sentences of a product description into the right order.",
      items: [
        "The SeatFinder is an app that shows free seats in a library.",
        "It helps students who lose time walking from floor to floor.",
        "The app has two screens: a map of each floor and a list of free seats.",
        "When a student sits down, a sensor under the chair changes the seat on the map from green to gray.",
        "The sensor cannot see a bag on the table, so a reserved seat may still look free.",
        "SeatFinder is free for all members of the library.",
      ],
      why: "Definition, purpose, parts, how it works, limit, conditions. \"It helps\" needs the definition first, and \"the sensor\" is introduced before its limit.",
    },
    {
      kind: "rewrite",
      prompt: "Turn the feature into a benefit for a nurse who works at night. The tablet has a dark mode.",
      weak: "The tablet has a dark mode.",
      model: "The tablet has a dark mode, so you can read the notes at night without waking the patients.",
      points: ["Keeps the feature", "Connects it with \"so\" or \"which means that\"", "The benefit fits a nurse at night", "Does not exaggerate"],
      maxWords: 25,
      avoid: ["best", "amazing"],
      include: ["dark mode"],
    },
    {
      kind: "spot",
      prompt: "A web designer describes a service. Which part will cause an argument with a customer?",
      parts: ["We build a website with up to five pages.", "The price is $400.", "Changes are always free.", "The work takes three weeks after we receive your texts."],
      wrong: 2,
      fixed: "Two rounds of changes are included.",
      why: "\"Always free\" has no limit, so the customer may ask for changes for years. A service description needs a clear border.",
    },
  ],
  check: {
    question: "You describe a new projector for a school that will buy it. The classrooms are bright and have large windows. Which sentence is the most useful?",
    options: [
      "Our projector uses advanced laser technology, which was developed by our own engineers.",
      "The picture quality of the projector is excellent and satisfies even demanding users.",
      "The projector is an electronic device that shows a picture on a wall or a screen.",
      "With 4,000 lumens, students can read normal slides while the curtains are open.",
    ],
    answer: 3,
    explanation: "It connects a value (4,000 lumens) with the situation of this buyer (bright rooms). \"Advanced laser technology\" is a feature without a benefit, \"excellent\" is praise, and the definition of a projector tells the school what it already knows.",
  },
  labs: [
    {
      id: "tw-07-lab1",
      title: "Write about a product",
      scenario: `This is the course assignment for this week.

Choose a technical product that you can see and touch, or an app that you use often: a mouse, a calculator, a router, a headset, a scanner app. Write a description for the web page of a shop. The reader is a **buyer without technical training** who wants to know: "Is this right for me?"

You may describe a real product or invent one. If it is real, take the values from the manufacturer's page, say so, and write everything in your own words.`,
      requirements: [
        "Start with a one-sentence definition: name, class and difference.",
        "Say who the product is for and which problem it solves.",
        "Describe at least three parts, or three screens of an app, in a clear order.",
        "Explain how it works, or how the buyer uses it, in the present tense.",
        "Give at least five specifications in a table, with units.",
        "Connect at least two features with a benefit for this reader.",
        "State one limit or requirement. Do not use empty praise.",
      ],
      template: "product-description",
      minWords: 180,
      maxWords: 380,
      rubric: [
        { text: "The definition has a name, a class and a clear difference", points: 3, clo: "CSLO1" },
        { text: "The reader and the problem are clear", points: 2, clo: "CSLO1" },
        { text: "Parts are named consistently and described in one direction, with their functions", points: 4, clo: "CSLO1" },
        { text: "The explanation of how it works is complete and in the right order", points: 3, clo: "CSLO1" },
        { text: "Specifications have values and units and agree with the text", points: 3, clo: "CSLO1" },
        { text: "Benefits fit the reader, a limit is stated, and there is no empty praise", points: 3, clo: "CSLO1" },
        { text: "Grammar and spelling are correct", points: 2, clo: "CSLO1" },
      ],
      model: `**PagePoint: change your slides from anywhere in the room**

PagePoint is a small remote control that changes the slides of a presentation on your computer.

**Who is it for?**

It is for teachers, students and speakers who do not want to stand next to their laptop. You can walk to the board or to the last row and still go to the next slide.

**What does it look like?**

PagePoint has the shape of a thick pen. At the top is the red opening of the laser pointer. Below it are three buttons, one under the other: **Next**, **Back** and **Laser**. Next is the largest, so your thumb finds it without looking. A small USB receiver sits in the bottom end. You pull it out before you start.

**How does it work?**

1. You put the receiver into a USB-A socket of your computer.
2. After about five seconds, the light on PagePoint turns green.
3. When you press Next or Back, PagePoint sends a radio signal to the receiver.
4. The computer changes the slide, as if you had pressed a key.

**Specifications**

| Property | Value |
| --- | --- |
| Size | 130 × 25 × 20 mm |
| Weight with battery | 38 g |
| Distance | up to 15 m in an open room |
| Battery | one AAA, about 6 months with 5 hours of use per week |
| Works with | Windows 10 or newer, macOS 12 or newer |
| Laser | red, class 2 |

**Good to know**

- You need no program and no internet, so PagePoint also works on a computer that is not yours.
- Newer laptops may have only USB-C sockets. You then need an adapter, which is not in the box.
- Never point the laser at a person's eyes.`,
    },
    {
      id: "tw-07-lab2",
      title: "Describe a service you could offer",
      scenario: `Many students earn their first money with a small service: repairing laptops, making simple websites, teaching Excel, cleaning up photos, or entering data.

Choose a service that you could really offer. Write the description for a web page or a printed page in a community center. The reader is a neighbor who has the problem but does not know technical words.

The most important question of this reader is: "What exactly will I get, and what will it cost?"`,
      requirements: [
        "Define the service in one sentence: what you do, and for whom.",
        "List what is included and what is **not** included.",
        "Explain the steps from the first contact to the end.",
        "Give times and a price, and say what can change the price.",
        "Say what happens if the customer is not satisfied or something goes wrong.",
        "Explain or avoid every technical term, and end with one clear contact.",
      ],
      template: "product-description",
      minWords: 160,
      maxWords: 330,
      rubric: [
        { text: "The first sentence says what the service is and for whom", points: 3, clo: "CSLO1" },
        { text: "Included and not included are clear and realistic", points: 4, clo: "CSLO1" },
        { text: "The steps are complete and in the right order", points: 3, clo: "CSLO1" },
        { text: "Times and price are exact, and possible changes are explained", points: 4, clo: "CSLO1" },
        { text: "Problems and limits are treated honestly", points: 2, clo: "CSLO1" },
        { text: "The language suits a reader without technical knowledge", points: 2, clo: "CSLO1" },
        { text: "Grammar and spelling are correct", points: 2, clo: "CSLO1" },
      ],
      model: `**Laptop Check: a faster, cleaner laptop in one day**

Laptop Check is a service for people whose laptop has become slow, hot or loud. I clean it, update it and tell you honestly whether a repair is worth the money.

**What is included**

- cleaning the fan and the keyboard
- removing programs that you no longer use, after I ask you about each one
- installing the free updates of Windows
- a test of the battery and the disk
- a half-page report in simple Arabic

**What is not included**

- new parts, such as a battery or a screen
- getting back deleted photos or files
- phones, tablets and Apple computers

**How it works**

1. Send me the name of your laptop and a short description of the problem.
2. Bring the laptop with its charger to the community center at 16:00.
3. I check it while you wait for ten minutes, and I confirm the price.
4. You collect the laptop the next day at 16:00, and I explain the report.

**Price**

Laptop Check costs 60 shekels. If the laptop needs a new part, I first tell you the price of the part. I order it only if you agree.

**Your files**

Please copy your important files before you come. I do not open your photos or documents. If I cannot start the laptop, you pay nothing. If the same problem returns within two weeks, I check the laptop again for free.

**Contact**
Ruba Salem, IT student · 059-000-0000 · messages from 14:00 to 20:00, except Friday`,
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "Which sentence is the best definition?",
      options: [
        "A smart plug is when you control a lamp or another device from your phone.",
        "A smart plug is an adapter that lets you switch a device on and off by phone.",
        "A smart plug is a very useful product that makes your home really smart.",
        "A smart plug is a plug that is smart and can be used in many situations.",
      ],
      answer: 1,
      explanation: "It has a class (adapter) and the difference (switches a device by phone). The others have no class, only praise, or a circle: \"a smart plug is a plug that is smart\".",
    },
    {
      kind: "mcq",
      prompt: "Which line is a complete specification?",
      options: [
        "Range: excellent, even in large buildings with thick walls",
        "Range: 100, tested by our engineers in the laboratory",
        "Range: long enough for normal homes, offices and schools",
        "Range: up to 30 m indoors through one wall",
      ],
      answer: 3,
      explanation: "It has a value, a unit and a condition. \"100\" has no unit, and \"excellent\" and \"long enough\" are opinions.",
    },
    {
      kind: "mcq",
      prompt: "The reader is the owner of a small bakery. Which sentence turns a feature of a payment terminal into a benefit for this reader?",
      options: [
        "The terminal prints the daily total, so you can close the shop without counting by hand.",
        "The terminal has a thermal printer with a resolution of 203 dots per inch.",
        "The terminal is a high-quality product with a modern and attractive design.",
        "The terminal supports the protocols that banks and card companies require.",
      ],
      answer: 0,
      explanation: "The feature (prints the daily total) is connected with \"so\" to a task that the owner has every evening. The others are a specification, praise, and a feature without a benefit.",
    },
    {
      kind: "mcq",
      prompt: "You describe the outside of a new game controller for its manual. Which plan is the easiest for a reader to follow?",
      options: [
        "The most expensive parts first, and the cheapest parts at the end",
        "The buttons in alphabetical order, and after them the other parts",
        "The front from left to right, then the top edge, then the back",
        "The parts that you remember first, then the parts you forgot",
      ],
      answer: 2,
      explanation: "The reader holds the controller and looks at it. A description in space follows the eye in one direction. Alphabetical order is good for an index, not for a first look.",
    },
    {
      kind: "tf",
      prompt: "A description that is written to sell a product may still mention a limit of the product.",
      answer: true,
      explanation: "It should. An honest limit helps the right buyer to decide and prevents returns and complaints. It also makes the other claims easier to believe.",
    },
    {
      kind: "short",
      prompt: "An online shop writes about a webcam: \"Super HD camera with a professional microphone. Works everywhere. Best price!\" The reader is a teacher who gives online lessons. Which four questions does the text leave open? Then write one better sentence. You may invent values.",
      modelAnswer: `Open questions, for example:

1. What is the resolution of the picture?
2. How far from the microphone can I stand?
3. Which computers and programs does it work with?
4. How much does it cost, and how is it fixed to the screen?

**Better:** "The microphone records your voice clearly from up to 3 m, so you can teach at the board and your students still hear you."`,
      rubric: [
        "Finds at least two open questions about measurable values (1 point)",
        "Finds an open question about compatibility, price, or use in lessons (1 point)",
        "The new sentence contains a concrete value or fact (1 point)",
        "The new sentence gives a benefit for a teacher, without empty praise (1 point)",
      ],
    },
    {
      kind: "order",
      prompt: "These sentences explain how a ticket gate in a museum works. Put them into the right order.",
      items: [
        "A visitor holds the QR code of the ticket in front of the camera.",
        "The camera reads the number in the code.",
        "The gate sends this number to the ticket server.",
        "The server checks that the ticket is valid for today and has not been used.",
        "If the ticket is valid, the gate opens for five seconds.",
        "After the visitor walks through, the gate closes and waits for the next code.",
      ],
      explanation: "A process description follows the action. \"This number\" needs the sentence about the camera, and the gate can open only after the server has checked the ticket.",
    },
    {
      kind: "bugfix",
      prompt: "A student describes an app for an elderly user. What is the **main** weakness of the draft?",
      buggyCode: `MediTime is built with Flutter and uses a local SQLite database and
push notifications. It has CRUD screens for medicines and a REST API
for synchronisation.`,
      fixedCode: `MediTime is a phone app that reminds you to take your medicine.
You type the name of the medicine and the time once. Every day at
that time, your phone rings until you press "Taken". Your daughter
or son can see on their own phone that you have taken it.`,
      lang: "prose",
      options: [
        "The draft describes the technology and not what the user gets",
        "The draft is too short, because it should name every library",
        "The draft contains no numbers, so it is not a technical text",
        "The draft should begin with the name of the developer",
      ],
      answer: 0,
      explanation: "The facts may be correct, but they answer a developer's question. The user wants to know what the app does for them. The same draft could be a good start for the technical section of a report.",
    },
  ],
};

export default lesson;
