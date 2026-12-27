import type { UnixLesson } from "../../types/content";

/** Scripts and terminal text: backslashes stay as they are. */
const sh = String.raw;

const lesson: UnixLesson = {
  id: "unix-12",
  number: 12,
  tag: "Lab 12",
  part: "final",
  title: "Shell Scripting Basics",
  subtitle: "Shebang, output, variables, quotes, input and integer arithmetic",
  weeks: "Week 13",
  clos: { official: ["CSLO5"], practiced: ["CSLO3", "CSLO4"] },
  objectives: [
    "Explain what a script is and what the **shebang** line does.",
    "Create a script, give it execute permission and run it in **two ways**.",
    "Print text with `echo` and formatted text with `printf`.",
    "Store values in **variables** and choose the right **quotes**.",
    "Read input from the user with `read -r -p`.",
    "Calculate with integers in `$(( ))`.",
  ],
  concepts: [
    {
      title: "A script is a list of commands in a file",
      body: `You type the same five commands every day. Put them in a text file, and Bash runs them for you **from top to bottom**. This file is a **shell script**.

A script has three kinds of lines:

- Line 1 is the **shebang** \`#!/usr/bin/env bash\`. It says which program must run the file.
- Lines that start with \`#\` are **comments**. They are for people. Bash skips them.
- All other lines are normal commands, the same ones you type in the terminal.

The name usually ends in \`.sh\`. This helps people. Linux does not need it.`,
      code: sh`#!/usr/bin/env bash
# Shows who is working and where
echo "User:"
whoami
echo "Folder:"
pwd`,
      lang: "bash",
      callout: { tone: "warn", text: "The shebang must be the **first line**, and `#!` must be the first two characters. An empty line above it makes it a normal comment." },
    },
    {
      title: "Create it, allow it, run it",
      body: `Three steps for every script:

1. **Create** the file with \`nano\` or with \`cat > file <<'EOF'\`.
2. **Allow** running it: \`chmod u+x file\`.
3. **Run** it: \`./file\`.

A file that you create this way has no execute permission yet. If you forget step 2, you get \`Permission denied\`.`,
      code: sh`$ cat > welcome.sh <<'EOF'
> #!/usr/bin/env bash
> echo "Welcome to the lab"
> EOF
$ ./welcome.sh
bash: ./welcome.sh: Permission denied
$ chmod u+x welcome.sh
$ ./welcome.sh
Welcome to the lab`,
      lang: "text",
    },
    {
      title: "How do I choose: `bash file` or `./file`?",
      body: `Both run the script. They need different things.

| | \`bash file.sh\` | \`./file.sh\` |
| --- | --- | --- |
| Execute permission | not needed | **needed** |
| Shebang | not used | chooses the program |
| Good for | a quick test | a finished script |

Why \`./\`? The shell looks for commands only in the directories of \`PATH\`. Your current directory is not in this list. \`./\` means "the file in **this** directory".`,
      code: sh`$ welcome.sh
welcome.sh: command not found
$ ./welcome.sh
Welcome to the lab
$ bash welcome.sh
Welcome to the lab`,
      lang: "text",
      setup: sh`printf '#!/usr/bin/env bash\necho "Welcome to the lab"\n' > welcome.sh; chmod u+x welcome.sh`,
      callout: { tone: "tip", text: "Exam words: \"make it executable and run it **directly**\" means `chmod u+x file.sh` and then `./file.sh`. Do not write `bash file.sh` there." },
    },
    {
      title: "`echo` or `printf`?",
      body: `\`echo\` prints its text and then starts a new line. \`printf\` prints a **format**. It fills the places in the format with the values that follow.

| In the format | Meaning |
| --- | --- |
| \`%s\` | put a text here |
| \`%d\` | put an integer here |
| \`\\n\` | start a new line |

Use \`echo\` for a simple message. Use \`printf\` when the output has a fixed form with several values.`,
      code: sh`$ echo "Printer is ready"
Printer is ready
$ printf 'Room: %s\nSeats: %d\n' "B204" 30
Room: B204
Seats: 30
$ printf '%s has %d books\n' "Lina" 3
Lina has 3 books`,
      lang: "text",
      callout: { tone: "warn", text: "`printf` does **not** add a new line at the end. Without `\\n`, the next prompt appears on the same line." },
    },
    {
      title: "Variables: a name for a value",
      body: `- **Set** it without \`$\` and **without spaces**: \`city="Jenin"\`
- **Use** it with \`$\`: \`echo "$city"\`

With spaces, Bash thinks that the first word is a command, and that \`=\` and the value are its arguments.

A variable that was never set is **empty**. Bash gives no error, so check your spelling.`,
      code: sh`$ city="Jenin"
$ echo "I live in $city"
I live in Jenin
$ city = "Nablus"
city: command not found
$ echo "I live in $ctiy"
I live in`,
      lang: "text",
      callout: { tone: "tip", text: "Remember: **no `$` and no spaces when you set, `$` when you use.** This one rule fixes most first scripts." },
    },
    {
      title: "How do I choose the quotes?",
      body: `| Write | Bash does | Use it for |
| --- | --- | --- |
| \`"$x"\` | replaces \`$x\`, keeps the spaces | **almost always** |
| \`'$x'\` | changes nothing | text with a real \`$\`, formats of \`printf\` |
| \`$x\` | replaces \`$x\`, then **splits** it at the spaces | avoid it |

Without quotes, one value with a space becomes two arguments. Then \`touch\`, \`cat\` or \`rm\` works on the wrong files.`,
      code: sh`$ file="my notes.txt"
$ echo "Open $file"
Open my notes.txt
$ echo 'Open $file'
Open $file
$ touch $file
$ ls
my  notes.txt`,
      lang: "text",
      setup: "mkdir quotes; cd quotes",
      callout: { tone: "warn", text: "Look at the last output: `touch $file` made **two** files, `my` and `notes.txt`. Write `touch \"$file\"`." },
    },
    {
      title: "`$name` or `${name}`?",
      body: `Both give the value. You need the braces when a letter, a digit or \`_\` comes directly after the name. Without them Bash reads a **longer name**.

- \`"$name.txt"\` works, because a dot cannot be part of a name.
- \`"$name_old"\` asks for a variable called \`name_old\`. It is empty.
- \`"${"${name}"}_old"\` is right.`,
      code: `$ name="report"
$ echo "$name.txt"
report.txt
$ echo "$name_old.txt"
.txt
$ echo "\${name}_old.txt"
report_old.txt`,
      lang: "text",
    },
    {
      title: "`read`: ask the user",
      body: `\`read\` waits for one line from the keyboard and puts it in a variable.

- \`-p "text"\` shows a question, the **prompt**.
- \`-r\` keeps every backslash \`\\\` as it is. Always use it.
- Write the variable name **without** \`$\`, because \`read\` sets it.

The user types \`Yousef\` after the first question and \`3\` after the second one:`,
      code: sh`$ cat order.sh
#!/usr/bin/env bash
read -r -p "Your name: " name
read -r -p "How many copies? " copies
echo "$name wants $copies copies"
$ bash order.sh
Your name: Yousef
How many copies? 3
Yousef wants 3 copies`,
      lang: "text",
      fragment: true,
      callout: { tone: "tip", text: "Leave a space at the end of the prompt text. Otherwise the answer sticks to the question: `Your name:Yousef`." },
    },
    {
      title: "Test a script without typing",
      body: `\`read\` takes its line from **standard input**. So a file or a pipe can answer the questions. This uses the redirection from Lab 10.

- One line for each \`read\`, in the same order.
- The prompt text does not appear, because the input is not the keyboard.

This is a quick way to test the same script many times.`,
      code: sh`$ printf 'Yousef\n3\n' | bash order.sh
Yousef wants 3 copies
$ cat answers.txt
Dana
12
$ bash order.sh < answers.txt
Dana wants 12 copies`,
      lang: "text",
      setup: sh`printf '#!/usr/bin/env bash\nread -r -p "Your name: " name\nread -r -p "How many copies? " copies\necho "$name wants $copies copies"\n' > order.sh; printf 'Dana\n12\n' > answers.txt`,
    },
    {
      title: "Integer arithmetic with `$(( ))`",
      body: `Bash calculates only inside \`$(( ))\`. Outside, \`5 + 3\` is just text.

| Operator | \`17 ? 5\` gives |
| --- | --- |
| \`+\` \`-\` \`*\` | 22, 12, 85 |
| \`/\` integer division | 3 |
| \`%\` remainder | 2 |

- There are **no decimals**: \`$((7 / 2))\` is 3.
- Inside \`$(( ))\` you may leave out the \`$\` of a variable.
- \`*\` and \`/\` come before \`+\` and \`-\`. Use \`( )\` to change the order.`,
      code: sh`$ price=12
$ qty=4
$ echo "$price * $qty"
12 * 4
$ echo "$((price * qty))"
48
$ total=$((price * qty + 5))
$ echo "Total: $total"
Total: 53`,
      lang: "text",
      callout: { tone: "tip", text: "For a percentage, multiply first: `$((total * 15 / 100))`. With `15 / 100` first you get 0, because the division drops the decimals." },
    },
    {
      title: "Save the output of a command: `$( )`",
      body: `Single brackets run a **command** and give you its output. Double brackets calculate.

- \`today=$(date +%F)\` stores the date.
- \`count=$((count + 1))\` stores a number.

The commands from Labs 10 and 11 now work inside your scripts. \`wc -l < file\` prints only the number, because \`wc\` does not know the file name.

This is a small extra to the lab text. It makes scripts much shorter.`,
      code: sh`$ me=$(whoami)
$ lines=$(wc -l < staff.txt)
$ echo "$me counted $lines people"
student counted 3 people`,
      lang: "text",
      setup: sh`printf 'Rami\nAya\nTariq\n' > staff.txt`,
    },
    {
      title: "When it fails: read the message",
      body: `A message has three parts: the **script**, the **line number** and the **reason**. Go to this line first.

| Message | Look for |
| --- | --- |
| \`total: command not found\` | spaces around \`=\` |
| \`Permission denied\` | missing \`chmod u+x\` |
| \`unexpected EOF while looking for matching\` | a quote that is not closed |
| \`value too great for base\` | letters in a number, or a number like \`08\` |

Bash continues after many errors. So fix the **first** message first, then run again.`,
      code: sh`$ cat bill.sh
#!/usr/bin/env bash
total = 45
echo "Total: $total"
$ bash bill.sh
bill.sh: line 2: total: command not found
Total:`,
      lang: "text",
      setup: sh`printf '#!/usr/bin/env bash\ntotal = 45\necho "Total: $total"\n' > bill.sh`,
    },
  ],
  visual: {
    kind: "script",
    examples: [
      {
        label: "Values change",
        code: sh`#!/usr/bin/env bash
seats=30
echo "Free seats: $seats"
seats=$((seats - 4))
echo "Free seats: $seats"
seats=$((seats - 1))
echo "Free seats: $seats"`,
      },
      {
        label: "A copy is not a link",
        code: sh`#!/usr/bin/env bash
a="tea"
b="$a"
a="coffee"
echo "a is $a"
echo "b is $b"
# swap the two values
temp="$a"
a="$b"
b="$temp"
echo "a is $a, b is $b"`,
      },
      {
        label: "/ and % work together",
        code: sh`#!/usr/bin/env bash
eggs=100
box=12
full=$((eggs / box))
left=$((eggs % box))
printf 'Full boxes: %d\n' "$full"
printf 'Eggs left: %d\n' "$left"
check=$((full * box + left))
echo "Check: $check"`,
      },
      {
        label: "Input from the user",
        code: sh`#!/usr/bin/env bash
read -r -p "Product: " product
read -r -p "Price: " price
old="$price"
price=$((price - price * 20 / 100))
echo "$product: $old before, $price now"`,
        input: "School bag\n80\n",
      },
      {
        label: "Quotes decide",
        code: sh`#!/usr/bin/env bash
hall="Main Hall"
echo "Go to $hall"
echo 'Go to $hall'
echo "Price: \$5"
count=$(echo "$hall" | wc -w)
echo "The name has $count words"`,
      },
    ],
  },
  visualIntro: "Step through each script. Before every step, say which variable changes and what its new value is. Then check the table of variables.",
  session: {
    title: "A price script for the copy center",
    intro: "Huda works in the copy center of the university. Every customer asks for the price: 2 shekels for a cover and 1 shekel for every 5 pages. You write a script for Huda, make a typical mistake, fix it and hand the script over.",
    steps: [
      { cmd: "mkdir copycenter && cd copycenter", note: "A new folder for the work. `cd` runs only if `mkdir` succeeds." },
      {
        cmd: sh`cat > myscript.sh <<'EOF'
#!/usr/bin/env bash
# Price of a printed document
pages=40
cost = $((pages / 5 + 2))
echo "Price: $cost"
EOF`,
        note: "The first version has a fixed number of pages. The quotes in `'EOF'` keep every `$` in the text. Can you see the mistake?",
      },
      { cmd: "bash myscript.sh", note: "The message says line 4 and `cost: command not found`. There are spaces around `=`. The script continued, and `cost` is empty." },
      { cmd: "sed -i 's/cost = /cost=/' myscript.sh", note: "Remove the spaces. In the lab you do this with `nano myscript.sh`." },
      { cmd: "bash myscript.sh", note: "40 / 5 + 2 = 10. The division comes before the addition." },
      {
        cmd: sh`cat > myscript.sh <<'EOF'
#!/usr/bin/env bash
# Price of a printed document
read -r -p "Customer: " customer
read -r -p "Pages: " pages
cost=$((pages / 5 + 2))
printf '%s pays %d shekels\n' "$customer" "$cost"
EOF`,
        note: "The second version asks for the values. `read` gets the variable names without `$`.",
      },
      { cmd: "bash myscript.sh", input: "Abu Ali\n40\n", note: "The name has a space. It stays one value, because `\"$customer\"` is in double quotes." },
      { cmd: "bash myscript.sh", input: "Salma\n43\n", note: "43 / 5 is 8, not 8.6. Bash drops the decimals, so the last 3 pages are free. Is this what Huda wants?" },
      { cmd: "mv myscript.sh price.sh && ls -l price.sh", note: "The script works, so it gets a better name. There is no `x` in `-rw-r--r--`. The owner can read and write the file, but cannot run it directly." },
      { cmd: "chmod u+x price.sh", note: "Add execute permission for the owner only." },
      { cmd: sh`printf 'Salma\n20\n' | ./price.sh`, note: "Now it runs directly. The pipe answers the two questions, so nobody has to type, and no prompt appears." },
      { cmd: sh`printf 'Salma\n20\n' | ./price.sh >> sales.txt`, note: "The result goes to a file. `>>` keeps the older sales." },
      { cmd: "cat sales.txt", note: "Always look at the result at the end." },
    ],
    activity: [
      "Work in pairs. One person types, the other person reads the task and checks spaces and quotes.",
      "Before you run step 3, write down the output that you expect. Then compare it with the real output.",
      "Change the script so that a cover costs 3 shekels. Which line changes? Predict the price for 60 pages, then run it.",
      "Replace the double quotes in the last line with single quotes, but only around `$cost`. What does `printf` say? Undo the change.",
      "Type `ten` instead of a number of pages. What is the price, and why is there no error message? Then try `10a`.",
      "Together, explain to another pair why `price.sh` alone does not run the script, but `./price.sh` does.",
    ],
  },
  mistakes: [
    { problem: "`course: command not found` in the line `course = \"Linux\"`", reason: "There are spaces around `=`. Bash looks for a command with the name `course`.", fix: "Write `course=\"Linux\"` with no spaces." },
    { problem: "The script prints the word `course`, not the value", reason: "The `$` is missing: `echo \"course\"`.", fix: "Write `echo \"$course\"`." },
    { problem: "The script prints `$course` on the screen", reason: "Single quotes keep every character as it is, also `$`.", fix: "Use double quotes when you need the value: `\"$course\"`." },
    { problem: "`bash: ./report.sh: Permission denied`", reason: "The file has no execute permission.", fix: "Run `chmod u+x report.sh`, or start it with `bash report.sh`." },
    { problem: "`report.sh: command not found`", reason: "The current directory is not in `PATH`.", fix: "Write `./report.sh`." },
    { problem: "The script prints `12 + 5`, not `17`", reason: "The calculation is not inside `$(( ))`, so it is only text.", fix: "Write `echo \"$((a + b))\"`." },
    { problem: "`3.5: syntax error: invalid arithmetic operator (error token is \".5\")`", reason: "Bash calculates with integers only.", fix: "Enter whole numbers. Do not expect decimals in the result." },
    { problem: "`unexpected EOF while looking for matching '\"'`", reason: "A double quote was opened, but not closed.", fix: "Go to the line in the message and count the quotes. They must come in pairs." },
  ],
  drills: [
    {
      task: "The script `hello.sh` is in your current directory. It has **no** execute permission. Run it without changing its permissions.",
      setup: sh`printf '#!/usr/bin/env bash\necho "Hello from the server"\n' > hello.sh`,
      answer: "bash hello.sh",
      also: ["bash ./hello.sh", "bash ~/hello.sh"],
      why: "`bash file` starts Bash and gives it the file to read. For this, read permission is enough.",
    },
    {
      task: "Give the **owner** of `backup.sh` execute permission. Do not change any other permission.",
      setup: sh`printf '#!/usr/bin/env bash\necho "Backup"\n' > backup.sh`,
      answer: "chmod u+x backup.sh",
      also: ["chmod 744 backup.sh"],
      why: "`u+x` adds only the `x` of the owner. The file had mode 644, so 744 gives the same result.",
    },
    {
      task: "`monitor.sh` is a new script without execute permission. In **one line**, make it executable for the owner and then run it **directly**. It must run only if the first command succeeds.",
      setup: sh`printf '#!/usr/bin/env bash\necho "All services are up"\n' > monitor.sh`,
      answer: "chmod u+x monitor.sh && ./monitor.sh",
      also: ["chmod 744 monitor.sh && ./monitor.sh"],
      must: [
        { pattern: "&&", message: "Connect the two commands with `&&`." },
        { pattern: "&&\\s*(\\./|~/|/home/)", message: "Run the script directly, with `./` before its name." },
      ],
      why: "`&&` runs the second command only when the first one succeeds. `./` tells the shell that the script is in this directory.",
    },
    {
      task: "Print only the **first line** of `report.sh` to see which program runs the script.",
      setup: sh`printf '#!/usr/bin/env bash\n# Weekly report\ndate\n' > report.sh`,
      answer: "head -n 1 report.sh",
      also: ["head -1 report.sh", "sed -n '1p' report.sh"],
      why: "The shebang is always the first line, so `head -n 1` shows it.",
    },
    {
      task: "Create a variable named `city` with the value `Beit Jala` and then print it with `echo`. Write both commands in one line, separated by `;`.",
      answer: `city="Beit Jala"; echo "$city"`,
      also: ["city='Beit Jala'; echo \"$city\"", "city=\"Beit Jala\"; echo $city"],
      must: [
        { pattern: "city=", message: "Set the variable with `city=...` and no spaces." },
        { pattern: "\\$\\{?city", message: "Print the value of the variable: use `$city`." },
      ],
      why: "There are no spaces around `=`. The value contains a space, so it needs quotes.",
    },
    {
      task: "The variable `course` already has a value. Use it to print exactly:\n\n`Course: UNIX Lab`\n\nDo not type the words UNIX Lab.",
      setup: `course="UNIX Lab"`,
      answer: `echo "Course: $course"`,
      also: [`printf 'Course: %s\\n' "$course"`, `echo "Course: \${course}"`],
      must: [{ pattern: "\\$\\{?course", message: "Use the variable: `$course`." }],
      why: "Inside double quotes, Bash replaces `$course` with its value. Single quotes would print `$course`.",
    },
    {
      task: "Print exactly this text, with the dollar sign:\n\n`Ticket: $15`",
      answer: "echo 'Ticket: $15'",
      also: [`echo "Ticket: \\$15"`, "printf 'Ticket: $15\\n'"],
      why: "In double quotes, Bash reads `$1` as a variable and prints `Ticket: 5`. Single quotes keep the `$`.",
    },
    {
      task: "Use **one** `printf` command with the format places `%s` and `%d` to print these two lines. The values are `Karim` and `91`.\n\n`Student: Karim`\n\n`Mark: 91`",
      answer: sh`printf 'Student: %s\nMark: %d\n' "Karim" 91`,
      also: [sh`printf "Student: %s\nMark: %d\n" Karim 91`],
      must: [
        { pattern: "printf", message: "Use `printf`." },
        { pattern: "%s[^]*%d", message: "Use `%s` for the name and `%d` for the mark." },
      ],
      why: "`printf` fills `%s` with the first value and `%d` with the second one. Each `\\n` ends a line.",
    },
    {
      task: "A bus has 48 seats and 230 students travel. Use Bash arithmetic to print how many students remain after all full buses leave (the **remainder** of 230 divided by 48). Print only the number.",
      answer: "echo $((230 % 48))",
      also: [`echo "$((230%48))"`, `printf '%d\\n' $((230 % 48))`],
      must: [{ pattern: "\\$\\(\\([^]*%", message: "Calculate the remainder with `%` inside `$(( ))`." }],
      why: "`%` gives the remainder: 4 full buses take 192 students, and 38 remain.",
    },
    {
      task: "The variables `price` and `qty` already have values. Store their **product** in a new variable named `total`. Print nothing.",
      setup: "price=35; qty=6",
      answer: "total=$((price*qty))",
      also: ["total=$((price * qty))", "total=$(($price * $qty))"],
      must: [{ pattern: "\\$\\(\\(", message: "Calculate inside `$(( ))`." }],
      why: "`$(( ))` calculates, and `total=` stores the result. There is no space before or after `=`.",
    },
    {
      task: "The variable `dir` contains a directory name with a space: `Final Project`. Use the variable to create this **one** directory.",
      setup: `dir="Final Project"`,
      answer: `mkdir "$dir"`,
      also: [`mkdir -p "$dir"`, `mkdir "\${dir}"`],
      must: [{ pattern: "\\$\\{?dir", message: "Use the variable `$dir`." }],
      why: "Without the quotes, `mkdir` gets two arguments and creates `Final` and `Project`.",
    },
    {
      task: "Add this line to the **end** of the script `clean.sh`. Do not change the other lines.\n\n`echo \"Done\"`",
      setup: sh`printf '#!/usr/bin/env bash\necho "Cleaning"\n' > clean.sh`,
      answer: `echo 'echo "Done"' >> clean.sh`,
      also: [`printf 'echo "Done"\\n' >> clean.sh`, `echo "echo \\"Done\\"" >> clean.sh`],
      why: "`>>` appends. The single quotes outside keep the double quotes inside as normal characters.",
    },
    {
      task: "`survey.sh` asks two questions with `read`. The file `answers.txt` contains the two answers. Run the script so that it reads from `answers.txt`, and save its output in `result.txt` (overwrite).",
      setup: sh`printf '#!/usr/bin/env bash\nread -r -p "City: " city\nread -r -p "Age: " age\necho "$city, $age"\n' > survey.sh; printf 'Salfit\n21\n' > answers.txt`,
      answer: "bash survey.sh < answers.txt > result.txt",
      also: ["cat answers.txt | bash survey.sh > result.txt", "bash survey.sh > result.txt < answers.txt"],
      why: "`<` connects the file to standard input, and `read` takes one line each time. `>` saves standard output.",
    },
    {
      task: "Store the **output** of the command `whoami` in a variable named `me`. Print nothing.",
      answer: "me=$(whoami)",
      also: ["me=`whoami`", `me="$(whoami)"`],
      must: [{ pattern: "\\$\\(|`", message: "Run the command inside `$( )`." }],
      why: "`$( )` runs the command and gives its output. `me=whoami` would only store the word whoami.",
    },
  ],
  check: {
    question: "A script contains `name=\"Omar\"` and then `echo 'Hello $name'`. What does it print?",
    options: ["`Hello Omar`", "`Hello $name`", "`Hello` and nothing else", "`name: command not found`"],
    answer: 1,
    explanation: "Single quotes keep every character. Bash does not replace `$name` there. With double quotes, the output is `Hello Omar`.",
  },
  labs: [
    {
      id: "unix-12-lab1",
      title: "Study time in hours and minutes",
      scenario: `Rana writes down how many **minutes** each student studied. She wants hours and minutes. Write \`time.sh\` in the directory \`~/study\` (it already exists).

The script asks for a name and for a number of minutes. For the input \`Rana\` and \`135\` it prints this last line:

\`Rana studied 2 h 15 min\``,
      setup: "mkdir study",
      script: {
        file: "study/time.sh",
        starter: `#!/usr/bin/env bash
# 1. Ask for the name (prompt "Name: ") and save it in the variable name
# 2. Ask for the minutes (prompt "Minutes: ") and save them in total
# 3. Calculate the full hours and the minutes that remain
# 4. Print: NAME studied H h M min
`,
        solution: `#!/usr/bin/env bash
read -r -p "Name: " name
read -r -p "Minutes: " total
hours=$((total / 60))
minutes=$((total % 60))
echo "$name studied $hours h $minutes min"
`,
      },
      tasks: [
        { text: "The script reads two lines and prints the sentence. Test it with `Rana` and `135`.", check: sh`printf 'Rana\n135\n' | bash study/time.sh 2>/dev/null | grep -Eq 'Rana studied 2 h 15 min *$'` },
        {
          text: "It works for other values too: a name with a space, less than one hour, and full hours.",
          check: sh`printf 'Abu Omar\n59\n' | bash study/time.sh 2>/dev/null | grep -Eq 'Abu Omar studied 0 h 59 min *$' && printf 'Ziad\n240\n' | bash study/time.sh 2>/dev/null | grep -Eq 'Ziad studied 4 h 0 min *$'`,
        },
        { text: "The owner can run it directly with `./time.sh`.", check: sh`[ -x study/time.sh ] && head -n 1 study/time.sh | grep -q '^#!.*bash' && [ "$(printf 'Aya\n61\n' | ./study/time.sh 2>/dev/null | grep -c 'Aya studied 1 h 1 min')" -eq 1 ]` },
        { text: "Create `~/study/input.txt` with two lines: `Majd` and `200`.", check: sh`[ "$(cat study/input.txt)" = "$(printf 'Majd\n200')" ]` },
        { text: "Run the script with `input.txt` as its input and save the output in `~/study/report.txt`. Do not type the answers.", check: sh`grep -q 'Majd studied 3 h 20 min' study/report.txt && ! grep -q 'Rana' study/report.txt` },
      ],
      hints: [
        "How many full hours are in 135 minutes? Integer division gives you exactly this number.",
        "The operator `%` gives the minutes that do not fill an hour.",
        "Task 5 needs two redirections in one command: `<` for the input and `>` for the output.",
        "Is the last task still open? Fix the script first, then run it again, because `report.txt` keeps the old output.",
      ],
      solution: sh`cd ~/study
chmod u+x time.sh
printf 'Majd\n200\n' > input.txt
./time.sh < input.txt > report.txt`,
    },
    {
      id: "unix-12-lab2",
      title: "Repair the label printer",
      scenario: `A colleague wrote \`label.sh\` for a small shop and then left. The script has **five mistakes**. The code in the editor is this broken script. Repair it.

For the input \`Olive oil\`, \`3\` and \`25\`, the repaired script prints:

\`Item: Olive oil\`

\`Total: 75\`

\`Code: 3_box\`

It also creates an empty file with the name of the item, here \`Olive oil.txt\`, in the current directory.`,
      setup: "mkdir shop",
      script: {
        file: "shop/label.sh",
        starter: `#!/usr/bin/env bash
# Repair this script. Find five mistakes, one in each block.

# 1. The question for the item
read -r -p "Item: " $item
read -r -p "Quantity: " qty
read -r -p "Price: " price

# 2. The item must appear with its value
echo 'Item: $item'

# 3. The total must be calculated
total = $((qty * price))
echo "Total: $total"

# 4. The code is the quantity, then _box
echo "Code: $qty_box"

# 5. One empty file with the name of the item
touch $item.txt
`,
        solution: `#!/usr/bin/env bash
# 1. The question for the item
read -r -p "Item: " item
read -r -p "Quantity: " qty
read -r -p "Price: " price

# 2. The item must appear with its value
echo "Item: $item"

# 3. The total must be calculated
total=$((qty * price))
echo "Total: $total"

# 4. The code is the quantity, then _box
echo "Code: \${qty}_box"

# 5. One empty file with the name of the item
touch "$item.txt"
`,
      },
      tasks: [
        { text: "The line `Item:` shows the item that the user typed.", check: sh`d=$(mktemp -d) && cd "$d" && printf 'Olive oil\n3\n25\n' | bash ~/shop/label.sh 2>/dev/null | grep -Eq 'Item: Olive oil *$'` },
        { text: "The line `Total:` shows quantity times price.", check: sh`d=$(mktemp -d) && cd "$d" && printf 'Olive oil\n3\n25\n' | bash ~/shop/label.sh 2>/dev/null | grep -Eq 'Total: 75 *$' && printf 'Soap\n7\n4\n' | bash ~/shop/label.sh 2>/dev/null | grep -Eq 'Total: 28 *$'` },
        { text: "The line `Code:` shows the quantity and then `_box`.", check: sh`d=$(mktemp -d) && cd "$d" && printf 'Soap\n7\n4\n' | bash ~/shop/label.sh 2>/dev/null | grep -Eq 'Code: 7_box *$'` },
        { text: "The script creates **one** file with the name of the item, also when the name has a space.", check: sh`d=$(mktemp -d) && cd "$d" && printf 'Olive oil\n3\n25\n' | bash ~/shop/label.sh > /dev/null 2>&1; [ -f "Olive oil.txt" ] && [ "$(ls | wc -l)" -eq 1 ]` },
        { text: "The script prints no error messages.", check: sh`d=$(mktemp -d) && cd "$d" && printf 'Tea\n2\n9\n' | bash ~/shop/label.sh 2> err.log > out.log; [ -s out.log ] && ! grep -q 'label.sh' err.log` },
        { text: "The **owner** can run it directly. Group and others cannot run it.", check: sh`[ "$(stat -c %A shop/label.sh | cut -c4,7,10)" = "x--" ]` },
      ],
      hints: [
        "Run the script and read the first error message. It has a line number.",
        "`read` sets a variable. Does a name need `$` when you set it?",
        "Which quotes let Bash replace `$item`? What does Bash do with spaces around `=`?",
        "In `$qty_box`, Bash looks for a variable with the name `qty_box`. How do you show it where the name ends?",
      ],
      solution: "cd ~/shop\nchmod u+x label.sh",
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "`report.sh` has mode 644. You start it with `bash report.sh`. What happens?",
      options: ["It fails with `Permission denied`", "It runs, because Bash only needs to read the file", "It runs, and Bash changes the mode to 744", "It fails with `command not found`"],
      answer: 1,
      explanation: "`bash report.sh` starts Bash, and Bash **reads** the file. Execute permission is needed only for `./report.sh`.",
    },
    {
      kind: "mcq",
      prompt: "The user types `Al Bireh` as the answer. How many files does this script create?",
      code: `#!/usr/bin/env bash
read -r -p "Town: " town
touch $town`,
      lang: "bash",
      options: ["None, because `touch` prints an error", "One file with the name `Al Bireh`", "Two files with the names `Al` and `Bireh`", "One file with the name `town`"],
      answer: 2,
      explanation: "`$town` has no quotes, so Bash splits the value at the space and gives `touch` two arguments. `touch \"$town\"` creates one file.",
    },
    {
      kind: "mcq",
      prompt: "What does this script print?",
      code: `#!/usr/bin/env bash
minutes=50
echo "$((minutes / 60)) h"`,
      lang: "bash",
      options: ["`0 h`", "`0.83 h`", "`1 h`", "`50 / 60 h`"],
      answer: 0,
      explanation: "Bash arithmetic is integer arithmetic. 50 / 60 is less than 1, and the decimals are dropped, not rounded.",
    },
    {
      kind: "mcq",
      prompt: "`setup.sh` is in your current directory and has execute permission. You type `setup.sh` and get `command not found`. Why?",
      options: ["The shebang line is missing in the script", "The file name must not end in `.sh`", "Scripts can be started only with `bash`", "The shell does not search the current directory"],
      answer: 3,
      explanation: "The shell searches only the directories in `PATH`. The current directory is not one of them. `./setup.sh` gives the path directly.",
    },
    {
      kind: "tf",
      prompt: "A script must have a name that ends in `.sh`, or Linux cannot run it.",
      answer: false,
      explanation: "The ending only helps people. To run it directly, the file needs execute permission and a correct shebang.",
    },
    {
      kind: "short",
      prompt: "Explain the purpose of `-r`, `-p` and `age` in the command `read -r -p \"Age: \" age`. Then say why `age` has no `$` here.",
      modelAnswer: "`-p` shows the text `Age: ` as a question. `-r` keeps backslashes in the input as normal characters. `age` is the variable that stores the line of the user. It has no `$`, because `read` **sets** the variable. We write `$` only when we want to **use** the value.",
      rubric: ["`-p` shows the prompt text", "`-r` does not treat backslashes as special", "`age` is the variable that gets the input", "No `$` because the variable is set here, not used"],
    },
    {
      kind: "trace",
      prompt: "What is the exact output of this script?",
      code: sh`#!/usr/bin/env bash
a=9
b=4
echo "a + b"
echo "$a + $b"
echo "$((a + b))"
a=$((a % b))
printf '%s=%d\n' "a" "$a"`,
      answer: "a + b\n9 + 4\n13\na=1",
      explanation: "Without `$`, `a` and `b` are letters. With `$`, they are values, but the `+` is still text. Only `$(( ))` calculates. 9 % 4 is 1, because 9 = 2 × 4 + 1.",
    },
    {
      kind: "bugfix",
      prompt: "This script should print `Change: 13`. It does not. What is the mistake?",
      buggyCode: `#!/usr/bin/env bash
paid=50
price=37
change="$paid - $price"
echo "Change: $change"`,
      fixedCode: `#!/usr/bin/env bash
paid=50
price=37
change=$((paid - price))
echo "Change: $change"`,
      options: ["`change` is a reserved word in Bash", "The values 50 and 37 need double quotes", "The subtraction is text, not inside `$(( ))`", "`echo` cannot print the value of a calculation"],
      answer: 2,
      explanation: "Double quotes build the text `50 - 37`. Bash calculates only inside `$(( ))`.",
    },
  ],
};

export default lesson;
