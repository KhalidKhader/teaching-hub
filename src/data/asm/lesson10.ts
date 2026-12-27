import type { AsmLesson } from "../../types/content";

const lesson: AsmLesson = {
  id: "asm-10",
  number: 10,
  title: "Addressing Modes",
  subtitle: "Every way an 8086 instruction can find its data, from constants to 2-D tables",
  weeks: "Week 11",
  clos: { official: ["CSLO1", "CSLO2", "CSLO3"], practiced: [] },
  objectives: [
    "Name the addressing mode of any operand: immediate, register, direct, indirect, based, indexed or based-indexed.",
    "Compute an **effective address** from a base, an index and a displacement.",
    "List the legal register combinations inside brackets and the **default segment** of each one.",
    "Choose between `OFFSET` and `LEA`, and add `BYTE PTR` or `WORD PTR` when the size is unclear.",
    "Walk through byte arrays, **word arrays** and **2-D tables** with the correct step size.",
  ],
  concepts: [
    {
      title: "Where is the operand?",
      body: `An **addressing mode** is the rule the CPU uses to find an operand. There are three places to look.

| Place | Mode | Example | Meaning |
| --- | --- | --- | --- |
| In the instruction | Immediate | \`MOV AX, 5\` | the number 5 itself |
| In the CPU | Register | \`MOV AX, BX\` | the value in BX |
| In memory | Memory modes | \`MOV AX, [BX]\` | the word stored at address BX |

Only the third kind touches memory, and only **one** operand of an instruction may do so. The rest of this module is about the memory modes.`,
      callout: { tone: "tip", text: "Read square brackets as \"the contents of\". `BX` is a number. `[BX]` is what you find in memory at that number." },
    },
    {
      title: "The effective address",
      body: `Every memory operand is built from up to three parts, which the CPU adds together:

**EA = base (BX or BP) + index (SI or DI) + displacement (a constant)**

| Mode | Example | EA |
| --- | --- | --- |
| Direct | \`MOV AL, COUNT\` | the offset of COUNT |
| Register indirect | \`MOV AL, [BX]\` | BX |
| Based | \`MOV AL, [BX+4]\` | BX + 4 |
| Indexed | \`MOV AL, MARKS[SI]\` | offset of MARKS + SI |
| Based-indexed | \`MOV AL, [BX+SI]\` | BX + SI |
| Based-indexed with displacement | \`MOV AL, [BX+SI+4]\` | BX + SI + 4 |

\`MARKS[SI]\`, \`[MARKS+SI]\` and \`[SI+MARKS]\` are three spellings of the same operand.`,
    },
    {
      title: "Legal and illegal brackets",
      body: `Take **at most one** from each column:

| Base | Index | Displacement |
| --- | --- | --- |
| BX or BP | SI or DI | any constant or variable name |

That gives legal operands such as \`[BP+DI]\`, \`[SI+8]\` and \`TABLE[BX+SI]\`.

| Illegal | Why |
| --- | --- |
| \`[AX]\`, \`[CX]\`, \`[DX]\` | only BX, BP, SI and DI can hold an address |
| \`[BX+BP]\` | two base registers |
| \`[SI+DI]\` | two index registers |
| \`[BL]\` | an address has 16 bits |
| \`MOV [DI], [SI]\` | two memory operands |`,
      callout: { tone: "warn", text: "TASM reads `[5]` as the constant 5, not as memory. To reach offset 5 of the data segment, write `DS:[5]`." },
    },
    {
      title: "Default segments and overrides",
      body: `An effective address is only an offset. The CPU still needs a segment register, and it picks one for you.

| Brackets contain | Default segment |
| --- | --- |
| BP (alone or with SI or DI) | **SS** |
| anything else | **DS** |

This is why BP is used for data on the stack and BX for data in \`.DATA\`.

To choose another segment, write an **override** in front of the bracket: \`MOV AL, ES:[DI]\` reads from the extra segment, and \`MOV AL, DS:[BP]\` forces BP to address the data segment.`,
    },
    {
      title: "OFFSET, LEA and PTR",
      body: `Two ways to put an address into a register:

- \`MOV BX, OFFSET MARKS\`: the assembler works out the number, so the instruction holds a constant.
- \`LEA BX, MARKS\`: the CPU works out the effective address at run time. Because of that, LEA also accepts registers: \`LEA BX, MARKS[SI+2]\`.

**When the size is unclear.** In \`MOV [BX], 5\` nothing says whether to write one byte or two, so TASM rejects it. State the size:`,
      code: `MOV BYTE PTR [BX], 5     ; writes 05
MOV WORD PTR [BX], 5     ; writes 05 00
INC BYTE PTR [BX+1]      ; INC needs it too
MOV [BX], AL             ; fine: AL is a byte`,
      lang: "asm",
    },
    {
      title: "Arrays: index times size",
      body: `The CPU adds **bytes**, not elements. You must scale the index yourself.

| Array | Element i is at | Step to the next element |
| --- | --- | --- |
| \`DB\` | start + i | \`INC SI\` |
| \`DW\` | start + 2 × i | \`ADD SI, 2\` |

For \`PRICES DW 100, 250, 400\`, the value 400 is element 2, so it is at \`PRICES[4]\`.

Reading \`PRICES[1]\` is legal but wrong. It takes the high byte of 100 and the low byte of 250 and joins them into one meaningless number.`,
      code: `.MODEL SMALL
.STACK 100h
.DATA
PRICES DW 100, 250, 400
.CODE
START: MOV AX, @DATA
       MOV DS, AX
       MOV SI, 0         ; byte position, not element number
       MOV CX, 3
       XOR AX, AX
NEXT:  ADD AX, PRICES[SI]
       ADD SI, 2         ; one word further
       LOOP NEXT         ; AX = 750
       MOV AH, 4Ch
       INT 21h
END START`,
      lang: "asm",
    },
    {
      title: "Two-dimensional tables",
      body: `Memory has one dimension, so a table is stored **row after row**. For a table with C columns:

**offset = (row × C + column) × element size**

With this byte table of 2 rows and 3 columns, row 1, column 2 is at (1 × 3 + 2) × 1 = **5**:

| Offset | 0 | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- | --- |
| Value | 1 | 2 | 3 | 4 | 5 | 6 |
| Row, column | 0,0 | 0,1 | 0,2 | 1,0 | 1,1 | 1,2 |

This is what based-indexed addressing is for: keep the start of the **row in BX** and the **column in SI**, and use \`TABLE[BX+SI]\`.`,
      callout: { tone: "info", text: "C++ does the same work for you. `table[r][c]` on an `int16_t` table compiles to exactly this multiply, add and double." },
    },
  ],
  visual: { kind: "addressing" },
  visualIntro: "Choose a base, an index and a displacement. The calculator shows the effective address, the default segment, the physical address and the byte or word that is read.",
  walkthrough: {
    title: "One value through every mode",
    intro: "This program reads the same data in seven different ways. For each `MOV`, work out the effective address first, then press **Step**.",
    filename: "MODES.ASM",
    code: `.MODEL SMALL
.STACK 100h
.DATA
COUNT   DW 4
MARKS   DB 70, 85, 60, 95
PRICES  DW 100, 250, 400
TABLE   DB 1, 2, 3            ; row 0
        DB 4, 5, 6            ; row 1
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV CX, COUNT             ; direct
    MOV BX, OFFSET MARKS      ; immediate (an address)
    MOV AL, [BX]              ; register indirect
    MOV AH, [BX+1]            ; based
    MOV SI, 2
    MOV DL, MARKS[SI]         ; indexed
    MOV DH, [BX+SI+1]         ; based-indexed + displacement
    ADD BYTE PTR [BX], 5      ; size must be stated
    MOV SI, 4                 ; element 2 of a word array
    MOV DI, PRICES[SI]
    MOV BX, 3                 ; row 1 starts at 1 * 3
    MOV SI, 2                 ; column 2
    MOV CL, TABLE[BX+SI]
    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN`,
    notes: [
      { lines: [4, 8], text: "COUNT is at offset 0, MARKS at 2, PRICES at 6 and TABLE at 12 (0Ch). Every address below is built from these offsets." },
      { lines: [11, 12], text: "DS must point to `.DATA` before any memory operand is used, because DS is the default segment for all of them." },
      { lines: [13, 13], text: "**Direct.** The offset of COUNT is written into the instruction. CX = 0004h." },
      { lines: [14, 14], text: "`OFFSET MARKS` is a constant, so this is an **immediate** operand. BX = 0002h, the address of the array." },
      { lines: [15, 16], text: "**Register indirect** reads address 2 (AL = 70 = 46h). **Based** reads address 3 (AH = 85 = 55h)." },
      { lines: [17, 18], text: "**Indexed.** EA = 2 + SI = 4, so DL = 60 = 3Ch." },
      { lines: [19, 19], text: "**Based-indexed with displacement.** EA = BX + SI + 1 = 2 + 2 + 1 = 5, so DH = 95 = 5Fh." },
      { lines: [20, 20], text: "A constant and `[BX]` give no hint about the size, so `BYTE PTR` is required. The first mark becomes 75." },
      { lines: [21, 22], text: "Element 2 of a word array is **4** bytes from the start. DI = 400 = 0190h." },
      { lines: [23, 25], text: "BX holds the start of the row and SI the column. EA = 12 + 3 + 2 = 17, so CL = 6." },
      { lines: [26, 27], text: "Return to DOS." },
    ],
    expect: { regs: { AL: 70, DX: 0x5f3c, DI: 400, CX: 6 }, vars: { MARKS: [75, 85, 60, 95] } },
    activity: [
      "Draw the data segment on the board as a row of 18 boxes and write the offset under each box.",
      "Before each step, one student names the mode and another gives the effective address.",
      "Change line 21 to `MOV SI, 2` and then to `MOV SI, 1`. Explain both values of DI.",
      "Remove `BYTE PTR` from line 20 and read the error message. Then try `WORD PTR`: which marks can change?",
      "Change lines 23 and 24 so that CL receives the value 4.",
    ],
  },
  trace: {
    title: "Adding up a word array",
    intro: "SI is a byte position, so it moves by 2. Predict SI, AX and CX for each pass, and find the moment when W changes.",
    code: `.MODEL SMALL
.STACK 100h
.DATA
W  DW 10, 20, 30
.CODE
START: MOV AX, @DATA
       MOV DS, AX
       LEA BX, W
       MOV SI, 0
       MOV CX, 3
       MOV AX, 0
NEXT:  ADD AX, [BX+SI]
       ADD SI, 2
       LOOP NEXT
       MOV [BX], AX
       MOV AH, 4Ch
       INT 21h
END START`,
    watch: ["SI", "CX", "AX", "W"],
  },
  check: {
    question: "With `W DW 10, 20` in memory, what does `MOV AX, W+1` load into AX?",
    options: ["`0014h`, the second element", "`1400h`", "`000Bh`, because 10 + 1 = 11", "`0A00h`"],
    answer: 1,
    explanation: "W+1 is one **byte** further, not one element. Memory holds `0A 00 14 00`, so the word at offset 1 is `00 14`, low byte first: **1400h**. The second element is at `W+2`.",
    proof: {
      code: ".MODEL SMALL\n.STACK 100h\n.DATA\nW DW 10, 20\nR DW ?\n.CODE\nSTART: MOV AX, @DATA\nMOV DS, AX\nMOV AX, W+1\nMOV R, AX\nMOV AH, 4Ch\nINT 21h\nEND START",
      expect: { vars: { R: [0x1400] } },
    },
  },
  labs: [
    {
      id: "asm-10-lab1",
      filename: "REVERSE.ASM",
      title: "Reverse and widen an array",
      scenario: `Six sensor readings are stored as bytes in \`SRC\`. The next program in the chain needs them in two other forms:

- \`DST\`: the same bytes in **reverse** order.
- \`WIDE\`: the same values in the original order, each stored as a **word**.

You will need two or three pointers that move at different speeds.`,
      tasks: [
        "Point SI at the first byte of `SRC` and DI at the **last** byte of `DST`.",
        "In a loop of `N` passes, copy each byte from `[SI]` to `[DI]`.",
        "In the same loop, store the value as a word in `WIDE`, using BX as the index.",
        "Move each pointer by the right amount: +1, −1 and +2.",
      ],
      hints: [
        "The last byte of `DST` is at `OFFSET DST + N - 1`.",
        "To turn the byte in AL into a word, set AH to 0. Then store AX in `WIDE[BX]`.",
        "There is no direct memory-to-memory `MOV`. Every value passes through AL.",
      ],
      starterCode: `; REVERSE.ASM   reverse a byte array and copy it to a word array
.MODEL SMALL
.STACK 100h
.DATA
SRC   DB 11, 22, 33, 44, 55, 66
N     EQU 6
DST   DB N DUP(0)
WIDE  DW N DUP(0)
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX

    LEA SI, SRC          ; first byte of SRC
    MOV CX, N

    ; your code here: set DI and BX, then write the loop

    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN
`,
      solutionCode: `; REVERSE.ASM   reverse a byte array and copy it to a word array
.MODEL SMALL
.STACK 100h
.DATA
SRC   DB 11, 22, 33, 44, 55, 66
N     EQU 6
DST   DB N DUP(0)
WIDE  DW N DUP(0)
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX

    LEA SI, SRC          ; first byte of SRC
    MOV CX, N
    LEA DI, DST
    ADD DI, N-1          ; last byte of DST
    MOV BX, 0            ; byte position in WIDE

NEXT:
    MOV AL, [SI]         ; read one byte
    MOV [DI], AL         ; store it from the end backwards
    MOV AH, 0            ; widen AL to AX
    MOV WIDE[BX], AX
    INC SI               ; next byte
    DEC DI               ; previous byte
    ADD BX, 2            ; next word
    LOOP NEXT

    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN
`,
      tests: [
        { name: "DST holds SRC in reverse order", vars: { DST: [66, 55, 44, 33, 22, 11] } },
        { name: "WIDE holds the same values as words", vars: { WIDE: [11, 22, 33, 44, 55, 66] } },
        { name: "SRC is unchanged", vars: { SRC: [11, 22, 33, 44, 55, 66], DST: [66, 55, 44, 33, 22, 11] } },
        { name: "Other values work, including 255", set: { SRC: [255, 0, 1, 128, 9, 7] }, vars: { DST: [7, 9, 128, 1, 0, 255], WIDE: [255, 0, 1, 128, 9, 7] } },
      ],
      mustUse: [{ pattern: "LOOP", message: "Use one loop. Do not copy the six values one by one" }],
    },
    {
      id: "asm-10-lab2",
      filename: "SALES.ASM",
      title: "Row totals and one cell of a table",
      scenario: `\`SALES\` is a table of **words** with 3 rows (shops) and 4 columns (quarters).

| | Q0 | Q1 | Q2 | Q3 |
| --- | --- | --- | --- | --- |
| Shop 0 | 120 | 300 | 250 | 80 |
| Shop 1 | 400 | 90 | 60 | 500 |
| Shop 2 | 75 | 75 | 1000 | 20 |

Compute the total of each shop, and look up one cell whose row and column are stored in variables.`,
      tasks: [
        "Store the sum of each row in `TOTALS`, which has one word per shop.",
        "Use nested loops, with based-indexed addressing (`SALES[BX+SI]`) in the inner loop.",
        "Read the cell at row `ROW` and column `COL`, and store it in `CELL`.",
        "Compute the cell's offset with (row × 4 + column) × 2. Do not search for it.",
      ],
      hints: [
        "One row is 4 words, so BX moves by **8** from one row to the next. SI takes the values 0, 2, 4 and 6.",
        "Both loops cannot use CX at the same time. Compare SI with 8 to end the inner loop, and keep CX for the rows.",
        "For the cell: load ROW, shift left by 2 (× 4), add COL, then shift left by 1 (× 2).",
      ],
      starterCode: `; SALES.ASM   totals and lookup in a 3 x 4 table of words
.MODEL SMALL
.STACK 100h
.DATA
SALES   DW 120, 300, 250, 80
        DW 400, 90, 60, 500
        DW 75, 75, 1000, 20
TOTALS  DW 3 DUP(0)
ROW     DW 1
COL     DW 3
CELL    DW 0
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX

    MOV BX, 0            ; start of the current row in SALES
    MOV DI, 0            ; position in TOTALS
    MOV CX, 3            ; three rows

    ; your code here: nested loops for TOTALS, then the lookup for CELL

    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN
`,
      solutionCode: `; SALES.ASM   totals and lookup in a 3 x 4 table of words
.MODEL SMALL
.STACK 100h
.DATA
SALES   DW 120, 300, 250, 80
        DW 400, 90, 60, 500
        DW 75, 75, 1000, 20
TOTALS  DW 3 DUP(0)
ROW     DW 1
COL     DW 3
CELL    DW 0
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX

    MOV BX, 0            ; start of the current row in SALES
    MOV DI, 0            ; position in TOTALS
    MOV CX, 3            ; three rows

NEXTROW:
    MOV AX, 0            ; sum of this row
    MOV SI, 0            ; column offset in bytes
NEXTCOL:
    ADD AX, SALES[BX+SI]
    ADD SI, 2            ; next word
    CMP SI, 8            ; 4 columns * 2 bytes
    JB NEXTCOL
    MOV TOTALS[DI], AX
    ADD DI, 2
    ADD BX, 8            ; next row
    LOOP NEXTROW

    MOV BX, ROW          ; offset = (ROW * 4 + COL) * 2
    SHL BX, 1
    SHL BX, 1            ; ROW * 4
    ADD BX, COL
    SHL BX, 1            ; words are 2 bytes
    MOV AX, SALES[BX]
    MOV CELL, AX

    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN
`,
      tests: [
        { name: "TOTALS holds 750, 1050 and 1170", vars: { TOTALS: [750, 1050, 1170] } },
        { name: "CELL holds row 1, column 3 (500)", vars: { CELL: [500] } },
        { name: "Another cell: row 2, column 2", set: { ROW: [2], COL: [2] }, vars: { CELL: [1000] } },
        { name: "Other table values", set: { SALES: [1, 2, 3, 4, 10, 20, 30, 40, 500, 600, 700, 800], ROW: [0], COL: [1] }, vars: { TOTALS: [10, 100, 2600], CELL: [2] } },
      ],
      mustUse: [{ pattern: "[BX+SI]", message: "Use based-indexed addressing: SALES[BX+SI]" }],
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "Which addressing mode does the source operand of `MOV AL, MARKS[SI]` use?",
      options: ["Direct", "Register indirect", "Based-indexed with displacement", "Indexed"],
      answer: 3,
      explanation: "The address is an index register (SI) plus a constant, the offset of MARKS. There is no base register, so it is **indexed** addressing.",
    },
    {
      kind: "mcq",
      prompt: "Which memory operand is **illegal** on the 8086?",
      options: ["`[BP+SI]`", "`[BX+DI+20]`", "`[SI+DI]`", "`[DI+2]`"],
      answer: 2,
      explanation: "SI and DI are both index registers, and an address may contain only one index. The other three use at most one base and one index.",
    },
    {
      kind: "mcq",
      prompt: "A table of **bytes** has 4 columns. What is the offset of row 2, column 1?",
      options: ["9", "6", "3", "18"],
      answer: 0,
      explanation: "(2 × 4 + 1) × 1 = 9. For a table of words the answer would be 18.",
      proof: {
        code: ".MODEL SMALL\n.STACK 100h\n.DATA\nT DB 0,1,2,3\nDB 4,5,6,7\nDB 8,9,10,11\n.CODE\nSTART: MOV AX, @DATA\nMOV DS, AX\nMOV BX, 8\nMOV SI, 1\nMOV DL, T[BX+SI]\nMOV AH, 4Ch\nINT 21h\nEND START",
        expect: { regs: { DL: 9 } },
      },
    },
    {
      kind: "mcq",
      prompt: "Which segment register does `MOV AX, [BP+4]` use when there is no override?",
      options: ["DS, as for every other data operand", "SS", "ES", "CS"],
      answer: 1,
      explanation: "BP inside the brackets selects the **stack segment**. All other combinations default to DS.",
    },
    {
      kind: "tf",
      prompt: "`LEA BX, MARKS` and `MOV BX, OFFSET MARKS` put the same number into BX.",
      answer: true,
      explanation: "Both load the offset of MARKS. They differ in *when* it is computed: `OFFSET` at assembly time, `LEA` at run time. Only `LEA` can include registers.",
      proof: {
        code: ".MODEL SMALL\n.STACK 100h\n.DATA\nP DW 1, 2\nMARKS DB 5\n.CODE\nSTART: MOV AX, @DATA\nMOV DS, AX\nLEA BX, MARKS\nMOV CX, OFFSET MARKS\nMOV AH, 4Ch\nINT 21h\nEND START",
        expect: { regs: { BX: 4, CX: 4 } },
      },
    },
    {
      kind: "short",
      prompt: "TASM rejects `MOV [BX], 0`. Explain why, and give two correct versions that do different things. State what each one writes.",
      modelAnswer: "Neither operand has a size: `[BX]` is only an address, and the constant 0 fits in a byte or a word. The assembler cannot choose the machine instruction. `MOV BYTE PTR [BX], 0` clears **one** byte, at address BX. `MOV WORD PTR [BX], 0` clears **two** bytes, at BX and BX+1.",
      rubric: ["Says that the operand size is unknown (1 point)", "Explains that neither `[BX]` nor the constant gives a size (1 point)", "Gives `BYTE PTR` and says it writes one byte (1 point)", "Gives `WORD PTR` and says it writes two bytes (1 point)"],
    },
    {
      kind: "trace",
      prompt: "Give the final value of each register in hexadecimal.",
      code: `.MODEL SMALL
.STACK 100h
.DATA
A  DB 1, 2, 3, 4
B  DW 0AABBh, 5
.CODE
START: MOV AX, @DATA
       MOV DS, AX
       LEA BX, A
       MOV SI, 2
       MOV CL, [BX+SI]
       MOV CH, [BX+SI+1]
       MOV DX, B[SI]
       MOV BL, BYTE PTR B
       MOV AH, 4Ch
       INT 21h
END START`,
      lang: "asm",
      watch: ["CX", "DX", "BX"],
      answer: "CX=0403h\nDX=0005h\nBX=00BBh",
      explanation: "A is at offset 0 and B at offset 4. CL reads offset 2 (the value 3) and CH reads offset 3 (the value 4). `B[SI]` is 2 bytes after B, which is the second word: 5. `BYTE PTR B` reads the low byte of 0AABBh, and BH was already 0.",
    },
    {
      kind: "bugfix",
      prompt: "This code should add the three words of `V` and leave 600 in AX. It leaves a much larger number. What is wrong?",
      buggyCode: `.MODEL SMALL
.STACK 100h
.DATA
V    DW 100, 200, 300
SUM  DW 0
.CODE
START: MOV AX, @DATA
       MOV DS, AX
       MOV SI, 0
       MOV CX, 3
       MOV AX, 0
NEXT:  ADD AX, V[SI]
       INC SI
       LOOP NEXT
       MOV SUM, AX
       MOV AH, 4Ch
       INT 21h
END START`,
      fixedCode: `.MODEL SMALL
.STACK 100h
.DATA
V    DW 100, 200, 300
SUM  DW 0
.CODE
START: MOV AX, @DATA
       MOV DS, AX
       MOV SI, 0
       MOV CX, 3
       MOV AX, 0
NEXT:  ADD AX, V[SI]
       ADD SI, 2
       LOOP NEXT
       MOV SUM, AX
       MOV AH, 4Ch
       INT 21h
END START`,
      lang: "asm",
      options: [
        "`V[SI]` needs BX, because SI cannot index an array of words",
        "AX must be replaced by AL inside the loop",
        "LOOP changes SI, so the wrong elements are read",
        "SI must move 2 bytes per word",
      ],
      answer: 3,
      explanation: "SI counts bytes. With `INC SI` the second pass reads the high byte of 100 together with the low byte of 200. `ADD SI, 2` moves exactly one word.",
    },
  ],
};

export default lesson;
