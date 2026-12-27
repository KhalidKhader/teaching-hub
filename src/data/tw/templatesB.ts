import type { TwTemplate } from "../../types/content";

export const templatesB: TwTemplate[] = [
  {
    id: "description-challenge",
    name: "Description of an object, process, or system",
    use: "When a reader must draw, build, or check something from your text only.",
    text: `[Name of the thing]: Description

Definition
[The thing] is a [kind of thing] that [what it does] for [who uses it].

Overall view
It is [shape], [width] wide, [height] high, and [depth] deep. Its color is [color].
Seen from [viewpoint], it has [number] parts. They are described from [top to bottom / left to right / outside to inside].

Parts
1. [Part 1]: [position], [size or comparison], [color or label]. It [job of the part].
2. [Part 2]: [position in relation to part 1], [size], [job].
3. [Part 3]: [position], [size], [job].

Connections (for a system)
[Part 1] is connected to [part 2] by [cable / network / message]. [What moves between them] goes from [start] to [end].

What happens when it is used
The process starts when [event].
1. [Actor] [action in the present simple].
2. [Actor] [action].
3. If [condition], [actor] [action]. If not, [actor] [action].
The process ends when [event].

Limits
It does not [something a reader could expect].

What I changed after my partner's drawing
My partner drew [the mistake] because I wrote "[unclear words]". I now write "[clear words]".
`,
  },
  {
    id: "readme",
    name: "README for a software project",
    use: "To help someone who has never seen your project understand it and run it.",
    text: `[Project name]

[Project name] is a [command-line program / web page / mobile app] that [what it does]. It is for [who uses it].

What it does
[2 or 3 sentences about the main functions. Describe facts. Do not praise the project.]

Requirements
- [Language or tool and version, for example Python 3.10 or later]
- [Operating system, account, or device]

Install
1. [Verb + what to download or copy.]
2. [Verb + next step.]
3. Run: [exact command]

Use
Run: [exact command with an example]

Input:
[example input]

Output:
[exact output for this input]

Known limits
- [What the program cannot do]
- [A case in which it is slow or gives no result]

Problems and contact
To report a problem, write to [email address]. Include the command and the full error message.

Authors and license
[Names], [year]. [License, or "For course use only".]
`,
  },
  {
    id: "bug-report",
    name: "Bug report",
    use: "To describe a failure so that a developer can repeat it and find the cause.",
    text: `Title: [What fails] when [condition]

Summary
[One sentence: what you wanted to do and what happened.]

Steps to reproduce
1. [Start point: page, screen, or command]
2. [Action with the exact data you entered]
3. [Last action before the failure]

Expected result
[What should happen]

Actual result
[What happens. Copy the exact error message.]

How often
[Number] of [number] attempts. It does not happen when [case that works].

Environment
- Version of the program: [version]
- Device and operating system: [device, system, version]
- Browser, if it is a web page: [browser and version]

Attachments
[Screenshot, log file, or input file. Remove passwords and personal data first.]
`,
  },
  {
    id: "report",
    name: "Short technical report",
    use: "To answer a technical question with facts for a reader who must decide or act.",
    text: `[Title that names the question and the place or system]

Prepared for: [reader and role]
Prepared by: [your name or team]
Date: [day month year]

Summary
[Problem in one sentence.] We [what you did]. [Main result with a number.] We recommend [action].

1. Introduction
[Situation: what the reader knows already.] [Problem: what is wrong or unknown.] This report [purpose]. It covers [included] and does not cover [excluded].

2. Method
We [measured / compared / asked] [what] with [device or tool] at [place and time]. We repeated this [number] times.

3. Results
Table 1 shows [what the reader should notice].

Table 1. [What is compared and under which condition]
| [Item] | [Value (unit)] | [Value (unit)] |
| --- | --- | --- |
| [A] | [number] | [number] |
| [B] | [number] | [number] |

4. Discussion
[What the results mean.] The reason is probably [reason], because [evidence]. The test has one limit: [limit].

5. Conclusion
[The answer to the question of the introduction, in one or two sentences. No new facts.]

6. Recommendations
1. [Verb + action], by [person], before [date].
2. [Verb + action].

References
[Only if you cite sources: numbered list in IEEE style]

Appendix A
[Long tables or questions, if the reader needs them]
`,
  },
  {
    id: "executive-summary",
    name: "Abstract and executive summary",
    use: "To give the whole message of a project or report to a reader who may read nothing else.",
    text: `[Title of the project or report]

Abstract (for students, researchers, and examiners; one paragraph)

[Problem in one or two sentences.] We developed [product], which [main function]. We tested it with [number and kind of tests]. It [main result with a number]. [Second result, if it is important.] [Main limit.]

Executive summary (for a manager; everyday words)

[The problem and what it costs the reader.]

We built [product in simple words] that [benefit]. In our test, [main result with a number that the reader can imagine].

[How far the reader can trust it: one limit in everyday words.]

We recommend [action]. It costs [amount] and needs [time or people]. After [period], [what the reader can check].

[Delete this note after you check: Are all numbers the same in both texts? Is every technical term explained or removed in the second text?]
`,
  },
  {
    id: "proposal",
    name: "Project proposal",
    use: "To ask a client, manager, or lecturer to approve a project.",
    text: `Proposal: [What the reader gets]

To: [reader and role]
From: [your names and roles]
Date: [day month year]

The problem
[What happens today in the reader's place.] We [counted / measured / asked]: [fact with a number]. As a result, [who loses what].

Objectives
At the end of the project:
1. [result that can be checked with a number or yes or no]
2. [result]
3. [result]

Method
We will [first main step in words that the reader understands]. Then we will [next step]. We will test the result with [who or what] before [date].

Schedule
| Weeks | Work | Result |
| --- | --- | --- |
| [1 to 2] | [work] | [what the reader can see] |
| [3 to 6] | [work] | [result] |
| [7 to 8] | [work] | [result] |

Budget
| Item | Cost ([currency]) |
| --- | --- |
| [item] | [cost] |
| [item] | [cost] |
| Reserve for unexpected costs, [percent]% | [cost] |
| Total | [sum: check it twice] |

Benefits
[How each objective removes a part of the problem. Do not promise more than you can prove.]

Our team
[One or two sentences about experience that matters for this project.]

Next step
[One clear request, for example a meeting of 20 minutes in a certain week.] You can reach us at [email address].
`,
  },
  {
    id: "senior-project",
    name: "Senior project report (I and II)",
    use: "To plan or write a chapter of a senior project report. Your department's own template wins if it is different.",
    text: `[Delete this note: Keep only the sections that you need now. If your department's template has other names or another order, follow it.]

[Title: product + users or place + special point, 8 to 15 words]

Abstract
[Problem. What you build or built. Method. Report I: expected result. Report II: measured result and main limit.]

1. Introduction

1.1 Problem statement
[Situation today.] [What goes wrong.] We [how you collected evidence] and found that [fact with a number]. As a result, [who loses what].

1.2 Aim and objectives
The aim is to [general direction]. The objectives are:
1. [Verb + result that can be checked]
2. [Verb + result that can be checked]
3. [Verb + result that can be checked]

1.3 Scope
The project includes [functions, users, places]. It does not include [exclusions]. We assume that [assumption].

2. Literature review
This review asks: [question].
[Idea 1: sources that agree, compared in your own words, with numbered IEEE citations.]
[Idea 2: strengths and weaknesses.]
[Gap: what none of the sources offers.] This project addresses this gap by [how].

3. Requirements
| ID | Requirement | Objective |
| --- | --- | --- |
| FR1 | The system shall [one behavior]. | [number] |
| NFR1 | The system shall [limit with a number]. | [number] |

4. Methodology and plan
We chose [method], because [reason that belongs to this project].
| Weeks | Task | Visible result |
| --- | --- | --- |
| [1 to 3] | [task] | [result] |
Main risk: [risk]. Answer: [what you will do].

5. Design (Report II)
[Decision: what was needed, the options, the choice, the reason. Mention every figure by its number.]

6. Implementation (Report II)
[Main modules. The difficult part and how you solved it. Short code only if it shows an idea.]

7. Testing and results (Report II)
We tested [requirement] with [number of tests] on [device]. Table [number] shows [what to notice].

8. Discussion (Report II)
[Result.] This is [above / below] the objective of [value]. The reason is probably [reason]. The test has a limit: [limit].

9. Conclusion and future work (Report II)
[Answer to each objective: reached, partly reached, or not reached.] The next step is to [action that follows from a limit].

References
[IEEE style, in the order of first citation]

Appendix A
[Questionnaire, complete test data, or long code. Mention it in the text.]
`,
  },
  {
    id: "meeting-minutes",
    name: "Meeting minutes",
    use: "To record what a team or a supervisor meeting observed, decided, and gave people to do.",
    text: `Minutes: [Purpose of the meeting]

Date: [day month year], [start] to [end]
Place: [room or online link]
Present: [names]
Absent: [names, or "nobody"]
Minutes taken by: [name]

1. Topics
- [Topic 1: the facts and observations in one or two sentences]
- [Topic 2: the facts and observations]
- [Topic 3: the facts and observations]

2. Decisions
1. [What was decided, in one sentence.]
2. [What was decided.]

3. Actions
| Action | Person | Until |
| --- | --- | --- |
| [Verb + task] | [name] | [date] |
| [Verb + task] | [name] | [date] |

4. Open questions
- [Question that nobody could answer, and who will find out]

5. Next meeting
[Date, time, place, and goal]
`,
  },
  {
    id: "presentation",
    name: "Presentation plan and speaking notes",
    use: "To plan the message, slides, words, and time of a talk before you open the slide program.",
    text: `Plan: [Title of the talk]

Message: After this talk, [audience] will [know / believe / do] [what], because [reason].
Audience: [who they are, how many, what they already know]
Possible objection: "[what a listener could say against it]"
Time: [minutes] for the talk, [minutes] for questions

Time plan
| Start | Part | Speaker | Minutes |
| --- | --- | --- | --- |
| 0:00 | Opening and problem | [name] | [number] |
| [time] | Solution or demo | [name] | [number] |
| [time] | Evidence | [name] | [number] |
| [time] | Closing | [name] | [number] |
| [time] | Reserve | | [number] |

Slide 1: [Opening: a scene, a number, or a question]
Visual: [photo or one large number]
Say: "[Your first two sentences, word for word.]"

Slide 2: [Problem as a full sentence]
Visual: [picture, or one number]
Say: "[main sentences]"

Slide 3: [Solution as a full sentence]
Visual: [diagram or screenshot]
Say: "[main sentences]"

Slide 4: [Evidence as a full sentence with a number]
Visual: [chart with an axis that starts at 0, with units]
Say: "[main sentences]"

Slide 5: [Closing: the message or the request]
Visual: [three short points and a contact address]
Say: "[Your last two sentences, word for word.] Thank you."

Handover sentence: "So [message of this part]. [Name] will now show you [next topic]."
Demo and plan B: [one task, prepared data, recorded video]
Questions I expect: [question and short answer] [question and short answer] [question and honest limit]
Backup slides: [details that you show only if somebody asks]
Sources: [source of every number and image that is not yours]
`,
  },
];
