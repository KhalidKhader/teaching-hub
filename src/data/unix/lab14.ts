import type { UnixLesson } from "../../types/content";

/** Scripts and terminal text: backslashes stay as they are. */
const sh = String.raw;

const lesson: UnixLesson = {
  id: "unix-14",
  number: 14,
  tag: "Lab 14",
  part: "final",
  title: "Review and Integrated Practice",
  subtitle: "The whole course on a few cards, and tasks that mix all labs",
  weeks: "Week 15",
  clos: { official: ["CSLO2", "CSLO3", "CSLO4", "CSLO5"], practiced: ["CSLO1"] },
  objectives: [
    "Choose the right command for a task from **any** lab.",
    "Set and explain permissions with numbers and letters.",
    "Build a pipeline step by step and save its result, its errors or both.",
    "Write a short script with an argument, a test, a loop and a function.",
    "Use error messages to find the cause of a problem.",
    "Plan your time in the exam and check your answers.",
  ],
  concepts: [
    {
      title: "Which command for files and directories?",
      body: `| I want to | Command |
| --- | --- |
| see where I am | \`pwd\` |
| list everything, with details | \`ls -la\` |
| create a path with parents | \`mkdir -p a/b/c\` |
| copy a file, copy a directory | \`cp\`, \`cp -r\` |
| move **or** rename | \`mv old new\` |
| delete a file, delete an empty directory | \`rm\`, \`rmdir\` |
| find files by name | \`find . -type f -name '*.txt'\` |
| know the type of a file | \`file notes.txt\` |
| see size, inode and times | \`stat notes.txt\` |`,
      callout: { tone: "warn", text: "`rm` has no trash. Run `ls` with the same wildcard first, for example `ls *.tmp`, and only then `rm *.tmp`." },
    },
    {
      title: "How do I choose the text tool?",
      body: `| The task says | Tool |
| --- | --- |
| "**lines** that contain", "do not contain" | \`grep\`, \`grep -v\` |
| "only **column** 2" | \`cut -d, -f2\` |
| "columns, **if** column 3 is ..." | \`awk -F, '$3 == "x" {print $1}'\` |
| "**replace** a word" | \`sed 's/old/new/g'\` |
| "**uppercase**", "change or delete characters" | \`tr\` |
| "in order", "highest first" | \`sort\`, \`sort -n\`, \`-r\` |
| "without duplicates" | \`sort\` and then \`uniq\` |
| "how many lines" | \`wc -l\` |
| "the first 3" | \`head -n 3\` |`,
      callout: { tone: "tip", text: "`tr` cannot open a file. Give it the text with `<` or with a pipe: `tr 'a-z' 'A-Z' < names.txt`." },
    },
    {
      title: "Permission numbers in ten seconds",
      body: `Add the values for each group of people: **r = 4, w = 2, x = 1**. The order is always owner, group, others.

| Number | Letters | Typical use |
| --- | --- | --- |
| 600 | \`rw-------\` | private file |
| 640 | \`rw-r-----\` | report for my group |
| 644 | \`rw-r--r--\` | normal file |
| 700 | \`rwx------\` | private script or directory |
| 750 | \`rwxr-x---\` | directory for my group |
| 755 | \`rwxr-xr-x\` | public script or directory |`,
      code: sh`$ touch marks.txt
$ chmod 640 marks.txt
$ stat -c '%A %a %n' marks.txt
-rw-r----- 640 marks.txt
$ chmod g+w,o+r marks.txt
$ stat -c '%A %a %n' marks.txt
-rw-rw-r-- 664 marks.txt`,
      lang: "text",
      callout: { tone: "tip", text: "New objects: start with 666 for files and 777 for directories, then **remove** the umask. With umask 0027 you get 640 and 750." },
    },
    {
      title: "The redirection table",
      body: `| Write | Effect |
| --- | --- |
| \`> f\` | output to a file, **replaces** it |
| \`>> f\` | output to the **end** of a file |
| \`< f\` | input from a file |
| \`2> f\` | only the errors to a file |
| \`> f 2>&1\` | output **and** errors to one file |
| \`a \\| b\` | output to the next **command** |
| \`cmd \\| tee f\` | on the screen **and** in a file |

Bash reads redirections from left to right. So \`2>&1\` comes **after** \`> f\`.`,
      code: sh`$ ls soup.txt salad.txt > list.txt 2> errors.txt
$ cat list.txt
soup.txt
$ cat errors.txt
ls: cannot access 'salad.txt': No such file or directory`,
      lang: "text",
      setup: "mkdir kitchen; cd kitchen; touch soup.txt",
    },
    {
      title: "Build a pipeline one step at a time",
      body: `Never write a long pipeline in one go.

1. Look at the data: \`head -n 3 file\`. What is the separator? Which column do you need?
2. Write the first command and run it.
3. Add **one** more command and run again.
4. Add the redirection \`> file\` at the **end**, when the output on the screen is right.

Usual order: **select** lines, **cut** columns, **sort**, remove duplicates, **limit** or count.`,
      code: sh`$ head -n 2 trips.csv
Amer,Hebron,40
Rasha,Nablus,55
$ grep 'Nablus' trips.csv
Rasha,Nablus,55
Jamal,Nablus,20
Dima,Nablus,35
$ grep 'Nablus' trips.csv | sort -t, -k3,3nr
Rasha,Nablus,55
Dima,Nablus,35
Jamal,Nablus,20
$ grep 'Nablus' trips.csv | sort -t, -k3,3nr | head -n 1 | cut -d, -f1
Rasha`,
      lang: "text",
      setup: sh`printf 'Amer,Hebron,40\nRasha,Nablus,55\nJamal,Nablus,20\nLubna,Hebron,15\nDima,Nablus,35\n' > trips.csv`,
    },
    {
      title: "One script skeleton for most tasks",
      body: `Many script tasks have the same five parts. Learn this order:

1. Shebang.
2. Functions.
3. Save the arguments and **check** them. Stop with \`exit 1\` if something is wrong.
4. The work: a loop, a \`case\` or a calculation.
5. Print the result.`,
      code: sh`#!/usr/bin/env bash
title() { echo "== $1 =="; }

dir="$1"
if [ ! -d "$dir" ]; then
  echo "Missing: $dir"
  exit 1
fi

title "Files in $dir"
n=0
for file in "$dir"/*; do
  [ -f "$file" ] && n=$((n + 1))
done
echo "Total: $n"`,
      lang: "bash",
      callout: { tone: "tip", text: "Three checks before you leave a script task: spaces inside `[ ]`, quotes around every `\"$variable\"`, and every start has its end." },
    },
    {
      title: "From the error message to the cause",
      body: `| Message or symptom | Cause | Check with |
| --- | --- | --- |
| \`No such file or directory\` | wrong path or name | \`pwd\`, \`ls\` |
| \`Permission denied\` | a permission is missing | \`ls -l\`, \`id\` |
| \`command not found\` | typing error, no \`./\`, spaces around \`=\` | read the line again |
| \`Is a directory\` | you gave a directory, not a file | \`ls -ld name\` |
| the output file is empty | no line matched, or it was an error | run it **without** \`>\` |
| duplicates remain after \`uniq\` | the lines are not neighbors | add \`sort\` |
| \`unexpected end of file\` | \`fi\`, \`done\` or \`esac\` is missing | \`bash -n\` |
| wrong result, no error | wrong value or operator | \`bash -x\` |`,
      callout: { tone: "warn", text: "Never write `sort file > file`. The shell empties the file **before** `sort` reads it. Save to a new name." },
    },
    {
      title: "First half: the ideas in one table",
      body: `| Pair | The difference |
| --- | --- |
| kernel, distribution | the core of the system; kernel plus tools and programs |
| terminal, shell | the window; the program that reads your commands |
| host, guest | the real computer's system; the system inside the VM |
| user space, kernel space | normal programs; protected area with access to hardware |
| option, argument | changes **how** it works; **what** it works on |
| absolute, relative path | starts at \`/\`; starts at the current directory |
| program, process | a file on disk; the same program while it runs, with a PID |

A program that needs the disk asks the kernel with a **system call**.`,
      callout: { tone: "tip", text: "Answer a \"what is the difference\" question with two short sentences: one for each word, plus an example command." },
    },
    {
      title: "First half: links, processes and help",
      body: `| Topic | Remember |
| --- | --- |
| hard link \`ln a b\` | same inode, works after \`rm a\`, not for directories, not across file systems |
| symbolic link \`ln -s a b\` | own inode, stores a path, **broken** after \`rm a\` |
| processes | \`ps\` one picture, \`top\` live, \`kill PID\` stops one |
| background | \`command &\`, \`jobs\`, \`fg\`; Ctrl + C stops the foreground |
| space, memory | \`df -h\` file systems, \`du -sh dir\` one directory, \`free -h\` RAM |
| help | \`man ls\`, \`ls --help\`, \`type cd\` |
| \`PATH\` | the directories where the shell looks for commands |`,
      code: sh`$ echo "Exam hall 3" > hall.txt
$ ln hall.txt hard.txt
$ ln -s hall.txt soft.txt
$ rm hall.txt
$ cat hard.txt
Exam hall 3
$ cat soft.txt
cat: soft.txt: No such file or directory`,
      lang: "text",
    },
    {
      title: "Plan the time in the exam",
      body: `With 60 minutes for 20 marks, one mark is worth about **three minutes**.

1. **Read everything first** (3 minutes). Mark the easy questions.
2. **Multiple choice**: about one minute each. No answer after one minute? Mark it and go on.
3. **One command** tasks: underline the file names, the words "append", "overwrite" and "only errors", and the exact output format.
4. **Scripts**: write the skeleton first. In Assignment 3, every part of a script has its own marks. So write all the parts you know, even if one part is missing.
5. **Last 5 minutes**: check spaces, quotes and file names.

Do not leave an empty answer.`,
      callout: { tone: "tip", text: "Practice with a clock: do one of the practice exams on this site in one sitting, then read the explanations of the answers you missed." },
    },
  ],
  visual: {
    kind: "pipeline",
    setup: sh`printf 'Rula,Milk,4,12\nIhab,Bread,2,5\nRula,Eggs,1,18\nNizar,Milk,2,12\nIhab,Cheese,1,30\nRula,Milk,4,12\nMaysa,Bread,6,5\n' > sales.csv
printf '09:01 ok till1\n09:05 fail till2\n09:07 ok till2\n09:12 FAIL till2\n09:20 fail till3\n09:31 ok till1\n' > till.log`,
    examples: [
      { label: "Count matching rows", cmd: "grep 'Milk' sales.csv | wc -l" },
      { label: "Each customer once", cmd: "cut -d, -f1 sales.csv | sort | uniq" },
      { label: "The two highest prices", cmd: "sort -t, -k4,4nr sales.csv | head -n 2 | cut -d, -f2,4" },
      { label: "Rows per product, most first", cmd: "cut -d, -f2 sales.csv | sort | uniq -c | sort -rn" },
      { label: "Which till fails most?", cmd: "grep -i 'fail' till.log | awk '{print $3}' | sort | uniq -c | sort -rn | head -n 1" },
      { label: "Exam level: total per row, no duplicates", cmd: "awk -F, '$3 >= 2 {print $1\",\"$3*$4}' sales.csv | sort | uniq | sort -t, -k2,2nr | tr 'a-z' 'A-Z'" },
    ],
  },
  visualIntro: "`sales.csv` has the columns customer, product, quantity and price. Before you show the next stage, say what the command will change: the number of lines, the columns or the order.",
  session: {
    title: "One afternoon at the bakery",
    intro: "Wafa runs a bakery and gives you a file with orders. In one session you organize the files, protect them, answer questions with pipelines and write a script for the daily report. Every lab appears at least once.",
    setup: sh`printf 'Areej,cake,3\nBasel,bread,10\nAreej,cookies,12\nHani,cake,1\nBasel,bread,10\nSuha,cake,5\n' > orders.txt`,
    steps: [
      { cmd: "mkdir -p bakery/data bakery/reports && mv orders.txt bakery/data/ && cd bakery", note: "`-p` creates the parents too. `mv` moves the file. Every step runs only if the step before it succeeded." },
      { cmd: "ls -R", note: "`-R` lists the subdirectories too. Check the structure before you continue." },
      { cmd: "chmod 640 data/orders.txt && stat -c '%A %a %n' data/orders.txt", note: "The owner reads and writes, the group reads, others have nothing. `stat` proves it." },
      { cmd: "sort data/orders.txt | uniq > data/clean.txt", note: "Basel's order is in the file two times. `sort` puts equal lines next to each other, and `uniq` keeps one." },
      { cmd: "wc -l data/orders.txt data/clean.txt", note: "Six lines before, five lines after. The original file did not change." },
      { cmd: "awk -F, '$2 == \"cake\" {print $3, $1}' data/clean.txt | sort -nr", note: "Select the cake orders, print quantity and name, then put the highest number first." },
      { cmd: "ls data/clean.txt data/2025.txt > reports/check.txt 2>&1", note: "One name is wrong on purpose. Nothing appears on the screen, because output and error both go to the file." },
      { cmd: "cat reports/check.txt", note: "The error message and the normal output are both here." },
      {
        cmd: sh`cat > report.sh <<'EOF'
#!/usr/bin/env bash
# Use: report.sh FILE PRODUCT...
file="$1"
if [ ! -f "$file" ]; then
  echo "Missing: $file"
  exit 1
fi
shift
for product in "$@"; do
  n=$(grep -c ",$product," "$file")
  echo "$product: $n orders"
done
EOF`,
        note: "An argument, a test, an exit status and a loop. `shift` removes the first argument, so `\"$@\"` contains only the products. `grep -c` counts the matching lines.",
      },
      { cmd: "chmod 700 report.sh && ./report.sh data/clean.txt cake bread pizza", note: "700 lets only the owner read, change and run it. There is no pizza, so the count is 0." },
      { cmd: "./report.sh data/old.txt cake; echo \"Status: $?\"", note: "The file does not exist. The script says so and ends with status 1." },
      { cmd: "./report.sh data/clean.txt cake bread | tee reports/daily.txt", note: "`tee` shows the report **and** saves it." },
      { cmd: "date >> reports/daily.txt", note: "`>>` adds the date to the end. With `>` the report would be lost." },
      { cmd: "find . -type f", note: "The final check: all files are in the right place." },
    ],
    activity: [
      "Work in pairs. Close all notes. For every step, say the goal in one sentence, for example \"remove duplicates\", and write your own command before you look.",
      "Compare your command with the one in the session. Different is fine, if the result is the same.",
      "Predict the output of the `awk` step on paper. Who has the highest number of cakes?",
      "Break one thing on purpose: change a permission, a path or a space in the script. The other person finds it with `ls -l`, `bash -n` or `bash -x`.",
      "Each pair writes one exam question about this bakery, with an exact file name and output format. Exchange the questions with another pair and solve them.",
      "Make a list of the three topics that took you the longest. Open their labs on this site and do the drills there.",
    ],
  },
  mistakes: [
    { problem: "`ls: cannot access 'data': No such file or directory`", reason: "You are in a different directory than you think.", fix: "Run `pwd` and `ls`. Then use `cd` or write the correct path." },
    { problem: "The report file is empty after `sort names.txt > names.txt`", reason: "The shell empties the file before `sort` reads it.", fix: "Write to a new file, then rename it with `mv`." },
    { problem: "`bash: ./summary.sh: Permission denied`", reason: "The script has no execute permission.", fix: "`chmod u+x summary.sh`, or `chmod 700 summary.sh` if the task says so." },
    { problem: "The error message is still on the screen after `> all.txt`", reason: "`>` catches only standard output.", fix: "Use `> all.txt 2>&1`, or `2> errors.txt` for the errors alone." },
    { problem: "`sort` puts 100 before 20", reason: "Without `-n`, `sort` compares character by character.", fix: "Use `sort -n`, or `sort -t, -k3,3n` for column 3." },
    { problem: "`uniq` leaves the same line two times", reason: "`uniq` compares only neighbors.", fix: "Sort first: `sort file | uniq`." },
    { problem: "`grep` finds nothing, but the word is in the file", reason: "Upper and lower case are different, or there is a typing error.", fix: "Use `grep -i` and look at the file with `cat`." },
    { problem: "The command is right, but the answer gets no marks", reason: "The file name, the directory or the format is not the one in the task.", fix: "Read the task again after you write the command. Compare name, place and format." },
  ],
  drills: [
    {
      task: "Create the directory path `project/src/tests` in **one command**. `project` does not exist yet.",
      answer: "mkdir -p project/src/tests",
      also: ["mkdir -p ~/project/src/tests", "mkdir project project/src project/src/tests"],
      why: "`-p` creates all missing parent directories.",
    },
    {
      task: "Copy the directory `photos` with everything inside it to a new directory `photos_backup`.",
      setup: "mkdir -p photos/trip; echo a > photos/one.jpg; echo b > photos/trip/two.jpg",
      answer: "cp -r photos photos_backup",
      also: ["cp -R photos photos_backup"],
      why: "`cp` copies a directory only with `-r`.",
    },
    {
      task: "Set the permissions of `salary.txt` with **numbers**: the owner can read and write, the group can only read, others have no permissions.",
      setup: "echo 'secret' > salary.txt",
      answer: "chmod 640 salary.txt",
      also: ["chmod 0640 salary.txt"],
      must: [{ pattern: "\\b0?[0-7]{3}\\b", message: "Use a number with three digits." }],
      why: "Owner 4 + 2 = 6, group 4, others 0.",
    },
    {
      task: "Use **letters** in one `chmod` command: add execute for the owner **and** remove write from the group of `deploy.sh`.",
      setup: "echo 'echo ok' > deploy.sh; chmod 664 deploy.sh",
      answer: "chmod u+x,g-w deploy.sh",
      also: ["chmod g-w,u+x deploy.sh"],
      must: [{ pattern: "[ugo][+-][rwx]", message: "Use letters such as `u+x`." }],
      why: "A comma separates two changes. There is no space after the comma.",
    },
    {
      task: "Create a **symbolic link** named `latest` that points to `report_may.txt`.",
      setup: "echo 'May' > report_may.txt",
      answer: "ln -s report_may.txt latest",
      why: "`ln -s` target first, link name second. Without `-s` you get a hard link.",
    },
    {
      task: "List all regular files under the current directory (also in subdirectories) whose names end in `.log`. Use `find`.",
      setup: "mkdir -p srv/a srv/b.log; cd srv; touch a/web.log top.log a/web.txt",
      answer: "find . -type f -name '*.log'",
      also: [`find . -name "*.log" -type f`, "find -type f -name '*.log'"],
      must: [{ pattern: "\\bfind\\b", message: "Use `find`." }],
      why: "`-type f` leaves out the directory `b.log`. The quotes keep the `*` for `find`.",
    },
    {
      task: "Run `ls ready.txt later.txt` and save the normal output **and** the error message in `both.txt`. Nothing may appear on the screen.",
      setup: "touch ready.txt",
      answer: "ls ready.txt later.txt > both.txt 2>&1",
      also: ["ls ready.txt later.txt &> both.txt"],
      why: "First `>` connects standard output to the file, then `2>&1` sends the errors to the same place.",
    },
    {
      task: "Show the lines of `door.log` that do **not** contain `open`, on the screen, and **append** the same lines to `problems.txt` in one pipeline.",
      setup: sh`printf 'gate1 open\ngate2 stuck\ngate3 open\ngate4 broken\n' > door.log; echo 'old: gate9' > problems.txt`,
      answer: "grep -v 'open' door.log | tee -a problems.txt",
      also: ["grep -v open < door.log | tee -a problems.txt"],
      must: [{ pattern: "\\|\\s*tee", message: "Use a pipe and `tee`." }],
      why: "`-v` turns the search around. `tee` shows and saves, and `-a` keeps the old line.",
    },
    {
      task: "`players.csv` has the columns name, team, points. Print the rows sorted by **points, highest first**.",
      setup: sh`printf 'Adam,Blue,9\nJana,Red,120\nMalek,Blue,45\nSirin,Red,87\n' > players.csv`,
      answer: "sort -t, -k3,3nr players.csv",
      also: ["sort -t ',' -k3 -nr players.csv", "cat players.csv | sort -t, -k3,3nr"],
      why: "`-t,` sets the separator, `-k3,3` chooses the column, `n` compares numbers and `r` reverses the order.",
    },
    {
      task: "`players.csv` has the columns name, team, points. Print **name and points with a space between them**, only for players of the team `Red`.",
      setup: sh`printf 'Adam,Blue,9\nJana,Red,120\nMalek,Blue,45\nSirin,Red,87\nRed,Blue,3\n' > players.csv`,
      answer: `awk -F, '$2 == "Red" {print $1, $3}' players.csv`,
      also: [`cat players.csv | awk -F, '$2=="Red"{print $1" "$3}'`],
      why: "One player has the name Red. `awk` tests only column 2, so this row is not printed. `grep 'Red'` would print it.",
    },
    {
      task: "`words.txt` has one word per line. In one pipeline: change everything to **lowercase**, sort, remove duplicates and save the result in `unique.txt`.",
      setup: sh`printf 'Olive\nfig\nOLIVE\nDate\nFig\n' > words.txt`,
      answer: "tr '[:upper:]' '[:lower:]' < words.txt | sort | uniq > unique.txt",
      also: ["cat words.txt | tr 'A-Z' 'a-z' | sort -u > unique.txt"],
      why: "`Olive` and `OLIVE` are equal only after `tr`. So `tr` comes before `sort` and `uniq`.",
    },
    {
      task: "Print the content of `menu.txt` with **every** `tea` replaced by `coffee`. Do not change the file.",
      setup: sh`printf 'tea with mint, black tea\nmilk tea\n' > menu.txt`,
      answer: "sed 's/tea/coffee/g' menu.txt",
      also: ["cat menu.txt | sed 's/tea/coffee/g'"],
      why: "Without `g`, `sed` replaces only the first match on each line. Without `-i`, the file stays the same.",
    },
    {
      task: "`count.sh` is not executable yet. In one line with `&&`: give the owner execute permission, run it **directly** with the argument `books`, and save its output in `out.txt`.",
      setup: sh`mkdir books; touch books/a books/b; printf '#!/usr/bin/env bash\necho "$1: $(ls "$1" | wc -l)"\n' > count.sh`,
      answer: "chmod u+x count.sh && ./count.sh books > out.txt",
      also: ["chmod 744 count.sh && ./count.sh books > out.txt"],
      must: [{ pattern: "&&\\s*\\./count\\.sh", message: "Run it directly after `&&`, with `./`." }],
      why: "The argument comes after the script name. `>` saves only the output of the second command, and `chmod` prints nothing.",
    },
    {
      task: "Write a `for` loop in one line: for every `.sh` file in the current directory, give the **owner** execute permission.",
      setup: "mkdir tools; cd tools; touch start.sh stop.sh notes.md",
      answer: `for f in *.sh; do chmod u+x "$f"; done`,
      also: ["for f in *.sh; do chmod 744 $f; done"],
      must: [{ pattern: "\\bfor\\b[^]*\\bdone\\b", message: "Use a `for` loop." }],
      why: "`*.sh` gives the list, and `notes.md` is not in it.",
    },
  ],
  check: {
    question: "You need the names (column 1) of all rows where the city (column 3) is `Jenin`. Some **names** also contain the word Jenin. Which command is correct?",
    options: ["`grep 'Jenin' people.csv | cut -d, -f1`", "`awk -F, '$3 == \"Jenin\" {print $1}' people.csv`", "`cut -d, -f1,3 people.csv | grep 'Jenin'`", "`sed 's/Jenin/$1/' people.csv`"],
    answer: 1,
    explanation: "Only `awk` tests one **column**. `grep` looks at the whole line, so it also finds names that contain Jenin.",
  },
  labs: [
    {
      id: "unix-14-lab1",
      title: "The reception desk of a clinic",
      scenario: `The clinic saved its visits in \`~/incoming/visits.csv\`. The columns are number, patient, department and minutes. Organize the file and prepare three small reports. Use the terminal only, no script.`,
      setup: sh`mkdir incoming
printf '1,Wael,Dental,30\n2,Abeer,Eyes,15\n3,Nour,Dental,100\n4,Ghassan,Heart,45\n5,Dental Lab Co,Eyes,5\n6,Batool,Dental,20\n7,Abeer,Heart,60\n' > incoming/visits.csv
touch incoming/old1.tmp incoming/old2.tmp`,
      tasks: [
        { text: "Create the directory `~/clinic` with two directories inside: `data` and `reports`.", check: "[ -d clinic/data ] && [ -d clinic/reports ]" },
        { text: "Move `visits.csv` to `~/clinic/data`, and delete the two `.tmp` files in `~/incoming`.", check: sh`[ "$(wc -l < clinic/data/visits.csv)" -eq 7 ] && [ ! -e incoming/visits.csv ] && [ ! -e incoming/old1.tmp ] && [ ! -e incoming/old2.tmp ]` },
        { text: "Set the mode of `visits.csv` to `640` and the mode of the directory `reports` to `750`.", check: sh`[ "$(stat -c %a clinic/data/visits.csv)" = 640 ] && [ "$(stat -c %a clinic/reports)" = 750 ]` },
        { text: "Save the names of the patients in the **department** `Dental` in `reports/dental.txt`, in alphabetical order, one name on each line.", check: sh`[ "$(cat clinic/reports/dental.txt)" = "$(printf 'Batool\nNour\nWael')" ]` },
        { text: "Save every department name **once** in `reports/departments.txt`, in alphabetical order.", check: sh`[ "$(cat clinic/reports/departments.txt)" = "$(printf 'Dental\nEyes\nHeart')" ]` },
        { text: "Save the two complete rows with the **most minutes** in `reports/longest.txt`, the longest visit first.", check: sh`[ "$(cat clinic/reports/longest.txt)" = "$(printf '3,Nour,Dental,100\n7,Abeer,Heart,60')" ]` },
        { text: "Create a symbolic link `~/reports` that leads to `~/clinic/reports`.", check: sh`[ -L reports ] && [ -d reports/ ] && [ "$(readlink -f reports)" = /home/student/clinic/reports ]` },
      ],
      hints: [
        "One patient has the word Dental in the **name**. Which tool can test only column 3?",
        "Departments: take the column, then sort, then remove the duplicates.",
        "Sorting by minutes needs a separator, a column number, numeric order and reverse order. Then keep two lines.",
        "Run every pipeline without `>` first. Save it when the screen shows the right lines.",
      ],
      solution: sh`mkdir -p ~/clinic/data ~/clinic/reports
mv ~/incoming/visits.csv ~/clinic/data/
rm ~/incoming/*.tmp
cd ~/clinic
chmod 640 data/visits.csv
chmod 750 reports
awk -F, '$3 == "Dental" {print $2}' data/visits.csv | sort > reports/dental.txt
cut -d, -f3 data/visits.csv | sort | uniq > reports/departments.txt
sort -t, -k4,4nr data/visits.csv | head -n 2 > reports/longest.txt
ln -s ~/clinic/reports ~/reports`,
    },
    {
      id: "unix-14-lab2",
      title: "Status report for the network team",
      scenario: `The network team checks its devices every hour. The results are in \`~/network/north.log\` and \`~/network/south.log\`. Every line has a time, a device and a state: \`UP\`, \`SLOW\` or \`DOWN\`.

Write \`status.sh\` in \`~/network\`. For \`./status.sh north.log\` it prints:

\`--- north.log ---\`

\`UP: 3\`

\`SLOW: 1\`

\`DOWN: 2\`

\`Call the technician\``,
      setup: sh`mkdir network
printf '08:00 router1 UP\n08:00 switch1 DOWN\n09:00 router1 UP\n09:00 switch1 DOWN\n10:00 router1 SLOW\n10:00 switch1 UP\n' > network/north.log
printf '08:00 router2 UP\n08:00 switch2 UP\n09:00 router2 SLOW\n09:00 switch2 UP\n' > network/south.log`,
      script: {
        file: "network/status.sh",
        starter: `#!/usr/bin/env bash
# Use: status.sh LOGFILE

# 1. A function title that prints: --- TEXT ---
#    TEXT is the first argument of the function

# 2. If the first argument of the script is not a regular file:
#    print: No log file: NAME    and stop with exit status 1

# 3. Call title with the name of the file

# 4. Loop over the states UP, SLOW and DOWN.
#    Print for each state: STATE: NUMBER OF LINES

# 5. If there is at least one line with DOWN: print Call the technician
#    Otherwise: print All good
`,
        solution: `#!/usr/bin/env bash
# Use: status.sh LOGFILE
title() {
  echo "--- $1 ---"
}

log="$1"
if [ ! -f "$log" ]; then
  echo "No log file: $log"
  exit 1
fi

title "$log"
for state in UP SLOW DOWN; do
  n=$(grep "$state" "$log" | wc -l)
  echo "$state: $n"
done

if grep -q "DOWN" "$log"; then
  echo "Call the technician"
else
  echo "All good"
fi
`,
      },
      tasks: [
        { text: "For a file that does not exist, the script prints `No log file: ` and the name, and ends with status 1.", check: sh`cd network; o=$(bash status.sh west.log 2>&1); [ $? -eq 1 ] && echo "$o" | grep -q 'No log file: west.log'` },
        { text: "The first line is the title with the file name.", check: sh`cd network; [ "$(bash status.sh south.log 2>/dev/null | head -n 1)" = "--- south.log ---" ]` },
        {
          text: "The script counts the three states. It works for any log file, not only for `north.log`.",
          check: sh`cd network; c() { bash status.sh "$1" 2>/dev/null | grep -E '^(UP|SLOW|DOWN): *[0-9]+ *$' | tr -d ' ' | tr '\n' ' '; }
printf '1 a DOWN\n2 a DOWN\n3 a DOWN\n4 a UP\n' > extra.log
[ "$(c north.log)" = "UP:3 SLOW:1 DOWN:2 " ] && [ "$(c south.log)" = "UP:3 SLOW:1 DOWN:0 " ] && [ "$(c extra.log)" = "UP:1 SLOW:0 DOWN:3 " ]`,
        },
        { text: "The last line is `Call the technician` or `All good`, and it is right for both files.", check: sh`cd network; [ "$(bash status.sh north.log 2>/dev/null | tail -n 1)" = "Call the technician" ] && [ "$(bash status.sh south.log 2>/dev/null | tail -n 1)" = "All good" ]` },
        { text: "Only the owner has permissions on the script, and the owner has all three. Use the number.", check: sh`[ "$(stat -c %a network/status.sh)" = 700 ]` },
        { text: "Run the script for both files, first `north.log`, then `south.log`. Save both reports in `~/network/report.txt`.", check: sh`cd network; [ "$(grep -n -- '---' report.txt | cut -d: -f1 | tr '\n' ' ')" = "1 6 " ] && [ "$(head -n 1 report.txt)" = "--- north.log ---" ] && [ "$(tail -n 1 report.txt)" = "All good" ]` },
        { text: "Save all lines with the state `DOWN` from `north.log`, **with their line numbers**, in `~/network/down.txt`.", check: sh`[ "$(cat network/down.txt)" = "$(printf '2:08:00 switch1 DOWN\n4:09:00 switch1 DOWN')" ]` },
      ],
      hints: [
        "Write the skeleton first: function, test with `exit`, call, loop, last `if`.",
        "`$( )` around a pipeline with `wc -l` gives you the number for one state.",
        "`grep -q` prints nothing. Its exit status can stand directly after `if`, without `[ ]`.",
        "The second report must not delete the first one. Which redirection adds to the end?",
      ],
      solution: "cd ~/network\nchmod 700 status.sh\n./status.sh north.log > report.txt\n./status.sh south.log >> report.txt\ngrep -n 'DOWN' north.log > down.txt",
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "`run.sh` has mode 750. A user who is in the **group** of the file types `./run.sh`. What happens?",
      options: ["It fails, because only the owner can run it", "It runs, and this user can also change the file", "It runs, but this user cannot change the file", "It runs only if this user writes `sudo`"],
      answer: 2,
      explanation: "The group has 5 = 4 + 1: read and execute, but no write.",
    },
    {
      kind: "mcq",
      prompt: "What does this command leave in `out.txt`?",
      code: "ls nothing.txt > out.txt",
      lang: "text",
      options: ["The error message of `ls`", "Nothing, the file is empty", "The name `nothing.txt`", "There is no file `out.txt`"],
      answer: 1,
      explanation: "The shell creates `out.txt` before `ls` starts. `ls` writes only an error, and errors go to the screen, not to `>`.",
    },
    {
      kind: "mcq",
      prompt: "`cities.txt` contains the lines Yatta, Tubas, Yatta. You run `uniq cities.txt`. How many lines appear?",
      options: ["One line, only Tubas", "Two lines, sorted by name", "Two lines, in the old order", "Three lines, nothing is removed"],
      answer: 3,
      explanation: "`uniq` removes only **neighboring** duplicates. Tubas is between the two equal lines. `sort cities.txt | uniq` prints two lines.",
    },
    {
      kind: "mcq",
      prompt: "`b.txt` is a hard link to `a.txt`, and `c.txt` is a symbolic link to `a.txt`. You run `rm a.txt`. Which command still shows the text?",
      options: ["`cat b.txt` only", "`cat c.txt` only", "Both commands", "Neither command"],
      answer: 0,
      explanation: "The hard link is a second name for the same inode, so the data stays. The symbolic link stores only the path `a.txt`, and this path is gone.",
    },
    {
      kind: "tf",
      prompt: "`cat names.txt | sort > sorted.txt` changes the order of the lines in `names.txt`.",
      answer: false,
      explanation: "`cat` and `sort` only read. The sorted lines go to `sorted.txt`, and `names.txt` stays the same.",
    },
    {
      kind: "short",
      prompt: "Describe a workflow that takes a log file, keeps only the lines with `timeout` (any case), sorts them, shows them and saves them. Write the command and explain every part.",
      modelAnswer: "`grep -i 'timeout' app.log | sort | tee timeouts.txt`. `grep -i` selects the lines and ignores upper and lower case. The pipe sends them to `sort`, which puts them in order. `tee` shows the result on the screen and saves it in `timeouts.txt`.",
      rubric: ["`grep -i` selects the lines in any case", "A pipe connects the output of one command to the input of the next", "`sort` orders the lines", "`tee` shows **and** saves the result"],
    },
    {
      kind: "trace",
      prompt: "What is the exact output of this script?",
      code: sh`#!/usr/bin/env bash
printf 'pen,4\nbag,40\ncap,15\n' > shop.csv
sort -t, -k2,2nr shop.csv | head -n 2 | cut -d, -f1
total=0
for p in $(cut -d, -f2 shop.csv); do
  [ "$p" -gt 10 ] && total=$((total + p))
done
echo "Sum: $total"`,
      answer: "bag\ncap\nSum: 55",
      explanation: "The prices 40 and 15 are the two highest, so `bag` and `cap` appear. The loop adds only the prices over 10: 40 + 15 = 55.",
    },
    {
      kind: "bugfix",
      prompt: "The script should print each color once. It prints four lines. What is the mistake?",
      buggyCode: sh`#!/usr/bin/env bash
printf 'red\nblue\nred\ngreen\n' > colors.txt
uniq colors.txt | sort`,
      fixedCode: sh`#!/usr/bin/env bash
printf 'red\nblue\nred\ngreen\n' > colors.txt
sort colors.txt | uniq`,
      options: ["`uniq` needs the option `-c` to remove lines", "`sort` must come before `uniq`", "`printf` writes only the last color to the file", "`colors.txt` must be read with `<`"],
      answer: 1,
      explanation: "`uniq` sees `red`, `blue`, `red`: the two equal lines are not neighbors. After `sort` they are.",
    },
  ],
};

export default lesson;
