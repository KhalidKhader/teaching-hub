import type { AsmLesson } from "../../types/content";

const lesson: AsmLesson = {
  id: "asm-09",
  number: 9,
  title: "Binary to ASCII Conversion",
  subtitle: "Printing numbers in decimal, hexadecimal and binary",
  weeks: "Week 10",
  clos: { official: ["CSLO1", "CSLO2", "CSLO3"], practiced: [] },
  objectives: [
    "Turn a digit from 0 to 9 into the character that shows it.",
    "Split a word into decimal digits by dividing by 10, and print them in the right order.",
    "Print a value in **hexadecimal** (4 bits at a time) and in **binary** (1 bit at a time).",
    "Print signed numbers with a minus sign.",
    "Combine input, calculation and output in one complete program.",
  ],
  concepts: [
    {
      title: "The screen needs characters",
      body: `If BX holds 407 (0197h), you cannot send BX to the screen. \`INT 21h\` prints **characters**, so you must send \`'4'\`, \`'0'\` and \`'7'\`: the bytes 34h, 30h and 37h.

For **one digit** the rule from Module 8 runs backwards: **character = digit + \`'0'\`**.

- It works only for 0 to 9. For 12 it gives 3Ch, the character \`<\`.
- \`ADD DL, '0'\`, \`ADD DL, 30h\` and \`OR DL, 30h\` do the same for a digit.`,
      code: `MOV DL, 7        ; the number 7
ADD DL, '0'      ; the character '7' = 37h
MOV AH, 2
INT 21h          ; prints 7`,
      lang: "asm",
    },
    {
      title: "Dividing by ten peels off the last digit",
      body: `The **remainder** of a division by 10 is the last decimal digit. The **quotient** is the rest of the number. Repeat until the quotient is 0.

| Division | Quotient (AX) | Remainder (DX) |
| --- | --- | --- |
| 407 ÷ 10 | 40 | **7** |
| 40 ÷ 10 | 4 | **0** |
| 4 ÷ 10 | 0, stop | **4** |

The digits come out **in reverse order**: 7, 0, 4. You must store them before printing.

Clear DX before **every** division, because the last remainder is still in it and DX is the upper half of the dividend.`,
      callout: { tone: "tip", text: "Test the quotient at the **bottom** of the loop. Then the number 0 still produces one digit, and the program prints `0` instead of nothing." },
    },
    {
      title: "The stack reverses the digits",
      body: `The **stack** is a storage area where the last value in is the first value out, like a pile of plates. Module 11 covers it fully. Here you need two instructions:

- \`PUSH DX\` puts the word DX on top.
- \`POP DX\` takes the top word off again.

Push the digits as they appear (7, 0, 4) and pop them in the opposite order (4, 0, 7). Count them in CX, so the second loop pops exactly as many as the first one pushed.`,
      code: `    MOV AX, 407
    MOV BX, 10
    MOV CX, 0        ; number of digits
SPLIT:
    MOV DX, 0
    DIV BX           ; DX = last digit
    PUSH DX
    INC CX
    CMP AX, 0
    JNE SPLIT
SHOW:
    POP DX
    ADD DL, '0'
    MOV AH, 2
    INT 21h
    LOOP SHOW        ; prints 407`,
      lang: "asm",
    },
    {
      title: "Filling a buffer from the right",
      body: `The second method needs no stack. Reserve five characters (65535 has five digits) and a \`$\`. Start **at the end** and store each digit one place further to the left. Then print from where you stopped.

- SI starts at the \`$\`. \`DEC SI\` comes before each store.
- At the end SI points to the first digit, so there are no spaces or zeros in front.
- You can keep the text and use it again later, for example in a file or a table.`,
      code: `.MODEL SMALL
.STACK 100h
.DATA
DIGITS DB 5 DUP(' '), '$'
.CODE
START:
    MOV AX, @DATA
    MOV DS, AX
    LEA SI, DIGITS + 5   ; the '$'
    MOV AX, 2027
    MOV BX, 10
NEXT:
    MOV DX, 0
    DIV BX
    ADD DL, '0'
    DEC SI
    MOV [SI], DL
    CMP AX, 0
    JNE NEXT
    MOV DX, SI           ; first digit
    MOV AH, 9
    INT 21h              ; prints 2027
    MOV AH, 4Ch
    INT 21h
END START`,
      lang: "asm",
    },
    {
      title: "Hexadecimal output: four bits per digit",
      body: `Each group of four bits (a **nibble**) is exactly one hexadecimal digit, so no division is needed.

1. Get the nibble: \`SHR\` by 4 for the high one, \`AND 0Fh\` for the low one.
2. Convert 0–9 to \`'0'\`–\`'9'\` by adding 30h.
3. Convert 10–15 to \`'A'\`–\`'F'\` by adding **7 more**, to jump over the gap in the ASCII table.

Start with the high nibble. The digits then appear in the right order at once.`,
      code: `    MOV BL, 0C5h
    MOV DL, BL
    MOV CL, 4
    SHR DL, CL       ; DL = 0Ch, the high nibble
    CMP DL, 9
    JBE IS_DIGIT
    ADD DL, 7        ; A to F
IS_DIGIT:
    ADD DL, '0'      ; DL = 43h = 'C'
    MOV AH, 2
    INT 21h`,
      lang: "asm",
    },
    {
      title: "Binary output: one bit at a time",
      body: `\`SHL BL, 1\` pushes the **leftmost** bit into CF. Print \`'1'\` or \`'0'\` depending on CF, eight times for a byte, sixteen times for a word.

There is a short way without a jump: load \`'0'\` into DL and use \`ADC DL, 0\`. This adds the carry, so DL becomes \`'0'\` or \`'1'\`. \`MOV\` does not change the flags, so it can stand between \`SHL\` and \`ADC\`.`,
      code: `    MOV BL, 0B2h     ; 10110010b
    MOV CX, 8
NEXT_BIT:
    SHL BL, 1        ; top bit goes to CF
    MOV DL, '0'
    ADC DL, 0        ; '0' + CF
    MOV AH, 2
    INT 21h
    LOOP NEXT_BIT    ; prints 10110010`,
      lang: "asm",
    },
    {
      title: "Signed output",
      body: `Print the minus sign yourself, then print the positive value as before.

1. Test the sign: \`CMP AX, 0\` and \`JGE\`.
2. If it is negative, print \`'-'\` and use \`NEG\`.
3. Print the value with the unsigned algorithm.

The interrupt changes registers: function 2 needs AH and DL and returns with AL changed. **Keep the number in another register**, such as BX, while you print the sign.`,
      code: `    MOV BX, -25
    CMP BX, 0
    JGE POSITIVE
    MOV DL, '-'
    MOV AH, 2
    INT 21h          ; AX is overwritten, BX is safe
    NEG BX           ; BX = 25
POSITIVE:
    MOV AX, BX       ; now print AX in decimal`,
      lang: "asm",
      callout: { tone: "info", text: "−32768 has no positive partner in 16 bits: `NEG` leaves 8000h unchanged. Read as **unsigned**, 8000h is 32768, so `DIV` still produces the correct digits." },
    },
    {
      title: "`AAM`: a shortcut for two digits",
      body: `\`AAM\` divides AL by 10 and puts the **quotient in AH** and the **remainder in AL**. For a value from 0 to 99 you get both digits with one instruction, already in the right order.

\`ADD AX, 3030h\` then converts both digits to characters together.

It is ideal for clocks and dates, which always need two digits: 9:05 needs the zero.`,
      code: `MOV AL, 57
AAM              ; AH = 5, AL = 7
ADD AX, 3030h    ; AH = '5', AL = '7'
MOV BX, AX       ; INT 21h will change AX
MOV DL, BH
MOV AH, 2
INT 21h          ; prints 5
MOV DL, BL
INT 21h          ; prints 7`,
      lang: "asm",
    },
  ],
  visual: { kind: "ascii-out" },
  visualIntro: "Enter a number and divide it step by step. Each remainder is pushed on the stack, and then the digits are popped and printed. Try 0, 1000 and 65535.",
  walkthrough: {
    title: "Read two numbers and print their sum",
    intro: "This program joins Modules 8 and 9: characters in, binary arithmetic, characters out. The sample input is 125 and 980. The outer loop reads two numbers, so the input code is written only once.",
    filename: "ADDTWO.ASM",
    input: "125\n980\n",
    code: `.MODEL SMALL
.STACK 100h
.DATA
PROMPT DB 13, 10, 'Number: $'
RESULT DB 13, 10, 'Sum = $'
TEN    DW 10
SUM    DW 0
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV SI, 2          ; numbers still to read
NEXT_NUMBER:
    LEA DX, PROMPT
    MOV AH, 9
    INT 21h
    MOV BX, 0          ; value of this number
NEXT_KEY:
    MOV AH, 1
    INT 21h
    SUB AL, '0'
    CMP AL, 9
    JA  NUMBER_END     ; not a digit
    MOV CL, AL
    MOV CH, 0          ; CX = digit
    MOV AX, BX
    MUL TEN
    ADD AX, CX
    MOV BX, AX         ; value * 10 + digit
    JMP NEXT_KEY
NUMBER_END:
    ADD SUM, BX
    DEC SI
    JNZ NEXT_NUMBER
    LEA DX, RESULT
    MOV AH, 9
    INT 21h
    MOV AX, SUM
    MOV CX, 0          ; digits on the stack
SPLIT:
    MOV DX, 0
    DIV TEN
    PUSH DX            ; last digit
    INC CX
    CMP AX, 0
    JNE SPLIT
SHOW:
    POP DX
    ADD DL, '0'
    MOV AH, 2
    INT 21h
    LOOP SHOW
    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN`,
    notes: [
      { lines: [4, 7], text: "13 and 10 start a new line before each text. `TEN` is used by both `MUL` and `DIV`." },
      { lines: [12, 12], text: "SI counts the numbers. CX and BX are needed inside, so the outer counter gets its own register." },
      { lines: [13, 17], text: "Print the prompt and start a new value at 0." },
      { lines: [18, 23], text: "A shorter digit test. First subtract `'0'`, then compare once. A character **below** `'0'` wraps around to a large unsigned number (Enter: 0Dh − 30h = DDh), so `JA` catches both sides." },
      { lines: [24, 30], text: "The Module 8 step: value = value × 10 + digit. After 125, BX = 007Dh." },
      { lines: [31, 34], text: "Add the finished number to `SUM` and repeat until SI is 0. After both numbers SUM = 125 + 980 = 1105 = 0451h." },
      { lines: [35, 39], text: "Print the result text, load the sum and set the digit counter to 0." },
      { lines: [40, 46], text: "Split the sum. The remainders 5, 0, 1, 1 are pushed in this order. The test at the bottom makes sure that a sum of 0 pushes one digit." },
      { lines: [47, 52], text: "Pop the digits in reverse order, 1, 1, 0, 5, turn each into a character and print it. CX already holds the count, 4, for `LOOP`." },
      { lines: [53, 54], text: "Return to DOS." },
    ],
    expect: { vars: { SUM: [1105] }, contains: "Sum = 1105" },
    activity: [
      "Stop at `JMP NEXT_KEY` during the first number and write BX after each key.",
      "Stop after the `SPLIT` loop. Find the four digits in the stack memory. In which order do they lie?",
      "Enter 40000 and 30000. The program prints 4464. Which instruction loses the carry, and which jump could detect it?",
      "Change one number in the program so that it adds **three** numbers.",
      "Change `ADD SUM, BX` so that the program prints first − second. What must happen when the result is negative?",
    ],
  },
  trace: {
    title: "Printing 305",
    intro: "Predict AX, DX, CX and SP. SP goes down by 2 with each `PUSH` and up by 2 with each `POP`. All values are hexadecimal.",
    code: `    MOV AX, 305
    MOV BX, 10
    MOV CX, 0
SPLIT:
    MOV DX, 0
    DIV BX
    PUSH DX
    INC CX
    CMP AX, 0
    JNE SPLIT
SHOW:
    POP DX
    ADD DL, '0'
    MOV AH, 2
    INT 21h
    LOOP SHOW`,
    watch: ["AX", "DX", "CX", "SP"],
  },
  check: {
    question: "You split 472 with repeated division by 10. Which digit does the **first** division give, and where is it (16-bit divisor)?",
    options: ["4, in AX", "2, in DX", "4, in DX", "7, in AX"],
    answer: 1,
    explanation: "472 ÷ 10 = 47, remainder **2**. The remainder of a 16-bit division is in DX. The digits appear from right to left, which is why the program has to reverse them.",
    proof: { code: "MOV AX, 472\nMOV DX, 0\nMOV BX, 10\nDIV BX", expect: { regs: { AX: 47, DX: 2 } } },
  },
  labs: [
    {
      id: "asm-09-lab1",
      filename: "PRINTINT.ASM",
      title: "Print a signed word",
      scenario: `\`NUM\` holds a **signed** 16-bit number. Print it in decimal exactly as C++ would: a minus sign when needed, no spaces and no leading zeros.

| NUM | Output |
| --- | --- |
| 0 | \`0\` |
| 1500 | \`1500\` |
| −205 | \`-205\` |
| −32768 | \`-32768\` |`,
      tasks: [
        "Load `NUM`. If it is negative, print `'-'` and negate the number.",
        "Split the value into digits by dividing by 10, and push each remainder.",
        "Pop the digits, convert them to characters and print them.",
        "Make sure that 0 prints one zero.",
      ],
      hints: [
        "`INT 21h` changes AX. Keep the number in BX while you print the minus sign.",
        "After the sign is handled, use the **unsigned** `DIV`. This makes −32768 work without a special case.",
        "Set DX to 0 before every `DIV`.",
      ],
      starterCode: `.MODEL SMALL
.STACK 100h
.DATA
NUM DW 1500            ; signed
TEN DW 10
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV BX, NUM

    ; your code here: the sign, then split, then print

    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN
`,
      solutionCode: `.MODEL SMALL
.STACK 100h
.DATA
NUM DW 1500            ; signed
TEN DW 10
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV BX, NUM
    CMP BX, 0
    JGE POSITIVE
    MOV DL, '-'
    MOV AH, 2
    INT 21h
    NEG BX
POSITIVE:
    MOV AX, BX
    MOV CX, 0          ; number of digits
SPLIT:
    MOV DX, 0
    DIV TEN
    PUSH DX
    INC CX
    CMP AX, 0
    JNE SPLIT
SHOW:
    POP DX
    ADD DL, '0'
    MOV AH, 2
    INT 21h
    LOOP SHOW
    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN
`,
      tests: [
        { name: "1500", output: "1500" },
        { name: "0 prints one zero", set: { NUM: [0] }, output: "0" },
        { name: "Zeros inside the number: 1005", set: { NUM: [1005] }, output: "1005" },
        { name: "−205", set: { NUM: [-205] }, output: "-205" },
        { name: "FFFFh is −1", set: { NUM: [65535] }, output: "-1" },
        { name: "Largest value: 32767", set: { NUM: [32767] }, output: "32767" },
        { name: "Smallest value: −32768", set: { NUM: [-32768] }, output: "-32768" },
      ],
      mustUse: [
        { pattern: "DIV", message: "Get the digits by division" },
        { pattern: "NEG", message: "Make the value positive with NEG" },
      ],
    },
    {
      id: "asm-09-lab2",
      filename: "SHOWBYTE.ASM",
      title: "Show a byte in hexadecimal and binary",
      scenario: `Programmers often need to see the bits of a value. Print the byte \`VALUE\` in this format:

\`5Ah = 01011010b\`

Always print two hexadecimal digits (with capital letters) and eight binary digits.`,
      tasks: [
        "Print the high nibble as a hexadecimal digit, then the low nibble.",
        "Print the text `h = `, which is ready in `MIDDLE`.",
        "Print the eight bits, leftmost first, with `SHL` and the carry.",
        "Print the letter `b`.",
      ],
      hints: [
        "`MOV CL, 4` then `SHR DL, CL` leaves the high nibble. `AND DL, 0Fh` leaves the low nibble.",
        "Add 7 before adding `'0'` when the nibble is above 9.",
        "Load `VALUE` into BL again before the binary part, and use CX = 8 with `LOOP`.",
      ],
      starterCode: `.MODEL SMALL
.STACK 100h
.DATA
VALUE  DB 5Ah
MIDDLE DB 'h = $'
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX

    ; your code here: two hexadecimal digits

    LEA DX, MIDDLE
    MOV AH, 9
    INT 21h

    ; your code here: eight bits, then the letter b

    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN
`,
      solutionCode: `.MODEL SMALL
.STACK 100h
.DATA
VALUE  DB 5Ah
MIDDLE DB 'h = $'
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX

    MOV DL, VALUE
    MOV CL, 4
    SHR DL, CL         ; high nibble
    CMP DL, 9
    JBE HIGH_DIGIT
    ADD DL, 7
HIGH_DIGIT:
    ADD DL, '0'
    MOV AH, 2
    INT 21h
    MOV DL, VALUE
    AND DL, 0Fh        ; low nibble
    CMP DL, 9
    JBE LOW_DIGIT
    ADD DL, 7
LOW_DIGIT:
    ADD DL, '0'
    MOV AH, 2
    INT 21h

    LEA DX, MIDDLE
    MOV AH, 9
    INT 21h

    MOV BL, VALUE
    MOV CX, 8
NEXT_BIT:
    SHL BL, 1          ; top bit to CF
    MOV DL, '0'
    ADC DL, 0          ; '0' or '1'
    MOV AH, 2
    INT 21h
    LOOP NEXT_BIT
    MOV DL, 'b'
    MOV AH, 2
    INT 21h

    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN
`,
      tests: [
        { name: "5Ah", output: "5Ah = 01011010b" },
        { name: "00h keeps all its zeros", set: { VALUE: [0] }, output: "00h = 00000000b" },
        { name: "FFh", set: { VALUE: [255] }, output: "FFh = 11111111b" },
        { name: "A9h: a letter and a digit", set: { VALUE: [0xa9] }, output: "A9h = 10101001b" },
        { name: "80h: only the top bit", set: { VALUE: [128] }, output: "80h = 10000000b" },
      ],
      mustUse: [{ pattern: "SHL", message: "Take the bits out with SHL" }],
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "DL holds the nibble 0Bh. Which code turns it into the character `'B'`?",
      options: ["`ADD DL, 30h`", "`ADD DL, 7`", "`ADD DL, 37h`", "`OR DL, 40h`"],
      answer: 2,
      explanation: "0Bh + 30h = 3Bh, which is `;`. Seven more characters must be skipped, so add 37h in total: 0Bh + 37h = 42h = `'B'`. `OR` with 40h gives 4Bh, the letter `K`.",
      proof: { code: "MOV DL, 0Bh\nADD DL, 37h", expect: { regs: { DL: 0x42 } } },
    },
    {
      kind: "mcq",
      prompt: "What is in AX after this code?",
      code: "MOV AL, 83\nAAM\nADD AX, 3030h",
      lang: "asm",
      options: ["`3833h`", "`3338h`", "`0803h`", "`3083h`"],
      answer: 0,
      explanation: "`AAM` puts the tens in AH and the units in AL: AX = 0803h. Adding 3030h turns both into characters: 38h = `'8'` and 33h = `'3'`.",
      proof: { code: "MOV AL, 83\nAAM\nADD AX, 3030h", expect: { regs: { AX: 0x3833 } } },
    },
    {
      kind: "mcq",
      prompt: "How do you get the bits of BL one by one, **leftmost first**, for binary output?",
      options: ["`SHR BL, 1` and read CF", "`AND BL, 1` and read ZF", "`NEG BL` and read SF", "`SHL BL, 1` and read CF"],
      answer: 3,
      explanation: "`SHL` moves the top bit into CF. `SHR` moves out the lowest bit first, so the number would be printed backwards.",
      proof: { code: "MOV BL, 80h\nSHL BL, 1", expect: { regs: { BL: 0, CF: 1 } } },
    },
    {
      kind: "mcq",
      prompt: "The digit loop pushes one word for each decimal digit. How far does SP move while AX = 65535 is split?",
      options: ["5 bytes down", "10 bytes down", "16 bytes down", "It does not move until the first `POP`"],
      answer: 1,
      explanation: "65535 has five digits, and each `PUSH` stores a 2-byte word: 5 × 2 = 10. SP decreases as the stack grows.",
      proof: { code: "    MOV SI, SP\n    MOV AX, 65535\n    MOV BX, 10\nSPLIT:\n    MOV DX, 0\n    DIV BX\n    PUSH DX\n    CMP AX, 0\n    JNE SPLIT\n    SUB SI, SP", expect: { regs: { SI: 10 } } },
    },
    {
      kind: "tf",
      prompt: "With AH = 2 and DL = 12, `INT 21h` prints the two characters `12`.",
      answer: false,
      explanation: "Function 2 prints **one** character, the one with ASCII code 12, which is a control code. To show 12 you must print `'1'` and then `'2'`.",
      proof: { code: "MOV DL, 12\nMOV AH, 2\nINT 21h", expect: { regs: { DL: 12 }, output: "\f" } },
    },
    {
      kind: "short",
      prompt: "Explain why `MOV DX, 0` must be **inside** the digit loop, before every `DIV BX`, and not once before the loop.",
      modelAnswer: `A 16-bit \`DIV\` divides the 32-bit number **DX:AX**. It also stores the remainder in **DX**. So after the first division DX holds the last digit. If it is not cleared, the next dividend is digit × 65536 + AX instead of AX, and the next quotient and digit are wrong. For 407, the second division would compute 7:0028h, which is 458792, instead of 40.`,
      rubric: ["States that the dividend is DX:AX (1 point)", "States that `DIV` leaves the remainder in DX (1 point)", "Concludes that the old remainder becomes the high part of the next dividend (1 point)", "Describes the effect: wrong digits, or gives an example (1 point)"],
      proof: { code: "MOV AX, 407\nMOV DX, 0\nMOV BX, 10\nDIV BX", expect: { regs: { AX: 40, DX: 7 } } },
    },
    {
      kind: "trace",
      prompt: "What does this program print?",
      code: `    MOV AX, 1230
    MOV BX, 10
NEXT:
    MOV DX, 0
    DIV BX
    MOV CX, AX
    ADD DL, '0'
    MOV AH, 2
    INT 21h
    MOV AX, CX
    CMP AX, 0
    JNE NEXT`,
      lang: "asm",
      answer: "0321",
      explanation: "The digits are printed as soon as they appear, without a stack. So the number comes out backwards: 0, 3, 2, 1. CX saves the quotient while `INT 21h` uses AX.",
    },
    {
      kind: "bugfix",
      prompt: "This code prints the number in AX correctly for every value except 0, for which it prints nothing. What is wrong?",
      buggyCode: `    MOV AX, 0
    MOV BX, 10
    MOV CX, 0
SPLIT:
    CMP AX, 0
    JE  READY
    MOV DX, 0
    DIV BX
    PUSH DX
    INC CX
    JMP SPLIT
READY:
    JCXZ FINISH
SHOW:
    POP DX
    ADD DL, '0'
    MOV AH, 2
    INT 21h
    LOOP SHOW
FINISH:
    NOP`,
      fixedCode: `    MOV AX, 0
    MOV BX, 10
    MOV CX, 0
SPLIT:
    MOV DX, 0
    DIV BX
    PUSH DX
    INC CX
    CMP AX, 0
    JNE SPLIT
SHOW:
    POP DX
    ADD DL, '0'
    MOV AH, 2
    INT 21h
    LOOP SHOW
FINISH:
    NOP`,
      lang: "asm",
      options: [
        "0 divided by 10 raises a divide error, so the loop must avoid it",
        "`JCXZ` jumps in the wrong direction and should be `JNZ`",
        "The loop tests AX before the first digit is produced",
        "`ADD DL, '0'` turns the digit 0 into a space",
      ],
      answer: 2,
      explanation: "With the test at the top, AX = 0 leaves the loop at once and no digit is pushed. Moving the test to the bottom produces at least one digit, so 0 prints `0`. Dividing 0 by 10 is perfectly legal.",
    },
  ],
};

export default lesson;
