import type { AsmLesson } from "../../types/content";

const lesson: AsmLesson = {
  id: "asm-14",
  number: 14,
  title: "Software Applications",
  subtitle: "String instructions, table lookup, and complete programs built from procedures",
  weeks: "Week 15",
  clos: { official: ["CSLO1", "CSLO2", "CSLO3"], practiced: [] },
  objectives: [
    "Plan a larger program as a **menu loop** with one procedure for each job.",
    "Check user input before you use it.",
    "Copy, fill, compare and search memory with the **string instructions** and `REP`.",
    "Translate values through a table with `XLAT`.",
    "Read **hidden input** and compare it with a stored password.",
    "Review the whole course with a checklist for the final exam.",
  ],
  concepts: [
    {
      title: "Plan before you code",
      body: `A program of 200 lines is easy to write if it is really ten pieces of 20 lines. Start on paper:

1. Write down what the user **sees and types**, with one complete example.
2. List the **data**: messages, buffers, variables and their sizes.
3. Give each job its own **procedure**, and note its inputs, its output and the registers it changes.
4. Write MAIN as a short list of \`CALL\`s.
5. Build and test **one procedure at a time**.

The comment above a procedure is its contract. Anyone who calls it should not need to read the code inside.`,
      code: `; PRINTD:  prints one decimal digit
; Input:   AL = 0 to 9
; Changes: nothing
PRINTD PROC
    PUSH AX
    PUSH DX
    MOV DL, AL
    ADD DL, '0'
    MOV AH, 2
    INT 21h
    POP DX
    POP AX
    RET
PRINTD ENDP`,
      lang: "asm",
      fragment: true,
    },
    {
      title: "The menu loop",
      body: `Most interactive programs have the same skeleton: show the choices, read a key, compare, call a procedure, and repeat.

Any key that matches nothing must have a defined result, usually a short error message and the menu again.`,
      code: `MENU:
    LEA DX, MENUTXT      ; show the choices
    MOV AH, 9
    INT 21h
    MOV AH, 1            ; read one key
    INT 21h
    CMP AL, '1'
    JE  DOADD
    CMP AL, '2'
    JE  DOLIST
    CMP AL, '0'
    JE  DONE
    CALL SHOWERR         ; anything else
    JMP MENU
DOADD:
    CALL ADDITEM
    JMP MENU
DOLIST:
    CALL LISTALL
    JMP MENU`,
      lang: "asm",
      fragment: true,
      callout: { tone: "warn", text: "Conditional jumps on the 8086 reach only −128 to +127 bytes. In a long program, jump over a `JMP`: `JNE SKIP` / `JMP FAR_LABEL` / `SKIP:`." },
    },
    {
      title: "Check every input",
      body: `Users press wrong keys. A program that subtracts '0' without checking turns the letter A into the "digit" 17.

A character is a decimal digit only if it is **not below '0' and not above '9'**. Check the ASCII code first, then convert it. Before a division, also check that the divisor is not zero, because \`DIV\` by zero stops the program.`,
      code: `        MOV AL, '7'      ; the character to check
        CMP AL, '0'
        JB  BAD
        CMP AL, '9'
        JA  BAD
        SUB AL, '0'      ; valid: AL = 7
        JMP OK
BAD:    MOV AL, 0FFh     ; mark an error
OK:     NOP`,
      lang: "asm",
    },
    {
      title: "String instructions",
      body: `These instructions work on one byte and then move the index registers automatically. Each has a word form that ends in W and moves them by 2.

| Instruction | Action | Moves |
| --- | --- | --- |
| \`MOVSB\` | ES:[DI] ← DS:[SI] | SI and DI |
| \`STOSB\` | ES:[DI] ← AL | DI |
| \`LODSB\` | AL ← DS:[SI] | SI |
| \`CMPSB\` | compare DS:[SI] with ES:[DI] | SI and DI |
| \`SCASB\` | compare AL with ES:[DI] | DI |

The **direction flag** chooses the direction. \`CLD\` (DF = 0) moves forward, and \`STD\` (DF = 1) moves backward.

DI is always used with **ES**. If your strings are in the data segment, set ES = DS at the start.`,
      code: `.MODEL SMALL
.STACK 100h
.DATA
SRC   DB 'HELLO'
DEST  DB 5 DUP(?)
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV ES, AX           ; ES = DS
    CLD
    LEA SI, SRC
    LEA DI, DEST
    MOV CX, 5
    REP MOVSB            ; copy 5 bytes
    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN`,
      lang: "asm",
    },
    {
      title: "REP, REPE and REPNE",
      body: `A prefix repeats a string instruction and decreases CX each time.

| Prefix | Continues while | Typical use |
| --- | --- | --- |
| \`REP\` | CX ≠ 0 | \`MOVSB\`, \`STOSB\` |
| \`REPE\` | CX ≠ 0 **and** ZF = 1 | \`CMPSB\`: find the first difference |
| \`REPNE\` | CX ≠ 0 **and** ZF = 0 | \`SCASB\`: find a character |

After \`REPE CMPSB\` or \`REPNE SCASB\`, test **ZF**, not CX. The last pair of bytes can decide the result when CX is already 0.

The index registers have already moved past the last byte. After a successful \`REPNE SCASB\`, the character is at **DI − 1**.`,
      callout: { tone: "warn", text: "If CX is 0 at the start, the instruction does not run and ZF keeps its old value. Check for an empty string first." },
    },
    {
      title: "Table lookup with XLAT",
      body: `\`XLAT\` replaces AL with the byte at **DS:[BX + AL]**. BX holds the address of a table, and AL is the index.

A table replaces long chains of comparisons. To print a hexadecimal digit, you need no test for "above 9": the value 0–15 selects the right character directly.`,
      code: `.MODEL SMALL
.STACK 100h
.DATA
HEXTAB  DB '0123456789ABCDEF'
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    LEA BX, HEXTAB
    MOV AL, 11           ; the value 11
    XLAT                 ; AL = 'B'
    MOV DL, AL
    MOV AH, 2
    INT 21h
    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN`,
      lang: "asm",
    },
    {
      title: "Hidden input",
      body: `\`INT 21h\` with AH = **08h** waits for a key and returns it in AL, but does **not** show it. Print a \`*\` yourself so the user sees that the key was accepted.

Store the characters in a buffer and stop at Enter (13). Always limit the number of stored characters to the size of the buffer. Otherwise a long input overwrites the variables that follow it.`,
      code: `    MOV AH, 08h          ; read without echo
    INT 21h
    CMP AL, 13           ; Enter?
    JE  ENTERED
    MOV [DI], AL         ; keep the character
    INC DI
    MOV DL, '*'          ; show a star instead
    MOV AH, 2
    INT 21h`,
      lang: "asm",
      fragment: true,
      callout: { tone: "info", text: "A password stored as plain text inside a program can be read with any hex viewer. This is an exercise in string comparison, not real security." },
    },
    {
      title: "Final exam checklist",
      body: `You should be able to do each of these without notes:

- Convert between binary, decimal and hexadecimal, and compute a physical address.
- Say what each register and each flag is for.
- Reject illegal instructions: memory to memory, different sizes, a constant into a segment register.
- Write the program frame: \`.MODEL\`, \`.STACK\`, \`.DATA\`, setting DS, and exit with 4Ch.
- Choose between signed (\`JG\`, \`JL\`) and unsigned (\`JA\`, \`JB\`) jumps.
- Trace a loop and give CX and the flags at the end.
- Isolate, set and flip bits with \`AND\`, \`OR\` and \`XOR\`, and multiply with shifts.
- Walk through byte and word arrays with SI.
- Draw the stack after each \`PUSH\`, \`CALL\` and \`RET\`.
- Draw a line in mode 13h and return to text mode.`,
      callout: { tone: "tip", text: "Trace on paper first, then check yourself with the simulator. In the exam, you are the simulator." },
    },
  ],
  visual: {
    kind: "stepper",
    focus: ["memory", "registers"],
    code: `.MODEL SMALL
.STACK 100h
.DATA
SRC   DB 'Exam 14!'
DEST  DB 8 DUP('.')
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV ES, AX
    CLD
    LEA SI, SRC
    LEA DI, DEST
    MOV CX, 8
NEXT:
    LODSB
    CMP AL, 'a'
    JB KEEP
    CMP AL, 'z'
    JA KEEP
    SUB AL, 20h
KEEP:
    STOSB
    LOOP NEXT
    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN`,
  },
  visualIntro: "`LODSB` reads a character, the middle part changes small letters to capitals, and `STOSB` writes the result. Watch SI and DI move together while DEST fills up.",
  walkthrough: {
    title: "A password check",
    intro: "The program reads a hidden password, prints one star for each key, and compares the input with the stored text. It uses hidden input, a buffer limit and `REPE CMPSB`.",
    filename: "LOGIN.ASM",
    code: `.MODEL SMALL
.STACK 100h
.DATA
SECRET  DB 'lab15', 0
SLEN    EQU 5
BUFFER  DB 10 DUP(0)
ASK     DB 'Password: $'
GOOD    DB 13, 10, 'Welcome!$'
WRONG   DB 13, 10, 'Access denied$'
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV ES, AX           ; CMPSB needs ES:DI
    LEA DX, ASK
    MOV AH, 9
    INT 21h
    CALL READPW          ; CX = number of characters

    CMP CX, SLEN         ; same length?
    JNE DENY
    CLD
    LEA SI, SECRET
    LEA DI, BUFFER
    REPE CMPSB           ; compare CX bytes
    JNE DENY
    LEA DX, GOOD
    JMP SHOW
DENY:
    LEA DX, WRONG
SHOW:
    MOV AH, 9
    INT 21h
    MOV AH, 4Ch
    INT 21h
MAIN ENDP

; Reads hidden keys into BUFFER until Enter, at most 10.
; Output: CX = number of keys.  Changes AX, DX, DI.
READPW PROC
    LEA DI, BUFFER
    MOV CX, 0
NEXTKEY:
    MOV AH, 08h          ; no echo
    INT 21h
    CMP AL, 13           ; Enter ends the input
    JE READDONE
    CMP CX, 10           ; buffer full?
    JE NEXTKEY
    MOV [DI], AL
    INC DI
    INC CX
    MOV DL, '*'
    MOV AH, 2
    INT 21h
    JMP NEXTKEY
READDONE:
    RET
READPW ENDP
END MAIN`,
    input: "lab15\r",
    notes: [
      { lines: [4, 6], text: "The stored password, its length, and a buffer for 10 characters. The password needs no `$`, because it is never printed. The extra 0 is only for the online editor: its `REPE CMPSB` compares one byte too many when the strings are equal. A real 8086 does not need it." },
      { lines: [12, 14], text: "DS and ES both point to the data segment. SECRET is read through DS:SI and BUFFER through ES:DI." },
      { lines: [15, 18], text: "Print the prompt and let READPW do the reading. MAIN stays short." },
      { lines: [20, 21], text: "Different lengths can never match. Without this test, the comparison would run for CX bytes only, and the input `lab` would be accepted." },
      { lines: [22, 25], text: "`REPE CMPSB` compares byte by byte and stops at the first difference. CX already holds the length." },
      { lines: [26, 28], text: "ZF = 1 after the last comparison means that all bytes were equal. `JNE` jumps if one was different." },
      { lines: [29, 35], text: "Both paths only choose a message in DX. One piece of code prints it and exits." },
      { lines: [40, 41], text: "DI points to the next free byte, and CX counts the stored characters." },
      { lines: [43, 46], text: "Function 08h returns the key in AL without showing it." },
      { lines: [47, 48], text: "The limit. When the buffer is full, further keys are ignored until Enter." },
      { lines: [49, 55], text: "Store the character, count it and print a star. The order matters: `INT 21h` with AH = 2 may change AL, so AL is stored first." },
    ],
    expect: { output: "Password: *****\nWelcome!" },
    activity: [
      "Run the program with `lab15`, `lab16` and `lab`. For each input, say which jump leads to DENY.",
      "Remove lines 20 and 21 and type `lab`. Explain the result.",
      "Allow three attempts before the program ends. Which register or variable can count them, given that READPW changes CX?",
      "Make Backspace (8) delete the last character. What must change in the buffer, in CX and on the screen?",
      "Accept capital and small letters as equal. Would you change the input or the comparison?",
    ],
  },
  trace: {
    title: "Searching with REPNE SCASB",
    intro: "The program looks for the letter T in the word MIDTERM. When the search stops, where does DI point, and how many characters are left in CX?",
    code: `.MODEL SMALL
.STACK 100h
.DATA
WORD1  DB 'MIDTERM'
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV ES, AX
    CLD
    LEA DI, WORD1
    MOV CX, 7
    MOV AL, 'T'
    REPNE SCASB
    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN`,
    watch: ["AL", "CX", "DI", "ZF"],
  },
  check: {
    question: "BX points to the table `DB 10, 20, 30, 40` and AL = 2. What is in AL after `XLAT`?",
    options: ["2", "20", "30", "12"],
    answer: 2,
    explanation: "AL is the index, counted from 0. The byte at BX + 2 is 30.",
    proof: {
      code: ".MODEL SMALL\n.STACK 100h\n.DATA\nT DB 10, 20, 30, 40\nR DB 0\n.CODE\nSTART: MOV AX, @DATA\nMOV DS, AX\nLEA BX, T\nMOV AL, 2\nXLAT\nMOV R, AL\nMOV AH, 4Ch\nINT 21h\nEND START",
      expect: { vars: { R: [30] } },
    },
  },
  labs: [
    {
      id: "asm-14-lab1",
      filename: "HEXDUMP.ASM",
      title: "A small hex viewer with XLAT",
      scenario: `Debuggers and hex editors show memory as pairs of hexadecimal digits. Write that part yourself: print the bytes of \`BLOCK\` as hex, separated by **one space**. There may be a space after the last pair.

With the starting data, the output is \`4D 5A 90 00 FF\`.`,
      tasks: [
        "Write `PRINTHEX`: print the byte in AL as two hex digits, using `XLAT` with the table `HEXTAB`.",
        "Print the high digit first, then the low digit.",
        "In MAIN, call `PRINTHEX` for each of the 5 bytes and print a space after each pair.",
      ],
      hints: [
        "The high digit is AL shifted right by 4. Put 4 in CL first.",
        "The low digit is `AND AL, 0Fh`.",
        "Keep a copy of the byte, because the first `XLAT` replaces AL. If you use CX as the loop counter, remember that CL is part of it.",
      ],
      starterCode: `; HEXDUMP.ASM   prints 5 bytes in hexadecimal
.MODEL SMALL
.STACK 100h
.DATA
BLOCK   DB 4Dh, 5Ah, 90h, 0, 0FFh
COUNT   EQU 5
HEXTAB  DB '0123456789ABCDEF'
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX

    ; your code here: loop over the bytes

    MOV AH, 4Ch
    INT 21h
MAIN ENDP

; PRINTHEX:  prints AL as two hex digits
PRINTHEX PROC
    ; your code here
    RET
PRINTHEX ENDP
END MAIN
`,
      solutionCode: `; HEXDUMP.ASM   prints 5 bytes in hexadecimal
.MODEL SMALL
.STACK 100h
.DATA
BLOCK   DB 4Dh, 5Ah, 90h, 0, 0FFh
COUNT   EQU 5
HEXTAB  DB '0123456789ABCDEF'
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX

    MOV SI, 0
NEXT:
    MOV AL, BLOCK[SI]
    CALL PRINTHEX
    MOV DL, ' '
    MOV AH, 2
    INT 21h
    INC SI
    CMP SI, COUNT
    JB NEXT

    MOV AH, 4Ch
    INT 21h
MAIN ENDP

; PRINTHEX:  prints AL as two hex digits
PRINTHEX PROC
    PUSH AX
    PUSH BX
    PUSH CX
    PUSH DX
    LEA BX, HEXTAB
    MOV CH, AL           ; keep the byte
    MOV CL, 4
    SHR AL, CL           ; high digit
    XLAT
    MOV DL, AL
    MOV AH, 2
    INT 21h
    MOV AL, CH
    AND AL, 0Fh          ; low digit
    XLAT
    MOV DL, AL
    MOV AH, 2
    INT 21h
    POP DX
    POP CX
    POP BX
    POP AX
    RET
PRINTHEX ENDP
END MAIN
`,
      tests: [
        { name: "The starting data", output: "4D 5A 90 00 FF" },
        { name: "Small values keep their leading zero", set: { BLOCK: [1, 2, 10, 15, 16] }, output: "01 02 0A 0F 10" },
        { name: "Digits and letters in both places", set: { BLOCK: [0xa9, 0x9a, 0xbc, 0xde, 0x7f] }, output: "A9 9A BC DE 7F" },
      ],
      mustUse: [
        { pattern: "XLAT", message: "Translate the digits with XLAT" },
        { pattern: "CALL PRINTHEX", message: "Print each byte through PRINTHEX" },
      ],
    },
    {
      id: "asm-14-lab2",
      filename: "CALC.ASM",
      title: "A one-digit calculator",
      scenario: `Write a calculator that works until the user quits. For each calculation the user types three keys: an **operator** (\`+\`, \`-\` or \`*\`) and **two digits**. The program prints \`=\`, the result and a new line. The key \`q\` in place of an operator ends the program.

Typing \`+34*99q\` shows:

\`\`\`text
+34=7
*99=81
q
\`\`\`

If the operator or a digit is not valid, print \`?\` and a new line **at once**, and start again with a new operator. The result of \`-\` can be negative: \`-37=-4\`.`,
      tasks: [
        "Read the operator with echo (AH = 01h). End on `q`. Print the error for anything but `+`, `-` and `*`.",
        "Write `GETDIGIT`: read a key with echo, check it, and return the value 0–9 in AL, or report an error with CF = 1.",
        "Compute the result, and print a minus sign first if it is negative.",
        "Write `PRINTNUM`: print a number from 0 to 81 without a leading zero.",
        "Return to the start of the loop after each result and each error.",
      ],
      hints: [
        "`STC` sets CF and `CLC` clears it. After the call, use `JC` to go to the error message.",
        "Interrupts change AH and AL. Keep the operator and both digits in variables or in other registers such as BL, BH and CH.",
        "For `-`, compare the digits first. If the first is smaller, print `-` and subtract the other way round.",
        "For two digits, divide AL by 10 after clearing AH. The quotient in AL is the tens digit and the remainder in AH is the ones digit.",
      ],
      starterCode: `; CALC.ASM   operator, digit, digit
.MODEL SMALL
.STACK 100h
.DATA
OPER   DB ?
NUM1   DB ?
NUM2   DB ?
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX

    ; your code here: the calculator loop

    MOV AH, 4Ch
    INT 21h
MAIN ENDP

; GETDIGIT:  reads one key.  AL = 0 to 9 and CF = 0, or CF = 1 for an error
GETDIGIT PROC
    ; your code here
    RET
GETDIGIT ENDP

; PRINTNUM:  prints AL (0 to 81) in decimal
PRINTNUM PROC
    ; your code here
    RET
PRINTNUM ENDP

; NEWLINE:  moves to the start of the next line
NEWLINE PROC
    MOV AH, 2
    MOV DL, 13
    INT 21h
    MOV DL, 10
    INT 21h
    RET
NEWLINE ENDP
END MAIN
`,
      solutionCode: `; CALC.ASM   operator, digit, digit
.MODEL SMALL
.STACK 100h
.DATA
OPER   DB ?
NUM1   DB ?
NUM2   DB ?
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX

AGAIN:
    MOV AH, 1            ; operator
    INT 21h
    CMP AL, 'q'
    JE FINISH
    MOV OPER, AL
    CMP AL, '+'
    JE DIGITS
    CMP AL, '-'
    JE DIGITS
    CMP AL, '*'
    JE DIGITS

ERROR:
    MOV DL, '?'
    MOV AH, 2
    INT 21h
    CALL NEWLINE
    JMP AGAIN

FINISH:
    MOV AH, 4Ch
    INT 21h

DIGITS:
    CALL GETDIGIT
    JC ERROR
    MOV NUM1, AL
    CALL GETDIGIT
    JC ERROR
    MOV NUM2, AL
    MOV DL, '='
    MOV AH, 2
    INT 21h

    MOV AL, NUM1
    CMP OPER, '+'
    JE PLUS
    CMP OPER, '*'
    JE TIMES

    CMP AL, NUM2         ; subtraction
    JAE POSITIVE
    MOV DL, '-'          ; negative result
    MOV AH, 2
    INT 21h
    MOV AL, NUM2
    SUB AL, NUM1
    JMP RESULT
POSITIVE:
    SUB AL, NUM2
    JMP RESULT
PLUS:
    ADD AL, NUM2
    JMP RESULT
TIMES:
    MUL NUM2             ; AX = AL * NUM2, at most 81
RESULT:
    CALL PRINTNUM
    CALL NEWLINE
    JMP AGAIN
MAIN ENDP

; GETDIGIT:  reads one key.  AL = 0 to 9 and CF = 0, or CF = 1 for an error
GETDIGIT PROC
    MOV AH, 1
    INT 21h
    CMP AL, '0'
    JB BADKEY
    CMP AL, '9'
    JA BADKEY
    SUB AL, '0'
    CLC
    RET
BADKEY:
    STC
    RET
GETDIGIT ENDP

; PRINTNUM:  prints AL (0 to 81) in decimal
PRINTNUM PROC
    MOV AH, 0
    MOV BL, 10
    DIV BL               ; AL = tens, AH = ones
    MOV BH, AH           ; keep the ones
    CMP AL, 0
    JE ONES              ; no leading zero
    MOV DL, AL
    ADD DL, '0'
    MOV AH, 2
    INT 21h
ONES:
    MOV DL, BH
    ADD DL, '0'
    MOV AH, 2
    INT 21h
    RET
PRINTNUM ENDP

; NEWLINE:  moves to the start of the next line
NEWLINE PROC
    MOV AH, 2
    MOV DL, 13
    INT 21h
    MOV DL, 10
    INT 21h
    RET
NEWLINE ENDP
END MAIN
`,
      tests: [
        { name: "Addition and multiplication", input: "+34*99q", output: "+34=7\n*99=81\nq" },
        { name: "Two-digit results and zero", input: "+55*25-44q", output: "+55=10\n*25=10\n-44=0\nq" },
        { name: "Negative results", input: "-37-90q", output: "-37=-4\n-90=9\nq" },
        { name: "A wrong operator", input: "x+11q", output: "x?\n+11=2\nq" },
        { name: "A wrong first or second digit", input: "+a*3z-51q", output: "+a?\n*3z?\n-51=4\nq" },
        { name: "Quit at once", input: "q", output: "q" },
      ],
      mustUse: [
        { pattern: "CALL GETDIGIT", message: "Read the digits with GETDIGIT" },
        { pattern: "CALL PRINTNUM", message: "Print the result with PRINTNUM" },
      ],
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "Which instruction copies CX bytes from DS:SI to ES:DI?",
      options: ["`REP STOSB`", "`REPE CMPSB`", "`REP MOVSB`", "`REPNE SCASB`"],
      answer: 2,
      explanation: "`MOVSB` moves a byte from DS:[SI] to ES:[DI]. `STOSB` writes AL, and `CMPSB` and `SCASB` only compare.",
    },
    {
      kind: "mcq",
      prompt: "`REPE CMPSB` has just compared two strings of equal length. How do you know that they are **equal**?",
      options: ["ZF = 1", "CX = 0", "SI = DI", "CF = 1"],
      answer: 0,
      explanation: "ZF shows the result of the last comparison. CX = 0 is not enough, because the difference can be in the very last byte.",
      proof: {
        code: ".MODEL SMALL\n.STACK 100h\n.DATA\nA1 DB 'CAT'\nB1 DB 'CAR'\n.CODE\nSTART: MOV AX, @DATA\nMOV DS, AX\nMOV ES, AX\nCLD\nLEA SI, A1\nLEA DI, B1\nMOV CX, 3\nREPE CMPSB\nMOV AH, 4Ch\nINT 21h\nEND START",
        expect: { regs: { CX: 0, ZF: 0 } },
      },
    },
    {
      kind: "mcq",
      prompt: "BX holds the offset of `DB 'ABCDEF'` and AL = 4. What does `XLAT` put in AL?",
      options: ["`'D'`", "`'E'`", "4", "The offset of `'E'`"],
      answer: 1,
      explanation: "The index starts at 0: A is 0, B is 1, C is 2, D is 3 and E is 4. `XLAT` loads the byte itself, not its address.",
      proof: {
        code: ".MODEL SMALL\n.STACK 100h\n.DATA\nT DB 'ABCDEF'\n.CODE\nSTART: MOV AX, @DATA\nMOV DS, AX\nLEA BX, T\nMOV AL, 4\nXLAT\nMOV DL, AL\nMOV AH, 2\nINT 21h\nMOV AH, 4Ch\nINT 21h\nEND START",
        expect: { output: "E" },
      },
    },
    {
      kind: "mcq",
      prompt: "DI = 0020h. What is DI after `STD` and one `STOSB`?",
      options: ["`0021h`", "`0020h`", "`001Eh`", "`001Fh`"],
      answer: 3,
      explanation: "`STD` sets DF = 1, so the string instructions move backward. A byte instruction changes DI by 1. `STOSW` would give 001Eh.",
      proof: { code: ".MODEL SMALL\n.STACK 100h\n.DATA\nB DB 64 DUP(0)\n.CODE\nSTART: MOV AX, @DATA\nMOV ES, AX\nMOV DI, 20h\nSTD\nSTOSB\nMOV AH, 4Ch\nINT 21h\nEND START", expect: { regs: { DI: 0x1f } } },
    },
    {
      kind: "tf",
      prompt: "`INT 21h` with AH = 08h reads a key without showing it on the screen.",
      answer: true,
      explanation: "Function 08h waits for a key and returns it in AL, with no echo. Function 01h does the same but shows the character.",
      proof: { code: "MOV AH, 8\nINT 21h", input: "k", expect: { output: "", regs: { AL: 0x6b } } },
    },
    {
      kind: "short",
      prompt: "A program reads a character with AH = 01h, subtracts '0' and uses the result as an index into a table of 10 words. Explain what can go wrong if the user types the letter Z, and describe the check that prevents it.",
      modelAnswer: "The code of Z is 5Ah, so subtracting 30h gives 42. The table has only the indexes 0 to 9, so the program reads memory after the table and uses a meaningless value. Before the subtraction, compare AL with '0' and '9'. If AL is below '0' or above '9', use the unsigned jumps `JB` and `JA` to go to an error message and ask again.",
      rubric: ["Says that the index is larger than 9 (1 point)", "Says that memory outside the table is used (1 point)", "Checks both limits, '0' and '9' (1 point)", "Says what the program does with an invalid key (1 point)"],
    },
    {
      kind: "trace",
      prompt: "What does this program print?",
      code: `.MODEL SMALL
.STACK 100h
.DATA
TXT  DB 'STACK$'
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV ES, AX
    CLD
    LEA SI, TXT
    LEA DI, TXT
    INC SI
    MOV CX, 3
    REP MOVSB
    LEA DX, TXT
    MOV AH, 9
    INT 21h
    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN`,
      lang: "asm",
      answer: "TACCK",
      explanation: "SI starts at T and DI at S. Three bytes, T, A and C, move one place to the left. The bytes at positions 3 and 4 (C and K) are not changed, so the text becomes TACCK.",
    },
    {
      kind: "bugfix",
      prompt: "This program should copy NAME1 to NAME2 and print the copy, but it prints only dots. What is missing?",
      buggyCode: `.MODEL SMALL
.STACK 100h
.DATA
NAME1  DB 'LINA'
NAME2  DB '....$'
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    CLD
    LEA SI, NAME1
    LEA DI, NAME2
    MOV CX, 4
    REP MOVSB
    LEA DX, NAME2
    MOV AH, 9
    INT 21h
    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN`,
      fixedCode: `.MODEL SMALL
.STACK 100h
.DATA
NAME1  DB 'LINA'
NAME2  DB '....$'
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV ES, AX
    CLD
    LEA SI, NAME1
    LEA DI, NAME2
    MOV CX, 4
    REP MOVSB
    LEA DX, NAME2
    MOV AH, 9
    INT 21h
    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN`,
      lang: "asm",
      options: [
        "`STD` must be used instead of `CLD`",
        "ES is never set, so the copy goes to another segment",
        "CX must be 5, to include the dollar sign",
        "SI and DI are in the wrong roles: `MOVSB` copies from DI to SI",
      ],
      answer: 1,
      explanation: "`MOVSB` writes to **ES**:[DI]. When a program starts, ES points to the program segment prefix, not to the data. `MOV ES, AX` right after `MOV DS, AX` fixes it.",
    },
  ],
};

export default lesson;
