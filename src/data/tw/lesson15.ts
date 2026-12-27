import type { TwLesson } from "../../types/content";

const lesson: TwLesson = {
  id: "tw-15",
  number: 15,
  title: "Making Good Presentations II: Delivery",
  subtitle: "Rehearse, speak, show a demo, and answer questions with a calm voice",
  weeks: "Week 15",
  clos: { official: ["CSLO3"], practiced: [] },
  objectives: [
    "Rehearse a talk in **three rounds** and finish within the time limit.",
    "Use **pauses**, stress, and eye contact so that the audience can follow you.",
    "Prepare a **demo** with a plan B, and hand over smoothly to a teammate.",
    "Answer **questions** in four steps, also when you do not know the answer.",
    "Give a speaker **feedback** that is specific, kind, and useful.",
  ],
  concepts: [
    {
      title: "Rehearse aloud, three times",
      body: `Reading your slides silently is not a rehearsal. Your mouth must practice, not only your eyes.

| Round | How | You find |
| --- | --- | --- |
| **1 Alone** | stand up, speak aloud, with slides | sentences that are too long to say |
| **2 With a clock** | the full talk without stopping, recorded on your phone | parts that take too long |
| **3 With people** | two or three listeners, in the real room if possible | messages that nobody understood |

Ask your listeners three questions: What was the message? Where did you get lost? What should I cut?

Learn the **first two** and the **last two** sentences by heart. Know the rest by its points, not word by word.`,
      callout: { tone: "tip", text: "After round 2, listen to the recording once without looking at the slides. You will hear every \"um\" and every sentence that has no end." },
    },
    {
      title: "Timing: plan less than you have",
      body: `A clear speed for an international audience is about **120 to 140 words per minute**. A 10-minute talk therefore has at most about 1,200 to 1,400 words, and fewer if you show a demo.

- Plan 9 minutes for a 10-minute slot. Real talks take longer than rehearsals.
- Write **checkpoints** on your notes: "Demo starts at 4:00".
- Decide **before** the talk what you will skip if you are late: one slide in the middle, never the closing.

If the chairperson says "two minutes left", go directly to the evidence and the closing. Do not speak faster.`,
      callout: { tone: "warn", text: "Your department sets the time for the talk and for the questions. Ask for the exact numbers and change your plan." },
    },
    {
      title: "Voice: slow, loud, and with pauses",
      body: `Speak to the person in the **last row**. A pause of two seconds feels long to you and good to your listeners: they need it to think.

Mark your script. Use **/** for a short pause, **//** for a long one, and CAPITALS for the word you stress.`,
      code: `Every night, / two hundred phones ring in this hospital. //
Most of these calls are not urgent. /
But a nurse cannot know that / before picking up the phone. //
Our system tells the nurse BEFORE the call is answered. //`,
      lang: "prose",
      callout: { tone: "info", text: "An accent is not a problem. Speed is. If you say the important nouns slowly and clearly, people will understand you." },
    },
    {
      title: "Eyes, hands, and notes",
      body: `- Look at **one person for one sentence**, then at another person in a different part of the room.
- Turn your body to the audience, not to the screen. Your laptop shows you the slide.
- Keep your hands free and visible. Use them to show size, order, or direction.
- Stand still when you say something important. Move when you change the topic.
- Use small cards with **keywords**, not a page with full sentences. If you hold a full text, you will read it.

| On the card | Not on the card |
| --- | --- |
| 200 calls, nurse, before the call | "Every night, two hundred phones ring in this hospital, and most of …" |`,
    },
    {
      title: "A demo needs a plan B",
      body: `Live demos fail for boring reasons: no Wi-Fi, an update, an empty battery, a wrong password.

**Before the talk**
1. Choose **one** task that takes less than two minutes.
2. Fill in the data before you start. Nobody wants to watch you type an address.
3. Make the text large and turn off all notifications.
4. Record a **video** of the same demo and save it on the laptop.

**During the talk**
- Say what the audience should watch, then do it.
- If something fails, wait at most 15 seconds. Then say: "The connection is slow today, so I will show you the recording." No apology, no repair on the stage.`,
    },
    {
      title: "Speaking as a team",
      body: `A team talk is **one** talk with several voices. The change of speaker is a weak point, so practice it.

- Divide the talk by **topic**, not by counting slides.
- Finish your part with its message. Then give the name and the topic of the next speaker.
- The next speaker already stands near the laptop.
- Those who do not speak look at the speaker, not at their phones.

"So the bell gives a light signal in every room. **Lamar will now show you** how it works at a real door."

Everyone must be able to answer basic questions about the **whole** project, not only about their own part.`,
      callout: { tone: "tip", text: "If a teammate forgets something small, do not interrupt. Add it during the questions if it matters." },
    },
    {
      title: "Questions: listen, repeat, answer, check",
      body: `1. **Listen** to the end. Do not start your answer in the middle of the question.
2. **Repeat** it in short form: "You ask whether it works without internet."
3. **Answer** in one sentence first. Then give one reason or example.
4. **Check:** "Does that answer your question?"

| Situation | You can say |
| --- | --- |
| You did not understand | "Could you please say that in another way?" |
| You do not know | "I do not know. We did not test that. I would test it by …" |
| The question is about a weakness | "Yes, that is a limit of our system. We chose it because …" |
| It is not about your topic | "I am happy to discuss that after the talk." |`,
      callout: { tone: "warn", text: "Never invent an answer. One invented number damages all the true ones." },
    },
    {
      title: "Nerves are normal",
      body: `A fast heart is normal. The audience sees much less of it than you feel.

**Before:** arrive 15 minutes early, test the projector, drink water, breathe out slowly five times.

**At the start:** stand, look at the room, count to three, and say the sentence that you know by heart.

**If you forget something:**

- Look at your card. Three seconds of silence are fine.
- Say the last message again: "So, the sensor saves water. Now let us look at the cost."
- If you forget one English word, describe it: "the part that opens the water".`,
      callout: { tone: "tip", text: "Rehearsal is the best treatment. Every round makes the beginning easier." },
    },
  ],
  visual: {
    kind: "timer",
    minutes: 10,
    parts: [
      { name: "Opening", share: 8, tip: "A scene, a number, or a question. Then your names and the promise of the talk. Know these sentences by heart." },
      { name: "Problem", share: 15, tip: "Who has the problem, and what does it cost them? Give one piece of evidence. Do not explain the history of the topic." },
      { name: "Solution and design", share: 20, tip: "One diagram and the one or two decisions that were difficult. Keep the list of tools for the questions." },
      { name: "Demo", share: 17, tip: "One prepared task. Say what to watch before you click. Change to the recording after 15 seconds without success." },
      { name: "Results", share: 20, tip: "Compare the results with your objectives. Two or three numbers with test conditions, on simple charts." },
      { name: "Limits and next step", share: 8, tip: "Name one or two limits yourself, before an examiner does. Say what should be done next." },
      { name: "Closing", share: 5, tip: "The message in one sentence, then thank the audience. Leave the summary slide on the screen." },
      { name: "Reserve", share: 7, tip: "Changes of speaker, a slow computer, a laugh in the audience. If you do not need this time, finish early. Nobody will complain." },
    ],
  },
  visualIntro: "This is one possible plan for a 10-minute senior project talk. Change it to the time that your department gives you. In a rehearsal, start the clock and note when each part really ends.",
  rewrites: [
    {
      title: "From written style to spoken style",
      context: "Issa copied a paragraph from the report into the speaking notes. The talk is about an app that finds a free seat in a study hall.",
      weak: `The proposed system, which was implemented by utilizing infrared sensors that were installed at the entrance of each hall, provides the users with the capability of obtaining the information regarding the number of the available seats in real time, thus the time which is wasted in searching will be minimized significantly.`,
      strong: `We put a small sensor at the door of each hall. // It counts the people who go in and the people who come out. //

So before you leave your classroom, / you open the app / and you see this: "Hall B, 14 free seats." //

In our test, students found a seat in two minutes. Before, they needed nine.`,
      edits: [
        { reason: "Audience", before: "The proposed system, which was implemented by utilizing infrared sensors that were installed at the entrance of each hall", after: "We put a small sensor at the door of each hall.", why: "Listeners cannot go back to the start of a long sentence. One idea per sentence is right for the ear." },
        { reason: "Conciseness", before: "the capability of obtaining the information regarding the number of the available seats", after: "you see this: \"Hall B, 14 free seats.\"", why: "The speaker shows the screen instead of describing a *capability*." },
        { reason: "Tone", before: "provides the users with", after: "before you leave your classroom", why: "The listeners are the users. *You* brings them into the story." },
        { reason: "Evidence", before: "will be minimized significantly", after: "students found a seat in two minutes. Before, they needed nine", why: "Two numbers are easier to remember than *significantly*." },
        { reason: "Structure", before: "in real time, thus the time", after: "you open the app /", why: "Pauses are marked in the notes. They give the audience time, and they give the speaker air." },
      ],
    },
    {
      title: "An answer to a difficult question",
      context: "An examiner asks: \"You tested only with eight people. How do you know that it works for others?\"",
      weak: `No no, eight is enough because we didn't have time, and also all of them said that it is very good. And I think if we test more people it will be the same result. Actually most of the projects test only with their friends, so ours is better.`,
      strong: `You are asking whether eight people are enough. They are not enough to say how well it works for everybody.

They were enough to find problems. Six of the eight people pressed the wrong button on the second screen, so we changed it. The next step is a test with 30 people of different ages, and we have already prepared the tasks for it.

Does that answer your question?`,
      edits: [
        { reason: "Tone", before: "No no, eight is enough", after: "You are asking whether eight people are enough.", why: "Repeating the question shows respect and gives you three seconds to think." },
        { reason: "Accuracy", before: "I think if we test more people it will be the same result", after: "They are not enough to say how well it works for everybody.", why: "The examiner is right. An honest first sentence earns trust." },
        { reason: "Evidence", before: "all of them said that it is very good", after: "Six of the eight people pressed the wrong button on the second screen, so we changed it.", why: "Friendly opinions prove little. The answer shows what the test was good for." },
        { reason: "Tone", before: "most of the projects test only with their friends, so ours is better", after: "The next step is a test with 30 people of different ages", why: "Blaming other teams sounds defensive. A plan sounds professional." },
        { reason: "Structure", before: "because we didn't have time", after: "Does that answer your question?", why: "An excuse ends the discussion badly. The short check gives the examiner the chance to continue." },
      ],
    },
    {
      title: "When the demo fails",
      context: "Rand shows an app that translates menus. The camera screen stays black. Rand's teammate Fadi speaks next.",
      weak: `Oh no... sorry... it was working yesterday, I swear. Wait a minute please. I will restart it. Sorry. I don't know why. Maybe the Wi-Fi here is bad. Ok it doesn't work, so I finished, and now Fadi will complete.`,
      strong: `The camera does not start, so I will show you the recording that we made this morning. //

Please watch the top line. I point the phone at the menu, / and the Arabic text appears under each dish. // It takes about two seconds.

You have seen that the app can read a menu. Fadi will now show you how often the translation was right.`,
      edits: [
        { reason: "Tone", before: "it was working yesterday, I swear", after: "I will show you the recording that we made this morning", why: "The audience does not need proof that it worked. It needs to see it. Plan B replaces the apology." },
        { reason: "Structure", before: "I will restart it.", after: "The camera does not start", why: "One calm sentence explains the change. A repair on the stage costs minutes and makes everyone nervous." },
        { reason: "Clarity", before: "Ok it doesn't work", after: "Please watch the top line.", why: "The listeners get a clear task, so they look at the app and not at the problem." },
        { reason: "Structure", before: "so I finished, and now Fadi will complete", after: "Fadi will now show you how often the translation was right.", why: "A handover gives the name **and** the topic. (Grammar: *I have finished*, *Fadi will continue*.)" },
      ],
    },
  ],
  model: {
    title: "A three-minute talk, word for word: \"A doorbell that you can see\"",
    intro: "Lamar and Zaid present their project to a mixed audience. The sign / means a short pause and // a long one. Read it aloud with a clock. At a calm speed, with the pauses and a short demo, it takes about three minutes. The project and its data were made up for this sample.",
    parts: [
      {
        label: "0:00 Opening (Zaid)",
        text: `*(Zaid stands, looks at the room, and waits two seconds.)*

"My aunt waited at home for a package for three days. // Every day, the driver came / and rang the bell. / Nobody opened. // My aunt is deaf."`,
        note: "A scene from real life in four short sentences. The most important word comes last, after a long pause. No greeting is needed before it.",
      },
      {
        label: "0:20 Problem (Zaid)",
        text: `"Good morning. I am Zaid, and this is Lamar. / A normal doorbell sends only one signal: sound. // We asked 15 deaf people in our city how they notice a visitor. Eleven of them said: / 'My guests call my neighbor.' //

We wanted to give them their own door back."`,
        note: "Names come now, when people are listening. One number supports the problem. The last sentence states the aim in words that nobody forgets.",
      },
      {
        label: "0:50 Solution (Zaid)",
        text: `"We built a doorbell that you can **see**. // When somebody presses the button, a small lamp flashes in every room, / and a bracelet shakes on your arm. // The button works with one battery for a year, / and it does not need the internet."`,
        note: "One idea per sentence. The two facts at the end answer the questions that the audience would ask first.",
      },
      {
        label: "1:15 Handover",
        text: `"So the bell gives light and movement instead of sound. / Lamar will now show you how fast it is."

*(Zaid steps to the side. Lamar already stands next to the button.)*`,
        note: "Zaid closes the first part with its message and gives the name and the topic of the next part. Nobody says \"That's all from me\".",
      },
      {
        label: "1:25 Demo (Lamar)",
        text: `"Please watch the lamp on the table, not my hand. //"

*(Lamar presses the button. The lamp flashes.)*

"Less than one second. // I will do it once more, and this time, watch my arm."

*Plan B: if the lamp stays dark for more than 15 seconds, Lamar starts the 20-second video on slide 5.*`,
        note: "The audience knows where to look before anything happens. The plan B is written in the script, so nobody has to decide under stress.",
      },
      {
        label: "1:55 Results and limit (Lamar)",
        text: `"Six families used the bell for one month. / Together, they had 212 visits. / They noticed 205 of them. // The seven missed visits had one reason: / the bracelet was on the charger. // This is a real limit, and we are now testing a bracelet that needs a charge only once a month."`,
        note: "Conditions, result, reason, limit, next step. Naming the limit openly makes the 205 more believable.",
      },
      {
        label: "2:30 Closing (Lamar)",
        text: `"Last week, my teammate's aunt opened her door / before the driver could ring a second time. // A doorbell should reach everyone in the house. // If you know a family that would like to test it, please talk to us today. // Thank you."`,
        note: "The talk returns to the aunt from the opening. Then comes the message, one clear request, and the end. The summary slide stays on the screen.",
      },
      {
        label: "Question and answer",
        text: `**Question:** "What happens if two doors have the same bell?"

**Lamar:** "You are asking whether my neighbor's button can start my lamp. // No. Each button has its own number, and the lamp reacts only to the button that you connected first. // We tested this with three bells in one building. Does that answer your question?"`,
        note: "Repeat, short answer, one reason, one piece of evidence, check. The answer takes about 20 seconds.",
      },
    ],
  },
  activity: [
    "**Prepare (5 min).** Work in groups of four. Each person gets one minute of a talk: the opening, the problem, one result, or the closing of their own project.",
    "**First round (6 min).** Each person speaks for exactly one minute. One listener keeps the time, one counts filler words such as *um* and *yani*, and one writes down the message they heard.",
    "**Feedback (6 min).** Each listener says one thing that worked and one thing to change. Use \"I heard …\", \"I lost you when …\", \"Next time, try …\".",
    "**Second round (6 min).** Repeat the same minute with one change only: two long pauses. Compare.",
    "**Hard questions (8 min).** The group asks each speaker two questions. One of them must be a question that the speaker cannot answer. Practice \"I do not know. I would test it by …\".",
    "**Handover (4 min).** Join two of your parts. Practice the change of speaker three times, until there is no gap and no \"that's it\".",
  ],
  drills: [
    {
      kind: "spot",
      prompt: "This is the end of a talk. Which sentence weakens it?",
      parts: ["With this app, a pharmacist finds a medicine in ten seconds.", "Our next step is a trial in two pharmacies.", "Sorry, I think I forgot many things.", "Thank you. I am happy to take your questions."],
      wrong: 2,
      fixed: "(Leave it out.)",
      why: "The audience did not notice what is missing. If it is important, it will come up in the questions.",
    },
    {
      kind: "spot",
      prompt: "A team plans a demo. Which decision is risky?",
      parts: ["The demo shows one task that takes 90 seconds.", "A video of the demo is saved on the laptop.", "The team will create a new account live and type all the data.", "Notifications are turned off before the talk."],
      wrong: 2,
      fixed: "The team logs in before the talk with a test account that already has data.",
      why: "Typing is slow, creates mistakes, and shows nothing about the project. Prepare the data and start where it becomes interesting.",
    },
    {
      kind: "rewrite",
      prompt: "Rewrite this handover. Close the part with its message, then give the name and the topic of the next speaker, Huda. The part was about the design, and the next one is about the test results. Use at most 30 words.",
      weak: "Ok that's all from my side, I finished my slides. Now my colleague will complete the presentation, please go ahead.",
      model: "So all data stays on the phone, even without a connection. Huda will now show you how well this worked in our tests.",
      points: ["Ends the part with a message about the design", "Gives the name of the next speaker", "Gives the topic of the next part", "Does not say *that's all*"],
      maxWords: 30,
      avoid: ["that's all", "finished", "complete the presentation"],
      include: ["Huda", "test"],
    },
    {
      kind: "rewrite",
      prompt: "An examiner asks: \"Does your system work with 1,000 users?\" You tested it with 50 users only. Write a short, honest answer. Use at most 45 words.",
      weak: "Yes of course it works with 1,000 users, there is no problem, because the server is very strong.",
      model: "You are asking about 1,000 users. We do not know yet. We tested with 50 users, and the answer time stayed under one second. The next step is a load test with 1,000 simulated users.",
      points: ["Repeats the question in short form", "Says honestly that it was not tested", "Gives the evidence that exists: 50 users", "Names a way to find the answer"],
      maxWords: 45,
      avoid: ["of course", "no problem", "very strong"],
      include: ["50", "1,000"],
    },
    {
      kind: "match",
      prompt: "What is the best reaction in each situation?",
      choices: ["Pause and look at your card", "Change to the recorded video", "Ask for the question in other words", "Go directly to the results and the closing"],
      items: [
        { text: "You forget what comes next.", answer: 0, why: "Three seconds of silence look calm. The keyword on the card brings you back." },
        { text: "The app does not open, and 15 seconds have passed.", answer: 1, why: "The audience wants to see the function, not a repair." },
        { text: "The chairperson shows a card: \"2 minutes left\". You are still explaining the design.", answer: 3, why: "The evidence and the message matter most. Speaking faster helps nobody." },
        { text: "An examiner asks something, and you understand only half of it.", answer: 2, why: "A polite request is better than an answer to the wrong question." },
        { text: "The Wi-Fi disappears during the live demo.", answer: 1, why: "The video is stored on the laptop, so it works without a connection." },
      ],
    },
    {
      kind: "order",
      prompt: "Put these sentences in the order of a good answer to a question.",
      items: [
        "You are asking whether blind users can use the app.",
        "Not completely, not yet.",
        "The buttons have spoken labels, but the map has none.",
        "Does that answer your question?",
      ],
      why: "Repeat the question, give the short answer, explain it with one detail, and check. The listener gets the answer in the second sentence and does not have to wait for it.",
    },
  ],
  check: {
    question: "In the rehearsal, your 10-minute talk takes 12 minutes. What is the best solution?",
    options: [
      "Speak faster in the parts that are less important",
      "Remove one part of the content and rehearse again",
      "Keep it, because you will be faster on the real day",
      "Skip the closing if there is no time left at the end",
    ],
    answer: 1,
    explanation: "The talk has too much content. Move a detail to a backup slide or cut it, then measure the time again. Faster speech is harder to understand, talks usually become longer on the real day, and the closing is one of the strongest parts.",
  },
  labs: [
    {
      id: "tw-15-lab1",
      title: "Speaking notes and rehearsal plan for a 10-minute talk",
      scenario: "Prepare the delivery of your senior project talk, or of the talk that you planned last week. Write the notes that you will really use: a time plan, the sentences that you know by heart, the demo plan, and answers to likely questions. Then rehearse once with a clock and add what you changed.",
      requirements: [
        "Make a time plan with checkpoints. The total is at most 10 minutes, with a reserve.",
        "Write the opening and the closing word for word, and mark the pauses with / and //.",
        "Write one handover sentence, or one sentence that leads from one part to the next if you speak alone.",
        "Describe the demo and its plan B.",
        "Write three difficult questions with short, honest answers. At least one answer must admit a limit.",
        "Say what you changed after the rehearsal, with the measured time.",
      ],
      template: "presentation",
      minWords: 300,
      maxWords: 520,
      rubric: [
        { text: "The time plan is realistic, has checkpoints and a reserve, and adds up correctly.", points: 4, clo: "CSLO3" },
        { text: "The opening and closing are short, easy to say, and have marked pauses.", points: 4, clo: "CSLO3" },
        { text: "The handover or transition states a message and the next topic.", points: 2, clo: "CSLO3" },
        { text: "The demo has one task, prepared data, and a plan B.", points: 3, clo: "CSLO3" },
        { text: "The answers are honest and follow the steps: repeat, answer, reason.", points: 4, clo: "CSLO3" },
        { text: "The rehearsal was measured, and it led to a specific change.", points: 3, clo: "CSLO3" },
      ],
      model: `**Speaking notes: "SignStart, an app that teaches the Arabic sign alphabet"**

Speakers: Aya and Mahmoud. Time: 10 minutes, then 5 minutes for questions.

**Time plan**

| Start | Part | Speaker | Minutes |
| --- | --- | --- | --- |
| 0:00 | Opening and problem | Aya | 2 |
| 2:00 | Solution and design | Aya | 2 |
| 4:00 | Demo | Mahmoud | 1.5 |
| 5:30 | Results and limits | Mahmoud | 2.5 |
| 8:00 | Closing | Aya | 1 |
| 9:00 | Reserve | | 1 |

If we are late at 5:30, we skip the slide about the training data.

**Opening (by heart)**

*(Aya signs the letters of a name without speaking.)*

"This is my name. // You did not understand me, / and that is how my cousin feels in every shop. // In the next nine minutes, / we will show you how to learn 28 letters in one week."

**Handover**

"So the camera compares your hand with the correct sign. / Mahmoud will now try a letter that he always gets wrong."

**Demo**

- Task: Mahmoud signs two letters, one wrong and one right.
- Prepared: the app is open, and the lamp on the table is on, because the camera needs light.
- Plan B: after 15 seconds without a result, we play the video on slide 6.

**Closing (by heart)**

"Twenty-eight letters. One week. Ten minutes a day. // Please learn at least one word before you go home: / *hello*. // Aya and I will teach it to you at the door. Thank you."

**Difficult questions**

1. *"Does it work for left-handed people?"* "You ask about left-handed users. Yes. The app turns the picture around, and two of our 16 testers were left-handed."
2. *"Can I learn the whole language with it?"* "You ask about the whole language. No, the app teaches only the alphabet. A sign language has its own words and grammar, and you need a teacher for them."
3. *"Why is the accuracy lower for some letters?"* "You ask about the weak letters. Four of them have a very similar hand shape. We do not have a solution yet. We would first collect more photos from the side."

**After the rehearsal**

The first rehearsal took 11 minutes and 20 seconds. The design part was too long, so we moved the comparison of three camera models to a backup slide. The second rehearsal took 9 minutes and 10 seconds. Our listener also said that I looked at the screen too often. I will put the laptop in front of me.`,
    },
    {
      id: "tw-15-lab2",
      title: "Minutes of a rehearsal with feedback",
      scenario: "Hold a rehearsal with your team and at least one listener from another team. One person writes the minutes. They must be useful for somebody who was not there: what was observed, what was decided, and who does what until when.",
      requirements: [
        "Give the date, place, participants, and the measured length of the talk.",
        "Record at least two strengths and three points to improve. Each one names a moment or a slide.",
        "Separate observations from decisions.",
        "Write the actions in a table with a person and a date.",
        "Describe the behavior, not the person: \"spoke to the screen on slide 4\", not \"was bad\".",
      ],
      template: "meeting-minutes",
      minWords: 180,
      maxWords: 350,
      rubric: [
        { text: "The heading data are complete, including the measured time.", points: 3, clo: "CSLO3" },
        { text: "The strengths and problems are specific and name a slide, a time, or a sentence.", points: 5, clo: "CSLO3" },
        { text: "Observations and decisions are clearly separated.", points: 3, clo: "CSLO3" },
        { text: "Every action has a person and a date.", points: 4, clo: "CSLO3" },
        { text: "The feedback deals with content, voice, and slides, not only with one of them.", points: 3, clo: "CSLO3" },
        { text: "The tone is neutral and respectful, and the language is correct.", points: 2, clo: "CSLO3" },
      ],
      model: `**Minutes: First Rehearsal of the BinWatch Talk**

**Date:** 23 May 2027, 13:00 to 13:45

**Place:** Room 204

**Present:** Suha, Ihab, and Marwan (team), Bisan (listener from Team 2)

**Minutes taken by:** Ihab

**Length of the talk:** 12 min 40 s. The limit is 10 minutes.

**1. What worked**

- The opening photo of a full waste container next to an empty one made the problem clear in a few seconds.
- Marwan explained the sensor with a real container lid. Bisan could repeat the idea correctly after the talk.

**2. What should change**

- **Slides 5 to 7 (design):** They took 4 minutes. Bisan did not know why the team chose radio and not Wi-Fi.
- **Slide 9 (results):** The labels of the chart could not be read from the last row.
- **Minute 8:** Suha read three sentences from the screen and turned away from the audience.
- **Questions:** Two people answered at the same time.

**3. Decisions**

1. The design part gets one slide with one message: "Radio reaches every container on one battery for a year."
2. The other two design slides become backup slides.
3. The team member who presented a topic answers the questions about it. Marwan answers all other questions.

**4. Actions**

| Action | Person | Until |
| --- | --- | --- |
| Write the new design slide | Marwan | 25 May |
| Draw the chart again with labels of at least 18 points | Ihab | 25 May |
| Prepare cards with keywords for slides 8 to 10 | Suha | 26 May |
| Record a video of the demo | Ihab | 26 May |

**5. Next rehearsal**

27 May 2027, 12:00, in the real presentation room. Goal: at most 9 minutes and 30 seconds. Bisan will come again and bring three difficult questions.`,
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "In your talk you want to say: \"The utilization of the application resulted in a reduction of the waiting time.\" Which version is best for **speaking**?",
      options: [
        "The application's utilization reduced the duration of waiting.",
        "A reduction of the waiting time was a result of using the app.",
        "With the app, people waited 12 minutes less.",
        "The waiting time, as a result of the app, was finally reduced.",
      ],
      answer: 2,
      explanation: "It is short, uses everyday words, has a person as the subject, and gives a number. The other versions keep long nouns that are hard to say and hard to follow.",
    },
    {
      kind: "mcq",
      prompt: "An examiner asks about a security problem that you did not think about. Which answer is best?",
      options: [
        "\"We did not test that. I would start by checking the login page.\"",
        "\"That cannot happen, because our system is completely secure.\"",
        "\"This question is not related to our project, so I will skip it.\"",
        "\"My teammate wrote that part, and they are not here this morning.\"",
      ],
      answer: 0,
      explanation: "It is honest and shows how you would work on the problem. \"Completely secure\" is never true, and the other two answers avoid the question.",
    },
    {
      kind: "mcq",
      prompt: "Your live demo needs the internet. What is the best preparation?",
      options: [
        "Tell the audience at the start that the demo could fail",
        "Ask the audience not to use the Wi-Fi during your talk",
        "Remove the demo and describe the screens in detail",
        "Save a short video of the same demo on your laptop",
      ],
      answer: 3,
      explanation: "The video shows the same function without a connection. A warning only makes people wait for the failure, and a description is weaker than something they can see.",
    },
    {
      kind: "mcq",
      prompt: "After a talk, a classmate asks for feedback. Which sentence helps them most?",
      options: [
        "\"You were great, I really liked the whole presentation.\"",
        "\"On the results slide you spoke very fast, and I missed the number.\"",
        "\"You are too shy, and you need to have more confidence.\"",
        "\"Your presentation was not bad, but mine had better slides.\"",
      ],
      answer: 1,
      explanation: "It names the moment, the behavior, and the effect on the listener, so the speaker knows what to change. General praise, a judgment about the person, and a comparison give nothing to work on.",
    },
    {
      kind: "tf",
      prompt: "The safest way to prepare a talk is to learn every word by heart.",
      answer: false,
      explanation: "False. If you forget one word of a memorized text, you may lose the whole thread, and memorized text often sounds flat. Learn the first and last sentences by heart, and know the rest by its points.",
    },
    {
      kind: "short",
      prompt: "Your team has 10 minutes. The first speaker uses 6 minutes for a part that was planned for 3. Describe **what the team should do now**, and what it should have done **before** the talk to avoid this.",
      modelAnswer: "Now, the next speaker should not talk faster. The team should skip the part that it marked for this situation, for example the slide about the tools, and go to the most important result and the closing. The skipped details can come up during the questions. Before the talk, the team should have rehearsed the full talk with a clock, written checkpoints on the notes (\"demo starts at 3:00\"), planned about 9 minutes for the 10-minute slot, and agreed on a small signal for a speaker who takes too long.",
      rubric: [
        "Does not speed up. Skips or shortens a less important part",
        "Protects the main result and the closing",
        "Rehearses the full talk with a clock before the event",
        "Uses checkpoints, a reserve, a plan for cuts, or a signal in the team",
      ],
    },
    {
      kind: "order",
      prompt: "Put these moments of a presentation in the right order.",
      items: [
        "Test the projector and open the file.",
        "Stand still, look at the audience, and wait two seconds.",
        "Say the first sentence that you know by heart.",
        "Show the results and compare them with the objectives.",
        "Say the closing message and thank the audience.",
        "Repeat the first question in short form and answer it.",
      ],
      explanation: "The technical test comes before the audience waits. The opening, the evidence, and the closing form the talk. The questions come after the closing.",
    },
    {
      kind: "bugfix",
      prompt: "These are a student's notes for the most important result of a talk. What is the **main** weakness?",
      lang: "prose",
      buggyCode: "As it is obvious from the table which is shown on this slide, the average duration that was required by the participants for the completion of the registration process decreased from 11 minutes to 4 minutes, which represents a considerable improvement compared with the paper form.",
      fixedCode: "Before, students needed eleven minutes to register. //\nNow, they need four. //\nThat is one coffee break / for every student.",
      options: [
        "It is one long written sentence, and a listener cannot follow it.",
        "It contains two numbers, and a talk should contain only one.",
        "It does not say which software was used to create the table.",
        "It should begin with an apology for the size of the table.",
      ],
      answer: 0,
      explanation: "The sentence has 46 words and hides the result in the middle. The improved notes use three short sentences, marked pauses, and a comparison that people can feel. The two numbers are necessary, because they show the change.",
    },
  ],
};

export default lesson;
