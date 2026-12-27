import type { AsmLesson } from "../../types/content";

const lesson: AsmLesson = {
  id: "asm-12",
  number: 12,
  title: "Graphics with INT 10h",
  subtitle: "Cursor, colored text, and your first pixels and lines in mode 13h",
  weeks: "Week 13",
  clos: { official: ["CSLO1", "CSLO2", "CSLO3"], practiced: [] },
  objectives: [
    "Explain what a **video mode** is and compare text mode 03h with graphics mode 13h.",
    "Position the cursor and clear the screen with BIOS `INT 10h`.",
    "Build an **attribute byte** and print colored characters.",
    "Draw and read **pixels** with functions 0Ch and 0Dh.",
    "Draw horizontal and vertical **lines** with loops, wait for a key, and return to text mode.",
  ],
  concepts: [
    {
      title: "BIOS video services",
      body: `\`INT 21h\` prints text through DOS. For color, cursor control and pixels you call the **BIOS** instead, with \`INT 10h\`. As with DOS, AH selects the function.

| AH | Service |
| --- | --- |
| 00h | set the video mode (AL = mode) |
| 02h | move the cursor |
| 06h | scroll or clear a window |
| 09h | write a character with color |
| 0Eh | write a character and move the cursor |
| 0Ch / 0Dh | write / read a pixel |

A **video mode** fixes what the screen is made of:

| Mode | Contents | Size | Colors |
| --- | --- | --- | --- |
| 03h | characters | 80 columns × 25 rows | 16 |
| 13h | pixels | 320 columns × 200 rows | 256 |

DOS programs start in mode 03h. Setting a mode also **clears the screen**.`,
    },
    {
      title: "Moving the cursor",
      body: `Function **02h** places the cursor. DH is the **row** (0–24), DL the **column** (0–79) and BH the display page, normally 0. Rows and columns start at 0, in the top left corner.

After that, any print function starts at the new place, including \`INT 21h\` with AH = 9.

To center a text of length L in an 80-column row, start at column **(80 − L) / 2**.`,
      code: `MOV AH, 02h
MOV BH, 0        ; page 0
MOV DH, 12       ; row 12: the middle
MOV DL, 38       ; column
INT 10h
MOV AH, 2        ; now DOS prints there
MOV DL, 'X'
INT 21h`,
      lang: "asm",
      callout: { tone: "warn", text: "Row goes in the **high** half (DH) and column in the **low** half (DL). For pixels the order is different: the column is in CX and the row in DX." },
    },
    {
      title: "Colored characters",
      body: `Function **09h** writes the character in AL with the color in BL, CX times. The color is an **attribute byte**: the background in the high hex digit and the text color in the low one.

| Digit | Color | Digit | Color |
| --- | --- | --- | --- |
| 0 | black | 8 | dark gray |
| 1 | blue | 9 | light blue |
| 2 | green | A | light green |
| 3 | cyan | B | light cyan |
| 4 | red | C | light red |
| 5 | magenta | D | light magenta |
| 6 | brown | E | yellow |
| 7 | light gray | F | white |

**1Eh** is yellow on blue, and **4Fh** is white on red. On a real PC, a background digit of 8 or more usually makes the text **blink** instead.

**09h does not move the cursor.** To write a word, move the cursor yourself before each letter.`,
      code: `MOV AH, 09h
MOV AL, '*'
MOV BH, 0        ; page 0
MOV BL, 1Eh      ; yellow on blue
MOV CX, 10       ; ten stars
INT 10h`,
      lang: "asm",
    },
    {
      title: "Clearing the screen",
      body: `Function **06h** scrolls a window up. With AL = 0 it clears the whole window and fills it with the attribute in BH, so one call can paint the screen in any color.

- CH, CL: row and column of the **top left** corner
- DH, DL: row and column of the **bottom right** corner

It does not move the cursor. Follow it with function 02h.`,
      code: `MOV AX, 0600h    ; AH = 06h, AL = 0: clear
MOV BH, 17h      ; light gray on blue
MOV CX, 0        ; from row 0, column 0
MOV DH, 24       ; to row 24,
MOV DL, 79       ;    column 79
INT 10h`,
      lang: "asm",
    },
    {
      title: "Teletype output",
      body: `Function **0Eh** prints the character in AL and moves the cursor, like \`INT 21h\` with AH = 2. It also understands 13, 10 and 8 (carriage return, line feed, backspace).

| Need | Use |
| --- | --- |
| one character, normal color | \`INT 21h\`, AH = 02h |
| a whole string ending in \`$\` | \`INT 21h\`, AH = 09h |
| a character without DOS | \`INT 10h\`, AH = 0Eh |
| a colored character | \`INT 10h\`, AH = 09h, and move the cursor |

In text mode 0Eh keeps the color that is already on the screen at that position. In graphics mode, BL gives the text color.`,
    },
    {
      title: "Pixels in mode 13h",
      body: `Set the mode once, then draw. The origin (0, 0) is the **top left** corner, and y grows **downward**.

| Function | Input | Output |
| --- | --- | --- |
| 0Ch: write a pixel | AL = color, CX = x (0–319), DX = y (0–199) | none |
| 0Dh: read a pixel | CX = x, DX = y | AL = color |

Colors 0–15 are the ones from the table for text. The other 240 numbers give grays and mixed colors.`,
      code: `MOV AX, 0013h    ; AH = 00h, AL = 13h
INT 10h
MOV AH, 0Ch      ; write a pixel
MOV AL, 14       ; yellow
MOV BH, 0
MOV CX, 160      ; x
MOV DX, 100      ; y
INT 10h`,
      lang: "asm",
    },
    {
      title: "Lines are loops",
      body: `There is no BIOS function for a line. You write one pixel after another and change **one** coordinate.

- **Horizontal:** y stays the same, and CX goes from x1 to x2.
- **Vertical:** x stays the same, and DX goes from y1 to y2.

CX is busy with the x coordinate, so \`LOOP\` is not useful here. Compare and jump instead.`,
      code: `       MOV AX, 0013h
       INT 10h
       MOV CX, 50       ; x1
       MOV DX, 80       ; y
HLINE: MOV AH, 0Ch
       MOV AL, 10       ; light green
       INT 10h
       INC CX
       CMP CX, 270      ; stop after x = 269
       JB HLINE`,
      lang: "asm",
      callout: { tone: "info", text: "A full-width line is 320 interrupts. That is fine for a line but slow for a full screen of 64,000 pixels. Module 13 writes to video memory directly." },
    },
    {
      title: "Wait, then restore",
      body: `If the program ends right after drawing, two things go wrong. The drawing may vanish before anyone sees it, and DOS is left in graphics mode with large, odd-looking text.

Every graphics program therefore ends in three steps:`,
      code: `MOV AH, 00h      ; 1. wait for a key
INT 16h
MOV AX, 0003h    ; 2. back to text mode
INT 10h
MOV AH, 4Ch      ; 3. return to DOS
INT 21h`,
      lang: "asm",
    },
  ],
  visual: { kind: "pixels" },
  visualIntro: "Click a point on the 320 × 200 screen to see x, y and the values for CX and DX. Pick a color and draw a few pixels, then try to predict the registers for the next one.",
  walkthrough: {
    title: "Two crossing lines",
    intro: "The program draws a yellow horizontal line and a red vertical line, reads the pixel where they cross, waits for a key and returns to text mode. This program runs in the built-in simulator only, because the online editor has no graphics.",
    filename: "CROSS.ASM",
    code: `.MODEL SMALL
.STACK 100h
.DATA
MSG    DB 'Press a key$'
COLOR  DB ?
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV AX, 0013h      ; 320 x 200, 256 colors
    INT 10h

    MOV CX, 60         ; x from 60 to 259
    MOV DX, 100        ; y = 100
HLINE:
    MOV AH, 0Ch
    MOV AL, 14         ; yellow
    MOV BH, 0
    INT 10h
    INC CX
    CMP CX, 260
    JB HLINE

    MOV CX, 160        ; x = 160
    MOV DX, 50         ; y from 50 to 149
VLINE:
    MOV AH, 0Ch
    MOV AL, 12         ; light red
    MOV BH, 0
    INT 10h
    INC DX
    CMP DX, 150
    JB VLINE

    MOV AH, 0Dh        ; read the crossing point
    MOV BH, 0
    MOV CX, 160
    MOV DX, 100
    INT 10h
    MOV COLOR, AL

    MOV AH, 02h        ; cursor for the message
    MOV BH, 0
    MOV DH, 22
    MOV DL, 14
    INT 10h
    LEA DX, MSG
    MOV AH, 9
    INT 21h

    MOV AH, 00h        ; wait for a key
    INT 16h
    MOV AX, 0003h      ; back to text mode
    INT 10h
    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN`,
    input: " ",
    notes: [
      { lines: [8, 9], text: "DS is needed for COLOR and MSG. The pixel functions do not use it." },
      { lines: [10, 11], text: "`MOV AX, 0013h` sets AH = 00h (set mode) and AL = 13h at once." },
      { lines: [13, 14], text: "The starting point of the horizontal line is (60, 100)." },
      { lines: [15, 19], text: "Write one pixel. AH and AL are loaded inside the loop, because you should not rely on an interrupt to preserve AX." },
      { lines: [20, 22], text: "Move right. The line ends at x = 259, because the loop stops when CX **reaches** 260. That is 200 pixels." },
      { lines: [24, 33], text: "The same idea with the roles swapped: CX stays at 160 and DX grows. This line is 100 pixels long." },
      { lines: [35, 40], text: "The red line was drawn last, so the pixel at (160, 100) is now 12, not 14. A pixel keeps only its latest color." },
      { lines: [42, 49], text: "Text also works in mode 13h, with 40 columns and 25 rows. Column 14 roughly centers these 11 characters." },
      { lines: [51, 52], text: "`INT 16h` waits here until a key is pressed." },
      { lines: [53, 56], text: "Restore text mode and return to DOS." },
    ],
    expect: {
      contains: "Press a key",
      vars: { COLOR: [12] },
      pixels: [
        [60, 100, 14],
        [259, 100, 14],
        [260, 100, 0],
        [160, 50, 12],
        [160, 149, 12],
        [160, 150, 0],
        [160, 100, 12],
      ],
      mode: 3,
    },
    activity: [
      "Predict COLOR before running. Then swap the two drawing loops and predict it again.",
      "Change the vertical line so that it goes from the top edge to the bottom edge of the screen. Which two numbers change?",
      "Remove lines 53 and 54. What is different after the program ends?",
      "Make the horizontal line dotted by changing only `INC CX`.",
      "Work out the registers for a line from (0, 199) to (319, 199), and draw it in white.",
    ],
  },
  trace: {
    title: "Three dots",
    intro: "Follow the coordinates. Each `INT 10h` in the loop draws one dot. At the end, the program reads a pixel: which color does AL receive?",
    code: `      MOV AX, 0013h
      INT 10h
      MOV CX, 10
      MOV DX, 20
DOT:  MOV AX, 0C04h
      INT 10h
      ADD CX, 2
      INC DX
      CMP CX, 16
      JB DOT
      MOV AH, 0Dh
      MOV CX, 12
      MOV DX, 21
      INT 10h`,
    watch: ["AX", "CX", "DX", "CF"],
  },
  check: {
    question: "Which registers must you load to draw a pixel at **x = 200, y = 50**?",
    options: ["DH = 50 and DL = 200", "CX = 50 and DX = 200", "CX = 200 and DX = 50", "BX = 200 and DX = 50"],
    answer: 2,
    explanation: "For pixels, CX is the column (x) and DX the row (y). DH and DL are used for the **cursor**, where the row comes first.",
    proof: { code: "MOV AX, 0013h\nINT 10h\nMOV AX, 0C0Fh\nMOV CX, 200\nMOV DX, 50\nINT 10h", expect: { pixels: [[200, 50, 15], [50, 199, 0]] } },
  },
  labs: [
    {
      id: "asm-12-lab1",
      filename: "BANNER.ASM",
      title: "A colored banner in text mode",
      scenario: `Greet the user with a banner: a blue screen with a 12-letter text in **yellow on blue**, centered in row 10.

Function 09h does not move the cursor, so your loop has to place it before each letter. At the end, the program checks its own work by reading one character back with function **08h**, which returns the character in AL and its attribute in AH.`,
      tasks: [
        "Clear the whole screen with function 06h and the attribute `17h`.",
        "Print the 12 characters of `BANNER` in row 10, starting at column 34, with the attribute `1Eh`.",
        "Use a loop that moves the cursor (02h) and then writes one character (09h).",
        "Move the cursor back to row 10, column 34, call function 08h, and store the attribute in `ATTR`.",
      ],
      hints: [
        "Keep the column in a register or variable that the interrupts do not need. DL is fine if you do not use DX for anything else.",
        "Function 09h needs CX = 1, so CX cannot be your loop counter. Compare SI with 12 instead.",
        "Function 08h needs BH = 0 and uses the current cursor position.",
      ],
      starterCode: `; BANNER.ASM   colored, centered text
.MODEL SMALL
.STACK 100h
.DATA
BANNER  DB 'ASSEMBLY LAB'
LEN     EQU 12
ATTR    DB 0
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX

    MOV SI, 0            ; index of the letter
    MOV DH, 10           ; row
    MOV DL, 34           ; column = (80 - 12) / 2

    ; your code here: clear the screen, print the letters, read one back

    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN
`,
      solutionCode: `; BANNER.ASM   colored, centered text
.MODEL SMALL
.STACK 100h
.DATA
BANNER  DB 'ASSEMBLY LAB'
LEN     EQU 12
ATTR    DB 0
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX

    MOV AX, 0600h        ; clear the whole window
    MOV BH, 17h          ; light gray on blue
    MOV CX, 0            ; top left corner
    MOV DH, 24           ; bottom right corner
    MOV DL, 79
    INT 10h

    MOV SI, 0            ; index of the letter
    MOV DH, 10           ; row
    MOV DL, 34           ; column = (80 - 12) / 2
    MOV BH, 0            ; page 0
NEXT:
    MOV AH, 02h          ; place the cursor
    INT 10h
    MOV AH, 09h          ; write one letter
    MOV AL, BANNER[SI]
    MOV BL, 1Eh          ; yellow on blue
    MOV CX, 1
    INT 10h
    INC DL               ; next column
    INC SI
    CMP SI, LEN
    JB NEXT

    MOV DL, 34           ; back to the first letter
    MOV AH, 02h
    INT 10h
    MOV AH, 08h          ; read character and attribute
    INT 10h
    MOV ATTR, AH

    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN
`,
      tests: [
        { name: "The banner is centered in row 10", screen: [[10, 34, "ASSEMBLY LAB"]] },
        { name: "The letters are yellow on blue (1Eh)", vars: { ATTR: [0x1e] } },
        { name: "Another text of 12 letters", set: { BANNER: [..."HELLO, 8086!"].map((c) => c.charCodeAt(0)) }, screen: [[10, 34, "HELLO, 8086!"]], vars: { ATTR: [0x1e] } },
      ],
      mustUse: [{ pattern: "INT 10H", message: "Use the BIOS video services" }],
      forbidden: [{ pattern: "MOV ATTR, 1EH", message: "Read the attribute from the screen with function 08h" }],
    },
    {
      id: "asm-12-lab2",
      filename: "AXES.ASM",
      title: "Chart axes with tick marks",
      scenario: `Draw the empty frame of a chart in mode 13h:

- a **y-axis**: the vertical line x = 20, from y = 20 to y = 180
- an **x-axis**: the horizontal line y = 180, from x = 20 to x = 300
- **tick marks** under the x-axis: at x = 60, 100, 140, 180, 220, 260 and 300, a short vertical line from y = 181 to y = 184

All lines use the color in the variable \`INK\`.`,
      tasks: [
        "Write a procedure `DOT` that draws one pixel at (CX, DX) in the color `INK` and changes no register.",
        "Draw both axes with loops that call `DOT`.",
        "Draw the seven tick marks with a loop inside a loop.",
        "Wait for a key, return to text mode 03h and exit.",
      ],
      hints: [
        "`DOT` changes AX and BX, so push and pop both.",
        "The end points are included. The x-axis loop continues while CX is **below or equal** to 300.",
        "For the ticks: the outer loop adds 40 to CX, and the inner loop moves DX from 181 to 184.",
      ],
      starterCode: `; AXES.ASM   chart axes in mode 13h
.MODEL SMALL
.STACK 100h
.DATA
INK  DB 15               ; color of the axes
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV AX, 0013h
    INT 10h

    ; your code here: y-axis, x-axis, tick marks

    MOV AH, 00h          ; wait for a key
    INT 16h
    MOV AX, 0003h
    INT 10h
    MOV AH, 4Ch
    INT 21h
MAIN ENDP

; DOT:  draws the pixel (CX, DX) in color INK.  All registers are preserved.
DOT PROC
    ; your code here
    RET
DOT ENDP
END MAIN
`,
      solutionCode: `; AXES.ASM   chart axes in mode 13h
.MODEL SMALL
.STACK 100h
.DATA
INK  DB 15               ; color of the axes
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV AX, 0013h
    INT 10h

    MOV CX, 20           ; y-axis: x = 20
    MOV DX, 20
YAXIS:
    CALL DOT
    INC DX
    CMP DX, 180
    JBE YAXIS

    MOV DX, 180          ; x-axis: y = 180
    MOV CX, 20
XAXIS:
    CALL DOT
    INC CX
    CMP CX, 300
    JBE XAXIS

    MOV CX, 60           ; first tick mark
TICK:
    MOV DX, 181
TICKDOT:
    CALL DOT
    INC DX
    CMP DX, 184
    JBE TICKDOT
    ADD CX, 40           ; next tick mark
    CMP CX, 300
    JBE TICK

    MOV AH, 00h          ; wait for a key
    INT 16h
    MOV AX, 0003h
    INT 10h
    MOV AH, 4Ch
    INT 21h
MAIN ENDP

; DOT:  draws the pixel (CX, DX) in color INK.  All registers are preserved.
DOT PROC
    PUSH AX
    PUSH BX
    MOV AH, 0Ch
    MOV AL, INK
    MOV BH, 0
    INT 10h
    POP BX
    POP AX
    RET
DOT ENDP
END MAIN
`,
      tests: [
        { name: "The y-axis goes from y = 20 to y = 180", input: " ", pixels: [[20, 20, 15], [20, 100, 15], [20, 180, 15], [20, 19, 0], [21, 100, 0]] },
        { name: "The x-axis goes from x = 20 to x = 300", input: " ", pixels: [[21, 180, 15], [160, 180, 15], [300, 180, 15], [301, 180, 0], [19, 180, 0]] },
        { name: "Seven tick marks, 4 pixels tall", input: " ", pixels: [[60, 181, 15], [60, 184, 15], [60, 185, 0], [100, 182, 15], [180, 184, 15], [260, 183, 15], [300, 184, 15], [80, 182, 0], [20, 182, 0]] },
        { name: "The color comes from INK, and text mode is restored", input: " ", set: { INK: [10] }, pixels: [[20, 50, 10], [200, 180, 10], [140, 184, 10]], mode: 3 },
      ],
      mustUse: [{ pattern: "CALL DOT", message: "Draw through the DOT procedure" }],
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "Which value in AX, followed by `INT 10h`, starts 320 × 200 graphics with 256 colors?",
      options: ["`1300h`", "`0013h`", "`0003h`", "`0C13h`"],
      answer: 1,
      explanation: "AH = 00h is \"set video mode\" and AL = 13h is the mode. `1300h` would call function 13h (write string), and `0003h` sets text mode.",
      proof: { code: "MOV AX, 0013h\nINT 10h", expect: { mode: 0x13 } },
    },
    {
      kind: "mcq",
      prompt: "Which attribute byte gives **white text on a red background**?",
      options: ["`F4h`", "`1Eh`", "`07h`", "`4Fh`"],
      answer: 3,
      explanation: "The background comes first: 4 is red, and F is white text. `F4h` is the reverse, red text with background digit F.",
    },
    {
      kind: "mcq",
      prompt: "A loop calls `INT 10h` with AH = 09h for each letter of a word, but only the last letter is visible. Why?",
      options: ["Function 09h does not move the cursor", "Function 09h can print only one character per program", "BH must hold the length of the word", "The attribute of the first letters is black on black"],
      answer: 0,
      explanation: "Each letter is written over the one before it. Move the cursor with function 02h before each letter.",
      proof: { code: "MOV CX, 1\nMOV BX, 7\nMOV AX, 0941h\nINT 10h\nMOV AX, 0942h\nINT 10h", expect: { screen: [[0, 0, "B "]] } },
    },
    {
      kind: "mcq",
      prompt: "What does this loop draw?",
      code: `      MOV AX, 0013h
      INT 10h
      MOV CX, 30
      MOV DX, 40
NEXT: MOV AX, 0C02h
      INT 10h
      INC DX
      CMP DX, 90
      JB NEXT`,
      lang: "asm",
      options: ["A green horizontal line, 60 pixels long", "A green vertical line, 90 pixels long, that ends at the bottom", "A green vertical line, 50 pixels long", "One green pixel, drawn 50 times"],
      answer: 2,
      explanation: "DX (y) goes from 40 to 89 while CX (x) stays at 30. That is a vertical line of 90 − 40 = 50 pixels.",
      proof: { code: "      MOV AX, 0013h\n      INT 10h\n      MOV CX, 30\n      MOV DX, 40\nNEXT: MOV AX, 0C02h\n      INT 10h\n      INC DX\n      CMP DX, 90\n      JB NEXT", expect: { pixels: [[30, 39, 0], [30, 40, 2], [30, 89, 2], [30, 90, 0], [31, 40, 0]] } },
    },
    {
      kind: "tf",
      prompt: "In mode 13h, the pixel at x = 0, y = 0 is in the top left corner of the screen.",
      answer: true,
      explanation: "The origin is the top left corner. x grows to the right and y grows **downward**, unlike the y-axis in mathematics.",
    },
    {
      kind: "short",
      prompt: "A graphics program draws its picture correctly but has no `INT 16h` and no `MOV AX, 0003h` / `INT 10h` before it exits. Describe two problems the user will notice, and give the missing instructions.",
      modelAnswer: "First, the program does not wait, so it ends at once and DOS writes its prompt over the picture. Second, the screen stays in graphics mode, so DOS text appears large, with only 40 columns. The program needs `MOV AH, 00h` / `INT 16h` to wait for a key, and then `MOV AX, 0003h` / `INT 10h` to return to text mode.",
      rubric: ["Says that the picture is not held on the screen (1 point)", "Says that DOS is left in graphics mode (1 point)", "Gives the key wait with INT 16h (1 point)", "Gives the return to mode 03h (1 point)"],
    },
    {
      kind: "trace",
      prompt: "Give the final values in hexadecimal. AL receives the color of the pixel that is read.",
      code: `      MOV AX, 0013h
      INT 10h
      MOV CX, 100
      MOV DX, 60
      MOV BL, 1
STEP1: MOV AH, 0Ch
      MOV AL, BL
      INT 10h
      INC CX
      INC BL
      CMP BL, 5
      JB STEP1
      MOV AH, 0Dh
      DEC CX
      INT 10h`,
      lang: "asm",
      watch: ["AL", "BL", "CX", "DX"],
      answer: "AL=04h\nBL=05h\nCX=0067h\nDX=003Ch",
      explanation: "Four pixels with the colors 1, 2, 3 and 4 are drawn at x = 100 to 103. After the loop CX = 104. `DEC CX` goes back to 103 (67h), where the color is 4.",
    },
    {
      kind: "bugfix",
      prompt: "This code should draw a **vertical** line from (100, 20) to (100, 179), but a horizontal line appears. What is wrong?",
      buggyCode: `       MOV AX, 0013h
       INT 10h
       MOV CX, 100
       MOV DX, 20
NEXT:  MOV AX, 0C0Eh
       INT 10h
       INC CX
       CMP CX, 180
       JB NEXT`,
      fixedCode: `       MOV AX, 0013h
       INT 10h
       MOV CX, 100
       MOV DX, 20
NEXT:  MOV AX, 0C0Eh
       INT 10h
       INC DX
       CMP DX, 180
       JB NEXT`,
      lang: "asm",
      options: [
        "The color must be loaded once, before the loop",
        "The loop changes x instead of y",
        "CX and DX must be swapped in the two MOV instructions before the loop",
        "Mode 13h can only draw horizontal lines",
      ],
      answer: 1,
      explanation: "CX is x. For a vertical line, x stays fixed and **DX** moves from 20 to 179. Swapping the starting values would only move the horizontal line to another place.",
    },
  ],
};

export default lesson;
