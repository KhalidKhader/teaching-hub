import type { UnixLesson } from "../../types/content";

/** Scripts and terminal text: backslashes stay as they are. */
const sh = String.raw;

const lesson: UnixLesson = {
  id: "unix-13",
  number: 13,
  tag: "Lab 13",
  part: "final",
  title: "Conditions, Loops and Functions",
  subtitle: "if, file tests, arguments, case, for, while, functions, exit status and debugging",
  weeks: "Week 14",
  clos: { official: ["CSLO5"], practiced: ["CSLO4"] },
  objectives: [
    "Make decisions with `if`, `elif` and `else`, and choose the right **test operator**.",
    "Check files and directories with `-e`, `-f` and `-d`.",
    "Use the **arguments** `$1`, `$2`, `$#` and `\"$@\"`.",
    "Select an action with `case`.",
    "Repeat commands with `for` and `while`.",
    "Define and call **functions**.",
    "Use the **exit status** with `$?`, `&&`, `||` and `exit`, and find errors with `bash -n` and `bash -x`.",
  ],
  concepts: [
    {
      title: "`if`: run commands only when a test succeeds",
      body: `The parts always come in this order: \`if\` test, \`; then\`, commands, \`else\`, commands, \`fi\`.

- \`[ ... ]\` is a **command** that tests something. So it needs a space after \`[\` and a space before \`]\`.
- \`elif\` adds one more test. Bash takes the **first** branch that is true and skips the rest.
- \`else\` and \`elif\` are optional. \`fi\` is not.`,
      code: sh`$ level=35
$ if [ "$level" -ge 80 ]; then
>   echo "Battery is full enough"
> elif [ "$level" -ge 20 ]; then
>   echo "Battery is OK"
> else
>   echo "Charge now"
> fi
Battery is OK`,
      lang: "text",
      callout: { tone: "tip", text: "Read `fi` as `if` backwards. In the same way, `case` ends with `esac`. Loops end with `done`." },
    },
    {
      title: "How do I choose the operator?",
      body: `First ask: do I compare **numbers**, **text** or **files**?

| Question | Numbers | Text |
| --- | --- | --- |
| equal | \`-eq\` | \`=\` |
| not equal | \`-ne\` | \`!=\` |
| greater, greater or equal | \`-gt\`, \`-ge\` | |
| less, less or equal | \`-lt\`, \`-le\` | |
| empty | | \`-z\` |

Read the letters: **g**reater, **l**ess, **e**qual, **t**han. "At least 50" is \`-ge 50\`. "More than 50" is \`-gt 50\`.`,
      code: sh`$ seats=0
$ day="Friday"
$ if [ "$seats" -eq 0 ]; then echo "Full"; fi
Full
$ if [ "$day" = "Friday" ]; then echo "Closed"; fi
Closed`,
      lang: "text",
      callout: { tone: "warn", text: "Never write `>` or `<` inside `[ ]`. There they are redirections: `[ \"$x\" > 10 ]` creates a file named `10` and compares nothing." },
    },
    {
      title: "Ask about files",
      body: `| Test | True when the path |
| --- | --- |
| \`-e\` | exists (any type) |
| \`-f\` | is a regular file |
| \`-d\` | is a directory |
| \`-r\` \`-w\` \`-x\` | can be read, written, executed by you |

- Will you read it with \`cat\` or \`grep\`? Test with \`-f\`.
- Will you enter it or list it? Test with \`-d\`.
- \`!\` turns a test around: \`[ ! -f list.txt ]\` is true when there is no such file.`,
      code: sh`$ ls -F
menu.txt  photos/
$ if [ -f photos ]; then echo "file"; else echo "not a file"; fi
not a file
$ if [ -d photos ]; then echo "directory"; fi
directory
$ if [ ! -e old.txt ]; then echo "old.txt is missing"; fi
old.txt is missing`,
      lang: "text",
      setup: "mkdir cafe; cd cafe; touch menu.txt; mkdir photos",
    },
    {
      title: "Arguments: give values when you start the script",
      body: `\`read\` asks **during** the run. Arguments come **with** the command, so no person has to wait and type.

| Variable | Contains |
| --- | --- |
| \`$0\` | the name used to start the script |
| \`$1\`, \`$2\` | the first and the second argument |
| \`$#\` | how many arguments there are |
| \`"$@"\` | all arguments, one by one |

A missing argument is simply **empty**. So check \`$#\` first.`,
      code: sh`$ cat room.sh
#!/usr/bin/env bash
echo "Script: $0"
echo "Room $1, teacher: $2."
echo "Arguments: $#"
$ bash room.sh B12 "Dr. Amal"
Script: room.sh
Room B12, teacher: Dr. Amal.
Arguments: 2
$ bash room.sh B12
Script: room.sh
Room B12, teacher: .
Arguments: 1`,
      lang: "text",
      setup: sh`printf '#!/usr/bin/env bash\necho "Script: $0"\necho "Room $1, teacher: $2."\necho "Arguments: $#"\n' > room.sh`,
    },
    {
      title: "`case`: one value, many choices",
      body: `\`case\` compares **one** value with patterns from top to bottom. It runs the first branch that matches.

- \`fri|sat)\` means \`fri\` **or** \`sat\`.
- \`9[0-9])\` means 90 to 99. \`*.txt)\` means every text that ends in \`.txt\`.
- \`*)\` matches everything else. Put it **last**.
- Every branch ends with \`;;\`. The structure ends with \`esac\`.`,
      code: sh`#!/usr/bin/env bash
# Use: bash open.sh DAY
case "$1" in
  fri|sat) echo "Closed" ;;
  thu)     echo "Open until 14:00" ;;
  *)       echo "Open until 16:00" ;;
esac`,
      lang: "bash",
      callout: { tone: "tip", text: "Use `case` for a list of fixed values, like a menu or a mode. Use `if` for ranges, like \"more than 50\", and for file tests." },
    },
    {
      title: "`for`: once for every item",
      body: `Use \`for\` when you **have the list**: words, files or arguments. The variable gets the next item in every round.

- \`*.txt\` becomes the list of all matching files, in alphabetical order.
- \`"$dir"/*.txt\` finds the files in another directory. The \`*\` must stay **outside** the quotes.
- \`for item in "$@"\` goes through all arguments.`,
      code: sh`$ for color in red green; do
>   echo "Paint it $color"
> done
Paint it red
Paint it green
$ dir="poems"
$ for file in "$dir"/*.txt; do
>   echo "$file has $(wc -l < "$file") lines"
> done
poems/rain.txt has 2 lines
poems/sea.txt has 3 lines`,
      lang: "text",
      setup: sh`mkdir poems; printf 'a\nb\n' > poems/rain.txt; printf 'a\nb\nc\n' > poems/sea.txt; touch poems/cover.png`,
      callout: { tone: "warn", text: "If no file matches, the loop runs **once** with the text `*.txt` itself. A test `[ -f \"$file\" ]` inside the loop protects you." },
    },
    {
      title: "`while`: as long as the test is true",
      body: `Bash tests **before** every round. A loop with a counter has three parts:

1. **Start**: \`n=3\` before the loop.
2. **Test**: \`[ "$n" -gt 0 ]\`.
3. **Change**: \`n=$((n - 1))\` inside the loop.

If you forget part 3, the test stays true and the loop never ends. Press **Ctrl + C** to stop it.`,
      code: sh`$ n=3
$ while [ "$n" -gt 0 ]; do
>   echo "Start in $n"
>   n=$((n - 1))
> done
Start in 3
Start in 2
Start in 1
$ echo "n is now $n"
n is now 0`,
      lang: "text",
      callout: { tone: "tip", text: "After the loop, the counter has the first value that made the test **false**. Exam questions like to ask for this value." },
    },
    {
      title: "How do I choose the structure?",
      body: `| The task says | Use |
| --- | --- |
| "if the file exists", "at least 50", "otherwise" | \`if\` |
| "mode is \`list\`, \`count\` or something else" | \`case\` |
| "for every file", "for each name" | \`for\` |
| "from 1 to 5", "until the user types exit" | \`while\` |
| "use the same lines again" | a function |

The skeletons to remember:

- \`if [ ... ]; then ... else ... fi\`
- \`case "$x" in a) ... ;; *) ... ;; esac\`
- \`for x in ...; do ... done\`
- \`while [ ... ]; do ... done\``,
      callout: { tone: "tip", text: "Write the start **and** the end of a structure first (`if`, `then`, `fi`). Then fill in the middle. You will not forget the end." },
    },
    {
      title: "Functions: your own small command",
      body: `A function gives a name to a group of commands.

1. **Define** it: \`name() { ... }\`. Nothing runs yet.
2. **Call** it: write only its name, without \`( )\`.

The definition must come before the call. A function can get arguments too. **Inside** the function, \`$1\` is the first argument of the function, not of the script.`,
      code: sh`$ cat menu.sh
#!/usr/bin/env bash
show() {
  printf '* %s: %d shekels\n' "$1" "$2"
}
show "Falafel" 5
show "Mint tea" 4
$ bash menu.sh
* Falafel: 5 shekels
* Mint tea: 4 shekels`,
      lang: "text",
      setup: sh`printf '#!/usr/bin/env bash\nshow() {\n  printf \x27* %%s: %%d shekels\\n\x27 "$1" "$2"\n}\nshow "Falafel" 5\nshow "Mint tea" 4\n' > menu.sh`,
    },
    {
      title: "Exit status: did it work?",
      body: `Every command leaves a number. **0 means success.** Every other number means a problem. \`$?\` contains the number of the **last** command.

- \`A && B\`: run B only if A **succeeded**.
- \`A || B\`: run B only if A **failed**.
- \`exit 1\` stops the whole script and leaves the status 1.

\`grep\` leaves 0 when it finds a line and 1 when it finds none. \`grep -q\` prints nothing, so it is made for tests.`,
      code: sh`$ grep -q "Lama" guests.txt
$ echo $?
0
$ grep -q "Fadi" guests.txt
$ echo $?
1
$ [ -f guests.txt ] && echo "Ready" || echo "Missing"
Ready
$ [ -d backup ] || mkdir backup`,
      lang: "text",
      setup: sh`printf 'Lama\nSamir\n' > guests.txt`,
      callout: { tone: "warn", text: "Read `$?` **immediately**. The next command, even `echo`, changes it. Save it first: `status=$?`." },
    },
    {
      title: "How to read a syntax error",
      body: `Bash reports the line where it **noticed** the problem. The mistake is often **above** this line.

| Message | Usual reason |
| --- | --- |
| \`unexpected end of file\` | \`fi\`, \`done\`, \`esac\` or \`}\` is missing |
| \`near unexpected token 'fi'\` | \`then\` is missing |
| \`near unexpected token 'done'\` | \`do\` is missing |
| \`[5: command not found\` | no space after \`[\` |
| \`[: missing ']'\` | no space before \`]\` |
| \`unary operator expected\` | an empty variable without quotes |`,
      code: sh`$ cat -n door.sh
     1	#!/usr/bin/env bash
     2	people=12
     3	if [ "$people" -gt 10 ]
     4	  echo "The room is full"
     5	fi
$ bash door.sh
door.sh: line 5: syntax error near unexpected token ${"`"}fi'
door.sh: line 5: ${"`"}fi'`,
      lang: "text",
      setup: sh`printf '#!/usr/bin/env bash\npeople=12\nif [ "$people" -gt 10 ]\n  echo "The room is full"\nfi\n' > door.sh`,
      callout: { tone: "info", text: "Line 5 is correct here. Bash was still waiting for `then`, and line 3 has no `; then`." },
    },
    {
      title: "`bash -n` and `bash -x`: two debugging helpers",
      body: `- \`bash -n file\` only **checks the grammar**. It runs nothing. No output means: no syntax error.
- \`bash -x file\` runs the script and **shows every command** with a \`+\` before it, after Bash has put in the values.

Use \`-n\` when Bash reports a syntax error. Use \`-x\` when the script runs, but the result is wrong.`,
      code: sh`$ cat tax.sh
#!/usr/bin/env bash
price=200
if [ "$price" -lt 100 ]; then
  echo "No tax"
fi
echo "Done"
$ bash -n tax.sh
$ bash -x tax.sh
+ price=200
+ '[' 200 -lt 100 ']'
+ echo Done
Done`,
      lang: "text",
      setup: sh`printf '#!/usr/bin/env bash\nprice=200\nif [ "$price" -lt 100 ]; then\n  echo "No tax"\nfi\necho "Done"\n' > tax.sh`,
      callout: { tone: "tip", text: "In the `-x` output you see `200 -lt 100`. The test is false, so the message is skipped. Now you know that the operator is the mistake." },
    },
  ],
  visual: {
    kind: "script",
    examples: [
      {
        label: "if, elif, else",
        code: sh`#!/usr/bin/env bash
speed=95
if [ "$speed" -le 80 ]; then
  fine=0
elif [ "$speed" -le 100 ]; then
  fine=150
else
  fine=500
fi
echo "Speed $speed, fine $fine"`,
      },
      {
        label: "for with a counter",
        code: sh`#!/usr/bin/env bash
long=0
for word in ant elephant cat crocodile; do
  size=$(printf '%s' "$word" | wc -c)
  if [ "$size" -gt 5 ]; then
    long=$((long + 1))
    echo "$word is long"
  fi
done
echo "Long words: $long"`,
      },
      {
        label: "while adds up",
        code: sh`#!/usr/bin/env bash
n=1
sum=0
while [ "$n" -le 4 ]; do
  sum=$((sum + n))
  echo "n=$n sum=$sum"
  n=$((n + 1))
done
echo "End: n=$n sum=$sum"`,
      },
      {
        label: "case with arguments",
        code: sh`#!/usr/bin/env bash
if [ "$#" -ne 3 ]; then
  echo "Usage: $0 NUMBER OPERATION NUMBER"
  exit 1
fi
case "$2" in
  plus)  result=$(($1 + $3)) ;;
  minus) result=$(($1 - $3)) ;;
  *)     echo "Unknown: $2"; exit 2 ;;
esac
echo "Result: $result"`,
        args: ["20", "minus", "6"],
      },
      {
        label: "A function in a loop",
        code: sh`#!/usr/bin/env bash
check() {
  if [ -d "$1" ]; then
    echo "$1: directory"
  elif [ -f "$1" ]; then
    echo "$1: file"
  else
    echo "$1: missing"
  fi
}
for path in "$@"; do
  check "$path"
done`,
        setup: "mkdir music; touch song.txt",
        args: ["music", "song.txt", "video.mp4"],
      },
    ],
  },
  visualIntro: "Step through each script. At every test, say \"true\" or \"false\" and which line comes next. In the loops, write down the values of the variables for every round.",
  session: {
    title: "A small backup helper",
    intro: "Nidal copies important files to a `backup` directory by hand and sometimes forgets one. You write a script for this. The first version has two problems, and you find both.",
    setup: "mkdir rescue; cd rescue",
    steps: [
      { cmd: "printf 'Rent 900\\n' > budget.txt; printf 'Day 1: Jericho\\n' > plan.txt; mkdir photos", note: "Two files and one directory to work with." },
      {
        cmd: sh`cat > myscript.sh <<'EOF'
#!/usr/bin/env bash
# Copies one file to the directory backup
if [ -f "$1" ]; then
  cp "$1" backup/
  echo "Saved: $1"
else
  echo "Not a file: $1"
EOF`,
        note: "The first version gets one file name as `$1`. Something is missing at the end. Do you see it?",
      },
      { cmd: "bash -n myscript.sh", note: "`unexpected end of file`: Bash waited for the end of a structure. Here `fi` is missing. The line number is **after** the last line." },
      { cmd: "echo 'fi' >> myscript.sh && bash -n myscript.sh", note: "Add the missing `fi` and check again. No output means that the grammar is correct." },
      { cmd: "bash myscript.sh budget.txt", note: "`cp` fails, because there is no directory `backup`. But the script still says `Saved`. This message is a lie, and nobody would notice the missing copy." },
      {
        cmd: sh`cat > myscript.sh <<'EOF'
#!/usr/bin/env bash
# Copies files to the directory backup
save() {
  cp "$1" backup/ && echo "Saved: $1"
}
if [ "$#" -eq 0 ]; then
  echo "Usage: $0 FILE..."
  exit 1
fi
[ -d backup ] || mkdir backup
for item in "$@"; do
  if [ -f "$item" ]; then
    save "$item"
  else
    echo "Skipped: $item"
  fi
done
EOF`,
        note: "Version two. `&&` prints `Saved` only when `cp` succeeds. `||` creates the directory only when it is missing. The loop goes through all arguments.",
      },
      { cmd: "bash myscript.sh", note: "No arguments, so `$#` is 0. The script explains how to use it and stops." },
      { cmd: "echo $?", note: "The status is 1, because of `exit 1`. Other scripts can see that something went wrong." },
      { cmd: "bash myscript.sh budget.txt plan.txt photos", note: "Three rounds. `photos` is a directory, so `-f` is false and the `else` branch runs." },
      { cmd: "ls backup", note: "Check the result. Do not trust the message alone." },
      { cmd: "bash -x myscript.sh plan.txt", note: "Every line with `+` is a command with its real values. Find the test, the call of the function and the `cp` inside it." },
      { cmd: "chmod u+x myscript.sh && ./myscript.sh *.txt", note: "The shell replaces `*.txt` with both file names **before** the script starts. The script gets two arguments." },
    ],
    activity: [
      "Work in pairs. Cover the outputs. For every step, one person says what will appear, then you run it.",
      "Before the step with `photos`: which branch runs for each of the three arguments? Write it down, then check.",
      "Delete the `$` in `\"$item\"` in the `-f` test. What happens, and is there an error message? Use `bash -x` to see why.",
      "Add a counter `n`. After the loop, the script must print `Files saved: 2`. Where does `n=0` go, and where does `n=$((n + 1))` go?",
      "Add a `case` before the loop: if `$1` is `help`, print one line of help and exit with status 0.",
      "One pair shows its script on the projector. The others say which status `echo $?` prints for no argument, for one file and for `help`.",
    ],
  },
  mistakes: [
    { problem: "`[5: command not found`", reason: "There is no space after `[`: `if [$x -gt 3 ]`.", fix: "Write a space on both sides: `if [ \"$x\" -gt 3 ]`." },
    { problem: "`syntax error: unexpected end of file`", reason: "A structure has no end: `fi`, `done`, `esac` or `}` is missing.", fix: "Count the starts and the ends. Check with `bash -n file`." },
    { problem: "`[: abc: integer expression expected`", reason: "`-eq`, `-gt` and the others compare whole numbers only.", fix: "Use `=` or `!=` for text, or give a number." },
    { problem: "`[: -gt: unary operator expected`", reason: "The variable is empty and has no quotes, so the left side is missing.", fix: "Quote the variable and check `$#` before you use `$1`." },
    { problem: "The `while` loop never stops", reason: "The variable in the test does not change inside the loop.", fix: "Press Ctrl + C. Then add a line like `n=$((n + 1))` before `done`." },
    { problem: "`[ \"$x\" > 10 ]` is always true, and a file named `10` appears", reason: "`>` is output redirection, not a comparison.", fix: "Use `-gt`." },
    { problem: "`syntax error near unexpected token ')'` in a `case`", reason: "The branch **above** this line has no `;;`.", fix: "End every branch with `;;`." },
    { problem: "The function does nothing", reason: "It was defined, but never called.", fix: "Write the function name on its own line, after the definition." },
  ],
  drills: [
    {
      task: "Run the script `badge.sh` through Bash with **two** arguments: the name `Huda Salem` (one argument) and the number `3`.",
      setup: sh`printf '#!/usr/bin/env bash\necho "Name: $1"\necho "Floor: $2"\necho "Arguments: $#"\n' > badge.sh`,
      answer: `bash badge.sh "Huda Salem" 3`,
      also: ["bash badge.sh 'Huda Salem' 3", "bash badge.sh Huda\\ Salem 3"],
      why: "The quotes keep the two words together as `$1`. Without them, `$2` is `Salem` and `$#` is 3.",
    },
    {
      task: "Search for `mona` in `users.txt` with `grep -q`, and then print the **exit status** of `grep`. Write both commands in one line, separated by `;`.",
      setup: sh`printf 'sami\nmona\nzaid\n' > users.txt`,
      answer: "grep -q mona users.txt; echo $?",
      also: [`grep -q "mona" users.txt; echo "$?"`, "grep -q '^mona$' users.txt; echo $?"],
      must: [
        { pattern: "\\$\\?", message: "Print the exit status with `$?`." },
        { pattern: "grep\\s+.*-\\w*q", message: "Use `grep -q`." },
      ],
      why: "`$?` is the status of the last command. `grep` found the word, so it is 0.",
    },
    {
      task: "In **one line** with `&&` and `||`: if `config.txt` is a regular file, print `Ready`. Otherwise print `Missing`.",
      setup: "touch config.txt",
      answer: `[ -f config.txt ] && echo "Ready" || echo "Missing"`,
      also: [`[ -f "config.txt" ] && echo Ready || echo Missing`, `test -f config.txt && echo "Ready" || echo "Missing"`],
      must: [
        { pattern: "-f\\s", message: "Test for a regular file with `-f`." },
        { pattern: "&&[^]*\\|\\|", message: "Use `&&` for the success and `||` for the failure." },
      ],
      why: "`-f` is true, so the command after `&&` runs. The command after `||` runs only after a failure.",
    },
    {
      task: "Create the directory `archive` only if it does **not** exist yet. Use a test with `-d` and the operator `||`.",
      answer: "[ -d archive ] || mkdir archive",
      also: ["test -d archive || mkdir archive", `[ -d "archive" ] || mkdir "archive"`],
      must: [
        { pattern: "-d\\s", message: "Test for a directory with `-d`." },
        { pattern: "\\|\\|", message: "Use `||`." },
      ],
      why: "`||` runs `mkdir` only when the test fails, so when there is no such directory.",
    },
    {
      task: "The variable `temp` already contains a number. Write an `if` with `else` in one line: if `temp` is **at least 30**, print `Hot`, otherwise print `Fine`.",
      setup: "temp=30",
      answer: `if [ "$temp" -ge 30 ]; then echo "Hot"; else echo "Fine"; fi`,
      also: [`if [ $temp -ge 30 ]; then echo Hot; else echo Fine; fi`, `if [ "$temp" -lt 30 ]; then echo "Fine"; else echo "Hot"; fi`],
      must: [
        { pattern: "\\bif\\b[^]*\\bfi\\b", message: "Use `if ... fi`." },
        { pattern: "\\$\\{?temp|\\(\\(\\s*temp", message: "Test the variable `$temp`." },
      ],
      why: "\"At least\" includes 30, so the operator is `-ge`. With `-gt` the output would be `Fine`.",
    },
    {
      task: "Use a `for` loop in one line to create three directories: `week1`, `week2` and `week3`.",
      answer: `for d in week1 week2 week3; do mkdir "$d"; done`,
      also: ["for d in week1 week2 week3; do mkdir $d; done", `for n in 1 2 3; do mkdir "week$n"; done`],
      must: [{ pattern: "\\bfor\\b[^]*\\bdone\\b", message: "Use a `for` loop." }],
      why: "The variable gets one name in every round, and `mkdir` runs three times.",
    },
    {
      task: "Use a `for` loop with a **wildcard** in one line. For every file that ends in `.conf` in the current directory, print `Found: ` and the file name.",
      setup: "mkdir app; cd app; touch db.conf web.conf readme.txt",
      answer: `for f in *.conf; do echo "Found: $f"; done`,
      also: [`for file in *.conf; do printf 'Found: %s\\n' "$file"; done`, "for f in *.conf; do echo Found: $f; done"],
      must: [{ pattern: "\\bfor\\b[^]*\\*", message: "Use a `for` loop with a wildcard." }],
      why: "The shell replaces `*.conf` with the matching names. `readme.txt` does not match.",
    },
    {
      task: "The variable `n` already has the value `1`. Use a `while` loop in one line to print the numbers from 1 to 4, one number on each line. Change `n` inside the loop.",
      setup: "n=1",
      answer: `while [ "$n" -le 4 ]; do echo "$n"; n=$((n + 1)); done`,
      also: ["while [ $n -lt 5 ]; do echo $n; n=$((n+1)); done", "while [ $n -le 4 ]; do echo $n; ((n++)); done"],
      must: [{ pattern: "\\bwhile\\b[^]*\\bdone\\b", message: "Use a `while` loop." }],
      why: "The start value is given. The test is `-le 4`, and `n=$((n + 1))` changes the value. Without the change, the loop never ends.",
    },
    {
      task: "The variable `choice` already has a value. Write a `case` in one line: for `y` or `Y` print `Accepted`, for everything else print `Rejected`.",
      setup: "choice=Y",
      answer: `case "$choice" in y|Y) echo "Accepted" ;; *) echo "Rejected" ;; esac`,
      also: ["case $choice in [yY]) echo Accepted;; *) echo Rejected;; esac", `case "$choice" in y) echo Accepted ;; Y) echo Accepted ;; *) echo Rejected ;; esac`],
      must: [{ pattern: "\\bcase\\b[^]*\\*\\s*\\)[^]*\\besac\\b", message: "Use `case ... esac` with a `*)` branch." }],
      why: "`y|Y)` matches both letters. `*)` is the last branch and matches every other value.",
    },
    {
      task: "In one line, define a function named `hello` that prints `Hello, ` and its **first argument**. Then call it with the argument `Tala`.",
      answer: `hello() { echo "Hello, $1"; }; hello Tala`,
      also: [`hello() { printf 'Hello, %s\\n' "$1"; }; hello "Tala"`, `function hello { echo "Hello, $1"; }; hello Tala`],
      must: [
        { pattern: "hello\\s*\\(\\s*\\)|function\\s+hello", message: "Define the function: `hello() { ... }`." },
        { pattern: "\\$\\{?1", message: "Use the first argument, `$1`." },
      ],
      why: "In one line, the last command before `}` needs a `;`. The call uses the name without `( )`.",
    },
    {
      task: "Check the script `night.sh` for **syntax errors** without running it.",
      setup: sh`printf '#!/usr/bin/env bash\nhour=22\nif [ "$hour" -gt 20 ]; then\n  echo "Night mode"\n  touch night.log\n' > night.sh`,
      answer: "bash -n night.sh",
      also: ["bash -n ./night.sh"],
      must: [{ pattern: "bash\\s+-n", message: "Use the option of `bash` that only checks the syntax." }],
      why: "`-n` reads the script but runs nothing. The message `unexpected end of file` shows that `fi` is missing.",
    },
    {
      task: "Run the script `copy.sh` through Bash and **trace** it: Bash must show every command before it runs. Save **only the trace** (it goes to standard error) in `trace.txt`.",
      setup: sh`printf '#!/usr/bin/env bash\nn=2\necho "Copies: $((n * 3))"\n' > copy.sh`,
      answer: "bash -x copy.sh 2> trace.txt",
      also: ["bash -x ./copy.sh 2>trace.txt"],
      why: "`-x` turns on the trace. The trace lines go to standard error, so `2>` catches them. The normal output stays on the screen.",
    },
    {
      task: "`verify.sh` ends with its own exit status. Run it through Bash and save its **exit status** (only the number) in `status.txt`. Write one line. The output of the script may appear on the screen.",
      setup: sh`printf '#!/usr/bin/env bash\necho "Checking"\nexit 3\n' > verify.sh`,
      answer: "bash verify.sh; echo $? > status.txt",
      also: [`bash verify.sh; echo "$?" > status.txt`, "bash verify.sh; status=$?; echo $status > status.txt"],
      must: [{ pattern: "\\$\\?", message: "Use `$?`." }],
      why: "`exit 3` ends the script with status 3. `$?` must come directly after the script, before any other command.",
    },
    {
      task: "In one line: search `stock.txt` for `sugar` and **ignore upper and lower case**. `grep` must print nothing. If the word is there, print `In stock`, otherwise print `Sold out`.",
      setup: sh`printf 'Rice 20\nSUGAR 4\nSalt 9\n' > stock.txt`,
      answer: `grep -qi "sugar" stock.txt && echo "In stock" || echo "Sold out"`,
      also: [`if grep -iq sugar stock.txt; then echo "In stock"; else echo "Sold out"; fi`, `grep -i sugar stock.txt > /dev/null && echo "In stock" || echo "Sold out"`],
      must: [{ pattern: "grep[^]*stock\\.txt", message: "Use `grep` on `stock.txt`." }],
      why: "`-q` is quiet and `-i` ignores the case. The exit status of `grep` decides which message appears.",
    },
  ],
  check: {
    question: "`backup.sh` contains `if [ -f \"$1\" ]`. You run `bash backup.sh Documents`, and `Documents` is a directory. What is the result of the test?",
    options: ["True, because the path exists", "An error, because `-f` needs a file", "False, because it is not a regular file", "True, because directories are files in Linux"],
    answer: 2,
    explanation: "`-f` is true only for a **regular file**. For a directory it is false, without an error message. `-d` tests for a directory, and `-e` tests only that the path exists.",
  },
  labs: [
    {
      id: "unix-13-lab1",
      title: "Ticket prices for the museum",
      scenario: `A museum needs a script that tells the price of one ticket. Write \`ticket.sh\` in \`~/museum\` (the directory exists). It gets **two arguments**, the age and the day:

\`bash ticket.sh 30 fri\`

| Age | Price |
| --- | --- |
| under 12 | 10 |
| 12 to 59 | 20 |
| 60 and more | 15 |

The days are \`sun mon tue wed thu fri sat\`. On \`fri\` and \`sat\` every ticket costs **5 more**. The output is one line, for example \`Price: 25\`.`,
      setup: "mkdir museum",
      script: {
        file: "museum/ticket.sh",
        starter: `#!/usr/bin/env bash
# Use: ticket.sh AGE DAY

# 1. If the number of arguments is not 2: print a line that starts with Usage
#    and stop with exit status 1

# 2. Choose the price from the age (if, elif, else)

# 3. case for the day:
#    fri or sat     -> add 5 to the price
#    other weekdays -> nothing to add
#    anything else  -> print: Unknown day: DAY   and stop with status 2

# 4. Print: Price: NUMBER
`,
        solution: `#!/usr/bin/env bash
# Use: ticket.sh AGE DAY
if [ "$#" -ne 2 ]; then
  echo "Usage: ticket.sh AGE DAY"
  exit 1
fi
age="$1"
day="$2"

if [ "$age" -lt 12 ]; then
  price=10
elif [ "$age" -lt 60 ]; then
  price=20
else
  price=15
fi

case "$day" in
  fri|sat) price=$((price + 5)) ;;
  sun|mon|tue|wed|thu) ;;
  *) echo "Unknown day: $day"; exit 2 ;;
esac

echo "Price: $price"
`,
      },
      tasks: [
        {
          text: "With a wrong number of arguments, the script prints a line that starts with `Usage` and ends with status 1.",
          check: sh`a=$(bash museum/ticket.sh 2>&1); s=$?; b=$(bash museum/ticket.sh 20 2>&1); t=$?; c=$(bash museum/ticket.sh 20 sun x 2>&1); u=$?
[ "$s$t$u" = 111 ] && echo "$a" | grep -qi '^usage' && echo "$b" | grep -qi '^usage' && echo "$c" | grep -qi '^usage'`,
        },
        {
          text: "From `sun` to `thu` the price depends only on the age: 10, 20 or 15. Test the ages 11, 12, 59 and 60.",
          check: sh`p() { bash museum/ticket.sh "$1" "$2" 2>/dev/null | grep -Eq "^Price: $3 *$"; }
p 11 sun 10 && p 12 mon 20 && p 59 tue 20 && p 60 wed 15 && p 4 thu 10`,
        },
        { text: "On `fri` and `sat` the ticket costs 5 more.", check: sh`p() { bash museum/ticket.sh "$1" "$2" 2>/dev/null | grep -Eq "^Price: $3 *$"; }
p 11 fri 15 && p 30 sat 25 && p 80 fri 20` },
        { text: "For any other day, the script prints `Unknown day: ` and the word, prints no price and ends with status 2.", check: sh`o=$(bash museum/ticket.sh 30 holiday 2>&1); s=$?; [ "$s" -eq 2 ] && echo "$o" | grep -q 'Unknown day: holiday' && ! echo "$o" | grep -q 'Price'` },
        { text: "The owner can run the script directly.", check: sh`[ -x museum/ticket.sh ] && ./museum/ticket.sh 30 sun 2>/dev/null | grep -q 'Price: 20'` },
        { text: "Save the output for age 65 on `sat` in `~/museum/price.txt`.", check: sh`[ "$(cat museum/price.txt)" = "Price: 20" ]` },
      ],
      hints: [
        "`$#` is the number of arguments. \"Not equal\" for numbers is `-ne`.",
        "`elif` runs only if the first test was false. So you do not have to test \"12 or more\" again.",
        "One branch of `case` can match several values: `a|b|c)`. A branch may also be empty, but it still needs `;;`.",
        "A script can stop at any place with `exit` and a number.",
      ],
      solution: "cd ~/museum\nchmod u+x ticket.sh\n./ticket.sh 65 sat > price.txt",
    },
    {
      id: "unix-13-lab2",
      title: "Find the empty homework files",
      scenario: `Two teams handed in text files in \`~/homework/team1\` and \`~/homework/team2\`. Some files are **empty**. Write \`count.sh\` in \`~/homework\`. It gets a directory as its first argument.

For \`bash count.sh team1\` it prints:

\`team1/intro.txt: 3 lines\`

\`team1/plan.txt: 0 lines\`

\`Empty files: 1\`

Be careful: one file name in \`team2\` has a space.`,
      setup: sh`mkdir -p homework/team1 homework/team2; cd homework
printf 'a\nb\nc\n' > team1/intro.txt; touch team1/plan.txt; printf 'x\n' > team1/photo.png
printf 'a\nb\n' > "team2/my part.txt"; touch team2/end.txt team2/start.txt; printf 'q\n' > team2/quiz.txt
cd ..`,
      script: {
        file: "homework/count.sh",
        starter: `#!/usr/bin/env bash
# Use: count.sh DIRECTORY

# 1. Define a function named show. It gets a file name as its argument $1
#    and prints: NAME: N lines

# 2. If the first argument of the script is not a directory:
#    print: Not a directory: NAME    and stop with exit status 1

# 3. Loop over all .txt files in the directory.
#    Call show for every file. Count the files with 0 lines.

# 4. Print: Empty files: NUMBER
`,
        solution: `#!/usr/bin/env bash
# Use: count.sh DIRECTORY
show() {
  echo "$1: $(wc -l < "$1") lines"
}

dir="$1"
if [ ! -d "$dir" ]; then
  echo "Not a directory: $dir"
  exit 1
fi

empty=0
for file in "$dir"/*.txt; do
  show "$file"
  lines=$(wc -l < "$file")
  if [ "$lines" -eq 0 ]; then
    empty=$((empty + 1))
  fi
done
echo "Empty files: $empty"
`,
      },
      tasks: [
        { text: "If the argument is not a directory, the script prints `Not a directory: ` and the name, and ends with status 1.", check: sh`cd homework; o=$(bash count.sh team9 2>&1); s=$?; bash count.sh team1/intro.txt > /dev/null 2>&1; t=$?; [ "$s$t" = 11 ] && echo "$o" | grep -q 'Not a directory: team9'` },
        { text: "A function named `show` is defined and called.", check: sh`bash -n homework/count.sh && grep -Eq '^[[:space:]]*(function[[:space:]]+show|show[[:space:]]*\(\))' homework/count.sh && grep -Ev '^[[:space:]]*(#|function|show[[:space:]]*\()' homework/count.sh | grep -Eq '(^|[[:space:];&])show[[:space:]]'` },
        { text: "The script prints one line for every `.txt` file, with the number of lines.", check: sh`cd homework; o=$(bash count.sh team1 2>/dev/null); echo "$o" | grep -Eq 'team1/intro\.txt: 3 lines' && echo "$o" | grep -Eq 'team1/plan\.txt: 0 lines' && ! echo "$o" | grep -q png` },
        { text: "It works for file names with a space.", check: sh`cd homework; bash count.sh team2 2>/dev/null | grep -q 'team2/my part\.txt: 2 lines'` },
        { text: "The last line shows how many files are empty. The number is right for both teams.", check: sh`cd homework; bash count.sh team1 2>/dev/null | tail -n 1 | grep -Eq '^Empty files: 1 *$' && bash count.sh team2 2>/dev/null | tail -n 1 | grep -Eq '^Empty files: 2 *$'` },
        { text: "Save the reports of both teams in one file `~/homework/all.txt`: first `team1`, then `team2`.", check: sh`cd homework; [ "$(grep -n 'Empty files: ' all.txt | cut -d: -f1 | tr '\n' ' ')" = "3 8 " ] && head -n 1 all.txt | grep -q 'team1/intro.txt: 3' && tail -n 1 all.txt | grep -q 'Empty files: 2'` },
      ],
      hints: [
        "`!` before a test turns it around: \"is **not** a directory\".",
        "`wc -l < \"$1\"` prints only the number. Put it in `$( )` to use it in a text or a test.",
        "A counter needs a start value **before** the loop and one line that adds 1 inside the loop.",
        "For the last task, run the script two times. One run overwrites, the other run appends.",
      ],
      solution: "cd ~/homework\nchmod u+x count.sh\n./count.sh team1 > all.txt\n./count.sh team2 >> all.txt",
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "`mark` is 50. Which test is **false**?",
      options: ["`[ \"$mark\" -ge 50 ]`", "`[ \"$mark\" -le 50 ]`", "`[ \"$mark\" -gt 50 ]`", "`[ \"$mark\" -ne 60 ]`"],
      answer: 2,
      explanation: "`-gt` means greater than, and 50 is not greater than 50. `-ge` and `-le` include the equal value.",
    },
    {
      kind: "mcq",
      prompt: "What does `bash box.sh` print when you start it **without** arguments?",
      code: `#!/usr/bin/env bash
if [ "$#" -lt 1 ]; then
  echo "No box"
  exit 4
fi
echo "Box $1"
echo "End"`,
      lang: "bash",
      options: ["`No box` only", "`No box` and `End`", "`No box`, `Box` and `End`", "`Box` and `End`"],
      answer: 0,
      explanation: "`$#` is 0, so the test is true. `exit 4` stops the **whole script**, and no later line runs. The exit status is 4.",
    },
    {
      kind: "mcq",
      prompt: "Bash prints this message. What do you check first?",
      code: "list.sh: line 9: syntax error: unexpected end of file",
      lang: "text",
      options: ["The execute permission of `list.sh`", "If a `fi`, `done` or `esac` is missing", "If the file `list.sh` is empty", "The spelling of the command in line 9"],
      answer: 1,
      explanation: "Bash reached the end while a structure was still open. The missing word belongs somewhere above line 9.",
    },
    {
      kind: "mcq",
      prompt: "You want to print the name of every `.csv` file in a directory. Which structure fits best?",
      options: ["`case`, because every name is different", "`while` with a counter from 1 to 10", "`if` with the test `-f`", "`for` with the wildcard `*.csv`"],
      answer: 3,
      explanation: "The wildcard gives you the list of files, and `for` goes through a list. You do not have to know how many files there are.",
    },
    {
      kind: "tf",
      prompt: "In `A && B || C`, the command `C` runs when `A` fails.",
      answer: true,
      explanation: "If `A` fails, `&&` skips `B`, and `||` runs `C`. (`C` also runs if `A` succeeds but `B` fails.)",
    },
    {
      kind: "short",
      prompt: "What is the difference between `for` and `while`? Give one example task for each. What must you write inside a `while` loop with a counter, and why?",
      modelAnswer: "`for` goes through a list, for example all `.txt` files in a directory. `while` repeats as long as a test is true, for example to count from 1 to 5. Inside a `while` loop with a counter you must change the counter, for example `n=$((n + 1))`. Without this line, the test never becomes false and the loop never ends.",
      rubric: ["`for` goes through the items of a list", "`while` repeats as long as the condition is true", "One suitable example for each", "The counter must change, otherwise the loop never ends"],
    },
    {
      kind: "trace",
      prompt: "What is the exact output of this script?",
      code: sh`#!/usr/bin/env bash
line() {
  echo "$1-$2"
}
n=6
while [ "$n" -gt 1 ]; do
  line "$n" a
  n=$((n / 2))
done
[ -f nothing.txt ] || line end "$n"`,
      answer: "6-a\n3-a\nend-1",
      explanation: "`n` is 6, then 3, then 1. The test `1 -gt 1` is false, so the loop ends. The file does not exist, so `||` runs the function with `end` and 1.",
    },
    {
      kind: "bugfix",
      prompt: "The script should print `Weekend` for `sat`. It prints `Work day`. What is the mistake?",
      buggyCode: `#!/usr/bin/env bash
day="sat"
case "$day" in
  *)       echo "Work day" ;;
  fri|sat) echo "Weekend" ;;
esac`,
      fixedCode: `#!/usr/bin/env bash
day="sat"
case "$day" in
  fri|sat) echo "Weekend" ;;
  *)       echo "Work day" ;;
esac`,
      options: ["`case` cannot compare text, only numbers", "`fri|sat` is a pipe between two commands", "The variable must be written without quotes", "`*)` matches everything, so it must be last"],
      answer: 3,
      explanation: "`case` takes the first branch that matches. `*)` matches every value, so no branch after it can run.",
    },
  ],
};

export default lesson;
