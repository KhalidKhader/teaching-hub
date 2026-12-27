import type { UnixLesson } from "../../types/content";

const lesson: UnixLesson = {
  id: "unix-r2",
  number: 2,
  tag: "Review 2",
  part: "midterm",
  title: "Command Line, Environment and Paths",
  subtitle: "Options and arguments, help, variables and PATH, the directory tree, paths, ls and stat",
  weeks: "Weeks 3–4",
  clos: { official: ["CSLO1", "CSLO2"], practiced: [] },
  objectives: [
    "Name the **command**, the **option** and the **argument** in a command line.",
    "Find help with `man`, `--help` and `help`, and identify a command with `type` and `which`.",
    "Create a variable, **export** it, and explain how the shell uses **PATH**.",
    "Know what the main directories are for: `/`, `/home`, `/root`, `/etc`, `/usr/bin`, `/tmp`.",
    "Move in the tree with **absolute** and **relative** paths and the shortcuts `~`, `..` and `-`.",
    "Read the output of `ls` and `stat`, and explain the three **timestamps**.",
  ],
  concepts: [
    {
      title: "Command, option, argument",
      body: `A command line has up to three kinds of words, with **spaces** between them:

| Part | Question | In \`ls -l /home\` |
| --- | --- | --- |
| **Command** | What to do? | \`ls\` |
| **Option** (flag) | How to do it? | \`-l\` (long format) |
| **Argument** | On what? | \`/home\` |

- A short option has one hyphen and one letter: \`-a\`. You can join them: \`-l -a\` is \`-la\`.
- A long option has two hyphens and a word: \`--all\`.
- Linux is **case-sensitive**: \`-r\` and \`-R\` are different options, and \`Notes.txt\` is not \`notes.txt\`.`,
      code: `$ ls-l
ls-l: command not found
$ ls -d /home
/home`,
      lang: "text",
      callout: { tone: "warn", text: "No space, no option. The shell reads `ls-l` as the name of one command." },
    },
    {
      title: "Which help do I need?",
      body: `| You want | Use |
| --- | --- |
| the full manual of a program | \`man ls\` (leave with \`q\`) |
| a quick list of options | \`ls --help\` |
| help for a command inside Bash | \`help cd\` |
| to know **what kind** of command it is | \`type cd\` |
| to know **where** a program file is | \`which ls\` |

A **built-in** command is part of Bash. An **external** command is a file, for example in \`/usr/bin\`. \`which\` searches only for files, so it finds nothing for \`cd\`.`,
      code: `$ type cd
cd is a shell builtin
$ type cat
cat is /usr/bin/cat
$ which cat
/usr/bin/cat
$ which cd`,
      lang: "text",
      callout: { tone: "tip", text: "**Why is `cd` built in?** An external program runs in a child process. A child cannot change the working directory of its parent, the shell." },
    },
    {
      title: "Variables and `export`",
      body: `A variable stores a value under a name. Write **no spaces** around \`=\`. Put \`$\` before the name to read the value.

- A **shell variable** exists only in the current shell.
- An **environment variable** is exported: child processes (programs and scripts you start) get a copy.

Useful ones: \`HOME\`, \`USER\`, \`SHELL\`, \`PWD\`, \`PATH\`. \`printenv\` lists the environment.`,
      code: `$ TEAM="Night Shift"
$ echo "$TEAM"
Night Shift
$ bash -c 'echo "child sees: $TEAM"'
child sees: 
$ export TEAM
$ bash -c 'echo "child sees: $TEAM"'
child sees: Night Shift`,
      lang: "text",
      callout: { tone: "warn", text: "`TEAM = \"Night Shift\"` gives `TEAM: command not found`. With spaces, Bash thinks that `TEAM` is a command and `=` is its argument." },
    },
    {
      title: "PATH: where the shell looks for commands",
      body: `\`PATH\` is a list of directories with \`:\` between them. When you type a name without \`/\`, Bash searches these directories from left to right.

The current directory is **not** in PATH, for security. To run a script in the current directory, tell Bash where it is: \`./hello.sh\`. The dot means "this directory".

To add a directory, keep the old value: \`export PATH="$HOME/tools:$PATH"\`. This works until you close the terminal.`,
      setup: `mkdir tools
printf '#!/usr/bin/env bash\\necho "Tools are ready"\\n' > tools/hello.sh
chmod +x tools/hello.sh
cd tools`,
      code: `$ hello.sh
hello.sh: command not found
$ ./hello.sh
Tools are ready
$ export PATH="$HOME/tools:$PATH"
$ hello.sh
Tools are ready`,
      lang: "text",
      callout: { tone: "warn", text: "`export PATH=\"$HOME/tools\"` deletes the old list. After it, even `ls` is not found. Open a new terminal to repair it." },
    },
    {
      title: "One tree that starts at `/`",
      body: `Every file is somewhere under the root directory \`/\`. There are no drive letters as in Windows.

| Directory | Holds |
| --- | --- |
| \`/\` | the top of the whole tree |
| \`/home\` | the home directories of normal users |
| \`/root\` | the home directory of the user root |
| \`/etc\` | configuration files of the system |
| \`/usr/bin\` | programs (\`/bin\` is a link to it) |
| \`/tmp\` | temporary files, may be deleted |
| \`/var\` | data that changes, such as logs |
| \`/dev\`, \`/proc\` | devices, processes |`,
      code: `$ ls /home
omar  sara  student
$ ls /root
ls: cannot open directory '/root': Permission denied`,
      lang: "text",
      callout: { tone: "tip", text: "Two different things with a similar name: `/` is the **root directory**, `/root` is the **home of the user root**." },
    },
    {
      title: "Absolute or relative path?",
      body: `- An **absolute** path starts with \`/\`. It means the same place from everywhere: \`/home/student/Music\`.
- A **relative** path starts from where you are now: \`Music\`, \`../Music\`.

| Shortcut | Means |
| --- | --- |
| \`.\` | this directory |
| \`..\` | the parent directory (one level up) |
| \`~\` | your home directory |
| \`cd\` alone | go home, like \`cd ~\` |
| \`cd -\` | go back to the previous directory |`,
      setup: "mkdir -p shop/orders shop/invoices",
      code: `$ cd shop/orders
$ pwd
/home/student/shop/orders
$ cd ../invoices
$ pwd
/home/student/shop/invoices
$ cd ../..
$ pwd
/home/student
$ cd -
/home/student/shop/invoices`,
      lang: "text",
      callout: { tone: "tip", text: "How to solve a path question: write your current directory, then cross out one name from the end for every `..`." },
    },
    {
      title: "`ls`: names, details, hidden files",
      body: `A name that starts with a dot is **hidden**. \`ls\` does not show it, but it is not protected or encrypted.

| Command | Shows |
| --- | --- |
| \`ls\` | names |
| \`ls -a\` | also hidden names, and \`.\` and \`..\` |
| \`ls -l\` | permissions, owner, group, size, time |
| \`ls -lh\` | sizes such as \`4.0K\` |
| \`ls -ld docs\` | the directory itself, not its contents |
| \`ls -R\` | everything below, too |`,
      setup: "mkdir web; cd web; touch index.html .settings",
      code: `$ ls
index.html
$ ls -a
.  ..  index.html  .settings`,
      lang: "text",
    },
    {
      title: "`stat` and the three timestamps",
      body: `\`stat FILE\` shows everything about a file: size, inode, links, permissions and three times.

| Time | Changes when |
| --- | --- |
| **Access** | the content is **read** (not at every read, to save work) |
| **Modify** | the **content** is changed |
| **Change** | the content **or the metadata** (permissions, owner) is changed |

So \`chmod\` updates Change but not Modify. Editing the file updates both. \`ls -l\` shows the Modify time.`,
      setup: "printf 'Menu: soup, rice\\n' > menu.txt; sleep 60; chmod 600 menu.txt",
      code: `$ stat menu.txt
  File: menu.txt
  Size: 17        	Blocks: 8          IO Block: 4096   regular file
Device: 8,2	Inode: 131242      Links: 1
Access: (0600/-rw-------)  Uid: ( 1000/ student)   Gid: ( 1000/ student)
Access: 2026-12-27 10:00:00.000000000 +0200
Modify: 2026-12-27 10:00:00.000000000 +0200
Change: 2026-12-27 10:01:00.000000000 +0200
 Birth: 2026-12-27 10:00:00.000000000 +0200`,
      lang: "text",
      callout: { tone: "warn", text: "\"Change\" is **not** the creation time. The creation time is \"Birth\"." },
    },
  ],
  visual: { kind: "tree" },
  visualIntro: "Click a directory to stand in it, then practice: which absolute path leads to the target, and which relative path? Watch how each `..` moves you one level up.",
  session: {
    title: "Find your way in a project",
    intro: "You receive a project directory from a colleague. Look around, move with short paths, and find out why its script does not start.",
    setup: `mkdir -p project/src project/docs
printf 'version=2\\n' > project/.config
printf 'Read me first\\n' > project/docs/readme.txt
printf '#!/usr/bin/env bash\\necho "Project: $DEMO"\\n' > project/start.sh
chmod +x project/start.sh`,
    steps: [
      { cmd: "cd project", note: "A relative path: `project` is inside the current directory. `cd` prints nothing when it works." },
      { cmd: "ls", note: "Two directories and a script. Is that all?" },
      { cmd: "ls -a", note: "Now you also see `.config`. The dot at the start hides it from a plain `ls`." },
      { cmd: "cd docs", note: "One level down." },
      { cmd: "pwd", note: "`pwd` always prints an absolute path. Check it before you move or delete files." },
      { cmd: "cd ../src", note: "Up to `project`, then down to `src`, in one command." },
      { cmd: "cd -", note: "Back to the previous directory. This form of `cd` prints where you are now." },
      { cmd: "cd ..", note: "Up to `project`, where the script is." },
      { cmd: "./start.sh", note: "`./` says \"in this directory\". The script runs, but the name after `Project:` is empty: the variable `DEMO` does not exist." },
      { cmd: "DEMO=\"Library\"; ./start.sh", note: "Still empty. The variable exists in your shell, but the script is a child process and does not get it." },
      { cmd: "export DEMO; ./start.sh", note: "After `export`, the child process gets a copy of the variable." },
      { cmd: "type cd ls", note: "`cd` is part of Bash. On Ubuntu `ls` is an **alias**: a short name for `ls --color=auto`." },
      { cmd: "cd; pwd", note: "`cd` without an argument always brings you home." },
    ],
    activity: [
      "Pairs, books closed. Partner A says a directory, partner B writes the relative path from the current directory. Check with `cd` and `pwd`.",
      "Stand in `/usr/bin`. Go to `/usr/share` in two ways: with an absolute path and with a relative path.",
      "Predict what `cd /; cd ..; pwd` prints. Then run it. Why is there no error?",
      "Create a file, wait one minute and use `chmod 600` on it. Predict which of the three times is new. Check with `stat`.",
      "Write one line with a command, two options and one argument. Your partner names each part.",
    ],
  },
  mistakes: [
    { problem: "`bash: cd: Projects: No such file or directory`", reason: "The path is relative and you are in another directory, or the capital letters are different.", fix: "Run `pwd` and `ls`. Then use the exact name or an absolute path." },
    { problem: "`backup.sh: command not found`, but `ls` shows the file", reason: "The current directory is not in PATH.", fix: "Run it with `./backup.sh`." },
    { problem: "`CITY = \"Nablus\"` prints `CITY: command not found`", reason: "The spaces make `CITY` a command.", fix: "`CITY=\"Nablus\"`, without spaces." },
    { problem: "`cd /Documents` fails, but the directory is in your home", reason: "The `/` at the start means the top of the tree.", fix: "Use `cd ~/Documents`, or `cd Documents` when you are at home." },
    { problem: "`ls`, `cat` and other commands are \"not found\" after you changed PATH", reason: "The old list was replaced: `export PATH=\"$HOME/tools\"`.", fix: "Open a new terminal. Next time add `:$PATH` at the end." },
    { problem: "`which cd` prints nothing, so the student writes \"cd does not exist\"", reason: "`which` searches only for program files. `cd` is built into Bash.", fix: "Use `type cd`." },
  ],
  drills: [
    { task: "List the contents of the directory `/etc/ssh`. Use an **absolute** path.", setup: "cd Music", answer: "ls /etc/ssh", must: [{ pattern: "\\s/etc/ssh", message: "Use the absolute path: it starts with a slash." }], why: "An absolute path starts with `/` and works from every directory." },
    { task: "List **all** entries of the current directory, also the hidden ones, in the **long** format.", setup: "mkdir site; cd site; touch page.html .htaccess", answer: "ls -la", also: ["ls -al", "ls -l -a", "ls -a -l"], why: "`-a` adds the hidden names and `-l` adds the details. You can join short options." },
    { task: "You are in `/home/student/course/week3/data`. Go to `/home/student/course` with a **relative** path.", setup: "mkdir -p course/week3/data; cd course/week3/data", answer: "cd ../..", also: ["cd ../../"], must: [{ pattern: "^(?!.*(~|HOME|/home)).*\\.\\.", message: "Use a relative path with two dots." }], why: "Each `..` goes one level up: first to `week3`, then to `course`." },
    { task: "You are in `/home/student/course/week3`. Go to its neighbor `/home/student/course/week4` with **one** command and a **relative** path.", setup: "mkdir -p course/week3 course/week4; cd course/week3", answer: "cd ../week4", also: ["cd ../week4/"], must: [{ pattern: "^(?!.*(~|HOME|/home|;|&&)).*\\.\\.", message: "Use one `cd` with a relative path." }], why: "Go up to the parent, then down to the neighbor." },
    { task: "You are deep in the system, in `/usr/share`. Go to your home directory with the **shortest** way: do not write `/home/student`.", setup: "cd /usr/share", answer: "cd", also: ["cd ~", "cd $HOME", "cd \"$HOME\""], must: [{ pattern: "^(?!.*/home)", message: "Use a shortcut, not the full path." }], why: "`cd` alone and `cd ~` both go home." },
    { task: "You were in `/var/log` and moved to `/etc`. Go back to the previous directory with the special argument of `cd`.", setup: "cd /var/log; cd /etc", answer: "cd -", why: "`cd -` goes to the previous directory and prints its path." },
    { task: "Find out what kind of command `pwd` is: built into the shell, or a program file?", answer: "type pwd", why: "`type` knows built-in commands, aliases and files. `which` knows only files, so here it would mislead you." },
    { task: "Create a variable `BRANCH` with the value `Jenin Office`. Child processes must see it.", answer: "export BRANCH=\"Jenin Office\"", also: ["export BRANCH='Jenin Office'", "BRANCH=\"Jenin Office\"; export BRANCH"], why: "No spaces around `=`, quotes because the value has a space, and `export` for the child processes." },
    { task: "Add the directory `/home/student/scripts` to the **beginning** of PATH. Keep all the old directories.", setup: "mkdir scripts", answer: "export PATH=\"$HOME/scripts:$PATH\"", also: ["PATH=\"$HOME/scripts:$PATH\"", "export PATH=/home/student/scripts:$PATH"], why: "`$PATH` at the end keeps the old list. PATH is already exported, so `export` is allowed but not necessary." },
    { task: "The script `welcome.sh` is in the current directory and has execute permission. Run it **directly**, without writing `bash`.", setup: "printf '#!/usr/bin/env bash\\necho \"Welcome to the lab\"\\n' > welcome.sh; chmod +x welcome.sh", answer: "./welcome.sh", also: ["~/welcome.sh", "/home/student/welcome.sh"], must: [{ pattern: "^(?!\\s*(ba)?sh\\b)", message: "Run the script directly, without `bash`." }], why: "The current directory is not in PATH, so you must give a path. `./` is the shortest one." },
  ],
  check: {
    question: "Your current directory is `/home/lina/photos/2025`. Which directory do you reach with `cd ../../music`?",
    options: ["`/home/lina/photos/music`", "`/home/lina/music`", "`/home/music`", "`/music`"],
    answer: 1,
    explanation: "The first `..` goes to `/home/lina/photos`, the second to `/home/lina`. Then `music` goes down to `/home/lina/music`.",
  },
  labs: [
    {
      id: "unix-r2-lab1",
      title: "Make a downloaded tool work from everywhere",
      scenario: "You downloaded a small tool. It is in `~/Downloads/kit`. You want to describe it, and then run it from any directory. Save every answer file in your home directory. Work in one terminal: the settings of PATH and variables belong to the terminal.",
      setup: `mkdir Downloads/kit
printf '#!/usr/bin/env bash\\necho "Kit is ready for $PROJECT"\\n' > Downloads/kit/kit-status
chmod 755 Downloads/kit/kit-status
printf 'version=1.4\\n' > Downloads/kit/.version
printf 'Run kit-status to test the kit.\\n' > Downloads/kit/readme.txt`,
      tasks: [
        { text: "Save the **absolute path** of the directory `kit` (one line) in `where.txt`.", check: "[ \"$(sed 's:/*$::' where.txt)\" = /home/student/Downloads/kit ]" },
        { text: "Save the names of **all** entries of `kit`, also the hidden ones, in `all.txt`.", check: "grep -Eq '(^|[ /])\\.version$' all.txt && grep -q kit-status all.txt && grep -q readme.txt all.txt" },
        { text: "Save the full information of `kit/readme.txt` (size, inode, all times) in `info.txt`.", check: "grep -q 'readme.txt' info.txt && grep -q Inode: info.txt && grep -q ^Modify: info.txt && grep -q ^Change: info.txt" },
        { text: "Save what Bash says about the kind of the command `export` in `kind.txt`.", check: "grep -q builtin kind.txt && grep -q export kind.txt" },
        { text: "Change PATH so that the command `kit-status` runs from every directory. All other commands must still work.", check: "cd / && kit-status >/dev/null && [ \"$(which cat)\" = /usr/bin/cat ] && case \":$PATH:\" in *:/home/student/Downloads/kit:*|*:/home/student/Downloads/kit/:*) true ;; *) false ;; esac" },
        { text: "Create the variable `PROJECT` with the value `Unix Final`, so that `kit-status` prints `Kit is ready for Unix Final`.", check: "[ \"$(Downloads/kit/kit-status)\" = 'Kit is ready for Unix Final' ]" },
      ],
      hints: [
        "`pwd` prints an absolute path. Use `>` to save the output of a command.",
        "Two different commands tell you about files: one lists a directory, one shows all the metadata of one file.",
        "PATH contains **directories**, not files. Do not forget to keep the old value.",
        "`kit-status` is a child process of your shell. What must you do so that it sees your variable?",
      ],
      solution: `cd Downloads/kit
pwd > ~/where.txt
ls -a > ~/all.txt
stat readme.txt > ~/info.txt
cd
type export > kind.txt
export PATH="$HOME/Downloads/kit:$PATH"
export PROJECT="Unix Final"
kit-status`,
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "In the command `head -n 5 grades.txt`, what is `grades.txt`?",
      options: ["An argument: the file that the command works on", "An option: it changes how `head` works", "A variable: the shell replaces it with its value", "A command: it runs after `head` ends"],
      answer: 0,
      explanation: "An argument tells the command **what** to work on. The option here is `-n`, with the value 5: it changes **how** the command works.",
    },
    {
      kind: "mcq",
      prompt: "A student runs the command below and then types `ls`. What happens?",
      code: `export PATH="$HOME/bin"`,
      lang: "bash",
      options: ["`ls` works, because it is built into Bash", "`ls` lists the directory `~/bin` and nothing else", "`ls: command not found`, because `/usr/bin` is no longer in PATH", "`ls` works, because `export` adds to the old value"],
      answer: 2,
      explanation: "The old value of PATH was replaced. The shell now searches only `~/bin`, and `ls` is in `/usr/bin`. The safe form is `export PATH=\"$HOME/bin:$PATH\"`.",
    },
    {
      kind: "mcq",
      prompt: "A file was written at 09:00. At 11:00 the owner runs `chmod 600` on it and nothing else. What does `stat` show?",
      options: ["Modify 11:00 and Change 11:00", "Modify 11:00 and Change 09:00", "Modify 09:00 and Change 09:00", "Modify 09:00 and Change 11:00"],
      answer: 3,
      explanation: "`chmod` changes the permissions. They are metadata, so only the Change time is new. The content is the same, so Modify stays at 09:00.",
    },
    {
      kind: "mcq",
      prompt: "You need a short explanation of `cd`. `which cd` prints nothing. Which command gives you help about it?",
      options: ["`which -a cd`", "`help cd`", "`stat cd`", "`printenv cd`"],
      answer: 1,
      explanation: "`cd` is built into Bash, and `help` explains the built-in commands. `which` searches only for program files.",
    },
    {
      kind: "tf",
      prompt: "A file named `.passwords.txt` is protected: other users cannot read it because it is hidden.",
      answer: false,
      explanation: "The dot only hides the name from a plain `ls`. `ls -a` shows it. Only the **permissions** decide who can read a file.",
    },
    {
      kind: "short",
      prompt: "Explain the difference between an **absolute** and a **relative** path. Give one example of each for the directory `Pictures` in the home of `student`, when you are in `/home/student/Music`.",
      modelAnswer: "An **absolute** path starts at the root directory `/` and means the same place from every directory: `/home/student/Pictures`. A **relative** path starts from the current directory, so its meaning depends on where you are: `../Pictures`.",
      rubric: ["Absolute: starts with `/`, from the root directory", "Relative: starts from the current working directory", "Absolute example: `/home/student/Pictures`", "Relative example from `Music`: `../Pictures`"],
    },
    {
      kind: "trace",
      prompt: "What does this script print? Think about which variable a child process can see.",
      code: `#!/usr/bin/env bash
city="Tulkarm"
export campus="Ramallah"
bash -c 'echo "1: $city"'
bash -c 'echo "2: $campus"'
echo "3: $city"`,
      lang: "bash",
      answer: `1: 
2: Ramallah
3: Tulkarm`,
      explanation: "`city` is only a shell variable, so the first child process sees nothing. `campus` is exported, so the second child sees it. The last line runs in the shell itself, where `city` exists.",
    },
    {
      kind: "bugfix",
      prompt: "The script should go to the directory `reports` in the home directory and print the path. It prints an error. What is wrong?",
      buggyCode: `#!/usr/bin/env bash
mkdir -p "$HOME/reports"
cd /reports
pwd`,
      fixedCode: `#!/usr/bin/env bash
mkdir -p "$HOME/reports"
cd "$HOME/reports"
pwd`,
      lang: "bash",
      options: ["`cd` does not work inside a script", "`/reports` starts at the root directory, not in the home", "`mkdir -p` creates the directory only after the script ends", "`pwd` must be written before `cd`"],
      answer: 1,
      explanation: "A path that starts with `/` is absolute, so the script looks for `reports` at the top of the tree. Write `\"$HOME/reports\"` or `~/reports`.",
    },
  ],
};

export default lesson;
