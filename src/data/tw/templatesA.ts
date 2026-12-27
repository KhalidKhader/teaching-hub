import type { TwTemplate } from "../../types/content";

// Everything in [square brackets] is guidance or a gap: the student replaces or deletes it.
export const templatesA: TwTemplate[] = [
  {
    id: "article",
    name: "Short technical article",
    use: "Explain a topic, an event or a method to a specific reader in one or two pages. Rename or remove sections to fit your text.",
    text: `[Title: say what the reader will learn, for example "How a Website Checks Your Password"]

[Opening: give the answer or the main point in one or two sentences. Then say what the text covers.]

[Heading 1: a useful heading, not "Introduction"]

[Define the important term, or say what happened. Use one idea per paragraph.]

[Heading 2]

[Explain how it works, or give the reasons. Use a familiar example.]

- [First point: use a list only for three or more similar items]
- [Second point: use the same grammar in each item]
- [Third point]

[Heading 3: limits or common mistakes]

[Say what does not work, what you do not know, or what the reader should avoid.]

[Heading 4: what to do next]

[Give the reader one thing to do or remember. Do not repeat the whole text.]

Sources
[1] [Reference in IEEE style. Delete this section if you used no sources.]
`,
  },
  {
    id: "references",
    name: "Text with IEEE references",
    use: "Write a passage that uses sources, with numbered citations and a reference list. Keep only the types of reference that you need.",
    text: `[Heading that says what the passage explains]

[First sentence in your own words. Fact or idea from your first source] [1].

[Paraphrase of an idea from your second source, with a new sentence structure] [2]. [Your own comment, result or decision: no citation.]

[Author] writes that "[exact words of the source]" [3, p. 00].

References

Book:
[1] [A. B. Author and C. D. Author], [Title of the Book], [2nd] ed. [City], [Country]: [Publisher], [year].

Journal article:
[2] [A. B. Author], "[Title of the article]," [Name of the Journal], vol. [0], no. [0], pp. [first page]–[last page], [Mon. year].

Website:
[3] [Author or organization]. "[Title of the page]." [Name of the website]. Accessed: [Mon. day, year]. [Online]. Available: [address of the exact page]

Conference paper:
[4] [A. B. Author], "[Title of the paper]," in [Proc. Name of the Conference], [City], [Country], [Mon. year], pp. [first page]–[last page].

Report:
[5] [A. B. Author], "[Title of the report]," [Organization], [City], [Country], Rep. [number], [year].

Acknowledgment

[If your course allows AI tools: name the tool, say what you used it for and what you checked. If not, delete this section.]
`,
  },
  {
    id: "email",
    name: "Professional email",
    use: "Ask, answer, apologize or refuse in writing. One email has one topic.",
    text: `Subject: [Topic + action or date, 4 to 10 words]

Dear [title and family name, full name, or role],

[Purpose: "I am writing to ask …" or "Could you please …?" State the main point here.]

[Details: only the facts that the reader needs to answer. Who, what, when, where, how many?]

- [Key fact, if there are three or more]
- [Key fact]
- [Key fact]

[Request: one clear action and a date, with a short reason for the date.]

[One line of thanks, or an offer to give more information.]

Kind regards,
[First name and family name]
[Role, student number or company]
[Phone number]
`,
  },
  {
    id: "memo",
    name: "Memo",
    use: "Announce a change, a rule or a decision to people in your own organization. Keep it to one page.",
    text: `To:      [The people who are concerned, for example "All lab assistants"]
From:    [Your name, your role]
Date:    [Day month year]
Subject: [The change and its date]

[The news in one sentence: what changes, and from when.]

[The reason in one or two sentences. Use facts and blame nobody.]

What you need to do

1. [Verb + action + date]
2. [Verb + action + date]
3. [Verb + action + date]

[Special case: "If you …, please …"]

[What stays the same, if people will ask.]

Questions: [name, email or extension] by [date]
`,
  },
  {
    id: "cv",
    name: "CV for a graduate",
    use: "Show your evidence for a type of job on one page. Put the strongest section near the top.",
    text: `[FIRST NAME FAMILY NAME]
[City] · [phone] · [professional email] · [link to GitHub or portfolio]

PROFILE
[Degree and graduation date] with [strongest evidence, for example "two web projects in React"]. Looking for a position as [job title].

EDUCATION
[Degree], [University], [start year] – [Mon. year]
- Graduation project: [title or topic in a few words]
- Relevant courses: [three or four courses that fit the job]

TECHNICAL SKILLS
- Languages: [skills that you can explain]
- [Group, for example Databases]: [skills]
- Tools: [skills]

PROJECTS
[Project name], [type of product], [team of … or individual work], [Mon. year – Mon. year]
- [Action verb + what you did + tool]
- [Action verb + what you did + result or number]
- [Link to code or pictures]

[Second project], [type of product], [team or individual], [dates]
- [Action verb + what + tool]
- [Action verb + what + result]

EXPERIENCE AND TRAINING
[Role], [company or place], [Mon. year – Mon. year]
- [Action verb + task + number or result]
- [Action verb + task + number or result]

LANGUAGES
- Arabic: [level]
- English: [level, for example "good (B2)"]

CERTIFICATES AND ACTIVITIES
- [Certificate or volunteer work, year: what you did]
`,
  },
  {
    id: "cover-letter",
    name: "Cover letter",
    use: "Answer one job advertisement. Write a new letter for each job.",
    text: `[First name family name]
[City] · [phone] · [email]
[Day month year]

Application for [exact job title] ([reference number])

Dear [name from the advertisement, or "Hiring Manager"],

I am applying for the position of [job title], which [where you found it]. [Your strongest reason in one sentence: a project, a job or a skill that they ask for.]

[Evidence 1: one example that answers the most important requirement. Task, what you did, result.]

[Evidence 2: a second requirement. If something is missing, say what you have that is close and what you are learning.]

[This company: one specific fact about their work, and how it connects to you.]

My CV is attached. I can start on [date] and would be happy to [show the project or answer questions] in an interview.

Thank you for your time.

Kind regards,
[First name family name]
`,
  },
  {
    id: "job-description",
    name: "IT job description",
    use: "Define a job and invite the right people to apply. Describe the work, not a type of person.",
    text: `[Job title that people search for]
[Organization] · [place, days from home] · [full time or part time] · start: [date]

About us
[What the organization does, and which team the person will join. Two sentences.]

About the job
[Why this job exists, in one sentence: "You keep …", "You help …"]

What you will do
- [Verb + object + how often, how many or for whom: the largest task first]
- [Verb + object + detail]
- [Verb + object + detail]
- [Verb + object + detail]
- [Verb + object + detail]

What you need
- [Essential: something that a person must be able to do on the first day, and that you can check]
- [Essential]
- [Essential]
- [Essential]

Helpful, but not required
- [Desirable: something that can be learned in the job]
- [Desirable]

What we offer
- [Support for the new person]
- [Working hours, contract, pay or pay range]
- [Training or other facts]

How to apply
Send [documents and file type] to [address] by [date]. [What happens next, and when.]
`,
  },
  {
    id: "product-description",
    name: "Description of a product or service",
    use: "Help a specific reader to picture and judge a product or a service. For a service, use the lines marked \"Service\".",
    text: `[Name: one clear benefit or use]

[Name] is a [class] that [what makes it different].

Who is it for?
[The reader and the problem that it solves. Two sentences.]

What does it look like?
[Number of parts. Then each part in one direction: name, place or look, function.]
[Service: write "What is included" and "What is not included" with two short lists.]

How does it work?
1. [What starts the process]
2. [Next action, in the present tense]
3. [Next action]
4. [Result for the user]

Specifications
| Property | Value |
| --- | --- |
| [Size] | [value and unit] |
| [Weight] | [value and unit] |
| [Power or battery] | [value, unit and condition] |
| [Connections] | [names and versions] |
| [Works with] | [systems and versions] |
[Service: replace the table with working hours, response time, duration and price.]

What does this mean for you?
- [Feature], so [benefit for this reader]
- [Feature], which means that [benefit for this reader]

Good to know
- [Limit: what it does not do]
- [Requirement: what the buyer needs]
- [Safety, guarantee or what happens if something goes wrong]

[Next step: one address, link or phone number]

[If you used the manufacturer's values: name the source here.]
`,
  },
];
