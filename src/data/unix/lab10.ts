import type { UnixLesson } from "../../types/content";

const r = String.raw;

const lesson: UnixLesson = {
  id: "unix-10",
  number: 10,
  tag: "Lab 10",
  part: "final",
  title: "Redirection, Pipes and Filters",
  subtitle: "Send output and errors where you want them, and connect small commands into one pipeline",
  weeks: "Week 11",
  clos: { official: ["CSLO4"], practiced: ["CSLO2", "CSLO5"] },
  objectives: [
    "Explain **standard input**, **standard output** and **standard error** and their numbers 0, 1 and 2.",
    "Save output with `>` and `>>`, and read input from a file with `<`.",
    "Save errors with `2>`, and save output and errors together with `> file 2>&1`.",
    "Explain why the **order** of redirections matters.",
    "Connect commands with a **pipe**, and use `tee` to see and save a result at the same time.",
  ],
  concepts: [
    {
      title: "Three streams: 0, 1 and 2",
      body: `Every command has three connections to the outside.

| Stream | Number | Normally connected to |
| --- | --- | --- |
| Standard input (stdin) | 0 | the keyboard |
| Standard output (stdout) | 1 | the screen: normal results |
| Standard error (stderr) | 2 | the screen: error messages |

Results and errors look the same on the screen, but they travel on **two different streams**. That is why you can send them to different places.

In the example, the first line is stderr and the second line is stdout.`,
      code: r`$ ls rooms.txt lost.txt
ls: cannot access 'lost.txt': No such file or directory
rooms.txt`,
      lang: "text",
      setup: "touch rooms.txt",
    },
    {
      title: "`>` replaces, `>>` adds",
      body: `Both send **stdout** to a file, and both create the file if it does not exist.

| Operator | If the file already has text |
| --- | --- |
| \`>\` | the old text is **deleted** first |
| \`>>\` | the new text goes to the **end** |

Nothing appears on the screen, because the output went to the file. No message does not mean an error. Check with \`cat\`.`,
      code: r`$ echo 'Backup started' > backup.log
$ echo 'Backup finished' >> backup.log
$ cat backup.log
Backup started
Backup finished
$ echo 'New day' > backup.log
$ cat backup.log
New day`,
      lang: "text",
      callout: { tone: "tip", text: "Read the task word by word. \"Save\" or \"overwrite\" means `>`. \"Add\", \"append\" or \"keep the old contents\" means `>>`." },
    },
    {
      title: "The shell opens the file first",
      body: `Bash prepares the redirections **before** it starts the command. With \`>\`, the file is emptied at that moment.

So this command destroys your data: \`sort marks.txt > marks.txt\`

1. Bash empties \`marks.txt\`.
2. \`sort\` starts and reads an empty file.
3. The result is an empty file.

Write to a **new** file, then rename it with \`mv\`. (\`sort\` also has its own safe option: \`sort -o marks.txt marks.txt\`.)`,
      code: r`$ wc -l marks.txt
3 marks.txt
$ sort marks.txt > marks.txt
$ wc -l marks.txt
0 marks.txt`,
      lang: "text",
      setup: r`printf '70\n55\n90\n' > marks.txt`,
      callout: { tone: "warn", text: "Never use the same file for reading and for `>` in one command line." },
    },
    {
      title: "`<` reads from a file",
      body: `\`<\` connects **stdin** to a file. The command reads the file as if you typed it.

Compare the two counts. With a filename as an argument, \`wc\` knows the name and prints it. With \`<\`, Bash opens the file and \`wc\` sees only the text. This is a simple way to get **only the number**.

Some commands, such as \`tr\`, never take a filename. They need \`<\` or a pipe.

\`<<'EOF'\` is a **here-document**: the lines up to \`EOF\` become the input.`,
      code: r`$ wc -l guests.txt
3 guests.txt
$ wc -l < guests.txt
3
$ sort < guests.txt
Amal
Fadi
Zaid
$ sort <<'EOF'
> pen
> book
> EOF
book
pen`,
      lang: "text",
      setup: r`printf 'Zaid\nAmal\nFadi\n' > guests.txt`,
    },
    {
      title: "`2>` catches error messages",
      body: `\`>\` is short for \`1>\` and moves only stdout. Errors use stream **2**, so they need \`2>\`.

| You write | Result |
| --- | --- |
| \`2> err.txt\` | save the errors, replace the old file |
| \`2>> err.txt\` | add the errors at the end |
| \`2> /dev/null\` | throw the errors away |

\`/dev/null\` is a special file that forgets everything you write to it.

There is **no space** between \`2\` and \`>\`. With a space, \`2\` becomes a normal argument.`,
      code: r`$ cat today.txt lost.txt > out.txt
cat: lost.txt: No such file or directory
$ cat today.txt lost.txt 2> err.txt
Meeting at 10
$ cat err.txt
cat: lost.txt: No such file or directory
$ cat today.txt lost.txt 2> /dev/null
Meeting at 10`,
      lang: "text",
      setup: "echo 'Meeting at 10' > today.txt",
    },
    {
      title: "Output and errors: two files or one",
      body: `| Goal | Write |
| --- | --- |
| results in one file, errors in another | \`cmd > ok.txt 2> err.txt\` |
| both in the **same** file | \`cmd > all.txt 2>&1\` |
| both at the end of the same file | \`cmd >> all.txt 2>&1\` |

Read \`2>&1\` as: "send stream 2 to the place where stream 1 goes **now**".

The \`&\` is important. \`2>1\` without it creates a file with the name \`1\`.

Bash also has the short form \`&> all.txt\`. In the exam, use the form that the question asks for.`,
      code: r`$ ls a.txt none.txt > all.txt 2>&1
$ cat all.txt
ls: cannot access 'none.txt': No such file or directory
a.txt`,
      lang: "text",
      setup: "touch a.txt",
    },
    {
      title: "The order matters",
      body: `Bash reads redirections **from left to right**. \`2>&1\` copies the destination that stream 1 has *at that moment*.

**Right:** \`cmd > all.txt 2>&1\`

1. \`> all.txt\`: stream 1 goes to the file.
2. \`2>&1\`: stream 2 goes where 1 goes: to the file.

**Wrong:** \`cmd 2>&1 > all.txt\`

1. \`2>&1\`: stream 2 goes where 1 goes: to the **screen**.
2. \`> all.txt\`: now only stream 1 moves to the file. Stream 2 stays on the screen.`,
      code: r`$ ls a.txt none.txt 2>&1 > all.txt
ls: cannot access 'none.txt': No such file or directory
$ cat all.txt
a.txt`,
      lang: "text",
      setup: "touch a.txt",
      callout: { tone: "tip", text: "Remember: first the file, then the copy. `> file` comes before `2>&1`." },
    },
    {
      title: "A pipe connects two commands",
      body: `\`A | B\` sends the **stdout of A** into the **stdin of B**. No file is needed in between.

- The commands run at the same time, and the text flows from left to right.
- You can connect as many commands as you need.
- A command that reads stdin, changes the text and writes stdout is called a **filter**: \`sort\`, \`uniq\`, \`grep\`, \`head\`, \`tail\`, \`wc\`, \`tr\`, \`cut\`.

\`uniq\` removes only repeated lines that stand **next to each other**, so \`sort\` comes first.`,
      code: r`$ printf 'tea\nmilk\ntea\ncake\n' | sort
cake
milk
tea
tea
$ printf 'tea\nmilk\ntea\ncake\n' | sort | uniq
cake
milk
tea`,
      lang: "text",
    },
    {
      title: "`tee`: show it and save it",
      body: `\`tee\` works like a T-shaped water pipe. It reads stdin, writes it to a **file**, and also sends it on to **stdout**.

| Command | File | Screen |
| --- | --- | --- |
| \`cmd > f\` | yes | no |
| \`cmd \\| tee f\` | yes, replaced | yes |
| \`cmd \\| tee -a f\` | yes, appended | yes |

\`tee\` can also stand in the middle of a pipeline. Then it saves the text of that stage, and the next command continues with the same text.`,
      code: r`$ grep 'late' gate.txt | tee late.txt
08:20 Samar late
08:31 Ruba late
$ grep 'late' gate.txt | tee late.txt | wc -l
2
$ echo 'checked' | tee -a late.txt
checked
$ wc -l < late.txt
3`,
      lang: "text",
      setup: r`printf '07:55 Rami ok\n08:20 Samar late\n08:01 Nour ok\n08:31 Ruba late\n' > gate.txt`,
    },
    {
      title: "How do I choose the operator?",
      body: `Ask: **where does the text come from, and where must it go?**

| From | To | Use |
| --- | --- | --- |
| a command | a file, replace | \`>\` |
| a command | a file, append | \`>>\` |
| a file | a command | \`<\` |
| error messages | a file | \`2>\` |
| results **and** errors | one file | \`> file 2>&1\` |
| a command | another command | \`\\|\` (pipe) |
| a command | screen **and** file | \`\\| tee\` |

The simple rule: on the right of \`>\` stands a **file**. On the right of a pipe stands a **command**.

So \`ls > sort\` does not sort anything. It creates a file with the name \`sort\`.`,
      callout: { tone: "tip", text: "\"Print on the screen AND save\" in one command always means `tee`." },
    },
    {
      title: "Build a pipeline step by step",
      body: `Do not write a long pipeline at once. Add **one command at a time** and look at the output after each step.

Task: "Save the first two names, sorted, without duplicates, to \`first.txt\`."

1. \`sort\` puts equal names next to each other.
2. \`uniq\` removes the duplicates.
3. \`head -n 2\` keeps the first two lines.
4. Only now add \`> first.txt\` at the end.

The order of the steps changes the result: \`head\` before \`sort\` would keep the first two lines of the **unsorted** file.`,
      code: r`$ sort team.txt | uniq
Dana
Majd
Yousef
$ sort team.txt | uniq | head -n 2
Dana
Majd
$ sort team.txt | uniq | head -n 2 > first.txt
$ cat first.txt
Dana
Majd`,
      lang: "text",
      setup: r`printf 'Yousef\nMajd\nDana\nMajd\n' > team.txt`,
    },
    {
      title: "Errors do not go through the pipe",
      body: `A pipe carries only **stdout**. Errors go past it, directly to the screen. The next command never sees them.

| You want | Write before the pipe |
| --- | --- |
| hide the errors | \`cmd 2> /dev/null\` |
| save the errors | \`cmd 2> err.txt\` |
| send the errors **into** the pipe too | \`cmd 2>&1\` |

A redirection belongs to **one command** of the pipeline. Write \`2>\` directly after the command that makes the errors, not at the end of the line.`,
      code: r`$ cat a.txt none.txt | wc -l
cat: none.txt: No such file or directory
2
$ cat a.txt none.txt 2> /dev/null | wc -l
2
$ cat a.txt none.txt 2>&1 | wc -l
3`,
      lang: "text",
      setup: r`printf 'one\ntwo\n' > a.txt`,
    },
  ],
  visual: { kind: "streams" },
  visualIntro:
    "Watch where the results (stream 1) and the errors (stream 2) of one command go. Start without any redirection, then add `>`, `2>` and a pipe. Before each run, say what will be on the **screen** and what will be in the **file**. At the end, compare `> all.txt 2>&1` with `2>&1 > all.txt` and follow the two steps from left to right.",
  session: {
    title: "Check the computers of a lab",
    intro: "The script `check.sh` tests six computers. Good news goes to standard output, problems go to standard error. You will separate them, join them, count them and save them.",
    setup: r`printf '%s\n' '#!/usr/bin/env bash' 'echo "PC1 ok"' 'echo "PC2 no network" >&2' 'echo "PC3 ok"' 'echo "PC4 ok"' 'echo "PC5 disk full" >&2' 'echo "PC6 ok"' > check.sh
chmod u+x check.sh`,
    steps: [
      { cmd: "./check.sh", note: "Six lines. On the screen you cannot see which lines are errors." },
      { cmd: "./check.sh > ok.txt", note: "Only the errors are still on the screen. `>` moved stream 1 and nothing else." },
      { cmd: "./check.sh > ok.txt 2> bad.txt", note: "The screen is empty now: every stream has its own file." },
      { cmd: "cat bad.txt", note: "Two problems were saved." },
      { cmd: "./check.sh > all.txt 2>&1", note: "First stream 1 goes to the file, then stream 2 follows it." },
      { cmd: "wc -l ok.txt bad.txt all.txt", note: "4 + 2 = 6. The file `all.txt` has every line." },
      { cmd: "./check.sh 2>&1 > wrong.txt", note: "The wrong order: the errors stay on the screen, and `wrong.txt` has only the four good lines." },
      { cmd: "./check.sh | wc -l", note: "The pipe carries only stdout. The two errors pass by, and `wc` counts 4." },
      { cmd: "./check.sh 2>&1 | wc -l", note: "Now stream 2 goes into the pipe too, so the result is 6." },
      { cmd: "echo 'Checked by Nour' >> bad.txt", note: "`>>` adds a line. The two problems stay in the file." },
      { cmd: "sort < bad.txt", note: "`sort` reads the file through stdin and prints the sorted text. The file does not change." },
      { cmd: "./check.sh 2> /dev/null | sort -r | head -n 2 | tee last.txt", note: "Four stages: drop the errors, sort in reverse order, keep two lines, then show **and** save them." },
      { cmd: "cat last.txt", note: "The same two lines as on the screen. That was the work of `tee`." },
    ],
    activity: [
      "In pairs: before each command, write two lists: \"on the screen\" and \"in the file\". Then run it and compare.",
      "Predict first: how many lines are in `x.txt` after `./check.sh > x.txt` and then `./check.sh >> x.txt`? Check with `wc -l < x.txt`.",
      "Explain to your partner with a drawing why `2>&1 > all.txt` leaves the errors on the screen.",
      "Write one pipeline that prints only the **number** of problems from `check.sh`. Test each stage alone before you add the next.",
      "Your partner deletes one word or sign from a correct command, for example the `&` in `2>&1`. Run it and find out what changed. `ls` can help.",
    ],
  },
  mistakes: [
    {
      problem: "The old contents of a file are gone",
      reason: "`>` empties the file before it writes.",
      fix: "Use `>>` to add. For important files, make a copy first.",
    },
    {
      problem: "`ls: cannot access 'lost.txt': No such file or directory` is still on the screen after `ls lost.txt > out.txt`",
      reason: "`>` moves standard output. The message is standard error.",
      fix: "Use `2> err.txt`, or `> out.txt 2>&1` for both.",
    },
    {
      problem: "The errors are missing in the file after `cmd 2>&1 > all.txt`",
      reason: "The redirections are in the wrong order. Stream 2 was connected to the screen.",
      fix: "First the file, then the copy: `cmd > all.txt 2>&1`.",
    },
    {
      problem: "A strange file with the name `1` appears",
      reason: "You wrote `2>1`. Bash takes `1` as a filename.",
      fix: "Write `2>&1` with the `&`, and delete the file with `rm 1`.",
    },
    {
      problem: "`sort list.txt > list.txt` leaves an empty file",
      reason: "Bash empties the output file before `sort` reads it.",
      fix: "`sort list.txt > new.txt && mv new.txt list.txt`",
    },
    {
      problem: "`ls > wc` prints nothing, and there is a new file `wc`",
      reason: "The right side of `>` is a file, not a command.",
      fix: "Use a pipe: `ls | wc -l`.",
    },
    {
      problem: "The last command of a pipeline prints nothing or 0",
      reason: "The first command wrote no standard output, or only errors.",
      fix: "Run the first command alone, then add the next one.",
    },
    {
      problem: "`bash: /etc/motd: Permission denied` after `sudo echo hi > /etc/motd`",
      reason: "`sudo` works only for `echo`. The file is opened by your own shell, without root's rights.",
      fix: "Let `tee` open the file: `echo hi | sudo tee /etc/motd`.",
    },
  ],
  drills: [
    {
      task: "Save the names of the files in the directory `docs` to `listing.txt`. If `listing.txt` exists, replace its contents.",
      setup: "mkdir docs; touch docs/plan.txt docs/budget.txt; echo old > listing.txt",
      answer: "ls docs > listing.txt",
      also: ["ls docs/ > listing.txt"],
      why: "`>` replaces the old text. When the output goes to a file, `ls` writes one name on each line.",
    },
    {
      task: "Count the lines of `visits.txt` with `wc` and **append** the result to `report.txt`. The line in the report shows the number and the filename, as `wc` prints it.",
      setup: r`printf 'Rami\nHala\nDana\nZaid\n' > visits.txt; echo 'Report for Monday' > report.txt`,
      answer: "wc -l visits.txt >> report.txt",
      why: "`-l` counts lines. `>>` keeps the title that is already in the report.",
    },
    {
      task: "Print **only the number** of lines in `visits.txt`, without the filename. Use input redirection.",
      setup: r`printf 'Rami\nHala\nDana\nZaid\n' > visits.txt`,
      answer: "wc -l < visits.txt",
      also: ["< visits.txt wc -l"],
      must: [{ pattern: "<", message: "Use input redirection with <." }],
      why: "With `<`, `wc` receives only the text and does not know the name of the file.",
    },
    {
      task: "Run `cat letter.txt`. The file does not exist. Save only the error message to `problem.txt`.",
      answer: "cat letter.txt 2> problem.txt",
      also: ["cat letter.txt 2>problem.txt"],
      why: "Error messages use stream 2. There is no space between `2` and `>`.",
    },
    {
      task: "Run `ls photos` (it does not exist) and add the error message to the **end** of `errors.log`. Keep the old lines.",
      setup: "echo 'Errors of this week' > errors.log",
      answer: "ls photos 2>> errors.log",
      why: "`2>>` appends stream 2. A single `2>` would delete the first line.",
    },
    {
      task: "Run `ls poster.txt flyer.txt`. Only `poster.txt` exists. Save the normal output **and** the error to `both.txt`. Use `>` and `2>&1`.",
      setup: "touch poster.txt",
      answer: "ls poster.txt flyer.txt > both.txt 2>&1",
      must: [{ pattern: String.raw`2>&1`, message: "Use > together with 2>&1." }],
      why: "The file comes first, then `2>&1` sends the errors to the same place. In the other order, the error stays on the screen.",
    },
    {
      task: "Run `cat north.txt south.txt` **one time**. Only `north.txt` exists. Save the contents to `good.txt` and the error to `bad.txt`.",
      setup: r`printf 'Jenin\nTubas\n' > north.txt`,
      answer: "cat north.txt south.txt > good.txt 2> bad.txt",
      also: ["cat north.txt south.txt 2> bad.txt > good.txt"],
      why: "Each stream gets its own file. Here the order does not matter, because no stream copies the other.",
    },
    {
      task: "Print the contents of `north.txt` and `south.txt` on the screen with one `cat`, but **throw away** the error message about the missing file.",
      setup: r`printf 'Jenin\nTubas\n' > north.txt`,
      answer: "cat north.txt south.txt 2> /dev/null",
      also: ["cat north.txt south.txt 2>/dev/null"],
      why: "`/dev/null` forgets everything that is written to it. The normal output still goes to the screen.",
    },
    {
      task: "Sort `cities.txt` and save the result to `sorted.txt`. The command `sort` must read the file through **standard input** (`<`).",
      setup: r`printf 'Nablus\nHebron\nJericho\n' > cities.txt`,
      answer: "sort < cities.txt > sorted.txt",
      also: ["sort > sorted.txt < cities.txt"],
      must: [{ pattern: "<", message: "Use input redirection with <." }],
      why: "One command can have both: `<` for the input and `>` for the output.",
    },
    {
      task: "Print the names in `signups.txt` in alphabetical order, each name only once. Use a pipeline with two commands.",
      setup: r`printf 'Omar\nLina\nOmar\nAya\nLina\n' > signups.txt`,
      answer: "sort signups.txt | uniq",
      also: ["cat signups.txt | sort | uniq"],
      must: [{ pattern: String.raw`\|`, message: "Connect two commands with a pipe." }],
      why: "`uniq` sees only neighbors. `sort` puts equal lines next to each other first.",
    },
    {
      task: "Find the lines of `door.log` that contain `denied` in **any** mix of upper and lower case. Print them on the screen **and** save them to `denied.txt`, in one pipeline.",
      setup: r`printf 'Aya opened\nMajd DENIED\nHala opened\nZaid Denied\nMajd denied\n' > door.log`,
      answer: "grep -i 'denied' door.log | tee denied.txt",
      also: ["grep -i denied < door.log | tee denied.txt"],
      why: "`-i` ignores case. `tee` writes to the file and to the screen at the same time.",
    },
    {
      task: "Print the text `Room locked` on the screen and add it as a new line to the **end** of `door.log`, with one pipeline.",
      setup: r`printf 'Aya opened\n' > door.log`,
      answer: "echo 'Room locked' | tee -a door.log",
      also: [r`printf 'Room locked\n' | tee -a door.log`],
      must: [{ pattern: "tee", message: "Use tee in the pipeline." }],
      why: "`-a` means append. Without it, `tee` replaces the file, exactly like `>`.",
    },
    {
      task: "Using input redirection (`<`), leave out the lines of `buses.txt` that contain `full`, and print only the **first 2** of the remaining lines.",
      setup: r`printf 'Bus 1 full\nBus 2 free\nBus 3 full\nBus 4 free\nBus 5 free\n' > buses.txt`,
      answer: "grep -v 'full' < buses.txt | head -n 2",
      also: ["grep -v full < buses.txt | head -2", "< buses.txt grep -v full | head -n 2"],
      must: [{ pattern: "<", message: "Use input redirection with <." }],
      why: "`-v` keeps the lines that do not match. `head` must come after `grep`: first filter, then cut off.",
    },
    {
      task: "The script `test.sh` prints results to stdout and problems to stderr. Print only the **number** of all its lines together, results and problems. One pipeline.",
      setup: r`printf '%s\n' '#!/usr/bin/env bash' 'echo "login ok"' 'echo "mail failed" >&2' 'echo "print ok"' > test.sh; chmod u+x test.sh`,
      answer: "./test.sh 2>&1 | wc -l",
      also: ["bash test.sh 2>&1 | wc -l", "./test.sh |& wc -l"],
      why: "A pipe carries only stdout. `2>&1` before the pipe sends the problems the same way, so `wc` counts all 3 lines.",
    },
    {
      task: "In **one** pipeline: sort `prices.txt` as **numbers** from high to low, keep the first 3 lines, and save them to `top3.txt`. Nothing is printed.",
      setup: r`printf '45\n120\n9\n300\n75\n' > prices.txt`,
      answer: "sort -nr prices.txt | head -n 3 > top3.txt",
      also: ["sort -rn < prices.txt | head -3 > top3.txt", "sort -n prices.txt | tail -n 3 | sort -nr > top3.txt"],
      why: "`-n` compares numbers and `-r` reverses the order. The `>` stands at the end, because the last command has the final result.",
    },
  ],
  check: {
    question: "`./check.sh` prints results and error messages. You want to keep the results on the screen and save **only the errors** to `err.txt`. Which command is right?",
    options: ["`./check.sh > err.txt`", "`./check.sh | tee err.txt`", "`./check.sh 2> err.txt`", "`./check.sh > err.txt 2>&1`"],
    answer: 2,
    explanation: "`2>` moves only stream 2. `>` moves the results, `tee` receives only the results from the pipe, and `> err.txt 2>&1` puts both into the file.",
  },
  labs: [
    {
      id: "unix-10-lab1",
      title: "Sort out the output of a printer test",
      scenario: `The script \`~/printers.sh\` tests the printers of a faculty. It writes working printers to **standard output** and problems to **standard error**. Do not change the script. Use redirections and pipes to make the files that the technician needs. All files belong in your home directory.

Run \`./printers.sh\` once and look at the text before you begin.`,
      setup: r`printf '%s\n' '#!/usr/bin/env bash' 'echo "room 204 ready"' 'echo "FAIL room 101 no paper" >&2' 'echo "room 310 ready"' 'echo "FAIL room 215 offline" >&2' 'echo "room 118 ready"' 'echo "FAIL room 007 no toner" >&2' > printers.sh
chmod u+x printers.sh
echo 'Problems of last week: none' > history.log`,
      tasks: [
        {
          text: "Run the script **once** and save the normal output to `ready.txt` and the problems to `fail.txt`.",
          check: `[ "$(cat ready.txt)" = "$(./printers.sh 2> /dev/null)" ] && [ "$(cat fail.txt)" = "$(./printers.sh 2>&1 > /dev/null)" ]`,
        },
        { text: "Save the normal output and the problems together to `all.txt`, in the order in which the script prints them.", check: `[ "$(cat all.txt)" = "$(./printers.sh 2>&1)" ]` },
        { text: "Save only the **number** of problems (no filename) to `count.txt`.", check: `[ "$(tr -d '[:space:]' < count.txt)" = 3 ]` },
        {
          text: "Append the problems to `history.log`. The old line must stay in the first place.",
          check: `[ "$(head -n 1 history.log)" = 'Problems of last week: none' ] && [ "$(tail -n +2 history.log)" = "$(./printers.sh 2>&1 > /dev/null)" ]`,
        },
        { text: "Sort all lines of `ready.txt` and save the first two to `next.txt`.", check: r`[ "$(cat next.txt)" = "$(printf 'room 118 ready\nroom 204 ready')" ]` },
        {
          text: "The file `floor9.txt` does not exist. Run `cat floor9.txt` and save the error message to `missing.txt`.",
          check: `grep -q "floor9.txt: No such file or directory" missing.txt && [ ! -e floor9.txt ]`,
        },
      ],
      hints: [
        "Two redirections can stand behind one command, each with its own file.",
        "For one common file, the order is: first the file, then the copy of stream 2.",
        "`wc -l` prints no filename when it reads from `<` or from a pipe.",
        "`>>` adds. If you deleted the old line of `history.log` by accident, write it again with `echo` and `>`.",
      ],
      solution: `./printers.sh > ready.txt 2> fail.txt
./printers.sh > all.txt 2>&1
wc -l < fail.txt > count.txt
cat fail.txt >> history.log
sort ready.txt | head -n 2 > next.txt
cat floor9.txt 2> missing.txt`,
    },
    {
      id: "unix-10-lab2",
      title: "A sign-in report that runs every day",
      scenario: `Students write their names in \`signin.txt\`, one name on each line. Some sign in more than once. Write the script \`signin.sh\` that creates \`report.txt\` and shows it on the screen.

With the names Yazan, Dana, Yazan, Lamar, the report must be:

\`\`\`
Sign-in report
Entries:
4
Names:
Dana
Lamar
Yazan
\`\`\`

A second file, \`late.txt\`, exists only on some days. When it exists, its lines go to the end of the report. When it does not, the error message goes to \`errors.txt\` and not to the screen.`,
      setup: r`printf 'Yazan\nDana\nYazan\nLamar\n' > signin.txt`,
      script: {
        file: "signin.sh",
        starter: `#!/usr/bin/env bash

# 1. Start a new report.txt with the title line (replace the old report).

# 2. Append the line  Entries:  and then only the number of lines in signin.txt.

# 3. Append the line  Names:  and then the sorted names without duplicates.

# 4. Append the contents of late.txt. Save the error message to errors.txt.

# 5. Show the finished report on the screen.
`,
        solution: r`#!/usr/bin/env bash
echo 'Sign-in report' > report.txt
echo 'Entries:' >> report.txt
wc -l < signin.txt >> report.txt
echo 'Names:' >> report.txt
sort signin.txt | uniq >> report.txt
cat late.txt >> report.txt 2> errors.txt
cat report.txt
`,
      },
      tasks: [
        {
          text: "The script creates `report.txt` with the title, the number of entries and the sorted names, as in the example.",
          check: r`rm -f late.txt; bash signin.sh > /dev/null 2>&1; [ "$(cat report.txt)" = "$(printf 'Sign-in report\nEntries:\n4\nNames:\nDana\nLamar\nYazan')" ]`,
        },
        {
          text: "It works with other names too, so nothing is fixed in the script.",
          check: r`rm -f late.txt; printf 'Zain\nAmal\nZain\nBasel\nAmal\nZain\n' > signin.txt; bash signin.sh > /dev/null 2>&1; [ "$(cat report.txt)" = "$(printf 'Sign-in report\nEntries:\n6\nNames:\nAmal\nBasel\nZain')" ]`,
        },
        {
          text: "When you run it two times, the report does not become longer.",
          check: `rm -f late.txt; bash signin.sh > /dev/null 2>&1; bash signin.sh > /dev/null 2>&1; [ "$(wc -l < report.txt)" -eq 7 ]`,
        },
        {
          text: "Without `late.txt`, the error message is in `errors.txt`, and the screen shows only the report.",
          check: `rm -f late.txt; bash signin.sh > screen.out 2> screen.err; [ ! -s screen.err ] && grep -q 'late.txt' errors.txt && [ -s report.txt ] && [ "$(cat screen.out)" = "$(cat report.txt)" ]`,
        },
        {
          text: "With `late.txt`, its lines stand at the end of the report.",
          check: r`printf 'Late: Jihad\nLate: Aya\n' > late.txt; bash signin.sh > /dev/null 2>&1; [ "$(tail -n 3 report.txt)" = "$(printf 'Yazan\nLate: Jihad\nLate: Aya')" ]`,
        },
        { text: "Give the owner execute permission and run `./signin.sh` once in your terminal, so that `report.txt` exists.", check: `[ -x signin.sh ] && [ -s report.txt ]` },
      ],
      hints: [
        "Only the first line of the report uses `>`. All later lines use `>>`.",
        "One command can read with `<` and append with `>>`.",
        "For the names you need two commands and a pipe. The `>>` stands behind the last one.",
        "`cat late.txt` needs two redirections: one for the contents and one for the error message.",
      ],
      solution: `chmod u+x signin.sh
./signin.sh`,
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "`names.txt` has 20 lines. What is in `names.txt` after this command?",
      code: "sort names.txt > names.txt",
      lang: "bash",
      options: ["The 20 lines in alphabetical order", "Nothing, the file is empty", "The 20 old lines and then the 20 sorted lines", "The 20 lines in the old order, because `sort` fails"],
      answer: 1,
      explanation: "Bash opens and empties the output file **before** `sort` starts. `sort` then reads an empty file. Write to another file and rename it.",
    },
    {
      kind: "mcq",
      prompt: "`a.txt` exists and `none.txt` does not. What do you see on the screen?",
      code: "ls a.txt none.txt | wc -l",
      lang: "bash",
      options: ["Only the number 2", "Only the number 1", "The error message and the number 2", "The error message and the number 1"],
      answer: 3,
      explanation: "The error is on stderr. It does not enter the pipe, so it goes to the screen. `wc` receives one line, `a.txt`, and prints 1.",
    },
    {
      kind: "mcq",
      prompt: "What does `f.txt` contain at the end?",
      code: "echo one > f.txt\necho two > f.txt\necho three >> f.txt",
      lang: "bash",
      options: ["two, three", "one, two, three", "three", "one, three"],
      answer: 0,
      explanation: "The second `>` deletes `one` and writes `two`. Then `>>` adds `three` at the end.",
    },
    {
      kind: "mcq",
      prompt: "What does this pipeline do?",
      code: "sort list.txt | tee sorted.txt | head -n 1",
      lang: "bash",
      options: [
        "It saves one line to `sorted.txt` and prints the whole list",
        "It saves one line to `sorted.txt` and prints the same line",
        "It saves the whole sorted list to `sorted.txt` and prints one line",
        "It prints the whole sorted list and then the first line again",
      ],
      answer: 2,
      explanation: "`tee` writes everything it receives to the file and sends the same text on. Its output goes into the next pipe, not to the screen. Only `head` prints on the screen, one line.",
    },
    {
      kind: "tf",
      prompt: "After `sort < cities.txt`, the lines in the file `cities.txt` are in alphabetical order.",
      answer: false,
      explanation: "`<` only **reads** the file. The sorted text goes to the screen, and the file keeps its old order. To save it, use `> sorted.txt`.",
    },
    {
      kind: "short",
      prompt: "Explain the difference between a **pipe** and **output redirection** with `>`. Give one correct example command for each.",
      modelAnswer: "A **pipe** connects two **commands**: the standard output of the left command becomes the standard input of the right command. Example: `sort names.txt | uniq`. **Output redirection** connects a command to a **file**: the standard output is saved in the file, and `>` replaces the old contents. Example: `sort names.txt > sorted.txt`. On the right of a pipe stands a command, on the right of `>` stands a filename.",
      rubric: ["A pipe sends the output of one command to the input of another command", "`>` sends the output to a file", "A correct example with a pipe", "A correct example with `>`"],
    },
    {
      kind: "trace",
      prompt: "The file `none.txt` does not exist. What does this script print?",
      code: r`#!/usr/bin/env bash
echo red > c.txt
echo blue >> c.txt
cat c.txt none.txt > out.txt 2> err.txt
wc -l < err.txt
echo green > c.txt
cat c.txt out.txt | sort
cat none.txt 2>&1 | wc -l`,
      answer: "1\nblue\ngreen\nred\n1",
      explanation: "`err.txt` has one line: the message about `none.txt`. `out.txt` keeps `red` and `blue`, although `c.txt` is replaced by `green` later. In the last line, `2>&1` sends the error message into the pipe, so `wc` counts 1.",
    },
    {
      kind: "bugfix",
      prompt: "The script should save the output **and** the error message in `all.txt`, so the last command should print 2. It prints 1, and the error appears on the screen. What is wrong?",
      buggyCode: r`#!/usr/bin/env bash
echo 'Lab opens at 8' > info.txt
cat info.txt lost.txt 2>&1 > all.txt
wc -l < all.txt`,
      fixedCode: r`#!/usr/bin/env bash
echo 'Lab opens at 8' > info.txt
cat info.txt lost.txt > all.txt 2>&1
wc -l < all.txt`,
      options: [
        "`cat` stops at the first missing file, so it writes only one line",
        "`>` must be `>>`, because two streams write into the same file",
        "`wc -l < all.txt` counts only the lines from standard output",
        "`2>&1` stands before `> all.txt`, so stream 2 still goes to the screen",
      ],
      answer: 3,
      explanation: "Bash works from left to right. At the time of `2>&1`, stream 1 still goes to the screen, so stream 2 goes there too. Put the file first: `> all.txt 2>&1`.",
    },
  ],
};

export default lesson;
