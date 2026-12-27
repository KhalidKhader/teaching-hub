// DOS and BIOS interrupt reference, following the course page
// (yassinebridi.github.io/asm-docs/8086_bios_and_dos_interrupts.html). Descriptions are our own.
//
// simulator: the built-in simulator (src/lib/emu8086/cpu.ts) implements it.
// online:    the lab's online emulator (yjdoc2) supports it directly.
//
// Examples are snippets. Those with data end with INT 20h, so that execution
// never runs into the data. In an .EXE program, use AH = 4Ch instead.

export interface IntRef {
  int: string;
  fn: string;
  title: string;
  group: "DOS (INT 21h)" | "Screen (INT 10h)" | "Keyboard (INT 16h)" | "System";
  input: string[];
  output: string[];
  example: string;
  note?: string;
  simulator: boolean;
  online: boolean;
}

const NO_FILES = "The simulator has no disk. Run this one in TASM or emu8086.";
const NO_MOUSE = "The simulator has no mouse. Run this one in TASM or emu8086.";

export const interrupts: IntRef[] = [
  /* ---------------- DOS (INT 21h) ---------------- */
  {
    int: "INT 21h",
    fn: "AH = 01h",
    title: "Read a character and show it",
    group: "DOS (INT 21h)",
    input: ["AH = 1"],
    output: ["AL = ASCII code of the key"],
    example: `MOV AH, 1
INT 21h          ; waits for a key
MOV BL, AL       ; keep the character`,
    note: "A digit arrives as a character: subtract 30h to get its value. For a special key such as an arrow, AL = 0 and a second call returns the key code.",
    simulator: true,
    online: true,
  },
  {
    int: "INT 21h",
    fn: "AH = 02h",
    title: "Print one character",
    group: "DOS (INT 21h)",
    input: ["AH = 2", "DL = character"],
    output: ["AL = the character printed"],
    example: `MOV AH, 2
MOV DL, 'A'
INT 21h          ; prints A`,
    note: "AL changes, so save AX if you still need it.",
    simulator: true,
    online: true,
  },
  {
    int: "INT 21h",
    fn: "AH = 06h",
    title: "Direct input or output, without waiting",
    group: "DOS (INT 21h)",
    input: ["AH = 6", "DL = character to print (0–254)", "DL = 255 to read a key"],
    output: ["Printing: AL = the character", "Reading: ZF = 1 if no key is waiting; otherwise ZF = 0 and AL = character"],
    example: `MOV AH, 6
MOV DL, 'A'
INT 21h          ; prints A
MOV DL, 255
INT 21h          ; reads a key if one is waiting
JZ NOKEY         ; ZF = 1: nothing was pressed
MOV BL, AL
NOKEY: NOP`,
    simulator: true,
    online: false,
  },
  {
    int: "INT 21h",
    fn: "AH = 07h",
    title: "Read a character without showing it",
    group: "DOS (INT 21h)",
    input: ["AH = 7"],
    output: ["AL = ASCII code of the key"],
    example: `MOV AH, 7
INT 21h          ; the key does not appear
MOV AH, 2
MOV DL, '*'
INT 21h          ; show a star instead`,
    note: "Useful for passwords. Unlike AH = 8, it does not react to Ctrl+C.",
    simulator: true,
    online: false,
  },
  {
    int: "INT 21h",
    fn: "AH = 08h",
    title: "Read a character without showing it (Ctrl+C works)",
    group: "DOS (INT 21h)",
    input: ["AH = 8"],
    output: ["AL = ASCII code of the key"],
    example: `MOV AH, 8
INT 21h          ; "press any key to continue"`,
    simulator: true,
    online: false,
  },
  {
    int: "INT 21h",
    fn: "AH = 09h",
    title: "Print a string",
    group: "DOS (INT 21h)",
    input: ["AH = 9", "DS:DX = address of a string that ends with `$`"],
    output: ["AL = 24h"],
    example: `LEA DX, MSG
MOV AH, 9
INT 21h          ; prints Hello
INT 20h
MSG DB 'Hello', 13, 10, '$'`,
    note: "Without the `$`, DOS keeps printing whatever follows in memory. In an .EXE program, load DS with @DATA first.",
    simulator: true,
    online: false,
  },
  {
    int: "INT 21h",
    fn: "AH = 0Ah",
    title: "Read a line of text",
    group: "DOS (INT 21h)",
    input: ["AH = 0Ah", "DS:DX = address of a buffer", "First byte of the buffer = maximum length, including Enter"],
    output: ["Second byte = number of characters typed, without Enter", "The characters start at the third byte and end with 13"],
    example: `LEA DX, BUFFER
MOV AH, 0Ah
INT 21h          ; read a line
MOV BL, BUFFER[1]   ; how many characters
MOV AL, BUFFER[2]   ; the first character
INT 20h
BUFFER DB 10, ?, 10 DUP(' ')`,
    note: "The text does not end with `$`. Add one yourself before you print it with AH = 9.",
    simulator: true,
    online: true,
  },
  {
    int: "INT 21h",
    fn: "AH = 0Bh",
    title: "Check whether a key is waiting",
    group: "DOS (INT 21h)",
    input: ["AH = 0Bh"],
    output: ["AL = 0 if no key is waiting", "AL = 0FFh if a key is waiting"],
    example: `MOV AH, 0Bh
INT 21h
CMP AL, 0
JE NOKEY         ; nothing was pressed
MOV AH, 7
INT 21h          ; read the waiting key
NOKEY: NOP`,
    note: "It does not remove the key: read it with AH = 1, 7 or 8.",
    simulator: true,
    online: false,
  },
  {
    int: "INT 21h",
    fn: "AH = 0Ch",
    title: "Empty the keyboard buffer, then read",
    group: "DOS (INT 21h)",
    input: ["AH = 0Ch", "AL = input function to run next: 1, 6, 7, 8 or 0Ah"],
    output: ["The same as the chosen function"],
    example: `MOV AH, 0Ch
MOV AL, 1
INT 21h          ; ignores old keys, then waits for a new one`,
    simulator: true,
    online: false,
  },
  {
    int: "INT 21h",
    fn: "AH = 2Ah",
    title: "Get the date",
    group: "DOS (INT 21h)",
    input: ["AH = 2Ah"],
    output: ["CX = year", "DH = month", "DL = day", "AL = day of the week (0 = Sunday)"],
    example: `MOV AH, 2Ah
INT 21h
MOV AL, DL
AAM              ; AH = tens of the day, AL = units
ADD AX, 3030h    ; two ASCII digits`,
    simulator: true,
    online: false,
  },
  {
    int: "INT 21h",
    fn: "AH = 2Ch",
    title: "Get the time",
    group: "DOS (INT 21h)",
    input: ["AH = 2Ch"],
    output: ["CH = hour (0–23)", "CL = minute", "DH = second", "DL = hundredths of a second"],
    example: `MOV AH, 2Ch
INT 21h
MOV AL, CH       ; the hour
CMP AL, 12
JB MORNG         ; before noon
SUB AL, 12
MORNG: NOP`,
    note: "DL is an easy source of a changing number for simple games.",
    simulator: true,
    online: false,
  },
  {
    int: "INT 21h",
    fn: "AH = 3Ch",
    title: "Create a file, or empty an existing one",
    group: "DOS (INT 21h)",
    input: ["AH = 3Ch", "CX = attributes (0 = normal, 1 = read-only, 2 = hidden)", "DS:DX = file name ending with 0"],
    output: ["CF = 0: AX = file handle", "CF = 1: AX = error code"],
    example: `MOV AH, 3Ch
MOV CX, 0        ; normal file
LEA DX, FNAME
INT 21h
JC FAILED        ; CF = 1: could not create it
MOV HANDLE, AX   ; keep the handle
FAILED: INT 20h
FNAME DB 'NOTES.TXT', 0
HANDLE DW ?`,
    note: NO_FILES,
    simulator: false,
    online: false,
  },
  {
    int: "INT 21h",
    fn: "AH = 3Dh",
    title: "Open an existing file",
    group: "DOS (INT 21h)",
    input: ["AH = 3Dh", "AL = 0 read, 1 write, 2 both", "DS:DX = file name ending with 0"],
    output: ["CF = 0: AX = file handle", "CF = 1: AX = error code (2 = file not found)"],
    example: `MOV AH, 3Dh
MOV AL, 0        ; open for reading
LEA DX, FNAME
INT 21h
JC FAILED        ; for example, AX = 2: file not found
MOV HANDLE, AX
FAILED: INT 20h
FNAME DB 'NOTES.TXT', 0
HANDLE DW ?`,
    note: NO_FILES,
    simulator: false,
    online: false,
  },
  {
    int: "INT 21h",
    fn: "AH = 3Eh",
    title: "Close a file",
    group: "DOS (INT 21h)",
    input: ["AH = 3Eh", "BX = file handle"],
    output: ["CF = 1 on error: AX = error code"],
    example: `MOV AH, 3Eh
MOV BX, HANDLE   ; from AH = 3Ch or 3Dh
INT 21h
INT 20h
HANDLE DW ?`,
    note: `Close every file you wrote, or the last data may be lost. ${NO_FILES}`,
    simulator: false,
    online: false,
  },
  {
    int: "INT 21h",
    fn: "AH = 3Fh",
    title: "Read from a file",
    group: "DOS (INT 21h)",
    input: ["AH = 3Fh", "BX = file handle", "CX = number of bytes to read", "DS:DX = buffer"],
    output: ["CF = 0: AX = bytes actually read (0 = end of file)", "CF = 1: AX = error code"],
    example: `MOV AH, 3Fh
MOV BX, HANDLE   ; from AH = 3Dh
MOV CX, 100
LEA DX, BUFFER
INT 21h          ; AX = bytes read
INT 20h
HANDLE DW ?
BUFFER DB 100 DUP(?)`,
    note: NO_FILES,
    simulator: false,
    online: false,
  },
  {
    int: "INT 21h",
    fn: "AH = 40h",
    title: "Write to a file",
    group: "DOS (INT 21h)",
    input: ["AH = 40h", "BX = file handle", "CX = number of bytes to write", "DS:DX = data"],
    output: ["CF = 0: AX = bytes actually written", "CF = 1: AX = error code"],
    example: `MOV AH, 40h
MOV BX, HANDLE   ; from AH = 3Ch
MOV CX, 5        ; length of the text
LEA DX, TEXT
INT 21h
INT 20h
HANDLE DW ?
TEXT DB 'Hello'`,
    note: `Handle 1 is the screen, so BX = 1 prints text of a known length without \`$\`. ${NO_FILES}`,
    simulator: false,
    online: false,
  },
  {
    int: "INT 21h",
    fn: "AH = 41h",
    title: "Delete a file",
    group: "DOS (INT 21h)",
    input: ["AH = 41h", "DS:DX = file name ending with 0"],
    output: ["CF = 1 on error: AX = error code"],
    example: `MOV AH, 41h
LEA DX, FNAME
INT 21h          ; there is no undo
INT 20h
FNAME DB 'NOTES.TXT', 0`,
    note: NO_FILES,
    simulator: false,
    online: false,
  },
  {
    int: "INT 21h",
    fn: "AH = 42h",
    title: "Move the position in a file",
    group: "DOS (INT 21h)",
    input: ["AH = 42h", "AL = measured from: 0 start, 1 current position, 2 end", "BX = file handle", "CX:DX = distance (signed)"],
    output: ["CF = 0: DX:AX = new position", "CF = 1: AX = error code"],
    example: `MOV AH, 42h
MOV AL, 2        ; from the end
MOV BX, HANDLE
MOV CX, 0
MOV DX, 0        ; distance 0: ready to append
INT 21h          ; DX:AX = size of the file
INT 20h
HANDLE DW ?`,
    note: NO_FILES,
    simulator: false,
    online: false,
  },
  {
    int: "INT 21h",
    fn: "AH = 4Ch",
    title: "End the program",
    group: "DOS (INT 21h)",
    input: ["AH = 4Ch", "AL = exit code (0 = success)"],
    output: ["Does not return"],
    example: `MOV AH, 4Ch
MOV AL, 0        ; exit code
INT 21h          ; back to DOS`,
    note: "The right way to end every .EXE program. In the lab you often see `MOV AX, 4C00h`, which sets AH and AL together.",
    simulator: true,
    online: false,
  },

  /* ---------------- Screen (INT 10h) ---------------- */
  {
    int: "INT 10h",
    fn: "AH = 00h",
    title: "Set the video mode",
    group: "Screen (INT 10h)",
    input: ["AH = 0", "AL = 00h: text 40×25", "AL = 03h: text 80×25, 16 colors", "AL = 13h: graphics 320×200, 256 colors"],
    output: ["The screen is cleared"],
    example: `MOV AH, 0
MOV AL, 13h      ; graphics, 320 × 200
INT 10h`,
    note: "Set mode 03h again before the program ends, or DOS stays in graphics mode.",
    simulator: true,
    online: false,
  },
  {
    int: "INT 10h",
    fn: "AH = 01h",
    title: "Set the cursor shape",
    group: "Screen (INT 10h)",
    input: ["AH = 1", "CH = first line of the cursor (bits 0–4); bit 5 = 1 hides it", "CL = last line of the cursor (bits 0–4)"],
    output: ["None"],
    example: `MOV AH, 1
MOV CH, 32       ; bit 5 = 1: hide the cursor
MOV CL, 0
INT 10h
MOV CH, 6
MOV CL, 7
INT 10h          ; normal cursor again`,
    simulator: true,
    online: false,
  },
  {
    int: "INT 10h",
    fn: "AH = 02h",
    title: "Move the cursor",
    group: "Screen (INT 10h)",
    input: ["AH = 2", "DH = row (0–24)", "DL = column (0–79)", "BH = page (0)"],
    output: ["None"],
    example: `MOV AH, 2
MOV BH, 0
MOV DH, 10       ; row
MOV DL, 20       ; column
INT 10h
MOV DL, '#'
INT 21h          ; AH is still 2: prints # there`,
    note: "The numbering starts at 0: the top left corner is row 0, column 0.",
    simulator: true,
    online: false,
  },
  {
    int: "INT 10h",
    fn: "AH = 03h",
    title: "Get the cursor position",
    group: "Screen (INT 10h)",
    input: ["AH = 3", "BH = page (0)"],
    output: ["DH = row", "DL = column", "CH, CL = cursor shape"],
    example: `MOV AH, 3
MOV BH, 0
INT 10h          ; DH = row, DL = column
INC DH
MOV AH, 2
INT 10h          ; one row down, same column`,
    note: "CX changes too. Save it if it is your loop counter.",
    simulator: true,
    online: false,
  },
  {
    int: "INT 10h",
    fn: "AH = 05h",
    title: "Choose the visible page",
    group: "Screen (INT 10h)",
    input: ["AH = 5", "AL = page (0–7)"],
    output: ["None"],
    example: `MOV AH, 5
MOV AL, 0        ; show page 0
INT 10h`,
    simulator: true,
    online: false,
  },
  {
    int: "INT 10h",
    fn: "AH = 06h",
    title: "Scroll up, or clear the screen",
    group: "Screen (INT 10h)",
    input: ["AH = 6", "AL = number of lines (0 = clear the window)", "BH = color of the new lines", "CH, CL = top row, left column", "DH, DL = bottom row, right column"],
    output: ["None"],
    example: `MOV AX, 0600h    ; AH = 6, AL = 0: clear
MOV BH, 1Fh      ; white on blue
MOV CX, 0        ; from row 0, column 0
MOV DX, 184Fh    ; to row 24, column 79
INT 10h`,
    note: "The cursor does not move. Use AH = 2 to put it back at the top.",
    simulator: true,
    online: false,
  },
  {
    int: "INT 10h",
    fn: "AH = 07h",
    title: "Scroll down",
    group: "Screen (INT 10h)",
    input: ["AH = 7", "AL = number of lines (0 = clear the window)", "BH = color of the new lines", "CH, CL = top row, left column", "DH, DL = bottom row, right column"],
    output: ["None"],
    example: `MOV AX, 0701h    ; one line down
MOV BH, 07h      ; light gray on black
MOV CX, 0
MOV DX, 184Fh    ; the whole screen
INT 10h`,
    simulator: true,
    online: false,
  },
  {
    int: "INT 10h",
    fn: "AH = 08h",
    title: "Read the character at the cursor",
    group: "Screen (INT 10h)",
    input: ["AH = 8", "BH = page (0)"],
    output: ["AL = character", "AH = color"],
    example: `MOV AH, 8
MOV BH, 0
INT 10h          ; AL = character, AH = color`,
    simulator: true,
    online: false,
  },
  {
    int: "INT 10h",
    fn: "AH = 09h",
    title: "Write a character in color",
    group: "Screen (INT 10h)",
    input: ["AH = 9", "AL = character", "BL = color (background × 16 + text)", "BH = page (0)", "CX = number of copies"],
    output: ["None"],
    example: `MOV AH, 9
MOV AL, '*'
MOV BH, 0
MOV BL, 0Eh      ; yellow on black
MOV CX, 5
INT 10h          ; five yellow stars`,
    note: "The cursor does not move. Move it with AH = 2 before the next character.",
    simulator: true,
    online: false,
  },
  {
    int: "INT 10h",
    fn: "AH = 0Ah",
    title: "Write a character, keep the color",
    group: "Screen (INT 10h)",
    input: ["AH = 0Ah", "AL = character", "BH = page (0)", "CX = number of copies"],
    output: ["None"],
    example: `MOV AH, 0Ah
MOV AL, '-'
MOV BH, 0
MOV CX, 20
INT 10h          ; a line of 20 dashes`,
    note: "The cursor does not move.",
    simulator: true,
    online: true,
  },
  {
    int: "INT 10h",
    fn: "AH = 0Ch",
    title: "Draw one pixel",
    group: "Screen (INT 10h)",
    input: ["AH = 0Ch", "AL = color", "CX = column (x)", "DX = row (y)", "BH = page (0)"],
    output: ["None"],
    example: `MOV AX, 13h
INT 10h          ; graphics mode first
MOV AH, 0Ch
MOV AL, 4        ; red
MOV CX, 10       ; x
MOV DX, 20       ; y
INT 10h`,
    note: "Works only in a graphics mode.",
    simulator: true,
    online: false,
  },
  {
    int: "INT 10h",
    fn: "AH = 0Dh",
    title: "Read the color of a pixel",
    group: "Screen (INT 10h)",
    input: ["AH = 0Dh", "CX = column (x)", "DX = row (y)", "BH = page (0)"],
    output: ["AL = color"],
    example: `MOV AX, 13h
INT 10h          ; graphics mode first
MOV CX, 10
MOV DX, 20
MOV AX, 0C04h
INT 10h          ; draw a red pixel
MOV AH, 0Dh
INT 10h          ; AL = 4`,
    simulator: true,
    online: false,
  },
  {
    int: "INT 10h",
    fn: "AH = 0Eh",
    title: "Print a character and move the cursor",
    group: "Screen (INT 10h)",
    input: ["AH = 0Eh", "AL = character", "BH = page (0)"],
    output: ["None"],
    example: `MOV AH, 0Eh
MOV BH, 0
MOV AL, 'H'
INT 10h
MOV AL, 'i'
INT 10h          ; prints Hi`,
    note: "Takes the character in AL and leaves AX unchanged, unlike INT 21h / AH = 2.",
    simulator: true,
    online: false,
  },
  {
    int: "INT 10h",
    fn: "AH = 13h",
    title: "Write a string at a position",
    group: "Screen (INT 10h)",
    input: ["AH = 13h", "AL = 1: move the cursor to the end; 0: leave it", "BH = page (0)", "BL = color", "CX = length", "DH, DL = row, column", "ES:BP = address of the string"],
    output: ["None"],
    example: `MOV AX, 1301h    ; AH = 13h, AL = 1
MOV BX, 000Ah    ; page 0, light green
MOV CX, 5        ; length
MOV DX, 0510h    ; row 5, column 16
LEA BP, MSG
INT 10h
INT 20h
MSG DB 'Hello'`,
    note: "The string is at **ES**:BP and needs no `$`. In an .EXE program, load ES with @DATA too.",
    simulator: true,
    online: true,
  },
  {
    int: "INT 10h",
    fn: "AX = 1003h",
    title: "Blinking text or bright backgrounds",
    group: "Screen (INT 10h)",
    input: ["AX = 1003h", "BL = 0: 16 background colors", "BL = 1: 8 background colors, and bit 7 makes the text blink", "BH = 0"],
    output: ["None"],
    example: `MOV AX, 1003h
MOV BX, 0        ; bright backgrounds, no blinking
INT 10h`,
    note: "The simulator accepts this call but always shows 16 background colors, without blinking.",
    simulator: true,
    online: false,
  },

  /* ---------------- Keyboard (INT 16h) ---------------- */
  {
    int: "INT 16h",
    fn: "AH = 00h",
    title: "Wait for a key",
    group: "Keyboard (INT 16h)",
    input: ["AH = 0"],
    output: ["AL = ASCII code (0 for special keys)", "AH = scan code of the key"],
    example: `MOV AH, 0
INT 16h          ; nothing is shown
CMP AL, 27       ; was it Esc?`,
    note: "Best for arrow keys: AL = 0, and AH = 48h up, 50h down, 4Bh left, 4Dh right.",
    simulator: true,
    online: false,
  },
  {
    int: "INT 16h",
    fn: "AH = 01h",
    title: "Check for a key without waiting",
    group: "Keyboard (INT 16h)",
    input: ["AH = 1"],
    output: ["ZF = 1: no key is waiting", "ZF = 0: AL = ASCII code, AH = scan code"],
    example: `MOV AH, 1
INT 16h
JZ NOKEY         ; no key: the game continues
MOV AH, 0
INT 16h          ; remove the key from the buffer
NOKEY: NOP`,
    note: "The key stays in the buffer until you read it with AH = 0.",
    simulator: true,
    online: false,
  },

  /* ---------------- System ---------------- */
  {
    int: "INT 1Ah",
    fn: "AH = 00h",
    title: "Get the clock ticks since midnight",
    group: "System",
    input: ["AH = 0"],
    output: ["CX:DX = number of ticks (about 18.2 per second)", "AL = 0 if midnight has not passed since the last call"],
    example: `MOV AH, 0
INT 1Ah          ; CX:DX = ticks
MOV AX, DX
MOV DX, 0
MOV BX, 6
DIV BX           ; DX = remainder, 0 to 5
INC DX           ; a dice roll, 1 to 6`,
    simulator: true,
    online: false,
  },
  {
    int: "INT 15h",
    fn: "AH = 86h",
    title: "Wait for a while",
    group: "System",
    input: ["AH = 86h", "CX:DX = time in microseconds"],
    output: ["CF = 1 on error"],
    example: `MOV AH, 86h
MOV CX, 0007h    ; 0007A120h = 500,000 µs
MOV DX, 0A120h
INT 15h          ; wait half a second`,
    simulator: true,
    online: false,
  },
  {
    int: "INT 20h",
    fn: "No function number",
    title: "End a .COM program",
    group: "System",
    input: ["CS = segment of the PSP (always true in a .COM program)"],
    output: ["Does not return"],
    example: `MOV AH, 2
MOV DL, '!'
INT 21h
INT 20h          ; back to DOS`,
    note: "Not for .EXE programs, where CS is different. Use INT 21h / AH = 4Ch there.",
    simulator: true,
    online: false,
  },
  {
    int: "INT 3",
    fn: "No function number",
    title: "Breakpoint",
    group: "System",
    input: ["None"],
    output: ["The debugger stops here and shows the registers"],
    example: `MOV AX, 5
INT 3            ; pause: look at AX
ADD AX, 1`,
    note: "Not on the course page. It is useful with the simulator, the online emulator and Turbo Debugger.",
    simulator: true,
    online: true,
  },
  {
    int: "INT 11h",
    fn: "No function number",
    title: "Get the list of installed equipment",
    group: "System",
    input: ["None"],
    output: ["AX = one bit or bit field for each device"],
    example: `INT 11h
TEST AX, 1       ; bit 0: is there a floppy drive?`,
    simulator: true,
    online: false,
  },
  {
    int: "INT 12h",
    fn: "No function number",
    title: "Get the memory size",
    group: "System",
    input: ["None"],
    output: ["AX = conventional memory in KB, usually 640"],
    example: `INT 12h          ; AX = 640`,
    simulator: true,
    online: false,
  },
  {
    int: "INT 33h",
    fn: "AX = 0000h",
    title: "Start the mouse",
    group: "System",
    input: ["AX = 0"],
    output: ["AX = 0FFFFh if there is a mouse, otherwise 0", "BX = number of buttons"],
    example: `MOV AX, 0
INT 33h
CMP AX, 0
JE NOMOUS        ; no mouse driver
MOV AX, 1
INT 33h          ; show the pointer
NOMOUS: NOP`,
    note: NO_MOUSE,
    simulator: false,
    online: false,
  },
  {
    int: "INT 33h",
    fn: "AX = 0001h",
    title: "Show the mouse pointer",
    group: "System",
    input: ["AX = 1"],
    output: ["None"],
    example: `MOV AX, 1
INT 33h`,
    note: NO_MOUSE,
    simulator: false,
    online: false,
  },
  {
    int: "INT 33h",
    fn: "AX = 0002h",
    title: "Hide the mouse pointer",
    group: "System",
    input: ["AX = 2"],
    output: ["None"],
    example: `MOV AX, 2
INT 33h`,
    note: `Hide it before you draw on the screen, then show it again. ${NO_MOUSE}`,
    simulator: false,
    online: false,
  },
  {
    int: "INT 33h",
    fn: "AX = 0003h",
    title: "Get the mouse position and buttons",
    group: "System",
    input: ["AX = 3"],
    output: ["BX = 1 left button, 2 right button, 3 both", "CX = x", "DX = y"],
    example: `WAITCL: MOV AX, 3
INT 33h
TEST BX, 1       ; left button?
JZ WAITCL        ; wait for a click
SHR CX, 1        ; mode 13h: x is doubled`,
    note: NO_MOUSE,
    simulator: false,
    online: false,
  },
];

/** The 16 text colors. An attribute byte is background × 16 + text. */
export const colors: { value: number; name: string; hex: string }[] = [
  { value: 0x0, name: "Black", hex: "#000000" },
  { value: 0x1, name: "Blue", hex: "#0000AA" },
  { value: 0x2, name: "Green", hex: "#00AA00" },
  { value: 0x3, name: "Cyan", hex: "#00AAAA" },
  { value: 0x4, name: "Red", hex: "#AA0000" },
  { value: 0x5, name: "Magenta", hex: "#AA00AA" },
  { value: 0x6, name: "Brown", hex: "#AA5500" },
  { value: 0x7, name: "Light gray", hex: "#AAAAAA" },
  { value: 0x8, name: "Dark gray", hex: "#555555" },
  { value: 0x9, name: "Light blue", hex: "#5555FF" },
  { value: 0xa, name: "Light green", hex: "#55FF55" },
  { value: 0xb, name: "Light cyan", hex: "#55FFFF" },
  { value: 0xc, name: "Light red", hex: "#FF5555" },
  { value: 0xd, name: "Light magenta", hex: "#FF55FF" },
  { value: 0xe, name: "Yellow", hex: "#FFFF55" },
  { value: 0xf, name: "White", hex: "#FFFFFF" },
];
