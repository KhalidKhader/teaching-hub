import type { UnixLesson } from "../../types/content";

const r = String.raw;

const lesson: UnixLesson = {
  id: "unix-08",
  number: 8,
  tag: "Lab 8",
  part: "final",
  title: "Permissions and Introductory Security",
  subtitle: "Users and groups, chmod, chown, chgrp, umask, runnable scripts and least privilege",
  weeks: "Weeks 7–8",
  clos: { official: ["CSLO3"], practiced: ["CSLO2", "CSLO5"] },
  objectives: [
    "Read a permission string such as `-rwxr-x---` and say what the **owner**, the **group** and **others** can do.",
    "Explain what `r`, `w` and `x` mean for a **file** and for a **directory**.",
    "Change permissions with **numbers** (`chmod 640`) and with **letters** (`chmod g+w`).",
    "Tell `chown` from `chgrp`, and know when `sudo` is needed.",
    "Predict the mode of a new file or directory from the **umask**.",
    "Make a script runnable, and follow the principle of **least privilege**.",
  ],
  concepts: [
    {
      title: "Every file has an owner and a group",
      body: `A **user** is an account. A **group** is a collection of users that share access. Each file and each directory belongs to **one owner** and **one group**.

| Command | Shows |
| --- | --- |
| \`whoami\` | your username |
| \`id\` | your user ID, your main group and all your groups |
| \`groups\` | only the names of your groups |
| \`ls -l\` | permissions, owner and group of files |
| \`stat\` | all details of one file |

In \`stat -c\`, \`%U\` is the owner, \`%G\` is the group and \`%n\` is the name.`,
      code: r`$ whoami
student
$ groups
student sudo
$ id sara
uid=1001(sara) gid=1001(sara) groups=1001(sara),1100(developers)
$ stat -c '%U:%G %n' plan.txt
student:student plan.txt`,
      lang: "text",
      setup: "touch plan.txt",
    },
    {
      title: "How to read `-rwxr-x---`",
      body: `Cut the ten characters into 1 + 3 + 3 + 3.

| Part | Here | Meaning |
| --- | --- | --- |
| Type | \`-\` | \`-\` regular file, \`d\` directory, \`l\` symbolic link |
| Owner (\`u\`) | \`rwx\` | read, write, execute |
| Group (\`g\`) | \`r-x\` | read and execute |
| Others (\`o\`) | \`---\` | nothing |

The order is always **r, w, x**. A hyphen means "this permission is missing".

In \`stat -c\`, \`%A\` prints the letters and \`%a\` prints the number.`,
      code: r`$ stat -c '%A %a %n' deploy.sh docs
-rwxr-x--- 750 deploy.sh
drwxr-xr-x 755 docs`,
      lang: "text",
      setup: "touch deploy.sh; chmod 750 deploy.sh; mkdir docs",
      callout: { tone: "tip", text: "In an exam, write the answer for all three categories, also when it is \"no permissions\". Each one can carry marks." },
    },
    {
      title: "Only one group of three letters counts for you",
      body: `Linux asks these questions in order and **stops at the first yes**:

1. Are you the **owner**? Then only the owner letters count.
2. Are you in the file's **group**? Then only the group letters count.
3. Otherwise, the letters for **others** count.

So the permissions are not added together. In the example the group and others may read, but the owner may not, and you are the owner.

The administrator **root** is the exception: root can read and write every file.`,
      code: r`$ chmod 044 diary.txt
$ stat -c '%A %U %n' diary.txt
----r--r-- student diary.txt
$ cat diary.txt
cat: diary.txt: Permission denied
$ chmod u+r diary.txt
$ cat diary.txt
Exam on Sunday`,
      lang: "text",
      setup: "echo 'Exam on Sunday' > diary.txt",
    },
    {
      title: "`r`, `w`, `x` mean something else on a directory",
      body: `| Letter | On a file | On a directory |
| --- | --- | --- |
| \`r\` | read the contents | list the names inside |
| \`w\` | change the contents | create, rename and delete entries (needs \`x\` too) |
| \`x\` | run it as a program | enter it and reach the files inside |

A directory without \`x\` is a locked door: you cannot use the files inside, even if their own modes allow it.

**Deleting** a file changes the *directory*, not the file. So you need \`w\` and \`x\` on the directory. The mode of the file itself does not decide.`,
      code: r`$ chmod 600 box
$ cat box/key.txt
cat: box/key.txt: Permission denied
$ chmod 700 box
$ cat box/key.txt
4711`,
      lang: "text",
      setup: "mkdir box; echo 4711 > box/key.txt",
      callout: { tone: "warn", text: "Never give a directory mode 600 or 644. A directory needs `x`: use 700, 750 or 755." },
    },
    {
      title: "Numbers: 4 + 2 + 1",
      body: `**r = 4, w = 2, x = 1.** Add the values for each category. You get three digits: owner, group, others.

| Mode | Letters | Common use |
| --- | --- | --- |
| 600 | \`rw-------\` | private file |
| 640 | \`rw-r-----\` | private report, the group can read |
| 644 | \`rw-r--r--\` | document that everyone can read |
| 700 | \`rwx------\` | private directory or script |
| 750 | \`rwxr-x---\` | directory or script shared with the group |
| 755 | \`rwxr-xr-x\` | public directory or script |

A number sets **all nine** permissions at once. The old ones are gone.`,
      code: r`$ chmod 640 grades.txt
$ stat -c '%A %a %n' grades.txt
-rw-r----- 640 grades.txt`,
      lang: "text",
      setup: "touch grades.txt",
      callout: { tone: "tip", text: "From letters to a number: `rwx` = 7, `rw-` = 6, `r-x` = 5, `r--` = 4, `---` = 0. Learn these five and you can read almost every mode." },
    },
    {
      title: "Letters: change only what you name",
      body: `Write **who**, then **what to do**, then **which permission**.

| Who | Action | Permission |
| --- | --- | --- |
| \`u\` owner | \`+\` add | \`r\` read |
| \`g\` group | \`-\` remove | \`w\` write |
| \`o\` others | \`=\` set exactly | \`x\` execute |
| \`a\` all three | | |

- \`+\` and \`-\` leave all other permissions as they are.
- \`=\` replaces the whole category: \`g=r\` also **removes** \`w\` and \`x\` from the group. \`o=\` leaves others with nothing.
- Join several changes with a comma and **no space**.`,
      code: r`$ stat -c '%A %a' backup.py
-rw-r--r-- 644
$ chmod u+x,o-r backup.py
$ stat -c '%A %a' backup.py
-rwxr----- 740
$ chmod g=rx backup.py
$ stat -c '%A %a' backup.py
-rwxr-x--- 750`,
      lang: "text",
      setup: "touch backup.py",
    },
    {
      title: "How do I choose the mode?",
      body: `Ask three questions about each file.

1. **Who must read it?** Only you: 600. You and the group: 640. Everyone: 644.
2. **Must somebody run it or enter it?** Scripts and directories need \`x\`: 700, 750 or 755.
3. **Who must change it?** Usually only the owner. Give \`w\` to the group only when the group edits it together: 660 or 770.

| The task says | Use |
| --- | --- |
| "set the permissions to rw-r-----" | a number: \`chmod 640 file\` |
| "add", "remove", "keep the rest" | letters: \`chmod g+w file\` |
| "the whole folder and everything in it" | \`chmod -R\` with letters |`,
      callout: { tone: "info", text: "Be careful with numbers and `-R`: `chmod -R 644 docs` also removes `x` from the directories, and then nobody except root can open the files inside." },
    },
    {
      title: "`chown` and `chgrp`",
      body: `| Command | Changes |
| --- | --- |
| \`chown sara file\` | the owner |
| \`chgrp developers file\` | the group only |
| \`chown sara:developers file\` | both at once |

- \`chmod\` changes **what** is allowed. \`chown\` and \`chgrp\` change **who** the owner and the group are.
- Changing the owner needs administrator rights, so you write \`sudo\`.
- Without \`sudo\`, you can change the group only of your own files, and only to a group you belong to.
- The user and the group must exist.`,
      code: r`$ chown sara budget.txt
chown: changing ownership of 'budget.txt': Operation not permitted
$ sudo chgrp developers budget.txt
$ stat -c '%U:%G %n' budget.txt
student:developers budget.txt
$ sudo chown sara budget.txt
$ stat -c '%U:%G %n' budget.txt
sara:developers budget.txt`,
      lang: "text",
      setup: "touch budget.txt",
      callout: { tone: "warn", text: "Practice only on your own test files. Changing the owner of system files can stop the system from working." },
    },
    {
      title: "`umask`: permissions a new file does not get",
      body: `New regular files start from **666** and new directories from **777**. The umask **removes** permissions from this start.

| umask | New file | New directory |
| --- | --- | --- |
| 0022 | 644 | 755 |
| 0027 | 640 | 750 |
| 0077 | 600 | 700 |

Work digit by digit. For 0027 and a file: owner 6 remove 0 = 6, group 6 remove 2 (write) = 4, others 6 remove 7 (everything) = 0. Result: **640**.

A new regular file made with \`touch\`, \`>\` or an editor never has \`x\`. You add it with \`chmod\`.`,
      code: r`$ umask
0022
$ umask 0027
$ touch memo.txt
$ mkdir minutes
$ stat -c '%a %n' memo.txt minutes
640 memo.txt
750 minutes`,
      lang: "text",
      callout: { tone: "info", text: "\"Remove\" is not always \"subtract\". With umask 0033 a new file gets 644, not 633: removing `x` from `rw-` changes nothing." },
    },
    {
      title: "What `umask` does not do",
      body: `- It does **not** change files that already exist. For those, use \`chmod\`.
- It does **not** give permissions. A umask of 0077 means "remove everything from group and others", not "mode 077".
- It is **not** permanent. It works in the current shell and in the programs that this shell starts. A new terminal has the normal value again.
- A script that changes the umask changes it only for itself.

Save the old value before you change it, and restore it when you finish.`,
      code: r`$ old=$(umask)
$ umask 0077
$ touch new.txt
$ stat -c '%a %n' old.txt new.txt
644 old.txt
600 new.txt
$ umask "$old"
$ umask
0022`,
      lang: "text",
      setup: "touch old.txt",
    },
    {
      title: "Running a script: `bash file` or `./file`",
      body: `| You type | Bash needs |
| --- | --- |
| \`bash hello.sh\` | permission to **read** the file |
| \`./hello.sh\` | permission to **read and execute** it, and a correct first line |

The first line \`#!/usr/bin/env bash\` is the **shebang**. It names the program that reads the script.

\`hello.sh\` without \`./\` gives \`command not found\`: the shell searches only the directories in PATH, and the current directory is not one of them.`,
      code: r`$ cat hello.sh
#!/usr/bin/env bash
printf 'Hello from Linux\n'
$ bash hello.sh
Hello from Linux
$ ./hello.sh
bash: ./hello.sh: Permission denied
$ chmod u+x hello.sh
$ ./hello.sh
Hello from Linux`,
      lang: "text",
      setup: r`printf '#!/usr/bin/env bash\nprintf '"'"'Hello from Linux\\n'"'"'\n' > hello.sh`,
    },
    {
      title: "Least privilege, `sudo` and why 777 is wrong",
      body: `**Least privilege:** give each user only the permissions they need for their work, and nothing more.

- \`chmod 777\` lets **every user** on the system change or replace the file. A script with 777 is worse: another user can put a command in it, and **you** run it.
- \`sudo\` runs one command as root. Use it only when a normal user cannot do the job. Inside your home directory you almost never need it.
- Keep passwords and private keys at 600.

\`find\` can search for files that others may change. \`-perm -o=w\` means "others have \`w\`".`,
      code: r`$ find site -type f -perm -o=w
site/upload.sh
$ chmod o-w site/upload.sh
$ find site -type f -perm -o=w`,
      lang: "text",
      setup: "mkdir site; touch site/index.html site/upload.sh; chmod 777 site/upload.sh",
      callout: { tone: "warn", text: "\"Permission denied\" is a question, not a command to type 777. Ask: which user needs which letter on which file or directory?" },
    },
  ],
  visual: { kind: "chmod" },
  visualIntro:
    "Click the nine permissions and watch the number and the letters change together. Try these: build **640** and **750** without looking at the table, then find the number for `rwx--x--x`. For each mode, say what `x` means for a file and what it means for a directory. Then change the **umask** to 0027 and to 0077 and predict the mode of a new file and of a new directory before you look.",
  session: {
    title: "Prepare a club folder before you share it",
    intro: "You keep the budget and a small script for the photo club. The group `developers` may read the budget, and strangers may see nothing. Say the new mode aloud before you press Enter.",
    steps: [
      { cmd: "mkdir club && cd club", note: "`&&` runs `cd` only when `mkdir` worked." },
      { cmd: r`printf 'Camera: 900\nPaper: 60\n' > budget.txt`, note: "`>` creates the file. Its mode comes from the umask, not from you." },
      { cmd: "umask", note: "0022 removes `w` from the group and from others." },
      { cmd: "stat -c '%A %a %U:%G %n' budget.txt", note: "666 without the permissions in 0022 gives 644. At this moment every user can read the budget (if they can reach the folder)." },
      { cmd: "chmod 640 budget.txt", note: "No output means success. The owner has 6 (`rw-`), the group 4 (`r--`), others 0." },
      { cmd: "sudo chgrp developers budget.txt", note: "The group permission is useful only if the file belongs to the right group. You are not a member of `developers`, so you need `sudo`." },
      { cmd: "stat -c '%A %a %U:%G %n' budget.txt", note: "The owner is still `student`. Only the group changed, because the command was `chgrp`." },
      { cmd: r`printf '#!/usr/bin/env bash\nprintf "Items: "\nwc -l < budget.txt\n' > count.sh`, note: "This writes a script with three lines. It is still a normal text file without `x`." },
      { cmd: "./count.sh", note: "The execute permission is missing, so Bash refuses. The commands in the script are not the problem." },
      { cmd: "chmod u+x count.sh && ./count.sh", note: "`u+x` adds one permission for one category. The script counts the two lines of the budget." },
      { cmd: "umask 0077", note: "From now on, new files are private from the first second." },
      { cmd: "touch passwords.txt && mkdir private", note: "One new file and one new directory, both created with the new umask." },
      { cmd: "stat -c '%A %a %n' *", note: "`passwords.txt` is 600 and `private` is 700. The two older files did **not** change: 640 and 744." },
      { cmd: "umask 0022", note: "Restore the original value. Otherwise your next files surprise you." },
    ],
    activity: [
      "In pairs: one student says a mode in letters, for example `rwxr-x---`. The other writes the number and the `chmod` command. Change roles after five modes.",
      "Predict first, then run: with umask 0027, what are the modes after `touch a` and `mkdir b`? Check with `stat -c '%a %n' a b`.",
      "Run `chmod 600 private`, then `touch private/x`. Which letter is missing, and on which object? Repair it with one command that uses letters.",
      "Make a file with mode 444 and try to change it with `echo hi >> file`. Then try to delete it with `rm -f file`. Explain why one of the two works.",
      "Find a safe answer for this message from a friend: \"My script says Permission denied, so I typed `sudo chmod 777` and now it works.\"",
    ],
  },
  mistakes: [
    {
      problem: "`bash: ./backup.sh: Permission denied`",
      reason: "The script has no execute permission for you.",
      fix: "`chmod u+x backup.sh`, then run `./backup.sh` again. For one run, `bash backup.sh` also works.",
    },
    {
      problem: "`chmod: cannot access 'reprot.txt': No such file or directory`",
      reason: "The name is misspelled, or you are in another directory.",
      fix: "Run `pwd` and `ls`, then use the exact name. Tab completes names for you.",
    },
    {
      problem: "`chown: changing ownership of 'data.txt': Operation not permitted`",
      reason: "Only root can give a file to another user.",
      fix: "`sudo chown sara data.txt`, and only on an approved test file.",
    },
    {
      problem: "`chmod: invalid mode: ‘u+x,’` after typing `chmod u+x, o-r file`",
      reason: "There is a space after the comma, so Bash passes two separate words.",
      fix: "Write the changes without spaces: `chmod u+x,o-r file`.",
    },
    {
      problem: "New files have unexpected permissions, for example 600 in place of 644",
      reason: "The umask of this shell was changed earlier and not restored.",
      fix: "Run `umask` to look, then `umask 0022` to restore the common value.",
    },
    {
      problem: "`cat: notes/a.txt: Permission denied`, but `a.txt` has mode 644",
      reason: "The directory `notes` has no `x`, so nobody can reach the files inside.",
      fix: "Repair the directory, not the file: `chmod u+x notes` or `chmod 755 notes`.",
    },
    {
      problem: "Somebody sets umask 0640 to get files with mode 640",
      reason: "The umask lists what is **removed**, not what you want to have.",
      fix: "Ask what must go away: nothing from the owner, `w` from the group, everything from others. That is `umask 0027`.",
    },
    {
      problem: "777 is the answer to every permission problem",
      reason: "It hides the real cause, and every user can now change the file.",
      fix: "Find the one missing permission and add only that, for example `chmod g+r report.txt`.",
    },
  ],
  drills: [
    {
      task: "Use a **numeric** mode: the owner of `notes.txt` can read and write, the group can only read, and others have no permissions.",
      setup: "touch notes.txt",
      answer: "chmod 640 notes.txt",
      also: ["chmod 0640 notes.txt"],
      must: [{ pattern: String.raw`chmod\s+0?[0-7]{3}\b`, message: "Use a numeric mode, for example 7 for rwx." }],
      why: "Owner 4 + 2 = 6, group 4, others 0. A number always sets all nine permissions.",
    },
    {
      task: "`ls -l` must show `-rwxr-xr-x` for `menu.sh`. Write the `chmod` command with a number.",
      setup: "touch menu.sh",
      answer: "chmod 755 menu.sh",
      also: ["chmod 0755 menu.sh"],
      must: [{ pattern: String.raw`chmod\s+0?[0-7]{3}\b`, message: "Use a numeric mode." }],
      why: "`rwx` = 7, `r-x` = 5, `r-x` = 5. The first character `-` is the file type and is not part of the mode.",
    },
    {
      task: "Use **letters** (symbolic mode) in **one** command on `project.py`: add execute for the owner and add write for the group. Keep all other permissions.",
      setup: "touch project.py; chmod 640 project.py",
      answer: "chmod u+x,g+w project.py",
      also: ["chmod g+w,u+x project.py"],
      must: [{ pattern: String.raw`chmod\s+['"]?[ugoa]*[+=-]`, message: "Use letters such as u, g, o with + or -." }],
      why: "A comma joins two changes. There must be no space after the comma. The mode goes from 640 to 760.",
    },
    {
      task: "Print the permissions of `plan.txt` in exactly this format, with `stat`: letters, number, name. Example: `-rw-r--r-- 644 plan.txt`",
      setup: "touch plan.txt; chmod 660 plan.txt",
      answer: "stat -c '%A %a %n' plan.txt",
      also: ['stat -c "%A %a %n" plan.txt', "stat --format='%A %a %n' plan.txt"],
      why: "`%A` is the mode in letters, `%a` in numbers and `%n` the name. The quotes keep the format together as one argument.",
    },
    {
      task: "Take away **all** permissions of others from every file that ends in `.conf` in the current directory. The owner and the group keep what they have.",
      setup: "touch app.conf db.conf readme.txt; chmod 664 app.conf; chmod 644 db.conf",
      answer: "chmod o= *.conf",
      also: ["chmod o-rwx *.conf"],
      why: "The two files have different modes, so one number would change too much. Letters touch only others.",
    },
    {
      task: "In one line: give **only the owner** execute permission on `start.sh`, and if that works, run the script directly (not with `bash`).",
      setup: r`printf '#!/usr/bin/env bash\necho "Service started"\n' > start.sh`,
      answer: "chmod u+x start.sh && ./start.sh",
      also: ["chmod 744 start.sh && ./start.sh"],
      must: [{ pattern: String.raw`&&\s*(\./|/home/|~/)`, message: "Join the commands with && and run the script directly with ./" }],
      why: "`&&` starts the second command only when the first one succeeds. `./` tells the shell that the script is in the current directory.",
    },
    {
      task: "Set the umask of the current shell so that a new regular file gets mode 640 and a new directory gets mode 750.",
      answer: "umask 0027",
      also: ["umask 027", "umask u=rwx,g=rx,o="],
      why: "From 666 to 640 and from 777 to 750 you remove `w` (2) from the group and everything (7) from others.",
    },
    {
      task: "In one line: set the umask to 0077 and then create the empty file `secret.txt`. Do not use `chmod`.",
      answer: "umask 0077 && touch secret.txt",
      also: ["umask 077; touch secret.txt", "umask 0077; > secret.txt"],
      must: [{ pattern: "^(?!.*chmod)", message: "Do not use chmod in this task." }],
      why: "The umask must change **before** the file is created. The file gets 600 and is never readable by others.",
    },
    {
      task: "Change only the **group** of `design.txt` to `developers`. You are not a member of this group.",
      setup: "touch design.txt",
      answer: "sudo chgrp developers design.txt",
      also: ["sudo chown :developers design.txt"],
      why: "`chgrp` changes the group and leaves the owner. You need `sudo` because you are not a member of `developers`.",
    },
    {
      task: "With **one** command, make `sara` the owner and `developers` the group of `report.txt`.",
      setup: "touch report.txt",
      answer: "sudo chown sara:developers report.txt",
      why: "`chown OWNER:GROUP file` changes both. Giving a file to another user always needs administrator rights.",
    },
    {
      task: "Create the directory `keys` so that only you can list it, enter it and change it. One line; the final mode is what counts.",
      answer: "mkdir -m 700 keys",
      also: ["mkdir keys && chmod 700 keys", "mkdir keys; chmod go= keys"],
      why: "A private directory needs 700, not 600: without `x` even you could not enter it.",
    },
    {
      task: "Remove **write** permission for the group and for others from the directory `shared` **and everything inside it**.",
      setup: "mkdir -p shared/img; touch shared/a.txt shared/img/b.png; chmod 777 shared shared/img; chmod 666 shared/a.txt; chmod 664 shared/img/b.png",
      answer: "chmod -R go-w shared",
      also: ["chmod -R g-w,o-w shared"],
      why: "`-R` means recursive. Letters are the safe choice here: directories keep their `x`, and files do not get one.",
    },
    {
      task: "List all **regular files** inside the directory `web` (and its subdirectories) that have exactly mode 777. Start the search at `web`.",
      setup: "mkdir -p web/js; touch web/index.html web/run.sh web/js/app.js; chmod 777 web/run.sh web/js",
      answer: "find web -type f -perm 777",
      also: ["find web -perm 777 -type f", "find web -type f -perm 0777"],
      why: "`-type f` skips directories, so `web/js` is not in the list. Files with 777 are the first thing to look for in a security check.",
    },
    {
      task: "Append one line for each file ending in `.sh` to `audit.txt`, in the format `644 a.sh` (number, space, name). Do not lose the old contents of `audit.txt`.",
      setup: "echo 'Audit of the scripts' > audit.txt; touch a.sh b.sh notes.txt; chmod 700 b.sh",
      answer: "stat -c '%a %n' *.sh >> audit.txt",
      also: ['stat -c "%a %n" a.sh b.sh >> audit.txt'],
      why: "`stat` accepts many files and prints one line for each. `>>` appends; `>` would delete the title line.",
    },
  ],
  check: {
    question: "`run.sh` has mode 750. The group must also be able to **change** the script, and nothing else may change. Which command is right?",
    options: ["`chmod g=w run.sh`", "`chmod g+w run.sh`", "`chmod 020 run.sh`", "`chmod o+w run.sh`"],
    answer: 1,
    explanation: "`g+w` adds one permission, so 750 becomes 770. `g=w` sets the group to exactly `-w-` and removes `r` and `x`. A number such as 020 replaces all nine permissions, also those of the owner.",
  },
  labs: [
    {
      id: "unix-08-lab1",
      title: "Close the open doors in a clinic folder",
      scenario: `A small clinic copied its files from a USB drive, and the permissions are a mess. Everything is in \`~/clinic\`. Repair it with the principle of least privilege. The group for the staff is \`developers\`.

| Object | Who needs what |
| --- | --- |
| \`patients.csv\` | only the owner reads and writes |
| \`schedule.txt\` | the owner reads and writes, the staff group reads |
| \`backup.sh\` | the owner reads, writes and runs; the group reads and runs |
| \`public\` | everyone can list and enter it, only the owner changes it |`,
      setup: r`mkdir -p clinic/public clinic/old
cd clinic
printf 'id,name\n1,Lina\n2,Tariq\n' > patients.csv
printf 'Sunday: Dr. Hadeel\n' > schedule.txt
printf '#!/usr/bin/env bash\necho "Backup finished"\n' > backup.sh
echo 'Opening hours: 8 to 15' > public/hours.txt
echo 'old list' > old/list.txt
echo 'x' > old/tmp.txt
chmod 666 patients.csv old/list.txt
chmod 777 old/tmp.txt
chmod 600 schedule.txt backup.sh
chmod 700 public
cd`,
      tasks: [
        { text: "Set `patients.csv` so that only the owner can read and write it.", check: `[ "$(stat -c %a clinic/patients.csv)" = 600 ]` },
        { text: "Set `schedule.txt` to read and write for the owner, read for the group, nothing for others. Then change its group to `developers`.", check: `[ "$(stat -c '%a %U:%G' clinic/schedule.txt)" = "640 student:developers" ]` },
        { text: "Set `backup.sh` as the table says, so that it can be run directly.", check: `[ "$(stat -c %a clinic/backup.sh)" = 750 ] && [ "$(clinic/backup.sh)" = "Backup finished" ]` },
        { text: "Set the directory `public` as the table says.", check: `[ "$(stat -c %a clinic/public)" = 755 ] && [ -f clinic/public/hours.txt ]` },
        {
          text: "Two files in `clinic/old` can be changed by every user. Find them and remove the write permission of others. Do not delete them.",
          check: `[ -f clinic/old/list.txt ] && [ -f clinic/old/tmp.txt ] && [ -z "$(find clinic/old -perm -o=w)" ]`,
        },
        {
          text: "Save the final modes of `patients.csv`, `schedule.txt` and `backup.sh` to `clinic/audit.txt`: one line for each file, number first, then the name.",
          check: `grep -Eq '600 .*patients\\.csv$' clinic/audit.txt && grep -Eq '640 .*schedule\\.txt$' clinic/audit.txt && grep -Eq '750 .*backup\\.sh$' clinic/audit.txt`,
        },
      ],
      hints: [
        "Look at the start first: `cd clinic`, then `stat -c '%A %a %U:%G %n' * old/*`.",
        "You are not in the group `developers`, so changing the group needs `sudo`.",
        "`find old -perm -o=w` lists everything that others can write. A letter mode changes both files with one command.",
        "`stat -c '%a %n'` accepts several file names. Send its output to the file with `>`.",
      ],
      solution: `cd clinic
chmod 600 patients.csv
chmod 640 schedule.txt
sudo chgrp developers schedule.txt
chmod 750 backup.sh
chmod 755 public
chmod o-w old/list.txt old/tmp.txt
stat -c '%a %n' patients.csv schedule.txt backup.sh > audit.txt`,
    },
    {
      id: "unix-08-lab2",
      title: "A script that creates a private vault",
      scenario: `Majd stores a PIN with \`echo\` and types \`chmod 600\` afterwards. Between the two commands, other users could read the file. Write a script \`vault.sh\` in your home directory that sets the **umask first**, so the file is private from the moment it exists.

When it runs, the script prints exactly:

\`\`\`
700 vault
600 vault/pin.txt
\`\`\``,
      script: {
        file: "vault.sh",
        starter: `# Line 1 must be the shebang for Bash. Replace this line with it.

# 1. Set a umask that removes all permissions of group and others.

# 2. Create the directory vault.

# 3. Write the line  PIN: 2580  to vault/pin.txt

# 4. Print number and name of vault and vault/pin.txt with stat.
`,
        solution: r`#!/usr/bin/env bash
umask 0077
mkdir -p vault
printf 'PIN: 2580\n' > vault/pin.txt
stat -c '%a %n' vault vault/pin.txt
`,
      },
      tasks: [
        { text: "The first line of `vault.sh` is `#!/usr/bin/env bash`.", check: `[ "$(head -n 1 vault.sh)" = '#!/usr/bin/env bash' ]` },
        { text: "Only you can read, write and run `vault.sh`. Nobody else has any permission.", check: `[ "$(stat -c %a vault.sh)" = 700 ]` },
        {
          text: "The script creates `vault` with mode 700 and `vault/pin.txt` with mode 600 and the line `PIN: 2580`.",
          check: `rm -rf vault; bash vault.sh > /dev/null; [ "$(stat -c %a vault)" = 700 ] && [ "$(stat -c %a vault/pin.txt)" = 600 ] && [ "$(cat vault/pin.txt)" = "PIN: 2580" ]`,
        },
        { text: "The script uses `umask` and does not use `chmod`.", check: `grep -v '^ *#' vault.sh | grep -q umask && ! grep -v '^ *#' vault.sh | grep -q chmod` },
        { text: "The script prints the two lines shown above and no error.", check: `rm -rf vault; [ "$(bash vault.sh 2>&1)" = "700 vault
600 vault/pin.txt" ]` },
        {
          text: "Run `./vault.sh` in your terminal. Then save the output of `umask` to `after.txt`. Did the script change the umask of your terminal?",
          check: `[ -f vault/pin.txt ] && grep -Eqx '0?022' after.txt`,
        },
      ],
      hints: [
        "Which digit removes read, write and execute together? You need it for the group and for others.",
        "The umask must stand before `mkdir` and before the line with `>`.",
        "`stat -c '%a %n' vault vault/pin.txt` prints one line for each name.",
        "A new script has mode 644. Change it with one numeric `chmod` in the terminal, not inside the script.",
      ],
      solution: `chmod 700 vault.sh
./vault.sh
umask > after.txt`,
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "Omar is a member of the group `developers`. What can Omar do with this file?",
      code: "-rwxr-x--- 1 sara developers 512 Dec 10 09:30 build.sh",
      lang: "text",
      options: ["Read it and run it, but not change it", "Read it, change it and run it", "Read it only, because Omar is not the owner", "Nothing, because the last three characters are `---`"],
      answer: 0,
      explanation: "Omar is not the owner but is in the group, so only the middle letters `r-x` count: read and execute. The last three letters are for users outside the group.",
    },
    {
      kind: "mcq",
      prompt: "`old.txt` has mode 644. You run the two commands below. Which modes do you get?",
      code: "umask 0077\ntouch old.txt new.txt",
      lang: "bash",
      options: ["`old.txt` 600 and `new.txt` 600", "`old.txt` 644 and `new.txt` 077", "`old.txt` 644 and `new.txt` 600", "`old.txt` 644 and `new.txt` 700"],
      answer: 2,
      explanation: "The umask works only when a file is **created**. `old.txt` already exists, so it keeps 644. The new file starts from 666 and loses everything for group and others: 600. It gets no `x`, so 700 is wrong.",
    },
    {
      kind: "mcq",
      prompt: "You own the directory `photos` with mode 644 (`drw-r--r--`). Inside is `cat.jpg` with mode 644. Why does `cp photos/cat.jpg .` fail?",
      options: ["`cat.jpg` needs execute permission before it can be copied", "The directory has no `x`, so you cannot reach the files in it", "The group must have write permission on the directory", "Copying a file always needs write permission on that file"],
      answer: 1,
      explanation: "To use a file you must pass through its directory, and that needs `x` on the directory. The mode of the file is fine. `chmod 755 photos` or `chmod u+x photos` repairs it.",
    },
    {
      kind: "mcq",
      prompt: "`list.txt` has mode 444 and lies in your home directory. What happens with `rm -f list.txt`?",
      options: ["It fails, because nobody has write permission on the file", "It fails, because only root can delete read-only files", "It empties the file, but the name stays in the directory", "It deletes the file, because you can write in the directory"],
      answer: 3,
      explanation: "Deleting removes a name from the **directory**. Your home directory gives you `w` and `x`, so it works. Mode 444 protects the contents from changes, not the name from deletion. Without `-f`, `rm` only asks first.",
    },
    {
      kind: "tf",
      prompt: "`job.sh` has mode 644. Then `bash job.sh` fails with \"Permission denied\".",
      answer: false,
      explanation: "`bash job.sh` starts the program Bash, and Bash only **reads** the file. Read permission is enough. Execute permission is needed for `./job.sh`.",
    },
    {
      kind: "short",
      prompt: "A student cannot run `./report.sh` and types `chmod 777 report.sh`. Now it runs. Explain why this is a bad solution, and write a better command.",
      modelAnswer: "The script only needed **execute permission for the owner**. With 777 every user on the system can also **change** the script. Another user could add a harmful command, and the student would run it with their own rights. This breaks the principle of least privilege: give only the permissions that are needed. Better: `chmod u+x report.sh` (or `chmod 700 report.sh` for a private script).",
      rubric: ["The missing permission was `x` for the owner", "777 lets every user write to (change) the file", "Names or explains least privilege", "A correct better command, such as `chmod u+x report.sh` or `chmod 700 report.sh`"],
    },
    {
      kind: "trace",
      prompt: "What does this script print?",
      code: r`#!/usr/bin/env bash
umask 0027
touch log.txt
mkdir data
stat -c '%a %n' log.txt data
chmod g+w,o+r log.txt
chmod 711 data
stat -c '%A' log.txt data`,
      answer: "640 log.txt\n750 data\n-rw-rw-r--\ndrwx--x--x",
      explanation: "With umask 0027 the file gets 640 and the directory 750. `g+w,o+r` changes 640 to 664, which is `rw-rw-r--`. Mode 711 is `rwx--x--x`, and the first letter `d` shows the directory.",
    },
    {
      kind: "bugfix",
      prompt: "The script should create a private directory and write a file into it. It prints two errors. What is wrong?",
      buggyCode: r`#!/usr/bin/env bash
mkdir private
chmod 600 private
echo "Room B12" > private/room.txt
cat private/room.txt`,
      fixedCode: r`#!/usr/bin/env bash
mkdir private
chmod 700 private
echo "Room B12" > private/room.txt
cat private/room.txt`,
      options: [
        "`echo` cannot write into a directory that is not empty",
        "The umask must be changed before `mkdir` is used",
        "A directory needs `x`; with 600 even the owner cannot enter it",
        "The file `room.txt` needs `chmod u+x` before `cat` can read it",
      ],
      answer: 2,
      explanation: "600 is right for a private **file**. A private **directory** needs 700: without `x` the owner cannot create or reach anything inside.",
    },
  ],
};

export default lesson;
