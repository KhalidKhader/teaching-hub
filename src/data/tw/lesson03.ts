import type { TwLesson } from "../../types/content";

const lesson: TwLesson = {
  id: "tw-03",
  number: 3,
  title: "Referencing and Citation",
  subtitle: "Using other people's work honestly, in IEEE style",
  weeks: "Week 3",
  clos: { official: ["CSLO1"], practiced: ["CSLO2"] },
  objectives: [
    "Decide **when** a sentence needs a citation and when it does not.",
    "Tell the difference between a **quotation**, a **paraphrase**, a **summary** and **plagiarism**.",
    "Cite sources in the text with **IEEE numbers**.",
    "Write IEEE references for a book, a journal article, a conference paper, a website and a report.",
    "Give honest credit for code, and disclose the use of AI tools as your course requires.",
  ],
  concepts: [
    {
      title: "Why and when we cite",
      body: `A citation tells the reader: "This is not mine. Here is where you can check it." It gives credit, lets the reader verify the claim, and shows that your work stands on good sources.

| Cite | No citation needed |
| --- | --- |
| another person's words | your own ideas and results |
| another person's idea, method or opinion | your own code, photos and measurements |
| a number or fact that you looked up | common knowledge in the field ("1 byte has 8 bits") |
| a figure, a table, code or data from others | |

A **citation** is the short mark in the text, such as [1]. A **reference** is the full entry at the end.`,
      callout: { tone: "tip", text: "Not sure whether something is common knowledge? Cite it. An extra citation is never cheating." },
    },
    {
      title: "Three honest ways to use a source",
      body: `| Way | What you do | You must have |
| --- | --- | --- |
| **Quotation** | copy the exact words | quotation marks, citation, page number if there is one |
| **Paraphrase** | explain one idea in your own words and sentence structure | citation |
| **Summary** | give the main points of a long text in a few sentences | citation |

**Plagiarism** is presenting someone else's words, ideas or work as your own. It can happen by accident, for example when you forget where a note came from.

In technical writing, paraphrase most of the time. Quote only when the exact words matter, as in a definition, a law or a famous sentence.`,
      callout: { tone: "warn", text: "A citation alone does not make copied text honest. If the words are not yours, they also need quotation marks." },
    },
    {
      title: "Changing a few words is not a paraphrase",
      body: `Many students keep the sentence and exchange some words. This is still copying, even with a citation.

A safe method:

1. Read the passage until you understand it.
2. **Close it.** Explain the idea aloud to a friend.
3. Write down what you said.
4. Open the source and compare. Correct the facts, and change any phrase that is still the same.
5. Add the citation.`,
      code: `SOURCE (written for this exercise)
A firewall inspects incoming and outgoing traffic and blocks packets
that do not match the rules defined by the administrator.

TOO CLOSE
A firewall examines incoming and outgoing traffic and stops packets
that don't match the rules set by the administrator [3].

GOOD PARAPHRASE
The administrator decides which connections are allowed. The firewall
then checks every packet, in both directions, and drops the rest [3].`,
      lang: "prose",
    },
    {
      title: "Citations in the text",
      body: `IEEE uses **numbers in square brackets**, in the order in which the sources first appear.

- The first source you mention is [1], the next new one is [2].
- A source **keeps its number**. When you cite [1] again on page 9, it is still [1].
- Put the number **inside** the sentence, before the full stop or comma.
- For a quotation, add the page: [1, p. 268].
- For several sources, write [1], [3] or [2]–[5].
- The number can be part of the sentence: "as shown in [2]".`,
      code: `Right:  Codd proposed the relational model in 1970 [1].
Right:  The method in [2] needs less memory than the method in [3].
Wrong:  Codd proposed the relational model in 1970. [1]
Wrong:  Codd proposed the relational model (Codd, 1970).`,
      lang: "prose",
      callout: { tone: "info", text: "(Codd, 1970) is an author-date style, used for example by APA. It is not wrong in general, but do not mix two styles in one document." },
    },
    {
      title: "References: books and papers",
      body: `Every IEEE reference answers the same questions in the same order: **who, what, where, when**.

- **Book:** [1] T. H. Cormen, C. E. Leiserson, R. L. Rivest, and C. Stein, *Introduction to Algorithms*, 4th ed. Cambridge, MA, USA: MIT Press, 2022.
- **Journal article:** [2] E. F. Codd, "A relational model of data for large shared data banks," *Commun. ACM*, vol. 13, no. 6, pp. 377–387, Jun. 1970.
- **Conference paper:** [3] K. He, X. Zhang, S. Ren, and J. Sun, "Deep residual learning for image recognition," in *Proc. IEEE Conf. Comput. Vis. Pattern Recognit. (CVPR)*, Las Vegas, NV, USA, Jun. 2016, pp. 770–778.

Notice: initials come **before** the family name. The title of a paper is in quotation marks. The name of the book, journal or conference is in *italics*.`,
    },
    {
      title: "References: websites and reports",
      body: `- **Website:** [4] Python Software Foundation. "Sorting techniques." Python Documentation. Accessed: Dec. 27, 2026. [Online]. Available: https://docs.python.org/3/howto/sorting.html
- **Report:** [5] P. Mell and T. Grance, "The NIST definition of cloud computing," Nat. Inst. Standards Technol., Gaithersburg, MD, USA, Spec. Publ. 800-145, Sep. 2011.

For a website:

- If no person is named, the **organization** is the author.
- Give the date on which **you** read the page, because pages change.
- Copy the address of the exact page, not of the home page.
- There is no full stop after the address.`,
      callout: { tone: "warn", text: "Google, ChatGPT and a library catalog are tools that lead you to a source. They are not the source. Open the page or paper, read it, and cite that." },
    },
    {
      title: "Code and AI tools",
      body: `The same rule is valid for code: **say what is not yours.**

- Put the source in a comment above the code, and name it in your report.
- Check the **license**. "It was on the internet" is not permission.
- Libraries are normal. List them with their versions.

**AI tools.** The rules depend on your lecturer and your university. Some courses allow AI for ideas or grammar, and others forbid it. **Ask before you start.**

- If AI is allowed, say which tool you used, for what, and what you checked.
- AI tools can invent references that look real. Find and open every source yourself.
- You are responsible for every sentence and every line that you submit.`,
      code: `# The function merge_sorted() is adapted from [4].
# Changes: works with dates, and removes duplicates.`,
      lang: "prose",
      callout: { tone: "info", text: "Publishers have rules too. IEEE, for example, asks authors to disclose AI-generated content in the acknowledgments section of an article." },
    },
    {
      title: "Let a tool do the numbering",
      body: `When you add a new source at the beginning of a report, every number after it changes. A **reference manager** renumbers them for you.

- **Zotero** and **Mendeley** save sources from the browser and work with Word. Zotero also works with LibreOffice and Google Docs.
- **BibTeX** does the same for LaTeX.
- **Word** has its own list under *References*, with an IEEE style.

The tool only formats the data it receives. After you import a source, compare it with the first page of the paper. Common errors are a missing year, a title in capital letters, or a website saved as the author.`,
      callout: { tone: "tip", text: "Save the full details of a source **on the day you read it**. Searching for a lost page number the night before the deadline is slow work." },
    },
  ],
  visual: { kind: "ieee" },
  visualIntro: "Choose a type of source, fill in the fields, and watch the IEEE reference take shape. Try it with a book from another course. Which field do you have to look up, and where do you find it?",
  rewrites: [
    {
      title: "From \"many researchers say\" to a real source",
      context: "A student writes the background section of a project report. The lecturer will check where the facts come from.",
      weak: "Cloud computing is very important nowadays. Many researchers say that it has five characteristics and also a lot of types, and it is known that the customer does not care about the servers. In our project we used the SaaS type.",
      strong: `The U.S. National Institute of Standards and Technology (NIST) defines cloud computing by five essential characteristics, three service models and four deployment models [1]. Our project uses the service model called Software as a Service: customers use the application, but they do not manage the servers behind it [1].

[1] P. Mell and T. Grance, "The NIST definition of cloud computing," Nat. Inst. Standards Technol., Gaithersburg, MD, USA, Spec. Publ. 800-145, Sep. 2011.`,
      edits: [
        { reason: "Evidence", before: "Many researchers say", after: "The U.S. National Institute of Standards and Technology (NIST) defines", why: "\"Many researchers\" cannot be checked. Name the source that you really read." },
        { reason: "Conciseness", before: "Cloud computing is very important nowadays.", after: "defines cloud computing by five essential characteristics", why: "The first sentence gives no information. The strong version starts with the definition." },
        { reason: "Accuracy", before: "a lot of types", after: "three service models and four deployment models", why: "The source gives exact numbers and names. Use them." },
        { reason: "Evidence", before: "it is known that", after: "behind it [1].", why: "This sentence also depends on the source, so it also needs the citation. The number stays [1]." },
        { reason: "Clarity", before: "the customer does not care about the servers", after: "they do not manage the servers behind it", why: "\"Does not care about\" describes a feeling. The source speaks about who manages the servers." },
      ],
    },
    {
      title: "From copied sentence to real paraphrase",
      context: "The source is page 4 of a lab handout, written for this exercise. It says: \"A cache stores copies of frequently used data in fast memory so that the processor does not have to wait for the main memory.\"",
      weak: "A cache keeps copies of often used data in fast memory so that the processor doesn't have to wait for the main memory. This is a very smart idea.",
      strong: "Main memory is slow compared with the processor. For this reason, computers keep the data they need most often in a small, fast memory called a cache [2, p. 4]. In our program, reading the table row by row was three times faster than reading it column by column. The next values were already in the cache.",
      edits: [
        { reason: "Evidence", before: "A cache keeps copies of often used data in fast memory", after: "computers keep the data they need most often in a small, fast memory called a cache", why: "The weak version changes \"stores\" to \"keeps\" and \"frequently\" to \"often\". That is copying. The strong version starts from the problem and builds a new sentence." },
        { reason: "Evidence", before: "the processor doesn't have to wait for the main memory.", after: "[2, p. 4]", why: "The idea belongs to the source, so it needs a citation. A page number is useful for a paraphrase, and it is needed for a quotation." },
        { reason: "Structure", before: "so that the processor doesn't have to wait", after: "Main memory is slow compared with the processor.", why: "The reason now comes first, as its own sentence. A different structure shows that the writer understood the idea." },
        { reason: "Audience", before: "This is a very smart idea.", after: "In our program, reading the table row by row was three times faster", why: "Praise adds nothing. The writer's own measurement does, and it needs no citation because it is their own work." },
      ],
    },
    {
      title: "From a list of links to a reference list",
      context: "The last page of a group report about a student database. The lecturer wants to find every source.",
      weak: `**Links**

1- Google.com

2- Codd, relational model of data, 1970

3- docs.python.org

4- Introduction to algorithms book by Cormen and others`,
      strong: `**References**

[1] E. F. Codd, "A relational model of data for large shared data banks," *Commun. ACM*, vol. 13, no. 6, pp. 377–387, Jun. 1970.

[2] Python Software Foundation. "Sorting techniques." Python Documentation. Accessed: Dec. 27, 2026. [Online]. Available: https://docs.python.org/3/howto/sorting.html

[3] T. H. Cormen, C. E. Leiserson, R. L. Rivest, and C. Stein, *Introduction to Algorithms*, 4th ed. Cambridge, MA, USA: MIT Press, 2022.`,
      edits: [
        { reason: "Accuracy", before: "Google.com", after: "E. F. Codd,", why: "Google is a search tool, not a source. It leaves the list, and the first real source becomes [1]." },
        { reason: "Evidence", before: "Codd, relational model of data, 1970", after: "vol. 13, no. 6, pp. 377–387, Jun. 1970.", why: "With volume, number and pages, any library can find the article." },
        { reason: "Accuracy", before: "docs.python.org", after: "https://docs.python.org/3/howto/sorting.html", why: "The home page leads to thousands of pages. Give the exact page and the date on which you read it." },
        { reason: "Structure", before: "Introduction to algorithms book by Cormen and others", after: "4th ed. Cambridge, MA, USA: MIT Press, 2022.", why: "Editions have different chapters and page numbers, so the edition and the year matter." },
        { reason: "Structure", before: "Links", after: "References", why: "\"References\" is the standard heading, and it is also right for books and papers." },
      ],
    },
  ],
  model: {
    title: "A short text with quotation, paraphrase and references",
    intro: "This passage could be part of a report about readable code. All three sources are real. Look for the difference between the writer's own sentences and the sentences that depend on a source.",
    parts: [
      { label: "Topic sentence", text: "Some early programming languages let a program jump to almost any line with a `go to` statement. Most programmers today avoid such jumps.", note: "This is general background that every programmer in the field knows, so it has no citation. It introduces the topic without \"since the beginning of time\"." },
      { label: "Quotation", text: "In 1968, Dijkstra wrote that \"the go to statement should be abolished from all 'higher level' programming languages\" [1, p. 147].", note: "The exact words are famous and strong, so a quotation is a good choice here. It has quotation marks, the source number and the page." },
      { label: "Paraphrase", text: "The reason was a human one. People understand a fixed text better than a process that changes over time. The text of a program should therefore be as close as possible to the way it runs [1].", note: "The writer explains the argument in new words and a new structure. It is still Dijkstra's idea, so the citation is needed. The source is the same, so the number is the same." },
      { label: "Second view", text: "Knuth examined several examples a few years later and found good arguments on both sides of the discussion [2].", note: "A summary: one sentence for a paper of 41 pages. A good text does not show only the sources that agree with the writer." },
      { label: "Link to today", text: "The Python documentation takes a clear position. It explains that a high-level language does not need `goto` if it has other ways to branch and to loop [3].", note: "\"It explains that\" shows whose claim this is. The next new source receives the next number, [3]." },
      { label: "Own conclusion", text: "In our project, we therefore use only loops, functions and exceptions. When a loop became difficult to follow, we moved its content into a function with a clear name.", note: "This is the group's own decision and experience. No citation is needed, and \"we\" makes that visible." },
      {
        label: "Reference list",
        text: `**References**

[1] E. W. Dijkstra, "Go to statement considered harmful," *Commun. ACM*, vol. 11, no. 3, pp. 147–148, Mar. 1968.

[2] D. E. Knuth, "Structured programming with go to statements," *ACM Comput. Surv.*, vol. 6, no. 4, pp. 261–301, Dec. 1974.

[3] Python Software Foundation. "Design and history FAQ." Python Documentation. Accessed: Dec. 27, 2026. [Online]. Available: https://docs.python.org/3/faq/design.html`,
        note: "The order is the order in the text, not the alphabet. Every number in the text has an entry here, and every entry is cited in the text.",
      },
    ],
  },
  activity: [
    "**Sort (5 min).** The lecturer reads ten statements about computers. Raise a hand if the statement needs a citation. Discuss the statements on which the class does not agree.",
    "**Paraphrase (10 min).** In pairs, choose a paragraph from the documentation of a tool you use. One student reads it aloud twice and closes it. The other explains it. Write down the explanation and compare it with the original.",
    "**Find the details (5 min).** Take a textbook from another course. Find the authors, edition, publisher, city and year. Write the IEEE reference by hand.",
    "**Check with the builder (5 min).** Enter the same book in the reference builder above and compare it with yours.",
    "**Repair (10 min).** Exchange references with another pair. Find at least one error in order, punctuation or initials.",
    "**Agree on a rule (5 min).** Ask your lecturer what is allowed with AI tools in this course. Write the rule in one sentence in your notes.",
  ],
  drills: [
    {
      kind: "match",
      prompt: "You are writing a project report. Does the sentence need a citation?",
      choices: ["Needs a citation", "No citation needed"],
      items: [
        { text: "RAM loses its content when the power is off.", answer: 1, why: "This is common knowledge in computing. Any introductory book says it." },
        { text: "The first version of our app needed 3 s to open the map.", answer: 1, why: "It is your own measurement. Explain in the report how you measured it." },
        { text: "Shannon showed how to measure the information in a message.", answer: 0, why: "It describes the work of a specific person. Give the paper." },
        { text: "Last year, 61% of small shops in the region sold products online.", answer: 0, why: "A statistic always needs a source. Without one, the reader cannot check it. (This number was invented for the exercise.)" },
        { text: "The diagram in Fig. 2 is taken from the documentation of the sensor.", answer: 0, why: "Figures are also other people's work. Cite the source in the caption." },
        { text: "We chose blue buttons because our test users found them more easily.", answer: 1, why: "It is your own decision, based on your own test." },
      ],
    },
    {
      kind: "spot",
      prompt: "One part of this reference is not in IEEE style. (Italics are not shown here.)",
      parts: ["[1] Turing, Alan M.,", "\"Computing machinery and intelligence,\"", "Mind, vol. 59, no. 236,", "pp. 433–460, Oct. 1950."],
      wrong: 0,
      fixed: "[1] A. M. Turing,",
      why: "IEEE writes the initials first and the family name after them. The rest of the reference is correct.",
    },
    {
      kind: "order",
      prompt: "Put the parts of an IEEE reference for a **journal article** into the right order.",
      items: ["Authors, with initials first", "Title of the article, in quotation marks", "Name of the journal, in italics", "Volume and number", "Pages", "Month and year"],
      why: "Who, what, where, when. The volume and the number belong to the journal, and the pages are inside that number. The date comes last.",
    },
    {
      kind: "rewrite",
      prompt: "The source [3] was written for this exercise: \"Regular backups are useless if nobody has ever tested whether the data can be restored.\" Paraphrase it and cite it.",
      weak: "Regular backups are not useful if nobody has ever checked whether the data can be restored.",
      model: "A team should practise restoring its data, because an untested backup may fail when it is needed [3].",
      points: ["Has a new sentence structure, not only new words", "Keeps the meaning: test the restore", "Has the citation before the full stop"],
      maxWords: 25,
      avoid: ["if nobody has ever", "regular backups"],
      include: ["[3]"],
    },
    {
      kind: "spot",
      prompt: "The report uses IEEE style. Which part of the sentence is wrong?",
      parts: ["The study in [2] and a later paper [4]", "report the same effect.", "Our results agree with them,", "except for small files. [2]"],
      wrong: 3,
      fixed: "except for small files.",
      why: "The last sentence describes **our own** results, so it needs no citation. When a citation is needed, it stands before the full stop.",
    },
    {
      kind: "rewrite",
      prompt: "This sentence mixes two styles. Rewrite it in IEEE style. Shannon's paper is source [1].",
      weak: "According to (Shannon, 1948), the messages can be measured in bits (Shannon, 1948).",
      model: "Shannon showed that information can be measured in bits [1].",
      points: ["Has one citation, in square brackets", "The author's name is part of the sentence, without brackets", "The number stands before the full stop"],
      maxWords: 15,
      avoid: ["(Shannon", "According to"],
      include: ["[1]"],
    },
  ],
  check: {
    question: "A student copies two sentences from a website, changes four words, and puts [5] at the end. The website is in the reference list. How would a careful lecturer judge this?",
    options: [
      "It is correct, because the source is cited and is in the reference list",
      "It is correct, because four words were changed in only two sentences",
      "It is wrong, because websites may not be used as sources in a report",
      "It is a problem, because the wording is still the source's but looks like the student's",
    ],
    answer: 3,
    explanation: "The citation gives credit for the **idea**. The reader still believes that the **words** are the student's. The student can use quotation marks for the exact sentences, or write a real paraphrase. The citation is needed in both cases.",
  },
  labs: [
    {
      id: "tw-03-lab1",
      title: "A referenced paragraph for a project report",
      scenario: `Your project group must choose a technology: a database, a programming language, a protocol or a library. Write the part of the report that explains your choice to your supervisor.

Use real sources that you have opened and read. Good places to start are the official documentation of the tool, a textbook from another course, and the digital library of your university.

The sample answer explains why a small attendance app uses SQLite. Choose a different technology for your own text.`,
      requirements: [
        "Write two or three paragraphs that explain the choice and one disadvantage.",
        "Cite at least **three** sources of at least **two** types, such as a book and a website.",
        "Use at most one short quotation. Paraphrase everything else.",
        "Make clear which sentences are your own decision or measurement.",
        "Add a \"References\" list in IEEE style. Every entry is cited, and every citation has an entry.",
        "If you used an AI tool and your course allows it, add one sentence that says which tool, for what, and what you checked.",
      ],
      template: "references",
      minWords: 170,
      maxWords: 380,
      rubric: [
        { text: "The choice is explained clearly, with one honest disadvantage", points: 3, clo: "CSLO1" },
        { text: "Facts and ideas from others are cited; own decisions are clearly own", points: 4, clo: "CSLO1" },
        { text: "Paraphrases have their own wording and structure", points: 4, clo: "CSLO1" },
        { text: "In-text numbers are in order of appearance and stand before the punctuation", points: 3, clo: "CSLO1" },
        { text: "References have the right parts, order and punctuation for their type", points: 4, clo: "CSLO2" },
        { text: "All sources are real, reliable and exact pages", points: 2, clo: "CSLO2" },
      ],
      model: `**Why our attendance app uses SQLite**

Our app records which students attend a lab session. The data has clear relations: a student belongs to a section, and a section has sessions. We therefore chose a relational database, a type of system based on the model that Codd described in 1970 [1].

Among relational databases, we chose SQLite. It keeps the whole database on the disk of the computer and needs no separate server process [2]. Python supports it with a module in its standard library [2]. The lab assistant can start the app on any lab computer without installing a database server.

SQLite also has a limit. Only one program can write to a database file at a time. Its authors recommend a client/server database when many programs must write at the same moment [3]. In our lab, one assistant uses the app during a session, so this limit does not affect us. If the faculty later uses the app in all labs with one shared database, we will have to move to a database server.

**References**

[1] E. F. Codd, "A relational model of data for large shared data banks," *Commun. ACM*, vol. 13, no. 6, pp. 377–387, Jun. 1970.

[2] Python Software Foundation. "sqlite3: DB-API 2.0 interface for SQLite databases." Python Documentation. Accessed: Dec. 27, 2026. [Online]. Available: https://docs.python.org/3/library/sqlite3.html

[3] SQLite. "Appropriate uses for SQLite." SQLite Documentation. Accessed: Dec. 27, 2026. [Online]. Available: https://sqlite.org/whentouse.html`,
    },
    {
      id: "tw-03-lab2",
      title: "Repair the citations",
      scenario: `A classmate asks you to check this passage before they submit it:

*"Quicksort was invented by Hoare (1962). It is fast in practice. [2] But the worst case is slow and it needs n squared time (Cormen book). In python the sort is guaranteed to be stable, That means that when multiple records have the same key, their original order is preserved."*

*"Sources: 1. Wikipedia. 2. Cormen. 3. python website"*

You ask some questions and learn these facts:

- The first source is really an article by C. A. R. Hoare: "Quicksort", The Computer Journal, volume 5, number 1, pages 10–16, 1962. Your classmate found it through Wikipedia, and has now read it.
- The book is *Introduction to Algorithms*, 4th edition, by T. H. Cormen, C. E. Leiserson, R. L. Rivest and C. Stein, MIT Press, Cambridge, MA, USA, 2022.
- The page is "Sorting techniques" in the Python Documentation, by the Python Software Foundation, at https://docs.python.org/3/howto/sorting.html. The last sentence of the passage was copied from it. Use the date on which you open the page.
- An AI chat tool corrected the grammar of the first draft. The course allows this if it is disclosed.

Produce a corrected version that your classmate can learn from.`,
      requirements: [
        "Rewrite the passage with correct IEEE citations, numbered in order of appearance.",
        "Solve the problem of the copied sentence with a paraphrase or a correct quotation.",
        "Write the three references in IEEE style.",
        "Add a one-sentence statement about the use of the AI tool.",
        "Under the heading \"What I changed\", list three corrections, each with its reason.",
      ],
      template: "references",
      minWords: 160,
      maxWords: 340,
      rubric: [
        { text: "Citations use IEEE numbers in the right order and position", points: 4, clo: "CSLO1" },
        { text: "The copied sentence is quoted correctly or really paraphrased", points: 4, clo: "CSLO1" },
        { text: "The three references are complete and correctly formatted", points: 5, clo: "CSLO2" },
        { text: "The AI statement names the kind of tool, the use and the check", points: 2, clo: "CSLO1" },
        { text: "Three corrections are explained with reasons, in a polite tone", points: 3, clo: "CSLO1" },
        { text: "The meaning of the passage is unchanged and the language is correct", points: 2, clo: "CSLO1" },
      ],
      model: `**Corrected passage**

Hoare described Quicksort in 1962 [1]. The algorithm is fast in practice, but in the worst case its running time grows with the square of the number of items [2]. Python's own sort has a different advantage: it is stable. If two students have the same grade, they stay in the order they had before the sort [3].

**References**

[1] C. A. R. Hoare, "Quicksort," *Comput. J.*, vol. 5, no. 1, pp. 10–16, 1962.

[2] T. H. Cormen, C. E. Leiserson, R. L. Rivest, and C. Stein, *Introduction to Algorithms*, 4th ed. Cambridge, MA, USA: MIT Press, 2022.

[3] Python Software Foundation. "Sorting techniques." Python Documentation. Accessed: Dec. 27, 2026. [Online]. Available: https://docs.python.org/3/howto/sorting.html

**Acknowledgment**

I used an AI chat tool to correct the grammar of the first draft, and I checked every change and all sources myself.

**What I changed**

- I replaced the three citation styles with IEEE numbers, because one document should use one style.
- I rewrote the last sentence with an example. The original words belonged to the Python page, but nothing showed this to the reader.
- I replaced "Wikipedia" with Hoare's article. Wikipedia helped you find the source, and the article is what you read and used.`,
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "Which sentence uses an IEEE citation correctly?",
      options: [
        "Cloud storage can reduce the cost of small projects. [4]",
        "Cloud storage can reduce the cost of small projects [4].",
        "Cloud storage can reduce the cost of small projects (4).",
        "[4] Cloud storage can reduce the cost of small projects.",
      ],
      answer: 1,
      explanation: "The number is in square brackets, inside the sentence, before the full stop.",
    },
    {
      kind: "mcq",
      prompt: "The text cites a book as [1] and an article as [2]. On the next page, you use the **book** again. After that, you cite a new website. Which numbers do you write?",
      options: [
        "[3] for the book and [4] for the website",
        "[1, 2] for the book and [3] for the website",
        "[1] for the book and [4] for the website",
        "[1] for the book and [3] for the website",
      ],
      answer: 3,
      explanation: "A source keeps its first number everywhere in the document. The website is the third different source, so it receives [3].",
    },
    {
      kind: "mcq",
      prompt: "An AI tool gives you a perfect-looking IEEE reference for a paper that supports your argument. What should you do first?",
      options: [
        "Find the paper, open it, and check that it exists and really says this",
        "Use the reference, and mention the AI tool in the acknowledgments",
        "Ask the AI tool to confirm that the reference is correct and complete",
        "Change the format a little, so that the reference is not copied from the tool",
      ],
      answer: 0,
      explanation: "AI tools can produce references to papers that do not exist, or that say something else. Asking the same tool again proves nothing. You may cite only what you have found and read.",
    },
    {
      kind: "mcq",
      prompt: "Which list shows a correct IEEE reference for a book?",
      options: [
        "Tanaka, R., *Sample Networks*, Example Press, Nablus, 2nd edition, 2024.",
        "R. Tanaka, \"Sample Networks,\" vol. 2, pp. 1–350, Example Press, 2024.",
        "R. Tanaka, *Sample Networks*, 2nd ed. Nablus, Palestine: Example Press, 2024.",
        "*Sample Networks* (2024), by R. Tanaka, 2nd ed., Example Press: Nablus.",
      ],
      answer: 2,
      explanation: "The order for a book is initials and family name, title in italics, edition, city, country: publisher, year. The version with \"vol.\" and \"pp.\" uses the format of a journal article. (This book is invented.)",
    },
    {
      kind: "tf",
      prompt: "If you take a photo or draw a diagram yourself, you do not have to cite a source for it.",
      answer: true,
      explanation: "It is your own work. If you **redraw** a diagram from a book, the idea is still from the book. Then write a caption such as \"Adapted from [2]\".",
    },
    {
      kind: "short",
      prompt: "In your report, you use a sorting function from a public code repository. You changed its variable names. Explain what you must do to use it honestly.",
      modelAnswer: `Changing variable names does not make the code mine. I must:

- check that the course rules and the **license** of the repository allow me to use the code;
- write a **comment** above the function with the author, the address and my changes;
- **cite** the repository in the report and add it to the reference list;
- be able to explain how the function works, because I am responsible for everything I submit.`,
      rubric: [
        "States that new variable names do not make the code the student's own (1 point)",
        "Gives credit in the code, for example in a comment (1 point)",
        "Cites the source in the report or its reference list (1 point)",
        "Mentions the license or the course rules (1 point)",
      ],
    },
    {
      kind: "order",
      prompt: "Put the parts of an IEEE reference for a **book** into the right order.",
      items: ["Initials and family name of the author", "Title of the book in italics", "Edition", "City and country", "Publisher", "Year"],
      explanation: "Example: T. H. Cormen *et al.*, *Introduction to Algorithms*, 4th ed. Cambridge, MA, USA: MIT Press, 2022. The place and the publisher are joined by a colon.",
    },
    {
      kind: "bugfix",
      prompt: "The first sentence of this passage is copied word for word from page 268 of source [2], a paper by Knuth. What is wrong with the draft?",
      buggyCode: `Premature optimization is the root of all evil [2]. For this reason,
we first wrote a simple version of the search and measured it.`,
      fixedCode: `Knuth warns that "premature optimization is the root of all evil"
[2, p. 268]. For this reason, we first wrote a simple version of the
search and measured it.`,
      lang: "prose",
      options: [
        "The number [2] should be placed after the full stop",
        "The second sentence also needs a citation, because it is a result",
        "A technical report may not contain any quotation",
        "The exact words of the source stand without quotation marks",
      ],
      answer: 3,
      explanation: "The citation shows where the idea comes from, but the reader cannot see that the **words** are Knuth's. Quotation marks and the page number solve this. The second sentence describes the group's own work.",
    },
  ],
};

export default lesson;
