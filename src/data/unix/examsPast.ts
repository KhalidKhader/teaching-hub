// The two versions of the midterm exam of 3 December 2026, with the official key.
// Only damage from the PDF text (broken permission strings, curly quotes) is repaired.
import type { UnixExam } from "../../types/content";

export const mid2026: UnixExam = {
  id: "mid-2026",
  title: "Midterm exam, 3 December 2026",
  kind: "past",
  about: "The real midterm exam with the official answers. It covers Lessons 1 to 4 and Labs 5 to 7. Try it with a clock and without notes, then read the explanations.",
  minutes: 60,
  questions: [
    {
      title: "Question 1: Multiple Choice Questions",
      intro: "Choose the single best answer for each item below (1 Mark each).",
      parts: [
        {
          kind: "mcq",
          marks: 1,
          prompt: "Which command prints your current working directory (the folder you are inside right now)?",
          options: ["`whoami`", "`pwd`", "`hostname`", "`date`"],
          answer: 1,
          explanation: "`pwd` means *print working directory*. `whoami` prints your username and `hostname` prints the name of the computer.",
        },
        {
          kind: "mcq",
          marks: 1,
          prompt: "Which directory is the top (starting) directory of the whole Linux file system?",
          options: ["`/home`", "`/root`", "`/`", "`/etc`"],
          answer: 2,
          explanation: "Everything is under `/`, the root directory. `/root` is a different thing: it is the home directory of the user root.",
        },
        {
          kind: "mcq",
          marks: 1,
          prompt: "Your computer runs Windows directly, and you run Ubuntu inside VirtualBox. Which one is the guest operating system?",
          options: ["Windows", "VirtualBox", "The ISO file", "Ubuntu"],
          answer: 3,
          explanation: "The guest runs inside the virtual machine. Windows runs directly on the computer, so it is the host. VirtualBox is only the program that runs the virtual machine.",
        },
        {
          kind: "mcq",
          marks: 1,
          prompt: "Which command creates a new empty file named `notes.txt` in your current folder?",
          options: ["`touch notes.txt`", "`mkdir notes.txt`", "`rmdir notes.txt`", "`cat notes.txt`"],
          answer: 0,
          explanation: "`touch` creates an empty file if the name does not exist. `mkdir notes.txt` would create a **directory** with this name.",
        },
        {
          kind: "mcq",
          marks: 1,
          prompt: "What happens when you add `&` at the end of a command (for example, `sleep 60 &`)?",
          options: ["It deletes the command after 60 seconds", "It runs the command with root (admin) permission", "It runs the command in the background so you can keep using the terminal", "It saves the output into a hidden file"],
          answer: 2,
          explanation: "With `&` the shell does not wait for the command. You get the prompt back at once. For root permission you use `sudo`, and for saving output you use `>`.",
        },
        {
          kind: "mcq",
          marks: 1,
          prompt: "Which command tells you if `cd` is a shell built-in command or an external program file?",
          options: ["`which cd`", "`type cd`", "`man cd`", "`stat cd`"],
          answer: 1,
          explanation: "`type cd` prints `cd is a shell builtin`. `which` searches only for program files in PATH, so it prints nothing for `cd`.",
        },
        {
          kind: "mcq",
          marks: 1,
          prompt: "You create a symbolic link (`ln -s file1.txt link1.txt`) and then delete `file1.txt`. What happens to `link1.txt`?",
          options: ["It still holds a full copy of the file data", "Linux deletes `link1.txt` automatically at the same time", "It becomes a hard link pointing to the same inode", "It becomes a broken link because its target file is gone"],
          answer: 3,
          explanation: "A symbolic link stores only the path `file1.txt`. The link still exists, but its path leads to nothing. A hard link would still work.",
        },
        {
          kind: "mcq",
          marks: 1,
          prompt: "Why is `/proc` called a virtual file system in Linux?",
          options: ["Because its files are created dynamically by the kernel in memory, not saved permanently on disk", "Because it is stored on an external USB flash drive", "Because only graphical programs can open it", "Because it stores deleted user files before emptying the trash"],
          answer: 0,
          explanation: "The kernel produces the content when you read the file. This is why `/proc/uptime` shows a new number each time.",
        },
        {
          kind: "mcq",
          marks: 1,
          prompt: "Why is `cd` built inside the Bash shell instead of being a separate external program in `/usr/bin`?",
          options: ["Because external programs cannot read directory names", "Because `cd` needs kernel privileges to open folders", "Because an external program runs in a child process and cannot change the working directory of the parent shell", "Because external programs cannot use relative paths"],
          answer: 2,
          explanation: "Every process has its own working directory. A child process could change only its own, and then it ends. The shell itself must do the change.",
        },
        {
          kind: "mcq",
          marks: 1,
          prompt: "If your `umask` value is `0027`, what numeric permissions will a newly created regular file get by default?",
          options: ["750 (`rwxr-x---`)", "640 (`rw-r-----`)", "644 (`rw-r--r--`)", "755 (`rwxr-xr-x`)"],
          answer: 1,
          explanation: "A regular file starts from 666. The mask 027 removes write from the group and everything from others: 640. The value 750 is the result for a new **directory**, which starts from 777.",
        },
      ],
    },
    {
      title: "Question 2: Linux Architecture, Kernel, and Shell",
      parts: [
        {
          kind: "written",
          marks: 2,
          prompt: "(a) Explain the difference between the Linux kernel and a Linux distribution (such as Ubuntu) in two simple sentences.",
          answer: "The Linux kernel is the core part of the operating system that manages hardware, memory, and processes. A Linux distribution (like Ubuntu) is a complete operating system that combines the Linux kernel with utilities, a shell, a package manager, and applications.",
          points: ["Kernel: the core that manages hardware, memory and processes", "Distribution: a complete system that contains the kernel plus utilities, a shell, a package manager and applications"],
        },
        {
          kind: "written",
          marks: 2,
          prompt: "(b) What is the difference between a terminal and a shell (such as Bash)? Give one simple example of a shell command.",
          answer: "The terminal is the window or interface where you type commands and see output, while the shell (Bash) is the program that reads, understands, and runs your commands. Example command: `pwd` (or `ls`, `whoami`, `date`).",
          points: ["Terminal: the window where you type and see the output", "Shell: the program that reads, understands and runs the commands", "One correct example of a command"],
        },
      ],
    },
    {
      title: "Question 3: File System Navigation and Directory Commands, part (a)",
      intro: "(a) Write one Linux command for each task below.",
      parts: [
        {
          kind: "command",
          marks: 1,
          prompt: "1. List all files in your current directory, including hidden files (files starting with a dot `.`).",
          setup: "mkdir week1; cd week1; touch .secret plan.txt todo.txt",
          answer: "ls -a",
          also: ["ls -la", "ls -al", "ls -A", "ls --all"],
          must: [{ pattern: "^\\s*ls\\s+(.*\\s)?(-[a-zA-Z]*[aA]|--all|--almost-all)", message: "Use `ls` with the option that also shows hidden files." }],
          ignoreOutput: true,
          why: "Names that start with a dot are hidden from a plain `ls`. The option `-a` means *all*. The official key accepts `ls -la`, too.",
        },
        {
          kind: "command",
          marks: 1,
          prompt: "2. Create a new directory named `labs` inside your current directory.",
          answer: "mkdir labs",
          also: ["mkdir ./labs", "mkdir -p labs"],
          why: "`mkdir` means *make directory*. The name is a relative path, so the directory appears where you are.",
        },
      ],
    },
    {
      title: "Question 3: File System Navigation and Directory Commands, part (b)",
      intro: "(b) Your current working directory is `/home/student/Documents`. Write one command for each task.",
      parts: [
        {
          kind: "command",
          marks: 1,
          prompt: "1. Move to `/home/student` using a relative path.",
          setup: "cd Documents",
          answer: "cd ..",
          also: ["cd ../"],
          must: [{ pattern: "^(?!.*(~|HOME|/home)).*\\.\\.", message: "Use a relative path: it does not start with a slash or a tilde." }],
          why: "`..` is the parent directory. `cd ~` also goes there, but it is not a relative path.",
        },
        {
          kind: "command",
          marks: 1,
          prompt: "2. List all files inside `/etc` using an absolute path.",
          setup: "cd Documents",
          answer: "ls /etc",
          also: ["ls /etc/", "ls -a /etc", "ls -l /etc"],
          must: [{ pattern: "^\\s*ls\\s+(-\\S+\\s+)*/etc/?(\\s+-\\S+)*\\s*$", message: "Use `ls` with the absolute path: it starts with a slash." }],
          ignoreOutput: true,
          why: "An absolute path starts with `/`, so the command works from every directory.",
        },
      ],
    },
    {
      title: "Question 4: Process Management and Disk Space, part (a)",
      intro: "(a) Look at the Linux terminal session below.",
      terminal: `student@ubuntu:~$ sleep 200 &
[1] 5432`,
      parts: [
        {
          kind: "written",
          marks: 1,
          prompt: "1. What do the numbers `1` and `5432` mean?",
          answer: "1 is the shell job number, and 5432 is the PID (Process ID).",
          points: ["1 = the job number in this shell", "5432 = the PID (process ID)"],
        },
        {
          kind: "written",
          marks: 1,
          prompt: "2. Write the command to stop (terminate) this running process.",
          answer: "`kill 5432` (or `kill %1`)",
          points: ["`kill` with the PID 5432, or with the job number written as `%1`", "Not `kill 1`: without `%` the number 1 is a PID"],
        },
      ],
    },
    {
      title: "Question 4: Process Management and Disk Space, part (b)",
      parts: [
        {
          kind: "written",
          marks: 2,
          prompt: "(b) Explain the difference between `du -sh` and `df -h`. When do you use each command?",
          answer: "`du -sh` shows the disk space used by a specific directory or file, while `df -h` shows total, used, and available disk space across mounted file systems.\n\nUse `du -sh` to find out how big one directory is. Use `df -h` to find out if a disk is almost full.",
          points: ["`du -sh`: the space used by one directory or file", "`df -h`: total, used and available space of the mounted file systems", "When: `du` to find what is big, `df` to check how much space is left"],
        },
      ],
    },
    {
      title: "Question 5: File Links, Ownership, and Permissions, part (a)",
      parts: [
        {
          kind: "written",
          marks: 2,
          prompt: "(a) Compare a hard link (`ln`) and a symbolic link (`ln -s`). Write two differences between them (for example, about inodes, linking directories, or deleting the original file).",
          answer: "Any two valid differences:\n1. A hard link shares the same inode number as the original file; a symbolic link has its own separate inode and stores a path.\n2. A hard link cannot link directories or cross file systems; a symbolic link can link directories and cross file systems.\n3. If the original file is deleted, a hard link still accesses the data, whereas a symbolic link becomes broken.",
          points: ["First correct difference (1 mark): inode, directories and file systems, or deleting the original", "Second correct difference (1 mark)", "Each difference says something about **both** kinds of links"],
        },
      ],
    },
    {
      title: "Question 5: File Links, Ownership, and Permissions, part (b)",
      intro: "(b) Look at the Linux terminal output below.",
      terminal: `student@ubuntu:~$ ls -l backup.sh
-rwxr-x--- 1 student developers 2048 Nov 10 09:30 backup.sh`,
      parts: [
        {
          kind: "written",
          marks: 0.5,
          prompt: "1. Who is the file owner, and what is the file group?",
          answer: "Owner: `student`; Group: `developers`.",
          points: ["Owner: student", "Group: developers"],
        },
        {
          kind: "written",
          marks: 0.5,
          prompt: "2. What permissions do the owner, the group, and others have?",
          answer: "Owner: read, write, execute (`rwx`); Group: read and execute (`r-x`); Others: no permissions (`---`).",
          points: ["Owner: read, write, execute", "Group: read and execute", "Others: nothing"],
        },
        {
          kind: "command",
          marks: 1,
          prompt: "3. Write the `chmod` command using numbers to set these exact permissions on `backup.sh`.",
          setup: "printf '#!/usr/bin/env bash\\necho \"Backup finished\"\\n' > backup.sh; sudo chgrp developers backup.sh",
          answer: "chmod 750 backup.sh",
          also: ["chmod 0750 backup.sh"],
          must: [{ pattern: "chmod\\s+0?[0-7]{3}\\b", message: "Use a numeric mode." }],
          why: "`rwx` = 4 + 2 + 1 = 7, `r-x` = 4 + 1 = 5, `---` = 0. The practice file starts with 644, so you can see the change.",
        },
      ],
    },
    {
      title: "Question 6: File Timestamps, User Space, and Environment Variables, part (a)",
      intro: "(a) A student runs `stat report.txt` in the terminal and gets the output below.",
      terminal: `student@ubuntu:~$ stat report.txt
  File: report.txt
  Size: 1200       Blocks: 8          IO Block: 4096   regular file
Access: (0644/-rw-r--r--)  Uid: ( 1000/ student)   Gid: ( 1000/ student)
Access: 2026-11-10 10:15:00.000000000 +0200
Modify: 2026-11-10 10:00:00.000000000 +0200
Change: 2026-11-10 10:15:00.000000000 +0200`,
      parts: [
        {
          kind: "written",
          marks: 1,
          prompt: "1. Why are `Modify` and `Change` different? Explain what each timestamp records.",
          answer: "Modify records the last time the file contents were changed, while Change records the last time the file metadata (permissions, owner, etc.) or contents were changed.\n\nHere the content was last changed at 10:00, and the metadata at 10:15.",
          points: ["Modify: the last change of the **contents**", "Change: the last change of the **metadata** (permissions, owner) or the contents"],
        },
        {
          kind: "written",
          marks: 1,
          prompt: "2. Write one example command that updates `Change` without changing `Modify`.",
          answer: "`chmod 644 report.txt` (or `chown`/`chgrp`)",
          points: ["A command that changes only metadata: `chmod`, `chown` or `chgrp`", "Not `touch` and not an editor: they also update Modify"],
        },
      ],
    },
    {
      title: "Question 6: File Timestamps, User Space, and Environment Variables, part (b), item 1",
      parts: [
        {
          kind: "written",
          marks: 1,
          prompt: "(b) 1. Why does Linux separate User Space and Kernel Space?",
          answer: "Linux separates User Space and Kernel Space to protect system memory, hardware, and stability so normal programs cannot crash the whole OS or access protected resources directly.",
          points: ["Protection: programs cannot access hardware or protected memory directly", "Stability: a program that fails does not crash the whole system"],
        },
      ],
    },
    {
      title: "Question 6: File Timestamps, User Space, and Environment Variables, part (b), item 2",
      intro: "(b) 2. Look at the terminal error below.",
      terminal: `student@ubuntu:~$ COURSE = "UNIX Lab"
COURSE: command not found`,
      parts: [
        {
          kind: "written",
          marks: 1,
          prompt: "Explain why this error happens, and write the correct command so that child processes can also see the `COURSE` variable.",
          answer: "Bash requires no spaces around `=` (otherwise Bash treats `COURSE` as a command name). Correct command: `export COURSE=\"UNIX Lab\"`",
          points: ["Reason: spaces around `=`, so Bash reads `COURSE` as a command", "Correct: `export COURSE=\"UNIX Lab\"`, with `export` for the child processes and with quotes"],
        },
      ],
    },
    {
      title: "Bonus: Practical Command Line Tasks",
      bonus: true,
      intro: "Look at the current working directory shown in the terminal below, then write one single command for each task.",
      terminal: `student@ubuntu:~/Desktop$ pwd
/home/student/Desktop`,
      parts: [
        {
          kind: "command",
          marks: 1,
          prompt: "(a) Create the nested directory path `/home/student/Projects/Midterm` in one command, even if `Projects` does not exist yet.",
          setup: "cd Desktop",
          answer: "mkdir -p /home/student/Projects/Midterm",
          also: ["mkdir -p ~/Projects/Midterm", "mkdir -p ../Projects/Midterm", "mkdir -p \"$HOME/Projects/Midterm\""],
          must: [{ pattern: "^(?!.*(;|&&)).*mkdir", message: "Use one single `mkdir` command." }],
          why: "`-p` creates the missing parent `Projects` first. You are on the Desktop, so `mkdir -p Projects/Midterm` would create the path in the wrong place.",
        },
        {
          kind: "command",
          marks: 1,
          prompt: "(b) Search inside `/home/student` and list all regular files ending with `.txt` using `find`.",
          setup: "mkdir -p Documents/notes Documents/old.txt; touch Documents/notes/week1.txt Downloads/list.txt Downloads/song.mp3; cd Desktop",
          answer: "find /home/student -type f -name '*.txt'",
          also: ["find ~ -type f -name '*.txt'", "find ~ -name '*.txt' -type f", "find \"$HOME\" -type f -name \"*.txt\""],
          must: [{ pattern: "\\bfind\\b", message: "Use `find`." }],
          why: "`-type f` means regular files, so the directory `old.txt` in the practice files is not in the list. The quotes stop the shell from replacing `*.txt` too early.",
        },
      ],
    },
  ],
};

export const mid2026b: UnixExam = {
  id: "mid-2026-b",
  title: "Midterm exam, second version",
  kind: "past",
  about: "The second version of the midterm exam of 3 December 2026, with the official answers. It has the same structure as the first version, but different questions.",
  minutes: 60,
  questions: [
    {
      title: "Question 1: Multiple Choice Questions",
      intro: "Choose the single best answer for each item below (1 Mark each).",
      parts: [
        {
          kind: "mcq",
          marks: 1,
          prompt: "Which command prints your username (the account you are logged in with)?",
          options: ["`pwd`", "`date`", "`whoami`", "`hostname`"],
          answer: 2,
          explanation: "`whoami` prints the username. `hostname` prints the name of the computer, and `pwd` prints the current directory.",
        },
        {
          kind: "mcq",
          marks: 1,
          prompt: "Which directory stores the personal home folders of regular users (such as `/home/student`)?",
          options: ["`/home`", "`/bin`", "`/tmp`", "`/dev`"],
          answer: 0,
          explanation: "Each regular user has a directory in `/home`. `/bin` holds programs, `/tmp` temporary files and `/dev` device files.",
        },
        {
          kind: "mcq",
          marks: 1,
          prompt: "You install Ubuntu inside VirtualBox on your laptop. What is the snapshot feature in VirtualBox used for?",
          options: ["To increase your laptop RAM size permanently", "To save the current state of your virtual machine so you can return to it later", "To uninstall Windows from your hard drive", "To connect your laptop to Wi-Fi faster"],
          answer: 1,
          explanation: "Take a snapshot before a risky change. If something breaks, you go back to the saved state.",
        },
        {
          kind: "mcq",
          marks: 1,
          prompt: "Which command deletes an empty directory named `temp` in your current folder?",
          options: ["`touch temp`", "`cp temp`", "`cat temp`", "`rmdir temp`"],
          answer: 3,
          explanation: "`rmdir` removes a directory only if it is empty. For a directory with contents you need `rm -r`.",
        },
        {
          kind: "mcq",
          marks: 1,
          prompt: "In the Linux terminal, what happens when you press `Ctrl + C` while a command is running in the foreground?",
          options: ["It copies the selected text to the clipboard", "It clears the terminal screen", "It stops (terminates) the running command", "It pauses the command and sends it to the background"],
          answer: 2,
          explanation: "Ctrl + C interrupts the running command. Ctrl + L clears the screen. Ctrl + Z pauses a command.",
        },
        {
          kind: "mcq",
          marks: 1,
          prompt: "Which command shows how much RAM (memory) is used and free on your Linux system?",
          options: ["`free -h`", "`df -h`", "`uname -a`", "`wc -l`"],
          answer: 0,
          explanation: "`free` is about memory. `df` also shows \"free\" space, but on the disk. `uname -a` shows information about the kernel.",
        },
        {
          kind: "mcq",
          marks: 1,
          prompt: "You create a hard link (`ln data.txt hard1.txt`) and then delete `data.txt` using `rm data.txt`. What happens to `hard1.txt`?",
          options: ["It becomes a broken link with no data", "Linux deletes `hard1.txt` automatically at the same time", "It still works and keeps all the file data", "It turns into an empty folder"],
          answer: 2,
          explanation: "`hard1.txt` is a second name for the same inode. The data is deleted only when the last name is deleted. A symbolic link would be broken.",
        },
        {
          kind: "mcq",
          marks: 1,
          prompt: "Which directory in Linux holds system configuration files (such as user account settings and network settings)?",
          options: ["`/boot`", "`/etc`", "`/usr`", "`/var`"],
          answer: 1,
          explanation: "`/etc` holds the configuration, for example `/etc/passwd` and `/etc/hosts`. `/boot` is for starting the system, `/usr` for programs, `/var` for data that changes, such as logs.",
        },
        {
          kind: "mcq",
          marks: 1,
          prompt: "Why can a hard link NOT point to a file on a different disk partition (a different file system)?",
          options: ["Because hard links only work with hidden files", "Because another partition cannot store text files", "Because root permission is needed to read partitions", "Because an inode number is only unique inside its own file system"],
          answer: 3,
          explanation: "A hard link is a name that points to an inode number. Another file system has its own inodes with the same numbers. A symbolic link stores a path, so it can cross file systems.",
        },
        {
          kind: "mcq",
          marks: 1,
          prompt: "If your `umask` value is `0022`, what numeric permissions will a newly created directory get by default?",
          options: ["644 (`rw-r--r--`)", "755 (`rwxr-xr-x`)", "777 (`rwxrwxrwx`)", "750 (`rwxr-x---`)"],
          answer: 1,
          explanation: "A directory starts from 777. The mask 022 removes write from the group and from others: 755. The value 644 is the result for a new **file**.",
        },
      ],
    },
    {
      title: "Question 2: Linux Concepts and Shell Basics",
      parts: [
        {
          kind: "written",
          marks: 2,
          prompt: "(a) What is an open-source operating system? Explain why Linux is called open-source in two simple sentences.",
          answer: "An open-source operating system means its source code is free for anyone to view, use, modify, and share. Linux is called open-source because developers and users around the world can inspect its code, fix bugs, and create their own versions.\n\n*Note:* \"free\" here means freedom to use the code under the rules of its license. It does not only mean that the price is zero.",
          points: ["Open source: everyone may view, use, change and share the source code", "Linux: people around the world can inspect the code, fix errors and build their own versions"],
        },
        {
          kind: "written",
          marks: 2,
          prompt: "(b) What is the difference between a command option (flag) (such as `-l` in `ls -l`) and a command argument (such as `file.txt` in `cat file.txt`)?",
          answer: "A command option (flag) changes how the command works (for example, `-l` tells `ls` to show details in long format), while a command argument is the target file or folder that the command works on (for example, `file.txt`).",
          points: ["Option: changes **how** the command works", "Argument: **what** the command works on"],
        },
      ],
    },
    {
      title: "Question 3: File Operations and Directory Shortcuts, part (a)",
      intro: "(a) Write one Linux command for each task below.",
      parts: [
        {
          kind: "command",
          marks: 1,
          prompt: "1. Copy a file named `lab1.txt` to a new file named `lab1_backup.txt` in your current directory.",
          setup: "printf 'Lab 1 answers\\n' > lab1.txt",
          answer: "cp lab1.txt lab1_backup.txt",
          also: ["cp ./lab1.txt ./lab1_backup.txt"],
          why: "First the existing file, then the new name. After `cp` you have both files.",
        },
        {
          kind: "command",
          marks: 1,
          prompt: "2. Rename (or move) a file named `old.txt` to `new.txt` in your current directory.",
          setup: "printf 'My notes\\n' > old.txt",
          answer: "mv old.txt new.txt",
          also: ["mv ./old.txt ./new.txt"],
          why: "`mv` moves and renames. After `mv` only the new name exists.",
        },
      ],
    },
    {
      title: "Question 3: File Operations and Directory Shortcuts, part (b)",
      intro: "(b) Your current working directory is `/home/student/labs/lab2`. Write one command for each task.",
      parts: [
        {
          kind: "command",
          marks: 1,
          prompt: "1. Print the first 5 lines of a file named `data.log` in your current directory.",
          setup: "mkdir -p labs/lab2; cd labs/lab2; for i in 1 2 3 4 5 6 7 8; do echo \"record $i\"; done > data.log",
          answer: "head -n 5 data.log",
          also: ["head -5 data.log"],
          why: "`head` shows the beginning of a file. Without `-n 5` it prints 10 lines. `tail` shows the end.",
        },
        {
          kind: "command",
          marks: 1,
          prompt: "2. Move directly to your home directory (`/home/student`) using a shortcut symbol.",
          setup: "mkdir -p labs/lab2; cd labs/lab2",
          answer: "cd ~",
          also: ["cd", "cd ~/"],
          must: [{ pattern: "^\\s*cd\\s*(~/?|\"?\\$HOME\"?)?\\s*$", message: "Use a shortcut, not a path with names or dots." }],
          why: "`~` means your home directory. `cd` without an argument goes there, too, and the official key accepts it.",
        },
      ],
    },
    {
      title: "Question 4: Viewing Processes and Searching Files, part (a)",
      intro: "(a) Look at the Linux terminal session below.",
      terminal: `student@ubuntu:~$ ps
    PID TTY          TIME CMD
   2104 pts/0    00:00:00 bash
   2389 pts/0    00:00:03 python3`,
      parts: [
        {
          kind: "written",
          marks: 1,
          prompt: "1. What do `PID` and `CMD` stand for in this output?",
          answer: "PID stands for Process ID (the unique number of each running process), and CMD stands for Command (the program name that started the process).",
          points: ["PID: process ID, the number of the process", "CMD: command, the name of the program"],
        },
        {
          kind: "written",
          marks: 1,
          prompt: "2. What is the difference between `ps` and `top`?",
          answer: "`ps` shows a one-time static list of running processes at that moment, while `top` shows a live, continuously updating view of running processes and CPU/memory usage.\n\n*Note:* `ps` without options lists only the processes of your terminal. `ps -ef` lists all of them.",
          points: ["`ps`: a list of one moment, printed once", "`top`: a live view that updates, with CPU and memory usage"],
        },
      ],
    },
    {
      title: "Question 4: Viewing Processes and Searching Files, part (b)",
      intro: "(b) Look at the Linux terminal command below.",
      terminal: "student@ubuntu:~$ grep -i \"error\" server.log",
      parts: [
        {
          kind: "written",
          marks: 2,
          prompt: "Explain what this command does, and what the `-i` option means.",
          answer: "This command searches inside `server.log` and prints every line that contains the word `error`. The `-i` option ignores uppercase and lowercase differences (case-insensitive search, matching `error`, `ERROR`, or `Error`).\n\n*Note:* `grep` searches for the text, also inside longer words. A line with `errors` matches, too.",
          points: ["It searches in `server.log` and prints the matching lines", "The lines contain `error`", "`-i`: uppercase and lowercase letters are treated as the same"],
        },
      ],
    },
    {
      title: "Question 5: Inodes and File Permissions, part (a)",
      intro: "(a) Look at the Linux terminal output below.",
      terminal: `student@ubuntu:~$ ls -li
394812 -rw-r--r-- 2 student student 512 Dec 01 11:00 notes.txt
394812 -rw-r--r-- 2 student student 512 Dec 01 11:00 copy_notes.txt
394855 lrwxrwxrwx 1 student student 9 Dec 01 11:05 short_notes.txt -> notes.txt`,
      parts: [
        {
          kind: "written",
          marks: 1,
          prompt: "1. Why do `notes.txt` and `copy_notes.txt` have the exact same first number (`394812`)?",
          answer: "Because 394812 is the inode number, and `copy_notes.txt` is a hard link to `notes.txt`, so both names point to the exact same inode and file data on disk.",
          points: ["The first number is the **inode** number", "`copy_notes.txt` is a **hard link**: two names for the same inode and data"],
        },
        {
          kind: "written",
          marks: 1,
          prompt: "2. Why does `short_notes.txt` have a different number (`394855`) and start with the letter `l`?",
          answer: "Because `short_notes.txt` is a symbolic (soft) link (`l`), which is a separate file with its own inode (394855) that stores the path name pointing to `notes.txt`.",
          points: ["`l` means symbolic link", "It is a separate file with its own inode and stores the path of the target"],
        },
      ],
    },
    {
      title: "Question 5: Inodes and File Permissions, part (b)",
      intro: "(b) Look at the Linux terminal output below.",
      terminal: `student@ubuntu:~$ ls -l project.py
-rw-r----- 1 ali team 4096 Dec 01 14:20 project.py`,
      parts: [
        {
          kind: "written",
          marks: 1,
          prompt: "1. Can a user who is not `ali` and not in the `team` group read `project.py`? Why or why not?",
          answer: "No. Other users have `---` (no permissions), so they cannot read, write, or execute `project.py`.",
          points: ["No", "The last three letters (others) are `---`: no permissions"],
        },
        {
          kind: "command",
          marks: 1,
          prompt: "2. Write one `chmod` command using symbolic mode (letters such as `u`, `g`, `o`, `+`, `-`) to add read (`r`) permission for others (`o`) and execute (`x`) permission for the owner (`u`) on `project.py`.",
          setup: "printf 'print(\"Hello\")\\n' > project.py; chmod 640 project.py",
          answer: "chmod u+x,o+r project.py",
          also: ["chmod o+r,u+x project.py"],
          must: [{ pattern: "^\\s*chmod\\s+[ugoa]+[-+=][rwx]*,[ugoa]+[-+=]", message: "Use one `chmod` with letters and a comma between the two changes." }],
          why: "Two changes are separated by a comma, without a space. The mode goes from 640 to 744. In the practice terminal you are the owner of the file.",
        },
      ],
    },
    {
      title: "Question 6: System Calls and the PATH Variable, part (a)",
      intro: "(a) When a normal program in User Space wants to read a file from the hard disk, it cannot access the disk hardware directly.",
      parts: [
        {
          kind: "written",
          marks: 1,
          prompt: "1. What mechanism does the program use to ask the Linux kernel to read the file?",
          answer: "The program uses a system call (such as `open()` or `read()`) to safely ask the kernel to read the file.",
          points: ["A **system call**, for example `open()` or `read()`"],
        },
        {
          kind: "written",
          marks: 1,
          prompt: "2. Why does the kernel check permissions before reading the file for that program?",
          answer: "To protect system security and user privacy so a program cannot read private or restricted files that the user is not allowed to open.",
          points: ["Security and privacy", "A program may open only the files that its user is allowed to open"],
        },
      ],
    },
    {
      title: "Question 6: System Calls and the PATH Variable, part (b)",
      intro: "(b) Look at the Linux terminal session below.",
      terminal: `student@ubuntu:~$ echo $PATH
/usr/local/bin:/usr/bin:/bin
student@ubuntu:~$ myscript.sh
myscript.sh: command not found`,
      parts: [
        {
          kind: "written",
          marks: 1,
          prompt: "1. What is the purpose of the `PATH` environment variable in Linux?",
          answer: "The PATH variable stores a list of directories (separated by `:`) where the shell searches for executable programs when you type a command name without its full path.",
          points: ["A list of directories, separated by `:`", "The shell searches them for the program when you type only its name"],
        },
        {
          kind: "written",
          marks: 1,
          prompt: "2. Suppose `myscript.sh` is inside your current directory (`/home/student`) and already has execute (`x`) permission. Why did typing `myscript.sh` fail, and how do you run it from your current directory?",
          answer: "It failed because the current directory (`.`) is not listed in PATH for security reasons. You run it by typing `./myscript.sh`.",
          points: ["The current directory is not in PATH", "Run it with `./myscript.sh`"],
        },
      ],
    },
    {
      title: "Bonus: Practical Command Line Tasks",
      bonus: true,
      intro: "Write one single command for each task below.",
      parts: [
        {
          kind: "command",
          marks: 1,
          prompt: "(a) Count how many lines are inside a file named `students.txt` in your current directory.",
          setup: "printf 'Aya\\nBasel\\nDalia\\nHani\\nNour\\nYazan\\n' > students.txt",
          answer: "wc -l students.txt",
          also: ["wc -l < students.txt", "cat students.txt | wc -l", "wc --lines students.txt"],
          must: [{ pattern: "^(?=.*\\bwc\\s+(-l|--lines)\\b)(?=.*\\bstudents\\.txt\\b)", message: "Use `wc` with the option that counts lines, and the file `students.txt`." }],
          ignoreOutput: true,
          why: "`-l` counts lines, `-w` words and `-c` bytes. `wc -l students.txt` prints the number and the file name.",
        },
        {
          kind: "command",
          marks: 1,
          prompt: "(b) Find all lines in `app.log` that contain the word `FAILED` and save the output into a new file named `failed_only.txt`.",
          setup: "printf 'login sami OK\\nlogin rana FAILED\\nbackup OK\\nupload FAILED\\n' > app.log",
          answer: "grep \"FAILED\" app.log > failed_only.txt",
          also: ["grep FAILED app.log > failed_only.txt", "grep 'FAILED' < app.log > failed_only.txt", "cat app.log | grep FAILED > failed_only.txt"],
          why: "`grep` selects the lines and `>` writes them into the file instead of on the screen.",
        },
      ],
    },
  ],
};
