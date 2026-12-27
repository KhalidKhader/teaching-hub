import type { AsmLesson } from "../../types/content";

const lesson: AsmLesson = {
  id: "asm-04",
  number: 4,
  title: "Tracing with Turbo Debugger",
  subtitle: "Run one instruction at a time, read registers and memory, and find the bug",
  weeks: "Week 4",
  clos: { official: ["CSLO1"], practiced: ["CSLO2", "CSLO3"] },
  objectives: [
    "Prepare a program with debugging information and open it in **Turbo Debugger**.",
    "Use step, step over, run and breakpoints to stop at the line you want to inspect.",
    "Find the registers, flags, code, memory dump and stack in the **CPU window**.",
    "Read words in a **little-endian** memory dump.",
    "Follow a simple method to find a bug: predict, step, compare.",
  ],
  concepts: [
    {
      title: "Why trace a program",
      body: `The assembler finds **syntax** errors only. A program with a **logic** error assembles, links and runs, but gives the wrong answer or freezes DOS. There is no error message.

A debugger lets you stop between two instructions and look at everything the CPU knows:

- the value in each register
- the flags left by the last result
- the contents of memory and of the stack
- the instruction that will run next

You compare what you **see** with what you **expected**. The first difference shows you where the bug is.`,
    },
    {
      title: "Opening a program in Turbo Debugger",
      body: `Build with debugging information, and then start the debugger:

1. \`tasm /zi prog.asm\`
2. \`tlink /v prog.obj\`
3. \`td prog\`

The \`/zi\` and \`/v\` switches keep your source lines and names. Without them the program still opens, but you see only machine instructions and addresses.

Open the CPU window from the menu with **View → CPU**.`,
      callout: { tone: "tip", text: "This hub's simulator can do the same work without DOS: it steps forward **and back**, and highlights the registers that changed. Learn the method here, and then repeat it in TD in the lab." },
    },
    {
      title: "Keys you will use",
      body: `| Key | Command | What it does |
| --- | --- | --- |
| **F7** | Trace into | runs one instruction, and enters procedures |
| **F8** | Step over | runs one instruction; a \`CALL\` or \`INT\` runs as a single step |
| **F4** | Go to cursor | runs until the line where the cursor is |
| **F2** | Breakpoint | sets or removes a breakpoint on the current line |
| **F9** | Run | runs until a breakpoint or the end |
| **Ctrl-F2** | Reset | loads the program again from the start |
| **Alt-F5** | User screen | shows what the program has printed |
| **Alt-X** | Exit | leaves the debugger |

The normal rhythm is: set a breakpoint with F2, run to it with F9, and then step with F8.`,
      callout: { tone: "warn", text: "The highlighted line has **not** been executed yet. It is the next instruction. Press F8 once before you look for its effect." },
    },
    {
      title: "The CPU window",
      body: `The CPU window has five panes:

| Pane | Shows |
| --- | --- |
| Code | addresses, machine code and instructions; an arrow marks CS:IP |
| Registers | AX, BX, CX, DX, SI, DI, BP, SP, DS, ES, SS, CS, IP |
| Flags | one letter for each flag, with its value |
| Dump | bytes of memory in hex, with their characters on the right |
| Stack | the words around SS:SP |

The flags appear as single letters: \`c\` carry, \`z\` zero, \`s\` sign, \`o\` overflow, \`p\` parity, \`a\` auxiliary carry, \`i\` interrupt, \`d\` direction. \`z=1\` means that the last result was zero. Module 6 covers them in detail.

All values in this window are **hexadecimal**.`,
    },
    {
      title: "IP and the next instruction",
      body: `**IP** holds the offset of the next instruction in the code segment. You never write to it directly.

Instructions have different lengths, so IP does not grow by one:

| Instruction | Length | IP after it |
| --- | --- | --- |
| \`MOV AX, 5\` at 0000h | 3 bytes | 0003h |
| \`MOV BL, AL\` at 0003h | 2 bytes | 0005h |
| \`INC AX\` at 0005h | 1 byte | 0006h |

If IP suddenly points to an address outside your code, the program has lost its way. Common causes are a missing exit call and, in later modules, an unbalanced stack.`,
      code: `MOV AX, 5        ; IP: 0000h -> 0003h
MOV BL, AL       ; IP: 0003h -> 0005h
INC AX           ; IP: 0005h -> 0006h`,
      lang: "asm",
    },
    {
      title: "Reading the memory dump",
      body: `The dump shows single bytes in increasing address order. The 8086 stores the **low byte of a word first**, so words look reversed.

| Definition | Bytes in the dump |
| --- | --- |
| \`A DB 12h\` | \`12\` |
| \`B DW 1234h\` | \`34 12\` |
| \`C DW 5\` | \`05 00\` |
| \`D DB 'AB'\` | \`41 42\` |

Text is a list of single bytes, so it keeps its normal order.

To read a word from the dump, take two bytes and swap them: \`C8 01\` is 01C8h = 456.`,
      callout: { tone: "info", text: "Go to your variables by moving to the address `DS:0000` in the dump pane. Do this **after** `MOV DS, AX` has run, because before that DS still points to another segment." },
    },
    {
      title: "Bugs you will meet first",
      body: `| Symptom | Likely cause | Check |
| --- | --- | --- |
| strange text, or variables look wrong | DS was not loaded | does DS change after the second line? |
| correct text followed by symbols | the string has no \`$\` | look for \`24\` after the text in the dump |
| output is correct, then DOS freezes | no \`INT 21h\` with AH = 4Ch | what does IP point to after your last line? |
| a value is 16 instead of 10 | an extra \`h\` on a constant | compare the register with your source |
| a word has a wrong high byte | an 8-bit move into a 16-bit value | look at AH and AL separately |`,
    },
    {
      title: "A method that works",
      body: `Do not change lines at random. Use this order:

1. **Describe** the wrong result exactly: "SUM is 2C01h, but I expected 012Ch."
2. **Choose** a line where everything should still be correct, and stop there.
3. **Predict** the effect of the next instruction, and say it aloud or write it down.
4. **Step** once and compare.
5. If they differ, you have found the first wrong instruction. Fix only that, and test again.

If the program is long, stop in the **middle** first. If the values are still correct there, the bug is in the second half.`,
      callout: { tone: "tip", text: "You can also put `INT 3` in your source. It is the breakpoint instruction: the simulator and the debugger stop there. Remove it before you hand in your work." },
    },
  ],
  visual: {
    kind: "stepper",
    code: `.MODEL SMALL
.STACK 100h
.DATA
W1   DW 1234h
W2   DW 00FFh
B1   DB 'AB'
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV BX, W1
    INC W2
    MOV CL, BYTE PTR W1
    MOV CH, BYTE PTR W1+1
    MOV DX, WORD PTR B1
    MOV W1, 5
    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN`,
    focus: ["registers", "memory"],
  },
  visualIntro: "Watch the bytes of W1 and W2 in memory while you step. Before `INC W2` runs, predict **which bytes** will change. Then explain why DX becomes 4241h.",
  walkthrough: {
    title: "Trace a calculation from start to end",
    intro: "Treat this program as an unknown one. Before each step, say which register or byte will change. The `INT 3` in the middle is a breakpoint: press **Run** and the program stops there.",
    filename: "TRACE.ASM",
    code: `.MODEL SMALL
.STACK 100h
.DATA
SPEED   DW 300
HOURS   DB 2
DIST    DW 0
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV BX, SPEED
    MOV DIST, BX
    INT 3
    ADD DIST, BX
    MOV CL, HOURS
    DEC CL
    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN`,
    notes: [
      { lines: [4, 6], text: "In the dump, this data is `2C 01 02 00 00`. SPEED = 300 = 012Ch is stored as `2C 01`, then HOURS, then DIST." },
      { lines: [9, 10], text: "First check: DS must change here. If DS stays the same, every variable will be wrong." },
      { lines: [11, 11], text: "BX = 012Ch. Compare this with the reversed bytes in the dump." },
      { lines: [12, 12], text: "The two bytes of DIST become `2C 01`. No register changes, so look at memory." },
      { lines: [13, 13], text: "Breakpoint. The program stops here, and **Run** or **Step** continues it." },
      { lines: [14, 14], text: "DIST = 600 = **0258h**, so the dump shows `58 02`." },
      { lines: [15, 16], text: "CL = 2, then 1. `DEC` clears the zero flag here, because the result is not zero. One more `DEC CL` would set it." },
      { lines: [17, 18], text: "The exit. Without it, IP would continue past the end of the code." },
    ],
    expect: { vars: { DIST: [600], SPEED: [300] }, regs: { BX: 300, CL: 1, ZF: 0 } },
    activity: [
      "Press Run. The program stops at `INT 3`. Write down BX, DS and the bytes of DIST.",
      "Step once. Which two bytes changed, and what number do they represent?",
      "Use Step Back to return to line 11, and explain what the CPU did in your own words.",
      "In the lab, open the same program with `td trace`. Set a breakpoint on line 14 with F2, and run with F9.",
      "Change line 5 to `HOURS DW 2`. Which other line must change so that the file assembles?",
    ],
  },
  trace: {
    title: "Registers, memory and IP",
    intro: "Fill in the row for each instruction, exactly as you would read it in the debugger. The code starts at offset 0000h. The first two rows only set DS, so AX shows a segment number there.",
    code: `.MODEL SMALL
.STACK 100h
.DATA
N   DW 01FFh
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV AX, N
    INC N
    MOV BL, BYTE PTR N+1
    ADD AL, BL
    MOV BYTE PTR N, AL
    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN`,
    watch: ["AX", "BL", "N", "IP"],
  },
  check: {
    question: "The dump at the address of a word variable shows the bytes `F4 01`. What is the value of the variable?",
    options: ["F401h", "0F41h", "01F4h", "1F40h"],
    answer: 2,
    explanation: "The low byte comes first, so F4h is the low half and 01h is the high half. 01F4h is 500 in decimal.",
    proof: {
      code: `.MODEL SMALL
.STACK 100h
.DATA
V DB 0F4h, 01h
.CODE
START: MOV AX, @DATA
MOV DS, AX
MOV BX, WORD PTR V
MOV AH, 4Ch
INT 21h
END START`,
      expect: { regs: { BX: 500 } },
    },
  },
  labs: [
    {
      id: "asm-04-lab1",
      filename: "REPAIR.ASM",
      title: "Repair a program that misbehaves",
      scenario: `A classmate wrote this program. It assembles without errors, but it does not work. The screen should show:

- \`Status: ready\`
- \`Done\`

There are **three** bugs, and each one is in the list of typical bugs from this module. Find them by tracing, not by rewriting the program.`,
      tasks: [
        "Run the program and describe the symptom in a comment at the top of the file.",
        "Step through it. Find the first instruction that does not do what the author wanted.",
        "Fix the three bugs. Each fix needs one or two lines.",
        "Beside each fix, add a comment that says what was wrong.",
      ],
      hints: ["Look at DS after the first two instructions of MAIN.", "How does function 09h know where a string ends? Check every string.", "What will the CPU execute after the last `INT 21h`?"],
      starterCode: `; REPAIR.ASM   this program has three bugs
; Symptom:
.MODEL SMALL
.STACK 100h
.DATA
HEAD    DB 'Status: '
STATE   DB 'ready$'
FINAL   DB 13, 10, 'Done$'
.CODE
MAIN PROC
    MOV AX, @DATA

    MOV AH, 9
    LEA DX, HEAD
    INT 21h
    LEA DX, STATE
    INT 21h
    LEA DX, FINAL
    INT 21h
MAIN ENDP
END MAIN
`,
      solutionCode: `; REPAIR.ASM   three bugs repaired
; Symptom: symbols on the screen, and the program does not end
.MODEL SMALL
.STACK 100h
.DATA
HEAD    DB 'Status: $'    ; bug 2: '$' was missing, so STATE was printed twice
STATE   DB 'ready$'
FINAL   DB 13, 10, 'Done$'
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX            ; bug 1: DS was never loaded

    MOV AH, 9
    LEA DX, HEAD
    INT 21h
    LEA DX, STATE
    INT 21h
    LEA DX, FINAL
    INT 21h

    MOV AH, 4Ch           ; bug 3: there was no exit to DOS
    INT 21h
MAIN ENDP
END MAIN
`,
      tests: [
        { name: "The text is printed exactly once", output: "Status: ready\nDone" },
        { name: "The program ends with function 4Ch", contains: "Done", regs: { AH: 0x4c } },
      ],
    },
    {
      id: "asm-04-lab2",
      filename: "METER.ASM",
      title: "Find the wrong instruction",
      scenario: `A water meter is read three times. The program should compute:

- \`SUM\` = the total of the three readings
- \`DIFF\` = the **last** reading minus the **first** one

With the readings 300, 520 and 700, the correct answers are SUM = 1520 and DIFF = 400. The program gives other values. There is no crash and no message, so you need the debugger.`,
      tasks: [
        "Work out by hand what AX should hold after each instruction, in hexadecimal.",
        "Step through the program and find the first line where AX differs from your value.",
        "Fix that line, run again, and continue until both results are correct.",
        "There are three wrong instructions. Do not change the data section.",
      ],
      hints: ["Each reading is a word. How many bytes lie between one element and the next?", "The dump of READING is `2C 01 08 02 BC 02`. Which two bytes does `READING+1` read?", "Check the order of the operands in the subtraction."],
      starterCode: `; METER.ASM   three instructions are wrong
.MODEL SMALL
.STACK 100h
.DATA
READING DW 300, 520, 700
SUM     DW 0
DIFF    DW 0
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX

    MOV AX, READING
    ADD AX, READING+1
    ADD AX, READING+2
    MOV SUM, AX

    MOV AX, READING
    SUB AX, READING+4
    MOV DIFF, AX

    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN
`,
      solutionCode: `; METER.ASM   repaired
.MODEL SMALL
.STACK 100h
.DATA
READING DW 300, 520, 700
SUM     DW 0
DIFF    DW 0
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX

    MOV AX, READING       ; first word, offset +0
    ADD AX, READING+2     ; second word is 2 bytes further
    ADD AX, READING+4     ; third word is 4 bytes further
    MOV SUM, AX

    MOV AX, READING+4     ; last minus first
    SUB AX, READING
    MOV DIFF, AX

    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN
`,
      tests: [
        { name: "300, 520, 700: SUM = 1520", vars: { SUM: [1520] } },
        { name: "300, 520, 700: DIFF = 400", vars: { DIFF: [400] } },
        { name: "Other readings: 10, 20, 45", set: { READING: [10, 20, 45] }, vars: { SUM: [75], DIFF: [35] } },
        { name: "The readings are not changed", vars: { READING: [300, 520, 700] } },
      ],
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "In Turbo Debugger, a `CALL` is highlighted and you want to run the whole procedure as one step. Which key do you press?",
      options: ["F8", "F7", "F2", "Ctrl-F2"],
      answer: 0,
      explanation: "F8 steps **over** the call. F7 would enter the procedure, F2 toggles a breakpoint, and Ctrl-F2 resets the program.",
    },
    {
      kind: "mcq",
      prompt: "The debugger highlights `ADD AX, BX`. AX shows 0005h and BX shows 0003h. What do these values mean?",
      options: ["The addition has finished and its result is in BX", "The addition has failed because AX did not change", "The values were read before the program started", "The addition has not been executed yet"],
      answer: 3,
      explanation: "The highlighted line is the **next** instruction. After one more step, AX will be 0008h.",
      proof: { code: "MOV AX, 5\nMOV BX, 3\nADD AX, BX", expect: { regs: { AX: 8, BX: 3 } } },
    },
    {
      kind: "mcq",
      prompt: "`COUNT DW 02A0h` is stored at DS:0000. Which bytes does the dump show at that address?",
      options: ["`02 A0`", "`20 0A`", "`A0 02`", "`00 A0 02`"],
      answer: 2,
      explanation: "The low byte A0h goes to the lower address, and the high byte 02h follows it.",
      proof: {
        code: `.MODEL SMALL
.STACK 100h
.DATA
COUNT DW 02A0h
.CODE
START: MOV AX, @DATA
MOV DS, AX
MOV BL, BYTE PTR COUNT
MOV BH, BYTE PTR COUNT+1
MOV AH, 4Ch
INT 21h
END START`,
        expect: { regs: { BL: 0xa0, BH: 0x02 } },
      },
    },
    {
      kind: "mcq",
      prompt: "A program prints the correct text, and then DOS stops responding. Tracing shows IP moving on after the last line of the source. What is missing?",
      options: ["`.STACK 100h`", "`MOV AH, 4Ch` and `INT 21h`", "`MOV DS, AX`", "`$` at the end of the text"],
      answer: 1,
      explanation: "Without the exit call, the CPU executes the bytes after your code. If DS or `$` were missing, the text itself would be wrong or would be followed by symbols.",
    },
    {
      kind: "tf",
      prompt: "The switches `/zi` and `/v` are required for a program to run under DOS.",
      answer: false,
      explanation: "They only add information for the debugger: source lines and names. The program runs without them.",
    },
    {
      kind: "short",
      prompt: "A program of 60 instructions gives a wrong result. Describe how you would find the wrong instruction with a debugger. Name the commands you would use.",
      modelAnswer: "First write down the wrong result and the expected one. Set a breakpoint near the middle with **F2**, and run to it with **F9**. Compare the registers and variables with hand-calculated values. If they are correct, the bug is later, and if not, it is earlier. Move the breakpoint into that half and reset with **Ctrl-F2**. When only a few lines remain, use **F8** to step, and predict each result before pressing the key. The first instruction whose result differs from the prediction is the one to fix.",
      rubric: ["Compares actual values with values predicted by hand (1 point)", "Uses a breakpoint (F2) and run (F9), or go to cursor (F4) (1 point)", "Narrows the search, for example by halving the program (1 point)", "Steps one instruction at a time (F7 or F8) to the first difference (1 point)"],
    },
    {
      kind: "trace",
      prompt: "Act as the debugger. Give the final values in hexadecimal.",
      code: `.MODEL SMALL
.STACK 100h
.DATA
P   DB 34h, 12h
Q   DW 0
.CODE
START:
    MOV AX, @DATA
    MOV DS, AX
    MOV BX, WORD PTR P
    INC P
    MOV Q, BX
    MOV CL, BYTE PTR Q+1
    MOV CH, P
    MOV AH, 4Ch
    INT 21h
END START`,
      lang: "asm",
      watch: ["BX", "CX", "Q"],
      answer: "BX=1234h\nCX=3512h\nQ=1234h",
      explanation: "The bytes 34 12 form the word 1234h. `INC P` changes only the first byte, to 35h, after BX was loaded. Q+1 is the high byte of Q, 12h, so CL = 12h and CH = 35h.",
    },
    {
      kind: "bugfix",
      prompt: "COPY should become 0150h. Tracing shows AX = 0150h, but COPY is 0050h at the end. What is wrong?",
      buggyCode: `.MODEL SMALL
.STACK 100h
.DATA
VALUE  DW 0150h
COPY   DW 0
.CODE
START:
    MOV AX, @DATA
    MOV DS, AX
    MOV AX, VALUE
    MOV BYTE PTR COPY, AL
    MOV AH, 4Ch
    INT 21h
END START`,
      fixedCode: `.MODEL SMALL
.STACK 100h
.DATA
VALUE  DW 0150h
COPY   DW 0
.CODE
START:
    MOV AX, @DATA
    MOV DS, AX
    MOV AX, VALUE
    MOV COPY, AX
    MOV AH, 4Ch
    INT 21h
END START`,
      lang: "asm",
      options: ["Only the low byte is written to COPY", "VALUE is stored in the wrong byte order", "DS is loaded after VALUE is read", "The exit call changes COPY through AH"],
      answer: 0,
      explanation: "`BYTE PTR COPY, AL` writes one byte, so the high byte of COPY stays 00h. The last correct point is AX = 0150h, which means that the next instruction is the faulty one. Write the whole word with `MOV COPY, AX`.",
    },
  ],
};

export default lesson;
