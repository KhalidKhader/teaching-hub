import type { UnixLesson } from "../../types/content";

const lesson: UnixLesson = {
  id: "unix-r3",
  number: 3,
  tag: "Review 3",
  part: "midterm",
  title: "Files, Links and Storage",
  subtitle: "Create, copy, move, delete, view, wildcards, find, disk space, inodes, hard and symbolic links",
  weeks: "Weeks 5–6",
  clos: { official: ["CSLO2"], practiced: ["CSLO1"] },
  objectives: [
    "Create, copy, move, rename and delete files and directories **safely**.",
    "Choose between `cat`, `head`, `tail` and `less` to view a file.",
    "Select files with the wildcards `*`, `?` and `[ ]`, and search a tree with `find`.",
    "Explain the difference between `du`, `df` and `free`.",
    "Explain what an **inode** is, and compare **hard links** with **symbolic links**.",
    "Predict what happens to each kind of link when the original file is deleted.",
  ],
  concepts: [
    {
      title: "Create, copy, move, delete",
      body: `| Task | Command |
| --- | --- |
| create an empty file | \`touch a.txt\` |
| create a directory | \`mkdir docs\` |
| create a path of directories | \`mkdir -p docs/2026/may\` |
| copy a file | \`cp a.txt b.txt\` |
| copy a directory | \`cp -r docs docs_old\` |
| move **or** rename | \`mv a.txt docs/\`, \`mv a.txt c.txt\` |
| delete a file | \`rm a.txt\` |
| delete an **empty** directory | \`rmdir docs\` |
| delete a directory and all in it | \`rm -r docs\` |

After \`cp\` you have two files. After \`mv\` you have one.`,
      setup: "mkdir trip; touch trip/map.txt",
      code: `$ rmdir trip
rmdir: failed to remove 'trip': Directory not empty
$ cp trip trip_copy
cp: -r not specified; omitting directory 'trip'
$ mkdir photos/may
mkdir: cannot create directory ‘photos/may’: No such file or directory`,
      lang: "text",
      callout: { tone: "warn", text: "There is no recycle bin. `rm` deletes at once, and `cp` and `mv` replace an existing file without a question. Add `-i` to be asked." },
    },
    {
      title: "Which command shows a file?",
      body: `| Situation | Use |
| --- | --- |
| a short file | \`cat file\` |
| only the beginning | \`head -n 5 file\` |
| only the end, for example the newest log lines | \`tail -n 5 file\` |
| a long file, page by page | \`less file\` (\`q\` to leave, \`/word\` to search) |
| you do not know what kind of file it is | \`file name\` |

Without \`-n\`, \`head\` and \`tail\` show 10 lines.`,
      setup: "printf 'Sat 12\\nSun 14\\nMon 15\\nTue 11\\nWed 9\\n' > temp.log",
      code: `$ head -n 2 temp.log
Sat 12
Sun 14
$ tail -n 1 temp.log
Wed 9
$ file temp.log
temp.log: ASCII text`,
      lang: "text",
    },
    {
      title: "Wildcards: many files with one pattern",
      body: `| Pattern | Matches |
| --- | --- |
| \`*\` | any text, also no text |
| \`?\` | exactly **one** character |
| \`[abc]\` | one of these characters |
| \`[0-9]\` | one digit |

The **shell** replaces the pattern with the matching names before the command starts. \`*\` does not match hidden files.`,
      setup: "mkdir hw; cd hw; touch hw1.txt hw2.txt hw10.txt hw1.pdf",
      code: `$ ls *.txt
hw10.txt  hw1.txt  hw2.txt
$ ls hw?.txt
hw1.txt  hw2.txt
$ ls hw[2-9].*
hw2.txt`,
      lang: "text",
      callout: { tone: "warn", text: "Before `rm *.txt`, run `ls *.txt` and read the list. One extra space, `rm * .txt`, deletes everything in the directory." },
    },
    {
      title: "`find`: search the whole tree",
      body: `\`ls *.csv\` looks in one directory. \`find\` also looks in every directory below.

\`find WHERE CONDITIONS\`

| Condition | Finds |
| --- | --- |
| \`-type f\` | regular files |
| \`-type d\` | directories |
| \`-name '*.csv'\` | names that match the pattern |
| \`-empty\` | empty files and directories |

Put the pattern in **quotes**. Without quotes, the shell replaces it with names from the current directory before \`find\` sees it.`,
      setup: "mkdir -p sales/north sales/south; echo 5 > sales/north/may.csv; echo 7 > sales/south/june.csv; touch sales/plan.txt",
      code: `$ find sales -type f -name '*.csv'
sales/north/may.csv
sales/south/june.csv
$ find sales -type f -empty
sales/plan.txt`,
      lang: "text",
    },
    {
      title: "Space: `du`, `df`, `free`, and mount points",
      body: `| Command | Question it answers |
| --- | --- |
| \`du -sh music\` | How much disk space does **this directory** use? |
| \`df -h\` | How much space is used and free on each **file system**? |
| \`free -h\` | How much **memory** (RAM) is used and free? |

\`-h\` means human-readable: 4.0K, 24G.

Linux has one tree. A second disk or a USB stick is attached to a directory of this tree. This directory is its **mount point**, for example \`/media/usb\`. \`df -h\` shows it in the last column. \`lsblk\` lists the disks and their partitions.`,
      code: `$ df -h /
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda2        24G   11G   12G  48% /`,
      lang: "text",
      callout: { tone: "tip", text: "Memory trick: d**u** = **u**sage of a directory, d**f** = **f**ree space of the file system." },
    },
    {
      title: "Inode and hard link",
      body: `The name of a file and the file itself are two things.

- The **inode** holds the information about the file: type, size, owner, permissions, times, and where the data is. It has a number.
- A **directory** holds names. Each name points to an inode.

A **hard link** is a second name for the same inode: \`ln OLD NEW\`. Both names are equal. There is only one copy of the data. The data is deleted only when the **last** name is deleted.

\`ls -li\` shows the inode number first, and the number of names (2) after the permissions.`,
      setup: "printf 'Rent: 400\\n' > costs.txt",
      code: `$ ln costs.txt costs_link.txt
$ ls -li costs.txt costs_link.txt
131242 -rw-r--r-- 2 student student 10 Dec 27 10:00 costs_link.txt
131242 -rw-r--r-- 2 student student 10 Dec 27 10:00 costs.txt
$ rm costs.txt
$ cat costs_link.txt
Rent: 400`,
      lang: "text",
    },
    {
      title: "Symbolic link and broken link",
      body: `A **symbolic link** is a small separate file that contains a **path**: \`ln -s TARGET LINKNAME\`. It is like a shortcut.

In \`ls -l\` it starts with \`l\` and shows an arrow to the target.

If you delete or move the target, the path leads nowhere. The link still exists, but it is **broken**.`,
      setup: "printf 'Open 9 to 5\\n' > hours.txt",
      code: `$ ln -s hours.txt today.txt
$ readlink today.txt
hours.txt
$ cat today.txt
Open 9 to 5
$ rm hours.txt
$ cat today.txt
cat: today.txt: No such file or directory
$ file today.txt
today.txt: broken symbolic link to hours.txt`,
      lang: "text",
      callout: { tone: "tip", text: "Same order as `cp`: first the existing file, then the new name." },
    },
    {
      title: "Hard or symbolic: compare and choose",
      body: `| | Hard link \`ln\` | Symbolic link \`ln -s\` |
| --- | --- | --- |
| Inode | the same as the original | its own |
| Contains | nothing new, only one more name | the path of the target |
| Original deleted | still works | broken |
| To a directory | not allowed | yes |
| To another file system | no | yes |

**How do I choose?** Use a symbolic link for a directory, for another disk, or when people must see where it leads. Use a hard link when the data must stay even if one name is deleted.

A hard link cannot cross file systems because an inode number is unique only inside its own file system.`,
      code: `$ ln Music songs
ln: Music: hard link not allowed for directory
$ ln -s Music songs
$ ls -l songs
lrwxrwxrwx 1 student student 5 Dec 27 10:00 songs -> Music`,
      lang: "text",
    },
  ],
  visual: { kind: "links" },
  visualIntro: "Create a hard link and a symbolic link, then delete the original. Follow the arrows from the names to the inode and to the data. Which name still reaches the data?",
  session: {
    title: "Clean up a messy directory",
    intro: "The directory `camera` is full of mixed files. Sort them into directories, check your work, and make two links to an important file.",
    setup: `mkdir camera; cd camera
printf 'jpg data\\n' > img1.jpg; printf 'jpg data\\n' > img2.jpg; printf 'jpg data\\n' > img10.jpg
printf 'ok\\nok\\nbattery low\\n' > cam1.log; printf 'ok\\n' > cam2.log
printf 'Lina 5\\nAdam 3\\n' > orders.txt`,
    steps: [
      { cmd: "ls", note: "Three kinds of files are mixed: pictures, logs and a text file." },
      { cmd: "ls img?.jpg", note: "Test a pattern with `ls` first. `?` is exactly one character, so `img10.jpg` is not in the list." },
      { cmd: "mkdir -p sorted/pictures sorted/logs", note: "`-p` also creates the parent directory `sorted`." },
      { cmd: "mv *.jpg sorted/pictures", note: "The shell replaces `*.jpg` with three names. The last argument is the target directory." },
      { cmd: "mv *.log sorted/logs", note: "The same for the logs." },
      { cmd: "find . -type f", note: "`find` shows every file with its path. Nothing is lost." },
      { cmd: "tail -n 1 sorted/logs/cam1.log", note: "The last line is usually the newest message of a log." },
      { cmd: "ln orders.txt orders_hard.txt", note: "A hard link: a second name for the same file." },
      { cmd: "ln -s orders.txt orders_soft.txt", note: "A symbolic link: a small file that contains the path `orders.txt`." },
      { cmd: "ls -li orders*", note: "Compare the first number. The hard link has the same inode as `orders.txt`. The symbolic link has its own and starts with `l`." },
      { cmd: "rm orders.txt", note: "Delete the original name. Predict now: which of the two links still works?" },
      { cmd: "cat orders_hard.txt", note: "It still works. The data stays as long as one name points to the inode." },
      { cmd: "cat orders_soft.txt", note: "Broken: the path in the link leads to a name that does not exist." },
      { cmd: "rmdir sorted", note: "`rmdir` refuses, because the directory is not empty. This protects you." },
    ],
    activity: [
      "Pairs: one person says a task (\"copy the directory\", \"rename the file\"), the other writes the command without running it. Then test it.",
      "Create `t1.txt`, `t2.txt`, `t12.txt` and `test.md`. Predict the result of `ls t?.txt`, `ls t*` and `ls t[2-9]*`. Then run them.",
      "Draw names, inodes and data on paper for: `a.txt`, a hard link `b.txt`, a symbolic link `c.txt`. Then cross out `a.txt` and explain what still works.",
      "Write a new line into the file through the hard link: `echo new >> b.txt`. Predict what `cat a.txt` shows, and why.",
      "Ask your partner: the disk is full. Do you start with `du`, `df` or `free`? Why?",
    ],
  },
  mistakes: [
    { problem: "`cp: -r not specified; omitting directory 'photos'`", reason: "`cp` copies only files unless you ask for a directory with its contents.", fix: "`cp -r photos photos_copy`" },
    { problem: "`mkdir: cannot create directory ‘a/b/c’: No such file or directory`", reason: "The parent directory `a/b` does not exist.", fix: "`mkdir -p a/b/c` creates the whole path." },
    { problem: "`mv notes.txt archive` made a **file** named `archive`", reason: "The directory `archive` did not exist, so `mv` renamed the file.", fix: "Create the directory first, and write a slash: `mv notes.txt archive/`. Then you get an error instead of a surprise." },
    { problem: "`find . -name *.txt` misses files or prints an error", reason: "The shell replaced `*.txt` before `find` started.", fix: "Quote the pattern: `find . -name '*.txt'`." },
    { problem: "A symbolic link in another directory is broken from the start", reason: "A relative target is read from the directory **of the link**, not from where you typed the command.", fix: "Use an absolute target: `ln -s /home/student/data/list.txt links/list.txt`." },
    { problem: "\"A hard link is a copy of the file\"", reason: "A copy has its own inode and its own data. A hard link is only one more name.", fix: "Test it: change the file through one name and read it through the other." },
  ],
  drills: [
    { task: "Create the directories `music/2026/summer` with **one** command. Not one of them exists yet.", answer: "mkdir -p music/2026/summer", also: ["mkdir --parents music/2026/summer", "mkdir -p ~/music/2026/summer"], must: [{ pattern: "^(?!.*(;|&&)).*mkdir", message: "Use one `mkdir` command." }], why: "`-p` creates every missing parent directory." },
    { task: "Copy the directory `recipes` with everything in it to a new directory `recipes_backup`.", setup: "mkdir -p recipes/sweet; echo sugar > recipes/sweet/cake.txt; echo salt > recipes/soup.txt", answer: "cp -r recipes recipes_backup", also: ["cp -R recipes recipes_backup", "cp -r recipes/ recipes_backup"], why: "A directory needs `-r` (recursive). Without it, `cp` leaves the directory out." },
    { task: "Rename the file `drfat.txt` to `draft.txt`.", setup: "echo 'My text' > drfat.txt", answer: "mv drfat.txt draft.txt", why: "Linux has no special command for one rename: `mv` moves a name to a new name." },
    { task: "Print the last 3 lines of `visitors.log`.", setup: "for i in 1 2 3 4 5 6 7; do echo \"visitor $i\"; done > visitors.log", answer: "tail -n 3 visitors.log", also: ["tail -3 visitors.log"], why: "`tail` reads from the end. `head` would give the first lines." },
    { task: "Delete `test1.tmp`, `test2.tmp` and `test3.tmp` with **one** command and a wildcard. The files `test10.tmp` and `test.txt` must stay.", setup: "touch test1.tmp test2.tmp test3.tmp test10.tmp test.txt", answer: "rm test?.tmp", also: ["rm test[1-3].tmp", "rm test[0-9].tmp"], must: [{ pattern: "[?\\[*{]", message: "Use a wildcard." }], why: "`?` is exactly one character, so `test10.tmp` does not match. `test*.tmp` would delete it." },
    { task: "Remove the empty directory `old_cache` with the command that works **only** on empty directories.", setup: "mkdir old_cache", answer: "rmdir old_cache", also: ["rmdir old_cache/"], must: [{ pattern: "rmdir", message: "Use the command that removes only empty directories." }], why: "`rmdir` is safe: if there is something inside, it refuses." },
    { task: "Find all **directories** whose name starts with `lab`, anywhere under the current directory.", setup: "mkdir -p year1/lab_a year2/term1/lab_b year2/notes; touch year1/lab_list.txt", answer: "find . -type d -name 'lab*'", also: ["find . -name 'lab*' -type d", "find -type d -name 'lab*'"], why: "`-type d` keeps only directories, so the file `lab_list.txt` is not in the result. The quotes protect the pattern." },
    { task: "Find all **empty regular files** under the directory `inbox`.", setup: "mkdir -p inbox/new inbox/empty_dir; touch inbox/a.msg inbox/new/b.msg; echo hello > inbox/c.msg", answer: "find inbox -type f -empty", also: ["find inbox -empty -type f", "find inbox -type f -size 0"], why: "`-empty` alone would also find the empty directory." },
    { task: "Create a **hard link** named `contacts_safe.txt` to the file `contacts.txt`.", setup: "echo 'Sana 0599' > contacts.txt", answer: "ln contacts.txt contacts_safe.txt", why: "`ln` without an option makes a hard link: a second name for the same inode." },
    { task: "Create a **symbolic link** named `logs` in the current directory. It must point to the directory `/var/log` (write the target without a slash at the end).", answer: "ln -s /var/log logs", also: ["ln -s /var/log ./logs"], why: "Only a symbolic link can point to a directory. First the target, then the name of the link." },
  ],
  check: {
    question: "`b.txt` is a hard link to `a.txt`, and `c.txt` is a symbolic link to `a.txt`. You run `mv a.txt z.txt`. What works now?",
    options: ["`b.txt` works, `c.txt` is broken", "`c.txt` works, `b.txt` is broken", "Both work, because the data is still on the disk", "Both are broken, because the name `a.txt` is gone"],
    answer: 0,
    explanation: "`b.txt` points to the inode, and the inode did not change. `c.txt` contains the path `a.txt`, and this name does not exist any more. A rename breaks a symbolic link, too.",
  },
  labs: [
    {
      id: "unix-r3-lab1",
      title: "Organize the files of a photo club",
      scenario: "The directory `~/club` belongs to the photo club. Pictures, logs and empty files are mixed in several directories. Clean it up without losing a picture.",
      setup: `mkdir -p club/upload/phone club/upload/laptop
for n in 1 2 3; do printf "picture $n\\n" > club/upload/phone/p$n.jpg; done
for n in 7 8; do printf "picture $n\\n" > club/upload/laptop/c$n.jpg; done
printf 'start\\nend\\n' > club/upload/jan.log
printf 'start\\nerror\\n' > club/upload/feb.log
touch club/upload/phone/tmp1 club/upload/laptop/tmp2 club/upload/tmp3
printf 'Huda\\nKareem\\nSalma\\n' > club/members.txt`,
      tasks: [
        { text: "Create the directory `club/archive/2026/logs` and move both `.log` files from `club/upload` into it.", check: "cd club && [ -s archive/2026/logs/jan.log ] && [ -s archive/2026/logs/feb.log ] && [ ! -e upload/jan.log ] && [ ! -e upload/feb.log ]" },
        { text: "Delete all **empty files** under `club/upload`. All five pictures must stay.", check: "[ -z \"$(find club/upload -type f -empty)\" ] && [ \"$(find club -type f -name '*.jpg' | wc -l)\" -eq 5 ]" },
        { text: "Search the whole directory `club` for files that end in `.jpg`. Save the list of paths in `club/pictures.txt`.", check: "[ \"$(grep -c 'upload.*\\.jpg$' club/pictures.txt)\" -eq 5 ] && [ \"$(wc -l < club/pictures.txt)\" -eq 5 ]" },
        { text: "Create a **hard link** `club/members_safe.txt` to `club/members.txt`.", check: "[ \"$(stat -c %i club/members.txt)\" = \"$(stat -c %i club/members_safe.txt)\" ] && [ ! -L club/members_safe.txt ]" },
        { text: "Create a **symbolic link** `club/latest` that leads to the directory with the logs (`club/archive/2026/logs`).", check: "[ -L club/latest ] && [ -f club/latest/feb.log ]" },
        { text: "Save the total size of the directory `club` (one line, human-readable) in `size.txt` in your home directory.", check: "[ \"$(wc -l < size.txt)\" -eq 1 ] && grep -Eq '^[0-9.]+K[[:space:]].*club/?$|^[0-9.]+K[[:space:]]+\\.$' size.txt" },
      ],
      hints: [
        "One option of `mkdir` creates the whole path.",
        "`find` can list the empty files. Check the list, then delete these files with `rm`.",
        "If `club/latest` is broken, look at its target with `ls -l`. A relative target starts from the directory of the link. An absolute path always works.",
        "`du` has one option for \"only the total\" and one for readable sizes.",
      ],
      solution: `cd club
mkdir -p archive/2026/logs
mv upload/*.log archive/2026/logs/
find upload -type f -empty
rm upload/phone/tmp1 upload/laptop/tmp2 upload/tmp3
find . -type f -name '*.jpg' > pictures.txt
ln members.txt members_safe.txt
ln -s archive/2026/logs latest
cd
du -sh club > size.txt`,
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "The directory `backup` does **not** exist. What does this command do?",
      code: "mv plan.txt backup",
      lang: "bash",
      options: ["It creates the directory `backup` and moves the file into it", "It renames the file `plan.txt` to `backup`", "It prints an error and changes nothing", "It makes a copy of `plan.txt` with the name `backup`"],
      answer: 1,
      explanation: "If the last argument is not an existing directory, `mv` uses it as the new name. Write `backup/` to get an error in this situation.",
    },
    {
      kind: "mcq",
      prompt: "A directory contains `r1.txt`, `r2.txt`, `r12.txt` and `r1.pdf`. Which files does `rm r?.*` delete?",
      options: ["`r1.txt`, `r2.txt` and `r12.txt`", "Only `r1.txt` and `r2.txt`", "`r1.txt`, `r2.txt` and `r1.pdf`", "All four files"],
      answer: 2,
      explanation: "`?` is exactly one character, so `r12.txt` does not match. After the dot, `*` matches every ending, so `r1.pdf` is deleted, too.",
    },
    {
      kind: "mcq",
      prompt: "A program reports \"No space left on device\". You want to know which **file system** is full. Which command do you start with?",
      options: ["`df -h`", "`du -sh .`", "`free -h`", "`ls -lh`"],
      answer: 0,
      explanation: "`df -h` shows the used and free space of every file system. After that, `du -sh` helps to find the big directory. `free` is about memory, not about the disk.",
    },
    {
      kind: "mcq",
      prompt: "What does this output tell you about the two files?",
      code: `262201 -rw-r--r-- 2 student student 88 Dec 10 12:00 a.txt
262201 -rw-r--r-- 2 student student 88 Dec 10 12:00 b.txt`,
      lang: "text",
      options: ["`b.txt` is a copy, made at the same time", "`b.txt` is a symbolic link to `a.txt`", "They are two different files with the same size", "They are two names of the same file"],
      answer: 3,
      explanation: "The first number is the inode number. It is the same, so both names point to one file. The 2 after the permissions counts these names. A symbolic link would start with `l` and show an arrow.",
    },
    {
      kind: "tf",
      prompt: "When you delete a symbolic link with `rm`, the target file is deleted, too.",
      answer: false,
      explanation: "`rm` removes only the link. The target and its data stay. The other direction is the problem: if you delete the target, the link is broken.",
    },
    {
      kind: "short",
      prompt: "Give **two** differences between a hard link and a symbolic link, and say what happens to each when the original name is deleted.",
      modelAnswer: "1. A hard link has the **same inode** as the original. A symbolic link has its **own inode** and stores a path.\n2. A hard link cannot point to a directory or to another file system. A symbolic link can do both.\n\nWhen the original name is deleted, the hard link still reaches the data. The symbolic link is broken.",
      rubric: ["Inode: the same for a hard link, a separate one for a symbolic link", "A second difference: directories, other file systems, or stores a path", "Hard link: still works after the original is deleted", "Symbolic link: broken after the original is deleted"],
    },
    {
      kind: "trace",
      prompt: "What does this script print? Compare a hard link with a copy.",
      code: `#!/usr/bin/env bash
echo "version 1" > page.txt
ln page.txt hard.txt
cp page.txt copy.txt
echo "version 2" > page.txt
cat hard.txt copy.txt
rm page.txt
cat hard.txt`,
      lang: "bash",
      answer: `version 2
version 1
version 2`,
      explanation: "`hard.txt` is another name for the same file, so it shows the new text. `copy.txt` is a separate file and keeps the old text. After `rm page.txt`, the data is still there under the name `hard.txt`.",
    },
    {
      kind: "bugfix",
      prompt: "The script should list **every** `.txt` file in the tree, but it finds only one of the two. What is wrong?",
      buggyCode: `#!/usr/bin/env bash
mkdir -p notes/old
touch notes/index.txt notes/old/week1.txt
cd notes
find . -type f -name *.txt`,
      fixedCode: `#!/usr/bin/env bash
mkdir -p notes/old
touch notes/index.txt notes/old/week1.txt
cd notes
find . -type f -name '*.txt'`,
      lang: "bash",
      options: ["`find` does not look into directories below the current one", "`-type f` must be written after `-name`", "The shell replaces `*.txt` before `find` starts", "`touch` cannot create two files in one command"],
      answer: 2,
      explanation: "Without quotes, the shell changes `*.txt` to `index.txt`, the only match in the current directory. So `find` searches only for this name. Quotes keep the pattern for `find`.",
    },
  ],
};

export default lesson;
