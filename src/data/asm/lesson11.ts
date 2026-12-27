import type { AsmLesson } from "../../types/content";

const lesson: AsmLesson = {
  id: "asm-11",
  number: 11,
  title: "Stacks and Subroutines",
  subtitle: "PUSH, POP, CALL and RET, and three ways to pass parameters to a procedure",
  weeks: "Week 12",
  clos: { official: ["CSLO1", "CSLO2", "CSLO3"], practiced: [] },
  objectives: [
    "Describe how `PUSH` and `POP` change **SP** and memory, and predict the result of any sequence.",
    "Explain what `CALL` and `RET` do with the **return address**.",
    "Write procedures that **save and restore** the registers they use.",
    "Pass parameters in registers, in variables and **on the stack with BP**.",
    "Find and repair **unbalanced stack** errors.",
  ],
  concepts: [
    {
      title: "The stack: last in, first out",
      body: `The stack is a part of memory for values you will need again soon. It is the same **LIFO** structure you know from Data Structures, but here the CPU has instructions for it.

- **SS** holds the segment of the stack, and **SP** the offset of its **top**.
- \`.STACK 100h\` reserves 256 bytes and starts SP at **0100h**, just past the end.
- The stack grows **downward**, towards smaller addresses.

| Instruction | What the CPU does |
| --- | --- |
| \`PUSH AX\` | SP = SP − 2, then store AX at SS:SP |
| \`POP BX\` | load BX from SS:SP, then SP = SP + 2 |

\`POP\` does not erase memory. It only moves SP, and the next \`PUSH\` writes over the old value.`,
    },
    {
      title: "Rules for PUSH and POP",
      body: `Every item is exactly **16 bits**.

| Legal | Illegal on the 8086 |
| --- | --- |
| \`PUSH AX\`, \`PUSH DS\` | \`PUSH AL\`: a byte |
| \`PUSH COUNT\` (a DW variable) | \`PUSH 5\`: a constant |
| \`POP ES\` | \`POP CS\` |

\`PUSHF\` and \`POPF\` save and restore the flags register.

**Reverse order.** Values come back in the opposite order, so the POPs mirror the PUSHes:`,
      code: `MOV AX, 1
MOV BX, 2
PUSH AX
PUSH BX
MOV AX, 0        ; both registers are reused
MOV BX, 0
POP BX           ; last in, first out: BX = 2
POP AX           ; AX = 1`,
      lang: "asm",
    },
    {
      title: "CALL and RET",
      body: `A **procedure** is a named block that ends with \`RET\`. You can call it from many places, so the CPU must remember where to return.

- \`CALL NAME\` **pushes the offset of the next instruction**, then jumps to NAME.
- \`RET\` **pops that offset into IP**, so execution continues after the CALL.

\`PROC\` and \`ENDP\` only mark the block for the reader and the assembler. They produce no instructions, so if you forget \`RET\`, the CPU simply runs on into whatever comes next.

Calls can be **nested**. If MAIN calls A and A calls B, two return addresses are on the stack, and each \`RET\` takes the newest one.`,
      callout: { tone: "info", text: "Put the exit code (`MOV AH, 4Ch` / `INT 21h`) **before** the first procedure. Otherwise MAIN falls into the procedure, and its `RET` pops something that is not a return address." },
    },
    {
      title: "Save what you use",
      body: `The caller does not expect its registers to change. A well-behaved procedure pushes every register it modifies and pops them **in reverse order** before \`RET\`.

The exception is the register that carries the **result**: do not restore that one.`,
      code: `; prints a new line; no register changes
NEWLINE PROC
    PUSH AX
    PUSH DX
    MOV AH, 2
    MOV DL, 13
    INT 21h
    MOV DL, 10
    INT 21h
    POP DX
    POP AX
    RET
NEWLINE ENDP`,
      lang: "asm",
      fragment: true,
      callout: { tone: "tip", text: "Write the PUSH and POP lines first, as a frame, and then fill in the body. You will never forget one." },
    },
    {
      title: "Parameters in registers or variables",
      body: `Three ways to hand data to a procedure:

| Method | Good for | Weakness |
| --- | --- | --- |
| **Registers** (AX = number) | one or two values; fastest | only a few registers |
| **Variables** (the procedure reads X) | simple programs | works on fixed names only |
| **Stack** | many values, nested calls, C++ functions | needs BP and clean-up |

Whichever you choose, write it in a comment above the procedure: what comes in, what comes out, and what is changed. DOS itself works this way. \`INT 21h\` takes its parameters in AH and DX.`,
      code: `; SQUARE:  in  AL = number
;          out AX = AL * AL
SQUARE PROC
    MUL AL
    RET
SQUARE ENDP`,
      lang: "asm",
      fragment: true,
    },
    {
      title: "Parameters on the stack",
      body: `The caller pushes the arguments and then calls. Inside, the return address is on top of them, so the procedure cannot just \`POP\`. It uses **BP** as a fixed pointer, because \`[BP+n]\` addresses the stack segment by default.

After \`PUSH BP\` and \`MOV BP, SP\` the stack looks like this:

| Address | Contents |
| --- | --- |
| \`[BP]\` | the caller's BP |
| \`[BP+2]\` | return address |
| \`[BP+4]\` | **last** argument pushed |
| \`[BP+6]\` | the argument pushed before it |

After the call, someone must remove the arguments: the caller with \`ADD SP, 4\`, or the procedure with \`RET 4\`. Do one of these, never both.`,
      callout: { tone: "info", text: "C and C++ compilers for the 8086 used exactly this frame. The caller cleaned up, which is why `printf` could take any number of arguments." },
    },
    {
      title: "When the stack is unbalanced",
      body: `\`RET\` trusts SP. If a procedure leaves one extra item on the stack, \`RET\` pops that item and jumps to it.

| Mistake | Result |
| --- | --- |
| \`PUSH\` without \`POP\` | \`RET\` jumps to a data value; the program usually hangs |
| \`POP\` without \`PUSH\` | the return address is lost |
| POPs in the wrong order | the program continues, but registers are swapped |
| \`JMP\` out of a procedure | its return address stays on the stack |

**How to check:** count +1 for each PUSH and −1 for each POP along **every path** to \`RET\`. The total must be 0. In the debugger, note SP at the start of the procedure and compare it at \`RET\`.`,
    },
  ],
  visual: {
    kind: "stepper",
    focus: ["stack", "registers"],
    code: `.MODEL SMALL
.STACK 100h
.CODE
MAIN PROC
    MOV AX, 1111h
    MOV BX, 2222h
    PUSH AX
    PUSH BX
    CALL OUTER
    POP BX
    POP AX
    MOV AH, 4Ch
    INT 21h
MAIN ENDP

OUTER PROC
    PUSH AX
    MOV AX, 0AAAAh
    CALL INNER
    POP AX
    RET
OUTER ENDP

INNER PROC
    MOV BX, 0BBBBh
    RET
INNER ENDP
END MAIN`,
  },
  visualIntro: "Step through two nested calls. Watch SP move down by 2 for every `PUSH` and `CALL`, and try to say what each word on the stack is before you read it.",
  walkthrough: {
    title: "Two procedures, two ways to pass data",
    intro: "ADDTWO takes its arguments from the stack. PRINTD takes its argument in a register. Keep the stack panel open while you step.",
    filename: "PROCS.ASM",
    code: `.MODEL SMALL
.STACK 100h
.DATA
A   DW 3
B   DW 4
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV AX, A
    PUSH AX           ; first argument
    MOV AX, B
    PUSH AX           ; second argument
    CALL ADDTWO       ; AX = A + B
    CALL PRINTD       ; print AL as a digit
    MOV AH, 4Ch
    INT 21h
MAIN ENDP

ADDTWO PROC
    PUSH BP
    MOV BP, SP
    MOV AX, [BP+6]    ; first argument
    ADD AX, [BP+4]    ; second argument
    POP BP
    RET 4             ; return and remove both arguments
ADDTWO ENDP

PRINTD PROC
    PUSH AX
    PUSH DX
    MOV DL, AL
    ADD DL, '0'       ; number to character
    MOV AH, 2
    INT 21h
    POP DX
    POP AX
    RET
PRINTD ENDP
END MAIN`,
    notes: [
      { lines: [2, 2], text: "SP starts at 0100h." },
      { lines: [10, 13], text: "Each argument goes through AX onto the stack. SP goes 00FEh, then 00FCh, and the stack holds 3 and 4. (`PUSH A` would also work in TASM, because A is a word.)" },
      { lines: [14, 14], text: "`CALL` pushes the offset of the next instruction, on line 15. SP = 00FAh." },
      { lines: [21, 22], text: "Save the caller's BP (SP = 00F8h), then let BP point at the top. BP will not move while the procedure runs, even if SP does." },
      { lines: [23, 24], text: "Skip the saved BP and the return address. `[BP+6]` is the first argument, 3, and `[BP+4]` is the second, 4. AX = 7." },
      { lines: [25, 26], text: "Restore BP. `RET 4` pops the return address and then adds 4 to SP, which removes the two arguments. SP = 0100h again. With a plain `RET`, MAIN would need `ADD SP, 4` after the call." },
      { lines: [30, 31], text: "PRINTD changes AX and DX, so it saves both." },
      { lines: [32, 35], text: "7 + '0' is the character '7'. DOS prints it." },
      { lines: [36, 38], text: "Restore in reverse order: DX was pushed last, so it is popped first." },
    ],
    expect: { output: "7", regs: { SP: 0x100, AL: 7 } },
    activity: [
      "Draw the stack at line 23 on the board: address, value and meaning of each word.",
      "Swap A and B in lines 10 and 12. Does the output change? What if the procedure subtracted instead?",
      "Change `RET 4` to `RET` and run. The output is still 7. Check SP at the end: what is wrong, and when would it matter?",
      "Swap lines 36 and 37 and look at AX and DX after the call.",
      "Delete line 25 (`POP BP`) and run. Explain the error message.",
    ],
  },
  trace: {
    title: "Follow SP",
    intro: "Fill in SP first: it changes on five of these instructions. Then follow AX, BX and CX.",
    code: `.MODEL SMALL
.STACK 100h
.CODE
START: MOV AX, 10
       MOV BX, 20
       PUSH AX
       PUSH BX
       POP CX
       CALL TWICE
       POP BX
       MOV AH, 4Ch
       INT 21h

TWICE PROC
       ADD AX, AX
       RET
TWICE ENDP
END START`,
    watch: ["SP", "AX", "BX", "CX"],
  },
  check: {
    question: "What do AX and BX hold after this code?",
    code: "MOV AX, 5\nMOV BX, 9\nPUSH AX\nPUSH BX\nPOP AX\nPOP BX",
    lang: "asm",
    options: ["AX = 5, BX = 9: POP puts each value back where it came from", "AX = 9, BX = 5", "AX = 9, BX = 9", "AX = 5, BX = 5"],
    answer: 1,
    explanation: "The stack does not remember which register a value came from. The last value pushed (9) is popped first, into AX. This is a common way to **swap** two registers.",
    proof: { code: "MOV AX, 5\nMOV BX, 9\nPUSH AX\nPUSH BX\nPOP AX\nPOP BX", expect: { regs: { AX: 9, BX: 5 } } },
  },
  labs: [
    {
      id: "asm-11-lab1",
      filename: "REVTEXT.ASM",
      title: "Reverse a text with the stack",
      scenario: `Print a text backwards. The stack does the hard part: push the characters from first to last, and they come back from last to first.

The number of characters is in the variable \`LEN\`. Your procedure must work for any length from 1 to 20.`,
      tasks: [
        "Write a procedure `REVERSE` that receives the **address** of the text in SI and its **length** in CX.",
        "In a first loop, push the characters one by one.",
        "In a second loop, pop them and print each one with `INT 21h`, AH = 2.",
        "Save AX, CX, DX and SI at the start of the procedure and restore them at the end.",
        "Call the procedure from MAIN.",
      ],
      hints: [
        "You can only push 16 bits. Load the character into AL, set AH to 0, and push AX.",
        "The first loop ends with CX = 0, but you need the length again. Keep a copy in another register (and save that one too).",
        "The saved registers lie *below* the characters, so the second loop must pop exactly as many items as the first one pushed.",
      ],
      starterCode: `; REVTEXT.ASM   print a text backwards
.MODEL SMALL
.STACK 100h
.DATA
TEXT  DB 'STACK', 15 DUP(' ')
LEN   DW 5
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    LEA SI, TEXT         ; address of the text
    MOV CX, LEN          ; number of characters
    CALL REVERSE
    MOV AH, 4Ch
    INT 21h
MAIN ENDP

; REVERSE:  in SI = address, CX = length.  All registers are preserved.
REVERSE PROC
    ; your code here
    RET
REVERSE ENDP
END MAIN
`,
      solutionCode: `; REVTEXT.ASM   print a text backwards
.MODEL SMALL
.STACK 100h
.DATA
TEXT  DB 'STACK', 15 DUP(' ')
LEN   DW 5
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    LEA SI, TEXT         ; address of the text
    MOV CX, LEN          ; number of characters
    CALL REVERSE
    MOV AH, 4Ch
    INT 21h
MAIN ENDP

; REVERSE:  in SI = address, CX = length.  All registers are preserved.
REVERSE PROC
    PUSH AX
    PUSH BX
    PUSH CX
    PUSH DX
    PUSH SI
    MOV BX, CX           ; keep the length for the second loop
SAVE:
    MOV AL, [SI]
    MOV AH, 0
    PUSH AX              ; one character per word
    INC SI
    LOOP SAVE
    MOV CX, BX
SHOW:
    POP DX               ; last character first
    MOV AH, 2
    INT 21h
    LOOP SHOW
    POP SI
    POP DX
    POP CX
    POP BX
    POP AX
    RET
REVERSE ENDP
END MAIN
`,
      tests: [
        { name: "STACK is printed as KCATS", output: "KCATS" },
        { name: "The stack is balanced and CX is preserved", output: "KCATS", regs: { SP: 0x100, CX: 5 } },
        { name: "A longer text", set: { TEXT: [..."SUBROUTINE"].map((c) => c.charCodeAt(0)), LEN: [10] }, output: "ENITUORBUS" },
        { name: "One character", set: { TEXT: [65], LEN: [1] }, output: "A", regs: { SP: 0x100 } },
      ],
      mustUse: [
        { pattern: "PUSH", message: "Use the stack to reverse the characters" },
        { pattern: "POP", message: "Use the stack to reverse the characters" },
      ],
    },
    {
      id: "asm-11-lab2",
      filename: "BIGGEST.ASM",
      title: "Largest of three, with stack parameters",
      scenario: `Write a procedure \`MAX2\` that receives **two signed words on the stack** and returns the larger one in AX. MAIN then calls it **twice** to find the largest of X, Y and Z.

MAIN keeps important values in BX and CX. They must survive both calls.`,
      tasks: [
        "In `MAX2`, set up BP and read the two arguments with `[BP+4]` and `[BP+6]`.",
        "Return the larger value in AX. The numbers are **signed**.",
        "In MAIN, push X and Y, call `MAX2`, and remove the arguments from the stack.",
        "Call `MAX2` again with that result and Z, and store the answer in `BIG`.",
        "At the end SP must be 0100h, BX must be 1111h and CX must be 2222h.",
      ],
      hints: [
        "Load the first argument into AX and compare AX with the second one **in memory**: `CMP AX, [BP+4]`. No other register is needed.",
        "`JGE` and `JG` are for signed numbers. `JAE` and `JA` would treat −1 as 65535.",
        "The result of the first call is in AX, so you can `PUSH AX` as an argument of the second call.",
      ],
      starterCode: `; BIGGEST.ASM   BIG = largest of X, Y, Z (signed)
.MODEL SMALL
.STACK 100h
.DATA
X    DW 12
Y    DW -40
Z    DW 25
BIG  DW 0
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV BX, 1111h        ; must survive the calls
    MOV CX, 2222h

    ; your code here: two calls to MAX2, then store BIG

    MOV AH, 4Ch
    INT 21h
MAIN ENDP

; MAX2:  in two words on the stack.  out AX = the larger one (signed)
MAX2 PROC
    PUSH BP
    MOV BP, SP

    ; your code here

    POP BP
    RET
MAX2 ENDP
END MAIN
`,
      solutionCode: `; BIGGEST.ASM   BIG = largest of X, Y, Z (signed)
.MODEL SMALL
.STACK 100h
.DATA
X    DW 12
Y    DW -40
Z    DW 25
BIG  DW 0
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV BX, 1111h        ; must survive the calls
    MOV CX, 2222h

    MOV AX, X
    PUSH AX
    MOV AX, Y
    PUSH AX
    CALL MAX2            ; AX = larger of X and Y
    ADD SP, 4            ; remove the arguments
    PUSH AX              ; that result ...
    MOV AX, Z
    PUSH AX              ; ... and Z
    CALL MAX2            ; AX = largest of the three
    ADD SP, 4
    MOV BIG, AX

    MOV AH, 4Ch
    INT 21h
MAIN ENDP

; MAX2:  in two words on the stack.  out AX = the larger one (signed)
MAX2 PROC
    PUSH BP
    MOV BP, SP
    MOV AX, [BP+6]       ; first argument
    CMP AX, [BP+4]
    JGE DONE             ; AX is already the larger one
    MOV AX, [BP+4]       ; second argument
DONE:
    POP BP
    RET
MAX2 ENDP
END MAIN
`,
      tests: [
        { name: "Largest of 12, −40 and 25", vars: { BIG: [25] } },
        { name: "BX, CX and SP are unchanged at the end", vars: { BIG: [25] }, regs: { BX: 0x1111, CX: 0x2222, SP: 0x100 } },
        { name: "The largest comes first", set: { X: [300], Y: [299], Z: [-300] }, vars: { BIG: [300] } },
        { name: "All negative: −7 is the largest", set: { X: [-100], Y: [-7], Z: [-8] }, vars: { BIG: [65529] } },
        { name: "Equal values", set: { X: [6], Y: [6], Z: [6] }, vars: { BIG: [6] } },
      ],
      mustUse: [
        { pattern: "[BP+", message: "Read the arguments from the stack with [BP+...]" },
        { pattern: "CALL MAX2", message: "Call MAX2 from MAIN" },
      ],
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "SP is `0100h`. What is SP after `PUSH AX`, `PUSH BX` and `POP CX`?",
      options: ["`0102h`", "`00FFh`", "`00FEh`", "`00FCh`"],
      answer: 2,
      explanation: "Two pushes give 0100h − 4 = 00FCh. One pop adds 2: **00FEh**.",
      proof: { code: ".MODEL SMALL\n.STACK 100h\n.CODE\nSTART: PUSH AX\nPUSH BX\nPOP CX\nMOV AH, 4Ch\nINT 21h\nEND START", expect: { regs: { SP: 0xfe } } },
    },
    {
      kind: "mcq",
      prompt: "What does `CALL` store on the stack?",
      options: ["The address of the instruction after the CALL", "The address of the CALL instruction itself, so that it can be repeated", "The first instruction of the procedure", "All general registers"],
      answer: 0,
      explanation: "`RET` pops this offset into IP, so execution continues just after the CALL. Registers are not saved. The procedure must do that itself.",
    },
    {
      kind: "mcq",
      prompt: "A procedure starts with `PUSH BP` and `MOV BP, SP`. Where is the **last** argument that the caller pushed?",
      options: ["`[BP]`", "`[BP+2]`", "`[BP+6]`", "`[BP+4]`"],
      answer: 3,
      explanation: "`[BP]` is the saved BP and `[BP+2]` is the return address. The arguments start at `[BP+4]`, with the last one pushed first.",
      proof: {
        code: ".MODEL SMALL\n.STACK 100h\n.CODE\nSTART: MOV AX, 7\nPUSH AX\nMOV AX, 9\nPUSH AX\nCALL P\nMOV AH, 4Ch\nINT 21h\nP PROC\nPUSH BP\nMOV BP, SP\nMOV BX, [BP+4]\nPOP BP\nRET 4\nP ENDP\nEND START",
        expect: { regs: { BX: 9, SP: 0x100 } },
      },
    },
    {
      kind: "mcq",
      prompt: "A procedure begins with `PUSH AX`, `PUSH CX`, `PUSH DX`. How must it end?",
      options: ["`POP AX`, `POP CX`, `POP DX`, `RET`", "`POP DX`, `POP CX`, `POP AX`, `RET`", "`RET`, `POP DX`, `POP CX`, `POP AX`", "`ADD SP, 6`, `RET`"],
      answer: 1,
      explanation: "POPs run in the opposite order, before `RET`. `ADD SP, 6` would balance the stack, but the old values would never return to the registers.",
    },
    {
      kind: "tf",
      prompt: "`PUSH AL` is legal and stores one byte, so SP decreases by 1.",
      answer: false,
      explanation: "The 8086 stack only works with 16-bit items. To save AL, push the whole of AX. SP always changes by 2.",
    },
    {
      kind: "short",
      prompt: "A procedure contains `PUSH CX` but its author forgot the matching `POP CX`. Explain step by step what happens when `RET` runs, and how you could find the mistake with a debugger.",
      modelAnswer: "`RET` pops the word at the top of the stack into IP. Because of the extra `PUSH`, that word is the saved **CX**, not the return address. The CPU jumps to the offset that happens to be in CX and runs whatever is there, so the program hangs or does nonsense. In the debugger, write down SP when the procedure starts and compare it at `RET`. It must be the same, and here it is 2 lower.",
      rubric: ["States that RET pops the top word into IP (1 point)", "Says that the top word is the old CX, not the return address (1 point)", "Describes the result: a jump to a wrong address (1 point)", "Compares SP at the start and at RET, or counts PUSH and POP (1 point)"],
    },
    {
      kind: "trace",
      prompt: "Give the final value of each register in hexadecimal.",
      code: `.MODEL SMALL
.STACK 100h
.CODE
START: MOV AX, 4
       MOV BX, 6
       PUSH AX
       CALL WORK
       POP CX
       MOV AH, 4Ch
       INT 21h

WORK PROC
       PUSH BX
       ADD AX, BX
       MOV BX, AX
       MOV DX, BX
       POP BX
       RET
WORK ENDP
END START`,
      lang: "asm",
      watch: ["BX", "CX", "DX", "SP"],
      answer: "BX=0006h\nCX=0004h\nDX=000Ah\nSP=0100h",
      explanation: "WORK computes 4 + 6 = 10 in AX, BX and DX, and then restores BX to 6. The 4 that was pushed before the call is popped into CX. Every push has a pop, so SP returns to 0100h.",
    },
    {
      kind: "bugfix",
      prompt: "`SHOWSTAR` should print a star and leave AX and DX unchanged. After the call, their values are swapped. What is wrong?",
      buggyCode: `.MODEL SMALL
.STACK 100h
.CODE
START: MOV AX, 1111h
       MOV DX, 2222h
       CALL SHOWSTAR
       MOV BX, AX
       MOV CX, DX
       MOV AH, 4Ch
       INT 21h

SHOWSTAR PROC
       PUSH AX
       PUSH DX
       MOV DL, '*'
       MOV AH, 2
       INT 21h
       POP AX
       POP DX
       RET
SHOWSTAR ENDP
END START`,
      fixedCode: `.MODEL SMALL
.STACK 100h
.CODE
START: MOV AX, 1111h
       MOV DX, 2222h
       CALL SHOWSTAR
       MOV BX, AX
       MOV CX, DX
       MOV AH, 4Ch
       INT 21h

SHOWSTAR PROC
       PUSH AX
       PUSH DX
       MOV DL, '*'
       MOV AH, 2
       INT 21h
       POP DX
       POP AX
       RET
SHOWSTAR ENDP
END START`,
      lang: "asm",
      options: [
        "INT 21h exchanges AX and DX when it prints a character",
        "The return address is popped into AX",
        "The POPs are in the wrong order",
        "AX and DX must be saved by the caller, because a procedure cannot restore them",
      ],
      answer: 2,
      explanation: "DX was pushed last, so it is on top. `POP AX` takes DX's value. The number of pops is right, so `RET` still works, and that makes this mistake easy to miss.",
    },
  ],
};

export default lesson;
