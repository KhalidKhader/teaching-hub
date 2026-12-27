import type { AsmLesson } from "../../types/content";

const lesson: AsmLesson = {
  id: "asm-05",
  number: 5,
  title: "Basic Input and Output",
  subtitle: "Prompts, single keys, whole lines, and the difference between '7' and 7",
  weeks: "Week 5",
  clos: { official: ["CSLO1", "CSLO2", "CSLO3"], practiced: [] },
  objectives: [
    "Choose between functions **01h**, **07h** and **08h** to read a key with or without echo.",
    "Convert a digit character to its value and back with `'0'`.",
    "Convert a letter between lower case and upper case.",
    "Define the buffer for function **0Ah** and explain each of its parts.",
    "Print a typed line back by placing `$` at its end.",
  ],
  concepts: [
    {
      title: "Three ways to read a key",
      body: `All three functions wait for one key and return its character code in **AL**.

| AH | Shows the key? | Ctrl-C ends the program? | Typical use |
| --- | --- | --- | --- |
| \`01h\` | yes (echo) | yes | normal answers |
| \`07h\` | no | no | keys that should stay hidden |
| \`08h\` | no | yes | passwords, "press any key" |

With 07h and 08h **you** decide what appears. For a password, read with 08h and print a star with 02h.`,
      code: `MOV AH, 8        ; read a key, no echo
INT 21h
MOV BL, AL       ; keep the secret key
MOV AH, 2
MOV DL, '*'      ; show a star instead
INT 21h`,
      lang: "asm",
    },
    {
      title: "A good prompt",
      body: `A program that waits silently looks broken. Always tell the user **what** to type, and in what form.

1. Print the prompt with function 09h, without a new line at the end.
2. Read the input.
3. Start the next message with \`13, 10\`.

\`'Enter a digit (0-9): $'\` is better than \`'Enter: $'\`, because the user knows what is accepted.`,
      code: `ASK   DB 'Enter a digit (0-9): $'
OUT1  DB 13, 10, 'You entered: $'`,
      lang: "asm",
      fragment: true,
    },
    {
      title: "Digits: character and value",
      body: `The keyboard and the screen work with **characters**. Arithmetic works with **values**.

| Character | Code | Value |
| --- | --- | --- |
| \`'0'\` | 30h | 0 |
| \`'5'\` | 35h | 5 |
| \`'9'\` | 39h | 9 |

The digit codes are in order, so the difference is always 30h:

- **after input:** \`SUB AL, '0'\` turns \`'5'\` into 5
- **before output:** \`ADD DL, '0'\` turns 5 into \`'5'\`

This works for one digit only. The number 12 needs two characters. Modules 8 and 9 show how to convert longer numbers.`,
      callout: { tone: "warn", text: "Without the conversion, `'3' + '4'` is 33h + 34h = 67h, and the program prints the letter `g`." },
    },
    {
      title: "Changing the case of a letter",
      body: `Every lower-case letter has a code exactly **20h** (32) above its upper-case partner.

| Upper | Code | Lower | Code |
| --- | --- | --- | --- |
| \`A\` | 41h | \`a\` | 61h |
| \`M\` | 4Dh | \`m\` | 6Dh |
| \`Z\` | 5Ah | \`z\` | 7Ah |

- lower → upper: \`SUB AL, 20h\`
- upper → lower: \`ADD AL, 20h\`

The subtraction is correct only if AL really holds a lower-case letter. \`'A' - 20h\` is 21h, which is an exclamation mark. Module 6 shows a safer way that uses \`AND\` and \`OR\`.`,
      code: `MOV AL, 'm'      ; 6Dh
SUB AL, 20h      ; 4Dh = 'M'
MOV DL, AL
MOV AH, 2
INT 21h          ; prints M`,
      lang: "asm",
    },
    {
      title: "Reading a whole line",
      body: `Function **0Ah** reads text until the user presses Enter. It supports Backspace, and it stores the text in a **buffer** that you define. DS:DX must point to the start of the buffer.

\`BUF DB 11, ?, 11 DUP(?)\`

| Position | Filled by | Contents |
| --- | --- | --- |
| \`BUF\` | you | maximum number of characters, **including Enter** |
| \`BUF+1\` | DOS | number typed, **without Enter** |
| \`BUF+2\` … | DOS | the characters, followed by 0Dh |

With a maximum of 11, the user can type 10 characters. DOS refuses more, so the text cannot overflow the buffer. For \`Sara\` and Enter, memory holds \`0B 04 53 61 72 61 0D\`.`,
      callout: { tone: "info", text: "After Enter, the cursor is at the start of the **same** line. Print a line feed before the next message, or the new text will cover the input." },
    },
    {
      title: "Printing the line back",
      body: `The buffer ends with 0Dh, not with \`$\`, so function 09h would not know where to stop. Put a \`$\` after the last character first.

The last character is at \`BUF + 2 + count - 1\`, so the \`$\` goes to **\`BUF + 2 + count\`**. The count is known only while the program runs, so it must be in a register:

1. Copy the count to BL and clear BH. Now BX = count.
2. \`MOV BUF[BX+2], '$'\` writes to the address of BUF, plus BX, plus 2.
3. Print from \`BUF+2\`, not from \`BUF\`.

\`BUF[BX+2]\` is **indexed addressing**. Module 10 explains all its forms. For now, use it as a recipe.`,
      code: `MOV BL, BUF+1         ; how many characters were typed
MOV BH, 0             ; BX = count
MOV BUF[BX+2], '$'    ; end mark for function 09h
MOV AH, 9
LEA DX, BUF+2         ; skip the two header bytes
INT 21h`,
      lang: "asm",
      fragment: true,
    },
    {
      title: "Checking the input",
      body: `Users press wrong keys. A careful program checks before it converts.

A digit is valid if its code is **not below** \`'0'\` and **not above** \`'9'\`. The code on this card uses comparisons and jumps, which you will study in Module 7. Read it now as "if … go to BAD".

Until then, protect your program in two simple ways: write clear prompts, and use function 0Ah, which limits the length for you.`,
      code: `    CMP AL, '0'
    JB  BAD          ; if AL is below '0', go to BAD
    CMP AL, '9'
    JA  BAD          ; if AL is above '9', go to BAD
    SUB AL, '0'      ; safe: AL is a digit
    JMP NEXT
BAD:
    MOV AL, 0        ; use 0 for wrong input
NEXT:
    MOV BL, AL`,
      lang: "asm",
    },
  ],
  visual: {
    kind: "stepper",
    code: `.MODEL SMALL
.STACK 100h
.DATA
BUF   DB 8, ?, 8 DUP(0)
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV AH, 0Ah
    LEA DX, BUF
    INT 21h
    MOV BL, BUF+1
    MOV BH, 0
    MOV BUF[BX+2], '$'
    MOV AH, 2
    MOV DL, 10
    INT 21h
    MOV AH, 9
    LEA DX, BUF+2
    INT 21h
    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN`,
    focus: ["memory", "screen"],
    input: "Noor\n",
  },
  visualIntro: "The text `Noor` and Enter have been typed for you. Watch the bytes of BUF: first DOS fills in the count and the characters, and then the program replaces the 0Dh with a `$`.",
  walkthrough: {
    title: "Greet the user by name",
    intro: "This program reads a whole line and prints it inside a sentence. Type a name of at most ten characters and press Enter.",
    filename: "GREET.ASM",
    code: `.MODEL SMALL
.STACK 100h
.DATA
ASK     DB 'Your name: $'
HELLO   DB 10, 'Hello, $'
BUF     DB 11, ?, 11 DUP(?)
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV AH, 9
    LEA DX, ASK
    INT 21h
    MOV AH, 0Ah
    LEA DX, BUF
    INT 21h
    MOV BL, BUF+1
    MOV BH, 0
    MOV BUF[BX+2], '$'
    MOV AH, 9
    LEA DX, HELLO
    INT 21h
    LEA DX, BUF+2
    INT 21h
    MOV AH, 2
    MOV DL, '!'
    INT 21h
    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN`,
    input: "Lina\n",
    notes: [
      { lines: [4, 5], text: "The prompt and the greeting. HELLO starts with a line feed only, because Enter has already moved the cursor to column 0." },
      { lines: [6, 6], text: "The input buffer: maximum 11, one byte for the count, and 11 bytes for ten characters and Enter." },
      { lines: [9, 13], text: "Set DS, then print the prompt." },
      { lines: [14, 16], text: "Function 0Ah reads the line. DX holds the address of the **start** of the buffer, where the maximum is." },
      { lines: [17, 18], text: "BUF+1 holds the number of characters, 4 for `Lina`. Clearing BH makes BX equal to that number." },
      { lines: [19, 19], text: "Writes `$` at BUF + 4 + 2, over the 0Dh that marks Enter." },
      { lines: [20, 22], text: "Print `Hello, ` on the next line." },
      { lines: [23, 24], text: "Print the typed text. AH is still 9. The text starts at BUF+2, after the two header bytes." },
      { lines: [25, 29], text: "One exclamation mark, and then the exit to DOS." },
    ],
    expect: { contains: "Hello, Lina!", screen: [[0, 0, "Your name: Lina"], [1, 0, "Hello, Lina!"]] },
    activity: [
      "Stop after line 16 and find BUF in memory. Point to the maximum, the count, the letters and the 0Dh.",
      "Type a name with 12 letters. What happens at the eleventh letter?",
      "Remove line 19 and run again. What is printed, and why?",
      "Change line 23 to `LEA DX, BUF`. Which two extra bytes are printed first?",
      "Press Enter without typing anything. Predict BX and the output.",
    ],
  },
  trace: {
    title: "From key to number and back",
    intro: "The user types the key `4`. Predict AL and DL after each instruction, in hexadecimal.",
    code: `MOV AH, 8
INT 21h
SUB AL, '0'
ADD AL, AL
INC AL
MOV DL, AL
ADD DL, '0'
MOV AH, 2
INT 21h`,
    input: "4",
    watch: ["AL", "DL"],
  },
  check: {
    question: "AL holds the **value** 6. Which instruction makes AL ready to be printed as the character `6`?",
    options: ["`SUB AL, '0'`", "`ADD AL, '0'`", "`MOV AL, '0'`", "`ADD AL, 6`"],
    answer: 1,
    explanation: "6 + 30h = 36h, the code of `6`. `SUB` is used in the other direction, after input.",
    proof: { code: "MOV AL, 6\nADD AL, '0'\nMOV DL, AL\nMOV AH, 2\nINT 21h", expect: { output: "6" } },
  },
  labs: [
    {
      id: "asm-05-lab1",
      filename: "ADDDIG.ASM",
      title: "Add two digits",
      scenario: `The program reads two digits and prints their sum. For the keys \`3\` and \`5\`, the screen shows:

- \`First digit: 3\`
- \`Second digit: 5\`
- \`Sum = 8\`

You may assume that the sum is at most 9, so that it fits in one character.`,
      tasks: [
        "Read each digit with function 01h, and convert it to its value.",
        "Store the **value** of the sum, not its character, in the variable `SUM`.",
        "Convert the sum to a character and print it after `Sum = `.",
        "Each line must start in column 0.",
      ],
      hints: ["Keep the first value in a register that DOS does not use here, such as BL.", "The order is: read, `SUB '0'`, add, store, and then `ADD '0'` just before printing.", "If `3` and `5` print the letter `h`, a conversion is missing."],
      starterCode: `; ADDDIG.ASM   read two digits and print their sum
.MODEL SMALL
.STACK 100h
.DATA
ASK1    DB 'First digit: $'
ASK2    DB 13, 10, 'Second digit: $'
ANSWER  DB 13, 10, 'Sum = $'
SUM     DB ?
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX

    MOV AH, 9
    LEA DX, ASK1
    INT 21h
    MOV AH, 1
    INT 21h

    ; your code here: convert and keep the first value

    MOV AH, 9
    LEA DX, ASK2
    INT 21h

    ; your code here: read the second digit, add, store in SUM

    ; your code here: print the answer

    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN
`,
      solutionCode: `; ADDDIG.ASM   read two digits and print their sum
.MODEL SMALL
.STACK 100h
.DATA
ASK1    DB 'First digit: $'
ASK2    DB 13, 10, 'Second digit: $'
ANSWER  DB 13, 10, 'Sum = $'
SUM     DB ?
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX

    MOV AH, 9
    LEA DX, ASK1
    INT 21h
    MOV AH, 1
    INT 21h
    SUB AL, '0'           ; character -> value
    MOV BL, AL            ; keep the first value

    MOV AH, 9
    LEA DX, ASK2
    INT 21h
    MOV AH, 1
    INT 21h
    SUB AL, '0'
    ADD BL, AL
    MOV SUM, BL           ; store the value

    MOV AH, 9
    LEA DX, ANSWER
    INT 21h
    MOV DL, SUM
    ADD DL, '0'           ; value -> character
    MOV AH, 2
    INT 21h

    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN
`,
      tests: [
        { name: "3 + 5 prints 8", input: "35", output: "First digit: 3\nSecond digit: 5\nSum = 8" },
        { name: "SUM holds the value 8, not the character", input: "35", vars: { SUM: [8] } },
        { name: "0 + 0 prints 0", input: "00", output: "First digit: 0\nSecond digit: 0\nSum = 0", vars: { SUM: [0] } },
        { name: "7 + 2 prints 9", input: "72", output: "First digit: 7\nSecond digit: 2\nSum = 9", vars: { SUM: [9] } },
      ],
    },
    {
      id: "asm-05-lab2",
      filename: "TIDY.ASM",
      title: "Capitalize a name and count its letters",
      scenario: `The user types a first name in lower-case letters. The program prints it with a capital first letter, and then prints its length. For \`sami\` the screen shows:

- \`Name: sami\`
- \`Hello, Sami\`
- \`Letters: 4\`

The buffer accepts at most 9 characters, so the length always fits in one digit.`,
      tasks: [
        "Read the name with function 0Ah into `BUF`.",
        "Change the first letter to upper case **inside the buffer**.",
        "Place `$` after the last letter, and print the greeting on a new line.",
        "Print the length from `BUF+1` as a digit, on the third line.",
      ],
      hints: ["The first letter is at `BUF+2`. `SUB BUF+2, 20h` changes it directly in memory.", "Use the recipe with BX to place the `$`.", "The length in BUF+1 is a value. Convert it before printing."],
      starterCode: `; TIDY.ASM   capitalize a name and count its letters
.MODEL SMALL
.STACK 100h
.DATA
ASK     DB 'Name: $'
HELLO   DB 13, 10, 'Hello, $'
COUNT   DB 13, 10, 'Letters: $'
BUF     DB 10, ?, 10 DUP(?)
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX

    MOV AH, 9
    LEA DX, ASK
    INT 21h
    MOV AH, 0Ah
    LEA DX, BUF
    INT 21h

    ; your code here: capital first letter, then '$' after the last letter

    ; your code here: print the greeting

    ; your code here: print the number of letters

    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN
`,
      solutionCode: `; TIDY.ASM   capitalize a name and count its letters
.MODEL SMALL
.STACK 100h
.DATA
ASK     DB 'Name: $'
HELLO   DB 13, 10, 'Hello, $'
COUNT   DB 13, 10, 'Letters: $'
BUF     DB 10, ?, 10 DUP(?)
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX

    MOV AH, 9
    LEA DX, ASK
    INT 21h
    MOV AH, 0Ah
    LEA DX, BUF
    INT 21h

    SUB BUF+2, 20h        ; first letter to upper case
    MOV BL, BUF+1
    MOV BH, 0             ; BX = number of letters
    MOV BUF[BX+2], '$'

    MOV AH, 9
    LEA DX, HELLO
    INT 21h
    LEA DX, BUF+2
    INT 21h

    LEA DX, COUNT
    INT 21h
    MOV DL, BUF+1
    ADD DL, '0'           ; value -> character
    MOV AH, 2
    INT 21h

    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN
`,
      tests: [
        { name: "sami", input: "sami\n", screen: [[0, 0, "Name: sami"], [1, 0, "Hello, Sami "], [2, 0, "Letters: 4"]] },
        { name: "A short name: al", input: "al\n", screen: [[1, 0, "Hello, Al "], [2, 0, "Letters: 2"]] },
        { name: "The longest name: abdulkari", input: "abdulkari\n", screen: [[1, 0, "Hello, Abdulkari "], [2, 0, "Letters: 9"]] },
        { name: "The buffer holds the capital letter", input: "noor\n", contains: "Hello, Noor" },
      ],
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "A program adds the two typed characters `2` and `3` without converting them, and prints the result with function 02h. What appears?",
      options: ["`5`", "`23`", "Nothing, because the sum is not a character", "The letter `e`"],
      answer: 3,
      explanation: "32h + 33h = 65h, and 65h is the code of `e`.",
      proof: { code: "MOV DL, '2'\nADD DL, '3'\nMOV AH, 2\nINT 21h", expect: { output: "e" } },
    },
    {
      kind: "mcq",
      prompt: "Which function reads a key **without** showing it on the screen?",
      options: ["01h", "02h", "08h", "09h"],
      answer: 2,
      explanation: "08h, like 07h, reads without echo. 01h echoes the key, and 02h and 09h are output functions.",
      proof: { code: "MOV AH, 8\nINT 21h\nMOV BL, AL", input: "q", expect: { output: "", regs: { BL: 0x71 } } },
    },
    {
      kind: "mcq",
      prompt: "The buffer is `BUF DB 6, ?, 6 DUP(?)`, and the user types `cat` and Enter. What does `BUF+1` contain?",
      options: ["3", "4", "6", "`'c'`"],
      answer: 0,
      explanation: "DOS stores the number of characters **without** Enter. The maximum 6 is at BUF, and the letter `c` is at BUF+2.",
      proof: {
        code: `.MODEL SMALL
.STACK 100h
.DATA
BUF DB 6, ?, 6 DUP(?)
.CODE
START: MOV AX, @DATA
MOV DS, AX
MOV AH, 0Ah
LEA DX, BUF
INT 21h
MOV BL, BUF+1
MOV BH, BUF+2
MOV AH, 4Ch
INT 21h
END START`,
        input: "cat\n",
        expect: { regs: { BL: 3, BH: 0x63 } },
      },
    },
    {
      kind: "mcq",
      prompt: "AL holds `'r'` (72h). What does AL hold after `SUB AL, 20h`?",
      options: ["The number 18", "The character `R`", "The character `r`, because letters cannot be subtracted", "The character `'2'`"],
      answer: 1,
      explanation: "72h − 20h = 52h, the code of `R`. The two cases of a letter always differ by 20h.",
      proof: { code: "MOV AL, 'r'\nSUB AL, 20h", expect: { regs: { AL: 0x52 } } },
    },
    {
      kind: "tf",
      prompt: "With `BUF DB 6, ?, 6 DUP(?)`, the user can type at most five characters before Enter.",
      answer: true,
      explanation: "The first byte counts the Enter key too, so one of the six places is reserved for 0Dh.",
      proof: {
        code: `.MODEL SMALL
.STACK 100h
.DATA
BUF DB 6, ?, 6 DUP(?)
.CODE
START: MOV AX, @DATA
MOV DS, AX
MOV AH, 0Ah
LEA DX, BUF
INT 21h
MOV AH, 4Ch
INT 21h
END START`,
        input: "abcdefgh\n",
        expect: { vars: { BUF: [6, 5, 0x61, 0x62, 0x63, 0x64, 0x65, 0x0d] } },
      },
    },
    {
      kind: "short",
      prompt: "After function 0Ah has read a line into BUF, a student prints it with function 09h and `LEA DX, BUF`. Explain the two mistakes, and describe the correct steps.",
      modelAnswer: "First, the text does not start at BUF. The first two bytes hold the maximum and the count, so they would be printed as symbols. The address must be `BUF+2`. Second, function 0Ah ends the text with 0Dh, not with `$`, so function 09h would continue past it. The correct steps are: put the count from `BUF+1` in BL and clear BH, write `$` with `MOV BUF[BX+2], '$'`, load DX with `LEA DX, BUF+2`, and call function 09h.",
      rubric: ["The first two bytes are the maximum and the count, not text (1 point)", "Printing must start at BUF+2 (1 point)", "The line ends with 0Dh and function 09h needs `$` (1 point)", "Uses the count to place `$` at BUF + 2 + count (1 point)"],
    },
    {
      kind: "trace",
      prompt: "The user types the keys `a` and `6`. Write exactly what appears on the screen.",
      code: `MOV AH, 8
INT 21h
MOV BL, AL
INT 21h
SUB AL, '0'
MOV CL, AL
MOV AH, 2
MOV DL, BL
SUB DL, 20h
INT 21h
MOV DL, BL
ADD DL, CL
INT 21h
MOV DL, CL
DEC DL
ADD DL, '0'
INT 21h`,
      lang: "asm",
      input: "a6",
      answer: "Ag5",
      explanation: "Function 08h does not echo, so the keys themselves are not shown. `a` − 20h prints `A`. `a` + 6 = 61h + 6 = 67h prints `g`. Finally 6 − 1 = 5 prints `5`.",
    },
    {
      kind: "bugfix",
      prompt: "The program should read a digit from 0 to 4 and print its double. For the key `3` it prints the letter `f`. What is wrong?",
      buggyCode: `MOV AH, 1
INT 21h
ADD AL, AL
MOV DL, AL
MOV AH, 2
INT 21h`,
      fixedCode: `MOV AH, 1
INT 21h
SUB AL, '0'
ADD AL, AL
ADD AL, '0'
MOV DL, AL
MOV AH, 2
INT 21h`,
      lang: "asm",
      options: ["The calculation uses the character code instead of the value", "A register cannot be added to itself", "Function 01h returns the digit in AH", "The result must be printed with function 09h"],
      answer: 0,
      explanation: "The key `3` gives AL = 33h, and 33h + 33h = 66h is the letter `f`. Subtract `'0'` before the calculation and add `'0'` after it.",
    },
  ],
};

export default lesson;
