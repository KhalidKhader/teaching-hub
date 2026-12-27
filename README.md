# Teaching & Learning Hub

Interactive course hub for **Khalid Khader**, Department of Computer Science, Faculty of Information Technology, Arab American University.
Use it live in lectures instead of slides (Lecture Mode), and as a self-study space for students.

No backend, no database, no login. Progress, quiz attempts, solved problems and code drafts live in the browser's `localStorage`.

| Course | Code | Status |
| --- | --- | --- |
| Data Structures | 240112030 | Complete: 12 lessons, 12 visualizers, 24 labs, 12 quizzes, 38 LeetCode problems |
| Assembly Programming Lab | 230215130 | Complete: 14 modules, 28 labs, 14 quizzes, TASM simulator, embedded online editor, instruction and interrupt reference, converters |
| Technical Writing | 230212300 | Complete: 14 modules, 42 before/after rewrites, 84 drills, 28 writing tasks with rubrics, 14 quizzes, writing studio, IEEE reference builder, 17 templates |
| UNIX Lab | 240114340 | Complete: Labs 8–14 (75% of the final), 4 short midterm reviews (25%), 139 graded drills, 18 lab tasks, 5 exams, practice terminal, 68-command reference, 12-day plan |

It needs a current browser (Chrome, Edge, Firefox, or Safari 16.4 and newer).

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
```

The project folder must not contain a `:` in its path. npm puts `node_modules/.bin` on `PATH`, and `PATH` uses `:` as its separator.

## Build & deploy (static)

```bash
npm run build      # typecheck + production build into dist/
npm run preview    # serve dist/ locally
```

`dist/` is a plain static site. The app uses hash routing (`#/ds/lesson/3`) and relative asset paths, so no rewrite rules are needed:

- **GitHub Pages:** push `dist/` to a `gh-pages` branch, or use the `actions/deploy-pages` workflow with `path: dist`.
- **Netlify:** set the build command to `npm run build` and the publish directory to `dist`.
- **Vercel:** use the "Vite" framework preset (output `dist`).

## Python in the browser

Python code runs in **Pyodide** (CPython 3.14 on WebAssembly) inside a Web Worker (`public/pyodide-worker.js`). It loads from the jsDelivr CDN on the first Run, which is about 13 MB once and then cached.
Runs are time-limited: an infinite loop stops the worker and Python restarts on the next run.

Test code uses a small harness (`src/lib/pyHarness.ts`):

```python
check("name", lambda: expr)                 # passes when expr is True/None
check("name", lambda: actual, expected)     # passes when actual == expected
check_raises("name", lambda: f(), ValueError)
```

LeetCode problems also get `ListNode`, `TreeNode`, `build_list`, `list_to_array`, `build_tree`, `tree_to_list`, `find_node` and `inorder_values`.

## Assembly in the browser

The hub has its own simulator for the lab's TASM dialect (`src/lib/emu8086/`): an assembler with TASM-like error messages and an 8086 CPU with DOS/BIOS interrupts, an 80×25 text screen, mode 13h graphics, step, step back and breakpoints. It works offline.

The second tab embeds the online editor from <https://yjdoc2.github.io/8086-emulator-web/compile>. That editor uses its own syntax, so `online.ts` translates a TASM program for it, or explains why it can't run there (graphics, stack parameters, …). To change the embedded site, edit `ONLINE_EDITOR` in `src/components/asm/AsmWorkbench.tsx`.

The simulator is for learning. Files on disk, the mouse, sound and real timing are not simulated; use the lab's TASM or emu8086 for those.

## Linux in the browser

The UNIX Lab has its own Bash interpreter and Linux file system (`src/lib/shell/`). It runs offline and nothing leaves the browser. It supports users, groups, permissions, umask, links, processes, pipes, redirection, here-documents, functions, `grep`, `sed`, `awk`, `find`, `sort`, Vim, Nano, `less` and `man`. Files in the practice terminal are saved in the browser.

Drills, labs and exam commands are graded by running the student's command and the model command on two equal machines and comparing the output and the files. So every correct way is accepted.

It is a practice system: there is no network, no package manager and no password for `sudo`.

**To hide an exam**, remove it from the list in `src/data/unix/exams.ts`. Its page, search entry and step in the study plan disappear too.

## Writing tools

The writing studio (`src/lib/writing.ts`) marks wordy, informal and vague phrases, possible passives and long sentences. The phrases are in `src/data/tw/phrases.ts`. The IEEE reference builder is in `src/lib/ieee.ts`. Both are rules, not AI: they point to places to check and can be wrong.

## Verify all course content

```bash
npm run verify                     # everything
npx tsx scripts/verify.ts lesson08 # one lesson
npm run verify:asm                 # every Assembly module and reference example
npm run verify:asm -- lesson08     # one module
npm run verify:tw                  # every Technical Writing module and template
npm run verify:unix                # every UNIX lab, review, exam and command
npm run verify:unix -- lab11       # one file (also: review2, exams, commands)
```

This runs every lab solution and every LeetCode reference solution against its tests in local Python 3. It also checks that each lab solution avoids the shortcuts its lab forbids, that every live demo runs, and that each quiz trace answer equals the program's real output. Finally it checks the 8-question quiz blueprint.

`verify:asm` does the same for Assembly on the simulator. It also downloads the online editor's engine once and checks that every translated program gives the same output and registers there.

`verify:tw` checks word limits, rubrics, sample answers against their own requirements, and the structure of every module. `verify:unix` runs every command and script of the UNIX course and compares the output that students see with the real output of the simulator.

## Content layout

```
src/data/courses.ts              syllabus metadata (all 4 courses)
src/data/ds/lessonNN.ts          one file per DS lesson (concepts, demo, labs, quiz)
src/data/ds/leetcode/*.ts        LeetCode problems (hints, starter, tests, solution)
src/data/ds/pythonBridge.ts      Python for Java/C++ cheat sheet + complexity guardrails
src/data/asm/lessonNN.ts         one file per Assembly module
src/data/asm/instructions.ts     8086 instructions and TASM directives
src/data/asm/interrupts.ts       DOS and BIOS interrupts, colors
src/data/tw/lessonNN.ts          one file per Technical Writing module, templates, phrase bank
src/data/unix/labN.ts            Labs 8-14; reviewN.ts: the midterm material
src/data/unix/exams*.ts          midterm exams and practice exams
src/data/unix/commands.ts        command reference (also the source of `man`)
src/data/unix/plan.ts            study plan for the final
src/components/asm/              simulator, workbench, visuals, tools, reference sheet
src/components/ds-visualizers/   one interactive visualizer per lesson
```

To edit a lesson, change its data file and run the `verify` script of its course. The types in `src/types/content.ts` define every field.

## Classroom controls

- **Lecture** button: bigger type and a collapsed sidebar. Each lesson becomes a sequence of blocks (Objectives → Concepts → Visualizer → Live Code → Quick Check → Labs → Quiz → Practice) that you step through with ← → or a presentation clicker (PageUp/PageDown). **Aa** gives extra-large text.
- **Answers hidden / shown**: answer keys, lab solutions and LeetCode solutions are hidden by default. In Lecture Mode they always stay hidden until you click **Reveal** on a single item.
- **Instructions** (Assembly pages): opens the searchable 8086 sheet beside the page. It is also available in the full-screen workbench.
- **Commands** (UNIX pages): opens the command reference beside the page.
- `/` focuses global search. Results of the open course come first.

The order of answer options in the app can differ from the data files: `src/lib/balanceAnswers.ts` spreads the correct answers evenly over A–D. Questions whose explanation mentions a letter keep their written order.
