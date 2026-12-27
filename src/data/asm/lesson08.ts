import type { AsmLesson } from "../../types/content";

const lesson: AsmLesson = {
  id: "asm-08",
  number: 8,
  title: "ASCII to Binary Conversion",
  subtitle: "Turning typed digits into numbers the CPU can calculate with",
  weeks: "Week 9",
  clos: { official: ["CSLO1", "CSLO2", "CSLO3"], practiced: [] },
  objectives: [
    "Explain the difference between the **character** `'7'` (37h) and the **number** 7.",
    "Convert one decimal or hexadecimal digit character to its value.",
    "Build a word from a string of digits with **value = value × 10 + digit**.",
    "Read a number from the keyboard with `INT 21h` functions 01h and 0Ah.",
    "Handle a minus sign, reject invalid characters and detect a number that is too large.",
  ],
  concepts: [
    {
      title: "The keyboard sends characters, not numbers",
      body: `When the user presses the key **7**, your program receives the ASCII code **37h** (55), not 7. Typing 42 gives two bytes: 34h and 32h.

| Characters | Codes (hex) | Useful fact |
| --- | --- | --- |
| \`'0'\` to \`'9'\` | 30–39 | the low half of the byte **is** the digit |
| \`'A'\` to \`'Z'\` | 41–5A | \`'A'\` = 65 |
| \`'a'\` to \`'z'\` | 61–7A | capital letter + 20h |
| Enter | 0D | 13, also called CR |
| \`'-'\` | 2D | the minus sign |

The codes in each group are **consecutive**. That is why simple subtraction can convert them.`,
      callout: { tone: "warn", text: "`'5' + '3'` is 35h + 33h = 68h, which is the letter `'h'`. Convert first, then calculate." },
    },
    {
      title: "One digit: subtract `'0'`",
      body: `\`'7'\` is 7 places after \`'0'\`, so **digit value = character − \`'0'\`**.

- \`SUB AL, '0'\` and \`SUB AL, 30h\` are the same instruction. The first one shows your intention.
- \`AND AL, 0Fh\` gives the same value for the ten digits, because it removes the upper half 3.
- After \`INT 21h\` function 01h, **AH still holds 1**. Clear it before you use the digit as a word.`,
      code: `MOV AH, 1
INT 21h          ; the user presses 7: AL = 37h, AH = 1
SUB AL, '0'      ; AL = 7
MOV AH, 0        ; AX = 0007h`,
      lang: "asm",
    },
    {
      title: "Many digits: multiply by ten, then add",
      body: `Read the number from left to right. Each new digit moves the earlier digits one decimal place to the left.

**value = value × 10 + digit**, starting with value = 0

| Character | Digit | Value before | Value × 10 + digit |
| --- | --- | --- | --- |
| \`'4'\` | 4 | 0 | 0 + 4 = 4 |
| \`'0'\` | 0 | 4 | 40 + 0 = 40 |
| \`'7'\` | 7 | 40 | 400 + 7 = **407** |

You do not need to know the length in advance. When the digits end, the value is complete.`,
      code: `; one step: BX = value, AL = digit character
MOV BX, 40
MOV AL, '7'
SUB AL, '0'
MOV AH, 0
MOV CX, AX       ; CX = digit
MOV AX, 10
MUL BX           ; DX:AX = value * 10
ADD AX, CX
MOV BX, AX       ; BX = 407`,
      lang: "asm",
      callout: { tone: "info", text: "A 16-bit `MUL` overwrites DX, so do not keep anything important there." },
    },
    {
      title: "Reading until the number ends",
      body: `With function 01h you read one key at a time and stop at Enter. A simple and safe rule is to stop at the **first character that is not a digit**. Enter (0Dh) is below \`'0'\`, so it ends the loop too.

1. Read a character.
2. If it is below \`'0'\` or above \`'9'\`, leave the loop.
3. Convert it and update the value.
4. Repeat.

Characters are unsigned, so use \`JB\` and \`JA\`, not \`JL\` and \`JG\`.`,
      code: `NEXT_KEY:
    MOV AH, 1
    INT 21h
    CMP AL, '0'
    JB  DONE         ; Enter, space, minus...
    CMP AL, '9'
    JA  DONE         ; letters
    ; convert AL and update the value here
    JMP NEXT_KEY
DONE:
    NOP`,
      lang: "asm",
    },
    {
      title: "Reading a whole line with function 0Ah",
      body: `Function 0Ah lets the user correct mistakes with Backspace. It fills a **buffer** that you prepare:

| Byte | Contents | Who writes it |
| --- | --- | --- |
| 0 | maximum size, counting Enter | you |
| 1 | number of characters typed, without Enter | DOS |
| 2, 3, … | the characters, then 0Dh | DOS |

The text starts at \`BUF + 2\` and its length is in \`BUF + 1\`, so you can use \`LOOP\` with that count. Check for a count of 0 with \`JCXZ\`: the user may press Enter immediately.`,
      code: `.MODEL SMALL
.STACK 100h
.DATA
BUF DB 6, ?, 6 DUP(?)   ; up to 5 digits + Enter
.CODE
START:
    MOV AX, @DATA
    MOV DS, AX
    LEA DX, BUF
    MOV AH, 0Ah
    INT 21h
    LEA SI, BUF + 2     ; first character
    MOV CL, BUF + 1     ; how many were typed
    MOV CH, 0
    MOV AH, 4Ch
    INT 21h
END START`,
      lang: "asm",
    },
    {
      title: "Hexadecimal digits have a gap",
      body: `In ASCII, seven other characters sit between \`'9'\` (39h) and \`'A'\` (41h). So letters need a different subtraction.

| Character | Subtract | Example |
| --- | --- | --- |
| \`'0'\`–\`'9'\` | 30h | 39h − 30h = 9 |
| \`'A'\`–\`'F'\` | 37h | 41h − 37h = 10 |
| \`'a'\`–\`'f'\` | 57h | 61h − 57h = 10 |

For hexadecimal, value × 16 is a **shift left by 4**, and the new digit fits exactly into the four free bits: \`SHL BX, CL\` with CL = 4, then \`OR BL, AL\`.`,
      code: `    MOV AL, 'C'
    CMP AL, 'A'
    JB  IS_DIGIT
    SUB AL, 7        ; close the gap
IS_DIGIT:
    SUB AL, '0'      ; AL = 0Ch = 12`,
      lang: "asm",
    },
    {
      title: "Negative numbers",
      body: `The minus sign is a character like any other. Remember it, convert the digits as usual, and negate **at the end**.

1. Look at the first character. If it is \`'-'\`, set a flag and move to the next character.
2. Convert the digits to a positive value.
3. If the flag is set, \`NEG\` the value.

A signed word holds −32768 to 32767, so the largest digit string allowed depends on the sign.`,
      code: `    MOV BX, 38       ; the digits "38" already converted
    MOV DL, 1        ; 1 = a minus sign was typed
    CMP DL, 1
    JNE POSITIVE
    NEG BX           ; BX = -38 = 0FFDAh
POSITIVE:
    NOP`,
      lang: "asm",
    },
    {
      title: "Never trust the input",
      body: `Two things can go wrong, and both give a wrong number **without any error message** unless you check.

**Invalid characters.** \`'A' − '0'\` is 17, which is not a digit. Compare with \`'0'\` and \`'9'\` before converting.

**Too large.** An unsigned word ends at 65535. Check both steps:

| Step | Check |
| --- | --- |
| \`MUL\` (value × 10) | \`JC\`: CF = 1 when DX is not 0 |
| \`ADD\` (plus the digit) | \`JC\`: CF = 1 when the sum passed 65535 |

Example: for 65536, the product 6553 × 10 = 65530 still fits, but adding 6 sets CF.`,
      code: `    MOV AX, 6553
    MOV BX, 10
    MUL BX
    JC  TOO_BIG      ; not taken: 65530 fits
    ADD AX, 6
    JC  TOO_BIG      ; taken: 65536 does not fit
    NOP
TOO_BIG:
    MOV CX, 1`,
      lang: "asm",
    },
  ],
  visual: { kind: "ascii-in" },
  visualIntro: "Type a number and process it one character at a time. Watch the ASCII code become a digit, and the value grow with × 10 + digit. Then try 65536 and a letter.",
  walkthrough: {
    title: "Read a decimal number from the keyboard",
    intro: "The program reads digits until the user presses Enter and stores the number in `NUM`. The sample input is 1234. Watch BX: it holds the value so far.",
    filename: "READNUM.ASM",
    input: "1234\n",
    code: `.MODEL SMALL
.STACK 100h
.DATA
PROMPT DB 'Number: $'
NUM    DW 0
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    LEA DX, PROMPT
    MOV AH, 9
    INT 21h
    MOV BX, 0          ; value so far
READ_KEY:
    MOV AH, 1
    INT 21h            ; AL = character
    CMP AL, '0'
    JB  DONE           ; Enter also ends here
    CMP AL, '9'
    JA  DONE
    SUB AL, '0'        ; character to digit
    MOV AH, 0          ; AX = digit
    MOV CX, AX         ; save the digit
    MOV AX, 10
    MUL BX             ; DX:AX = value * 10
    ADD AX, CX         ; + digit
    MOV BX, AX         ; new value
    JMP READ_KEY
DONE:
    MOV NUM, BX
    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN`,
    notes: [
      { lines: [4, 5], text: "The prompt ends with `$` for function 9. The result is a **word**, so it can hold 0 to 65535." },
      { lines: [8, 12], text: "Set DS, then print the prompt." },
      { lines: [13, 13], text: "The value starts at 0. BX is a good place for it, because neither `INT 21h` function 1 nor `MUL` changes BX." },
      { lines: [14, 16], text: "Read one key with echo. For the first key, AL = 31h, the character `'1'`." },
      { lines: [17, 20], text: "Any character outside `'0'`–`'9'` ends the number. Enter is 0Dh, which is below 30h, so `JB` catches it." },
      { lines: [21, 23], text: "31h − 30h = 1. AH still holds the function number 1, so it must be cleared before AX is used as a word. The digit moves to CX because the multiplication needs AX." },
      { lines: [24, 25], text: "`MUL` takes no constant, so 10 goes into AX and BX is the operand. The product is in DX:AX. This version ignores DX, so it only works up to 65535." },
      { lines: [26, 28], text: "Add the digit, keep the new value in BX and read the next key. BX goes 1, 12, 123, 1234 (0001h, 000Ch, 007Bh, 04D2h)." },
      { lines: [29, 32], text: "Store the finished number and return to DOS." },
    ],
    expect: { vars: { NUM: [1234] }, contains: "Number: 1234" },
    activity: [
      "Run with 1234 and write down BX each time the program reaches `JMP READ_KEY`.",
      "Type only Enter. What is in `NUM`, and is that acceptable?",
      "Type 70000. `NUM` becomes 4464. Explain this number with the formula 70000 − 65536.",
      "Add two `JC` checks so that a number above 65535 sets `NUM` to 0.",
      "Remove `MOV AH, 0` and run again with 1234. Why is the error so large?",
    ],
  },
  trace: {
    title: "From the text 407 to the number 407",
    intro: "The three characters are in memory. Predict AX and BX after each instruction, in hexadecimal. BX holds the value so far, and SI points to the next character.",
    code: `.MODEL SMALL
.STACK 100h
.DATA
TEXT DB '407'
TEN  DW 10
.CODE
START:
    MOV AX, @DATA
    MOV DS, AX
    MOV SI, 0
    MOV BX, 0
    MOV CX, 3
NEXT:
    MOV AL, TEXT[SI]
    SUB AL, '0'
    MOV AH, 0
    XCHG AX, BX
    MUL TEN
    ADD BX, AX
    INC SI
    LOOP NEXT
    MOV AH, 4Ch
    INT 21h
END START`,
    watch: ["AX", "BX", "SI", "CX"],
  },
  check: {
    question: "BX holds the value 25, and the next character is `'6'`. What must BX hold after this character is processed?",
    options: ["31", "79", "256", "304"],
    answer: 2,
    explanation: "25 × 10 + 6 = **256**. The answer 304 comes from adding the code 54 of `'6'` instead of the digit 6. The answer 31 forgets the multiplication.",
    proof: { code: "MOV BX, 25\nMOV AL, '6'\nSUB AL, '0'\nMOV AH, 0\nMOV CX, AX\nMOV AX, 10\nMUL BX\nADD AX, CX\nMOV BX, AX", expect: { regs: { BX: 256 } } },
  },
  labs: [
    {
      id: "asm-08-lab1",
      filename: "PARSE.ASM",
      title: "Convert a string and check it",
      scenario: `\`TEXT\` holds a decimal number as characters, ended by \`$\`. Convert it to an unsigned word in \`NUM\`, and report in \`VALID\` whether the text was a correct number.

| TEXT | NUM | VALID |
| --- | --- | --- |
| \`4096$\` | 4096 | 1 |
| \`12a$\` | 0 | 0 |
| \`65536$\` | 0 | 0 |

There is always at least one character before the \`$\`.`,
      tasks: [
        "Walk through `TEXT` with SI until you reach `'$'`.",
        "Reject any character that is not a digit.",
        "Update the value with × 10 + digit, and reject numbers above 65535.",
        "On success store the value in `NUM` and 1 in `VALID`. On an error leave both at 0.",
      ],
      hints: [
        "Test for `'$'` first. Its code is 24h, below `'0'`, so the digit check would treat it as an error.",
        "Use `JC` right after `MUL` and again right after `ADD`.",
        "Keep the value in BX and store it in `NUM` only at the end. Then the error path has nothing to clean up.",
      ],
      starterCode: `.MODEL SMALL
.STACK 100h
.DATA
TEXT  DB '4096$', 0, 0
TEN   DW 10
NUM   DW 0
VALID DB 0
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    LEA SI, TEXT
    MOV BX, 0          ; value so far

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
TEXT  DB '4096$', 0, 0
TEN   DW 10
NUM   DW 0
VALID DB 0
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    LEA SI, TEXT
    MOV BX, 0          ; value so far
NEXT:
    MOV CL, [SI]
    CMP CL, '$'
    JE  GOOD           ; end of the text
    CMP CL, '0'
    JB  FINISH         ; not a digit
    CMP CL, '9'
    JA  FINISH
    SUB CL, '0'
    MOV CH, 0          ; CX = digit
    MOV AX, BX
    MUL TEN            ; AX = value * 10
    JC  FINISH         ; too large
    ADD AX, CX
    JC  FINISH         ; too large
    MOV BX, AX
    INC SI
    JMP NEXT
GOOD:
    MOV NUM, BX
    MOV VALID, 1
FINISH:
    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN
`,
      tests: [
        { name: "4096 is converted", vars: { NUM: [4096], VALID: [1] } },
        { name: "0 is a valid number", set: { TEXT: [0x30, 0x24] }, vars: { NUM: [0], VALID: [1] } },
        { name: "65535 is the largest value", set: { TEXT: [0x36, 0x35, 0x35, 0x33, 0x35, 0x24] }, vars: { NUM: [65535], VALID: [1] } },
        { name: "65536 is rejected", set: { TEXT: [0x36, 0x35, 0x35, 0x33, 0x36, 0x24] }, vars: { NUM: [0], VALID: [0] } },
        { name: "99999 is rejected", set: { TEXT: [0x39, 0x39, 0x39, 0x39, 0x39, 0x24] }, vars: { NUM: [0], VALID: [0] } },
        { name: "12a is rejected", set: { TEXT: [0x31, 0x32, 0x61, 0x24] }, vars: { NUM: [0], VALID: [0] } },
      ],
      mustUse: [{ pattern: "MUL", message: "Multiply the value by 10" }],
    },
    {
      id: "asm-08-lab2",
      filename: "HEXIN.ASM",
      title: "Read a hexadecimal number",
      scenario: `Read a hexadecimal number of up to four digits from the keyboard and store it in \`NUM\`. Capital and small letters must both work: \`1F4\` and \`1f4\` both give 500.

Input ends at the first character that is not a hexadecimal digit. Normally that is Enter.`,
      tasks: [
        "Read characters with function 01h.",
        "Convert `0`–`9`, `A`–`F` and `a`–`f` to a value from 0 to 15.",
        "Update the value: shift it left by 4 bits and put the new digit in the low 4 bits.",
        "Stop at any other character and store the value in `NUM`.",
      ],
      hints: [
        "Handle the digits first. Then `AND AL, 0DFh` turns a small letter into a capital, so one check covers both.",
        "After `AND`, test for `'A'` to `'F'` and subtract 37h.",
        "`MOV CL, 4` then `SHL BX, CL` makes room for the digit. `OR BL, AL` inserts it.",
      ],
      starterCode: `.MODEL SMALL
.STACK 100h
.DATA
PROMPT DB 'Hex: $'
NUM    DW 0
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    LEA DX, PROMPT
    MOV AH, 9
    INT 21h
    MOV BX, 0          ; value so far

READ_KEY:
    MOV AH, 1
    INT 21h

    ; your code here: convert AL, update BX, repeat

STORE:
    MOV NUM, BX
    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN
`,
      solutionCode: `.MODEL SMALL
.STACK 100h
.DATA
PROMPT DB 'Hex: $'
NUM    DW 0
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    LEA DX, PROMPT
    MOV AH, 9
    INT 21h
    MOV BX, 0          ; value so far

READ_KEY:
    MOV AH, 1
    INT 21h
    CMP AL, '0'
    JB  STORE
    CMP AL, '9'
    JA  LETTER
    SUB AL, '0'        ; '0'..'9' to 0..9
    JMP INSERT
LETTER:
    AND AL, 0DFh       ; small letter to capital
    CMP AL, 'A'
    JB  STORE
    CMP AL, 'F'
    JA  STORE
    SUB AL, 37h        ; 'A'..'F' to 10..15
INSERT:
    MOV CL, 4
    SHL BX, CL         ; value * 16
    OR  BL, AL         ; new digit in the low 4 bits
    JMP READ_KEY

STORE:
    MOV NUM, BX
    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN
`,
      tests: [
        { name: "1F4 gives 500", input: "1F4\n", vars: { NUM: [500] } },
        { name: "Small letters: ffff gives 65535", input: "ffff\n", vars: { NUM: [65535] } },
        { name: "Mixed letters: aB9c", input: "aB9c\n", vars: { NUM: [0xab9c] } },
        { name: "0 gives 0", input: "0\n", vars: { NUM: [0] } },
        { name: "Stops at a letter after F: 2G", input: "2G", vars: { NUM: [2] } },
      ],
      mustUse: [{ pattern: "SHL", message: "Make room for each digit with SHL" }],
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "The user presses the key **7** and the program reads it with function 01h. What is in AL?",
      options: ["`07h`", "`55h`", "`70h`", "`37h`"],
      answer: 3,
      explanation: "AL holds the ASCII code of the character: 30h + 7 = **37h**, which is 55 in **decimal**. The number 7 appears only after `SUB AL, '0'`.",
      proof: { code: "MOV AH, 1\nINT 21h", input: "7", expect: { regs: { AL: 0x37 } } },
    },
    {
      kind: "mcq",
      prompt: "Which subtraction turns the character `'C'` into the value 12?",
      options: ["`SUB AL, 37h`", "`SUB AL, 30h`", "`SUB AL, 41h`", "`SUB AL, 57h`"],
      answer: 0,
      explanation: "`'C'` is 43h, and 43h − 37h = 0Ch = 12. Subtracting 30h gives 13h, because of the seven characters between `'9'` and `'A'`. 57h is for small letters.",
      proof: { code: "MOV AL, 'C'\nSUB AL, 37h", expect: { regs: { AL: 12 } } },
    },
    {
      kind: "mcq",
      prompt: "The program computes value × 10 with `MUL`, and the value is an unsigned word. Which test detects that the product no longer fits in AX?",
      options: ["`JS` right after `MUL`", "`JC` right after `MUL`", "`JZ` right after `MUL`", "`CMP AX, 65535` and then `JA`"],
      answer: 1,
      explanation: "`MUL` sets CF = 1 when the upper half, DX, is not 0. The last option can never jump, because no 16-bit value is above 65535. SF and ZF are undefined after `MUL`.",
      proof: { code: "MOV AX, 7000\nMOV BX, 10\nMUL BX", expect: { regs: { CF: 1, DX: 1 } } },
    },
    {
      kind: "mcq",
      prompt: "`BUF` was filled by `INT 21h` function 0Ah. Where is the **first character** that the user typed?",
      options: ["`BUF`", "`BUF + 1`", "`BUF + 2`", "At the offset stored in AL"],
      answer: 2,
      explanation: "Byte 0 is the maximum size and byte 1 is the number of characters typed. The text starts at byte 2.",
      proof: { code: ".MODEL SMALL\n.STACK 100h\n.DATA\nBUF DB 6, ?, 6 DUP(?)\n.CODE\nSTART:\nMOV AX, @DATA\nMOV DS, AX\nLEA DX, BUF\nMOV AH, 0Ah\nINT 21h\nMOV BL, BUF + 1\nMOV BH, BUF + 2\nMOV AH, 4Ch\nINT 21h\nEND START", input: "85\n", expect: { regs: { BL: 2, BH: 0x38 } } },
    },
    {
      kind: "tf",
      prompt: "The codes of `'a'` and `'A'` differ in exactly one bit.",
      answer: true,
      explanation: "61h and 41h differ only in bit 5, which has the value 20h. The same holds for every letter, so `AND AL, 0DFh` converts to a capital.",
      proof: { code: "MOV AL, 'a'\nXOR AL, 'A'", expect: { regs: { AL: 0x20 } } },
    },
    {
      kind: "short",
      prompt: "A student reads two keys, stores them in BH and BL, and expects BX = 42 after typing 4 and 2. Which value does BX hold, and what must the program do to get 42?",
      modelAnswer: `BX holds the two ASCII codes: BH = 34h and BL = 32h, so **BX = 3432h**. The program must convert each character to a digit by subtracting \`'0'\`, giving 4 and 2, and then combine them by place value: 4 × 10 + 2 = 42 = 002Ah.`,
      rubric: ["Gives BX = 3432h, or states that BX holds the two ASCII codes (1 point)", "Subtracts `'0'` (30h) from each character (1 point)", "Multiplies the first digit by 10 (1 point)", "Adds the second digit and gets 42 (1 point)"],
      proof: { code: "MOV AH, 1\nINT 21h\nMOV BH, AL\nINT 21h\nMOV BL, AL", input: "42", expect: { regs: { BX: 0x3432 } } },
    },
    {
      kind: "trace",
      prompt: "The user types `-38` and Enter. Give the final value of BX and DL in hexadecimal.",
      code: `    MOV BX, 0
    MOV DL, 0
NEXT:
    MOV AH, 1
    INT 21h
    CMP AL, '-'
    JNE DIGIT
    INC DL
    JMP NEXT
DIGIT:
    CMP AL, 13
    JE  FINISH
    SUB AL, '0'
    MOV CL, AL
    MOV AL, 10
    MUL BL
    ADD AL, CL
    MOV BL, AL
    JMP NEXT
FINISH:
    CMP DL, 0
    JE  POSITIVE
    NEG BX
POSITIVE:
    NOP`,
      lang: "asm",
      input: "-38\n",
      watch: ["BX", "DL"],
      answer: "BX=FFDAh\nDL=01h",
      explanation: "The minus sign only sets DL = 1. The digits give 3, then 3 × 10 + 8 = 38 = 0026h. `NEG BX` then makes 0 − 0026h = **FFDAh**, which is −38. The 8-bit `MUL BL` is enough because the value stays below 256.",
    },
    {
      kind: "bugfix",
      prompt: "The program should store the digit typed by the user in BX. For the key 5, BX becomes 0105h instead of 0005h. What is wrong?",
      buggyCode: `MOV AH, 1
INT 21h
SUB AL, '0'
MOV BX, AX`,
      fixedCode: `MOV AH, 1
INT 21h
SUB AL, '0'
MOV AH, 0
MOV BX, AX`,
      lang: "asm",
      options: [
        "AH still holds the function number 1",
        "`SUB AL, '0'` borrowed 1 from AH, because the character was too small",
        "BX must be cleared before the `MOV`",
        "Function 01h returns the character in both AL and AH",
      ],
      answer: 0,
      explanation: "`INT 21h` function 01h returns the character in AL and leaves AH = 1. Copying all of AX therefore copies that 1 as well. Clear AH first. An 8-bit `SUB` never borrows from AH.",
    },
  ],
};

export default lesson;
