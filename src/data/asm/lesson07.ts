import type { AsmLesson } from "../../types/content";

const lesson: AsmLesson = {
  id: "asm-07",
  number: 7,
  title: "Loops and Conditional Jumps",
  subtitle: "CMP, signed and unsigned jumps, if/else, while, LOOP and nested loops",
  weeks: "Week 7",
  clos: { official: ["CSLO1", "CSLO2", "CSLO3"], practiced: [] },
  objectives: [
    "Compare two values with `CMP` and explain how a conditional jump reads the flags.",
    "Choose the right jump for **signed** and **unsigned** numbers.",
    "Translate `if/else` and `while` from C++ into compare-and-jump code.",
    "Write counted loops with `LOOP`, and handle CX = 0 with `JCXZ`.",
    "Nest loops without losing the outer counter, and walk through an array with `[SI]`.",
  ],
  concepts: [
    {
      title: "`CMP` asks, the jump answers",
      body: `The CPU has no \`if\`. A decision always takes two steps:

1. \`CMP a, b\` computes a − b, **throws the result away** and keeps only the flags.
2. A **conditional jump** looks at the flags and either jumps to a label or continues with the next line.

- After \`CMP\`, ZF = 1 means the operands are equal.
- \`JMP label\` always jumps.
- The jump must come before any other instruction that changes the flags. \`MOV\` is safe in between.`,
      code: `    MOV AL, 7
    CMP AL, 7        ; 7 - 7 = 0, so ZF = 1
    JE  SAME         ; jump if equal
    MOV BL, 0        ; skipped here
SAME:
    MOV CL, 1`,
      lang: "asm",
    },
    {
      title: "Signed or unsigned: pick the right jump",
      body: `After \`CMP a, b\`, jump when…

| Condition | Unsigned | Signed | Flags tested (unsigned / signed) |
| --- | --- | --- | --- |
| a = b | \`JE\` / \`JZ\` | \`JE\` / \`JZ\` | ZF = 1 |
| a ≠ b | \`JNE\` / \`JNZ\` | \`JNE\` / \`JNZ\` | ZF = 0 |
| a > b | \`JA\` (above) | \`JG\` (greater) | CF = 0 and ZF = 0 / ZF = 0 and SF = OF |
| a ≥ b | \`JAE\` | \`JGE\` | CF = 0 / SF = OF |
| a < b | \`JB\` (below) | \`JL\` (less) | CF = 1 / SF ≠ OF |
| a ≤ b | \`JBE\` | \`JLE\` | CF = 1 or ZF = 1 / ZF = 1 or SF ≠ OF |

**Above and below** are for unsigned numbers: ages, sizes, addresses, characters. **Greater and less** are for signed numbers: temperatures, balances.

Some jumps test one flag directly: \`JC\`, \`JNC\`, \`JS\`, \`JNS\`, \`JO\`, \`JNO\`.`,
      callout: { tone: "warn", text: "With AL = 0C8h, `CMP AL, 100` followed by `JA` jumps (200 > 100), but `JG` does not (−56 < 100). The bits are the same. Only your choice of jump gives them a meaning." },
    },
    {
      title: "if / else",
      body: `Test the **opposite** condition and jump over the "then" part. The "then" part must end with a \`JMP\` over the "else" part.

In C++: \`if (ax > bx) max = ax; else max = bx;\``,
      code: `    MOV AX, 12
    MOV BX, 30
    CMP AX, BX
    JLE ELSE_PART    ; opposite of >
    MOV DX, AX       ; then
    JMP END_IF       ; do not fall into else
ELSE_PART:
    MOV DX, BX       ; else
END_IF:
    NOP              ; DX = 30`,
      lang: "asm",
      callout: { tone: "tip", text: "A label is only an address. It does not stop execution. Without `JMP END_IF`, the CPU runs the else part as well." },
    },
    {
      title: "while and do-while",
      body: `A **while** loop tests first, so it may run zero times. A **do-while** loop tests at the bottom, so it runs at least once and needs one jump less.

| C++ | Assembly |
| --- | --- |
| \`while (cond) { … }\` | label, \`CMP\`, jump out if false, body, \`JMP\` back |
| \`do { … } while (cond);\` | label, body, \`CMP\`, jump back if true |`,
      code: `; while (ax >= 7) { ax = ax - 7; bx = bx + 1; }
    MOV AX, 23
    MOV BX, 0
AGAIN:
    CMP AX, 7
    JB  DONE         ; condition is false: leave
    SUB AX, 7
    INC BX
    JMP AGAIN
DONE:
    NOP              ; BX = 3, AX = 2: a division by hand`,
      lang: "asm",
    },
    {
      title: "Counting with `LOOP`",
      body: `\`LOOP label\` does two things: **CX = CX − 1**, then it jumps if CX is not 0. It changes no flags.

- Put the number of repetitions in CX **before** the loop, outside the label.
- Do not change CX inside the body.
- \`LOOPE\` and \`LOOPNE\` also require ZF = 1 or ZF = 0 to continue.

**The CX = 0 trap.** \`LOOP\` subtracts first, so CX = 0 becomes FFFFh and the body runs **65536** times. When the count may be 0, jump over the loop with \`JCXZ\` (jump if CX is zero).`,
      code: `    MOV CX, 5
    MOV AX, 0
    JCXZ SKIP        ; protects against a count of 0
SUM:
    ADD AX, CX       ; 5 + 4 + 3 + 2 + 1
    LOOP SUM
SKIP:
    NOP              ; AX = 15, CX = 0`,
      lang: "asm",
    },
    {
      title: "Walking through an array",
      body: `\`[SI]\` means "the memory cell whose offset is in SI". To visit an array, point SI at the first element and move it forward inside the loop.

| Element size | Load | Move to the next |
| --- | --- | --- |
| Byte (\`DB\`) | \`MOV AL, [SI]\` | \`INC SI\` |
| Word (\`DW\`) | \`MOV AX, [SI]\` | \`ADD SI, 2\` |

Inside brackets you may use only BX, BP, SI and DI. \`[CX]\` is an error. Module 10 covers all the addressing modes.`,
      code: `.MODEL SMALL
.STACK 100h
.DATA
NUMS DB 4, 9, 2
.CODE
START:
    MOV AX, @DATA
    MOV DS, AX
    LEA SI, NUMS     ; SI = offset of the first byte
    MOV CX, 3
    MOV AL, 0
NEXT:
    ADD AL, [SI]     ; add the current element
    INC SI
    LOOP NEXT        ; AL = 15 at the end
    MOV AH, 4Ch
    INT 21h
END START`,
      lang: "asm",
    },
    {
      title: "Nested loops and long jumps",
      body: `**One CX, two loops.** The inner \`LOOP\` needs CX, so the outer counter must be kept elsewhere: in another register or on the stack. The example uses BX for the rows.

**Conditional jumps are short.** They reach only −128 to +127 bytes from the next instruction. In a long program TASM reports *Relative jump out of range*. Invert the condition and let \`JMP\`, which reaches the whole segment, do the distance:

| Too far | Works at any distance |
| --- | --- |
| \`JE FAR_AWAY\` | \`JNE NEAR_BY\`, then \`JMP FAR_AWAY\`, then the label \`NEAR_BY:\` |`,
      code: `    MOV BX, 3        ; 3 rows
ROW:
    MOV CX, 4        ; 4 stars in each row
STAR:
    MOV DL, '*'
    MOV AH, 2
    INT 21h
    LOOP STAR
    MOV DL, 13       ; new line
    INT 21h
    MOV DL, 10
    INT 21h
    DEC BX
    JNZ ROW`,
      lang: "asm",
      callout: { tone: "info", text: "This is the last module before the midterm in Week 8. The midterm covers CSLO 1 and 2: the instructions, the program frame, basic I/O, arithmetic and loops." },
    },
  ],
  visual: {
    kind: "stepper",
    focus: ["registers", "memory"],
    code: `.MODEL SMALL
.STACK 100h
.DATA
NUMS DW 500, 120, 900, 45
MAX  DW 0
.CODE
START:
    MOV AX, @DATA
    MOV DS, AX
    LEA SI, NUMS
    MOV CX, 4
NEXT:
    MOV AX, [SI]
    CMP AX, MAX
    JBE SMALLER
    MOV MAX, AX
SMALLER:
    ADD SI, 2
    LOOP NEXT
    MOV AH, 4Ch
    INT 21h
END START`,
  },
  visualIntro: "This loop finds the largest word in an array. Step through it and watch SI move by 2, CX count down, and `MAX` change only when `JBE` does not jump.",
  walkthrough: {
    title: "Count the passing marks and find the best one",
    intro: "One loop, two `if` statements without an else. For each mark, predict which jumps are taken before you step.",
    filename: "MARKS.ASM",
    code: `.MODEL SMALL
.STACK 100h
.DATA
MARKS  DB 72, 45, 88, 59, 60, 93
N      EQU $ - MARKS
PASSED DB 0
BEST   DB 0
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV CX, N          ; number of marks
    LEA SI, MARKS      ; SI points to the first mark
NEXT:
    MOV AL, [SI]
    CMP AL, 60
    JB  FAILED         ; below 60: do not count
    INC PASSED
FAILED:
    CMP AL, BEST
    JBE SMALLER        ; not better than the best so far
    MOV BEST, AL
SMALLER:
    INC SI             ; next byte
    LOOP NEXT
    MOV DL, PASSED     ; print the count as a digit
    ADD DL, '0'
    MOV AH, 2
    INT 21h
    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN`,
    notes: [
      { lines: [4, 5], text: "Six bytes in a row. `$` is the current offset, so `$ - MARKS` is the length of the array: **6**. Add a mark and N updates itself." },
      { lines: [6, 7], text: "Both results start at 0. Any mark is at least 0, so `BEST` = 0 is a safe start for unsigned values." },
      { lines: [10, 13], text: "Set DS, then load the loop counter and the address of the first mark. Both happen **once**, before the label." },
      { lines: [14, 15], text: "Top of the loop. AL receives the mark that SI points to." },
      { lines: [16, 18], text: "`if (mark >= 60) passed++`. The jump tests the opposite, `JB`, and skips the `INC`. A mark of exactly 60 is not below 60, so it counts." },
      { lines: [19, 22], text: "`if (mark > best) best = mark`. AL still holds the mark, because `CMP` and `INC PASSED` did not change it." },
      { lines: [23, 25], text: "Move to the next byte. `LOOP` subtracts 1 from CX and goes back to `NEXT` until CX is 0." },
      { lines: [26, 29], text: "The count 4 is a number. Adding `'0'` (30h) turns it into the character `'4'` for `INT 21h`. This works for counts up to 9." },
      { lines: [30, 31], text: "Return to DOS." },
    ],
    expect: { output: "4", vars: { PASSED: [4], BEST: [93] }, regs: { CX: 0 } },
    activity: [
      "The mark 60 is in the list. Predict whether it is counted, then replace `JB` with `JBE` and run again.",
      "Add your own mark to the array. Which other line must change?",
      "Move the label `NEXT:` up one line, before `LEA SI, MARKS`. Predict the output, then run it.",
      "Change the program so that it finds the **lowest** mark. Which start value and which jump do you need?",
      "Replace `LOOP NEXT` with `DEC CX` and `JNZ NEXT`. Does the program behave the same?",
    ],
  },
  trace: {
    title: "A loop, one step at a time",
    intro: "Predict AX, BX and CX after each instruction. The final value of AX is a famous sum: what do the first n odd numbers add up to?",
    code: `    MOV CX, 4
    MOV AX, 0
    MOV BX, 1
ODD:
    ADD AX, BX
    ADD BX, 2
    LOOP ODD`,
    watch: ["AX", "BX", "CX"],
  },
  check: {
    question: "AX and BX hold **signed** temperatures. Which jump goes to `COLD` when AX is less than BX, after `CMP AX, BX`?",
    options: ["`JL COLD`", "`JB COLD`", "`JS COLD`", "`JC COLD`"],
    answer: 0,
    explanation: "Less and greater are the signed jumps. `JB` and `JC` treat the values as unsigned, so −5 (FFFBh) would look larger than 10. `JS` alone fails when the subtraction overflows.",
    proof: { code: "    MOV DX, 0\n    MOV AX, -5\n    MOV BX, 10\n    CMP AX, BX\n    JB  WRONG\n    JL  COLD\n    JMP FIN\nWRONG:\n    MOV DX, 9\n    JMP FIN\nCOLD:\n    MOV DX, 1\nFIN: NOP", expect: { regs: { DX: 1 } } },
  },
  labs: [
    {
      id: "asm-07-lab1",
      filename: "GRADE.ASM",
      title: "Turn a mark into a letter grade",
      scenario: `\`MARK\` holds an unsigned mark from 0 to 100. Store the letter in \`LETTER\` and print it.

| Mark | Letter |
| --- | --- |
| 90–100 | A |
| 80–89 | B |
| 70–79 | C |
| 60–69 | D |
| 0–59 | F |

This is an \`if / else if\` chain.`,
      tasks: [
        "Load `MARK` into AL and assume the best grade: DL = `'A'`.",
        "Compare with 90, 80, 70 and 60 in order. Leave the chain as soon as the grade is known.",
        "Store DL in `LETTER`.",
        "Print the letter with `INT 21h`, AH = 2.",
      ],
      hints: [
        "Start with `MOV DL, 'A'`, then `CMP AL, 90` and `JAE STORE`. If the jump is not taken, load the next letter.",
        "`MOV` does not change the flags or AL, so you can compare the same AL again and again.",
      ],
      starterCode: `.MODEL SMALL
.STACK 100h
.DATA
MARK   DB 85
LETTER DB '?'
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV AL, MARK
    MOV DL, 'A'        ; assume the best grade

    ; your code here: the chain of comparisons

STORE:
    MOV LETTER, DL
    MOV AH, 2
    INT 21h
    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN
`,
      solutionCode: `.MODEL SMALL
.STACK 100h
.DATA
MARK   DB 85
LETTER DB '?'
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV AL, MARK
    MOV DL, 'A'        ; assume the best grade
    CMP AL, 90
    JAE STORE
    MOV DL, 'B'
    CMP AL, 80
    JAE STORE
    MOV DL, 'C'
    CMP AL, 70
    JAE STORE
    MOV DL, 'D'
    CMP AL, 60
    JAE STORE
    MOV DL, 'F'
STORE:
    MOV LETTER, DL
    MOV AH, 2
    INT 21h
    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN
`,
      tests: [
        { name: "85 is a B", output: "B", vars: { LETTER: [66] } },
        { name: "90 is an A (lower edge)", set: { MARK: [90] }, output: "A" },
        { name: "89 is a B (upper edge)", set: { MARK: [89] }, output: "B" },
        { name: "70 is a C", set: { MARK: [70] }, output: "C" },
        { name: "60 is a D", set: { MARK: [60] }, output: "D" },
        { name: "59 is an F", set: { MARK: [59] }, output: "F" },
        { name: "0 is an F", set: { MARK: [0] }, output: "F", vars: { LETTER: [70] } },
      ],
      mustUse: [{ pattern: "CMP", message: "Compare the mark with CMP" }],
    },
    {
      id: "asm-07-lab2",
      filename: "TEMPS.ASM",
      title: "Statistics of signed temperatures",
      scenario: `\`TEMPS\` holds up to 8 **signed** bytes, and \`LEN\` says how many of them are valid. Find the lowest value, the highest value and how many readings are below zero.

If \`LEN\` is 0, all three results must stay 0. The sensor may have sent nothing.`,
      tasks: [
        "Load `LEN` into CX and skip everything when it is 0.",
        "Use the first element as the start value of both `LOWEST` and `HIGHEST`.",
        "Loop through the array. Update `LOWEST` and `HIGHEST` with **signed** jumps.",
        "Add 1 to `FROSTY` for each value below 0.",
      ],
      hints: [
        "`JCXZ` jumps when CX is 0. Put it right after loading CX.",
        "Do not start `HIGHEST` at 0. If all readings are negative, 0 would win, although it is not in the array.",
        "`CMP AL, 0` followed by `JGE` skips the values that are not negative.",
      ],
      starterCode: `.MODEL SMALL
.STACK 100h
.DATA
TEMPS   DB 12, -3, 25, -10, 0, 7, 31, -1
LEN     DW 8
LOWEST  DB 0
HIGHEST DB 0
FROSTY  DB 0
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV CX, LEN
    LEA SI, TEMPS

    ; your code here

FINISH:
    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN
`,
      solutionCode: `.MODEL SMALL
.STACK 100h
.DATA
TEMPS   DB 12, -3, 25, -10, 0, 7, 31, -1
LEN     DW 8
LOWEST  DB 0
HIGHEST DB 0
FROSTY  DB 0
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV CX, LEN
    LEA SI, TEMPS
    JCXZ FINISH        ; nothing to do
    MOV AL, [SI]       ; first value: lowest and highest so far
    MOV LOWEST, AL
    MOV HIGHEST, AL
NEXT:
    MOV AL, [SI]
    CMP AL, LOWEST
    JGE NOT_LOWER
    MOV LOWEST, AL
NOT_LOWER:
    CMP AL, HIGHEST
    JLE NOT_HIGHER
    MOV HIGHEST, AL
NOT_HIGHER:
    CMP AL, 0
    JGE NOT_COLD
    INC FROSTY
NOT_COLD:
    INC SI
    LOOP NEXT
FINISH:
    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN
`,
      tests: [
        { name: "Sample data: lowest −10, highest 31, 3 below zero", vars: { LOWEST: [246], HIGHEST: [31], FROSTY: [3] } },
        { name: "All values negative", set: { TEMPS: [-5, -20, -1], LEN: [3] }, vars: { LOWEST: [236], HIGHEST: [255], FROSTY: [3] } },
        { name: "All values positive", set: { TEMPS: [9, 4, 100, 30], LEN: [4] }, vars: { LOWEST: [4], HIGHEST: [100], FROSTY: [0] } },
        { name: "One reading", set: { TEMPS: [-128], LEN: [1] }, vars: { LOWEST: [128], HIGHEST: [128], FROSTY: [1] } },
        { name: "No readings: the results stay 0", set: { LEN: [0] }, vars: { LOWEST: [0], HIGHEST: [0], FROSTY: [0] } },
      ],
      mustUse: [{ pattern: "LOOP", message: "Repeat with the LOOP instruction" }],
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "Which jump is taken right after this code?",
      code: "MOV AL, 0F0h\nCMP AL, 10h",
      lang: "asm",
      options: ["`JB`", "`JG`", "`JE`", "`JL`"],
      answer: 3,
      explanation: "Signed, F0h is −16, and −16 < 16, so `JL` jumps. Unsigned, 240 is **above** 16, so `JB` does not.",
      proof: { code: "    MOV DX, 0\n    MOV AL, 0F0h\n    CMP AL, 10h\n    JB  BAD\n    JG  BAD\n    JE  BAD\n    JL  GOOD\nBAD:\n    MOV DX, 9\n    JMP FIN\nGOOD:\n    MOV DX, 1\nFIN: NOP", expect: { regs: { DX: 1 } } },
    },
    {
      kind: "mcq",
      prompt: "CX is 0 when the program reaches a normal loop that ends with `LOOP NEXT`. How many times does the body run?",
      options: ["0 times", "65536 times", "1 time", "255 times"],
      answer: 1,
      explanation: "The body runs, then `LOOP` changes CX from 0 to FFFFh, which is not 0. The loop continues until CX has gone through all 65536 values. `JCXZ` before the loop prevents this.",
      proof: { code: "    MOV CX, 0\n    MOV AX, 0\n    MOV BX, 0\nNEXT:\n    ADD AX, 1\n    ADC BX, 0\n    LOOP NEXT", expect: { regs: { AX: 0, BX: 1 } } },
    },
    {
      kind: "mcq",
      prompt: "What is in AX at the end?",
      code: "    MOV AX, 1\n    MOV CX, 5\nTWICE:\n    ADD AX, AX\n    LOOP TWICE",
      lang: "asm",
      options: ["`0020h`", "`0010h`", "`000Ah`", "`0005h`"],
      answer: 0,
      explanation: "AX doubles five times: 2, 4, 8, 16, 32. 32 = 20h.",
      proof: { code: "    MOV AX, 1\n    MOV CX, 5\nTWICE:\n    ADD AX, AX\n    LOOP TWICE", expect: { regs: { AX: 32, CX: 0 } } },
    },
    {
      kind: "mcq",
      prompt: "TASM reports *Relative jump out of range* for `JE EXIT_ALL`. What is the correct repair?",
      options: ["Use `JZ EXIT_ALL`, because it reaches farther", "Change the line to `LOOP EXIT_ALL`", "Write `JNE STAY`, `JMP EXIT_ALL`, `STAY:`", "Declare the label with `DW`"],
      answer: 2,
      explanation: "All conditional jumps, and `LOOP`, use one signed byte for the distance. `JZ` is the same instruction as `JE`. The inverted jump is short, and `JMP` covers the distance.",
    },
    {
      kind: "tf",
      prompt: "`CMP AX, BX` changes the flags but neither AX nor BX.",
      answer: true,
      explanation: "`CMP` is a `SUB` that does not store its result.",
      proof: { code: "MOV AX, 3\nMOV BX, 5\nCMP AX, BX", expect: { regs: { AX: 3, BX: 5, CF: 1, ZF: 0 } } },
    },
    {
      kind: "short",
      prompt: "Translate `while (x > 0) { sum = sum + x; x = x - 2; }` into assembly, with the signed x in AX and sum in BX. Explain why the test must come before the body.",
      modelAnswer: `\`TOP: CMP AX, 0\`, \`JLE DONE\`, \`ADD BX, AX\`, \`SUB AX, 2\`, \`JMP TOP\`, \`DONE:\`

The condition x > 0 is false when x ≤ 0, so the exit jump is the opposite, \`JLE\`. A while loop may run **zero times**. If x starts at 0 or below, the test at the top skips the body. With the test at the bottom, the body would run once and change sum.`,
      rubric: ["Label at the top and `JMP` back to it (1 point)", "Uses `CMP` with the inverted **signed** jump `JLE` (1 point)", "Correct body in the correct order (1 point)", "Explains that the body may have to run zero times (1 point)"],
      proof: { code: "    MOV AX, 7\n    MOV BX, 0\nTOP:\n    CMP AX, 0\n    JLE DONE\n    ADD BX, AX\n    SUB AX, 2\n    JMP TOP\nDONE: NOP", expect: { regs: { BX: 16, AX: 0xffff } } },
    },
    {
      kind: "trace",
      prompt: "What does this program print?",
      code: `    MOV BL, 1
ROW:
    MOV CL, BL
    MOV CH, 0
SHOW:
    MOV DL, BL
    ADD DL, '0'
    MOV AH, 2
    INT 21h
    LOOP SHOW
    INC BL
    CMP BL, 4
    JB  ROW`,
      lang: "asm",
      answer: "122333",
      explanation: "BL is the row number and also the count for the inner loop. Row 1 prints one 1, row 2 prints two 2s, row 3 prints three 3s. When BL reaches 4, `JB` is not taken. No line breaks are printed.",
    },
    {
      kind: "bugfix",
      prompt: "BL should become 1 when the speed in AL is above 120. For a speed of 200 it stays 0. What is wrong?",
      buggyCode: `    MOV BL, 0
    MOV AL, 200      ; speed, 0-255
    CMP AL, 120
    JG  TOO_FAST
    JMP FINISH
TOO_FAST:
    MOV BL, 1
FINISH:
    NOP`,
      fixedCode: `    MOV BL, 0
    MOV AL, 200      ; speed, 0-255
    CMP AL, 120
    JA  TOO_FAST
    JMP FINISH
TOO_FAST:
    MOV BL, 1
FINISH:
    NOP`,
      lang: "asm",
      options: [
        "`CMP AL, 120` destroys the speed in AL before the jump",
        "`JG` reads 200 as a negative number",
        "The operands of `CMP` must be swapped, because the constant has to come first",
        "`MOV BL, 1` changes the flags",
      ],
      answer: 1,
      explanation: "200 is C8h, which is −56 as a signed byte, and −56 is not greater than 120. Speeds are unsigned, so use `JA`.",
    },
  ],
};

export default lesson;
