import type { AsmLesson } from "../../types/content";

const lesson: AsmLesson = {
  id: "asm-01",
  number: 1,
  title: "Introduction to the 8086",
  subtitle: "Registers, the instruction format, and your first MOV, ADD and SUB",
  weeks: "Week 1",
  clos: { official: ["CSLO1"], practiced: ["CSLO3"] },
  objectives: [
    "Explain what an assembler does and why one assembly instruction maps to one machine instruction.",
    "Name the 8086 **general, pointer/index, segment and flag** registers and give the usual role of each.",
    "Split AX, BX, CX and DX into their **high and low bytes** and predict how a change to AL affects AX.",
    "Write numbers correctly in **decimal, hexadecimal and binary** assembler notation.",
    "Use `MOV`, `ADD`, `SUB`, `INC`, `DEC` and `XCHG` and avoid illegal operand combinations.",
  ],
  concepts: [
    {
      title: "From source code to a running program",
      body: `The CPU only runs **machine code**: bytes such as \`B8 05 00\`. Assembly language gives each machine instruction a readable name, a **mnemonic**.

| You write | The assembler stores | Meaning |
| --- | --- | --- |
| \`MOV AX, 5\` | \`B8 05 00\` | put 5 in AX |
| \`ADD AX, BX\` | \`03 C3\` | AX = AX + BX |
| \`INT 21h\` | \`CD 21\` | ask DOS for a service |

- **One assembly instruction = one machine instruction.** A C++ line may become ten instructions; an assembly line becomes one.
- The **assembler** (TASM) translates \`.ASM\` into \`.OBJ\`. The **linker** (TLINK) turns \`.OBJ\` into \`.EXE\`.`,
      callout: { tone: "info", text: "Look at `B8 05 00` again: the number 5 is stored as `05 00`, low byte first. This is **little-endian** order, and you will meet it every time you look at memory." },
    },
    {
      title: "The register set",
      body: `Registers are tiny, very fast storage cells **inside** the CPU. The 8086 has fourteen, and each holds **16 bits**.

| Group | Registers | Usual role |
| --- | --- | --- |
| General | AX | **A**ccumulator: arithmetic, input and output |
| | BX | **B**ase: address of data in memory |
| | CX | **C**ounter: loops and shifts |
| | DX | **D**ata: I/O, and the high half of 32-bit values |
| Pointer and index | SP, BP | top of the stack, and a pointer into it |
| | SI, DI | **S**ource and **D**estination index |
| Segment | CS, DS, SS, ES | where code, data, stack and extra data start |
| Special | IP, FLAGS | next instruction, and status of the last result |

You can store any number in a general register, but some instructions insist on a particular one. \`LOOP\` always counts with CX, for example.`,
    },
    {
      title: "One register, two halves",
      body: `AX, BX, CX and DX can each be used as **one 16-bit register or two 8-bit registers**.

\`AX = 1234h\` means \`AH = 12h\` (high byte) and \`AL = 34h\` (low byte).

- They are the **same storage**, not copies. Writing AL changes AX.
- \`MOV AL, 0FFh\` turns AX from 1234h into **12FFh**. AH is untouched.
- As a formula: \`AX = AH × 256 + AL\`.
- SI, DI, SP, BP and the segment registers have **no** byte halves.`,
      code: `MOV AX, 1234h    ; AH = 12h, AL = 34h
MOV AL, 0FFh     ; AX = 12FFh
MOV AH, 0        ; AX = 00FFh
MOV BL, AH       ; BL = 00h`,
      lang: "asm",
    },
    {
      title: "Anatomy of an instruction",
      body: `**label:  mnemonic  destination, source  ; comment**

- The **destination comes first**. \`MOV AX, BX\` copies BX *into* AX, like \`ax = bx;\` in C++.
- The label and the comment are optional.
- Instructions, registers and names are **not case-sensitive** in TASM: \`mov ax, bx\` is the same.

The source can be a **register** (\`BX\`), an **immediate** constant (\`5\`), or **memory** (\`[BX]\` or a variable name).`,
      code: `START:  MOV  AX, 10     ; label, mnemonic, operands, comment
        ADD  AX, 5      ; AX = 15
        MOV  BX, AX     ; a copy: AX still holds 15`,
      lang: "asm",
    },
    {
      title: "Writing numbers",
      body: `The **last letter** tells the assembler which base you mean.

| Base | Suffix | Example | Value |
| --- | --- | --- | --- |
| Decimal | none or \`d\` | \`26\` | 26 |
| Hexadecimal | \`h\` | \`1Ah\` | 26 |
| Binary | \`b\` | \`00011010b\` | 26 |
| Character | quotes | \`'A'\` | 65 |

**A hexadecimal number must start with a digit 0–9.** Write \`0FFh\`, not \`FFh\`. Without the zero, the assembler thinks \`FFh\` is a name.`,
      callout: { tone: "warn", text: "`MOV AL, 10` and `MOV AL, 10h` are both legal, but the second stores **16**. A forgotten `h` is one of the most common lab mistakes." },
    },
    {
      title: "MOV and its rules",
      body: `\`MOV destination, source\` copies a value. It never changes the source or the flags.

**Allowed:** register ← register, register ← constant, register ← memory, memory ← register, memory ← constant.

**Not allowed:**
| Wrong | Why | Fix |
| --- | --- | --- |
| \`MOV AX, BL\` | sizes differ: 16 and 8 bits | \`MOV AL, BL\` then \`MOV AH, 0\` |
| \`MOV 5, AX\` | a constant cannot be a destination | \`MOV AX, 5\` |
| \`MOV DS, 5\` | no constants into segment registers | \`MOV AX, 5\` then \`MOV DS, AX\` |
| \`MOV AL, 300\` | 300 does not fit in 8 bits | \`MOV AX, 300\` |`,
    },
    {
      title: "First arithmetic",
      body: `Each of these overwrites its destination with the result.

| Instruction | Effect |
| --- | --- |
| \`ADD AX, BX\` | AX = AX + BX |
| \`SUB AX, 3\` | AX = AX − 3 |
| \`INC CX\` | CX = CX + 1 |
| \`DEC CX\` | CX = CX − 1 |
| \`XCHG AX, BX\` | swap AX and BX |

There is no instruction for \`d = a + b - c\`. You build it one step at a time, and AX usually carries the running result.`,
      code: `; d = a + b - c, with a=20, b=15, c=8
MOV AX, 20       ; AX = a
ADD AX, 15       ; AX = a + b
SUB AX, 8        ; AX = a + b - c
MOV DX, AX       ; DX = 27 = 1Bh`,
      lang: "asm",
      callout: { tone: "tip", text: "An 8-bit register holds 0–255. Adding 1 to `AL = 0FFh` gives **00h**, not 256. The lost bit goes to the Carry Flag, which you will study in Module 6." },
    },
  ],
  visual: { kind: "cpu" },
  visualIntro: "Click any block to see what it does. Then type a value in AX and watch AH and AL change with it.",
  walkthrough: {
    title: "Register moves and simple arithmetic",
    intro: "These lines run without any program frame. The simulator accepts short snippets like this one; Module 2 adds the frame that TASM needs. Press **Step** and watch which register changes.",
    filename: "FIRST.ASM",
    code: `; First steps with registers
MOV AX, 25       ; decimal
MOV BX, 1Fh      ; hexadecimal
ADD AX, BX       ; 25 + 31
MOV CL, AL       ; copy the low byte
MOV CH, 01h      ; set the high byte of CX
SUB CX, 8
XCHG AX, CX      ; swap
INC AX`,
    notes: [
      { lines: [1, 1], text: "Everything after `;` is a **comment**. The assembler ignores it." },
      { lines: [2, 3], text: "Two constants go into two registers. `1Fh` is 31 in decimal. The debugger always shows hexadecimal, so 25 appears as **0019h**." },
      { lines: [4, 4], text: "AX = 25 + 31 = 56 = **0038h**. BX is the source, so it keeps 001Fh." },
      { lines: [5, 6], text: "CX is filled in two halves: CL = 38h first, then CH = 01h. Together CX = **0138h**." },
      { lines: [7, 7], text: "The subtraction uses all 16 bits: 0138h − 8 = **0130h**." },
      { lines: [8, 9], text: "`XCHG` swaps without a third register. AX becomes 0130h, and `INC` makes it **0131h**." },
    ],
    expect: { regs: { AX: 0x131, BX: 0x1f, CX: 0x38 } },
    activity: [
      "Before pressing Step, ask the class for the value of AX after line 4, in hexadecimal.",
      "Step through to the end and compare each register with the prediction.",
      "Change line 6 to `MOV CH, CL`. What is CX now, and what is AX at the end?",
      "Change line 5 to `MOV CX, AL` and assemble. Read the error message together and explain it.",
      "Add one instruction at the end that makes AX equal to 0 **without** using `MOV`.",
    ],
  },
  trace: {
    title: "Which half changed?",
    intro: "Predict every register after each instruction, then click a cell to check it. Remember that AL and AH are parts of AX.",
    code: `MOV AX, 2A05h
MOV BL, AH
MOV BH, 0
ADD AL, BL
SUB AH, AH
XCHG AX, BX
INC AH`,
    watch: ["AX", "AH", "AL", "BX"],
  },
  check: {
    question: "AX holds `12FFh`. What does AX hold after `INC AL`?",
    options: ["`1300h`", "`1200h`", "`12FFh`", "`0000h`"],
    answer: 1,
    explanation: "Only AL takes part. FFh + 1 needs 9 bits, so AL wraps to **00h** and AH keeps 12h. `INC AX` would have given 1300h.",
    proof: { code: "MOV AX, 12FFh\nINC AL", expect: { regs: { AX: 0x1200 } } },
  },
  labs: [
    {
      id: "asm-01-lab1",
      filename: "REGS.ASM",
      title: "Compute an expression with registers",
      scenario: `Evaluate **(a + b) − (c + d)** using registers only, with these values:

| a | b | c | d |
| --- | --- | --- | --- |
| 120 | 45 | 30 | 17 |

No variables yet: write the constants directly in your instructions.`,
      tasks: [
        "Put `a` in AX and add `b`.",
        "Put `c` in BX and add `d`.",
        "Subtract so that **AX** holds the final result, and leave `c + d` in BX.",
        "Copy the result to **DX**.",
        "Add a comment to every line that says what the register holds.",
      ],
      hints: ["You need two running sums at the same time, so use two registers.", "`SUB AX, BX` computes AX − BX and stores it in AX. BX does not change."],
      starterCode: `; REGS.ASM   (a + b) - (c + d)
; a = 120, b = 45, c = 30, d = 17

MOV AX, 120      ; AX = a

; your code here: add b, build c + d in BX, subtract, copy to DX
`,
      solutionCode: `; REGS.ASM   (a + b) - (c + d)
; a = 120, b = 45, c = 30, d = 17

MOV AX, 120      ; AX = a
ADD AX, 45       ; AX = a + b = 165
MOV BX, 30       ; BX = c
ADD BX, 17       ; BX = c + d = 47
SUB AX, BX       ; AX = 165 - 47 = 118
MOV DX, AX       ; DX = result
`,
      tests: [
        { name: "AX holds (a + b) − (c + d) = 118", regs: { AX: 118 } },
        { name: "BX holds c + d = 47", regs: { BX: 47 } },
        { name: "DX holds a copy of the result", regs: { DX: 118 } },
      ],
      mustUse: [{ pattern: "SUB", message: "Use SUB for the subtraction" }],
    },
    {
      id: "asm-01-lab2",
      filename: "BYTES.ASM",
      title: "Build and swap bytes",
      scenario: `A sensor sends two bytes: **3Ch**, then **0A7h**. They must be packed into one 16-bit register, and then sent on with the bytes in the opposite order.

This is a real task: network protocols and Intel CPUs store the bytes of a word in different orders.`,
      tasks: [
        "Load `3Ch` into the **high** byte of AX and `0A7h` into the **low** byte, using two instructions.",
        "Copy the packed word to **BX**. BX must stay 3CA7h until the end.",
        "Swap the two halves of AX with **one** `XCHG` instruction, so that AX = A73Ch.",
        "Set **CX** to the 16-bit sum of AX and BX.",
      ],
      hints: ["AH and AL are registers of the same size, so `XCHG` accepts them.", "Do not change AX when you build the sum. Copy it to CX first."],
      starterCode: `; BYTES.ASM   pack two bytes, then swap them

MOV AH, 3Ch      ; first byte goes to the high half

; your code here
`,
      solutionCode: `; BYTES.ASM   pack two bytes, then swap them

MOV AH, 3Ch      ; first byte goes to the high half
MOV AL, 0A7h     ; second byte: AX = 3CA7h
MOV BX, AX       ; keep the packed word
XCHG AH, AL      ; AX = A73Ch
MOV CX, AX       ; CX = A73Ch
ADD CX, BX       ; CX = A73Ch + 3CA7h = E3E3h
`,
      tests: [
        { name: "BX holds the packed word 3CA7h", regs: { BX: 0x3ca7 } },
        { name: "AX holds the swapped word A73Ch", regs: { AX: 0xa73c } },
        { name: "CX holds the sum E3E3h", regs: { CX: 0xe3e3 } },
      ],
      mustUse: [{ pattern: "XCHG", message: "Swap the halves with XCHG" }],
      forbidden: [{ pattern: "0A73CH", message: "Compute the swapped value. Do not load it as a constant" }],
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "`AX = 5678h`. Which values do AH and AL hold?",
      options: ["AH = 78h and AL = 56h", "AH = 56h and AL = 78h", "AH = 05h and AL = 67h", "Both hold 5678h"],
      answer: 1,
      explanation: "The high byte is the left pair of hex digits. Two hex digits are exactly 8 bits.",
      proof: { code: "MOV AX, 5678h", expect: { regs: { AH: 0x56, AL: 0x78 } } },
    },
    {
      kind: "mcq",
      prompt: "Which instruction does TASM **reject**?",
      options: ["`MOV CX, DX`", "`MOV AL, 0C8h`", "`MOV BX, CL`", "`MOV DH, BL`"],
      answer: 2,
      explanation: "BX has 16 bits and CL has 8. Both operands of `MOV` must have the same size. The other three pairs match.",
    },
    {
      kind: "mcq",
      prompt: "Which register does the CPU use as a loop counter?",
      options: ["AX", "CX", "SI", "SP"],
      answer: 1,
      explanation: "`LOOP` and the `REP` prefix always count with CX. The C stands for Counter.",
    },
    {
      kind: "mcq",
      prompt: "What does BL hold after this code?",
      code: "MOV BL, 10h\nADD BL, 10",
      lang: "asm",
      options: ["`14h`", "`20h`", "`1Ah`", "`26h`"],
      answer: 2,
      explanation: "10h is 16. Adding decimal 10 gives 26, which is **1Ah**. The two constants look alike but use different bases.",
      proof: { code: "MOV BL, 10h\nADD BL, 10", expect: { regs: { BL: 0x1a } } },
    },
    {
      kind: "tf",
      prompt: "`MOV AX, BX` leaves the value in BX unchanged.",
      answer: true,
      explanation: "`MOV` **copies**. Despite its name, nothing is removed from the source.",
      proof: { code: "MOV BX, 7\nMOV AX, BX", expect: { regs: { AX: 7, BX: 7 } } },
    },
    {
      kind: "short",
      prompt: "A student writes `MOV AL, FFh` and TASM reports an undefined symbol. Explain the cause, and give the corrected line and the decimal value that AL receives.",
      modelAnswer: "A number must start with a digit. `FFh` starts with a letter, so the assembler reads it as the **name** of a variable or label, and no such name exists. A leading zero fixes it: `MOV AL, 0FFh`. AL then holds 255 (or −1 if the byte is read as signed).",
      rubric: ["States that `FFh` is read as a name (1 point)", "Explains that hex constants must begin with a digit 0–9 (1 point)", "Gives `MOV AL, 0FFh` (1 point)", "Gives the value 255, or −1 as signed (1 point)"],
    },
    {
      kind: "trace",
      prompt: "Give the final value of each register in hexadecimal.",
      code: `MOV AX, 0F0h
MOV BX, 0Fh
ADD AX, BX
INC AL
MOV BH, AH
MOV AH, 2`,
      lang: "asm",
      watch: ["AX", "BX"],
      answer: "AX=0200h\nBX=000Fh",
      explanation: "0F0h + 0Fh = 00FFh. `INC AL` wraps AL from FFh to 00h and leaves AH = 00h. BH receives that 00h, so BX stays 000Fh. Finally AH = 2 makes AX = 0200h.",
    },
    {
      kind: "bugfix",
      prompt: "This code should swap AX and BX, but both registers end up with the same value. What is wrong?",
      buggyCode: `MOV AX, 1111h
MOV BX, 2222h
MOV AX, BX
MOV BX, AX`,
      fixedCode: `MOV AX, 1111h
MOV BX, 2222h
XCHG AX, BX`,
      lang: "asm",
      options: [
        "MOV cannot copy between two 16-bit registers",
        "The first MOV overwrites AX before it is saved",
        "The operands of both MOV instructions are reversed",
        "BX must be copied to memory because it is a base register",
      ],
      answer: 1,
      explanation: "After `MOV AX, BX` the old value of AX is gone, so the second `MOV` copies 2222h back into BX. Use `XCHG AX, BX`, or save AX in a third register first.",
    },
  ],
};

export default lesson;
