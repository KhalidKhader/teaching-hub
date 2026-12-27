import type { AsmLesson } from "../../types/content";

const lesson: AsmLesson = {
  id: "asm-02",
  number: 2,
  title: "TASM Tutorial",
  subtitle: "The program frame, variables, and the path from .ASM to .EXE",
  weeks: "Week 2",
  clos: { official: ["CSLO1", "CSLO2"], practiced: ["CSLO3"] },
  objectives: [
    "Write the standard TASM frame with `.MODEL`, `.STACK`, `.DATA` and `.CODE`.",
    "Explain why every program starts by loading **DS** with `@DATA`, and why it needs two instructions.",
    "Assemble, link and run a program, and say what the `.OBJ`, `.EXE`, `.LST` and `.MAP` files are for.",
    "Define data with `DB`, `DW`, `?`, `DUP` and `EQU`, and read it back by name or with `OFFSET`.",
    "Convert a **segment:offset** pair to a 20-bit physical address.",
  ],
  concepts: [
    {
      title: "The standard program frame",
      body: `In Module 1 you ran loose instructions. DOS needs a complete program, so every lab file from now on uses this frame.

| Line | Purpose |
| --- | --- |
| \`.MODEL SMALL\` | one code segment and one data segment, up to 64 KB each |
| \`.STACK 100h\` | reserves 256 bytes for the stack |
| \`.DATA\` | variables start here |
| \`.CODE\` | instructions start here |
| \`MAIN PROC\` … \`MAIN ENDP\` | marks the main procedure |
| \`END MAIN\` | end of the file, and **where execution starts** |

These lines are **directives**: orders to the assembler. They do not become machine instructions.`,
      code: `.MODEL SMALL
.STACK 100h
.DATA
    ; variables go here
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    ; your instructions go here
    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN`,
      lang: "asm",
    },
    {
      title: "Loading DS",
      body: `When DOS starts an \`.EXE\`, it sets CS and SS for you. DS and ES point to a DOS block called the **PSP**, not to your variables. You must set DS yourself.

\`@DATA\` is a name for the segment number of your \`.DATA\` section. It is a constant, and a constant cannot go straight into a segment register, so the value passes through AX:

1. \`MOV AX, @DATA\`
2. \`MOV DS, AX\`

If you forget these two lines, the program still assembles and runs. It reads and writes the wrong memory.`,
      callout: { tone: "warn", text: "If a program prints strange characters before or instead of your text, check these two lines first." },
    },
    {
      title: "Assemble, link, run",
      body: `Type these commands at the DOS prompt. The file is \`SUM.ASM\`.

1. \`tasm /zi sum.asm\` checks the syntax and writes \`SUM.OBJ\`.
2. \`tlink /v sum.obj\` builds \`SUM.EXE\`.
3. \`sum\` runs it.
4. \`td sum\` opens it in Turbo Debugger (Module 4).

\`/zi\` and \`/v\` add debugging information, so the debugger can show your source lines and variable names.

| File | Written by | Contents |
| --- | --- | --- |
| \`.ASM\` | you | source text |
| \`.OBJ\` | TASM | machine code, not yet linked |
| \`.LST\` | TASM, with \`/l\` | source next to offsets and machine code |
| \`.MAP\` | TLINK | list of segments and their sizes |
| \`.EXE\` | TLINK | the program DOS can run |`,
      callout: { tone: "tip", text: "TASM reports errors with a line number, for example `**Error** sum.asm(9) Undefined symbol`. Fix the **first** error and assemble again: later errors are often caused by it." },
    },
    {
      title: "Defining variables",
      body: `A variable is a name for a place in memory. The directive decides how many bytes each element takes.

| Definition | Bytes | Stores |
| --- | --- | --- |
| \`AGE DB 20\` | 1 | one byte, 0–255 |
| \`YEAR DW 2027\` | 2 | one word, 0–65535 |
| \`RESULT DW ?\` | 2 | space with no starting value |
| \`MARKS DB 70, 85, 91\` | 3 | three bytes in a row |
| \`NAME1 DB 'Sara'\` | 4 | the ASCII code of each letter |
| \`TABLE DB 10 DUP(0)\` | 10 | ten zeros |

The register must match the size: \`MOV AL, AGE\` and \`MOV AX, YEAR\` are correct, but \`MOV AX, AGE\` gives an operand type error.`,
      code: `.MODEL SMALL
.STACK 100h
.DATA
AGE     DB 20
YEAR    DW 2027
MARKS   DB 70, 85, 91
TABLE   DB 10 DUP(0)
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV BL, AGE         ; BL = 20
    MOV CX, YEAR        ; CX = 2027
    MOV DL, MARKS+1     ; DL = 85, the second mark
    MOV TABLE+3, DL     ; fourth byte of TABLE = 85
    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN`,
      lang: "asm",
    },
    {
      title: "Constants and OFFSET",
      body: `\`EQU\` gives a name to a constant. The assembler replaces the name with the value, so it takes **no memory** and cannot change while the program runs.

\`OFFSET X\` is the **address** of X inside its segment. Compare:

| Instruction | What the register gets |
| --- | --- |
| \`MOV AL, X\` | the **contents** of X |
| \`MOV BX, OFFSET X\` | the **address** of X |
| \`LEA BX, X\` | the address of X, computed at run time |

\`$\` means "the address right here". Placed directly after some text, \`$ - NAME\` gives the length of that text.`,
      code: `.DATA
MAXSIZE EQU 50            ; a constant, no memory used
CITY    DB 'Jenin'
CITYLEN EQU $ - CITY      ; 5, computed by the assembler
.CODE
    MOV CX, CITYLEN       ; CX = 5
    MOV BX, OFFSET CITY   ; BX = address of 'J'
    MOV AL, [BX]          ; AL = 'J', if DS is set`,
      lang: "asm",
      fragment: true,
    },
    {
      title: "Segments and offsets",
      body: `The 8086 has 20 address lines, so it can reach 1 MB. Its registers hold only 16 bits. The solution is to use **two** numbers:

**physical address = segment × 10h + offset**

Multiplying by 10h adds one hex zero, so the sum is easy by hand:

| Segment:Offset | Segment × 10h | Physical |
| --- | --- | --- |
| \`1234h:0010h\` | 12340h | 12350h |
| \`0B800h:0002h\` | B8000h | B8002h |

- Instructions come from **CS:IP**.
- Variables come from **DS:offset**.
- The stack is at **SS:SP**.

In your source you normally write only the offset. The CPU adds the correct segment register.`,
      callout: { tone: "info", text: "Different pairs can name the same byte. `1235h:0000h` is also 12350h." },
    },
    {
      title: "Reading the older form",
      body: `Older books and lab sheets define the segments by hand. You should be able to read this form, but use the short one in your own work.

| Old form | Short form |
| --- | --- |
| \`DATA SEGMENT\` … \`DATA ENDS\` | \`.DATA\` |
| \`CODE SEGMENT\` … \`CODE ENDS\` | \`.CODE\` |
| \`STK SEGMENT STACK\` … | \`.STACK\` |
| \`MOV AX, DATA\` | \`MOV AX, @DATA\` |

\`ASSUME\` only **tells the assembler** which register you plan to use for each segment. It does not load DS. You still need the two \`MOV\` instructions.`,
      code: `DATA SEGMENT
X    DW 5
DATA ENDS
STK  SEGMENT STACK
     DW 64 DUP(?)
STK  ENDS
CODE SEGMENT
     ASSUME CS:CODE, DS:DATA, SS:STK
START:
     MOV AX, DATA
     MOV DS, AX
     INC X
     MOV AH, 4Ch
     INT 21h
CODE ENDS
END START`,
      lang: "asm",
    },
  ],
  visual: { kind: "segments" },
  visualIntro: "Type a segment and an offset and watch the 20-bit physical address being built. Try to find two different pairs that reach the same byte.",
  walkthrough: {
    title: "Your first complete program",
    intro: "This program adds two variables and a constant, and stores the result in a third variable. It prints nothing, so look at **SUM** in the memory panel. Printing starts in Module 3.",
    filename: "SUM.ASM",
    code: `.MODEL SMALL
.STACK 100h
.DATA
NUM1    DW 1200
NUM2    DW 34
SUM     DW ?
BONUS   EQU 10
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV AX, NUM1
    ADD AX, NUM2
    ADD AX, BONUS
    MOV SUM, AX
    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN`,
    notes: [
      { lines: [1, 2], text: "The memory model and a 256-byte stack. Without `.STACK`, TLINK prints the warning *no stack*." },
      { lines: [3, 6], text: "Three words in a row, at offsets 0, 2 and 4. The `?` reserves space for the result without choosing a value." },
      { lines: [7, 7], text: "`BONUS` is a constant. It is not in memory and has no address." },
      { lines: [8, 9], text: "The code segment begins, and `MAIN` names its first instruction." },
      { lines: [10, 11], text: "DS now points to the data segment. Before these lines, `NUM1` would read from the wrong segment." },
      { lines: [12, 14], text: "AX = 1200, then 1234, then **1244 = 04DCh**. Each instruction has at most one memory operand." },
      { lines: [15, 15], text: "The result is written to memory. The bytes at offset 4 become `DC 04`, low byte first." },
      { lines: [16, 17], text: "DOS function 4Ch ends the program and returns to the prompt. Module 3 explains `INT 21h`." },
      { lines: [18, 19], text: "`MAIN ENDP` closes the procedure. `END MAIN` ends the file and sets the starting point." },
    ],
    expect: { vars: { NUM1: [1200], NUM2: [34], SUM: [1244] } },
    activity: [
      "Ask the class which lines become machine code and which are only for the assembler.",
      "Step through and stop after line 11. What value did DS receive?",
      "Find SUM in memory after line 15. Why does the dump show `DC 04` and not `04 DC`?",
      "Delete line 11 and run again. What is in SUM now, and where did the sum go?",
      "Change line 5 to `NUM2 DB 34` and assemble. Read the error and explain it.",
    ],
  },
  trace: {
    title: "Variables in memory",
    intro: "Predict the registers and variables after each instruction. The first two rows only set DS.",
    code: `.MODEL SMALL
.STACK 100h
.DATA
PRICES  DB 12, 30, 7
TOTAL   DB 0
STEPS   EQU 2
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV BX, OFFSET PRICES
    MOV CL, PRICES
    ADD CL, PRICES+1
    ADD BX, STEPS
    ADD CL, [BX]
    MOV TOTAL, CL
    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN`,
    watch: ["BX", "CL", "TOTAL"],
  },
  check: {
    question: "Your data section contains `X DB 9`. What does `MOV BX, OFFSET X` put in BX?",
    options: ["The number 9", "The address of X inside the data segment", "The segment number of `.DATA`", "The size of X in bytes"],
    answer: 1,
    explanation: "`OFFSET` asks for the position, not the contents. To read the 9, write `MOV BL, X`.",
    proof: {
      code: `.MODEL SMALL
.STACK 100h
.DATA
W DW 1
X DB 9
.CODE
START:
MOV BX, OFFSET X
MOV AH, 4Ch
INT 21h
END START`,
      expect: { regs: { BX: 2 } },
    },
  },
  labs: [
    {
      id: "asm-02-lab1",
      filename: "INVOICE.ASM",
      title: "Complete the frame and compute a total",
      scenario: `A shop calculates the amount to pay like this:

**TOTAL = PRICE + SHIPPING − DISCOUNT**

The data section is ready. The frame is missing an important part, and the calculation is not written yet.`,
      tasks: [
        "Load DS so that the variables can be reached.",
        "Compute `PRICE + SHIPPING - DISCOUNT` in AX.",
        "Store the result in `TOTAL`.",
        "Do not change `PRICE`, `SHIPPING` or `DISCOUNT`.",
        "Assemble the file in TASM as well, and look at the `.LST` file made with `tasm /l`.",
      ],
      hints: ["Setting DS takes two instructions, with AX in the middle.", "Start the calculation with `MOV AX, PRICE`. Both operands of an `ADD` cannot be variables."],
      starterCode: `; INVOICE.ASM   TOTAL = PRICE + SHIPPING - DISCOUNT
.MODEL SMALL
.STACK 100h
.DATA
PRICE     DW 450
SHIPPING  DW 25
DISCOUNT  DW 60
TOTAL     DW ?
.CODE
MAIN PROC
    ; your code here: set DS, compute, store in TOTAL

    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN
`,
      solutionCode: `; INVOICE.ASM   TOTAL = PRICE + SHIPPING - DISCOUNT
.MODEL SMALL
.STACK 100h
.DATA
PRICE     DW 450
SHIPPING  DW 25
DISCOUNT  DW 60
TOTAL     DW ?
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX            ; DS -> data segment
    MOV AX, PRICE
    ADD AX, SHIPPING
    SUB AX, DISCOUNT
    MOV TOTAL, AX

    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN
`,
      tests: [
        { name: "450 + 25 − 60 = 415", vars: { TOTAL: [415] } },
        { name: "The inputs keep their values", vars: { PRICE: [450], SHIPPING: [25], DISCOUNT: [60] } },
        { name: "Other values: 1000 + 0 − 1 = 999", set: { PRICE: [1000], SHIPPING: [0], DISCOUNT: [1] }, vars: { TOTAL: [999] } },
        { name: "Large values: 30000 + 5000 − 2500 = 32500", set: { PRICE: [30000], SHIPPING: [5000], DISCOUNT: [2500] }, vars: { TOTAL: [32500] } },
      ],
      mustUse: [{ pattern: "@DATA", message: "Load DS with @DATA" }],
    },
    {
      id: "asm-02-lab2",
      filename: "GRADES.ASM",
      title: "Work with an array and a constant",
      scenario: `Three quiz grades are stored one after another in \`GRADES\`. The instructor adds the same bonus to each grade.

You will store the new grades in \`NEWGR\` and their sum in \`TOTAL\`. There are only three elements, so write the steps one by one. Module 7 will replace this with a loop.`,
      tasks: [
        "Define a constant `BONUS` equal to 5 with `EQU`.",
        "Copy each element of `GRADES` to the same position in `NEWGR`, with the bonus added.",
        "Store the sum of the three **new** grades in the word `TOTAL`.",
        "Put the **offset** of `NEWGR` in SI before the program ends.",
      ],
      hints: ["The elements are `GRADES`, `GRADES+1` and `GRADES+2`, because each one is a byte.", "TOTAL is a word. Clear AH once, so that AX equals AL, then add AX to a 16-bit register such as BX.", "`MOV AH, 4Ch` changes AH, but BX and SI keep their values."],
      starterCode: `; GRADES.ASM   add a bonus to three grades
.MODEL SMALL
.STACK 100h
.DATA
GRADES  DB 60, 72, 95
NEWGR   DB 3 DUP(?)
TOTAL   DW ?
; your code here: define BONUS

.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX

    ; your code here: first, second and third grade

    ; your code here: store TOTAL and put the offset of NEWGR in SI

    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN
`,
      solutionCode: `; GRADES.ASM   add a bonus to three grades
.MODEL SMALL
.STACK 100h
.DATA
GRADES  DB 60, 72, 95
NEWGR   DB 3 DUP(?)
TOTAL   DW ?
BONUS   EQU 5

.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX

    MOV BX, 0             ; running total
    MOV AH, 0             ; so that AX = AL

    MOV AL, GRADES
    ADD AL, BONUS
    MOV NEWGR, AL
    ADD BX, AX

    MOV AL, GRADES+1
    ADD AL, BONUS
    MOV NEWGR+1, AL
    ADD BX, AX

    MOV AL, GRADES+2
    ADD AL, BONUS
    MOV NEWGR+2, AL
    ADD BX, AX

    MOV TOTAL, BX
    MOV SI, OFFSET NEWGR

    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN
`,
      tests: [
        { name: "New grades are 65, 77, 100", vars: { NEWGR: [65, 77, 100] } },
        { name: "TOTAL = 242", vars: { TOTAL: [242] } },
        { name: "SI holds the offset of NEWGR", regs: { SI: 3 } },
        { name: "Grades 0, 50, 90: total 155", set: { GRADES: [0, 50, 90] }, vars: { NEWGR: [5, 55, 95], TOTAL: [155] } },
        { name: "The sum may pass 255: grades 95, 95, 95", set: { GRADES: [95, 95, 95] }, vars: { TOTAL: [300] } },
      ],
      mustUse: [
        { pattern: "EQU", message: "Define BONUS with EQU" },
        { pattern: "OFFSET NEWGR", message: "Use OFFSET to get the address" },
      ],
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "What does the line `END MAIN` tell the assembler?",
      options: ["To return to DOS at that point", "To close the procedure MAIN", "The file ends here and execution starts at MAIN", "To free the memory used by the program"],
      answer: 2,
      explanation: "`END` is a directive, so nothing happens when the program runs. Returning to DOS is the job of `INT 21h` with AH = 4Ch, and `MAIN ENDP` closes the procedure.",
    },
    {
      kind: "mcq",
      prompt: "How many bytes does this data section use in total?",
      code: `A  DB 5
B  DW 1, 2
C  DB 4 DUP(?)
N  EQU 100`,
      lang: "asm",
      options: ["9", "8", "10", "109"],
      answer: 0,
      explanation: "A uses 1 byte, B uses two words = 4 bytes, and C uses 4 bytes. `EQU` uses none. 1 + 4 + 4 = 9.",
      proof: {
        code: `.MODEL SMALL
.STACK 100h
.DATA
A  DB 5
B  DW 1, 2
C  DB 4 DUP(?)
N  EQU 100
LAST DB ?
.CODE
START: MOV BX, OFFSET LAST
MOV AH, 4Ch
INT 21h
END START`,
        expect: { regs: { BX: 9 } },
      },
    },
    {
      kind: "mcq",
      prompt: "Which physical address does `2A00h:0135h` refer to?",
      options: ["2B35h", "2A0135h", "3D500h", "2A135h"],
      answer: 3,
      explanation: "2A00h × 10h = 2A000h, and 2A000h + 0135h = **2A135h**. A physical address on the 8086 has at most five hex digits.",
    },
    {
      kind: "mcq",
      prompt: "Which command creates the `.EXE` file?",
      options: ["`tasm /zi prog.asm`", "`tlink /v prog.obj`", "`td prog`", "`tasm /l prog.asm`"],
      answer: 1,
      explanation: "The linker builds the executable. TASM stops at the `.OBJ` file, `/l` adds a listing, and `td` opens an existing program in the debugger.",
    },
    {
      kind: "tf",
      prompt: "The directive `ASSUME DS:DATA` loads the address of the data segment into DS.",
      answer: false,
      explanation: "`ASSUME` is information for the assembler only. DS is loaded by the instructions `MOV AX, DATA` and `MOV DS, AX`.",
      proof: {
        code: `DATA SEGMENT
X DB 77
DATA ENDS
STK SEGMENT STACK
DB 64 DUP(?)
STK ENDS
CODE SEGMENT
ASSUME CS:CODE, DS:DATA, SS:STK
START: MOV BL, X
MOV AH, 4Ch
INT 21h
CODE ENDS
END START`,
        expect: { regs: { BL: 0xcd } },
      },
    },
    {
      kind: "short",
      prompt: "Explain why `MOV DS, @DATA` is not accepted, write the correct lines, and describe what goes wrong if both lines are left out.",
      modelAnswer: "`@DATA` is a constant, and the 8086 has no instruction that moves a constant into a segment register. The value must pass through a general register: `MOV AX, @DATA` and then `MOV DS, AX`. If the lines are missing, the program still assembles, but DS keeps the value DOS gave it (the PSP). Every variable is then read from or written to the wrong place in memory.",
      rubric: ["`@DATA` is a constant and constants cannot be moved into a segment register (1 point)", "Gives `MOV AX, @DATA` and `MOV DS, AX` in that order (1 point)", "Says that the program still assembles and runs (1 point)", "Says that variables are read or written in the wrong segment (1 point)"],
    },
    {
      kind: "trace",
      prompt: "Give the final value of each item in hexadecimal. Write words with 4 digits and bytes with 2.",
      code: `.MODEL SMALL
.STACK 100h
.DATA
A   DB 10h, 20h, 30h
B   DW 0102h
K   EQU 4
.CODE
START:
    MOV AX, @DATA
    MOV DS, AX
    MOV CL, A+2
    ADD CL, K
    MOV A, CL
    MOV BX, OFFSET B
    ADD B, BX
    MOV AH, 4Ch
    INT 21h
END START`,
      lang: "asm",
      watch: ["CL", "BX", "B"],
      answer: "CL=34h\nBX=0003h\nB=0105h",
      explanation: "A+2 is the third byte, 30h, and adding 4 gives 34h. A occupies offsets 0–2, so B starts at offset 3. Finally B = 0102h + 3 = 0105h.",
    },
    {
      kind: "bugfix",
      prompt: "RESULT should become 15, but it is still 0 when the program ends. What is wrong?",
      buggyCode: `.MODEL SMALL
.STACK 100h
.DATA
N       DW 15
RESULT  DW 0
.CODE
START:
    MOV AX, @DATA
    MOV AX, N
    MOV RESULT, AX
    MOV AH, 4Ch
    INT 21h
END START`,
      fixedCode: `.MODEL SMALL
.STACK 100h
.DATA
N       DW 15
RESULT  DW 0
.CODE
START:
    MOV AX, @DATA
    MOV DS, AX
    MOV AX, N
    MOV RESULT, AX
    MOV AH, 4Ch
    INT 21h
END START`,
      lang: "asm",
      options: ["RESULT must be defined with `?` instead of 0", "The segment value never reaches DS", "N must be loaded with `OFFSET N`", "The program needs `ASSUME DS:@DATA` before START"],
      answer: 1,
      explanation: "AX receives the segment number and is overwritten by the next line. `MOV DS, AX` must come between them. Without it, both N and RESULT refer to the segment that DOS put in DS.",
    },
  ],
};

export default lesson;
