import type { AsmLesson } from "../../types/content";

const lesson: AsmLesson = {
  id: "asm-13",
  number: 13,
  title: "Graphics Applications",
  subtitle: "Filled shapes, direct video memory, movement and keyboard control",
  weeks: "Week 14",
  clos: { official: ["CSLO1", "CSLO2", "CSLO3"], practiced: [] },
  objectives: [
    "Draw rectangles, filled boxes and diagonal lines from simple loops.",
    "Compute the **video memory offset** of a pixel and write to segment 0A000h directly.",
    "Fill rows quickly with `REP STOSB`.",
    "Move an object with the **erase, update, draw** cycle and a delay.",
    "Control a program with `INT 16h`, using ASCII codes and **scan codes**.",
    "Write colored text directly to segment 0B800h.",
  ],
  concepts: [
    {
      title: "Shapes from lines",
      body: `Every shape in this module is made of horizontal and vertical lines.

- A **rectangle outline** is two horizontal lines and two vertical lines.
- A **filled box** is a stack of horizontal lines, one for each row.
- A **diagonal line** changes x and y together.

For a filled box you need two nested loops. The outer loop goes through the rows (y) and the inner loop through the columns (x). Remember to set x back to the left edge at the start of **every** row.`,
      code: `       MOV AX, 0013h
       INT 10h
       MOV DX, 20       ; y = top
ROW:   MOV CX, 30       ; x = left edge, for every row
COL:   MOV AX, 0C02h    ; write a green pixel
       INT 10h
       INC CX
       CMP CX, 50       ; right edge + 1
       JB COL
       INC DX
       CMP DX, 30       ; bottom + 1
       JB ROW`,
      lang: "asm",
    },
    {
      title: "A diagonal line",
      body: `When x and y both change by 1 at each step, the line has a slope of 45°. To go up instead of down, decrease DX.

Other slopes need a decision at each step: always move in x, and move in y only sometimes. That idea leads to Bresenham's line algorithm, which uses only additions and comparisons.`,
      code: `       MOV AX, 0013h
       INT 10h
       MOV CX, 10       ; x
       MOV DX, 10       ; y
DIAG:  MOV AX, 0C0Fh    ; white
       INT 10h
       INC CX           ; right
       INC DX           ; and down
       CMP CX, 60
       JB DIAG`,
      lang: "asm",
    },
    {
      title: "Video memory in mode 13h",
      body: `In mode 13h the screen is an array of 64,000 bytes in segment **0A000h**. One byte is one pixel, and its value is the color. The rows follow each other, 320 bytes per row:

**offset = y × 320 + x**

The pixel (10, 2) is at offset 2 × 320 + 10 = 650.

Because 320 = 256 + 64, you can replace the slow \`MUL\` with two shifts: y × 256 is a shift by 8, and y × 64 is a shift by 6.`,
      code: `MOV AX, 0013h
INT 10h
MOV AX, 0A000h
MOV ES, AX        ; ES = video segment
MOV AX, 2         ; y
MOV BX, 320
MUL BX            ; AX = y * 320
ADD AX, 10        ; + x
MOV DI, AX
MOV BYTE PTR ES:[DI], 14   ; pixel (10, 2) is yellow`,
      lang: "asm",
      callout: { tone: "warn", text: "`MUL BX` puts the high half of the result in DX. If DX holds your y coordinate, it is lost. Save it first." },
    },
    {
      title: "REP STOSB fills a row",
      body: `\`STOSB\` stores AL at \`ES:[DI]\` and then moves DI to the next byte. With the prefix \`REP\` it repeats CX times. One instruction draws a whole horizontal line.

| Register | Role |
| --- | --- |
| ES:DI | first pixel of the line |
| AL | color |
| CX | number of pixels |

Use \`CLD\` first, so that DI moves **forward**.

After a row of width W, DI has already moved W bytes. To reach the start of the next row, add **320 − W**.`,
      code: `MOV AX, 0013h
INT 10h
MOV AX, 0A000h
MOV ES, AX
CLD
MOV DI, 16010     ; y = 50, x = 10
MOV AL, 12        ; light red
MOV CX, 100       ; 100 pixels
REP STOSB`,
      lang: "asm",
      callout: { tone: "tip", text: "To clear the whole graphics screen, use DI = 0, CX = 64000 and AL = 0." },
    },
    {
      title: "Movement: erase, update, draw",
      body: `An animation shows the same object at slightly different places. Each step of the loop does four things:

1. **Erase** the object at the old position by drawing it in the background color.
2. **Update** the coordinates.
3. **Draw** the object at the new position.
4. **Wait** a moment, so the eye can follow.

If you update before you erase, you erase the wrong place and the object leaves a **trail**.

For the delay, \`INT 15h\` with AH = 86h waits for CX:DX microseconds. 50,000 µs is C350h, which gives about 20 steps per second.`,
      code: `MOV AH, 86h
MOV CX, 0         ; high word
MOV DX, 0C350h    ; 50,000 microseconds
INT 15h`,
      lang: "asm",
      callout: { tone: "info", text: "Do not use an empty loop as a delay. Its length depends on the speed of the machine." },
    },
    {
      title: "Keyboard control with INT 16h",
      body: `| AH | Behavior |
| --- | --- |
| 00h | **waits** for a key, then removes it from the buffer: AL = ASCII, AH = scan code |
| 01h | **only checks**: ZF = 1 means no key. If there is a key, it stays in the buffer |

A game loop uses 01h so that movement continues while no key is pressed. When 01h finds a key, call 00h to read and remove it.

A **scan code** identifies the key itself. Arrow keys have no ASCII code, so AL = 0 and you test AH:

| Key | AH | Key | AH |
| --- | --- | --- | --- |
| Up | 48h | Left | 4Bh |
| Down | 50h | Right | 4Dh |`,
      code: `CHECK:  MOV AH, 01h
        INT 16h
        JZ NOKEY         ; nothing pressed
        MOV AH, 00h
        INT 16h          ; read it and remove it
        CMP AL, 27       ; Esc?
        JE QUIT
NOKEY:  NOP              ; move the object here
QUIT:   NOP`,
      lang: "asm",
      callout: { tone: "info", text: "The built-in simulator sends typed characters only, so the labs use the letters W, A, S and D. In DOSBox you can use the arrow keys too." },
    },
    {
      title: "Text memory at 0B800h",
      body: `The text screen of mode 03h is also an array, in segment **0B800h**. Each cell takes **two bytes**: first the character, then its attribute.

**offset = (row × 80 + column) × 2**

The cell at row 2, column 5 is at (160 + 5) × 2 = 330. Writing a word stores both bytes at once. The attribute goes in the high half, because it has the higher address.`,
      code: `MOV AX, 0B800h
MOV ES, AX
MOV DI, 330          ; row 2, column 5
MOV AH, 1Eh          ; yellow on blue
MOV AL, 'A'
MOV ES:[DI], AX`,
      lang: "asm",
    },
  ],
  visual: {
    kind: "stepper",
    focus: ["screen", "registers"],
    code: `.MODEL SMALL
.STACK 100h
.CODE
MAIN PROC
    MOV AX, 0013h
    INT 10h
    MOV AX, 0A000h
    MOV ES, AX
    CLD
    MOV DI, 12880     ; y = 40, x = 80
    MOV DX, 6         ; 6 rows
    MOV AL, 11        ; light cyan
ROW:
    MOV CX, 24        ; 24 pixels
    REP STOSB
    ADD DI, 296       ; 320 - 24
    DEC DX
    JNZ ROW
    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN`,
  },
  visualIntro: "Step through a small filled box, 24 × 6 pixels. Watch DI: it moves 24 bytes during `REP STOSB`, and then jumps to the start of the next row.",
  walkthrough: {
    title: "A framed box, written to video memory",
    intro: "FILLBOX fills any rectangle, described by five variables. MAIN calls it twice: once for a blue box, and once for a smaller yellow box inside it. The program uses graphics, so run it in the built-in simulator or in DOSBox.",
    filename: "BOX.ASM",
    code: `.MODEL SMALL
.STACK 100h
.DATA
X      DW 110
Y      DW 70
WID    DW 100
HGT    DW 60
COLOR  DB 9
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV AX, 0013h
    INT 10h
    MOV AX, 0A000h     ; video segment
    MOV ES, AX

    CALL FILLBOX       ; outer box

    ADD X, 10          ; inner box: 10 pixels
    ADD Y, 10          ;   smaller on every side
    SUB WID, 20
    SUB HGT, 20
    MOV COLOR, 14
    CALL FILLBOX

    MOV AH, 00h        ; wait for a key
    INT 16h
    MOV AX, 0003h
    INT 10h
    MOV AH, 4Ch
    INT 21h
MAIN ENDP

; Fills WID x HGT pixels from (X, Y) with COLOR.
; Needs ES = 0A000h.  Changes AX, BX, CX, DX, DI.
FILLBOX PROC
    MOV AX, Y
    MOV BX, 320
    MUL BX             ; AX = Y * 320
    ADD AX, X
    MOV DI, AX         ; first pixel
    SUB BX, WID        ; BX = 320 - WID
    MOV DX, HGT        ; rows left
    MOV AL, COLOR
    CLD
ROW:
    MOV CX, WID
    REP STOSB          ; one row
    ADD DI, BX         ; start of the next row
    DEC DX
    JNZ ROW
    RET
FILLBOX ENDP
END MAIN`,
    input: " ",
    notes: [
      { lines: [4, 8], text: "The description of the box: top left corner, size and color. The coordinates are words, because x can be larger than 255." },
      { lines: [11, 16], text: "DS points to the variables and ES to video memory. ES cannot be loaded with a constant, so the value goes through AX." },
      { lines: [18, 18], text: "The first box covers x = 110 to 209 and y = 70 to 129." },
      { lines: [20, 25], text: "Move the corner in by 10, and reduce each side by 20 (10 at both ends). Then draw again on top." },
      { lines: [27, 32], text: "Wait for a key, restore text mode and exit." },
      { lines: [37, 41], text: "offset = Y × 320 + X. For the first box this is 70 × 320 + 110 = 22,510. `MUL BX` also changes DX, which is not in use yet." },
      { lines: [42, 42], text: "BX still holds 320. After the subtraction it is the distance from the end of one row to the start of the next." },
      { lines: [43, 45], text: "DX counts rows, AL holds the color, and `CLD` makes DI move forward." },
      { lines: [46, 48], text: "CX must be loaded for **every** row, because `REP` counts it down to 0." },
      { lines: [49, 52], text: "Go to the next row and repeat until DX is 0." },
    ],
    expect: {
      vars: { X: [120], Y: [80], WID: [80], HGT: [40], COLOR: [14] },
      pixels: [
        [110, 70, 9],
        [209, 129, 9],
        [210, 129, 0],
        [109, 70, 0],
        [120, 80, 14],
        [199, 119, 14],
        [200, 120, 9],
      ],
      mode: 3,
    },
    activity: [
      "Compute the offset of the first pixel of the inner box by hand. Check DI at line 41 during the second call.",
      "Add a third call that draws a red box (color 4) in the center of the yellow one.",
      "Move line 47 above the label ROW. What appears on the screen, and why?",
      "Replace lines 38 and 39 with shifts, using 320 = 256 + 64. Which later line also needs a change?",
      "Fill the whole screen with color 1 before the first box, using one more call to FILLBOX.",
    ],
  },
  trace: {
    title: "The offset without MUL",
    intro: "This code computes y × 320 + x for y = 100 and x = 50, using 320 = 256 + 64. Which offset is left in AX?",
    code: `MOV AX, 100
MOV BX, AX
MOV CL, 8
SHL AX, CL
MOV CL, 6
SHL BX, CL
ADD AX, BX
ADD AX, 50`,
    watch: ["AX", "BX", "CL"],
  },
  check: {
    question: "In mode 13h, what is the offset of the pixel **x = 5, y = 3** in segment 0A000h?",
    options: ["965", "1603", "8", "15"],
    answer: 0,
    explanation: "3 × 320 + 5 = 965. The value 1603 comes from swapping x and y.",
    proof: { code: "MOV AX, 0013h\nINT 10h\nMOV AX, 0A000h\nMOV ES, AX\nMOV DI, 965\nMOV BYTE PTR ES:[DI], 7", expect: { pixels: [[5, 3, 7], [3, 5, 0]] } },
  },
  labs: [
    {
      id: "asm-13-lab1",
      filename: "OUTLINE.ASM",
      title: "A rectangle outline from two procedures",
      scenario: `Draw the **outline** of a rectangle, given by two opposite corners: (X1, Y1) is the top left and (X2, Y2) the bottom right. All four corners belong to the outline, and the inside stays empty.

You may draw the pixels with \`INT 10h\` or write them to video memory.`,
      tasks: [
        "Write `HLINE`: draw the row DX from x = X1 to x = X2.",
        "Write `VLINE`: draw the column CX from y = Y1 to y = Y2.",
        "In MAIN, call each procedure twice to draw the four sides in the color `INK`.",
        "Wait for a key and return to text mode.",
      ],
      hints: [
        "HLINE changes CX and VLINE changes DX. Load the other register before each call.",
        "Compare with the end point **after** drawing and incrementing, and continue while below or equal.",
        "Load AH and AL inside the loop: `MOV AH, 0Ch` and `MOV AL, INK`.",
      ],
      starterCode: `; OUTLINE.ASM   rectangle outline
.MODEL SMALL
.STACK 100h
.DATA
X1   DW 100
Y1   DW 50
X2   DW 220
Y2   DW 150
INK  DB 10
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV AX, 0013h
    INT 10h

    ; your code here: four calls

    MOV AH, 00h          ; wait for a key
    INT 16h
    MOV AX, 0003h
    INT 10h
    MOV AH, 4Ch
    INT 21h
MAIN ENDP

; HLINE:  draws row DX from X1 to X2
HLINE PROC
    ; your code here
    RET
HLINE ENDP

; VLINE:  draws column CX from Y1 to Y2
VLINE PROC
    ; your code here
    RET
VLINE ENDP
END MAIN
`,
      solutionCode: `; OUTLINE.ASM   rectangle outline
.MODEL SMALL
.STACK 100h
.DATA
X1   DW 100
Y1   DW 50
X2   DW 220
Y2   DW 150
INK  DB 10
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV AX, 0013h
    INT 10h

    MOV DX, Y1           ; top
    CALL HLINE
    MOV DX, Y2           ; bottom
    CALL HLINE
    MOV CX, X1           ; left
    CALL VLINE
    MOV CX, X2           ; right
    CALL VLINE

    MOV AH, 00h          ; wait for a key
    INT 16h
    MOV AX, 0003h
    INT 10h
    MOV AH, 4Ch
    INT 21h
MAIN ENDP

; HLINE:  draws row DX from X1 to X2
HLINE PROC
    MOV CX, X1
    MOV BH, 0
HDOT:
    MOV AH, 0Ch
    MOV AL, INK
    INT 10h
    INC CX
    CMP CX, X2
    JBE HDOT
    RET
HLINE ENDP

; VLINE:  draws column CX from Y1 to Y2
VLINE PROC
    MOV DX, Y1
    MOV BH, 0
VDOT:
    MOV AH, 0Ch
    MOV AL, INK
    INT 10h
    INC DX
    CMP DX, Y2
    JBE VDOT
    RET
VLINE ENDP
END MAIN
`,
      tests: [
        { name: "Four corners and four sides", input: " ", pixels: [[100, 50, 10], [220, 50, 10], [100, 150, 10], [220, 150, 10], [160, 50, 10], [160, 150, 10], [100, 100, 10], [220, 100, 10]] },
        { name: "The inside and outside stay empty", input: " ", pixels: [[160, 50, 10], [160, 100, 0], [101, 51, 0], [221, 100, 0], [99, 50, 0], [160, 151, 0]] },
        { name: "Another rectangle and color", input: " ", set: { X1: [0], Y1: [0], X2: [319], Y2: [199], INK: [4] }, pixels: [[0, 0, 4], [319, 0, 4], [0, 199, 4], [319, 199, 4], [160, 0, 4], [319, 100, 4], [160, 100, 0]] },
        { name: "Text mode is restored", input: " ", pixels: [[100, 50, 10]], mode: 3 },
      ],
      mustUse: [
        { pattern: "CALL HLINE", message: "Draw the horizontal sides with HLINE" },
        { pattern: "CALL VLINE", message: "Draw the vertical sides with VLINE" },
      ],
    },
    {
      id: "asm-13-lab2",
      filename: "MOVER.ASM",
      title: "Move a block with W, A, S and D",
      scenario: `Build the core of a small game. A yellow block of 8 × 8 pixels starts at (PX, PY) in mode 13h. The user moves it with the keyboard, 8 pixels at a time:

| Key | Move |
| --- | --- |
| W | up |
| S | down |
| A | left |
| D | right |
| Q | quit |

Capital and small letters both work, and other keys do nothing. The block must stay completely on the screen: a move that would leave it is ignored.`,
      tasks: [
        "Write `BLOCK`: fill 8 × 8 pixels at (PX, PY) with the color in `INK`.",
        "Draw the block in color 14, then start a loop that waits for a key with `INT 16h`.",
        "For each move: erase the block (color 0), update PX or PY, and draw it again.",
        "Ignore moves past the edges. The limits are 0 to 312 for PX and 0 to 192 for PY.",
        "On Q, return to text mode and exit.",
      ],
      hints: [
        "`OR AL, 20h` changes a capital letter to a small one and leaves small letters unchanged.",
        "You can erase first in every case, even when the key does nothing, because you draw again at the end of the loop.",
        "PX and PY always change by 8. Before moving left, check that PX is at least 8. Before moving right, check that PX is at most 304.",
        "Save the key before you call `BLOCK`, because the procedure changes AL. `PUSH AX` and `POP AX` work well.",
      ],
      starterCode: `; MOVER.ASM   W A S D move the block, Q quits
.MODEL SMALL
.STACK 100h
.DATA
PX   DW 160
PY   DW 96
INK  DB 14
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV AX, 0013h
    INT 10h
    MOV AX, 0A000h
    MOV ES, AX

    ; your code here: draw the block, then the key loop

    MOV AX, 0003h
    INT 10h
    MOV AH, 4Ch
    INT 21h
MAIN ENDP

; BLOCK:  fills 8 x 8 pixels at (PX, PY) with INK.  Needs ES = 0A000h.
BLOCK PROC
    ; your code here
    RET
BLOCK ENDP
END MAIN
`,
      solutionCode: `; MOVER.ASM   W A S D move the block, Q quits
.MODEL SMALL
.STACK 100h
.DATA
PX   DW 160
PY   DW 96
INK  DB 14
.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV AX, 0013h
    INT 10h
    MOV AX, 0A000h
    MOV ES, AX

    CALL BLOCK           ; first position
KEYS:
    MOV AH, 00h          ; wait for a key
    INT 16h
    OR AL, 20h           ; small letter
    CMP AL, 'q'
    JE QUIT

    PUSH AX              ; keep the key
    MOV INK, 0           ; erase the old block
    CALL BLOCK
    POP AX

    CMP AL, 'w'
    JE UP
    CMP AL, 's'
    JE DOWN
    CMP AL, 'a'
    JE LEFT
    CMP AL, 'd'
    JE RIGHT
    JMP DRAW             ; any other key

UP:
    CMP PY, 8
    JB DRAW
    SUB PY, 8
    JMP DRAW
DOWN:
    CMP PY, 184
    JA DRAW
    ADD PY, 8
    JMP DRAW
LEFT:
    CMP PX, 8
    JB DRAW
    SUB PX, 8
    JMP DRAW
RIGHT:
    CMP PX, 304
    JA DRAW
    ADD PX, 8

DRAW:
    MOV INK, 14          ; draw the new block
    CALL BLOCK
    JMP KEYS

QUIT:
    MOV AX, 0003h
    INT 10h
    MOV AH, 4Ch
    INT 21h
MAIN ENDP

; BLOCK:  fills 8 x 8 pixels at (PX, PY) with INK.  Needs ES = 0A000h.
BLOCK PROC
    MOV AX, PY
    MOV BX, 320
    MUL BX
    ADD AX, PX
    MOV DI, AX           ; first pixel
    MOV AL, INK
    MOV DX, 8            ; 8 rows
    CLD
BROW:
    MOV CX, 8
    REP STOSB
    ADD DI, 312          ; 320 - 8
    DEC DX
    JNZ BROW
    RET
BLOCK ENDP
END MAIN
`,
      tests: [
        { name: "Q at once: the block is at its first position", input: "q", vars: { PX: [160], PY: [96] }, pixels: [[160, 96, 14], [167, 103, 14], [168, 96, 0], [160, 104, 0]], mode: 3 },
        { name: "Right, right, down", input: "ddsq", vars: { PX: [176], PY: [104] }, pixels: [[176, 104, 14], [183, 111, 14]] },
        { name: "The old positions are erased", input: "dwq", vars: { PX: [168], PY: [88] }, pixels: [[168, 88, 14], [160, 96, 0], [168, 96, 0], [175, 103, 0]] },
        { name: "Capital letters work, other keys do nothing", input: "AxW1Q", vars: { PX: [152], PY: [88] }, pixels: [[152, 88, 14], [159, 95, 14]] },
        { name: "The block stops at the top left corner", input: "aawwq", set: { PX: [8], PY: [8] }, vars: { PX: [0], PY: [0] }, pixels: [[0, 0, 14], [7, 7, 14], [8, 8, 0]] },
        { name: "The block stops at the bottom right corner", input: "ddssq", set: { PX: [304], PY: [184] }, vars: { PX: [312], PY: [192] }, pixels: [[312, 192, 14], [319, 199, 14], [311, 199, 0]] },
      ],
      mustUse: [{ pattern: "INT 16H", message: "Read the keys with INT 16h" }],
    },
  ],
  quiz: [
    {
      kind: "mcq",
      prompt: "ES = 0A000h in mode 13h. Which pixel does `MOV BYTE PTR ES:[650], 4` change?",
      options: ["x = 2, y = 10", "x = 650, y = 0", "x = 325, y = 1", "x = 10, y = 2"],
      answer: 3,
      explanation: "650 = 2 × 320 + 10, so y = 2 and x = 10. Divide the offset by 320: the quotient is y and the remainder is x.",
      proof: { code: "MOV AX, 0013h\nINT 10h\nMOV AX, 0A000h\nMOV ES, AX\nMOV BYTE PTR ES:[650], 4", expect: { pixels: [[10, 2, 4], [2, 10, 0]] } },
    },
    {
      kind: "mcq",
      prompt: "Which registers does `REP STOSB` use to draw a horizontal line?",
      options: ["DS:SI = first pixel, AL = color, CX = length", "ES:DI = first pixel, AL = color, CX = length", "ES:DI = first pixel, AH = color, DX = length", "CX = x, DX = y, AL = color"],
      answer: 1,
      explanation: "`STOSB` always stores AL at ES:[DI], and `REP` counts with CX. The last option describes `INT 10h` with AH = 0Ch.",
      proof: { code: "MOV AX, 0013h\nINT 10h\nMOV AX, 0A000h\nMOV ES, AX\nCLD\nMOV DI, 320\nMOV AL, 6\nMOV CX, 5\nREP STOSB", expect: { pixels: [[0, 1, 6], [4, 1, 6], [5, 1, 0]], regs: { DI: 325, CX: 0 } } },
    },
    {
      kind: "mcq",
      prompt: "A game must keep moving while no key is pressed. Which call belongs in its loop?",
      options: ["`INT 16h` with AH = 01h, followed by AH = 00h only if ZF = 0", "`INT 16h` with AH = 00h in every step", "`INT 21h` with AH = 01h in every step", "`INT 16h` with AH = 01h, followed by AH = 00h only if ZF = 1"],
      answer: 0,
      explanation: "01h only checks, and ZF = 0 means that a key is ready. Then 00h reads it without waiting. The other functions stop the program until a key is pressed.",
      proof: { code: "MOV AH, 01h\nINT 16h", expect: { regs: { ZF: 1 } } },
    },
    {
      kind: "mcq",
      prompt: "Which offset in segment 0B800h holds the **character** at row 1, column 0 of the text screen?",
      options: ["1", "80", "160", "320"],
      answer: 2,
      explanation: "(1 × 80 + 0) × 2 = 160. Each cell takes two bytes, so one row takes 160 bytes.",
      proof: { code: "MOV AX, 0B800h\nMOV ES, AX\nMOV DI, 160\nMOV BYTE PTR ES:[DI], 'Z'", expect: { screen: [[1, 0, "Z"]] } },
    },
    {
      kind: "tf",
      prompt: "To move an object without leaving a trail, you first update its coordinates, then erase it, and then draw it.",
      answer: false,
      explanation: "The erase step must use the **old** coordinates. The correct order is erase, update, draw. If you update first, you erase the new place and the old picture stays.",
    },
    {
      kind: "short",
      prompt: "A program moves a ball across the screen. It works, but the ball crosses the screen so fast that nobody can see it. Name the missing step, give the instructions for a pause of 50,000 microseconds, and explain why an empty counting loop is a worse solution.",
      modelAnswer: "The delay is missing. After drawing, the program should call `INT 15h` with `AH = 86h`, `CX = 0` and `DX = 50000` (C350h), because CX:DX holds the time in microseconds. An empty loop takes a different time on each machine, so the ball would be too fast on a new computer and too slow on an old one.",
      rubric: ["Names the delay after drawing (1 point)", "Uses INT 15h with AH = 86h (1 point)", "Puts the time in CX:DX correctly (1 point)", "Explains that an empty loop depends on the speed of the machine (1 point)"],
    },
    {
      kind: "trace",
      prompt: "Two rows of a box are drawn. Give the final values in hexadecimal.",
      code: `      MOV AX, 0013h
      INT 10h
      MOV AX, 0A000h
      MOV ES, AX
      CLD
      MOV DI, 640
      MOV DX, 2
      MOV AL, 5
ROW:  MOV CX, 16
      REP STOSB
      ADD DI, 304
      DEC DX
      JNZ ROW`,
      lang: "asm",
      watch: ["CX", "DX", "DI"],
      answer: "CX=0000h\nDX=0000h\nDI=0500h",
      explanation: "Each pass moves DI by 16 + 304 = 320, exactly one row. After two rows DI = 640 + 640 = 1280 = 0500h. `REP` leaves CX = 0.",
    },
    {
      kind: "bugfix",
      prompt: "This code should fill a box of 40 × 10 pixels, but each row starts 40 pixels further to the right than the one above. What is wrong?",
      buggyCode: `      MOV AX, 0013h
      INT 10h
      MOV AX, 0A000h
      MOV ES, AX
      CLD
      MOV DI, 3220
      MOV DX, 10
      MOV AL, 3
ROW:  MOV CX, 40
      REP STOSB
      ADD DI, 320
      DEC DX
      JNZ ROW`,
      fixedCode: `      MOV AX, 0013h
      INT 10h
      MOV AX, 0A000h
      MOV ES, AX
      CLD
      MOV DI, 3220
      MOV DX, 10
      MOV AL, 3
ROW:  MOV CX, 40
      REP STOSB
      ADD DI, 280
      DEC DX
      JNZ ROW`,
      lang: "asm",
      options: [
        "CX must be loaded only once, before the loop",
        "`STD` is needed instead of `CLD`, so that DI returns to the left edge",
        "`REP STOSB` already moved DI by 40, so only 280 must be added",
        "The offset of the first pixel must be a multiple of 320",
      ],
      answer: 2,
      explanation: "After a row, DI points just past its last pixel. The start of the next row is 320 − 40 = 280 bytes further.",
    },
  ],
};

export default lesson;
