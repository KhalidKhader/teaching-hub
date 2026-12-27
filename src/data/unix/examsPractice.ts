// Practice exams written for this site. They are not real exams.
import type { UnixExam } from "../../types/content";

/** Scripts and terminal text: backslashes stay as they are. */
const sh = String.raw;

const DOOR = sh`printf 'OPEN Main gate\nWAIT Lift is full\nDENIED Card expired\nOPEN Library\nDENIED Wrong card\n' > door.log`;
const LOANS = sh`printf '501,Waleed,Laptop,14\n502,Ruba,Camera,3\n503,Anas,laptop,7\n504,Hiba,Camera,21\n502,Ruba,Camera,3\n505,Jad,Camera,10\n' > loans.csv`;
const LOANS_TEXT = `501,Waleed,Laptop,14
502,Ruba,Camera,3
503,Anas,laptop,7
504,Hiba,Camera,21
502,Ruba,Camera,3
505,Jad,Camera,10`;

const STAFF = sh`printf '21,Mahmoud,Sales,3100\n22,Yara,Support,2800\n23,Kareem,Sales,3650\n24,Leen,Design,3300\n25,Bashar,Support,2950\n' > staff.csv`;
const STAFF_TEXT = `21,Mahmoud,Sales,3100
22,Yara,Support,2800
23,Kareem,Sales,3650
24,Leen,Design,3300
25,Bashar,Support,2950`;

const GAMES = sh`printf 'Tulkarm Lions 3\nGaza Stars 5\nJericho Palms 2\nTulkarm Lions 3\nHebron Hills 12\n' > games.txt`;
const GAMES_TEXT = `Tulkarm Lions 3
Gaza Stars 5
Jericho Palms 2
Tulkarm Lions 3
Hebron Hills 12`;

export const final1: UnixExam = {
  id: "final-1",
  title: "Practice final 1",
  kind: "practice",
  about:
    "**This is practice written for this site. It is not a real exam, and it does not show the questions of your final.** It uses the style of the two midterm exams: short multiple choice, one command tasks, terminal sessions and a script. 15 marks come from Labs 8 to 14 and 5 marks from the midterm material. Take 60 minutes, close your notes and read the explanations at the end.",
  minutes: 60,
  questions: [
    {
      title: "Multiple choice",
      intro: "Choose the single best answer. 0.5 marks each.",
      parts: [
        {
          kind: "mcq",
          marks: 0.5,
          prompt: "A file has the mode `640`. What can a user do who is **not** the owner and **not** in the group?",
          options: ["Read the file only", "Nothing with its contents", "Read and write the file", "Execute the file only"],
          answer: 1,
          explanation: "The last digit is for others. 0 means no permission.",
        },
        {
          kind: "mcq",
          marks: 0.5,
          prompt: "You changed a file in Vim, but you want to leave **without saving**. What do you type after `Esc`?",
          options: ["`:wq`", "`:w`", "`:q!`", "`dd`"],
          answer: 2,
          explanation: "`:q!` quits and throws the changes away. `:q` alone refuses when there are unsaved changes.",
        },
        {
          kind: "mcq",
          marks: 0.5,
          prompt: "What does `tee` do in `sort names.txt | tee sorted.txt`?",
          options: ["It shows the sorted lines and saves them", "It saves the lines and shows nothing", "It sorts the lines a second time", "It appends the lines to `names.txt`"],
          answer: 0,
          explanation: "`tee` writes its input to the screen **and** to the file.",
        },
        {
          kind: "mcq",
          marks: 0.5,
          prompt: "Which command prints only the **third** column of a comma separated file?",
          options: ["`grep -3 data.csv`", "`head -n 3 data.csv`", "`tr , 3 < data.csv`", "`cut -d, -f3 data.csv`"],
          answer: 3,
          explanation: "`-d,` sets the separator, and `-f3` selects field 3. `head -n 3` prints three **lines**.",
        },
        {
          kind: "mcq",
          marks: 0.5,
          prompt: "You run `bash pack.sh red \"dark blue\" green`. What is the value of `$#` in the script?",
          options: ["4", "3", "`red`", "`green`"],
          answer: 1,
          explanation: "`$#` is the number of arguments. The quotes make `dark blue` one argument.",
        },
        {
          kind: "mcq",
          marks: 0.5,
          prompt: "Your disk is almost full. Which command shows the used and free space of the mounted **file systems**?",
          options: ["`free -h`", "`du -sh`", "`df -h`", "`ls -lh`"],
          answer: 2,
          explanation: "`df -h` shows the file systems. `du -sh` shows the size of one directory, and `free -h` shows the memory.",
        },
        {
          kind: "mcq",
          marks: 0.5,
          prompt: "Which of these is a **relative** path?",
          options: ["`../music/song.mp3`", "`/home/student/music`", "`/etc/passwd`", "`/`"],
          answer: 0,
          explanation: "An absolute path starts with `/`. A relative path starts from the current directory, and `..` is its parent.",
        },
        {
          kind: "mcq",
          marks: 0.5,
          prompt: "What does the shell do when you type `ls *.txt`?",
          options: ["It sends the text `*.txt` to the kernel", "It asks you which files you want to see", "It opens all text files in an editor", "It replaces `*.txt` with the matching names"],
          answer: 3,
          explanation: "The **shell** expands the wildcard first. Then `ls` gets the list of the matching file names.",
        },
      ],
    },
    {
      title: "Permissions",
      intro: "Look at the terminal session. `sara` is a member of the group `developers`. `lama` is not.",
      terminal: `student@ubuntu:~$ ls -l
-rw-r----- 1 student developers  820 Dec 14 09:12 budget.csv
-rw-rw-r-- 1 student developers  310 Dec 14 09:15 publish.sh`,
      parts: [
        {
          kind: "written",
          marks: 1,
          prompt: "Can `sara` read `budget.csv`? Can `lama` read it? Explain both answers with the permission string.",
          answer: "`sara` can read it. This user is in the group `developers`, and the group has `r--`. `lama` cannot read it. `lama` belongs to others, and others have `---`.",
          points: ["0.5: `sara` can read, because the group has `r--`", "0.5: `lama` cannot read, because others have `---`"],
        },
        {
          kind: "command",
          marks: 1,
          prompt: "Write one `chmod` command with **letters** (symbolic mode) for `publish.sh`: add execute for the owner and remove write from the group.",
          setup: "echo 'echo publish' > publish.sh; chmod 664 publish.sh",
          answer: "chmod u+x,g-w publish.sh",
          also: ["chmod g-w,u+x publish.sh"],
          must: [{ pattern: "[ugo][+=-]", message: "Use letters such as `u+x`." }],
          why: "`u` is the owner and `g` is the group. The comma separates the two changes.",
        },
        {
          kind: "written",
          marks: 1,
          prompt: "You type `umask 0027`, then `touch plan.txt` and `mkdir plans`. Which numeric permissions do `plan.txt` and `plans` get? Show how you find them.",
          answer: "`plan.txt` gets 640: a new file starts with 666, and the umask removes write from the group and everything from others. `plans` gets 750: a new directory starts with 777, and the same permissions are removed.",
          points: ["0.5: file 640, starting from 666", "0.5: directory 750, starting from 777"],
        },
      ],
    },
    {
      title: "Redirection and pipes",
      intro: "Write one command or one pipeline for each task. All files are in your current directory.",
      parts: [
        {
          kind: "command",
          marks: 1,
          prompt: "Run `cat today.txt tomorrow.txt`. The file `tomorrow.txt` does not exist. Save the normal output in `text.txt` and the error message in `problems.txt`.",
          setup: "echo 'Meeting at 10' > today.txt",
          answer: "cat today.txt tomorrow.txt > text.txt 2> problems.txt",
          also: ["cat today.txt tomorrow.txt 2> problems.txt > text.txt"],
          why: "`>` is for standard output (1), and `2>` is for standard error (2).",
        },
        {
          kind: "command",
          marks: 1,
          prompt: "Sort `guests.txt` alphabetically and **append** the result to `all_guests.txt`. The old lines must stay.",
          setup: sh`printf 'Tamer\nAlaa\nMais\n' > guests.txt; echo 'Old guest' > all_guests.txt`,
          answer: "sort guests.txt >> all_guests.txt",
          also: ["sort < guests.txt >> all_guests.txt", "cat guests.txt | sort >> all_guests.txt"],
          why: "`>>` adds to the end. `>` would delete the old guest.",
        },
        {
          kind: "command",
          marks: 1,
          prompt: "Print only the **number** of lines in `server.log` that contain `failed`. Ignore upper and lower case.",
          setup: sh`printf 'login ok\nlogin FAILED\nbackup failed\nlogin ok\nFailed: mail\n' > server.log`,
          answer: "grep -i 'failed' server.log | wc -l",
          also: ["grep -ci failed server.log"],
          why: "`grep -i` selects the lines in any case, and `wc -l` counts them.",
        },
      ],
    },
    {
      title: "Text processing",
      intro: "`staff.csv` has the columns number, name, department and salary. Write one command or one pipeline for each task.",
      terminal: STAFF_TEXT,
      parts: [
        {
          kind: "command",
          marks: 1,
          prompt: "Print the **name and salary**, with one space between them, of everyone in the department `Sales`.",
          setup: STAFF,
          answer: `awk -F, '$3 == "Sales" {print $2, $4}' staff.csv`,
          also: [`grep ',Sales,' staff.csv | cut -d, -f2,4 | tr ',' ' '`],
          why: "`-F,` sets the separator. `$3 == \"Sales\"` selects the rows, and the comma in `print $2, $4` prints a space.",
        },
        {
          kind: "command",
          marks: 1,
          prompt: "Save the complete row of the person with the **highest salary** in `top.txt`.",
          setup: STAFF,
          answer: "sort -t, -k4,4nr staff.csv | head -n 1 > top.txt",
          also: ["sort -t, -k4,4n staff.csv | tail -n 1 > top.txt"],
          why: "Sort by column 4 as numbers, highest first, and keep the first line.",
        },
        {
          kind: "command",
          marks: 1,
          prompt: "Print every department **once**, in alphabetical order and in **uppercase**.",
          setup: STAFF,
          answer: "cut -d, -f3 staff.csv | sort | uniq | tr '[:lower:]' '[:upper:]'",
          also: ["cut -d, -f3 staff.csv | tr 'a-z' 'A-Z' | sort -u", "awk -F, '{print toupper($3)}' staff.csv | sort | uniq"],
          why: "`cut` takes the column, `sort` puts equal names together, `uniq` keeps one, and `tr` changes the letters.",
        },
      ],
    },
    {
      title: "First half of the course",
      parts: [
        {
          kind: "written",
          marks: 1,
          prompt: "The command `ps` shows this output. (1) Write the command that stops the program `player`. (2) What is the difference between a program and a process?\n\n`PID 3120, CMD bash`\n\n`PID 3344, CMD player`",
          answer: "(1) `kill 3344`. (2) A program is a file on the disk. A process is a program that is running now. It has its own PID.",
          points: ["0.5: `kill 3344`", "0.5: a program is stored on disk, a process is a running program with a PID"],
        },
        {
          kind: "command",
          marks: 0.5,
          prompt: "Create the directory path `archive/2026/december` in one command. `archive` does not exist yet.",
          answer: "mkdir -p archive/2026/december",
          also: ["mkdir -p ~/archive/2026/december"],
          why: "`-p` creates the missing parents too.",
        },
        {
          kind: "command",
          marks: 1,
          prompt: "Use `find` to list all **regular files** in the directory `site` and its subdirectories whose names end in `.html`.",
          setup: "mkdir -p site/pages site/old.html; touch site/index.html site/pages/about.html site/pages/logo.png",
          answer: "find site -type f -name '*.html'",
          also: [`find site -name "*.html" -type f`],
          must: [{ pattern: "\\bfind\\b", message: "Use `find`." }],
          why: "`-type f` means regular files only, so the directory `old.html` is not in the list. The quotes protect the `*` from the shell.",
        },
        {
          kind: "written",
          marks: 1,
          prompt: "You type `cd /etc` and it works. Then you type `sudo cd /root` and it does not take you there. A friend says: \"`cd` is a shell built-in.\" What does built-in mean, and which command proves it?",
          answer: "A built-in is a command inside Bash itself, not a separate program file. It must be inside the shell, because an external program runs in a child process and cannot change the directory of your shell. `type cd` prints `cd is a shell builtin`.",
          points: ["0.5: a built-in is part of the shell, not a separate program", "0.5: `type cd`"],
        },
      ],
    },
    {
      title: "Shell scripts",
      parts: [
        {
          kind: "output",
          marks: 1,
          prompt: "Write the exact output of this script.",
          code: sh`#!/usr/bin/env bash
sum=0
for n in 5 8 12; do
  if [ "$n" -gt 6 ]; then
    sum=$((sum + n))
    echo "add $n"
  fi
done
echo "sum=$sum"`,
          answer: "add 8\nadd 12\nsum=20",
          explanation: "5 is not greater than 6, so the first round prints nothing. Then 8 and 12 are added: 8 + 12 = 20.",
        },
        {
          kind: "script",
          marks: 2.5,
          prompt:
            "Complete `level.sh`. It gets **one argument**, a whole number from 0 to 100, for example `bash level.sh 75`. It prints two lines:\n\n`Disk: 75%`\n\n`Warning`\n\nThe second line is `Critical` for 90 or more, `Warning` for 70 to 89 and `OK` for less than 70. Without an argument, the script prints a line that starts with `Usage` and ends with status 1.",
          file: "level.sh",
          starter: `#!/usr/bin/env bash
# 1. No argument: print a line that starts with Usage, stop with status 1

# 2. Print: Disk: NUMBER%

# 3. Print Critical, Warning or OK
`,
          solution: `#!/usr/bin/env bash
if [ "$#" -ne 1 ]; then
  echo "Usage: level.sh NUMBER"
  exit 1
fi
echo "Disk: $1%"
if [ "$1" -ge 90 ]; then
  echo "Critical"
elif [ "$1" -ge 70 ]; then
  echo "Warning"
else
  echo "OK"
fi
`,
          checks: [
            { text: "Without an argument: `Usage` and status 1", check: sh`o=$(bash level.sh 2>&1); [ $? -eq 1 ] && echo "$o" | grep -qi '^usage'` },
            { text: "The first line shows the number and `%`", check: sh`[ "$(bash level.sh 42 2>/dev/null | head -n 1)" = "Disk: 42%" ]` },
            { text: "`Critical` for 90 and more", check: sh`for n in 90 97; do [ "$(bash level.sh $n 2>/dev/null | tail -n 1)" = "Critical" ] || exit 1; done` },
            { text: "`Warning` for 70 to 89", check: sh`for n in 70 89; do [ "$(bash level.sh $n 2>/dev/null | tail -n 1)" = "Warning" ] || exit 1; done` },
            { text: "`OK` for less than 70", check: sh`for n in 0 69; do [ "$(bash level.sh $n 2>/dev/null | tail -n 1)" = "OK" ] || exit 1; done` },
          ],
        },
      ],
    },
  ],
};

export const final2: UnixExam = {
  id: "final-2",
  title: "Practice final 2",
  kind: "practice",
  about:
    "**This is practice written for this site. It is not a real exam, and it does not show the questions of your final.** It is a little harder than Practice final 1: more terminal sessions to explain, a script with mistakes and a longer script to write. 15 marks come from Labs 8 to 14 and 5 marks from the midterm material. Take 60 minutes without notes.",
  minutes: 60,
  questions: [
    {
      title: "Multiple choice",
      intro: "Choose the single best answer. 0.5 marks each.",
      parts: [
        {
          kind: "mcq",
          marks: 0.5,
          prompt: "What is the difference between `chown` and `chgrp`?",
          options: ["`chown` is for files, `chgrp` is for directories", "`chown` can change the owner, `chgrp` changes only the group", "`chown` changes permissions, `chgrp` changes the owner", "`chown` needs `sudo`, `chgrp` works for every group"],
          answer: 1,
          explanation: "`chown` changes the owner and can also change the group. `chgrp` changes the group only.",
        },
        {
          kind: "mcq",
          marks: 0.5,
          prompt: "`log.txt` has 40 lines. You run `echo \"new\" > log.txt`. How many lines does the file have now?",
          options: ["41 lines", "40 lines", "0 lines", "1 line"],
          answer: 3,
          explanation: "`>` replaces the whole content. Only the line `new` is left. `>>` would give 41 lines.",
        },
        {
          kind: "mcq",
          marks: 0.5,
          prompt: "Which test is true when `backup` exists and is a **directory**?",
          options: ["`[ -d backup ]`", "`[ -f backup ]`", "`[-d backup]`", "`[ backup -eq d ]`"],
          answer: 0,
          explanation: "`-d` tests for a directory, `-f` for a regular file. Without the spaces, `[-d` is not a command.",
        },
        {
          kind: "mcq",
          marks: 0.5,
          prompt: "What does `echo \"$((14 / 4))\"` print?",
          options: ["`3.5`", "`4`", "`3`", "`14 / 4`"],
          answer: 2,
          explanation: "Bash uses integers and drops the decimals. The remainder 2 would come from `14 % 4`.",
        },
        {
          kind: "mcq",
          marks: 0.5,
          prompt: "What does `sed 's/red/blue/' colors.txt` change?",
          options: ["Every `red` in the file on the disk", "The first `red` on each line of the output", "Only the first `red` in the whole output", "Every line that begins with `red`"],
          answer: 1,
          explanation: "Without `g`, `sed` replaces the first match on **each line**. Without `-i`, the file itself does not change.",
        },
        {
          kind: "mcq",
          marks: 0.5,
          prompt: "You run Ubuntu in VirtualBox on a Windows laptop. Before a risky change, you want to be able to return to the state of now. What do you use?",
          options: ["A symbolic link", "A second terminal", "The command `cp -r /`", "A snapshot of the VM"],
          answer: 3,
          explanation: "A snapshot saves the state of the virtual machine, and you can go back to it later.",
        },
        {
          kind: "mcq",
          marks: 0.5,
          prompt: "Which directory contains the system **configuration** files?",
          options: ["`/etc`", "`/bin`", "`/home`", "`/tmp`"],
          answer: 0,
          explanation: "`/etc` has the configuration files, for example `/etc/passwd`. `/home` has the personal directories of the users.",
        },
        {
          kind: "mcq",
          marks: 0.5,
          prompt: "A command runs in the foreground and does not end. Which keys stop it?",
          options: ["`Ctrl + O`", "`Ctrl + X`", "`Ctrl + C`", "`Ctrl + K`"],
          answer: 2,
          explanation: "`Ctrl + C` stops the foreground command. The other three are shortcuts of Nano.",
        },
      ],
    },
    {
      title: "Editors and script permissions",
      parts: [
        {
          kind: "written",
          marks: 1,
          prompt: "Write the exact steps in **Vim**: open `todo.txt`, add the text `Buy paper`, save the file and leave Vim.",
          answer: "Type `vim todo.txt`. Press `i` to enter Insert mode. Type `Buy paper`. Press `Esc` to return to Normal mode. Type `:wq` and press `Enter`.",
          points: ["0.25: `vim todo.txt`", "0.25: `i` before typing", "0.25: `Esc` after typing", "0.25: `:wq` and `Enter`"],
        },
        {
          kind: "written",
          marks: 0.5,
          prompt: "A student sees the text `:wq` **inside** the document. What went wrong?",
          answer: "Vim was still in Insert mode, so it typed the characters into the text. The student must press `Esc` first.",
          points: ["0.5: Vim was in Insert mode, press `Esc` before the command"],
        },
        {
          kind: "command",
          marks: 1,
          prompt: "Only the **owner** may read, change and run the script `keys.sh`. Group and others get no permissions. Write one `chmod` command with a **number**.",
          setup: "echo 'echo keys' > keys.sh",
          answer: "chmod 700 keys.sh",
          also: ["chmod 0700 keys.sh"],
          must: [{ pattern: "\\b0?[0-7]{3}\\b", message: "Use a number with three digits." }],
          why: "4 + 2 + 1 = 7 for the owner, and 0 for the group and for others.",
        },
      ],
    },
    {
      title: "Output and errors",
      intro: "Look at the terminal session. `week1.txt` exists, `week9.txt` does not.",
      terminal: `student@ubuntu:~$ ls week1.txt week9.txt 2>&1 > weeks.txt
ls: cannot access 'week9.txt': No such file or directory
student@ubuntu:~$ cat weeks.txt
week1.txt`,
      parts: [
        {
          kind: "written",
          marks: 1,
          prompt: "The student wanted the output **and** the error in `weeks.txt`. Why is the error still on the screen?",
          answer: "Bash reads the redirections from left to right. `2>&1` comes first, when standard output is still the screen. So the errors go to the screen. After that, `> weeks.txt` changes only standard output.",
          points: ["0.5: redirections are processed from left to right", "0.5: at `2>&1`, standard output was still the screen, so the errors go there"],
        },
        {
          kind: "command",
          marks: 1,
          prompt: "Write the correct command, so that the output and the error message are both in `weeks.txt` and nothing appears on the screen.",
          setup: "touch week1.txt",
          answer: "ls week1.txt week9.txt > weeks.txt 2>&1",
          also: ["ls week1.txt week9.txt &> weeks.txt"],
          why: "First connect standard output to the file. Then send standard error to the same place.",
        },
        {
          kind: "command",
          marks: 0.5,
          prompt: "Add the output of `whoami` to the **end** of `weeks.txt`.",
          setup: "echo 'week1.txt' > weeks.txt",
          answer: "whoami >> weeks.txt",
          also: ["whoami | tee -a weeks.txt > /dev/null"],
          why: "`>>` appends and keeps the old content.",
        },
      ],
    },
    {
      title: "Text processing",
      intro: "The columns in `games.txt` are separated by **spaces**: city, team and points.",
      terminal: GAMES_TEXT,
      parts: [
        {
          kind: "command",
          marks: 1,
          prompt: "Print the city and the points, separated by a space, of all rows with **3 or more** points. Use `awk`.",
          setup: GAMES,
          answer: "awk '$3 >= 3 {print $1, $3}' games.txt",
          also: [`awk '$3>2 {print $1" "$3}' games.txt`],
          must: [{ pattern: "\\bawk\\b", message: "Use `awk`." }],
          why: "`awk` separates columns at spaces, so `-F` is not needed. The condition comes before the braces.",
        },
        {
          kind: "command",
          marks: 1,
          prompt: "In one pipeline: remove the duplicate rows, sort by points with the **highest first**, and save the result in `table.txt`.",
          setup: GAMES,
          answer: "sort games.txt | uniq | sort -k3,3nr > table.txt",
          also: ["sort -u games.txt | sort -k3,3nr > table.txt", "sort -k3,3nr games.txt | uniq > table.txt"],
          why: "`uniq` needs equal lines next to each other. Without `n`, the number 12 would come after 5.",
        },
        {
          kind: "written",
          marks: 1,
          prompt: "Explain what this pipeline prints and what each command does:\n\n`grep -v 'Lions' games.txt | cut -d' ' -f1 | sort`",
          answer: "It prints the cities of all rows without `Lions`, in alphabetical order: Gaza, Hebron, Jericho. `grep -v` keeps the lines that do **not** contain Lions. `cut -d' ' -f1` takes the first column, with a space as the separator. `sort` puts the names in order.",
          points: ["0.25: `grep -v` keeps the lines without Lions", "0.25: `cut` takes the first column, separated by spaces", "0.25: `sort` orders the names", "0.25: result Gaza, Hebron, Jericho"],
        },
      ],
    },
    {
      title: "First half of the course",
      parts: [
        {
          kind: "written",
          marks: 1,
          prompt: "What does the **kernel** do? Name two of its jobs. How does a normal program ask the kernel for something?",
          answer: "The kernel is the core of the operating system. It manages processes, memory, devices, files and permissions. A normal program runs in user space and asks the kernel with a **system call**, for example `open()` or `read()`.",
          points: ["0.5: two jobs, for example processes, memory, devices, file systems, security", "0.5: with a system call"],
        },
        {
          kind: "command",
          marks: 0.5,
          prompt: "Rename the file `draft.txt` to `final.txt`.",
          setup: "echo 'Text' > draft.txt",
          answer: "mv draft.txt final.txt",
          why: "`mv` moves and renames. There is no separate command for renaming in this course.",
        },
        {
          kind: "written",
          marks: 1,
          prompt: "Look at this session. Why does `cat` fail, although `ls` shows `short.txt`? What would be different with a **hard** link?\n\n`$ ln -s lecture.txt short.txt`\n\n`$ rm lecture.txt`\n\n`$ cat short.txt`\n\n`cat: short.txt: No such file or directory`",
          answer: "`short.txt` is a symbolic link. It stores only the path `lecture.txt`, and this file is deleted, so the link is broken. A hard link is a second name for the same inode. The data stays until the last name is deleted, so `cat` would still work.",
          points: ["0.5: the symbolic link stores a path to a file that is gone", "0.5: a hard link shares the inode, so the data would still be there"],
        },
        {
          kind: "command",
          marks: 1,
          prompt: "Copy **all** files that end in `.jpg` from the current directory to the directory `images`, which already exists. Use a wildcard.",
          setup: "touch cat.jpg sea.jpg notes.txt; mkdir images",
          answer: "cp *.jpg images/",
          also: ["cp *.jpg images", "cp ./*.jpg ~/images/"],
          must: [{ pattern: "\\*", message: "Use the wildcard `*`." }],
          why: "The shell replaces `*.jpg` with both names. The last argument of `cp` is the destination.",
        },
      ],
    },
    {
      title: "Shell scripts",
      parts: [
        {
          kind: "written",
          marks: 1.5,
          prompt:
            "This script has **three** mistakes. Write each wrong line correctly and say what was wrong.\n\nLine 1: `#!/usr/bin/env bash`\n\nLine 2: `limit = 10`\n\nLine 3: `if [ \"$1\" -gt \"$limit\"]; then`\n\nLine 4: `echo 'Too many: $1'`\n\nLine 5: `fi`",
          answer: "Line 2: `limit=10`, because no spaces are allowed around `=`. Line 3: `if [ \"$1\" -gt \"$limit\" ]; then`, because a space is needed before `]`. Line 4: `echo \"Too many: $1\"`, because single quotes print `$1` as text.",
          points: ["0.5: line 2, no spaces around `=`", "0.5: line 3, a space before `]`", "0.5: line 4, double quotes instead of single quotes"],
        },
        {
          kind: "script",
          marks: 3,
          prompt:
            "Complete `archive.sh`. It gets a directory as its first argument, for example `bash archive.sh service`. It moves every `.log` file of this directory into a subdirectory `old` and counts the files. The output for a directory with two `.log` files is:\n\n`Moved: 2`\n\nIf the argument is not a directory, the script prints `No directory: ` and the name, and ends with status 1.",
          file: "archive.sh",
          setup: "mkdir service empty; touch service/web.log service/db.log service/readme.txt empty/info.txt",
          starter: `#!/usr/bin/env bash
# 1. If the argument is not a directory: print the message, stop with status 1

# 2. Create the subdirectory old, if it does not exist

# 3. Loop over the .log files: move each one into old and count it

# 4. Print: Moved: NUMBER
`,
          solution: `#!/usr/bin/env bash
dir="$1"
if [ ! -d "$dir" ]; then
  echo "No directory: $dir"
  exit 1
fi
[ -d "$dir/old" ] || mkdir "$dir/old"
count=0
for file in "$dir"/*.log; do
  if [ -f "$file" ]; then
    mv "$file" "$dir/old/"
    count=$((count + 1))
  fi
done
echo "Moved: $count"
`,
          checks: [
            { text: "Wrong directory: the message and status 1", check: sh`o=$(bash archive.sh nowhere 2>&1); [ $? -eq 1 ] && echo "$o" | grep -q 'No directory: nowhere'` },
            { text: "The subdirectory `old` is created", check: "bash archive.sh service > /dev/null 2>&1; [ -d service/old ]" },
            { text: "The `.log` files are in `old`, not in the directory itself", check: "bash archive.sh service > /dev/null 2>&1; [ -f service/old/web.log ] && [ -f service/old/db.log ] && [ ! -e service/web.log ] && [ ! -e service/db.log ]" },
            { text: "Other files stay where they are, and the script works a second time", check: sh`bash archive.sh service > /dev/null 2>&1; touch service/new.log; bash archive.sh service 2>&1 | grep -Eq '^Moved: 1 *$' && [ -f service/readme.txt ] && [ -f service/old/new.log ]` },
            { text: "The output shows the right number", check: sh`bash archive.sh service 2>/dev/null | grep -Eq '^Moved: 2 *$'` },
            { text: "A directory without `.log` files gives `Moved: 0` and no error message", check: sh`[ "$(bash archive.sh empty 2>&1)" = "Moved: 0" ]` },
          ],
        },
      ],
    },
  ],
};

export const drillExam: UnixExam = {
  id: "labs-10-13",
  title: "Practice for Labs 10 to 13",
  kind: "practice",
  about:
    "**This is practice written for this site. It is not a real exam and not a part of Assignment 3.** It trains the same skills as Assignment 3 with other files and other scripts: redirection and pipes, text processing, scripting basics, and conditions, loops and functions. If you can solve it alone in 45 minutes, you are ready to do the assignment yourself.",
  minutes: 45,
  questions: [
    {
      title: "Redirection, pipes and filters",
      intro: "The file `door.log` is in your current directory. The file `ghost.txt` does not exist. Write one command or one pipeline for each task.",
      terminal: `OPEN Main gate
WAIT Lift is full
DENIED Card expired
OPEN Library
DENIED Wrong card`,
      parts: [
        {
          kind: "command",
          marks: 0.5,
          prompt: "Count the lines of `door.log` and **append** only the number (without the file name) to `totals.txt`.",
          setup: `${DOOR}; echo 'Totals' > totals.txt`,
          answer: "wc -l < door.log >> totals.txt",
          also: ["cat door.log | wc -l >> totals.txt"],
          why: "With `<`, `wc` does not know the file name, so it prints only the number. `>>` keeps the old line.",
        },
        {
          kind: "command",
          marks: 0.5,
          prompt: "Run `sort ghost.txt` and save **only the error message** in `sort_error.txt`.",
          setup: DOOR,
          answer: "sort ghost.txt 2> sort_error.txt",
          why: "File descriptor 2 is standard error.",
        },
        {
          kind: "command",
          marks: 0.5,
          prompt: "Run `wc -l door.log ghost.txt` and save the output **and** the error in `check.txt`. Use `>` and `2>&1`.",
          setup: DOOR,
          answer: "wc -l door.log ghost.txt > check.txt 2>&1",
          must: [{ pattern: ">[^&]*2>&1", message: "Write `> check.txt` first and then `2>&1`." }],
          why: "The order is important: first the file, then `2>&1`.",
        },
        {
          kind: "command",
          marks: 0.5,
          prompt: "Find all lines with `denied` (ignore the case). Show them on the screen **and** save them in `denied.txt` in one pipeline.",
          setup: DOOR,
          answer: "grep -i 'denied' door.log | tee denied.txt",
          also: ["cat door.log | grep -i denied | tee denied.txt"],
          must: [{ pattern: "\\|\\s*tee", message: "Use a pipe and `tee`." }],
          why: "`-i` ignores the case. `tee` shows and saves.",
        },
        {
          kind: "command",
          marks: 0.5,
          prompt: "Use **input redirection** (`<`) to print the lines of `door.log` that do **not** contain `DENIED`, but only the first 2 of them.",
          setup: DOOR,
          answer: "grep -v 'DENIED' < door.log | head -n 2",
          also: ["grep -v DENIED < door.log | head -2", "< door.log grep -v 'DENIED' | head -n 2"],
          must: [{ pattern: "<\\s*door\\.log", message: "Read the file with `< door.log`." }],
          why: "`grep -v` removes the lines, and `head -n 2` keeps the first two that remain.",
        },
      ],
    },
    {
      title: "Text processing tools",
      intro: "The file `loans.csv` is in your current directory. The columns are number, student, device and days. Write one command or one pipeline for each task.",
      terminal: LOANS_TEXT,
      parts: [
        {
          kind: "command",
          marks: 0.5,
          prompt: "Use `cut` and `tr`: take the student names (column 2), change them to **uppercase** and save them in `students.txt`.",
          setup: LOANS,
          answer: "cut -d, -f2 loans.csv | tr '[:lower:]' '[:upper:]' > students.txt",
          also: ["cut -d ',' -f 2 loans.csv | tr 'a-z' 'A-Z' > students.txt"],
          must: [{ pattern: "\\bcut\\b[^]*\\btr\\b", message: "Use `cut` and then `tr`." }],
          why: "`cut` selects the column, and `tr` changes every small letter.",
        },
        {
          kind: "command",
          marks: 0.5,
          prompt: "Use `sed` to replace every `Camera` with `Video`. Save the result in `new_loans.csv`. Do not change `loans.csv`.",
          setup: LOANS,
          answer: "sed 's/Camera/Video/g' loans.csv > new_loans.csv",
          also: ["cat loans.csv | sed 's/Camera/Video/g' > new_loans.csv"],
          must: [{ pattern: "\\bsed\\b", message: "Use `sed`." }],
          why: "`g` means every match on a line. Without `-i`, the original file stays the same.",
        },
        {
          kind: "command",
          marks: 0.5,
          prompt: "Use `grep` and `wc` to count the rows with `laptop` (ignore the case). Save only the number in `laptops.txt`.",
          setup: LOANS,
          answer: "grep -i 'laptop' loans.csv | wc -l > laptops.txt",
          also: ["cat loans.csv | grep -i laptop | wc -l > laptops.txt"],
          must: [{ pattern: "\\bgrep\\b[^]*\\bwc\\b", message: "Use `grep` and `wc`." }],
          why: "`-i` finds `Laptop` and `laptop`, so the number is 2.",
        },
        {
          kind: "command",
          marks: 1,
          prompt:
            "Write **one pipeline**:\n\n1. `awk` selects the rows with the device `Camera` and prints `student,days` with a comma between them. Errors of `awk` go to `awk_errors.txt`.\n2. Remove the duplicate rows.\n3. Sort by days, highest number first.\n4. Save the result in `longest.txt`.",
          setup: LOANS,
          answer: `awk -F, '$3 == "Camera" {print $2","$4}' loans.csv 2> awk_errors.txt | sort | uniq | sort -t, -k2,2nr > longest.txt`,
          also: [
            `awk -F, '$3 == "Camera" {print $2 "," $4}' loans.csv 2> awk_errors.txt | sort -u | sort -t, -k2,2nr > longest.txt`,
            `awk -F, -v OFS=, '$3 == "Camera" {print $2, $4}' loans.csv 2> awk_errors.txt | sort | uniq | sort -t, -k2 -nr > longest.txt`,
          ],
          must: [{ pattern: "\\bawk\\b", message: "Use `awk`." }],
          why: "`2>` stands directly after `awk`, because it belongs to this command. In the new rows, the days are column 2, not column 4.",
        },
      ],
    },
    {
      title: "Shell scripting basics",
      intro: "The script `taxi.sh` gets a place and a distance in kilometers. Example: `./taxi.sh Bethlehem 24`. The file `places.txt` contains the places that the driver knows.",
      parts: [
        {
          kind: "script",
          marks: 2,
          prompt:
            "Complete `taxi.sh`. For `bash taxi.sh Bethlehem 24` and the input `4`, it prints:\n\n`Trip: Bethlehem, 24 km, 2 values`\n\n`Cost: 72 Each: 18`\n\n`Status: 0`",
          file: "taxi.sh",
          setup: sh`printf 'Ramallah\nBethlehem\nTubas\n' > places.txt`,
          starter: `#!/usr/bin/env bash
# 1. Save the first argument in place, the second in km and the number of
#    arguments in values. Print: Trip: PLACE, KM km, VALUES values

# 2. Ask "Passengers: " and save the answer in people

# 3. One kilometer costs 3. Calculate the cost and the part of each passenger.
#    Print: Cost: NUMBER Each: NUMBER

# 4. Search for the place in places.txt. Ignore the case and print no lines.
#    Save the exit status of grep and print: Status: NUMBER
`,
          solution: `#!/usr/bin/env bash
place="$1"
km="$2"
values="$#"
echo "Trip: $place, $km km, $values values"
read -r -p "Passengers: " people
cost=$((km * 3))
each=$((cost / people))
echo "Cost: $cost Each: $each"
grep -qi "$place" places.txt
status=$?
echo "Status: $status"
`,
          checks: [
            { text: "The line `Trip:` shows both arguments and their number", check: sh`echo 4 | bash taxi.sh Bethlehem 24 2>/dev/null | grep -q 'Trip: Bethlehem, 24 km, 2 values' && echo 1 | bash taxi.sh "Beit Sahour" 7 x 2>/dev/null | grep -q 'Trip: Beit Sahour, 7 km, 3 values'` },
            { text: "The script reads the number of passengers from the input", check: sh`a=$(echo 2 | bash taxi.sh Tubas 10 2>/dev/null); b=$(echo 5 | bash taxi.sh Tubas 10 2>/dev/null); echo "$a" | grep -q 'Each: 15' && echo "$b" | grep -q 'Each: 6'` },
            { text: "`Cost` and `Each` are right", check: sh`echo 4 | bash taxi.sh Bethlehem 24 2>/dev/null | grep -q 'Cost: 72 Each: 18' && echo 2 | bash taxi.sh Tubas 11 2>/dev/null | grep -q 'Cost: 33 Each: 16'` },
            { text: "`Status` is 0 for a known place (any case) and 1 for an unknown place", check: sh`o=$(echo 1 | bash taxi.sh tubas 5 2>/dev/null); p=$(echo 1 | bash taxi.sh Paris 5 2>/dev/null); echo "$o" | grep -Eq 'Status: 0 *$' && echo "$p" | grep -Eq 'Status: 1 *$' && ! echo "$o" | grep -q '^Tubas$'` },
          ],
        },
        {
          kind: "command",
          marks: 0.5,
          prompt: "A finished version of `taxi.sh` is in your current directory. It is not executable yet. Write the two commands that give the **owner** execute permission and run the script **directly** (without `bash`) with the arguments `Tubas` and `30`. Separate them with `;` or `&&`. Here the script asks no question.",
          setup: sh`printf '#!/usr/bin/env bash\necho "Trip: $1, $2 km"\n' > taxi.sh`,
          answer: "chmod u+x taxi.sh && ./taxi.sh Tubas 30",
          also: ["chmod u+x taxi.sh; ./taxi.sh Tubas 30", "chmod 744 taxi.sh\n./taxi.sh Tubas 30"],
          must: [{ pattern: "(^|[;&\\s])(\\./|~/)taxi\\.sh\\s", message: "Run it directly with `./taxi.sh`." }],
          why: "`u+x` allows the owner to run the file, and `./` gives its place.",
        },
      ],
    },
    {
      title: "Conditions, loops and functions",
      intro: "The script `gallery.sh` gets a directory and an action. The action is `names` or `total`. Example: `bash gallery.sh pics names`.",
      parts: [
        {
          kind: "script",
          marks: 2,
          prompt:
            "Complete `gallery.sh`. For `bash gallery.sh pics names` it prints:\n\n`*** Gallery ***`\n\n`Found`\n\n`pics/beach.jpg`\n\n`pics/cover.jpg`\n\n`Closing in 3`\n\n`Closing in 2`\n\n`Closing in 1`\n\n`Cover yes`\n\nWith the action `total`, the number of `.jpg` files appears in place of their names.",
          file: "gallery.sh",
          setup: "mkdir pics trips; touch pics/beach.jpg pics/cover.jpg pics/list.txt trips/a.jpg trips/b.jpg trips/c.jpg",
          starter: `#!/usr/bin/env bash
# 1. Save the arguments in dir and action.
#    Define and call a function banner that prints: *** Gallery ***

# 2. If dir is a directory: print Found
#    Otherwise: print No directory and stop with status 1

# 3. case for the action:
#    names          -> a for loop prints every .jpg file in dir
#    total          -> print the number of .jpg files in dir
#    anything else  -> print Unknown action and stop with status 2

# 4. A while loop counts from 3 down to 1 and prints: Closing in NUMBER
#    Then ONE line with && and ||: if cover.jpg in dir is a regular file,
#    print Cover yes, otherwise print Cover no
`,
          solution: `#!/usr/bin/env bash
dir="$1"
action="$2"
banner() {
  echo "*** Gallery ***"
}
banner

if [ -d "$dir" ]; then
  echo "Found"
else
  echo "No directory"
  exit 1
fi

case "$action" in
  names)
    for file in "$dir"/*.jpg; do
      echo "$file"
    done ;;
  total) ls "$dir"/*.jpg | wc -l ;;
  *) echo "Unknown action"; exit 2 ;;
esac

n=3
while [ "$n" -ge 1 ]; do
  echo "Closing in $n"
  n=$((n - 1))
done
[ -f "$dir/cover.jpg" ] && echo "Cover yes" || echo "Cover no"
`,
          checks: [
            { text: "The function `banner` prints the first line", check: sh`grep -Eq '^[[:space:]]*(function[[:space:]]+banner|banner[[:space:]]*\(\))' gallery.sh && [ "$(bash gallery.sh pics names 2>/dev/null | head -n 1)" = "*** Gallery ***" ]` },
            { text: "`Found` for a directory; `No directory` and status 1 for anything else", check: sh`bash gallery.sh pics names 2>/dev/null | grep -qx 'Found' && { o=$(bash gallery.sh pics/list.txt names 2>&1); s=$?; [ "$s" -eq 1 ] && echo "$o" | grep -qx 'No directory'; }` },
            {
              text: "`names`, `total` and a wrong action work",
              check: sh`bash gallery.sh trips names 2>/dev/null | grep -c '\.jpg$' | grep -qx 3 && ! bash gallery.sh pics names 2>/dev/null | grep -q 'list.txt' && bash gallery.sh trips total 2>/dev/null | grep -Eqx ' *3' && { o=$(bash gallery.sh pics print 2>&1); s=$?; [ "$s" -eq 2 ] && echo "$o" | grep -qx 'Unknown action'; }`,
            },
            { text: "The countdown and the line about the cover are right", check: sh`[ "$(bash gallery.sh pics total 2>/dev/null | tail -n 4)" = "$(printf 'Closing in 3\nClosing in 2\nClosing in 1\nCover yes')" ] && [ "$(bash gallery.sh trips total 2>/dev/null | tail -n 1)" = "Cover no" ]` },
          ],
        },
        {
          kind: "command",
          marks: 0.5,
          prompt: "A finished version of `gallery.sh` is in your current directory. Write **one line** with `&&` that gives the owner execute permission and then runs the script directly with the arguments `pics` and `total`.",
          setup: sh`mkdir pics; touch pics/a.jpg; printf '#!/usr/bin/env bash\necho "Directory $1, action $2"\n' > gallery.sh`,
          answer: "chmod u+x gallery.sh && ./gallery.sh pics total",
          also: ["chmod 744 gallery.sh && ./gallery.sh pics total"],
          must: [{ pattern: "&&\\s*(\\./|~/)gallery\\.sh", message: "Connect the commands with `&&` and run the script with `./`." }],
          why: "`&&` starts the script only when `chmod` succeeds.",
        },
      ],
    },
  ],
};
