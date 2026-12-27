import type { UnixLesson } from "../../types/content";

const r = String.raw;

const lesson: UnixLesson = {
  id: "unix-09",
  number: 9,
  tag: "Lab 9",
  part: "final",
  title: "Text Editors: Nano and Vim",
  subtitle: "Create, edit, save and search text files in the terminal, and always find the way out of Vim",
  weeks: "Week 10",
  clos: { official: ["CSLO4"], practiced: ["CSLO2", "CSLO3"] },
  objectives: [
    "Explain why Linux keeps settings, notes, logs and scripts in **plain text** files.",
    "Create, edit, save and search a file in **Nano**.",
    "Name the three basic **modes of Vim** and move between them.",
    "Save, quit, and quit without saving in Vim: `:w`, `:q`, `:wq` and `:q!`.",
    "Edit safely: make a backup, find the line, change it, and compare the two versions.",
  ],
  concepts: [
    {
      title: "Why text files matter",
      body: `Linux uses plain text for almost everything you configure or write: settings, notes, logs and shell scripts.

- Every tool can read it: \`cat\`, \`grep\`, \`head\`, \`sort\`.
- You can change it over a remote connection, without a graphical desktop.
- You can copy it, compare two versions and search in it.

A **text editor** saves only the characters you type. A **word processor** also saves fonts, colors and page layout. A script or settings file saved as \`.docx\` does not work.`,
      code: r`$ file settings.conf backup.sh
settings.conf: ASCII text
backup.sh:     Bourne-Again shell script, ASCII text executable
$ cat settings.conf
port=8080
language=en`,
      lang: "text",
      setup: r`printf 'port=8080\nlanguage=en\n' > settings.conf; printf '#!/usr/bin/env bash\necho ok\n' > backup.sh`,
    },
    {
      title: "Nano: open, type, save, leave",
      body: `\`nano notes.txt\` opens the file. If it does not exist, Nano starts an empty one and creates it when you save. You can type immediately.

1. Type your text. Move with the arrow keys.
2. **Ctrl + O** saves ("write out"). Nano shows the filename.
3. **Enter** confirms the name.
4. **Ctrl + X** leaves Nano.

If you press Ctrl + X with unsaved changes, Nano asks \`Save modified buffer?\`. Press **Y** and then Enter to save, **N** to throw the changes away, or Ctrl + C to stay.

The two help lines at the bottom always show the keys. The sign \`^\` means **Ctrl**.`,
      code: r`^G Help    ^O Write Out   ^W Where Is   ^K Cut
^X Exit    ^R Read File   ^\ Replace    ^U Paste`,
      lang: "text",
      callout: { tone: "tip", text: "In an exam answer, do not forget the Enter: Ctrl + O, **Enter**, Ctrl + X." },
    },
    {
      title: "The Nano keys you need",
      body: `| Keys | Action |
| --- | --- |
| **Ctrl + O**, Enter | save the file |
| **Ctrl + X** | exit |
| **Ctrl + W** | search: type a word, then Enter |
| **Ctrl + K** | cut the current line |
| **Ctrl + U** | paste the cut text |
| Ctrl + C | cancel a question at the bottom |
| Alt + U | undo the last change |

- To **move** a line: Ctrl + K on the line, go to the new place, Ctrl + U.
- To **copy** a line: Ctrl + K, Ctrl + U at once, then go to the new place and press Ctrl + U again.
- To find the **next** match: Ctrl + W, then Enter without typing a new word.`,
      callout: { tone: "info", text: "Keys can differ between versions. In Nano 8 and newer, Ctrl + F can also start a search. Trust the help lines on your screen." },
    },
    {
      title: "Vim has modes",
      body: `In Vim the same key does different things. It depends on the **mode**.

| Mode | What the keys do | How to enter it |
| --- | --- | --- |
| **Normal** | move and give editing commands | Vim starts here; from anywhere: \`Esc\` |
| **Insert** | type text into the file | \`i\` or \`a\` in Normal mode |
| **Command line** | save, quit and more, at the bottom line | \`:\` in Normal mode |

Press \`x\` in Normal mode and a character disappears. Press \`x\` in Insert mode and you get the letter x.

There is no direct way from Insert mode to the command line. The road always goes through Normal mode: **Esc first**.`,
      code: `            i or a                    :
  Insert  <--------  Normal  -------->  Command line
          -------->          <--------
             Esc              Esc or Enter`,
      lang: "text",
      callout: { tone: "tip", text: "Look at the bottom left corner: `-- INSERT --` means that you are typing. No such text usually means Normal mode." },
    },
    {
      title: "Vim: write a file from start to end",
      body: `1. \`vim vim_notes.txt\` opens the file in **Normal** mode.
2. Press \`i\`. The bottom line shows \`-- INSERT --\`.
3. Type your text.
4. Press \`Esc\` to go back to Normal mode.
5. Type \`:wq\` and press **Enter**. \`w\` is write (save), \`q\` is quit.

\`:wq\` is a command **inside Vim**. At the Bash prompt it means nothing.

On some systems only the small version \`vi\` is installed. The keys on these cards work there too.`,
      code: r`$ cat vim_notes.txt
This file was created using Vim.
$ :wq
:wq: command not found`,
      lang: "text",
      setup: "echo 'This file was created using Vim.' > vim_notes.txt",
    },
    {
      title: "Editing in Normal mode",
      body: `| Key | Action |
| --- | --- |
| \`i\` | insert **before** the cursor |
| \`a\` | insert **after** the cursor |
| \`x\` | delete the character under the cursor |
| \`dd\` | delete the current line (Vim remembers it) |
| \`yy\` | copy the current line ("yank") |
| \`p\` | paste **after** the cursor; a whole line goes **below** the current line |
| \`u\` | undo the last change |

- To **move** a line: \`dd\`, go to the new place, \`p\`.
- To **copy** a line: \`yy\`, then \`p\`.

Do not press Enter after these keys, and do not type a colon before them.`,
      code: `Lines 1-3    after dd on line 1    after p
Rami         Samar                 Samar
Samar        Hala                  Rami
Hala                               Hala`,
      lang: "text",
    },
    {
      title: "Save and quit: which command?",
      body: `| You want to | Command |
| --- | --- |
| save and keep working | \`:w\` |
| leave, nothing was changed | \`:q\` |
| save and leave | \`:wq\` |
| leave and **throw away** the changes | \`:q!\` |

The \`!\` means "do it anyway". Without it, Vim protects you: when there are unsaved changes, \`:q\` answers with an error and stays open.

\`:q!\` does not undo what you saved earlier with \`:w\`. It only drops the changes **since the last save**.`,
      code: `:q
E37: No write since last change (add ! to override)`,
      lang: "text",
      callout: { tone: "warn", text: "Lost in Vim? Press `Esc` twice, type `:q!` and press Enter. The file on the disk stays as it was at the last save." },
    },
    {
      title: "Search inside a file",
      body: `| | Nano | Vim (Normal mode) |
| --- | --- | --- |
| Search for a word | Ctrl + W, word, Enter | \`/word\`, Enter |
| Next match | Ctrl + W, Enter | \`n\` |
| Previous match | | \`N\` |

In Vim, type the slash in **Normal mode**. In Insert mode, \`/word\` becomes part of your text. Vim's search is **case-sensitive** by default: \`/linux\` does not find \`Linux\`. A normal Nano search ignores case.

You can also search **before** you open the editor. \`grep -n\` prints the line number, so you know where to go.`,
      code: r`$ grep -n 'timeout' server.conf
3:timeout=30`,
      lang: "text",
      setup: r`printf 'host=lab1\nport=22\ntimeout=30\nuser=dana\n' > server.conf`,
    },
    {
      title: "How do I choose?",
      body: `| Situation | Good choice |
| --- | --- |
| Quick change, and you are a beginner | **Nano** |
| A server where only \`vi\` is installed | **Vim** |
| Many edits, moving lines, long files | **Vim** (after some practice) |
| Create a file with two lines | \`printf\` with \`>\` |
| Add one line at the end | \`printf\` with \`>>\` |
| Only look, do not change | \`cat\` or \`less\` |

There is no "better" editor. The result is the same text file. Learn Nano well and learn enough Vim to edit, save and leave.`,
      code: r`$ printf 'milk\nbread\n' > shopping.txt
$ printf 'coffee\n' >> shopping.txt
$ cat -n shopping.txt
     1	milk
     2	bread
     3	coffee`,
      lang: "text",
    },
    {
      title: "Edit safely: backup, edit, compare",
      body: `One wrong character in a settings file can stop a program. Use this routine:

1. **Copy** the file: \`cp app.conf app.conf.bak\`
2. **Find** the line: \`grep -n 'port' app.conf\`
3. **Edit** it in Nano or Vim, and save.
4. **Compare**: \`diff app.conf.bak app.conf\`

In the output of \`diff\`, \`2c2\` means "line 2 changed to line 2". Lines with \`<\` come from the first file and lines with \`>\` from the second. No output means that the files are the same.

If something went wrong, copy the backup back.`,
      code: r`$ cp app.conf app.conf.bak
$ grep -n 'port' app.conf
2:port=8080
$ printf 'name=shop\nport=9090\n' > app.conf
$ diff app.conf.bak app.conf
2c2
< port=8080
---
> port=9090`,
      lang: "text",
      setup: r`printf 'name=shop\nport=8080\n' > app.conf`,
      callout: { tone: "info", text: "Here `printf` stands for the editor: it leaves the same file that you would save in Nano or Vim." },
    },
    {
      title: "From the editor to a running script",
      body: `Scripts are text files, so you write them in an editor. The full path from idea to result:

1. \`nano hello.sh\` or \`vim hello.sh\`
2. First line: \`#!/usr/bin/env bash\`. Then your commands.
3. Save and leave.
4. \`chmod u+x hello.sh\` (once)
5. \`./hello.sh\`

To repair the script, open it again, change it and save. The execute permission stays.

Files in \`/etc\` belong to root. You can open them, but you cannot save them. For a real change to such a file, start the editor with \`sudo\`, for example \`sudo nano /etc/hosts\`.`,
      code: r`$ cat hello.sh
#!/usr/bin/env bash
printf 'Written in Nano\n'
$ chmod u+x hello.sh
$ ./hello.sh
Written in Nano`,
      lang: "text",
      setup: r`printf '%s\n' '#!/usr/bin/env bash' "printf 'Written in Nano\n'" > hello.sh`,
      callout: { tone: "warn", text: "Do not use `sudo` to edit files in your own home directory. You do not need it, and new files would then belong to root." },
    },
  ],
  visual: { kind: "vim" },
  visualIntro:
    "Practice the keys without fear: nothing can break here. In **Vim**, watch the mode at the bottom. Press `i`, type a line, press `Esc`, then move a line with `dd` and `p`. Type `:q` after a change and read the message, then leave with `:wq`. In **Nano**, save with Ctrl + O and Enter, and move a line with Ctrl + K and Ctrl + U.",
  session: {
    title: "Correct the opening hours of a library",
    intro: "A library prints its opening hours from a text file. Thursday is wrong and one line is missing. The guided session cannot type inside an editor, so a `printf` command writes the file that you would save. In the practice terminal, do the same change in Nano and in Vim.",
    setup: r`printf 'Library opening hours\nSunday 8-16\nTuesday 8-16\nThursday 8-61\n' > hours.txt`,
    steps: [
      { cmd: "cat -n hours.txt", note: "`cat -n` adds line numbers on the screen. The file itself does not change." },
      { cmd: "cp hours.txt hours.txt.bak", note: "Always make a copy before you edit a file that matters." },
      { cmd: "grep -n 'Thursday' hours.txt", note: "The number before the colon is the line number: go to line 4 in the editor." },
      { cmd: "nano hours.txt", note: "In Nano: go down to line 4, correct `61` to `16`, add the line `Saturday closed`. Then Ctrl + O, Enter, Ctrl + X." },
      {
        cmd: r`printf 'Library opening hours\nSunday 8-16\nTuesday 8-16\nThursday 8-16\nSaturday closed\n' > hours.txt`,
        note: "This writes the same text that you would save in Nano.",
      },
      { cmd: "diff hours.txt.bak hours.txt", note: "`4c4,5` means: line 4 was changed into lines 4 and 5. All other lines are the same." },
      { cmd: "vim hours.txt", note: "Now the same file in Vim. Press `/`, type `Tuesday`, press Enter: the cursor jumps to the word. You changed nothing, so `:q` is enough." },
      { cmd: "tail -n 2 hours.txt", note: "Back at the Bash prompt, look at the end of the file. Commands such as `:q` work only inside Vim, so from here on you use Bash commands again." },
      { cmd: r`printf '%s\n' '#!/usr/bin/env bash' 'cat hours.txt' > show.sh`, note: "A script with two lines. You could write it in an editor in the same way." },
      { cmd: "chmod u+x show.sh && ./show.sh", note: "The script prints the corrected file. An editor never gives execute permission, so `chmod` is needed." },
      { cmd: "wc -l hours.txt hours.txt.bak", note: "5 lines now, 4 before. A quick test that nothing was lost." },
      { cmd: "rm hours.txt.bak", note: "Delete the backup only after you checked the new file." },
    ],
    activity: [
      "In pairs: one student opens `hours.txt` in Vim, the other gives orders in words: \"Go to Insert mode\", \"Save, but stay\", \"Leave without saving\". Say the key before you press it.",
      "Predict first: you open a file with three lines, press `yy` and then `p` twice. How many lines does it have? Try it in Vim.",
      "In Vim, press `i`, type `:wq` and press Enter. What happened? Remove the wrong line with `Esc` and `dd`, then save and quit.",
      "In Nano, move the first line to the end of the file with Ctrl + K and Ctrl + U. Leave with Ctrl + X and answer the question with N. What does `cat` show?",
      "Do the same small edit once in Nano and once in Vim. Count the keys and tell your partner which editor you prefer, and why.",
    ],
  },
  mistakes: [
    {
      problem: "`:wq` appears as text inside the document",
      reason: "Vim was still in Insert mode, so it typed the characters.",
      fix: "Press `Esc`, delete the wrong line with `dd`, then type `:wq` and Enter.",
    },
    {
      problem: "You type in Vim, but letters disappear or the cursor jumps",
      reason: "Vim is in Normal mode, and every key is a command.",
      fix: "Press `u` a few times to undo the damage, then `i` before you type.",
    },
    {
      problem: "`E37: No write since last change (add ! to override)`",
      reason: "You typed `:q`, but there are unsaved changes.",
      fix: "Decide: `:wq` keeps the changes, `:q!` throws them away.",
    },
    {
      problem: "The changes are gone after leaving Nano",
      reason: "You pressed Ctrl + X and answered the question with N.",
      fix: "Save with Ctrl + O and Enter before you leave, or answer Y and press Enter.",
    },
    {
      problem: "The editor shows an empty file, but the file has text",
      reason: "The name is misspelled or you are in another directory. The editor started a **new** file with that name.",
      fix: "Leave without saving, check with `pwd` and `ls`, and open the right path.",
    },
    {
      problem: "`[1]+  Stopped                 vim notes.txt`",
      reason: "You pressed Ctrl + Z. Vim is not closed. It is a stopped job in the background.",
      fix: "Type `fg` to return to Vim, then leave it with `:wq` or `:q!`.",
    },
    {
      problem: "`:wq: command not found`",
      reason: "You typed a Vim command at the Bash prompt.",
      fix: "Vim is already closed. Use `cat` to check that the file was saved.",
    },
    {
      problem: "Nano says that the file is unwritable, or Vim says `E45: 'readonly' option is set`",
      reason: "You have no write permission for this file.",
      fix: "Your own file: `chmod u+w file`. A system file that you must change: open it with `sudo`.",
    },
  ],
  drills: [
    {
      task: "Open the file `todo.txt` in the current directory with **Nano**.",
      setup: "echo 'Call Ruba' > todo.txt",
      answer: "nano todo.txt",
      why: "The editor takes the filename as its argument. If the file did not exist, Nano would create it when you save.",
    },
    {
      task: "You are in your home directory. Open `plan.txt`, which is inside the directory `project`, with **Vim**. Do not change the directory.",
      setup: "mkdir project; echo 'Step 1' > project/plan.txt",
      answer: "vim project/plan.txt",
      also: ["vi project/plan.txt"],
      why: "A relative path works for editors as for every other command. Without `project/`, Vim would start a new, empty file.",
    },
    {
      task: "Before you edit `menu.txt`, make a backup copy with the name `menu.txt.bak`.",
      setup: r`printf 'tea 4\ncoffee 7\n' > menu.txt`,
      answer: "cp menu.txt menu.txt.bak",
      also: ["cat menu.txt > menu.txt.bak"],
      why: "`cp` leaves the original in place. `mv` would rename it, and then there would be nothing to edit.",
    },
    {
      task: "You must edit the setting `max_users` in `game.conf`. Print the matching line **with its line number**.",
      setup: r`printf 'title=Chess\nlevel=2\nmax_users=40\nsound=on\n' > game.conf`,
      answer: "grep -n 'max_users' game.conf",
      also: ["grep -n max_users game.conf"],
      why: "`-n` puts the line number and a colon before the line. Now you know where to go in the editor.",
    },
    {
      task: "Show `poem.txt` on the screen with a number before **every** line.",
      setup: r`printf 'The sea is calm\nThe night is long\nA boat comes home\n' > poem.txt`,
      answer: "cat -n poem.txt",
      also: ["nl poem.txt"],
      why: "`-n` is short for number. The numbers appear only on the screen and are not saved in the file.",
    },
    {
      task: "Without an editor, create `card.txt` with exactly these two lines: `Name: Aya` and `Room: 204`. One command.",
      answer: r`printf 'Name: Aya\nRoom: 204\n' > card.txt`,
      also: ["echo 'Name: Aya' > card.txt; echo 'Room: 204' >> card.txt", "cat > card.txt <<'EOF'\nName: Aya\nRoom: 204\nEOF"],
      why: "`\\n` ends a line. `>` creates the file, or replaces it when it exists.",
    },
    {
      task: "Add the line `Sara: 0599` at the **end** of `phones.txt`. The old lines must stay.",
      setup: r`printf 'Fadi: 0598\nDana: 0597\n' > phones.txt`,
      answer: r`printf 'Sara: 0599\n' >> phones.txt`,
      also: ["echo 'Sara: 0599' >> phones.txt", "echo 'Sara: 0599' | tee -a phones.txt > /dev/null"],
      why: "`>>` appends. With a single `>`, the two old lines would be lost.",
    },
    {
      task: "You edited `news.txt`. The version before the edit is `news.txt.bak`. Show the differences: first the **old** file, then the **new** one.",
      setup: r`printf 'Exam on Monday\nRoom 101\n' > news.txt.bak; printf 'Exam on Wednesday\nRoom 101\n' > news.txt`,
      answer: "diff news.txt.bak news.txt",
      why: "Lines with `<` come from the first file and lines with `>` from the second. So the order of the names matters.",
    },
    {
      task: "The edit of `rules.txt` went wrong. Bring back the contents of `rules.txt.bak`, and **keep** the backup too.",
      setup: r`printf 'Be on time\nNo food\n' > rules.txt.bak; printf 'Be on tiiime:q\n' > rules.txt`,
      answer: "cp rules.txt.bak rules.txt",
      also: ["cat rules.txt.bak > rules.txt"],
      why: "`cp SOURCE TARGET` overwrites the target. `mv` would also repair the file, but the backup would be gone.",
    },
    {
      task: "Somebody typed `:wq` in Insert mode, and now it stands somewhere in `essay.txt`. Print each line that contains `:wq`, with its line number.",
      setup: r`printf 'My city\nI live in Jenin.\n:wq\nIt is green.\n' > essay.txt`,
      answer: "grep -n ':wq' essay.txt",
      also: ["grep -n :wq essay.txt"],
      why: "The colon has no special meaning for `grep` or for Bash here. The number tells you where to press `dd` in Vim.",
    },
    {
      task: "Save all lines of `essay.txt` **except** the lines that contain `:wq` to the new file `clean.txt`. Do not change `essay.txt`.",
      setup: r`printf 'My city\nI live in Jenin.\n:wq\nIt is green.\n:wq\n' > essay.txt`,
      answer: "grep -v ':wq' essay.txt > clean.txt",
      also: ["sed '/:wq/d' essay.txt > clean.txt"],
      why: "`-v` turns the search around: it prints the lines that do **not** match.",
    },
    {
      task: "You wrote `greet.sh` in Vim and saved it. In one line, give **only the owner** execute permission and then run it directly.",
      setup: r`printf '#!/usr/bin/env bash\necho "Good morning, lab 9"\n' > greet.sh`,
      answer: "chmod u+x greet.sh && ./greet.sh",
      also: ["chmod u+x greet.sh; ./greet.sh"],
      must: [{ pattern: String.raw`(\./|/home/student/|~/)greet\.sh\s*$`, message: "Run the script directly with ./greet.sh" }],
      why: "An editor saves text, but it does not make a file executable. That is the job of `chmod`.",
    },
    {
      task: "Open the system file `/etc/hosts` in Nano so that you are allowed to **save** it. It belongs to root.",
      answer: "sudo nano /etc/hosts",
      must: [{ pattern: String.raw`^\s*sudo\s`, message: "The file opens, but you could not save it. Which word gives you root's rights?" }],
      why: "Everyone can read `/etc/hosts`, but only root can write it. `sudo` starts the editor with root's rights.",
    },
    {
      task: "Before you open the long file `log.txt`, look only at its lines **3 to 5**.",
      setup: r`printf 'start\nload\nlogin dana\nlogin fadi\nlogout dana\nstop\n' > log.txt`,
      answer: "head -n 5 log.txt | tail -n 3",
      also: ["sed -n '3,5p' log.txt", "tail -n +3 log.txt | head -n 3"],
      why: "`head -n 5` keeps lines 1 to 5, and `tail -n 3` keeps the last three of them: 3, 4 and 5.",
    },
  ],
  check: {
    question: "You are typing text in Vim, and the bottom line shows `-- INSERT --`. What do you press to save the file and leave Vim?",
    options: ["`:wq`, then Enter", "`Esc`, then `:q!`, then Enter", "Ctrl + O, Enter, then Ctrl + X", "`Esc`, then `:wq`, then Enter"],
    answer: 3,
    explanation: "Leave Insert mode with `Esc` first. Without it, `:wq` becomes text in the file. `:q!` leaves **without** saving, and the Ctrl keys belong to Nano.",
  },
  labs: [
    {
      id: "unix-09-lab1",
      title: "Edit the settings of a bookshop",
      scenario: `A small online bookshop has moved to a new server. The settings are in \`~/shop/shop.conf\`. Edit the file in **Nano or Vim** in the terminal, as you would do it at work: backup first, then the changes, then a check.

This is the file now:

\`\`\`
# Settings of the bookshop
name=Corner Books
port=8080
debug=yes
language=en
debug_level=3
\`\`\``,
      setup: r`mkdir shop
printf '# Settings of the bookshop\nname=Corner Books\nport=8080\ndebug=yes\nlanguage=en\ndebug_level=3\n' > shop/shop.conf`,
      tasks: [
        {
          text: "Before you change anything, copy `shop.conf` to `shop.conf.bak` in the same directory.",
          check: r`[ "$(cat shop/shop.conf.bak)" = "$(printf '# Settings of the bookshop\nname=Corner Books\nport=8080\ndebug=yes\nlanguage=en\ndebug_level=3\n')" ]`,
        },
        { text: "In `shop.conf`, change the port from 8080 to `9090`.", check: `grep -qx 'port=9090' shop/shop.conf && ! grep -q '8080' shop/shop.conf` },
        { text: "Delete the two lines that start with `debug`.", check: `[ -s shop/shop.conf ] && ! grep -q '^debug' shop/shop.conf` },
        { text: "Add the new last line `owner=yasmin`.", check: `[ "$(tail -n 1 shop/shop.conf)" = "owner=yasmin" ]` },
        {
          text: "Compare: `shop.conf` now has exactly five lines, and the comment, the name and the language did not change.",
          check: r`[ "$(cat shop/shop.conf)" = "$(printf '# Settings of the bookshop\nname=Corner Books\nport=9090\nlanguage=en\nowner=yasmin\n')" ]`,
        },
        { text: "Save the line with `port` from the **new** file, with its line number, to `shop/found.txt`.", check: `[ "$(cat shop/found.txt)" = "3:port=9090" ]` },
      ],
      hints: [
        "Go into the directory with `cd shop`, make the copy with `cp`, then open the file with `nano shop.conf` or `vim shop.conf`.",
        "To delete a whole line: Ctrl + K in Nano, `dd` in Normal mode in Vim.",
        "If the edit goes wrong, copy the backup back and start again.",
        "`diff shop.conf.bak shop.conf` shows only the lines that changed. An empty line at the end of the file also counts as a line.",
        "For the last task use `grep` with the option for line numbers, and send the output to the file.",
      ],
      solution: r`cd shop
cp shop.conf shop.conf.bak
printf '# Settings of the bookshop\nname=Corner Books\nport=9090\nlanguage=en\nowner=yasmin\n' > shop.conf
grep -n 'port' shop.conf > found.txt`,
    },
    {
      id: "unix-09-lab2",
      title: "Write a script and prove that you know the keys",
      scenario: `Hala learned Vim yesterday. Three things are left to do:

- a script \`welcome.sh\` that you write in the editor pane, or with \`vim welcome.sh\`,
- a file \`letter.txt\` in which Vim commands were typed as text,
- a key table \`keys.txt\` with empty places after the equals signs.

The script prints exactly these three lines (the last one comes from a command, not from fixed text):

\`\`\`
Welcome to the UNIX Lab
Your user name is:
student
\`\`\``,
      setup: r`printf 'Dear Ibrahim,\nthe meeting is on Sunday.\n:wq\nPlease bring your laptop.\n:q!\nHala\n' > letter.txt
printf 'insert-mode=\nnormal-mode=\nsave=\nsave-and-quit=\nquit-without-saving=\ndelete-line=\ncopy-line=\npaste=\n' > keys.txt`,
      script: {
        file: "welcome.sh",
        starter: `# Line 1 must be the shebang for Bash. Replace this line with it.

# 1. Print the two fixed lines with printf.

# 2. Run the command that prints the name of the current user.
`,
        solution: r`#!/usr/bin/env bash
printf 'Welcome to the UNIX Lab\n'
printf 'Your user name is:\n'
whoami
`,
      },
      tasks: [
        {
          text: "`welcome.sh` starts with the Bash shebang and prints the three lines shown above.",
          check: r`[ "$(head -n 1 welcome.sh)" = '#!/usr/bin/env bash' ] && [ "$(bash welcome.sh 2>&1)" = "$(printf 'Welcome to the UNIX Lab\nYour user name is:\nstudent')" ]`,
        },
        { text: "The last line comes from a command: when `omar` runs the script, it prints `omar`.", check: `[ "$(sudo -u omar bash < welcome.sh 2> /dev/null | tail -n 1)" = omar ]` },
        { text: "You can run it as `./welcome.sh`. The owner has all permissions, and everyone else can only read it.", check: `[ "$(stat -c %a welcome.sh)" = 744 ]` },
        {
          text: "Remove the two Vim commands from `letter.txt`. The other four lines stay in the same order.",
          check: r`[ "$(cat letter.txt)" = "$(printf 'Dear Ibrahim,\nthe meeting is on Sunday.\nPlease bring your laptop.\nHala')" ]`,
        },
        {
          text: "In `keys.txt`, write the Vim key or command after each `=` without spaces (write `Esc` for the escape key). First the modes and the four commands to save, quit and delete a line.",
          check: `grep -Eqx 'insert-mode=[iaoIAO]' keys.txt && grep -Eqix 'normal-mode=<?esc>?' keys.txt && grep -Eqx 'save=:w' keys.txt && grep -Eqx 'save-and-quit=(:wq|:x|ZZ|:wq!)' keys.txt && grep -Eqx 'quit-without-saving=(:q!|ZQ)' keys.txt && grep -Eqx 'delete-line=(dd|:d)' keys.txt`,
        },
        { text: "Complete the last two lines of `keys.txt`: `copy-line` and `paste`.", check: `grep -Eqx 'copy-line=(yy|Y)' keys.txt && grep -Eqx 'paste=[pP]' keys.txt` },
      ],
      hints: [
        "`printf` needs `\\n` at the end of each line. The command for the user name stands alone on its line.",
        "All permissions for the owner is 7. Only read is 4.",
        "In Vim, put the cursor on the wrong line and press `dd`. `grep -v` can also help, but do not write into the file that you read.",
        "Open `keys.txt` in an editor and fill in the places. The table \"Editing in Normal mode\" and the card about save and quit contain every answer.",
      ],
      solution: r`chmod 744 welcome.sh
grep -v '^:' letter.txt > new.txt
mv new.txt letter.txt
printf 'insert-mode=i\nnormal-mode=Esc\nsave=:w\nsave-and-quit=:wq\nquit-without-saving=:q!\ndelete-line=dd\ncopy-line=yy\npaste=p\n' > keys.txt`,
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "You are in Insert mode in Vim. You type `:wq` and press Enter. What happens?",
      options: ["Vim saves the file and closes", "The text `:wq` is written into the file", "Vim shows an error and closes without saving", "Vim switches to Normal mode and waits"],
      answer: 1,
      explanation: "In Insert mode every key is text. Vim adds `:wq` and a new line to the file. Press `Esc` first to give a command.",
    },
    {
      kind: "mcq",
      prompt: "A file has the three lines below. In Vim, in Normal mode, the cursor is on the first line. You press `dd` and then `p`. What is the new order?",
      code: "north\nsouth\nwest",
      lang: "text",
      options: ["north, south, west", "south, west, north", "north, north, south, west", "south, north, west"],
      answer: 3,
      explanation: "`dd` removes `north` and remembers it. The cursor is now on `south`. `p` pastes the line **below** the current line, so the result is south, north, west.",
    },
    {
      kind: "mcq",
      prompt: "You opened `/home/student/app.conf` in Vim and deleted ten lines by accident. You did not save. You want to leave, and the file on the disk must stay as it was. Which command is right?",
      options: ["`:q!`", "`:wq`", "`:w`", "`:q`"],
      answer: 0,
      explanation: "`:q!` leaves and drops the unsaved changes. `:q` alone refuses to quit with E37, because there are changes. `:w` and `:wq` would write the damaged text to the disk.",
    },
    {
      kind: "mcq",
      prompt: "In Nano, you change a file and press Ctrl + X. Nano asks `Save modified buffer?` and you press N. What is the result?",
      options: ["Nano saves the changes under a new name", "Nano stays open so that you can continue", "Nano closes and your changes are lost", "Nano closes and deletes the file"],
      answer: 2,
      explanation: "N means no: do not save. Nano closes, and the file on the disk keeps its old contents. Y and Enter would save. Ctrl + C would cancel and stay in Nano.",
    },
    {
      kind: "tf",
      prompt: "In Vim, the key `x` always deletes the character under the cursor.",
      answer: false,
      explanation: "Only in **Normal mode**. In Insert mode, `x` types the letter x. The meaning of a key depends on the mode.",
    },
    {
      kind: "short",
      prompt: "Explain the difference between Normal mode and Insert mode in Vim. Then list the steps to open `notes.txt`, add the word `done`, save and quit.",
      modelAnswer: "In **Normal mode** the keys are commands: move, delete, copy, paste. In **Insert mode** the keys write text into the file. Vim starts in Normal mode; `i` enters Insert mode and `Esc` returns to Normal mode. Steps: 1. `vim notes.txt` 2. press `i` 3. type `done` 4. press `Esc` 5. type `:wq` and press Enter.",
      rubric: ["Normal mode: keys are commands", "Insert mode: keys are text", "`i` (or `a`) to enter Insert mode and `Esc` to leave it", "`:wq` and Enter to save and quit, after `Esc`"],
    },
    {
      kind: "trace",
      prompt: "This script does the work of an editor with commands. What does it print?",
      code: r`#!/usr/bin/env bash
printf 'title=Quiz\ntime=20\n' > quiz.conf
cp quiz.conf quiz.bak
printf 'title=Quiz\ntime=30\nroom=5\n' > quiz.conf
grep -n 'time' quiz.conf
wc -l < quiz.bak
diff quiz.bak quiz.conf | grep '>'`,
      answer: "2:time=30\n2\n> time=30\n> room=5",
      explanation: "`grep -n` finds `time` in line 2 of the new file. The backup still has two lines. `diff` marks the lines of the second file with `>`: the changed line and the added one.",
    },
    {
      kind: "bugfix",
      prompt: "Tariq wrote this script in Vim. It prints the text and then an error message. What went wrong?",
      buggyCode: r`#!/usr/bin/env bash
printf 'Lab room: B12\n'
printf 'Bring your laptop\n'
:wq`,
      fixedCode: r`#!/usr/bin/env bash
printf 'Lab room: B12\n'
printf 'Bring your laptop\n'`,
      options: [
        "The script needs `:q!` at the end, because it was not saved",
        "`:wq` was typed in Insert mode and is now a line of the script",
        "`printf` cannot be used two times in the same script",
        "The shebang names Bash, but Vim scripts need another program",
      ],
      answer: 1,
      explanation: "Bash reads `:wq` as a command and answers `:wq: command not found`. Open the file in Vim, press `Esc`, go to the last line, press `dd`, then type `:wq` and Enter.",
    },
  ],
};

export default lesson;
