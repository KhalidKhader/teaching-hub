import type { AsmLesson } from "../../types/content";

const lesson: AsmLesson = {
  id: "asm-03",
  number: 3,
  title: "Simple Programs with INT 21h",
  subtitle: "Asking DOS to print, read a key, and end the program",
  weeks: "Week 3",
  clos: { official: ["CSLO1", "CSLO2"], practiced: ["CSLO3"] },
  objectives: [
    "Explain what `INT n` does and why programs use DOS services instead of driving the screen themselves.",
    "Choose a DOS function with **AH** and pass its data in the correct register.",
    "Print one character with function **02h** and a `$`-terminated string with function **09h**.",
    "Read one key with function **01h** and store it before AL changes.",
    "Start new lines with codes **13** and **10**, and end a program with function **4Ch**.",
  ],
  concepts: [
    {
      title: "What an interrupt is",
      body: `\`INT 21h\` pauses your program, runs a routine that belongs to DOS, and then continues with your next instruction. It works like calling a function from a library.

1. The CPU saves the flags, CS and IP on the stack.
2. It looks up the address of routine number 21h in the **interrupt vector table**, at the start of memory.
3. The routine runs and ends with \`IRET\`, which restores what was saved.

| Interrupt | Belongs to | Used for |
| --- | --- | --- |
| \`INT 21h\` | DOS | keyboard, screen, files, ending a program |
| \`INT 10h\` | BIOS | cursor, colors, graphics (Modules 12 and 13) |
| \`INT 16h\` | BIOS | keyboard |`,
      callout: { tone: "warn", text: "Do not forget the `h`. `INT 21` calls interrupt 21 decimal, which is `15h`, a different service." },
    },
    {
      title: "The calling pattern",
      body: `\`INT 21h\` offers many services, so you must say which one you want. The pattern is always the same:

1. Put the **function number in AH**.
2. Put the data in the registers that the function expects.
3. Execute \`INT 21h\`.
4. Read the result, if there is one.

| AH | Service | Before the call | After the call |
| --- | --- | --- | --- |
| \`01h\` | read a key, with echo | – | AL = character |
| \`02h\` | print one character | DL = character | – |
| \`09h\` | print a string | DS:DX = its address | – |
| \`4Ch\` | end the program | AL = exit code | does not return |

Think of AH as the name of the function, and the other registers as its arguments.`,
      callout: { tone: "tip", text: "These functions may change **AL**. If AL holds something you need, save it in another register or a variable before the next `INT 21h`." },
    },
    {
      title: "Printing one character",
      body: `Function **02h** prints the character whose code is in **DL**.

- The screen shows characters, not numbers. \`MOV DL, 5\` does not print \`5\`. It prints the symbol with code 5.
- To print the digit 5, use \`MOV DL, '5'\` or \`MOV DL, 35h\`. Both lines are the same machine code.
- AH keeps its value after the call, so several characters can be printed without loading it again.`,
      code: `MOV AH, 2        ; function: print a character
MOV DL, 'O'
INT 21h          ; prints O
MOV DL, 'K'
INT 21h          ; prints K, because AH is still 2`,
      lang: "asm",
    },
    {
      title: "Printing a string",
      body: `Function **09h** prints characters from memory until it finds a dollar sign.

- **DX** holds the offset of the first character, and **DS** must hold its segment.
- The string must end with \`'$'\`. The dollar sign itself is not printed.
- If it is missing, DOS keeps printing whatever is next in memory until it meets a \`$\` by chance.

Both \`MOV DX, OFFSET MSG\` and \`LEA DX, MSG\` load the address.`,
      code: `.MODEL SMALL
.STACK 100h
.DATA
MSG  DB 'Welcome to the lab$'
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV AH, 9
    LEA DX, MSG
    INT 21h
    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN`,
      lang: "asm",
      callout: { tone: "info", text: "Because `$` marks the end, function 09h cannot print a dollar sign. Use function 02h with `MOV DL, '$'`." },
    },
    {
      title: "Starting a new line",
      body: `A new line needs **two** control characters:

| Code | Name | Effect |
| --- | --- | --- |
| 13 (\`0Dh\`) | carriage return, CR | cursor moves to column 0 |
| 10 (\`0Ah\`) | line feed, LF | cursor moves down one row |

With LF alone, the text continues one row down but in the **same column**. With CR alone, the next text overwrites the current line.

Put both inside the string, or keep them in a small string of their own.`,
      code: `MSG1  DB 'First line', 13, 10
      DB 'Second line', 13, 10, '$'
NEWL  DB 13, 10, '$'`,
      lang: "asm",
      fragment: true,
    },
    {
      title: "Reading one key",
      body: `Function **01h** waits for a key, shows it on the screen (**echo**), and returns its code in **AL**.

- The result is a **character code**. If the user types \`7\`, then AL = 37h, not 7.
- The Enter key returns 13.
- Move the key out of AL immediately. You will usually need AH and AL again for the next service.`,
      code: `MOV AH, 1        ; function: read a key
INT 21h          ; AL = the character
MOV BL, AL       ; keep it safe
MOV AH, 2
MOV DL, BL       ; print the same character again
INT 21h`,
      lang: "asm",
    },
    {
      title: "Ending the program",
      body: `Function **4Ch** returns control to DOS. The value in AL is the **exit code**: 0 normally means success, and batch files can test it with \`ERRORLEVEL\`.

The CPU does not know where your program ends. If you leave this call out, it continues with the bytes that follow your code and treats them as instructions. The usual result is strange output or a frozen DOS window.

\`MOV AX, 4C00h\` sets AH = 4Ch and AL = 0 with one instruction.`,
      code: `MOV AX, 4C00h    ; AH = 4Ch, AL = 0
INT 21h`,
      lang: "asm",
    },
  ],
  visual: {
    kind: "stepper",
    code: `.MODEL SMALL
.STACK 100h
.DATA
HELLO   DB 'Hi', 13, 10, '$'
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV AH, 9
    LEA DX, HELLO
    INT 21h
    MOV AH, 2
    MOV DL, 'A'
    INT 21h
    INC DL
    INT 21h
    MOV DL, 13
    INT 21h
    MOV DL, '*'
    INT 21h
    MOV AX, 4C00h
    INT 21h
MAIN ENDP
END MAIN`,
    focus: ["screen", "registers"],
  },
  visualIntro: "Step through the program and watch the screen after each `INT 21h`. Before the last star is printed, predict where it will appear: only a carriage return was sent, with no line feed.",
  walkthrough: {
    title: "Ask for a letter and answer",
    intro: "This program prints a question, reads one key and prints a sentence that contains it. Type a letter when the simulator waits for input.",
    filename: "LETTER.ASM",
    code: `.MODEL SMALL
.STACK 100h
.DATA
ASK     DB 'Type a letter: $'
REPLY   DB 13, 10, 'You typed $'
LETTER  DB ?
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV AH, 9
    LEA DX, ASK
    INT 21h
    MOV AH, 1
    INT 21h
    MOV LETTER, AL
    MOV AH, 9
    LEA DX, REPLY
    INT 21h
    MOV AH, 2
    MOV DL, LETTER
    INT 21h
    MOV AX, 4C00h
    INT 21h
MAIN ENDP
END MAIN`,
    input: "k",
    notes: [
      { lines: [1, 3], text: "The frame from Module 2." },
      { lines: [4, 6], text: "Two strings, each ending with `$`, and one byte for the key. `REPLY` begins with 13, 10, so it starts on a new line." },
      { lines: [9, 10], text: "Function 09h reads the string through DS, so DS must be set first." },
      { lines: [11, 13], text: "Print the question. The space before `$` keeps the cursor one column away from the text." },
      { lines: [14, 15], text: "The program waits here. Afterwards AL holds the code of the key, for example 6Bh for `k`." },
      { lines: [16, 16], text: "The key is saved in memory **before** the next call, because that call may change AL." },
      { lines: [17, 19], text: "AH is loaded again, because it held 1. DX receives the address of the second string." },
      { lines: [20, 22], text: "One character: function 02h with the character in DL." },
      { lines: [23, 24], text: "Return to DOS with exit code 0." },
    ],
    expect: { output: "Type a letter: k\nYou typed k", vars: { LETTER: [0x6b] } },
    activity: [
      "Run it once at full speed. Then step through it and name the function number at each `INT 21h`.",
      "Remove line 16 and use `MOV DL, AL` in line 21. What is printed now, and why?",
      "Change `REPLY` so that it starts with 10 only. Where does the text appear?",
      "Delete the `$` at the end of `ASK`. Predict the output before you run it.",
      "Add an exclamation mark after the letter with two more instructions.",
    ],
  },
  trace: {
    title: "Which register does DOS read?",
    intro: "Predict the registers after each instruction, and write down what is printed at every `INT 21h`.",
    code: `MOV AH, 2
MOV DL, 'C'
INT 21h
ADD DL, 2
MOV BL, DL
INT 21h
MOV DL, 39h
INT 21h
MOV DL, BL
DEC DL
INT 21h`,
    watch: ["AH", "DL", "BL"],
  },
  check: {
    question: "The program must print the digit 7. Which lines are correct?",
    options: ["`MOV AH, 2` / `MOV DL, 7` / `INT 21h`", "`MOV AH, 9` / `MOV DL, '7'` / `INT 21h`", "`MOV AH, 2` / `MOV DL, '7'` / `INT 21h`", "`MOV AH, 7` / `MOV DL, 2` / `INT 21h`"],
    answer: 2,
    explanation: "Function 2 prints the character in DL, and the character `7` has code 37h. The number 7 is a control code that makes the PC beep.",
    proof: { code: "MOV AH, 2\nMOV DL, '7'\nINT 21h", expect: { output: "7" } },
  },
  labs: [
    {
      id: "asm-03-lab1",
      filename: "CARD.ASM",
      title: "Print a course card",
      scenario: `Your program must print exactly these four lines:

- \`ASSEMBLY LAB\`
- \`------------\` (12 dashes)
- \`Tool: TASM\`
- \`Fee: $20\`

The last line contains a dollar sign, and function 09h stops at the first dollar sign it meets.`,
      tasks: [
        "Print the first three lines and the text `Fee: ` with function 09h.",
        "Print the dollar sign with function 02h.",
        "Print `20` after it. You may use either function.",
        "Every line must start in column 0.",
        "End the program with exit code 0.",
      ],
      hints: ["One string can hold several lines: put `13, 10` between them.", "`DB '-'` repeated 12 times can be written `DB 12 DUP('-')`.", "After function 09h, load AH again before you use function 02h."],
      starterCode: `; CARD.ASM   print a course card
.MODEL SMALL
.STACK 100h
.DATA
CARD    DB 'ASSEMBLY LAB', 13, 10
        ; your code here: the remaining text
        DB '$'
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX

    MOV AH, 9
    LEA DX, CARD
    INT 21h

    ; your code here: the dollar sign and 20

    MOV AX, 4C00h
    INT 21h
MAIN ENDP
END MAIN
`,
      solutionCode: `; CARD.ASM   print a course card
.MODEL SMALL
.STACK 100h
.DATA
CARD    DB 'ASSEMBLY LAB', 13, 10
        DB 12 DUP('-'), 13, 10
        DB 'Tool: TASM', 13, 10
        DB 'Fee: $'
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX

    MOV AH, 9
    LEA DX, CARD
    INT 21h

    MOV AH, 2
    MOV DL, '$'           ; cannot be printed by function 09h
    INT 21h
    MOV DL, '2'
    INT 21h
    MOV DL, '0'
    INT 21h

    MOV AX, 4C00h
    INT 21h
MAIN ENDP
END MAIN
`,
      tests: [
        { name: "The card is printed exactly", output: "ASSEMBLY LAB\n------------\nTool: TASM\nFee: $20" },
        { name: "Every line starts in column 0", screen: [[0, 0, "ASSEMBLY LAB"], [1, 0, "------------"], [2, 0, "Tool: TASM"], [3, 0, "Fee: $20"]] },
        { name: "The exit code is 0", contains: "Fee: $20", regs: { AH: 0x4c, AL: 0 } },
      ],
    },
    {
      id: "asm-03-lab2",
      filename: "INITIALS.ASM",
      title: "Read two initials",
      scenario: `The program asks for two initials and prints them as a pair. If the user types \`K\` and then \`M\`, the screen shows:

- \`First initial: K\`
- \`Last initial: M\`
- \`Hello, K.M.\``,
      tasks: [
        "Print each prompt and read one key with function 01h.",
        "Store the keys in the variables `FIRST` and `LAST`.",
        "Print `Hello, ` on a new line, then the initials with a full stop after each one.",
        "The text must match the example exactly, including spaces.",
      ],
      hints: ["Save AL immediately after each key is read.", "The echo already shows the key next to the prompt, so do not print it there again.", "Start the second and third strings with `13, 10`."],
      starterCode: `; INITIALS.ASM   read two keys and greet the user
.MODEL SMALL
.STACK 100h
.DATA
ASK1    DB 'First initial: $'
ASK2    DB 13, 10, 'Last initial: $'
HELLO   DB 13, 10, 'Hello, $'
FIRST   DB ?
LAST    DB ?
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX

    MOV AH, 9
    LEA DX, ASK1
    INT 21h

    ; your code here: read FIRST, ask for LAST, read it

    ; your code here: print the greeting

    MOV AX, 4C00h
    INT 21h
MAIN ENDP
END MAIN
`,
      solutionCode: `; INITIALS.ASM   read two keys and greet the user
.MODEL SMALL
.STACK 100h
.DATA
ASK1    DB 'First initial: $'
ASK2    DB 13, 10, 'Last initial: $'
HELLO   DB 13, 10, 'Hello, $'
FIRST   DB ?
LAST    DB ?
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX

    MOV AH, 9
    LEA DX, ASK1
    INT 21h
    MOV AH, 1
    INT 21h
    MOV FIRST, AL         ; save before the next call

    MOV AH, 9
    LEA DX, ASK2
    INT 21h
    MOV AH, 1
    INT 21h
    MOV LAST, AL

    MOV AH, 9
    LEA DX, HELLO
    INT 21h
    MOV AH, 2
    MOV DL, FIRST
    INT 21h
    MOV DL, '.'
    INT 21h
    MOV DL, LAST
    INT 21h
    MOV DL, '.'
    INT 21h

    MOV AX, 4C00h
    INT 21h
MAIN ENDP
END MAIN
`,
      tests: [
        { name: "K and M", input: "KM", output: "First initial: K\nLast initial: M\nHello, K.M." },
        { name: "A and Z", input: "AZ", output: "First initial: A\nLast initial: Z\nHello, A.Z." },
        { name: "The keys are stored in FIRST and LAST", input: "RB", vars: { FIRST: [0x52], LAST: [0x42] } },
      ],
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "Where does function 02h of `INT 21h` expect the character to print?",
      options: ["AL", "DL", "BL", "DS:DX"],
      answer: 1,
      explanation: "Function 02h takes the character in DL. AL is where function 01h **returns** a key, and DS:DX is used by function 09h.",
      proof: { code: "MOV AL, 'x'\nMOV BL, 'y'\nMOV DL, 'z'\nMOV AH, 2\nINT 21h", expect: { output: "z" } },
    },
    {
      kind: "mcq",
      prompt: "The user presses the key `3` while function 01h is waiting. What is in AL afterwards?",
      options: ["`03h`", "`30h`", "`01h`", "`33h`"],
      answer: 3,
      explanation: "AL receives the ASCII code of the character `3`, which is 33h. Module 5 shows how to turn it into the number 3.",
      proof: { code: "MOV AH, 1\nINT 21h", input: "3", expect: { regs: { AL: 0x33 } } },
    },
    {
      kind: "mcq",
      prompt: "A string is defined as `MSG DB 'Cost: $5 only$'`. What does function 09h print?",
      options: ["`Cost: `", "`Cost: $5 only`", "`Cost: $5 only$`", "Nothing, because the string has two `$` signs"],
      answer: 0,
      explanation: "Function 09h stops at the **first** dollar sign and does not print it. The rest of the string is never reached.",
      proof: { code: "ORG 100h\nMOV DX, OFFSET MSG\nMOV AH, 9\nINT 21h\nMOV AH, 2\nMOV DL, '|'\nINT 21h\nRET\nMSG DB 'Cost: $5 only$'", expect: { output: "Cost: |" } },
    },
    {
      kind: "mcq",
      prompt: "Which instruction selects both the exit function and exit code 0?",
      options: ["`MOV AX, 004Ch`", "`MOV AH, 4C00h`", "`MOV AX, 4C00h`", "`MOV AL, 4Ch`"],
      answer: 2,
      explanation: "AH must be 4Ch and AL must be 0, so AX = 4C00h. The first choice puts 4Ch in AL. The second does not assemble, because 4C00h does not fit in AH.",
      proof: { code: "MOV AX, 4C00h", expect: { regs: { AH: 0x4c, AL: 0 } } },
    },
    {
      kind: "tf",
      prompt: "After `INT 21h` returns from function 02h, the program continues with the instruction that follows `INT 21h`.",
      answer: true,
      explanation: "An interrupt saves the return address and `IRET` restores it. Function 4Ch is different: it ends the program and does not return.",
      proof: { code: "MOV AH, 2\nMOV DL, 'a'\nINT 21h\nMOV BX, 7", expect: { output: "a", regs: { BX: 7 } } },
    },
    {
      kind: "short",
      prompt: "A program prints its message correctly, and then a long row of random symbols follows it. Give the most likely cause, explain why the symbols appear, and show the corrected data line for the message `Done`.",
      modelAnswer: "The string does not end with `$`. Function 09h does not know the length of the text. It prints byte after byte until it finds the code of `$` (24h), so it continues past the message into whatever is stored next in memory. Those bytes appear as random symbols. The fix is `MSG DB 'Done$'`, or `MSG DB 'Done', 13, 10, '$'` to add a new line.",
      rubric: ["Names the missing `$` (1 point)", "Function 09h prints until it finds `$` and does not know the length (1 point)", "The symbols are other bytes from memory shown as characters (1 point)", "Gives a correct data line ending in `$` (1 point)"],
    },
    {
      kind: "trace",
      prompt: "Write exactly what this program prints.",
      code: `.MODEL SMALL
.STACK 100h
.DATA
M1  DB 'AB', 13, 10, '$'
M2  DB 'CD$EF$'
.CODE
START:
    MOV AX, @DATA
    MOV DS, AX
    MOV AH, 9
    LEA DX, M1
    INT 21h
    LEA DX, M2
    INC DX
    INT 21h
    MOV AH, 2
    MOV DL, 'X'
    INC DL
    INT 21h
    MOV AH, 4Ch
    INT 21h
END START`,
      lang: "asm",
      answer: "AB\nDY",
      explanation: "M1 prints `AB` and starts a new line. `INC DX` moves the address to the second character of M2, so printing starts at `D` and stops at the first `$`. Then DL = `X` + 1 = `Y`.",
    },
    {
      kind: "bugfix",
      prompt: "The program should read a key and print it on the next line, but it prints a different character. What is wrong?",
      buggyCode: `.MODEL SMALL
.STACK 100h
.DATA
NEWL  DB 13, 10, '$'
.CODE
START:
    MOV AX, @DATA
    MOV DS, AX
    MOV AH, 1
    INT 21h
    MOV AH, 9
    LEA DX, NEWL
    INT 21h
    MOV AH, 2
    MOV DL, AL
    INT 21h
    MOV AH, 4Ch
    INT 21h
END START`,
      fixedCode: `.MODEL SMALL
.STACK 100h
.DATA
NEWL  DB 13, 10, '$'
.CODE
START:
    MOV AX, @DATA
    MOV DS, AX
    MOV AH, 1
    INT 21h
    MOV BL, AL
    MOV AH, 9
    LEA DX, NEWL
    INT 21h
    MOV AH, 2
    MOV DL, BL
    INT 21h
    MOV AH, 4Ch
    INT 21h
END START`,
      lang: "asm",
      options: ["Function 01h returns the key in DL, not in AL", "The string NEWL must not end with `$`", "Function 02h cannot print a key that was typed", "AL changes during the call to function 09h"],
      answer: 3,
      explanation: "The key was only in AL, and DOS functions may use AL for themselves. Copy the key to a register that is safe, such as BL, straight after reading it.",
    },
  ],
};

export default lesson;
