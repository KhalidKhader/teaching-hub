import type { UnixLesson } from "../../types/content";

const lesson: UnixLesson = {
  id: "unix-r4",
  number: 4,
  tag: "Review 4",
  part: "midterm",
  title: "Users, Groups and Permissions",
  subtitle: "Read ls -l, owner, group and others, directory permissions, chmod, ownership, umask",
  weeks: "Week 7",
  clos: { official: ["CSLO3"], practiced: ["CSLO1"] },
  objectives: [
    "Show your user and groups with `whoami`, `id` and `groups`.",
    "Read every part of a line of `ls -l`.",
    "Decide what the **owner**, the **group** and **others** may do.",
    "Explain what `r`, `w` and `x` mean for a **directory**.",
    "Change permissions with **numeric** and **symbolic** `chmod`.",
    "Calculate the permissions of new files and directories from the **umask**.",
  ],
  concepts: [
    {
      title: "Users and groups",
      body: `- A **user** is an account. It has a name and a number, the **UID**.
- A **group** is a list of users. It has a **GID**. Groups make it easy to share files with a team.
- **root** (UID 0) is the administrator. Permissions do not stop root from reading and writing.

| Command | Shows |
| --- | --- |
| \`whoami\` | your username |
| \`id\` | UID, GID and all your groups |
| \`groups\` | only the names of the groups |

You can add a username: \`id sara\`.`,
      code: `$ id
uid=1000(student) gid=1000(student) groups=1000(student),27(sudo)
$ groups sara
sara : sara developers`,
      lang: "text",
    },
    {
      title: "Read a line of `ls -l`",
      body: `\`-rw-r----- 1 rami design 5120 Dec 10 14:05 logo.svg\`

| Part | Meaning |
| --- | --- |
| \`-\` | type: \`-\` file, \`d\` directory, \`l\` symbolic link |
| \`rw-\` | permissions of the **owner** (u) |
| \`r--\` | permissions of the **group** (g) |
| \`---\` | permissions of **others** (o) |
| \`1\` | number of hard links |
| \`rami\` | the owner |
| \`design\` | the group |
| \`5120\` | the size in bytes |
| \`Dec 10 14:05\` | the last change of the content |

Rami may read and write. Members of \`design\` may read. All other users may do nothing.`,
      callout: { tone: "tip", text: "Cut the ten characters into 1 + 3 + 3 + 3. The order in each group of three is always `r`, `w`, `x`. A hyphen means \"no\"." },
    },
    {
      title: "Only one group of three counts",
      body: `The kernel asks these questions and stops at the first "yes":

1. Are you the **owner**? Use the first three letters.
2. Are you in the **group**? Use the next three.
3. Everyone else: use the last three.

The rights are **not added together**. In the example the owner has no read permission. The owner cannot read the file, even though everyone else can.`,
      setup: "echo 'Team news' > news.txt",
      code: `$ chmod 044 news.txt
$ stat -c '%A %U %n' news.txt
----r--r-- student news.txt
$ cat news.txt
cat: news.txt: Permission denied`,
      lang: "text",
      callout: { tone: "info", text: "The owner can still repair this: only the owner (and root) may use `chmod` on a file." },
    },
    {
      title: "`r`, `w`, `x` on a directory",
      body: `| | On a file | On a directory |
| --- | --- | --- |
| \`r\` | read the content | list the names inside |
| \`w\` | change the content | create, rename and delete entries (needs \`x\`, too) |
| \`x\` | run it as a program | **enter** it and reach the files inside |

To delete a file you need \`w\` and \`x\` on its **directory**, not on the file.`,
      setup: "mkdir gallery; echo 'sea' > gallery/blue.txt",
      code: `$ chmod 600 gallery
$ cd gallery
bash: cd: gallery: Permission denied
$ cat gallery/blue.txt
cat: gallery/blue.txt: Permission denied
$ chmod 700 gallery
$ cat gallery/blue.txt
sea`,
      lang: "text",
      callout: { tone: "tip", text: "A directory without `x` is almost useless. Normal directories have 755, 750 or 700, not 644." },
    },
    {
      title: "`chmod` with numbers",
      body: `Each permission has a value: **r = 4, w = 2, x = 1**. Add the values for each class, in the order owner, group, others.

| Number | Sum | Letters |
| --- | --- | --- |
| 7 | 4 + 2 + 1 | \`rwx\` |
| 6 | 4 + 2 | \`rw-\` |
| 5 | 4 + 1 | \`r-x\` |
| 4 | 4 | \`r--\` |
| 0 | nothing | \`---\` |

\`rwxr-x---\` becomes 7, 5, 0: \`chmod 750 FILE\`. Numbers always set **all nine** permissions.`,
      setup: "touch play.sh",
      code: `$ chmod 750 play.sh
$ stat -c '%a %A %n' play.sh
750 -rwxr-x--- play.sh`,
      lang: "text",
    },
    {
      title: "`chmod` with letters, and how to choose",
      body: `**Who** (\`u\` owner, \`g\` group, \`o\` others, \`a\` all), then **what** (\`+\` add, \`-\` remove, \`=\` set exactly), then \`r\`, \`w\`, \`x\`. A comma separates two changes.

| The task says | Use |
| --- | --- |
| "set the permissions to rw-r-----" | numbers: \`chmod 640\` |
| "add", "remove", "also" | letters: \`chmod g+w\` |
| "do not change the other permissions" | letters |`,
      setup: "touch song.txt; chmod 640 song.txt",
      code: `$ stat -c '%a %A' song.txt
640 -rw-r-----
$ chmod g+w,o+r song.txt
$ stat -c '%a %A' song.txt
664 -rw-rw-r--`,
      lang: "text",
      callout: { tone: "warn", text: "Do not mix up `o` and `u`: `o` is **others**, not owner. The owner is `u` (user)." },
    },
    {
      title: "`umask`: permissions of new files",
      body: `A new file starts from **666**, a new directory from **777**. The umask says which permissions to **take away**.

| umask | New file | New directory |
| --- | --- | --- |
| 0022 | 644 | 755 |
| 0027 | 640 | 750 |
| 0077 | 600 | 700 |

- It works for new files only. Existing files do not change.
- A new file never gets \`x\` automatically. You add it with \`chmod\`.
- \`umask 0027\` is active in this shell until you close it.`,
      code: `$ umask
0022
$ umask 0027
$ touch poem.txt
$ mkdir poems
$ stat -c '%a %n' poem.txt poems
640 poem.txt
750 poems`,
      lang: "text",
      callout: { tone: "warn", text: "\"Take away\" is not always normal subtraction: umask 0033 gives a file 644, not 633. Write the letters and cross out the ones in the mask." },
    },
    {
      title: "Ownership and `sudo`",
      body: `| Command | Changes |
| --- | --- |
| \`chown sara FILE\` | the owner |
| \`chgrp developers FILE\` | the group |
| \`chown sara:developers FILE\` | both |

Changing the owner needs administrator rights. \`sudo COMMAND\` runs **one** command as root.

**Least privilege**: give every user only the rights they need. Do not use \`sudo\` for normal work in your home directory.`,
      setup: "touch budget.ods",
      code: `$ chown sara budget.ods
chown: changing ownership of 'budget.ods': Operation not permitted
$ sudo chown sara:developers budget.ods
$ stat -c '%U:%G %n' budget.ods
sara:developers budget.ods
$ sudo whoami
root`,
      lang: "text",
    },
  ],
  visual: { kind: "umask" },
  visualIntro: "Set a umask and compare the result for a new file and a new directory. Predict the numbers first, then check them.",
  session: {
    title: "Protect the files of a drama club",
    intro: "You manage the files of a drama club. The script of the play is private, the poster is public, and a small tool must be runnable.",
    setup: `mkdir drama; cd drama
printf 'Act 1: the harbor\\n' > play.txt
printf 'Friday at 18:00\\n' > poster.txt
printf '#!/usr/bin/env bash\\necho "3 days left"\\n' > countdown.sh
mkdir costumes; printf 'red coat\\n' > costumes/list.txt`,
    steps: [
      { cmd: "id", note: "You are `student`, and you are also in the group `sudo`." },
      { cmd: "ls -l", note: "New files have `rw-r--r--`: everyone may read them. The line that starts with `d` is a directory." },
      { cmd: "chmod 600 play.txt", note: "Only the owner may read and write the play: 6 = 4 + 2." },
      { cmd: "./countdown.sh", note: "`Permission denied`: the file has no `x`, so you cannot run it directly." },
      { cmd: "chmod u+x countdown.sh", note: "Letters are practical here: add one permission and leave the others." },
      { cmd: "./countdown.sh", note: "Now it runs." },
      { cmd: "stat -c '%a %A %n' play.txt poster.txt countdown.sh", note: "Numbers and letters side by side. 744 is `rwxr--r--`." },
      { cmd: "chmod 640 costumes", note: "A typical mistake: a file mode on a directory. The `x` is gone." },
      { cmd: "cat costumes/list.txt", note: "Without `x` on the directory you cannot reach the file, although the file itself is readable." },
      { cmd: "chmod 750 costumes; cat costumes/list.txt", note: "With `x` it works again. The group may enter, too. Others may not." },
      { cmd: "sudo chgrp developers poster.txt", note: "The group of the poster is now `developers`. You are not a member of this group, so you need `sudo`." },
      { cmd: "umask 0077; touch diary.txt; stat -c '%a %n' diary.txt", note: "The new file is private from the start: 666 without the mask 077 is 600." },
      { cmd: "umask 0022; stat -c '%a %n' diary.txt", note: "The mask is back to normal. The existing file does not change." },
    ],
    activity: [
      "Say a permission string, for example `rwxr-x--x`. Your partner writes the number. Change roles after five strings.",
      "Create a file and a directory. Set both to 644. Predict what works: `cat file`, `ls directory`, `cd directory`. Then test it.",
      "Write the same change in two ways, with numbers and with letters: `rw-r--r--` to `rw-rw----`.",
      "Without the terminal: what does a new directory get with umask 0027? And a new file? Check with `stat`.",
      "Discuss: a classmate solves every problem with `chmod 777`. Which two dangers do you see?",
    ],
  },
  mistakes: [
    { problem: "`bash: ./tool.sh: Permission denied`", reason: "The file has no execute permission.", fix: "`chmod u+x tool.sh`" },
    { problem: "`cd photos` prints `Permission denied` after `chmod 644 photos`", reason: "A directory needs `x`. 644 is a mode for files.", fix: "`chmod 755 photos`, or 750 or 700." },
    { problem: "`chown: changing ownership of 'a.txt': Operation not permitted`", reason: "A normal user cannot give a file to another user.", fix: "Use `sudo chown USER FILE`, if you are allowed to." },
    { problem: "`chmod o+w plan.txt` to give the **owner** write permission", reason: "`o` means others. Now everyone may change the file.", fix: "The owner is `u`: `chmod o-w,u+w plan.txt`." },
    { problem: "\"umask 0022 gives files the permissions 022\"", reason: "The mask is what is **taken away**, not what is given.", fix: "File: 666 without 022 = 644. Directory: 777 without 022 = 755." },
  ],
  drills: [
    { task: "Print the user ID, the group ID and all groups of the user `omar`.", answer: "id omar", why: "`id` without a name shows your own account. With a name it shows another user." },
    { task: "Set the permissions of `invoice.txt` to exactly `-rw-r-----`. Use **numbers**.", setup: "touch invoice.txt", answer: "chmod 640 invoice.txt", also: ["chmod 0640 invoice.txt"], must: [{ pattern: "chmod\\s+0?[0-7]{3}\\b", message: "Use a numeric mode." }], why: "`rw-` is 4 + 2 = 6, `r--` is 4 and `---` is 0." },
    { task: "Set the permissions of the directory `meetings`: the owner may do everything, the group may list and enter it, others may do nothing. Use **numbers**.", setup: "mkdir meetings", answer: "chmod 750 meetings", also: ["chmod 0750 meetings", "chmod 750 meetings/"], must: [{ pattern: "chmod\\s+0?[0-7]{3}\\b", message: "Use a numeric mode." }], why: "List is `r` (4) and enter is `x` (1), so the group gets 5." },
    { task: "Give the group **write** permission on `agenda.txt`. Do not change any other permission. Use **letters**.", setup: "touch agenda.txt; chmod 640 agenda.txt", answer: "chmod g+w agenda.txt", must: [{ pattern: "chmod\\s+[ugoa]*[-+=]", message: "Use the symbolic mode with letters." }], why: "`g` is the group and `+w` adds write. The file goes from 640 to 660." },
    { task: "Take **all** permissions on `salary.csv` away from others. Owner and group stay the same. Use **letters**.", setup: "touch salary.csv; chmod 667 salary.csv", answer: "chmod o-rwx salary.csv", also: ["chmod o= salary.csv"], must: [{ pattern: "chmod\\s+[ugoa]*[-+=]", message: "Use the symbolic mode with letters." }], why: "`o-rwx` removes all three permissions of others. `o=` sets them to nothing." },
    { task: "With **one** `chmod` in symbolic mode: add execute for the owner and remove write from the group on `backup_tool`.", setup: "touch backup_tool; chmod 664 backup_tool", answer: "chmod u+x,g-w backup_tool", also: ["chmod g-w,u+x backup_tool"], must: [{ pattern: "^\\s*chmod\\s+[ugoa]+[-+=][rwx]*,[ugoa]+[-+=]", message: "Use one symbolic `chmod` with a comma between the two changes." }], why: "A comma separates the two changes. Do not write a space after the comma." },
    { task: "Show the permissions, the owner and the group of the **directory** `archive` itself in the long format, not of the files inside.", setup: "mkdir archive; touch archive/a archive/b", answer: "ls -ld archive", also: ["ls -dl archive", "ls -l -d archive"], why: "Without `-d`, `ls` lists the contents of the directory." },
    { task: "Change the **group** of `poster.png` to `developers`. You are not in this group.", setup: "touch poster.png", answer: "sudo chgrp developers poster.png", also: ["sudo chown :developers poster.png", "sudo chown student:developers poster.png"], why: "`chgrp` changes only the group. You need `sudo`, because you are not a member of `developers`." },
    { task: "Make `sara` the **owner** of `contract.txt`. The group stays the same.", setup: "touch contract.txt", answer: "sudo chown sara contract.txt", why: "Only an administrator can give a file to another user." },
    { task: "Set the umask of this shell so that new files get 600 and new directories get 700.", answer: "umask 0077", also: ["umask 077", "umask 77", "umask u=rwx,g=,o="], why: "Group and others lose everything: 7 = 4 + 2 + 1. The owner loses nothing: 0." },
  ],
  check: {
    question: "The umask is `0027`. You run `touch a.txt` and `mkdir b`. Which permissions do they get?",
    options: ["`a.txt` 750, `b` 640", "`a.txt` 640, `b` 750", "`a.txt` 027, `b` 027", "`a.txt` 644, `b` 755"],
    answer: 1,
    explanation: "A file starts from 666 and a directory from 777. The mask takes nothing from the owner, `w` from the group and everything from others: 640 and 750.",
  },
  labs: [
    {
      id: "unix-r4-lab1",
      title: "Permissions for a school exhibition",
      scenario: "A school prepares an exhibition. The files are in `~/exhibition`. At the moment, everyone may do everything with them. Give each person only the rights they need. The user `omar` is a member of the group `developers`.",
      setup: `mkdir exhibition
printf 'Hall A: robots\\nHall B: games\\n' > exhibition/program.txt
printf 'Guest list\\n' > exhibition/guests.txt
printf '#!/usr/bin/env bash\\necho "Exhibition is open"\\n' > exhibition/open.sh
chmod 666 exhibition/program.txt exhibition/guests.txt exhibition/open.sh
chmod 777 exhibition`,
      tasks: [
        { text: "`guests.txt` is private: only the owner may read and write it. Nobody else may do anything.", check: "[ \"$(stat -c %a exhibition/guests.txt)\" = 600 ]" },
        { text: "`program.txt` belongs to the **group** `developers`. The owner may read and write, the group may only read, others may do nothing.", check: "[ \"$(stat -c '%a %U:%G' exhibition/program.txt)\" = '640 student:developers' ]" },
        { text: "`open.sh` can be run directly by the owner. Set it to `-rwx------`.", check: "[ \"$(stat -c %a exhibition/open.sh)\" = 700 ] && [ \"$(exhibition/open.sh)\" = 'Exhibition is open' ]" },
        { text: "The directory `exhibition`: the owner may do everything, the group may list and enter it, others may do nothing.", check: "[ \"$(stat -c %a exhibition)\" = 750 ]" },
        { text: "Set the umask of your terminal to `0027`. **Then** create the new file `exhibition/notes.txt`. Do not use `chmod` on it.", check: "[ \"$(umask)\" = 0027 ] && [ \"$(stat -c %a exhibition/notes.txt)\" = 640 ]" },
        { text: "Think: may `omar` **change** the content of `program.txt` now? Write one word, `yes` or `no`, in `answer.txt` in your home directory.", check: "[ \"$(tr -d ' .\\n' < answer.txt | tr '[:upper:]' '[:lower:]')\" = no ]" },
      ],
      hints: [
        "Write the nine letters first, then calculate the three numbers.",
        "Changing the group to one you do not belong to needs `sudo`.",
        "Use `stat -c '%a %A %U:%G %n' exhibition/*` to check your work.",
        "If `notes.txt` has 644, you created it before the umask. Delete it and create it again.",
      ],
      solution: `cd exhibition
chmod 600 guests.txt
sudo chgrp developers program.txt
chmod 640 program.txt
chmod 700 open.sh
chmod 750 .
umask 0027
touch notes.txt
cd
echo no > answer.txt`,
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "Tala is a member of the group `design` and is not the owner. What may Tala do with this file?",
      code: "-rw-r-xrw- 1 hadi design 940 Dec 11 08:15 tool",
      lang: "text",
      options: ["Read and write it", "Read, write and execute it", "Read and execute it", "Only read it"],
      answer: 2,
      explanation: "Tala is in the group, so only the middle three letters count: `r-x`. The write permission of others does not help a member of the group.",
    },
    {
      kind: "mcq",
      prompt: "A directory has the permissions `drw-r--r--`. The owner runs `cat` on a file inside it, and the file has 644. What happens?",
      options: ["It works, because the owner may read the file", "`Permission denied`, because the directory has no `x`", "It works, because `cat` does not use the directory", "`Permission denied`, because `cat` needs `x` on the file"],
      answer: 1,
      explanation: "To reach anything inside a directory you need `x` on the directory. The permissions of the file itself are not enough.",
    },
    {
      kind: "mcq",
      prompt: "A file has the mode 664. Which mode does it have after `chmod g-w,o-r file`?",
      options: ["640", "644", "660", "604"],
      answer: 0,
      explanation: "The owner stays 6. The group loses write: 6 - 2 = 4. Others lose read: 4 - 4 = 0. The result is 640.",
    },
    {
      kind: "mcq",
      prompt: "A file has mode 644. The owner runs `umask 0077`. What is the mode of this file now?",
      options: ["600, because group and others lose their rights", "077, because the umask is the new mode", "700, because the owner keeps all rights", "644, because the umask works only for new files"],
      answer: 3,
      explanation: "The umask is used at the moment when a file or directory is created. To change an existing file, use `chmod`.",
    },
    {
      kind: "tf",
      prompt: "You may be able to delete a file that you cannot read or write.",
      answer: true,
      explanation: "Deleting removes a name from the **directory**. You need `w` and `x` on the directory. The permissions of the file do not decide this.",
    },
    {
      kind: "short",
      prompt: "A student cannot open a file and runs `chmod 777` on it. Explain what 777 means, why it is a bad habit, and what the student should do instead.",
      modelAnswer: "777 is `rwxrwxrwx`: the owner, the group and **everyone else** may read, change and execute the file. Any user of the system can then change or empty it. This breaks the principle of **least privilege**. The student should check the permissions with `ls -l`, find the missing permission and add only this one, for example `chmod u+r file` or `chmod 640 file`.",
      rubric: ["777 gives read, write and execute to owner, group and others", "Danger: every user can change the file", "Least privilege: give only the rights that are needed", "Better: check with `ls -l` and add only the missing permission"],
    },
    {
      kind: "trace",
      prompt: "What does this script print? (`stat -c '%a'` prints the numeric mode.)",
      code: `#!/usr/bin/env bash
touch plan.txt
chmod 754 plan.txt
chmod g-x,o+w plan.txt
stat -c '%a' plan.txt
umask 0027
mkdir room
stat -c '%a' room`,
      lang: "bash",
      answer: `746
750`,
      explanation: "The group had 5 (`r-x`) and loses `x`: 4. Others had 4 (`r--`) and get `w`: 6. So the mode is 746. The new directory starts from 777, and the mask 027 leaves 750.",
    },
    {
      kind: "bugfix",
      prompt: "The script should create a directory that only the owner can use, and save a note in it. It prints an error. What is wrong?",
      buggyCode: `#!/usr/bin/env bash
mkdir vault
chmod 600 vault
echo "code 4711" > vault/note.txt
cat vault/note.txt`,
      fixedCode: `#!/usr/bin/env bash
mkdir vault
chmod 700 vault
echo "code 4711" > vault/note.txt
cat vault/note.txt`,
      lang: "bash",
      options: ["`chmod` works only on files, not on directories", "The note must exist before `chmod` is used", "Only root may write in a directory with mode 600", "600 has no `x`, so the owner cannot enter the directory"],
      answer: 3,
      explanation: "For a private **file**, 600 is right. A private **directory** needs `x` as well, so the mode is 700. Without `x`, nobody except root can reach a name inside.",
    },
  ],
};

export default lesson;
