import type { AsmLesson } from "../../types/content";

const lesson: AsmLesson = {
  id: "asm-06",
  number: 6,
  title: "Arithmetic and Logic Instructions",
  subtitle: "Flags, multiplication and division, bit masks, shifts and 32-bit sums",
  weeks: "Week 6",
  clos: { official: ["CSLO1", "CSLO2", "CSLO3"], practiced: [] },
  objectives: [
    "Predict **CF, ZF, SF and OF** after an addition or subtraction, and tell carry from overflow.",
    "Add and subtract **32-bit values** with `ADC` and `SBB`.",
    "Multiply and divide with `MUL`, `IMUL`, `DIV` and `IDIV`, and prepare the dividend correctly.",
    "Clear, set, flip and test chosen bits with `AND`, `OR`, `XOR` and `TEST`.",
    "Use `SHL`, `SHR`, `SAR` and `ROL` to move bits and to multiply or divide by powers of two.",
  ],
  concepts: [
    {
      title: "Every result leaves a report: the flags",
      body: `After \`ADD\`, \`SUB\`, \`AND\` and similar instructions, the CPU records facts about the **result** in single bits of the FLAGS register.

| Flag | Is 1 when | Useful for |
| --- | --- | --- |
| **ZF** Zero | the result is 0 | equal or not equal |
| **SF** Sign | the top bit of the result is 1 | negative (signed) |
| **CF** Carry | the **unsigned** result did not fit | 0–255 or 0–65535 numbers |
| **OF** Overflow | the **signed** result did not fit | −128..127 or −32768..32767 numbers |

- \`MOV\`, \`XCHG\`, \`LEA\` and \`NOT\` change **no** flags.
- \`INC\` and \`DEC\` change ZF, SF and OF, but **leave CF alone**.`,
      callout: { tone: "tip", text: "Always ask about the size. `ADD AL, 1` reports on 8 bits, even though AL is part of AX." },
    },
    {
      title: "Carry is not overflow",
      body: `The CPU adds bits. It does not know whether you mean signed or unsigned numbers, so it reports **both** answers.

| 8-bit sum | Result | Unsigned view | Signed view | CF | OF |
| --- | --- | --- | --- | --- | --- |
| 50 + 60 | 6Eh | 110, correct | 110, correct | 0 | 0 |
| 200 + 100 | 2Ch | 44, **wrong** | −56 + 100 = 44, correct | 1 | 0 |
| 100 + 100 | C8h | 200, correct | −56, **wrong** | 0 | 1 |
| 80h + 80h | 00h | 0, **wrong** | −128 + −128 = 0, **wrong** | 1 | 1 |

**You** choose which flag to look at. Overflow can only happen when two numbers with the **same sign** give a result with the **opposite sign**.`,
      code: `MOV AL, 100
ADD AL, 100      ; AL = 0C8h: CF = 0, OF = 1
MOV BL, 200
ADD BL, 100      ; BL = 2Ch:  CF = 1, OF = 0`,
      lang: "asm",
    },
    {
      title: "Numbers wider than a register: `ADC` and `SBB`",
      body: `A 32-bit number needs two words. Add the **low** words first, then the **high** words **plus the carry**, exactly as you carry a digit on paper.

- \`ADC a, b\` computes a + b + CF.
- \`SBB a, b\` computes a − b − CF. Here CF is the *borrow*.
- \`NEG a\` computes 0 − a, which changes the sign.

The common notation **DX:AX** means one 32-bit number with DX as its high half. No instruction that changes CF may come between the two additions.`,
      code: `; 0001FFFFh + 00000002h = 00020001h
MOV AX, 0FFFFh   ; low word
MOV DX, 1        ; high word
ADD AX, 2        ; AX = 0001h, CF = 1
ADC DX, 0        ; DX = 1 + 0 + 1 = 2`,
      lang: "asm",
    },
    {
      title: "Multiplication: `MUL` and `IMUL`",
      body: `The product of two 8-bit numbers can need 16 bits, and the product of two 16-bit numbers can need 32. The accumulator is always one of the factors, so you write only the other one.

| Operand | Computes | Result in |
| --- | --- | --- |
| 8-bit | AL × operand | **AX** |
| 16-bit | AX × operand | **DX:AX** |

- \`MUL\` is for unsigned numbers, \`IMUL\` for signed.
- The operand is a register or a variable, **never a constant**: \`MUL 10\` is an error.
- After \`MUL\`, CF = OF = 1 means the upper half is not zero: the product did not fit in the lower half.`,
      code: `MOV AL, 25
MOV BL, 12
MUL BL           ; AX = 300 = 012Ch, CF = 1
MOV AX, 1000
MOV CX, 100
MUL CX           ; DX:AX = 100000 = 0001:86A0h`,
      lang: "asm",
      callout: { tone: "warn", text: "A 16-bit `MUL` always overwrites **DX**, even when the product is small. Save DX first if you need it." },
    },
    {
      title: "Division: prepare the dividend first",
      body: `Division runs the other way: the dividend is **twice as wide** as the divisor.

| Divisor | Dividend | Quotient | Remainder |
| --- | --- | --- | --- |
| 8-bit | AX | AL | AH |
| 16-bit | DX:AX | AX | DX |

So the upper half must hold something sensible **before** you divide:

| Kind | 8-bit divisor | 16-bit divisor |
| --- | --- | --- |
| Unsigned \`DIV\` | \`MOV AH, 0\` | \`MOV DX, 0\` |
| Signed \`IDIV\` | \`CBW\` copies the sign of AL into AH | \`CWD\` copies the sign of AX into DX |

If the divisor is 0, or the quotient does not fit in AL (or AX), the CPU raises **INT 0**. DOS prints a divide error and stops your program.`,
      code: `MOV AX, 100
MOV DX, 0        ; dividend = 0000:0064h
MOV BX, 7
DIV BX           ; AX = 14, DX = 2
MOV AX, -100
CWD              ; DX = 0FFFFh, the sign of AX
IDIV BX          ; AX = -14, DX = -2`,
      lang: "asm",
    },
    {
      title: "Logic with a mask",
      body: `A **mask** is a constant that selects bits. Write it in binary so the selection is visible.

| Goal | Instruction | Rule |
| --- | --- | --- |
| **Clear** bits | \`AND AL, 11110000b\` | 0 in the mask clears, 1 keeps |
| **Set** bits | \`OR AL, 00000001b\` | 1 in the mask sets, 0 keeps |
| **Flip** bits | \`XOR AL, 10000000b\` | 1 in the mask flips, 0 keeps |
| **Test** bits | \`TEST AL, 1\` | like \`AND\`, but only the flags change |

- \`NOT AL\` flips all eight bits.
- \`XOR AX, AX\` is a common way to write AX = 0.
- \`TEST AL, 1\` gives ZF = 1 when AL is **even**.
- \`AND\`, \`OR\`, \`XOR\` and \`TEST\` always set CF and OF to 0.`,
      code: `MOV AL, 01101101b
AND AL, 11110000b   ; AL = 01100000b
OR  AL, 00000011b   ; AL = 01100011b
XOR AL, 11111111b   ; AL = 10011100b, same as NOT AL
TEST AL, 1          ; ZF = 1: AL is even`,
      lang: "asm",
    },
    {
      title: "Shifts and rotates",
      body: `A shift moves every bit one place. The bit that falls out goes to **CF**.

| Instruction | Moves | Fills with | Same as |
| --- | --- | --- | --- |
| \`SHL\` | left | 0 | × 2 |
| \`SHR\` | right | 0 | unsigned ÷ 2 |
| \`SAR\` | right | a copy of the sign bit | signed ÷ 2, rounded down |
| \`ROL\` / \`ROR\` | left / right | the bit that fell out | nothing is lost |

On the 8086 the count is **1 or CL**. To shift by 4, first write \`MOV CL, 4\`.

Shifting by n multiplies or divides by 2ⁿ, and it is much faster than \`MUL\` or \`DIV\`.`,
      code: `MOV AX, 5
MOV CL, 3
SHL AX, CL       ; AX = 5 * 8 = 40
MOV BL, -20
SAR BL, 1        ; BL = -10
MOV DL, 0A5h
MOV CL, 4
ROL DL, CL       ; DL = 5Ah: the two halves are swapped`,
      lang: "asm",
      callout: { tone: "info", text: "For negative odd numbers `SAR` and `IDIV` differ. −7 shifted right gives −4 (rounded down), but −7 ÷ 2 with `IDIV` gives −3 (rounded toward zero)." },
    },
  ],
  visual: { kind: "flags" },
  visualIntro: "Pick two numbers and an operation, and watch the bits and the four flags. Find a sum with CF = 1 and OF = 0, then one with CF = 0 and OF = 1.",
  walkthrough: {
    title: "An invoice with a 10% discount",
    intro: "A complete calculation: multiply, divide, subtract, and test one bit. Before each `MUL` and `DIV`, say aloud which registers hold the input and which will hold the result.",
    filename: "INVOICE.ASM",
    code: `.MODEL SMALL
.STACK 100h
.DATA
PRICE    DW 250
QTY      DB 12
TEN      DW 10
TOTAL    DW ?
DISCOUNT DW ?
NET      DW ?
ODD      DB ?          ; 1 if NET is odd
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV AL, QTY
    MOV AH, 0          ; AX = quantity
    MUL PRICE          ; DX:AX = quantity * price
    MOV TOTAL, AX
    MOV DX, 0          ; dividend = 0:TOTAL
    DIV TEN            ; AX = total / 10
    MOV DISCOUNT, AX
    MOV BX, TOTAL
    SUB BX, AX         ; BX = total - discount
    MOV NET, BX
    AND BL, 1          ; keep only bit 0
    MOV ODD, BL
    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN`,
    notes: [
      { lines: [4, 10], text: "`PRICE` is a word and `QTY` is a byte. `TEN` exists because `DIV 10` is illegal: the divisor must be a register or a variable." },
      { lines: [13, 14], text: "DS must point to the data segment before any variable is used." },
      { lines: [15, 16], text: "The quantity is a byte, but the multiplication will be 16-bit. AL is loaded and AH is cleared, so AX = 000Ch. This is right for an **unsigned** byte. A signed byte would need `CBW`." },
      { lines: [17, 18], text: "`PRICE` is a word, so the CPU computes AX × PRICE into **DX:AX**. 12 × 250 = 3000 = 0BB8h fits in AX, so DX = 0 and CF = 0." },
      { lines: [19, 21], text: "DX is the upper half of the dividend, so it must be 0 here. AX = 3000 ÷ 10 = 300 is the discount, and DX receives the remainder 0." },
      { lines: [22, 24], text: "3000 − 300 = **2700** = 0A8Ch goes to `NET`." },
      { lines: [25, 26], text: "Bit 0 of a number is 1 exactly when the number is odd. The mask 1 clears the other seven bits. 2700 is even, so `ODD` = 0." },
      { lines: [27, 28], text: "Return to DOS." },
    ],
    expect: { vars: { TOTAL: [3000], DISCOUNT: [300], NET: [2700], ODD: [0] } },
    activity: [
      "Step to the `MUL` line. Which registers will change? Predict DX and AX, then step.",
      "Change `PRICE` to 6000. The total is 72000. What do DX, AX and CF show after `MUL`, and why is `TOTAL` wrong?",
      "Delete `MOV DX, 0` with `PRICE` = 6000 and run. The discount becomes 7200. Why is that the right value this time?",
      "Replace the division by 10 with a division by 8 that uses `SHR`. What do you have to put in CL?",
      "Change the mask so that `ODD` holds the last **two** bits of `NET`. Which question do these bits answer?",
    ],
  },
  trace: {
    title: "Follow the flags",
    intro: "Predict AL and the four flags after each instruction. For `ADD` and `SUB`, decide CF by reading the numbers as unsigned and OF by reading them as signed.",
    code: `MOV AL, 7Fh
ADD AL, 1
ADD AL, 80h
SUB AL, 1
NEG AL
SHL AL, 1
AND AL, 0Dh
XOR AL, 80h`,
    watch: ["AL", "CF", "ZF", "SF", "OF"],
  },
  check: {
    question: "BX holds an unsigned number. Which pair of instructions makes `DIV BX` divide the 16-bit value in AX correctly?",
    options: ["`CBW` then `DIV BX`", "`MOV AH, 0` then `DIV BX`", "`MOV BX, 0` then `DIV BX`", "`MOV DX, 0` then `DIV BX`"],
    answer: 3,
    explanation: "With a 16-bit divisor, the dividend is **DX:AX**. An unsigned value in AX is extended to 32 bits by clearing DX. `MOV AH, 0` would destroy half of the number.",
    proof: { code: "MOV DX, 5\nMOV AX, 5000\nMOV BX, 70\nMOV DX, 0\nDIV BX", expect: { regs: { AX: 71, DX: 30 } } },
  },
  labs: [
    {
      id: "asm-06-lab1",
      filename: "TEMP.ASM",
      title: "Celsius to Fahrenheit, below zero too",
      scenario: `A weather station stores the temperature as a **signed byte** in \`CELSIUS\`. Convert it with

**F = C × 9 ÷ 5 + 32**

and store the result as a signed word in \`FAHR\`. The division drops the fraction (it rounds toward zero, as \`IDIV\` does).

| CELSIUS | C × 9 | ÷ 5 | FAHR |
| --- | --- | --- | --- |
| 37 | 333 | 66 | 98 |
| −40 | −360 | −72 | −40 |`,
      tasks: [
        "Multiply `CELSIUS` by 9 with a **signed** multiplication. The product is in AX.",
        "Extend the product to 32 bits, keeping its sign.",
        "Divide by 5 with a **signed** 16-bit division.",
        "Add 32 and store the result in `FAHR`.",
      ],
      hints: [
        "`IMUL` needs a register or a variable. Put 9 in BL first.",
        "The product can be as large as 127 × 9 = 1143, and 1143 ÷ 5 = 228 does not fit in a signed byte. Use a 16-bit divisor.",
        "`CWD` copies the sign of AX into all bits of DX.",
      ],
      starterCode: `.MODEL SMALL
.STACK 100h
.DATA
CELSIUS DB 37          ; signed byte
FAHR    DW 0           ; signed word
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV AL, CELSIUS

    ; your code here: * 9, then / 5, then + 32, then store in FAHR

    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN
`,
      solutionCode: `.MODEL SMALL
.STACK 100h
.DATA
CELSIUS DB 37          ; signed byte
FAHR    DW 0           ; signed word
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV AL, CELSIUS
    MOV BL, 9
    IMUL BL            ; AX = C * 9, signed
    CWD                ; DX:AX = C * 9
    MOV BX, 5
    IDIV BX            ; AX = C * 9 / 5
    ADD AX, 32
    MOV FAHR, AX
    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN
`,
      tests: [
        { name: "37 °C is 98 °F", vars: { FAHR: [98] } },
        { name: "0 °C is 32 °F", set: { CELSIUS: [0] }, vars: { FAHR: [32] } },
        { name: "−40 °C is −40 °F", set: { CELSIUS: [-40] }, vars: { FAHR: [0x10000 - 40] } },
        { name: "−1 °C is 31 °F", set: { CELSIUS: [-1] }, vars: { FAHR: [31] } },
        { name: "127 °C is 260 °F", set: { CELSIUS: [127] }, vars: { FAHR: [260] } },
        { name: "−128 °C is −198 °F", set: { CELSIUS: [-128] }, vars: { FAHR: [0x10000 - 198] } },
      ],
      mustUse: [
        { pattern: "IMUL", message: "Use the signed multiplication IMUL" },
        { pattern: "IDIV", message: "Use the signed division IDIV" },
      ],
    },
    {
      id: "asm-06-lab2",
      filename: "DATE.ASM",
      title: "Pack a date into 16 bits",
      scenario: `DOS stores a file date in **one word**:

| Bits | 15–9 | 8–5 | 4–0 |
| --- | --- | --- | --- |
| Field | year − 1980 | month | day |

Pack \`YEAR\`, \`MONTH\` and \`DAY\` into \`PACKED\`. Then unpack the month again from \`PACKED\` to prove that it survived. 15 February 2027 becomes **5E4Fh**.`,
      tasks: [
        "Compute `YEAR` − 1980 and shift it left by 9 places.",
        "Shift the month left by 5 places and combine it with the year.",
        "Combine the day and store the word in `PACKED`.",
        "Take the month back out of `PACKED` with a shift and a mask, and store it in `MONTH2`.",
      ],
      hints: [
        "The shift count goes in CL: `MOV CL, 9`, then `SHL AX, CL`.",
        "Load a byte into the low half of a word register and clear the high half before shifting it.",
        "Combine fields with `OR`. To extract the month, shift right by 5 and keep 4 bits with the mask 0Fh.",
      ],
      starterCode: `.MODEL SMALL
.STACK 100h
.DATA
YEAR   DW 2027
MONTH  DB 2
DAY    DB 15
PACKED DW 0
MONTH2 DB 0
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV AX, YEAR
    SUB AX, 1980       ; 7-bit year

    ; your code here

    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN
`,
      solutionCode: `.MODEL SMALL
.STACK 100h
.DATA
YEAR   DW 2027
MONTH  DB 2
DAY    DB 15
PACKED DW 0
MONTH2 DB 0
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV AX, YEAR
    SUB AX, 1980       ; 7-bit year
    MOV CL, 9
    SHL AX, CL         ; year in bits 15-9
    MOV BL, MONTH
    MOV BH, 0
    MOV CL, 5
    SHL BX, CL         ; month in bits 8-5
    OR  AX, BX
    OR  AL, DAY        ; day in bits 4-0
    MOV PACKED, AX
    SHR AX, CL         ; month in bits 3-0
    AND AL, 0Fh        ; remove the year bits
    MOV MONTH2, AL
    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN
`,
      tests: [
        { name: "15 Feb 2027 packs to 5E4Fh", vars: { PACKED: [0x5e4f] } },
        { name: "The month is recovered", vars: { MONTH2: [2] } },
        { name: "1 Jan 1980 packs to 0021h", set: { YEAR: [1980], MONTH: [1], DAY: [1] }, vars: { PACKED: [0x21], MONTH2: [1] } },
        { name: "31 Dec 2107 packs to FF9Fh", set: { YEAR: [2107], MONTH: [12], DAY: [31] }, vars: { PACKED: [0xff9f], MONTH2: [12] } },
      ],
      mustUse: [
        { pattern: "SHL", message: "Move the fields into place with SHL" },
        { pattern: "AND", message: "Extract the month with an AND mask" },
      ],
      forbidden: [{ pattern: "MUL", message: "Use shifts here, not multiplication" }],
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "What are the flags after this code?",
      code: "MOV AL, 200\nADD AL, 100",
      lang: "asm",
      options: ["CF = 1 and OF = 0", "CF = 0 and OF = 1", "CF = 1 and OF = 1", "CF = 0 and OF = 0, because 300 fits in AX"],
      answer: 0,
      explanation: "Unsigned, 300 is larger than 255, so CF = 1. Signed, the sum is −56 + 100 = 44, which fits, so OF = 0. The addition uses 8 bits only and never reaches AH.",
      proof: { code: "MOV AL, 200\nADD AL, 100", expect: { regs: { AL: 0x2c, CF: 1, OF: 0 } } },
    },
    {
      kind: "mcq",
      prompt: "Which instruction clears the **low four bits** of AL and keeps the others?",
      options: ["`OR AL, 0Fh`", "`XOR AL, 0Fh`", "`AND AL, 0F0h`", "`AND AL, 0Fh`"],
      answer: 2,
      explanation: "In an `AND` mask, 0 clears and 1 keeps. 0F0h = 11110000b. The mask 0Fh would do the opposite and keep only the low four bits.",
      proof: { code: "MOV AL, 5Bh\nAND AL, 0F0h", expect: { regs: { AL: 0x50 } } },
    },
    {
      kind: "mcq",
      prompt: "Where is the result of `MUL BX`?",
      options: ["In BX", "In AX only", "In AX, with the carry in CX", "In DX (high word) and AX (low word)"],
      answer: 3,
      explanation: "BX is 16-bit, so the product has 32 bits: DX:AX. An 8-bit operand would put the product in AX.",
      proof: { code: "MOV AX, 4000h\nMOV BX, 8\nMUL BX", expect: { regs: { DX: 2, AX: 0, BX: 8 } } },
    },
    {
      kind: "mcq",
      prompt: "AL holds −8. What does AL hold after `SAR AL, 1`?",
      options: ["−16", "−4", "124", "4"],
      answer: 1,
      explanation: "−8 is F8h = 11111000b. `SAR` copies the sign bit in from the left: 11111100b = FCh = **−4**. `SHR` would insert a 0 and give 7Ch = 124.",
      proof: { code: "MOV AL, -8\nSAR AL, 1", expect: { regs: { AL: 0xfc } } },
    },
    {
      kind: "tf",
      prompt: "`INC AL` sets the Carry Flag when AL goes from 0FFh to 00h.",
      answer: false,
      explanation: "`INC` and `DEC` never change CF. Here ZF becomes 1. Use `ADD AL, 1` when you need the carry.",
      proof: { code: "CLC\nMOV AL, 0FFh\nINC AL", expect: { regs: { AL: 0, ZF: 1, CF: 0 } } },
    },
    {
      kind: "short",
      prompt: "The code `MOV AX, 1000` / `MOV BL, 3` / `DIV BL` stops with a divide error, although the divisor is not 0. Explain why and give a corrected version.",
      modelAnswer: `With an 8-bit divisor the quotient must fit in **AL**. Here 1000 ÷ 3 = 333, which is larger than 255, so the CPU raises INT 0. Use a 16-bit division: the quotient then goes to AX.

\`MOV AX, 1000\`, \`MOV DX, 0\`, \`MOV BX, 3\`, \`DIV BX\` gives AX = 333 and DX = 1.`,
      rubric: ["States that an 8-bit division stores the quotient in AL (1 point)", "Notes that 333 is larger than 255 (1 point)", "Switches to a 16-bit divisor (1 point)", "Clears DX before the division (1 point)"],
      proof: { code: "MOV AX, 1000\nMOV DX, 0\nMOV BX, 3\nDIV BX", expect: { regs: { AX: 333, DX: 1 } } },
    },
    {
      kind: "trace",
      prompt: "Give the final value of each register and flag. Write registers in hexadecimal.",
      code: `MOV AX, 0FFF0h
MOV DX, 2
ADD AX, 20h
ADC DX, 5
MOV CL, 2
SHL DL, CL
XOR AL, AL`,
      lang: "asm",
      watch: ["AX", "DX", "CF", "ZF"],
      answer: "AX=0000h\nDX=0020h\nCF=0\nZF=1",
      explanation: "FFF0h + 20h = 10010h, so AX = 0010h and CF = 1. `ADC` gives DX = 2 + 5 + 1 = 8. Shifting left by 2 makes DL = 32 = 20h. `XOR AL, AL` clears AL, sets ZF and always clears CF.",
    },
    {
      kind: "bugfix",
      prompt: "This code adds two 32-bit numbers, 0001FFFFh + 00010001h. The result should be 00030000h, but DX:AX holds 0002:0000. What is wrong?",
      buggyCode: `MOV AX, 0FFFFh   ; low word of A
MOV DX, 1        ; high word of A
ADD AX, 1        ; low word of B
ADD DX, 1        ; high word of B`,
      fixedCode: `MOV AX, 0FFFFh   ; low word of A
MOV DX, 1        ; high word of A
ADD AX, 1        ; low word of B
ADC DX, 1        ; high word of B plus carry`,
      lang: "asm",
      options: [
        "The high words must be added before the low words",
        "DX cannot be used in an addition",
        "The carry from the low words is lost",
        "The low word should be added with `INC`, which is the only instruction that keeps the carry",
      ],
      answer: 2,
      explanation: "FFFFh + 1 sets CF = 1. A plain `ADD` ignores that carry. `ADC DX, 1` computes 1 + 1 + 1 = 3, which gives 0003:0000h.",
    },
  ],
};

export default lesson;
