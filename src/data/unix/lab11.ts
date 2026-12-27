import type { UnixLesson } from "../../types/content";

const r = String.raw;

const STUDENTS = r`printf '101,Alice,CS,85\n102,Bilal,IT,92\n103,Noor,CS,78\n104,Omar,SE,88\n105,Huda,IT,92\n' > students.csv`;
const TRIPS = r`printf '701,Rami,Jenin,35\n702,Lubna,Ramallah,60\n703,Rami,Nablus,45\n704,Khaled,jenin,30\n702,Lubna,Ramallah,60\n705,Samar,Ramallah,120\n706,Lubna,Hebron,90\n' > trips.csv`;

const lesson: UnixLesson = {
  id: "unix-11",
  number: 11,
  tag: "Lab 11",
  part: "final",
  title: "Text Processing Tools",
  subtitle: "grep, wc, sort, uniq, cut, tr, awk and sed, alone and together in one pipeline",
  weeks: "Week 12",
  clos: { official: ["CSLO4"], practiced: ["CSLO2", "CSLO5"] },
  objectives: [
    "Find lines with `grep` and count lines, words and bytes with `wc`.",
    "Sort by a chosen field, as text or as **numbers**, with `sort`.",
    "Remove or count repeated lines with `sort` and `uniq`.",
    "Take fields out of a line with `cut`, and change characters with `tr`.",
    "Select records and calculate with `awk`, and replace text with `sed`.",
    "Build a **pipeline** step by step from a task written in words.",
  ],
  concepts: [
    {
      title: "Which tool for which job?",
      body: `Look for the **verb** in the task.

| The task says | Tool |
| --- | --- |
| find the **lines** that contain ... | \`grep\` |
| count lines, words, bytes | \`wc\` |
| arrange, highest first | \`sort\` |
| remove or count duplicates | \`sort\`, then \`uniq\` |
| take **column** 2 | \`cut\` |
| uppercase, delete or replace single **characters** | \`tr\` |
| compare a column with a value, calculate | \`awk\` |
| replace a **word** | \`sed\` |
| only the first or last lines | \`head\`, \`tail\` |

\`grep\` chooses **rows**, \`cut\` chooses **columns**, and \`awk\` can do both. All these tools print to the screen. The original file does not change (only \`sed -i\` does that).`,
      code: r`$ cat students.csv
101,Alice,CS,85
102,Bilal,IT,92
103,Noor,CS,78
104,Omar,SE,88
105,Huda,IT,92`,
      lang: "text",
      setup: STUDENTS,
    },
    {
      title: "`grep`: find lines",
      body: `\`grep 'pattern' file\` prints every line that contains the pattern.

| Option | Meaning |
| --- | --- |
| \`-i\` | ignore upper and lower case |
| \`-n\` | show the line number |
| \`-v\` | show the lines that do **not** match |
| \`-c\` | print only how many lines match |

You can join options: \`-in\` is \`-i -n\`. The pattern comes first, then the file. Put the pattern in quotes.`,
      code: r`$ grep -in 'cs' students.csv
1:101,Alice,CS,85
3:103,Noor,CS,78
$ grep -v 'CS' students.csv
102,Bilal,IT,92
104,Omar,SE,88
105,Huda,IT,92
$ grep -c 'IT' students.csv
2`,
      lang: "text",
      setup: STUDENTS,
    },
    {
      title: "`grep`: be exact",
      body: `\`grep\` searches the **whole line**, not one column. A short pattern can match in the wrong place.

| Pattern | Matches |
| --- | --- |
| \`'^10'\` | lines that **start** with 10 |
| \`'92$'\` | lines that **end** with 92 |
| \`',IT,'\` | IT as a complete field in the middle of a CSV line |
| \`'^$'\` | empty lines |

\`grep -w 'IT'\` matches only the complete word.

When the task says "the department **is** IT", use the commas, or use \`awk\` and compare the field.`,
      code: r`$ grep 'IT' staff.csv
1,RITA,HR,700
2,Salma,IT,900
$ grep ',IT,' staff.csv
2,Salma,IT,900
$ grep '^3' staff.csv
3,Jamal,HR,300`,
      lang: "text",
      setup: r`printf '1,RITA,HR,700\n2,Salma,IT,900\n3,Jamal,HR,300\n' > staff.csv`,
    },
    {
      title: "`wc`: count",
      body: `| Option | Counts |
| --- | --- |
| \`-l\` | lines |
| \`-w\` | words |
| \`-c\` | bytes |

Without an option, \`wc\` prints lines, words and bytes, in this order.

\`wc -l file\` also prints the filename. For the number alone, use \`wc -l < file\` or a pipe.

At the end of a pipeline, \`wc -l\` answers "how many?".`,
      code: r`$ wc note.txt
 2  5 27 note.txt
$ wc -w note.txt
5 note.txt
$ wc -l < note.txt
2
$ grep 'the' note.txt | wc -l
1`,
      lang: "text",
      setup: r`printf 'Open the door\nLights off!!\n' > note.txt`,
    },
    {
      title: "`sort`: text or numbers",
      body: `| Option | Meaning |
| --- | --- |
| \`-n\` | compare as **numbers** |
| \`-r\` | reverse: high to low |
| \`-t,\` | fields are separated by a comma |
| \`-k4,4\` | sort by field 4 only |
| \`-u\` | print equal lines only once |

Without \`-n\`, \`sort\` compares character by character, so 100 comes before 9.

You can write \`n\` and \`r\` directly after the field: \`-k4,4nr\` means "field 4, as numbers, high to low".`,
      code: r`$ printf '9\n100\n25\n' | sort
100
25
9
$ printf '9\n100\n25\n' | sort -n
9
25
100
$ sort -t, -k4,4n students.csv | head -n 3
103,Noor,CS,78
101,Alice,CS,85
104,Omar,SE,88`,
      lang: "text",
      setup: STUDENTS,
      callout: { tone: "tip", text: "Three parts for a CSV column: `-t,` (separator), `-k4,4` (field) and `n` (numbers). Forgetting the `n` is a very common mistake." },
    },
    {
      title: "`uniq` needs sorted lines",
      body: `\`uniq\` compares each line only with the line **before** it. Equal lines that are far apart stay. So the usual pair is \`sort\` and then \`uniq\`.

| Command | Prints |
| --- | --- |
| \`uniq\` | each group of equal lines once |
| \`uniq -c\` | the same, with a count in front |
| \`uniq -d\` | only the lines that are repeated |

**How often does each value appear?** Use this famous chain: \`sort\`, \`uniq -c\`, \`sort -rn\`. The last \`sort\` puts the highest count first.`,
      code: r`$ uniq fruit.txt
fig
date
fig
$ sort fruit.txt | uniq
date
fig
$ sort fruit.txt | uniq -c | sort -rn
      3 fig
      1 date`,
      lang: "text",
      setup: r`printf 'fig\nfig\ndate\nfig\n' > fruit.txt`,
    },
    {
      title: "`cut`: take columns",
      body: `\`cut -d, -f2 file\`: \`-d\` is the **delimiter** (the separator), \`-f\` is the **field** number.

| Fields | Meaning |
| --- | --- |
| \`-f2\` | field 2 |
| \`-f2,4\` | fields 2 and 4 |
| \`-f2-\` | from field 2 to the end |

- Without \`-d\`, \`cut\` expects a **tab**. A line without a tab is printed unchanged.
- \`cut\` always keeps the order of the file: \`-f4,2\` prints the same as \`-f2,4\`. To change the order, use \`awk\`.
- Each space counts as one separator. For columns with many spaces, use \`awk\`.`,
      code: r`$ cut -d, -f2,3 students.csv | head -n 2
Alice,CS
Bilal,IT
$ cut -d, -f3 students.csv | sort | uniq
CS
IT
SE`,
      lang: "text",
      setup: STUDENTS,
    },
    {
      title: "`tr`: change characters",
      body: `\`tr\` works with single **characters**, not with words. It reads only standard input: use \`<\` or a pipe, never a filename.

| Command | Work |
| --- | --- |
| \`tr '[:lower:]' '[:upper:]'\` | make all letters uppercase |
| \`tr ',' ' '\` | replace each comma with a space |
| \`tr -d '-'\` | delete every hyphen |
| \`tr -s ' '\` | squeeze: many spaces become one |

\`tr 'cat' 'dog'\` does **not** replace the word. It changes every c to d, every a to o and every t to g. For words, use \`sed\`.`,
      code: r`$ echo 'nablus,jenin' | tr '[:lower:]' '[:upper:]'
NABLUS,JENIN
$ echo '059-123-456' | tr -d '-'
059123456
$ tr ',' ' ' < pair.csv
Lamar 12
$ tr ',' ' ' pair.csv
tr: extra operand ‘pair.csv’
Try 'tr --help' for more information.`,
      lang: "text",
      setup: "echo 'Lamar,12' > pair.csv",
    },
    {
      title: "`awk`: rows and columns",
      body: `The pattern of every awk command is \`awk 'condition {action}' file\`.

| In awk | Meaning |
| --- | --- |
| \`$0\` | the whole line |
| \`$1\`, \`$2\` | field 1, field 2 |
| \`$NF\` | the last field |
| \`NR\` | the number of the current line |

- \`-F,\` sets the separator to a comma. Without it, awk splits at spaces and tabs.
- The program stands in **single quotes**, so Bash does not touch the \`$\`.
- In \`print\`, a comma gives a space. For another sign, write it in double quotes: \`$2 "," $4\`.`,
      code: r`$ awk -F, '{print $4, $2}' students.csv | head -n 2
85 Alice
92 Bilal
$ awk -F, '$3 == "IT" {print $2 "," $4}' students.csv
Bilal,92
Huda,92
$ awk '{print NR, $NF}' tasks.txt
1 done
2 open`,
      lang: "text",
      setup: `${STUDENTS}; printf 'Paint the wall   done\\nFix lamp open\\n' > tasks.txt`,
      callout: { tone: "tip", text: "Text needs double quotes: `$3 == \"IT\"`. Numbers do not: `$4 > 80`. Use `==` to compare; a single `=` changes the field." },
    },
    {
      title: "`awk`: conditions and totals",
      body: `| Condition | Selects lines where |
| --- | --- |
| \`$4 >= 90\` | field 4 is 90 or more |
| \`$3 != "CS"\` | field 3 is not CS |
| \`$3 == "CS" && $4 > 80\` | both are true |
| \`$3 == "CS"\` | without an action: prints the whole line |

For a **total**, add in every line and print at the end. A variable starts at 0. The part after \`END\` runs once, after the last line. There, \`NR\` is the number of lines.`,
      code: r`$ awk -F, '$3 == "CS" && $4 > 80' students.csv
101,Alice,CS,85
$ awk -F, '{sum += $4} END {print sum}' students.csv
435
$ awk -F, '{sum += $4} END {print sum / NR}' students.csv
87`,
      lang: "text",
      setup: STUDENTS,
    },
    {
      title: "`sed`: replace text",
      body: `\`sed 's/old/new/' file\` prints the text with the replacement. \`s\` means substitute.

| Command | Effect |
| --- | --- |
| \`sed 's/a/b/'\` | only the **first** match in each line |
| \`sed 's/a/b/g'\` | **every** match in each line |
| \`sed '2d'\` | without line 2 |
| \`sed -n '2,3p'\` | only lines 2 to 3 |
| \`sed -i 's/a/b/g'\` | changes the **file itself** |

- To save a changed copy: \`sed 's/a/b/g' old.txt > new.txt\`
- If the text contains \`/\`, use another separator: \`sed 's|/tmp|/home|'\``,
      code: r`$ echo 'red car, red bus' | sed 's/red/blue/'
blue car, red bus
$ echo 'red car, red bus' | sed 's/red/blue/g'
blue car, blue bus
$ sed 's/IT/Info Tech/' students.csv | tail -n 1
105,Huda,Info Tech,92
$ tail -n 1 students.csv
105,Huda,IT,92`,
      lang: "text",
      setup: STUDENTS,
      callout: { tone: "warn", text: "`sed -i` has no undo. Make a copy first, or use `sed -i.bak`, which keeps the old version as `file.bak`." },
    },
    {
      title: "From a long task to a pipeline",
      body: `**Task:** "From \`shop.csv\`, take the Toys rows, print Name,Price, remove duplicates, sort by price from high to low, and save to \`toys.txt\`."

Cut the sentence into steps and add one stage for each:

1. Rows and columns: \`awk -F, '$2 == "Toys" {print $1 "," $3}'\`
2. Remove duplicates: \`sort\`, then \`uniq\`
3. Order by price: \`sort -t, -k2,2nr\`. The price is now field **2**, because step 1 printed only two fields.
4. Save: \`>\` at the very end.

Sort for \`uniq\` first and sort for the final order last.`,
      code: r`$ awk -F, '$2 == "Toys" {print $1 "," $3}' shop.csv
Ball,20
Kite,35
Ball,20
Robot,150
$ awk -F, '$2 == "Toys" {print $1 "," $3}' shop.csv | sort | uniq | sort -t, -k2,2nr > toys.txt
$ cat toys.txt
Robot,150
Kite,35
Ball,20`,
      lang: "text",
      setup: r`printf 'Ball,Toys,20\nLamp,Home,45\nKite,Toys,35\nBall,Toys,20\nRobot,Toys,150\n' > shop.csv`,
      callout: { tone: "tip", text: "After `cut` or `awk`, count the fields again. The numbers for the next command belong to the **new** lines." },
    },
  ],
  visual: {
    kind: "pipeline",
    setup: r`printf '1,Hala,Novel,12\n2,Zaid,Science,30\n3,Hala,Science,7\n4,Amal,novel,21\n5,Zaid,Novel,3\n2,Zaid,Science,30\n6,Basel,History,14\n' > loans.csv`,
    examples: [
      { label: "Who borrows books?", cmd: "cut -d, -f2 loans.csv | sort" },
      { label: "Each member once", cmd: "cut -d, -f2 loans.csv | sort | uniq" },
      { label: "How many novels, any case?", cmd: "grep -i ',novel,' loans.csv | wc -l" },
      { label: "Novel readers in uppercase", cmd: "grep -i ',novel,' loans.csv | cut -d, -f2 | tr '[:lower:]' '[:upper:]' | sort" },
      { label: "Loans per member, most first", cmd: "cut -d, -f2 loans.csv | sort | uniq -c | sort -rn | head -n 2" },
      { label: "Exam level: longest science loans", cmd: `awk -F, '$3 == "Science" {print $2 "," $4}' loans.csv | sort | uniq | sort -t, -k2,2nr | sed 's/,/ kept it for days: /'` },
    ],
  },
  visualIntro:
    "The file `loans.csv` has a loan number, a member, a category and the number of days. Before you open the next stage, **predict its text**: which lines disappear, which columns stay, what is the new order? One loan appears twice in the file. Watch at which stage the copy goes away, and why `sort` must come before `uniq`.",
  session: {
    title: "Read the log of a web server",
    intro: "Each line of `access.log` has an address, a page, a status code and a size in bytes, separated by spaces. Status 200 means that the page was found, 404 means that it was not. You start with simple questions and end with the kind of pipeline that an exam can ask for.",
    setup: r`printf '%s\n' '10.0.0.5 /index.html 200 5120' '10.0.0.7 /labs.html 200 8300' '10.0.0.5 /exam.html 404 310' '10.0.0.9 /index.html 200 5120' '10.0.0.5 /labs.html 200 8300' '10.0.0.7 /old.html 404 310' '10.0.0.5 /exam.html 404 310' '10.0.0.8 /Index.html 404 310' > access.log`,
    steps: [
      { cmd: "head -n 3 access.log", note: "Always look at the format first: spaces between the fields, four fields." },
      { cmd: "wc -l < access.log", note: "Eight requests. With `<` you get only the number." },
      { cmd: "grep -n ' 404 ' access.log", note: "The spaces around 404 make sure that it is the status and not a part of another number." },
      { cmd: "grep -c 'index.html' access.log", note: "2, because `grep` is case-sensitive: `Index.html` does not count." },
      { cmd: "grep -ic 'index.html' access.log", note: "With `-i` there are 3." },
      { cmd: "cut -d' ' -f1 access.log | sort | uniq", note: "Column 1, sorted, each address once. The delimiter is one space in quotes." },
      { cmd: "cut -d' ' -f1 access.log | sort | uniq -c | sort -rn", note: "The number of requests for each address, highest first. Which computer is the busiest?" },
      { cmd: "awk '$3 == 404 {print $2}' access.log | sort | uniq", note: "`awk` compares exactly field 3 and prints field 2. No `-F` is needed, because the fields are separated by spaces." },
      { cmd: "awk '$4 > 1000 {print $4, $2}' access.log | sort -nr | uniq", note: "Large answers only, size first. Now `sort -n` can compare the start of each line." },
      { cmd: "awk '{sum += $4} END {print sum}' access.log", note: "The total number of bytes. `END` runs once, after the last line." },
      { cmd: "sed 's/10.0.0./PC-/' access.log | head -n 2", note: "Shorter names for the screen. `access.log` itself does not change." },
      { cmd: "awk '$3 == 404 {print $2}' access.log | tr '[:upper:]' '[:lower:]' | sort | uniq -c | sort -rn > missing.txt", note: "Select, make lowercase, count, sort by count, save. Nothing appears, because the result went to the file." },
      { cmd: "cat missing.txt", note: "The page `/exam.html` is missing most often. A good first thing to repair." },
    ],
    activity: [
      "In pairs: cover the screen. One student reads a command from the session, the other says how many lines it prints. Then run it.",
      "Remove the first `sort` from step 7. Predict which counts change, run it, and explain the result with the word \"adjacent\".",
      "Remove the `-n` from `sort -nr` in step 9. Why is the order still correct here? Find two sizes for which it would be wrong.",
      "Write a pipeline that prints only the **number of different pages** (exact spelling). Build it stage by stage.",
      "Each pair writes one question about `access.log` in words. Another pair answers it with one pipeline. Compare your answers: is there more than one correct way?",
    ],
  },
  mistakes: [
    {
      problem: "`uniq` still shows duplicates",
      reason: "The equal lines are not next to each other.",
      fix: "Sort first: `sort file | uniq`, or `sort -u file`.",
    },
    {
      problem: "`sort` puts 100 before 25",
      reason: "Without `-n`, `sort` compares text, character by character.",
      fix: "Add `n`: `sort -n`, or `sort -t, -k4,4n` for a field.",
    },
    {
      problem: "`cut -f2 data.csv` prints whole lines",
      reason: "The default delimiter is a tab, and the file has commas.",
      fix: "Give the delimiter: `cut -d, -f2 data.csv`.",
    },
    {
      problem: "`awk '{print $2}' data.csv` prints empty lines",
      reason: "Without `-F,`, the whole line is field 1, so field 2 is empty.",
      fix: "`awk -F, '{print $2}' data.csv`",
    },
    {
      problem: "`tr: extra operand ‘data.txt’`",
      reason: "`tr` does not accept a filename.",
      fix: "`tr 'a' 'b' < data.txt`",
    },
    {
      problem: "sed: -e expression #1, char 5: unterminated `s' command",
      reason: "The last slash is missing, for example `sed 's/x/y'`.",
      fix: "A substitution has three slashes: `sed 's/x/y/'`.",
    },
    {
      problem: "`sed` changes only the first word in each line",
      reason: "The flag `g` is missing.",
      fix: "`sed 's/old/new/g' file`",
    },
    {
      problem: "`awk -F, '$3 == IT' file` prints nothing",
      reason: "Without quotes, `IT` is an empty variable for awk, not a text.",
      fix: "Put the text in double quotes: `$3 == \"IT\"`.",
    },
  ],
  drills: [
    {
      task: "`trips.csv` has the format `TripID,Driver,City,Price`. Print the lines that contain `Ramallah`, with their **line numbers**.",
      setup: TRIPS,
      answer: "grep -n 'Ramallah' trips.csv",
      also: ["grep -n Ramallah trips.csv", "grep -n ',Ramallah,' trips.csv"],
      why: "`-n` prints the line number and a colon before each matching line.",
    },
    {
      task: "Print the lines of `site.conf` that do **not** start with `#`.",
      setup: r`printf '# Main settings\nport=80\n# Colors\ncolor=#ff0000\nlang=ar\n' > site.conf`,
      answer: "grep -v '^#' site.conf",
      also: ["sed '/^#/d' site.conf", "awk '!/^#/' site.conf"],
      why: "`^` means the start of the line. Without it, the line `color=#ff0000` would disappear too.",
    },
    {
      task: "Print only the second and the fourth field (Driver and Price) of `trips.csv`, still separated by a comma.",
      setup: TRIPS,
      answer: "cut -d, -f2,4 trips.csv",
      also: ["cut -d ',' -f 2,4 trips.csv", `awk -F, '{print $2 "," $4}' trips.csv`],
      why: "`-d,` sets the delimiter and `-f2,4` selects the fields. `cut` keeps the delimiter between them.",
    },
    {
      task: "Count the rows of `trips.csv` that contain `jenin` in any mix of upper and lower case, and save only the **number** to `jenin.txt`.",
      setup: TRIPS,
      answer: "grep -i 'jenin' trips.csv | wc -l > jenin.txt",
      also: ["grep -ic 'jenin' trips.csv > jenin.txt"],
      why: "`-i` finds `Jenin` and `jenin`. `wc -l` reads from the pipe, so it prints no filename. `grep -c` counts without `wc`.",
    },
    {
      task: "Print the names of the drivers in `trips.csv` in alphabetical order, each name only **once**.",
      setup: TRIPS,
      answer: "cut -d, -f2 trips.csv | sort | uniq",
      also: ["cut -d, -f2 trips.csv | sort -u", "awk -F, '{print $2}' trips.csv | sort | uniq"],
      why: "First take the column, then sort, then remove the repeated neighbors.",
    },
    {
      task: "Take the driver names (field 2) from `trips.csv`, change them to **UPPERCASE**, and save them to `drivers.txt`. Keep the order and the duplicates.",
      setup: TRIPS,
      answer: "cut -d, -f2 trips.csv | tr '[:lower:]' '[:upper:]' > drivers.txt",
      also: ["cut -d, -f2 trips.csv | tr a-z A-Z > drivers.txt", "awk -F, '{print toupper($2)}' trips.csv > drivers.txt"],
      why: "`tr` reads from the pipe and changes every small letter to the matching capital letter.",
    },
    {
      task: "Print all rows of `trips.csv`, sorted by **price** (field 4) as numbers, from the **highest** to the lowest.",
      setup: TRIPS,
      answer: "sort -t, -k4,4nr trips.csv",
      also: ["sort -t ',' -k4 -nr trips.csv", "sort -t, -rnk4 trips.csv"],
      why: "`-t,` is the separator, `-k4,4` the field, `n` numeric and `r` reverse. Without `n`, 90 would come before 120.",
    },
    {
      task: "`votes.txt` has one drink on each line. Print each drink with the **number of votes** in front, most votes first.",
      setup: r`printf 'tea\ncoffee\ntea\njuice\ncoffee\ncoffee\ntea\ncoffee\n' > votes.txt`,
      answer: "sort votes.txt | uniq -c | sort -rn",
      also: ["sort votes.txt | uniq -c | sort -k1,1nr"],
      why: "`uniq -c` counts equal neighbors, so the first `sort` is necessary. The second `sort` orders the counts.",
    },
    {
      task: "Use `awk` to print the driver and the price, separated by **one space**, for all trips in `trips.csv` that cost **more than 50**.",
      setup: TRIPS,
      answer: "awk -F, '$4 > 50 {print $2, $4}' trips.csv",
      also: ["awk -F ',' '$4>50 {print $2 \" \" $4}' trips.csv", "awk -F, '{if ($4 > 50) print $2, $4}' trips.csv"],
      must: [{ pattern: "awk", message: "Use awk in this task." }],
      why: "The condition stands before the braces. The comma in `print` becomes one space.",
    },
    {
      task: "Print the **total** of all prices (field 4) in `trips.csv`. Count every row, also the repeated one. Print only the number.",
      setup: TRIPS,
      answer: "awk -F, '{sum += $4} END {print sum}' trips.csv",
      also: ["awk -F, '{t = t + $4} END {print t}' trips.csv"],
      why: "awk adds field 4 in every line. `END` runs after the last line, so the total is printed only once.",
    },
    {
      task: "In `plan.txt`, the word `Lab` can appear several times in one line. Replace **every** `Lab` with `Room` and save the result to `new.txt`. Do not change `plan.txt`.",
      setup: r`printf 'Lab 1 and Lab 2 are open\nLab 3 is closed\nUse Lab 1 or Lab 4 today\n' > plan.txt`,
      answer: "sed 's/Lab/Room/g' plan.txt > new.txt",
      also: ["sed 's|Lab|Room|g' < plan.txt > new.txt"],
      why: "`g` replaces all matches in a line. `>` saves the output in a new file, and the original stays as it is.",
    },
    {
      task: "Change the file `menu.txt` **itself**: replace `Tea` with `Mint tea`. Print nothing.",
      setup: r`printf 'Tea 4\nCoffee 7\nCake 10\n' > menu.txt`,
      answer: "sed -i 's/Tea/Mint tea/' menu.txt",
      also: ["sed 's/Tea/Mint tea/' menu.txt > t && mv t menu.txt"],
      why: "`-i` means in place: `sed` writes the result back to the file. Use it only when the task asks you to change the file.",
    },
    {
      task: "The columns of `disks.txt` are separated by a **different number of spaces**. Print only the second column.",
      setup: r`printf 'main    120\nbackup  80\nphotos       300\n' > disks.txt`,
      answer: "awk '{print $2}' disks.txt",
      also: ["tr -s ' ' < disks.txt | cut -d' ' -f2"],
      why: "awk treats many spaces as one separator. For `cut` every space counts, so you must squeeze them with `tr -s ' '` first.",
    },
    {
      task: "Print the two **cheapest** trips of `trips.csv`: the complete rows, the cheapest first.",
      setup: TRIPS,
      answer: "sort -t, -k4,4n trips.csv | head -n 2",
      also: ["sort -t, -k4 -n trips.csv | head -2"],
      why: "Sort from low to high and keep the first two lines. `head` must come after `sort`.",
    },
    {
      task: "One pipeline: (1) `awk` keeps the rows of `trips.csv` where the city is `Ramallah` and prints `Driver,Price`; (2) the error messages of `awk` go to `awk.err`; (3) remove duplicate rows; (4) sort by price as numbers, high to low; (5) save to `ramallah.txt`.",
      setup: TRIPS,
      answer: `awk -F, '$3 == "Ramallah" {print $2 "," $4}' trips.csv 2> awk.err | sort | uniq | sort -t, -k2,2nr > ramallah.txt`,
      also: [
        `awk -F, '$3 == "Ramallah" {print $2 "," $4}' trips.csv 2> awk.err | sort -u | sort -t, -k2,2nr > ramallah.txt`,
        `awk -F, -v OFS=, '$3 == "Ramallah" {print $2, $4}' trips.csv 2>awk.err | sort -t, -k2 -nr | uniq > ramallah.txt`,
      ],
      why: "`2> awk.err` stands directly after the awk command, before the pipe. After awk, the price is field 2, not 4. `awk.err` is empty, because there was no error.",
    },
  ],
  check: {
    question: "`trips.csv` has the city in field 3. Which pipeline prints **how many different** cities there are?",
    options: [
      "`cut -d, -f3 trips.csv | sort | uniq | wc -l`",
      "`cut -d, -f3 trips.csv | uniq | wc -l`",
      "`cut -d, -f3 trips.csv | wc -l | sort`",
      "`cut -d, -f3 trips.csv | sort | uniq -c`",
    ],
    answer: 0,
    explanation: "Take the column, sort it, remove the duplicates, then count the remaining lines. Without `sort`, `uniq` misses equal cities that are far apart. `uniq -c` counts each city, but it does not print one number for all.",
  },
  labs: [
    {
      id: "unix-11-lab1",
      title: "The stock list of a village shop",
      scenario: `The shop of Samar keeps its stock in \`~/stock.csv\`. The format is \`Code,Product,Section,Quantity\`. One row was entered twice.

\`\`\`
P01,Rice,Food,120
P02,Soap,Home,40
P03,Lentils,Food,15
P04,Candles,Home,8
P05,rice cooker,Kitchen,12
P06,Tea,Food,200
P03,Lentils,Food,15
P07,Knife,Kitchen,33
P08,Bread,Food,9
\`\`\`

Write one command or pipeline for each file. Do not change \`stock.csv\`.`,
      setup: r`printf 'P01,Rice,Food,120\nP02,Soap,Home,40\nP03,Lentils,Food,15\nP04,Candles,Home,8\nP05,rice cooker,Kitchen,12\nP06,Tea,Food,200\nP03,Lentils,Food,15\nP07,Knife,Kitchen,33\nP08,Bread,Food,9\n' > stock.csv`,
      tasks: [
        { text: "`rice.txt`: only the **number** of rows that contain `rice` in any mix of upper and lower case.", check: `[ "$(tr -d '[:space:]' < rice.txt)" = 2 ]` },
        { text: "`sections.txt`: the names of the sections in alphabetical order, each one once.", check: r`[ "$(cat sections.txt)" = "$(printf 'Food\nHome\nKitchen')" ]` },
        {
          text: "`products.txt`: the product names in UPPERCASE, in alphabetical order, each one once.",
          check: r`[ "$(cat products.txt)" = "$(printf 'BREAD\nCANDLES\nKNIFE\nLENTILS\nRICE\nRICE COOKER\nSOAP\nTEA')" ]`,
        },
        {
          text: "`low.txt`: products with a quantity **below 20**, in the format `quantity product` (for example `9 Bread`), lowest quantity first, without duplicates.",
          check: r`[ "$(cat low.txt)" = "$(printf '8 Candles\n9 Bread\n12 rice cooker\n15 Lentils')" ]`,
        },
        {
          text: "`new.csv`: a copy of all rows in which the section `Home` is called `Household`. `stock.csv` keeps the old name.",
          check: r`[ "$(wc -l < new.csv)" -eq 9 ] && [ "$(grep -c ',Household,' new.csv)" -eq 2 ] && ! grep -q ',Home,' new.csv && [ "$(sed 's/,Household,/,Home,/' new.csv)" = "$(cat stock.csv)" ] && [ "$(grep -c ',Home,' stock.csv)" -eq 2 ]`,
        },
        { text: "`kitchen.txt`: the **total** quantity of the section `Kitchen`, only the number.", check: `[ "$(tr -d '[:space:]' < kitchen.txt)" = 45 ]` },
      ],
      hints: [
        "Try each pipeline on the screen first. Add `> file` only when the result is right.",
        "For the product names you need four commands: take the column, change the letters, sort, remove duplicates.",
        "For `low.txt`, let `awk` print the quantity first. Then a simple numeric sort can compare the start of the line.",
        "For the total, use a condition before the first braces and print the sum in `END`.",
      ],
      solution: `grep -i 'rice' stock.csv | wc -l > rice.txt
cut -d, -f3 stock.csv | sort | uniq > sections.txt
cut -d, -f2 stock.csv | tr '[:lower:]' '[:upper:]' | sort | uniq > products.txt
awk -F, '$4 < 20 {print $4, $2}' stock.csv | sort -n | uniq > low.txt
sed 's/Home/Household/' stock.csv > new.csv
awk -F, '$3 == "Kitchen" {sum += $4} END {print sum}' stock.csv > kitchen.txt`,
    },
    {
      id: "unix-11-lab2",
      title: "A script that summarizes exam marks",
      scenario: `A teacher gets a new \`marks.txt\` after every exam: name, section and mark, separated by **one or more spaces**. Write the script \`marks.sh\`, so that the teacher never has to count by hand again. It reads \`marks.txt\` in the current directory and prints to the screen.

For the file in your home directory, the output must be:

\`\`\`
Students:
6
Sections:
A
B
C
Top 3:
Yasmin 97
Rama 88
Basel 71
Failed:
2
\`\`\`

"Failed" is the number of students with a mark below 50. The script is tested with other marks too.`,
      setup: r`printf 'Rama    A  88\nIssa    B  47\nYasmin  A  97\nBasel   C  71\nKarim   B  9\nDima    C  64\n' > marks.txt`,
      script: {
        file: "marks.sh",
        starter: `#!/usr/bin/env bash

# 1. Print  Students:  and then only the number of lines in marks.txt.

# 2. Print  Sections:  and then every section once, in alphabetical order.

# 3. Print  Top 3:  and then name and mark of the three best students,
#    highest mark first, with one space between name and mark.

# 4. Print  Failed:  and then only the number of marks below 50.
`,
        solution: r`#!/usr/bin/env bash
echo 'Students:'
wc -l < marks.txt
echo 'Sections:'
awk '{print $2}' marks.txt | sort | uniq
echo 'Top 3:'
awk '{print $1, $3}' marks.txt | sort -k2,2nr | head -n 3
echo 'Failed:'
awk '$3 < 50' marks.txt | wc -l
`,
      },
      tasks: [
        { text: "The part `Students:` shows the number of students.", check: `[ "$(bash marks.sh 2> /dev/null | sed -n '/^Students:$/,/^Sections:$/p' | sed '1d;$d' | tr -d ' ')" = 6 ]` },
        { text: "The part `Sections:` shows every section once, in alphabetical order.", check: r`[ "$(bash marks.sh 2> /dev/null | sed -n '/^Sections:$/,/^Top 3:$/p' | sed '1d;$d')" = "$(printf 'A\nB\nC')" ]` },
        { text: "The part `Top 3:` shows the three best students, highest mark first.", check: r`[ "$(bash marks.sh 2> /dev/null | sed -n '/^Top 3:$/,/^Failed:$/p' | sed '1d;$d')" = "$(printf 'Yasmin 97\nRama 88\nBasel 71')" ]` },
        { text: "The part `Failed:` shows how many marks are below 50.", check: `[ "$(bash marks.sh 2> /dev/null | sed -n '/^Failed:$/,$p' | sed '1d' | tr -d ' ')" = 2 ]` },
        {
          text: "The complete output is right for other marks too (also for a mark of 100), and there is no error message.",
          check: r`printf 'Amal D 100\nZaid  D   99\nNour B 8\nFadi   A 50\nLina B 49\nJihad D 75\nHala A 30\n' > marks.txt; [ "$(bash marks.sh 2>&1 | tr -d '\t')" = "$(printf 'Students:\n7\nSections:\nA\nB\nD\nTop 3:\nAmal 100\nZaid 99\nJihad 75\nFailed:\n3')" ]`,
        },
        { text: "The owner can run the script directly, and `marks.txt` is unchanged.", check: `[ -x marks.sh ] && [ "$(head -n 1 marks.sh)" = '#!/usr/bin/env bash' ] && [ "$(wc -l < marks.txt)" -eq 6 ] && grep -q '^Yasmin  A  97$' marks.txt` },
      ],
      hints: [
        "Test every pipeline in the terminal first, then copy it into the script.",
        "The columns have different numbers of spaces. Which tool does not care about that?",
        "Print name and mark first, then sort. Which field number does the mark have after that?",
        "If 100 comes after 99 in your list, `sort` compares text and not numbers.",
      ],
      solution: `chmod u+x marks.sh
./marks.sh`,
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "What does this command print?",
      code: r`printf 'on\noff\non\n' | uniq`,
      lang: "bash",
      options: ["`on` and `off`, each one time", "`on`, `off`, `on`: nothing is removed", "`off` only, because `on` is repeated", "`off`, `on`: sorted and without duplicates"],
      answer: 1,
      explanation: "`uniq` compares each line with the line directly before it. The two `on` lines are not adjacent, so both stay. `uniq` does not sort.",
    },
    {
      kind: "mcq",
      prompt: "`data.csv` has the line `7,Rana,Jericho`. What does `cut -f2 data.csv` print for this line?",
      options: ["`Rana`", "An empty line", "An error message about the delimiter", "`7,Rana,Jericho`"],
      answer: 3,
      explanation: "Without `-d,`, `cut` looks for a **tab**. The line has no tab, so `cut` prints the whole line unchanged. Right: `cut -d, -f2 data.csv`.",
    },
    {
      kind: "mcq",
      prompt: "What is the output?",
      code: "echo 'banana' | sed 's/a/o/'",
      lang: "bash",
      options: ["`bonana`", "`bonono`", "`banano`", "`bnn`"],
      answer: 0,
      explanation: "Without `g`, `sed` replaces only the **first** match in each line. With `s/a/o/g` the result would be `bonono`.",
    },
    {
      kind: "mcq",
      prompt: "Field 3 of `team.csv` is the city, and some rows have the city `Tubas`. This command prints nothing. Why?",
      code: "awk -F, '$3 == Tubas {print $1}' team.csv",
      lang: "bash",
      options: [
        "A comparison needs one `=` and not two",
        "`-F,` must stand behind the awk program",
        "`Tubas` needs double quotes, or awk reads it as an empty variable",
        "awk counts from 0, so the city is `$2`",
      ],
      answer: 2,
      explanation: "In awk, a word without quotes is a variable. It was never set, so it is empty, and no city is equal to empty text. Write `$3 == \"Tubas\"`.",
    },
    {
      kind: "tf",
      prompt: "After `sed 's/2026/2027/g' calendar.txt`, the file `calendar.txt` contains 2027 in place of 2026.",
      answer: false,
      explanation: "`sed` prints the changed text on the screen and leaves the file alone. To change the file itself you need `sed -i`, and to save a copy you need `> new.txt`.",
    },
    {
      kind: "short",
      prompt: "Explain what each of the four commands in this pipeline does. Field 3 of `books.csv` is the subject.",
      code: "cut -d, -f3 books.csv | sort | uniq -c | sort -rn",
      lang: "bash",
      modelAnswer: "`cut -d, -f3` takes field 3, the subject, from each line; the separator is a comma. `sort` puts equal subjects next to each other. `uniq -c` prints every subject once with the number of times it appears. `sort -rn` sorts by this number from high to low. The result shows how many books each subject has, with the most frequent subject first.",
      rubric: [
        "`cut` takes field 3 and uses the comma as delimiter",
        "The first `sort` makes equal lines adjacent for `uniq`",
        "`uniq -c` removes the duplicates and counts them",
        "`sort -rn` orders the counts as numbers, highest first",
      ],
    },
    {
      kind: "trace",
      prompt: "What does this script print?",
      code: r`#!/usr/bin/env bash
printf 'pen,5\nbag,40\npen,5\ncap,12\n' > p.csv
sort p.csv | uniq | wc -l
awk -F, '$2 > 10 {print $2, $1}' p.csv | sort -n
grep -v 'p' p.csv | tr 'a' 'o'
sed 's/,/ costs /' p.csv | head -n 1`,
      answer: "3\n12 cap\n40 bag\nbog,40\npen costs 5",
      explanation: "The second `pen,5` is a duplicate, so 3 lines stay. awk keeps bag and cap and prints the price first; the numeric sort puts 12 before 40. `grep -v 'p'` also removes `cap`, because it contains a p. `tr` changes a to o in `bag,40`.",
    },
    {
      kind: "bugfix",
      prompt: "The script should print the student with the **highest** mark. It prints `Dana 95`, but Issa has 100. What is wrong?",
      buggyCode: r`#!/usr/bin/env bash
printf 'Dana 95\nIssa 100\nRuba 88\n' > scores.txt
sort -k2,2r scores.txt | head -n 1`,
      fixedCode: r`#!/usr/bin/env bash
printf 'Dana 95\nIssa 100\nRuba 88\n' > scores.txt
sort -k2,2nr scores.txt | head -n 1`,
      options: [
        "`head` must be `tail`, because `sort` starts with the lowest mark",
        "`sort` compares the marks as text; the `n` for numbers is missing",
        "`sort` needs `-t,` before it can use the second field",
        "`-k2,2` selects the name, and the mark is field 1",
      ],
      answer: 1,
      explanation: "As text, `9` comes after `1`, so 95 seems larger than 100. With `-k2,2nr` the marks are compared as numbers, and the first line is `Issa 100`.",
    },
  ],
};

export default lesson;
