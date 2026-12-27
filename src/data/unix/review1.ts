import type { UnixLesson } from "../../types/content";

const lesson: UnixLesson = {
  id: "unix-r1",
  number: 1,
  tag: "Review 1",
  part: "midterm",
  title: "UNIX, Linux and Processes",
  subtitle: "Kernel and distribution, virtual machine, terminal and shell, user space, system calls, jobs",
  weeks: "Weeks 1–2",
  clos: { official: ["CSLO1"], practiced: ["CSLO2"] },
  objectives: [
    "Explain the difference between **UNIX**, the **Linux kernel** and a **Linux distribution**.",
    "Tell the **host** from the **guest** operating system, and say what a **snapshot** is for.",
    "Explain the difference between a **terminal** and a **shell**.",
    "Describe how a program in **user space** uses a **system call** to ask the kernel for a service.",
    "List processes with `ps` and `top`, and start and stop a **background job**.",
  ],
  concepts: [
    {
      title: "UNIX, Linux and open source",
      body: `**UNIX** is a family of operating systems that started at Bell Laboratories in 1969. **Linux** is a kernel that Linus Torvalds started in 1991. It follows the same ideas as UNIX, so we call it *UNIX-like*. It is not a copy of UNIX.

Both are:

- **multiuser**: many people have accounts on one computer, each with their own files and permissions
- **multitasking**: many programs make progress at the same time

Linux is **open source**: everyone may read, use, change and share its source code. Developers around the world find errors, fix them and build their own versions.`,
      callout: { tone: "tip", text: "Multi**user** is about people and permissions. Multi**tasking** is about programs. Do not mix them in a written answer." },
    },
    {
      title: "Kernel or distribution?",
      body: `| | Linux kernel | Linux distribution |
| --- | --- | --- |
| What it is | the core of the operating system | a complete operating system |
| Its job | manages the CPU, memory, processes, files and devices | gives you everything you need to work |
| Contains | only the kernel | the kernel, a shell, utilities, a package manager, applications |
| Examples | Linux 6.8 | Ubuntu, Debian, Fedora |

Think of a car: the kernel is the engine, the distribution is the whole car.`,
      code: `$ uname -s
Linux
$ grep PRETTY_NAME /etc/os-release
PRETTY_NAME="Ubuntu 24.04.1 LTS"`,
      lang: "text",
      callout: { tone: "info", text: "`uname` asks the **kernel** for its name. The file `/etc/os-release` describes the **distribution**." },
    },
    {
      title: "Virtual machine: host, guest, snapshot",
      body: `A **virtual machine** (VM) is a computer made of software. It runs inside your real computer and has its own virtual CPU, memory and disk.

| Word | Meaning | Example |
| --- | --- | --- |
| **Host** | the system that runs directly on the real computer | Windows |
| **Guest** | the system that runs inside the VM | Ubuntu |
| **VirtualBox** | the program that runs the VM | it is neither host nor guest |
| **ISO file** | the image you install the guest from | the Ubuntu ISO |
| **Snapshot** | the saved state of a VM | go back to it after a mistake |

We use a VM because a mistake inside the guest normally does not harm the host.`,
      callout: { tone: "tip", text: "Read the question slowly. \"Windows inside VirtualBox on an Ubuntu laptop\" turns the answer around: Ubuntu is the host and Windows is the guest." },
    },
    {
      title: "Terminal, shell and prompt",
      body: `- The **terminal** is the window. You type in it and it shows the output.
- The **shell** is the program inside it. It reads your command, understands it and runs it. Our shell is **Bash**.

If you change the color or the font, you change the terminal. If you type \`pwd\`, the shell does the work.

The shell shows a **prompt** when it is ready:

| Part of \`student@ubuntu:~$\` | Meaning |
| --- | --- |
| \`student\` | your username |
| \`ubuntu\` | the name of the computer |
| \`~\` | the current directory (\`~\` is your home) |
| \`$\` | a normal user. \`#\` means root. |`,
      code: `$ whoami
student
$ hostname
ubuntu
$ echo $SHELL
/bin/bash`,
      lang: "text",
    },
    {
      title: "User space, kernel space and system calls",
      body: `| User space | Kernel space |
| --- | --- |
| your programs, utilities and the shell | the kernel only |
| limited rights | full access to the hardware |
| if a program crashes, the system goes on | if the kernel crashes, everything stops |

A program cannot touch the disk itself. It asks the kernel with a **system call**. When \`cat notes.txt\` runs:

1. \`cat\` calls \`open()\` and \`read()\`.
2. The kernel checks the **permissions**.
3. The kernel reads the file from the disk.
4. \`cat\` receives the text, or an error.`,
      code: `$ cat /etc/shadow
cat: /etc/shadow: Permission denied`,
      lang: "text",
      callout: { tone: "tip", text: "Why two spaces? For **protection and stability**: a normal program cannot damage the system or read the private data of others." },
    },
    {
      title: "Processes: `ps` and `top`",
      body: `A **program** is a file on the disk. A **process** is a program that is running. Every process has a number, the **PID** (process ID).

| Column of \`ps\` | Meaning |
| --- | --- |
| PID | the number of the process |
| TTY | the terminal it belongs to |
| TIME | the CPU time it has used |
| CMD | the command that started it |

- \`ps\` prints a list **once**, like a photo. \`ps -ef\` shows the processes of the whole system.
- \`top\` shows a **live** list with CPU and memory, like a video. Press \`q\` to leave.`,
      code: `$ ps
    PID TTY          TIME CMD
   5400 pts/0    00:00:00 bash
   5407 pts/0    00:00:00 ps`,
      lang: "text",
      callout: { tone: "info", text: "Bash starts an external program as a **child process**. The child gets its own PID, does its work and ends." },
    },
    {
      title: "Background jobs, and how to stop them",
      body: `Put \`&\` at the end and the command runs in the **background**. You get the prompt back at once.

\`[1] 5407\` means: **job number** 1 in this shell, **PID** 5407 in the whole system.

| You want to stop | Use |
| --- | --- |
| a command in the foreground (no prompt) | **Ctrl + C** |
| a job of this terminal | \`kill %1\` (job number with \`%\`) |
| any process of yours | \`kill 5407\` (PID) |

\`jobs\` lists the jobs of this terminal.`,
      code: `$ sleep 300 &
[1] 5407
$ jobs
[1]+  Running                 sleep 300 &
$ kill %1
$ jobs
[1]+  Terminated              sleep 300`,
      lang: "text",
      callout: { tone: "warn", text: "`kill 1` is not `kill %1`. Without `%` the number is a PID, and process 1 is the first process of the whole system." },
    },
    {
      title: "`/proc`: files that are not on the disk",
      body: `Linux shows many things as files, so the same tools (\`cat\`, \`grep\`, \`less\`) can read them.

\`/proc\` is a **virtual file system**. The kernel creates its files in memory at the moment you read them. They are not saved on the disk.

| Path | Shows |
| --- | --- |
| \`/proc/meminfo\` | memory |
| \`/proc/cpuinfo\` | processor |
| \`/proc/uptime\` | seconds since the start |
| \`/proc/5400/\` | the process with PID 5400 (on a real Ubuntu) |

The size of such a file is 0, but it has content when you read it.`,
      code: `$ stat -c '%s bytes: %n' /proc/meminfo
0 bytes: /proc/meminfo
$ head -n 1 /proc/meminfo
MemTotal:        4009676 kB`,
      lang: "text",
    },
  ],
  visual: { kind: "layers" },
  visualIntro: "Choose an action and follow it from the user down to the hardware and back. Notice which layers are in user space, and where the system call crosses into kernel space.",
  session: {
    title: "First minutes on an unknown computer",
    intro: "You sit down at a Linux computer in the lab. Find out who you are and which system it runs, then start a slow job, watch it and stop it.",
    steps: [
      { cmd: "whoami", note: "The shell starts the program `whoami`. It prints the username of your account." },
      { cmd: "uname -sr", note: "The name and the release number of the **kernel**. This says nothing about Ubuntu." },
      { cmd: "grep PRETTY_NAME /etc/os-release", note: "The name of the **distribution**. The kernel and the distribution have different version numbers." },
      { cmd: "ps", note: "A photo of the processes in this terminal: `bash` (your shell) and `ps` itself." },
      { cmd: "sleep 600 &", note: "`sleep` waits 600 seconds. With `&` the prompt comes back at once. The first number is the job number, the second is the PID." },
      { cmd: "ps", note: "`sleep` is now in the list. Compare its PID with the number that Bash printed." },
      { cmd: "jobs", note: "`jobs` shows only the jobs of this terminal, with their job numbers." },
      { cmd: "kill %1", note: "Stops job 1. When `kill` works, it prints nothing. You can also write the PID without `%`." },
      { cmd: "jobs", note: "Bash reports the job as Terminated. If you type `jobs` again, the list is empty." },
      { cmd: "ls -l /proc/uptime", note: "The size is 0 bytes, because this file is not stored on the disk." },
      { cmd: "cat /proc/uptime", note: "It still has content: the kernel writes the seconds since the start when you read it. Run it twice and the first number grows." },
    ],
    activity: [
      "Work in pairs. One person types, the other explains. Change roles after each step.",
      "Before you type `sleep 600 &`, predict: will you wait 10 minutes? What will Bash print?",
      "Run `sleep 600` **without** `&`. Try to type `whoami`. Then press Ctrl + C and explain what happened.",
      "Start three background jobs with different times. Stop only the second one. Check with `jobs`.",
      "Close the notes. Explain to your partner in two sentences: kernel and distribution, terminal and shell, `ps` and `top`.",
    ],
  },
  mistakes: [
    { problem: "`kill 1` prints `bash: kill: (1) - Operation not permitted`", reason: "Without `%` the number is a PID. PID 1 is the first process of the system and belongs to root.", fix: "Write `kill %1` for job 1, or use the PID that Bash printed." },
    { problem: "The terminal \"hangs\" after `sleep 500`: no prompt, and commands do nothing", reason: "The command runs in the foreground, so the shell waits for it.", fix: "Press Ctrl + C to stop it. Add `&` next time." },
    { problem: "`pss: command not found`", reason: "The name is wrong, or the program is not installed. The shell did not find a program with this name.", fix: "Check the spelling: `ps`." },
    { problem: "\"Ubuntu is the kernel\" or \"Bash is the kernel\" in an exam answer", reason: "Ubuntu is a distribution and Bash is a shell. Both use the kernel.", fix: "Remember: the kernel is **Linux**. Only the kernel works in kernel space." },
    { problem: "\"The guest is VirtualBox\"", reason: "VirtualBox is only the program that runs the virtual machine.", fix: "Host = the system on the real computer. Guest = the system inside the VM." },
    { problem: "`ps` does not show the program you look for", reason: "`ps` alone lists only the processes of this terminal.", fix: "Use `ps -ef` for all processes, or `top`." },
  ],
  drills: [
    { task: "Print the username of the account you are using.", answer: "whoami", also: ["id -un"], why: "`whoami` prints the username. `pwd` prints the directory and `hostname` prints the name of the computer." },
    { task: "Print the name of this computer.", answer: "hostname", also: ["uname -n"], why: "The name of the computer is the part after `@` in the prompt." },
    { task: "Print the kernel name **and** the kernel release on one line, with one command.", answer: "uname -sr", also: ["uname -s -r", "uname -rs"], why: "`-s` is the kernel name and `-r` is the release. You can write short options together." },
    { task: "Print the line of `/etc/os-release` that contains `PRETTY_NAME`.", answer: "grep PRETTY_NAME /etc/os-release", also: ["grep 'PRETTY_NAME' /etc/os-release", "cat /etc/os-release | grep PRETTY_NAME"], why: "`/etc` holds the configuration of the system. This file describes the distribution, not the kernel." },
    { task: "Start `sleep 900` in the **background**, so that you can keep using the terminal.", answer: "sleep 900 &", why: "`&` at the end asks the shell not to wait. Bash prints the job number and the PID." },
    { task: "Two jobs are running in this terminal: job 1 is `sleep 700` and job 2 is `sleep 800`. Stop **job 2** only. Use the job number.", setup: "sleep 700 &\nsleep 800 &", answer: "kill %2", also: ["kill -15 %2"], must: [{ pattern: "%2", message: "Use the job number: a percent sign and the number of the job." }], why: "`%2` means job number 2. `kill 2` would mean the process with PID 2." },
    { task: "Show a list of the background jobs of this terminal.", setup: "sleep 1500 &", answer: "jobs", why: "`jobs` knows only the jobs of the current shell. `ps` shows processes with their PIDs." },
    { task: "Show **all** processes of the system in the full format, with the columns UID, PID and PPID.", answer: "ps -ef", also: ["ps -e -f", "ps -A -f"], must: [{ pattern: "^\\s*ps\\s+-(?=.*[eA])(?=.*f)[eAf -]+\\s*$", message: "Use `ps` with the option for every process and the option for the full format." }], ignoreOutput: true, why: "`-e` selects every process and `-f` asks for the full format. PPID is the PID of the parent process." },
    { task: "Print the first line of the virtual file `/proc/meminfo`. It shows the total memory.", answer: "head -n 1 /proc/meminfo", also: ["head -1 /proc/meminfo", "grep MemTotal /proc/meminfo"], why: "You read it like a normal file, but the kernel creates the text at this moment." },
  ],
  check: {
    question: "Rana types `cat plan.txt`. Which part of the system decides whether Rana may read this file?",
    options: ["The terminal, before it shows the text", "Bash, when it reads the command line", "The kernel, when `cat` makes a system call", "The program `cat`, before it asks the kernel"],
    answer: 2,
    explanation: "Bash only starts `cat`. `cat` asks the kernel to open the file with a system call, and the kernel checks the permissions. No program in user space can go around this check.",
  },
  labs: [
    {
      id: "unix-r1-lab1",
      title: "Report about a lab computer",
      scenario: "The lab supervisor wants a short report about this computer: which system it runs, and proof that you can start and stop a background job. Save the facts in the directory `~/PcReport`. To save the output of a command in a file, write `>` and the file name after it, for example `whoami > user.txt`.",
      tasks: [
        { text: "Create the directory `PcReport` in your home directory. Save the **kernel name and release** (one line) in `PcReport/kernel.txt`.", check: "grep -q \"$(uname -s)\" PcReport/kernel.txt && grep -q \"$(uname -r)\" PcReport/kernel.txt" },
        { text: "Save the line with the full name of the **distribution** (`PRETTY_NAME`, from `/etc/os-release`) in `PcReport/distro.txt`.", check: "grep -q 'PRETTY_NAME=\"Ubuntu' PcReport/distro.txt" },
        { text: "Start `sleep 1200` in the background. While it runs, save the output of `ps` in `PcReport/before.txt`.", check: "grep -Eq '^ *[0-9]+ .* sleep' PcReport/before.txt" },
        { text: "Find the PID of `sleep` in `before.txt`. Write only this number in `PcReport/pid.txt`.", check: "p=$(tr -d ' \\n' < PcReport/pid.txt) && [ -n \"$p\" ] && grep -Eq \"^ *$p .*sleep\" PcReport/before.txt" },
        { text: "Stop the `sleep` job. Then save the output of `ps` in `PcReport/after.txt`.", check: "grep -q bash PcReport/after.txt && ! grep -q sleep PcReport/after.txt && ! ps -ef | grep -v grep | grep -q 'sleep 1200'" },
        { text: "Where do these three run? Create `PcReport/space.txt` with three lines. After each name write one word, `user` or `kernel`:\n`bash`, `linux`, `cat` (example of the format: `firefox user`).", check: "f=PcReport/space.txt; grep -Eiq '^ *bash +user' $f && grep -Eiq '^ *linux +kernel' $f && grep -Eiq '^ *cat +user' $f" },
      ],
      hints: [
        "`uname` prints nothing about Ubuntu. Which two of its options do you need?",
        "The job must still be running when you use `ps` for `before.txt`. Do not forget `&`.",
        "The PID is the first number in the line of `sleep`. You can write it with `echo NUMBER > PcReport/pid.txt`.",
        "For several lines in one file, use `nano PcReport/space.txt`, or `>` for the first line and `>>` for the next lines.",
      ],
      solution: `mkdir PcReport
uname -sr > PcReport/kernel.txt
grep PRETTY_NAME /etc/os-release > PcReport/distro.txt
sleep 1200 &
ps > PcReport/before.txt
grep sleep PcReport/before.txt | awk '{print $1}' > PcReport/pid.txt
kill %1
ps > PcReport/after.txt
echo "bash user" > PcReport/space.txt
echo "linux kernel" >> PcReport/space.txt
echo "cat user" >> PcReport/space.txt`,
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "Sami's laptop runs **Ubuntu** directly. Sami installs **Windows** inside VirtualBox to use one old program. Which statement is right?",
      options: ["Windows is the guest and Ubuntu is the host", "Windows is the host, because it runs the old program", "VirtualBox is the host and both systems are guests", "Ubuntu is the guest, because Linux is always the guest"],
      answer: 0,
      explanation: "The host runs directly on the real computer. The guest runs inside the virtual machine. The names do not depend on which system it is.",
    },
    {
      kind: "mcq",
      prompt: "A student starts a command and Bash prints the line below. The student wants to stop it from the same terminal. Which command works?",
      code: "[2] 7315",
      lang: "text",
      options: ["`kill 2`", "`kill %7315`", "`stop %2`", "`kill 7315`"],
      answer: 3,
      explanation: "7315 is the PID, so `kill 7315` stops it. `kill %2` would also work, because 2 is the job number. A percent sign goes with the job number, never with the PID.",
    },
    {
      kind: "mcq",
      prompt: "A text editor has an error and crashes. The music player and the desktop go on working. What is the best explanation?",
      options: ["The editor was running in the background", "The editor runs in user space, apart from the kernel and other programs", "The shell restarted the kernel after the crash", "The editor was a virtual machine with its own hardware"],
      answer: 1,
      explanation: "Each program in user space has its own memory and limited rights. One program can fail and the kernel keeps the rest of the system running.",
    },
    {
      kind: "mcq",
      prompt: "You run `cat /proc/uptime` twice and get two different numbers. Nobody edited the file. Why?",
      options: ["The disk was slow, so the first result was old", "`cat` adds the current time to every file it prints", "The kernel creates the content each time the file is read", "Another user changed the file between the two commands"],
      answer: 2,
      explanation: "`/proc` is a virtual file system. Its files are not saved on the disk. The kernel produces the text when you read it, so it shows the state at that moment.",
    },
    {
      kind: "tf",
      prompt: "`ps` keeps running and updates its list every few seconds until you press `q`.",
      answer: false,
      explanation: "That describes `top`. `ps` prints the list once, like a photo, and ends.",
    },
    {
      kind: "short",
      prompt: "A program wants to read a file from the disk. Explain why it cannot read the disk directly, and what it does instead. Use the words **user space**, **system call** and **kernel**.",
      modelAnswer: "The program runs in **user space**, where it has no direct access to the hardware. This protects the system and the data of other users. The program makes a **system call**, for example `open()` or `read()`. The **kernel** checks the permissions, reads the file from the disk and gives the data (or an error) back to the program.",
      rubric: ["Normal programs run in user space with limited rights", "Reason: protection and stability of the system", "The program asks with a system call such as `open()` or `read()`", "The kernel checks permissions and does the work"],
    },
    {
      kind: "trace",
      prompt: "`bash -c '…'` starts a **child process** that runs the commands in the quotes. What does this script print?",
      code: `#!/usr/bin/env bash
cd /tmp
bash -c 'cd /etc; pwd'
pwd`,
      lang: "bash",
      answer: `/etc
/tmp`,
      explanation: "The child process moves to `/etc` and prints it. Then it ends. The parent never moved, so the last `pwd` prints `/tmp`. This is also why `cd` must be built into the shell.",
    },
    {
      kind: "bugfix",
      prompt: "The script should start a slow job and then stop it. It prints an error and the job goes on. What is wrong?",
      buggyCode: `#!/usr/bin/env bash
sleep 60 &
kill 1
echo "Cleanup finished"`,
      fixedCode: `#!/usr/bin/env bash
sleep 60 &
kill %1
echo "Cleanup finished"`,
      lang: "bash",
      options: ["`sleep` cannot run in the background inside a script", "`kill` must be written before the job starts", "`&` must be at the start of the line, before `sleep`", "`1` is read as a PID, but it should be a job number"],
      answer: 3,
      explanation: "`kill 1` tries to stop the process with PID 1, which belongs to root: `Operation not permitted`. The percent sign says \"job number\": `kill %1`.",
    },
  ],
};

export default lesson;
