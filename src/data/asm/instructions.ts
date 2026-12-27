// 8086 instruction sheet, following the course's reference sheet
// (eng.auburn.edu/~sylee/ee2220/8086_instruction_set.html). Descriptions are
// our own; every example runs on the built-in simulator and is verified by
// `npm run verify:asm`. A `note` says where we correct or restrict the sheet.
import type { AsmExpect } from "../../types/content";

export type InstrCategory =
  | "Data Transfer"
  | "Arithmetic"
  | "Logic & Shift"
  | "Compare & Jump"
  | "Loop"
  | "Stack & Procedure"
  | "Interrupt & I/O"
  | "String"
  | "Flag & Control";

/** r = depends on the result, 0 = cleared, 1 = set, ? = undefined, - = unchanged. */
export type FlagEffect = "r" | "0" | "1" | "?" | "-";

export interface InstrRef {
  name: string;
  aliases?: string[];
  category: InstrCategory;
  summary: string;
  operands: string[];
  rules: string[];
  flags: { C: FlagEffect; Z: FlagEffect; S: FlagEffect; O: FlagEffect; P: FlagEffect; A: FlagEffect } | "unchanged" | string;
  operation: string;
  example: string;
  exampleInput?: string;
  exampleExpect?: AsmExpect;
  note?: string;
}

/** Flags in the sheet's order: C Z S O P A. */
const f = (s: string) => {
  const [C, Z, S, O, P, A] = s.split("") as FlagEffect[];
  return { C, Z, S, O, P, A };
};

const NONE = ["No operands"];
const BINARY = ["REG, memory", "memory, REG", "REG, REG", "memory, immediate", "REG, immediate"];
const UNARY = ["REG", "memory"];
const SHIFTS = ["REG, 1", "REG, CL", "memory, 1", "memory, CL"];
const LABEL = ["label"];

const SAME_SIZE = "Both operands must have the same size.";
const ONE_MEM = "At most one operand can be in memory.";
const NO_SREG = "Segment registers are not allowed.";
const NEED_SIZE = "Write `BYTE PTR` or `WORD PTR` when only `[BX]`-style memory is given.";
const SHORT = "Reaches only −128 to +127 bytes from the next instruction.";
const COUNT = "On the 8086 the count is 1 or CL. Load larger counts into CL first.";
const COUNT_NOTE = "The sheet lists any immediate count. The 8086 itself only encodes 1 and CL; emu8086 expands larger counts into several shifts.";
const SHIFT_FLAGS = "The sheet shows only CF and OF, but shifts also set ZF, SF and PF. OF is defined only for a shift by 1.";
const STR_DF = "CLD makes the index registers go up; STD makes them go down.";

export const instructions: InstrRef[] = [
  /* ---------------- Data Transfer ---------------- */
  {
    name: "MOV",
    category: "Data Transfer",
    summary: "Copy the source into the destination.",
    operands: ["REG, memory", "memory, REG", "REG, REG", "memory, immediate", "REG, immediate", "SREG, memory", "memory, SREG", "REG, SREG", "SREG, REG"],
    rules: [SAME_SIZE, ONE_MEM, "A constant cannot go straight into a segment register: use AX in between.", "Segment to segment is not allowed, and CS and IP can never be the destination."],
    flags: "unchanged",
    operation: "destination = source",
    example: `MOV AX, 1234h    ; constant to register
MOV BL, AH       ; BL = 12h
MOV TOTAL, AX    ; register to memory
MOV CX, TOTAL    ; memory to register: CX = 1234h
INT 20h
TOTAL DW 0`,
    exampleExpect: { regs: { BL: 0x12, CX: 0x1234 }, vars: { TOTAL: [0x1234] } },
  },
  {
    name: "XCHG",
    category: "Data Transfer",
    summary: "Swap the values of the two operands.",
    operands: ["REG, memory", "memory, REG", "REG, REG"],
    rules: [SAME_SIZE, ONE_MEM, "Constants and segment registers are not allowed."],
    flags: "unchanged",
    operation: "operand1 ↔ operand2",
    example: `MOV AL, 5
MOV AH, 2
XCHG AL, AH      ; AL = 2, AH = 5`,
    exampleExpect: { regs: { AL: 2, AH: 5 } },
  },
  {
    name: "LEA",
    category: "Data Transfer",
    summary: "Load the offset (address) of a memory operand, not its contents.",
    operands: ["REG, memory"],
    rules: ["The destination must be a 16-bit register.", "Use LEA when the address contains registers. For a plain variable, `MOV REG, OFFSET name` gives the same result."],
    flags: "unchanged",
    operation: "REG = offset of memory",
    example: `MOV SI, 2
LEA BX, TABLE[SI]   ; BX = address of the third byte
MOV AL, [BX]        ; AL = 30
INT 20h
TABLE DB 10, 20, 30`,
    exampleExpect: { regs: { AL: 30 } },
  },
  {
    name: "LDS",
    category: "Data Transfer",
    summary: "Load a far pointer: the first word goes to a register, the second to DS.",
    operands: ["REG, memory"],
    rules: ["The memory operand holds two words: offset, then segment.", "DS changes, so your own variables are out of reach until you restore it."],
    flags: "unchanged",
    operation: "REG = first word; DS = second word",
    example: `PUSH DS              ; keep the old DS
LDS SI, DWORD PTR FARPTR   ; SI = 1234h, DS = 5678h
MOV DX, DS           ; DX = 5678h
POP DS               ; restore DS
INT 20h
FARPTR DW 1234h, 5678h`,
    exampleExpect: { regs: { SI: 0x1234, DX: 0x5678 } },
  },
  {
    name: "LES",
    category: "Data Transfer",
    summary: "Load a far pointer: the first word goes to a register, the second to ES.",
    operands: ["REG, memory"],
    rules: ["The memory operand holds two words: offset, then segment.", "Safer than LDS, because DS stays the same."],
    flags: "unchanged",
    operation: "REG = first word; ES = second word",
    example: `LES DI, DWORD PTR SCREEN   ; ES:DI = B800h:00A0h
MOV BYTE PTR ES:[DI], 'A'  ; 'A' at row 1, column 0
INT 20h
SCREEN DW 00A0h, 0B800h`,
    exampleExpect: { regs: { DI: 0xa0, ES: 0xb800 }, screen: [[1, 0, "A"]] },
  },
  {
    name: "XLATB",
    aliases: ["XLAT"],
    category: "Data Transfer",
    summary: "Replace AL with the table entry at position AL.",
    operands: NONE,
    rules: ["BX must hold the offset of a table in DS.", "AL is read as an unsigned index, 0–255."],
    flags: "unchanged",
    operation: "AL = DS:[BX + AL]",
    example: `LEA BX, HEXTAB
MOV AL, 11
XLATB            ; AL = 'B'
INT 20h
HEXTAB DB '0123456789ABCDEF'`,
    exampleExpect: { regs: { AL: 0x42 } },
  },
  {
    name: "LAHF",
    category: "Data Transfer",
    summary: "Copy the low byte of the flags register into AH.",
    operands: NONE,
    rules: ["Bits 7, 6, 4, 2 and 0 of AH receive SF, ZF, AF, PF and CF.", "OF is not in the low byte, so it is not copied."],
    flags: "unchanged",
    operation: "AH = low byte of FLAGS",
    example: `STC              ; CF = 1
LAHF             ; copy the flags to AH
AND AH, 1        ; AH = 1: only the CF bit is kept`,
    exampleExpect: { regs: { AH: 1 } },
  },
  {
    name: "SAHF",
    category: "Data Transfer",
    summary: "Copy AH into the low byte of the flags register.",
    operands: NONE,
    rules: ["Sets SF, ZF, AF, PF and CF from bits 7, 6, 4, 2 and 0 of AH.", "OF does not change."],
    flags: f("rrr-rr"),
    operation: "low byte of FLAGS = AH",
    example: `MOV AH, 01000001b   ; bit 6 = ZF, bit 0 = CF
SAHF                ; ZF = 1, CF = 1, SF = 0`,
    exampleExpect: { regs: { ZF: 1, CF: 1, SF: 0 } },
    note: "The sheet marks OF as changed. OF is bit 11, outside the byte that SAHF writes, so it stays as it was.",
  },

  /* ---------------- Arithmetic ---------------- */
  {
    name: "ADD",
    category: "Arithmetic",
    summary: "Add the source to the destination.",
    operands: BINARY,
    rules: [SAME_SIZE, ONE_MEM, NO_SREG],
    flags: f("rrrrrr"),
    operation: "operand1 = operand1 + operand2",
    example: `MOV AL, 200
ADD AL, 100      ; 300 does not fit: AL = 44, CF = 1`,
    exampleExpect: { regs: { AL: 44, CF: 1 } },
  },
  {
    name: "ADC",
    category: "Arithmetic",
    summary: "Add with carry. Used for numbers longer than 16 bits.",
    operands: BINARY,
    rules: [SAME_SIZE, ONE_MEM, "Add the low words with ADD first, then the high words with ADC."],
    flags: f("rrrrrr"),
    operation: "operand1 = operand1 + operand2 + CF",
    example: `; DX:AX = 0001FFFFh + 00000001h
MOV DX, 1
MOV AX, 0FFFFh
ADD AX, 1        ; AX = 0, CF = 1
ADC DX, 0        ; DX = 1 + 0 + CF = 2`,
    exampleExpect: { regs: { DX: 2, AX: 0 } },
  },
  {
    name: "SUB",
    category: "Arithmetic",
    summary: "Subtract the source from the destination.",
    operands: BINARY,
    rules: [SAME_SIZE, ONE_MEM, NO_SREG, "CF = 1 means that an unsigned borrow was needed."],
    flags: f("rrrrrr"),
    operation: "operand1 = operand1 − operand2",
    example: `MOV AL, 5
SUB AL, 6        ; AL = 0FFh (−1), CF = 1, SF = 1`,
    exampleExpect: { regs: { AL: 0xff, CF: 1, SF: 1 } },
  },
  {
    name: "SBB",
    category: "Arithmetic",
    summary: "Subtract with borrow. Used for numbers longer than 16 bits.",
    operands: BINARY,
    rules: [SAME_SIZE, ONE_MEM, "Subtract the low words with SUB first, then the high words with SBB."],
    flags: f("rrrrrr"),
    operation: "operand1 = operand1 − operand2 − CF",
    example: `STC              ; CF = 1
MOV AL, 5
SBB AL, 3        ; AL = 5 − 3 − 1 = 1`,
    exampleExpect: { regs: { AL: 1 } },
  },
  {
    name: "INC",
    category: "Arithmetic",
    summary: "Add 1.",
    operands: UNARY,
    rules: [NEED_SIZE, "CF does not change, even when the value wraps to 0."],
    flags: f("-rrrrr"),
    operation: "operand = operand + 1",
    example: `MOV AL, 0FFh
CLC
INC AL           ; AL = 0, ZF = 1, CF is still 0`,
    exampleExpect: { regs: { AL: 0, ZF: 1, CF: 0 } },
  },
  {
    name: "DEC",
    category: "Arithmetic",
    summary: "Subtract 1.",
    operands: UNARY,
    rules: [NEED_SIZE, "CF does not change. Use ZF to detect zero."],
    flags: f("-rrrrr"),
    operation: "operand = operand − 1",
    example: `MOV CX, 1
DEC CX           ; CX = 0, ZF = 1`,
    exampleExpect: { regs: { CX: 0, ZF: 1 } },
  },
  {
    name: "NEG",
    category: "Arithmetic",
    summary: "Change the sign (two's complement).",
    operands: UNARY,
    rules: [NEED_SIZE, "CF = 0 only when the operand was 0."],
    flags: f("rrrrrr"),
    operation: "operand = 0 − operand",
    example: `MOV AL, 5
NEG AL           ; AL = 0FBh = −5, CF = 1`,
    exampleExpect: { regs: { AL: 0xfb, CF: 1 } },
  },
  {
    name: "MUL",
    category: "Arithmetic",
    summary: "Unsigned multiplication by AL or AX.",
    operands: UNARY,
    rules: ["The other factor is always AL (byte) or AX (word).", "A constant is not allowed: load it into a register first.", "A word MUL overwrites DX.", "CF = OF = 0 when the upper half of the result is 0."],
    flags: f("r??r??"),
    operation: "byte: AX = AL × operand\nword: DX:AX = AX × operand",
    example: `MOV AL, 200
MOV BL, 4
MUL BL           ; AX = 800 = 0320h, CF = 1`,
    exampleExpect: { regs: { AX: 800, CF: 1 } },
  },
  {
    name: "IMUL",
    category: "Arithmetic",
    summary: "Signed multiplication by AL or AX.",
    operands: UNARY,
    rules: ["The other factor is always AL (byte) or AX (word).", "CF = OF = 0 when the result fits in the lower half as a signed number."],
    flags: f("r??r??"),
    operation: "byte: AX = AL × operand\nword: DX:AX = AX × operand",
    example: `MOV AL, -2
MOV BL, 4
IMUL BL          ; AX = 0FFF8h = −8, CF = 0`,
    exampleExpect: { regs: { AX: 0xfff8, CF: 0 } },
  },
  {
    name: "DIV",
    category: "Arithmetic",
    summary: "Unsigned division with quotient and remainder.",
    operands: UNARY,
    rules: ["Byte divisor: clear AH first, because all of AX is divided.", "Word divisor: clear DX first, because DX:AX is divided.", "A zero divisor, or a quotient that does not fit, stops the program with a divide error (INT 0)."],
    flags: f("??????"),
    operation: "byte: AL = AX ÷ operand, AH = remainder\nword: AX = DX:AX ÷ operand, DX = remainder",
    example: `MOV AX, 203
MOV BL, 4
DIV BL           ; AL = 50, AH = 3`,
    exampleExpect: { regs: { AL: 50, AH: 3 } },
  },
  {
    name: "IDIV",
    category: "Arithmetic",
    summary: "Signed division with quotient and remainder.",
    operands: UNARY,
    rules: ["Extend the sign first: CBW before a byte division, CWD before a word division.", "The quotient is rounded toward zero, and the remainder has the sign of the dividend."],
    flags: f("??????"),
    operation: "byte: AL = AX ÷ operand, AH = remainder\nword: AX = DX:AX ÷ operand, DX = remainder",
    example: `MOV AX, -203
MOV BL, 4
IDIV BL          ; AL = 0CEh = −50, AH = 0FDh = −3`,
    exampleExpect: { regs: { AL: 0xce, AH: 0xfd } },
  },
  {
    name: "CBW",
    category: "Arithmetic",
    summary: "Extend the signed byte in AL to the word AX.",
    operands: NONE,
    rules: ["Use it before a signed byte division.", "For unsigned values, use `MOV AH, 0` instead."],
    flags: "unchanged",
    operation: "AH = 0FFh if bit 7 of AL is 1, otherwise 0",
    example: `MOV AL, -5       ; AL = 0FBh
CBW              ; AX = 0FFFBh, still −5`,
    exampleExpect: { regs: { AX: 0xfffb } },
  },
  {
    name: "CWD",
    category: "Arithmetic",
    summary: "Extend the signed word in AX to the doubleword DX:AX.",
    operands: NONE,
    rules: ["Use it before a signed word division.", "For unsigned values, use `XOR DX, DX` instead."],
    flags: "unchanged",
    operation: "DX = 0FFFFh if bit 15 of AX is 1, otherwise 0",
    example: `MOV AX, -100
CWD              ; DX = 0FFFFh
MOV BX, 7
IDIV BX          ; AX = −14, DX = −2`,
    exampleExpect: { regs: { AX: 0xfff2, DX: 0xfffe } },
  },
  {
    name: "AAA",
    category: "Arithmetic",
    summary: "Correct AL after adding two unpacked BCD digits or ASCII digits.",
    operands: NONE,
    rules: ["Use it right after a byte ADD or ADC on AL.", "Set AH to 0 first if you want AX to hold the two-digit result."],
    flags: f("r????r"),
    operation: "if low nibble of AL > 9 or AF = 1:\n  AL = AL + 6, AH = AH + 1, AF = CF = 1\nelse AF = CF = 0\nclear the high nibble of AL",
    example: `MOV AX, 9        ; AH = 0, AL = 9
ADD AL, 6        ; AL = 0Fh
AAA              ; AH = 1, AL = 5: decimal 15`,
    exampleExpect: { regs: { AX: 0x0105 } },
  },
  {
    name: "AAS",
    category: "Arithmetic",
    summary: "Correct AL after subtracting two unpacked BCD digits.",
    operands: NONE,
    rules: ["Use it right after a byte SUB or SBB on AL.", "A borrow is taken from AH."],
    flags: f("r????r"),
    operation: "if low nibble of AL > 9 or AF = 1:\n  AL = AL − 6, AH = AH − 1, AF = CF = 1\nelse AF = CF = 0\nclear the high nibble of AL",
    example: `MOV AX, 0205h    ; the digits 2 and 5
SUB AL, 9        ; AL = 0FCh
AAS              ; AH = 1, AL = 6: 25 − 9 = 16`,
    exampleExpect: { regs: { AX: 0x0106 } },
  },
  {
    name: "AAM",
    category: "Arithmetic",
    summary: "Split AL (0–99) into two decimal digits.",
    operands: NONE,
    rules: ["Tens go to AH, units to AL.", "Add 3030h afterwards to turn both digits into ASCII."],
    flags: f("?rr?r?"),
    operation: "AH = AL ÷ 10; AL = remainder",
    example: `MOV AL, 47
AAM              ; AH = 4, AL = 7
ADD AX, 3030h    ; AH = '4', AL = '7'`,
    exampleExpect: { regs: { AX: 0x3437 } },
  },
  {
    name: "AAD",
    category: "Arithmetic",
    summary: "Join two decimal digits in AH and AL into one binary number.",
    operands: NONE,
    rules: ["Use it **before** DIV, unlike the other adjust instructions.", "Both digits must be 0–9, not ASCII characters."],
    flags: f("?rr?r?"),
    operation: "AL = AH × 10 + AL; AH = 0",
    example: `MOV AX, 0407h    ; the digits 4 and 7
AAD              ; AX = 47 = 2Fh`,
    exampleExpect: { regs: { AX: 47 } },
  },
  {
    name: "DAA",
    category: "Arithmetic",
    summary: "Correct AL after adding two packed BCD numbers.",
    operands: NONE,
    rules: ["Packed BCD stores two digits in a byte: 38h means 38.", "Use it right after ADD or ADC on AL."],
    flags: f("rrr?rr"),
    operation: "if low nibble of AL > 9 or AF = 1: AL = AL + 6, AF = 1\nif AL was > 99h or CF = 1: AL = AL + 60h, CF = 1",
    example: `MOV AL, 38h      ; BCD 38
ADD AL, 45h      ; AL = 7Dh, not valid BCD
DAA              ; AL = 83h: 38 + 45 = 83`,
    exampleExpect: { regs: { AL: 0x83, CF: 0 } },
    note: "The sheet compares AL with 9Fh after the first step. Intel compares the original AL with 99h. The sheet also marks OF as changed, but Intel leaves it undefined.",
  },
  {
    name: "DAS",
    category: "Arithmetic",
    summary: "Correct AL after subtracting two packed BCD numbers.",
    operands: NONE,
    rules: ["Use it right after SUB or SBB on AL."],
    flags: f("rrr?rr"),
    operation: "if low nibble of AL > 9 or AF = 1: AL = AL − 6, AF = 1\nif AL was > 99h or CF = 1: AL = AL − 60h, CF = 1",
    example: `MOV AL, 52h      ; BCD 52
SUB AL, 17h      ; AL = 3Bh
DAS              ; AL = 35h: 52 − 17 = 35`,
    exampleExpect: { regs: { AL: 0x35, CF: 0 } },
    note: "The sheet compares AL with 9Fh after the first step. Intel compares the original AL with 99h. The sheet also marks OF as changed, but Intel leaves it undefined.",
  },

  /* ---------------- Logic & Shift ---------------- */
  {
    name: "AND",
    category: "Logic & Shift",
    summary: "Bitwise AND. Clears the bits that are 0 in the mask.",
    operands: BINARY,
    rules: [SAME_SIZE, ONE_MEM, "A result bit is 1 only if both bits are 1."],
    flags: f("0rr0r?"),
    operation: "operand1 = operand1 AND operand2",
    example: `MOV AL, 'a'      ; 01100001b
AND AL, 11011111b ; clear bit 5: AL = 'A'`,
    exampleExpect: { regs: { AL: 0x41, CF: 0, OF: 0 } },
  },
  {
    name: "OR",
    category: "Logic & Shift",
    summary: "Bitwise OR. Sets the bits that are 1 in the mask.",
    operands: BINARY,
    rules: [SAME_SIZE, ONE_MEM, "A result bit is 1 if either bit is 1.", "`OR AX, AX` keeps AX and sets ZF and SF, so it tests for zero."],
    flags: f("0rr0r?"),
    operation: "operand1 = operand1 OR operand2",
    example: `MOV AL, 'A'      ; 01000001b
OR AL, 00100000b ; set bit 5: AL = 'a'`,
    exampleExpect: { regs: { AL: 0x61 } },
  },
  {
    name: "XOR",
    category: "Logic & Shift",
    summary: "Bitwise exclusive OR. Flips the bits that are 1 in the mask.",
    operands: BINARY,
    rules: [SAME_SIZE, ONE_MEM, "A result bit is 1 if the two bits differ.", "`XOR AX, AX` is the usual way to clear a register."],
    flags: f("0rr0r?"),
    operation: "operand1 = operand1 XOR operand2",
    example: `MOV AL, 00000111b
XOR AL, 00000010b ; AL = 00000101b
XOR BX, BX        ; BX = 0, ZF = 1`,
    exampleExpect: { regs: { AL: 5, BX: 0, ZF: 1 } },
  },
  {
    name: "NOT",
    category: "Logic & Shift",
    summary: "Invert every bit (one's complement).",
    operands: UNARY,
    rules: [NEED_SIZE, "Changes no flags, unlike the other logic instructions."],
    flags: "unchanged",
    operation: "every 0 becomes 1, every 1 becomes 0",
    example: `MOV AL, 00011011b
NOT AL           ; AL = 11100100b`,
    exampleExpect: { regs: { AL: 0b11100100 } },
  },
  {
    name: "TEST",
    category: "Logic & Shift",
    summary: "AND for the flags only. The operands do not change.",
    operands: BINARY,
    rules: [SAME_SIZE, ONE_MEM, "ZF = 1 means that every tested bit is 0."],
    flags: f("0rr0r?"),
    operation: "operand1 AND operand2, result discarded",
    example: `MOV AL, 00000101b
TEST AL, 1       ; bit 0 is 1, so ZF = 0 (AL is odd)
MOV BL, AL       ; BL = 5: AL was not changed`,
    exampleExpect: { regs: { ZF: 0, BL: 5 } },
  },
  {
    name: "SHL",
    aliases: ["SAL"],
    category: "Logic & Shift",
    summary: "Shift left. Each step multiplies by 2.",
    operands: SHIFTS,
    rules: [COUNT, "The bit that leaves goes to CF, and a 0 enters on the right.", "SHL and SAL are two names for the same instruction."],
    flags: f("rrrrr?"),
    operation: "repeat count times: CF = top bit; shift left; bit 0 = 0",
    example: `MOV AL, 5
MOV CL, 3
SHL AL, CL       ; AL = 5 × 8 = 40`,
    exampleExpect: { regs: { AL: 40, CF: 0 } },
    note: `${COUNT_NOTE} ${SHIFT_FLAGS}`,
  },
  {
    name: "SHR",
    category: "Logic & Shift",
    summary: "Shift right. Each step divides an unsigned number by 2.",
    operands: SHIFTS,
    rules: [COUNT, "The bit that leaves goes to CF, and a 0 enters on the left.", "CF holds the remainder after a shift by 1."],
    flags: f("rrrrr?"),
    operation: "repeat count times: CF = bit 0; shift right; top bit = 0",
    example: `MOV AL, 7
SHR AL, 1        ; AL = 3, CF = 1 (remainder)`,
    exampleExpect: { regs: { AL: 3, CF: 1 } },
    note: `${COUNT_NOTE} ${SHIFT_FLAGS}`,
  },
  {
    name: "SAR",
    category: "Logic & Shift",
    summary: "Shift right and keep the sign. Divides a signed number by 2.",
    operands: SHIFTS,
    rules: [COUNT, "The sign bit is copied into the empty place on the left.", "Rounds down: −3 becomes −2, while IDIV gives −1."],
    flags: f("rrrrr?"),
    operation: "repeat count times: CF = bit 0; shift right; top bit stays",
    example: `MOV AL, -32      ; 11100000b
SAR AL, 1        ; AL = 11110000b = −16
MOV BL, 4Ch
SAR BL, 1        ; BL = 26h`,
    exampleExpect: { regs: { AL: 0xf0, BL: 0x26 } },
    note: `${COUNT_NOTE} ${SHIFT_FLAGS}`,
  },
  {
    name: "ROL",
    category: "Logic & Shift",
    summary: "Rotate left. Bits leaving on the left come back on the right.",
    operands: SHIFTS,
    rules: [COUNT, "The bit that wraps around is also copied to CF.", "A count of 4 swaps the two hex digits of a byte."],
    flags: f("r--r--"),
    operation: "repeat count times: CF = top bit; rotate left",
    example: `MOV AL, 3Ch
MOV CL, 4
ROL AL, CL       ; AL = 0C3h`,
    exampleExpect: { regs: { AL: 0xc3, CF: 1 } },
    note: `${COUNT_NOTE} OF is defined only for a rotate by 1.`,
  },
  {
    name: "ROR",
    category: "Logic & Shift",
    summary: "Rotate right. Bits leaving on the right come back on the left.",
    operands: SHIFTS,
    rules: [COUNT, "The bit that wraps around is also copied to CF."],
    flags: f("r--r--"),
    operation: "repeat count times: CF = bit 0; rotate right",
    example: `MOV AL, 00000001b
ROR AL, 1        ; AL = 10000000b, CF = 1`,
    exampleExpect: { regs: { AL: 0x80, CF: 1 } },
    note: `${COUNT_NOTE} OF is defined only for a rotate by 1.`,
  },
  {
    name: "RCL",
    category: "Logic & Shift",
    summary: "Rotate left through CF, as if CF were an extra bit.",
    operands: SHIFTS,
    rules: [COUNT, "The old CF enters on the right, and the bit that leaves becomes the new CF.", "SHL on the low word followed by RCL on the high word shifts 32 bits."],
    flags: f("r--r--"),
    operation: "repeat count times: new CF = top bit; shift left; bit 0 = old CF",
    example: `STC              ; CF = 1
MOV AL, 1Ch      ; 00011100b
RCL AL, 1        ; AL = 00111001b, CF = 0`,
    exampleExpect: { regs: { AL: 0x39, CF: 0 } },
    note: `${COUNT_NOTE} OF is defined only for a rotate by 1.`,
  },
  {
    name: "RCR",
    category: "Logic & Shift",
    summary: "Rotate right through CF, as if CF were an extra bit.",
    operands: SHIFTS,
    rules: [COUNT, "The old CF enters on the left, and the bit that leaves becomes the new CF."],
    flags: f("r--r--"),
    operation: "repeat count times: new CF = bit 0; shift right; top bit = old CF",
    example: `STC              ; CF = 1
MOV AL, 1Ch      ; 00011100b
RCR AL, 1        ; AL = 10001110b, CF = 0`,
    exampleExpect: { regs: { AL: 0x8e, CF: 0 } },
    note: `${COUNT_NOTE} OF is defined only for a rotate by 1.`,
  },

  /* ---------------- Compare & Jump ---------------- */
  {
    name: "CMP",
    category: "Compare & Jump",
    summary: "Compare two values: subtract, set the flags, discard the result.",
    operands: BINARY,
    rules: [SAME_SIZE, ONE_MEM, "Put a conditional jump right after it.", "After an unsigned compare use JA, JB; after a signed compare use JG, JL."],
    flags: f("rrrrrr"),
    operation: "operand1 − operand2, result discarded",
    example: `MOV AL, 5
MOV BL, 9
CMP AL, BL       ; AL < BL: ZF = 0, CF = 1. AL is still 5`,
    exampleExpect: { regs: { AL: 5, ZF: 0, CF: 1 } },
  },
  {
    name: "JMP",
    category: "Compare & Jump",
    summary: "Always jump to the label.",
    operands: ["label", "REG", "memory (word)"],
    rules: ["Can reach any place in the code segment.", "Through a register or a word in memory, it jumps to the offset stored there (jump tables)."],
    flags: "unchanged",
    operation: "IP = address of the label",
    example: `MOV AL, 5
JMP DONE         ; skips the next line
MOV AL, 0
DONE: MOV BL, AL ; BL = 5`,
    exampleExpect: { regs: { BL: 5 } },
    note: "The sheet also lists a 4-byte address (1234h:5678h) for far jumps. The lab does not use it, and the simulator does not support it.",
  },
  {
    name: "JE",
    aliases: ["JZ"],
    category: "Compare & Jump",
    summary: "Jump if equal, or if the last result was zero.",
    operands: LABEL,
    rules: [SHORT, "Works for signed and unsigned values."],
    flags: "unchanged",
    operation: "if ZF = 1 then jump",
    example: `MOV BL, 0
MOV AL, 5
CMP AL, 5
JE SAME          ; equal, so it jumps
MOV BL, 1        ; skipped
SAME: NOP        ; BL = 0`,
    exampleExpect: { regs: { BL: 0 } },
  },
  {
    name: "JNE",
    aliases: ["JNZ"],
    category: "Compare & Jump",
    summary: "Jump if not equal, or if the last result was not zero.",
    operands: LABEL,
    rules: [SHORT, "Works for signed and unsigned values."],
    flags: "unchanged",
    operation: "if ZF = 0 then jump",
    example: `MOV AX, 0
MOV BL, 3
AGAIN: ADD AX, 10
DEC BL
JNZ AGAIN        ; repeats until BL = 0: AX = 30`,
    exampleExpect: { regs: { AX: 30 } },
  },
  {
    name: "JA",
    aliases: ["JNBE"],
    category: "Compare & Jump",
    summary: "Jump if above (unsigned >).",
    operands: LABEL,
    rules: [SHORT, "For unsigned values only. Use JG for signed values."],
    flags: "unchanged",
    operation: "if CF = 0 and ZF = 0 then jump",
    example: `MOV BL, 0
MOV AL, 250
CMP AL, 5
JA BIG           ; 250 > 5 unsigned, so it jumps
MOV BL, 1        ; skipped
BIG: NOP         ; BL = 0`,
    exampleExpect: { regs: { BL: 0 } },
  },
  {
    name: "JAE",
    aliases: ["JNB", "JNC"],
    category: "Compare & Jump",
    summary: "Jump if above or equal (unsigned ≥), or if there is no carry.",
    operands: LABEL,
    rules: [SHORT, "For unsigned values only. Use JGE for signed values."],
    flags: "unchanged",
    operation: "if CF = 0 then jump",
    example: `MOV BL, 0
MOV AL, 2
ADD AL, 3
JNC FITS         ; no carry, so it jumps
MOV BL, 1        ; skipped
FITS: NOP        ; BL = 0`,
    exampleExpect: { regs: { BL: 0, AL: 5 } },
  },
  {
    name: "JB",
    aliases: ["JNAE", "JC"],
    category: "Compare & Jump",
    summary: "Jump if below (unsigned <), or if there is a carry.",
    operands: LABEL,
    rules: [SHORT, "For unsigned values only. Use JL for signed values."],
    flags: "unchanged",
    operation: "if CF = 1 then jump",
    example: `MOV BL, 0
MOV AL, 255
ADD AL, 1        ; does not fit in 8 bits
JC CARRY         ; CF = 1, so it jumps
MOV BL, 1        ; skipped
CARRY: NOP       ; BL = 0`,
    exampleExpect: { regs: { BL: 0, AL: 0 } },
  },
  {
    name: "JBE",
    aliases: ["JNA"],
    category: "Compare & Jump",
    summary: "Jump if below or equal (unsigned ≤).",
    operands: LABEL,
    rules: [SHORT, "For unsigned values only. Use JLE for signed values."],
    flags: "unchanged",
    operation: "if CF = 1 or ZF = 1 then jump",
    example: `MOV BL, 0
MOV AL, '9'
CMP AL, '9'
JBE DIGIT        ; '9' is not above '9', so it jumps
MOV BL, 1        ; skipped
DIGIT: NOP       ; BL = 0`,
    exampleExpect: { regs: { BL: 0 } },
  },
  {
    name: "JG",
    aliases: ["JNLE"],
    category: "Compare & Jump",
    summary: "Jump if greater (signed >).",
    operands: LABEL,
    rules: [SHORT, "For signed values only. Use JA for unsigned values."],
    flags: "unchanged",
    operation: "if ZF = 0 and SF = OF then jump",
    example: `MOV BL, 0
MOV AL, 5
CMP AL, -5
JG MORE          ; 5 > −5, so it jumps
MOV BL, 1        ; skipped
MORE: NOP        ; BL = 0`,
    exampleExpect: { regs: { BL: 0 } },
  },
  {
    name: "JGE",
    aliases: ["JNL"],
    category: "Compare & Jump",
    summary: "Jump if greater or equal (signed ≥).",
    operands: LABEL,
    rules: [SHORT, "For signed values only. Use JAE for unsigned values."],
    flags: "unchanged",
    operation: "if SF = OF then jump",
    example: `MOV AX, -20
CMP AX, 0
JGE POSIT        ; −20 < 0, so there is no jump
NEG AX           ; AX = 20
POSIT: NOP`,
    exampleExpect: { regs: { AX: 20 } },
  },
  {
    name: "JL",
    aliases: ["JNGE"],
    category: "Compare & Jump",
    summary: "Jump if less (signed <).",
    operands: LABEL,
    rules: [SHORT, "For signed values only. Use JB for unsigned values."],
    flags: "unchanged",
    operation: "if SF ≠ OF then jump",
    example: `MOV BL, 0
MOV AL, -2
CMP AL, 5
JL LESS          ; −2 < 5 signed, so it jumps
MOV BL, 1        ; skipped (JB would not have jumped)
LESS: NOP        ; BL = 0`,
    exampleExpect: { regs: { BL: 0, CF: 0 } },
  },
  {
    name: "JLE",
    aliases: ["JNG"],
    category: "Compare & Jump",
    summary: "Jump if less or equal (signed ≤).",
    operands: LABEL,
    rules: [SHORT, "For signed values only. Use JBE for unsigned values."],
    flags: "unchanged",
    operation: "if ZF = 1 or SF ≠ OF then jump",
    example: `MOV BL, 0
MOV AL, 2
CMP AL, 3
JNG NOTBIG       ; 2 is not greater than 3, so it jumps
MOV BL, 1        ; skipped
NOTBIG: NOP      ; BL = 0`,
    exampleExpect: { regs: { BL: 0 } },
    note: "The sheet says JNG needs ZF = 1 **and** SF ≠ OF. That is a mistake: either one is enough, exactly as for JLE.",
  },
  {
    name: "JS",
    category: "Compare & Jump",
    summary: "Jump if the last result was negative.",
    operands: LABEL,
    rules: [SHORT, "Tests the sign bit of the last result."],
    flags: "unchanged",
    operation: "if SF = 1 then jump",
    example: `MOV BL, 0
MOV AL, 3
SUB AL, 8        ; AL = −5
JS NEGAT         ; SF = 1, so it jumps
MOV BL, 1        ; skipped
NEGAT: NOP       ; BL = 0`,
    exampleExpect: { regs: { BL: 0, SF: 1 } },
  },
  {
    name: "JNS",
    category: "Compare & Jump",
    summary: "Jump if the last result was zero or positive.",
    operands: LABEL,
    rules: [SHORT, "Tests the sign bit of the last result."],
    flags: "unchanged",
    operation: "if SF = 0 then jump",
    example: `MOV BL, 0
MOV AL, 7
OR AL, AL        ; sets the flags, AL stays 7
JNS PLUS         ; SF = 0, so it jumps
MOV BL, 1        ; skipped
PLUS: NOP        ; BL = 0`,
    exampleExpect: { regs: { BL: 0, SF: 0 } },
  },
  {
    name: "JO",
    category: "Compare & Jump",
    summary: "Jump on signed overflow.",
    operands: LABEL,
    rules: [SHORT, "Use it after signed ADD or SUB to catch a wrong result."],
    flags: "unchanged",
    operation: "if OF = 1 then jump",
    example: `MOV BL, 0
MOV AL, -5
SUB AL, 127      ; −132 does not fit: AL = 7Ch, OF = 1
JO WRONG         ; it jumps
MOV BL, 1        ; skipped
WRONG: NOP       ; BL = 0`,
    exampleExpect: { regs: { BL: 0, AL: 0x7c, OF: 1 } },
  },
  {
    name: "JNO",
    category: "Compare & Jump",
    summary: "Jump if there was no signed overflow.",
    operands: LABEL,
    rules: [SHORT],
    flags: "unchanged",
    operation: "if OF = 0 then jump",
    example: `MOV BL, 0
MOV AL, -5
SUB AL, 2        ; −7 fits: OF = 0
JNO VALID        ; it jumps
MOV BL, 1        ; skipped
VALID: NOP       ; BL = 0`,
    exampleExpect: { regs: { BL: 0, AL: 0xf9, OF: 0 } },
  },
  {
    name: "JP",
    aliases: ["JPE"],
    category: "Compare & Jump",
    summary: "Jump if parity is even.",
    operands: LABEL,
    rules: [SHORT, "Only the low 8 bits of the result are counted."],
    flags: "unchanged",
    operation: "if PF = 1 then jump",
    example: `MOV BL, 0
MOV AL, 00000101b
OR AL, AL        ; two 1-bits: PF = 1
JP EVENP         ; it jumps
MOV BL, 1        ; skipped
EVENP: NOP       ; BL = 0`,
    exampleExpect: { regs: { BL: 0, PF: 1 } },
  },
  {
    name: "JNP",
    aliases: ["JPO"],
    category: "Compare & Jump",
    summary: "Jump if parity is odd.",
    operands: LABEL,
    rules: [SHORT, "Only the low 8 bits of the result are counted."],
    flags: "unchanged",
    operation: "if PF = 0 then jump",
    example: `MOV BL, 0
MOV AL, 00000111b
OR AL, AL        ; three 1-bits: PF = 0
JNP ODDP         ; it jumps
MOV BL, 1        ; skipped
ODDP: NOP        ; BL = 0`,
    exampleExpect: { regs: { BL: 0, PF: 0 } },
  },
  {
    name: "JCXZ",
    category: "Compare & Jump",
    summary: "Jump if CX is 0.",
    operands: LABEL,
    rules: [SHORT, "Tests CX itself, not the flags.", "Put it before a LOOP that may start with CX = 0."],
    flags: "unchanged",
    operation: "if CX = 0 then jump",
    example: `MOV AX, 0
MOV CX, 0
JCXZ SKIP        ; without this, LOOP would run 65536 times
AGAIN: INC AX
LOOP AGAIN
SKIP: NOP        ; AX = 0`,
    exampleExpect: { regs: { AX: 0 } },
  },

  /* ---------------- Loop ---------------- */
  {
    name: "LOOP",
    category: "Loop",
    summary: "Count down CX and repeat while it is not 0.",
    operands: LABEL,
    rules: [SHORT, "Set CX to the number of repetitions first.", "Do not change CX inside the loop. Save it with PUSH if you need it.", "If CX starts at 0, the loop runs 65,536 times."],
    flags: "unchanged",
    operation: "CX = CX − 1; if CX ≠ 0 then jump",
    example: `MOV AX, 0
MOV CX, 5
SUM: ADD AX, CX
LOOP SUM         ; AX = 5+4+3+2+1 = 15`,
    exampleExpect: { regs: { AX: 15, CX: 0 } },
  },
  {
    name: "LOOPE",
    aliases: ["LOOPZ"],
    category: "Loop",
    summary: "Repeat while CX is not 0 and the last compare was equal.",
    operands: LABEL,
    rules: [SHORT, "ZF comes from the instruction before it, usually CMP."],
    flags: "unchanged",
    operation: "CX = CX − 1; if CX ≠ 0 and ZF = 1 then jump",
    example: `MOV AX, 0
MOV CX, 5
AGAIN: ADD AX, 100
CMP AH, 0        ; still fits in AL?
LOOPE AGAIN      ; stops at AX = 300, CX = 2`,
    exampleExpect: { regs: { AX: 300, CX: 2 } },
  },
  {
    name: "LOOPNE",
    aliases: ["LOOPNZ"],
    category: "Loop",
    summary: "Repeat while CX is not 0 and the last compare was not equal.",
    operands: LABEL,
    rules: [SHORT, "Useful for searching. Test ZF afterwards to see whether the value was found."],
    flags: "unchanged",
    operation: "CX = CX − 1; if CX ≠ 0 and ZF = 0 then jump",
    example: `MOV SI, -1
MOV CX, 5
NEXT: INC SI
CMP LIST[SI], 7
LOOPNE NEXT      ; stops at SI = 2, ZF = 1
INT 20h
LIST DB 9, 8, 7, 6, 5`,
    exampleExpect: { regs: { SI: 2, ZF: 1, CX: 2 } },
  },

  /* ---------------- Stack & Procedure ---------------- */
  {
    name: "PUSH",
    category: "Stack & Procedure",
    summary: "Store a word on top of the stack.",
    operands: ["REG", "SREG", "memory"],
    rules: ["16-bit operands only: `PUSH AL` is an error.", "The stack grows down, so SP decreases by 2."],
    flags: "unchanged",
    operation: "SP = SP − 2; SS:[SP] = operand",
    example: `MOV AX, 1234h
PUSH AX          ; SP = SP − 2
MOV AX, 0        ; AX can be reused
POP AX           ; AX = 1234h again`,
    exampleExpect: { regs: { AX: 0x1234 } },
    note: "The sheet also lists PUSH immediate. It exists only from the 80186 on, so load the constant into a register first.",
  },
  {
    name: "POP",
    category: "Stack & Procedure",
    summary: "Take the top word off the stack.",
    operands: ["REG", "SREG", "memory"],
    rules: ["16-bit operands only.", "POP in the reverse order of PUSH.", "`POP CS` is not allowed."],
    flags: "unchanged",
    operation: "operand = SS:[SP]; SP = SP + 2",
    example: `MOV AX, 1
MOV BX, 2
PUSH AX
PUSH BX
POP AX           ; AX = 2: last in, first out
POP BX           ; BX = 1`,
    exampleExpect: { regs: { AX: 2, BX: 1 } },
  },
  {
    name: "PUSHF",
    category: "Stack & Procedure",
    summary: "Store the flags register on the stack.",
    operands: NONE,
    rules: ["Together with POPF, it saves and restores all flags."],
    flags: "unchanged",
    operation: "SP = SP − 2; SS:[SP] = FLAGS",
    example: `STC
PUSHF
POP AX           ; AX = copy of the flags
AND AX, 1        ; AX = 1: bit 0 is CF`,
    exampleExpect: { regs: { AX: 1 } },
  },
  {
    name: "POPF",
    category: "Stack & Procedure",
    summary: "Load the flags register from the stack.",
    operands: NONE,
    rules: ["Changes every flag, including DF and IF."],
    flags: "All flags are loaded from the stack",
    operation: "FLAGS = SS:[SP]; SP = SP + 2",
    example: `STC
PUSHF            ; save CF = 1
CLC              ; CF = 0
POPF             ; CF = 1 again`,
    exampleExpect: { regs: { CF: 1 } },
  },
  {
    name: "PUSHA",
    category: "Stack & Procedure",
    summary: "Push all eight general registers at once (80186 and later).",
    operands: NONE,
    rules: ["Order: AX, CX, DX, BX, old SP, BP, SI, DI.", "Not available on the 8086. Push the registers you need one by one."],
    flags: "unchanged",
    operation: "PUSH AX, CX, DX, BX, SP, BP, SI, DI",
    example: `; 8086 replacement: save only what you change
MOV AX, 7
PUSH AX
PUSH BX
MOV AX, 0
POP BX           ; reverse order
POP AX           ; AX = 7`,
    exampleExpect: { regs: { AX: 7 } },
    note: "On the course sheet, but it is an 80186 instruction. TASM rejects it in 8086 mode.",
  },
  {
    name: "POPA",
    category: "Stack & Procedure",
    summary: "Pop all eight general registers at once (80186 and later).",
    operands: NONE,
    rules: ["Order: DI, SI, BP, (SP is skipped), BX, DX, CX, AX.", "Not available on the 8086. Pop the registers one by one."],
    flags: "unchanged",
    operation: "POP DI, SI, BP, (skip SP), BX, DX, CX, AX",
    example: `; 8086 replacement
MOV CX, 9
PUSH CX
PUSH SI
MOV CX, 0
POP SI           ; last pushed, first popped
POP CX           ; CX = 9`,
    exampleExpect: { regs: { CX: 9 } },
    note: "On the course sheet, but it is an 80186 instruction. TASM rejects it in 8086 mode.",
  },
  {
    name: "CALL",
    category: "Stack & Procedure",
    summary: "Jump to a procedure and remember where to return.",
    operands: ["procedure name", "label", "REG", "memory (word)"],
    rules: ["Pushes the return address, so SP decreases by 2.", "The procedure must end with RET, with the stack balanced."],
    flags: "unchanged",
    operation: "push IP of the next instruction; IP = address of the procedure",
    example: `MOV AX, 5
CALL DOUBLE      ; AX = 10
INC AX           ; continues here: AX = 11
INT 20h
DOUBLE PROC
ADD AX, AX
RET
DOUBLE ENDP`,
    exampleExpect: { regs: { AX: 11 } },
    note: "The sheet also lists a 4-byte far address (1234h:5678h). The lab uses near calls only.",
  },
  {
    name: "RET",
    category: "Stack & Procedure",
    summary: "Return from a near procedure.",
    operands: ["No operands", "even immediate"],
    rules: ["The word on top of the stack must be the return address: POP everything you pushed.", "`RET n` also removes n bytes of parameters."],
    flags: "unchanged",
    operation: "IP = SS:[SP]; SP = SP + 2 (+ n)",
    example: `MOV AX, 6
PUSH AX          ; parameter
CALL TRIPLE      ; BX = 18
INT 20h
TRIPLE PROC
MOV BP, SP
MOV BX, [BP+2]   ; the parameter, above the return address
ADD BX, [BP+2]
ADD BX, [BP+2]
RET 2            ; return and remove the parameter
TRIPLE ENDP`,
    exampleExpect: { regs: { BX: 18 } },
  },
  {
    name: "RETF",
    category: "Stack & Procedure",
    summary: "Return from a far procedure: pops IP and then CS.",
    operands: ["No operands", "even immediate"],
    rules: ["Only for procedures declared FAR or reached by a far call.", "The stack must hold IP on top and CS below it."],
    flags: "unchanged",
    operation: "IP = pop; CS = pop; SP = SP + n",
    example: `PUSH CS          ; a far return needs CS on the stack
CALL FARP
INC AX           ; AX = 2
INT 20h
FARP PROC
MOV AX, 1
RETF             ; pops IP, then CS
FARP ENDP`,
    exampleExpect: { regs: { AX: 2 } },
  },

  /* ---------------- Interrupt & I/O ---------------- */
  {
    name: "INT",
    category: "Interrupt & I/O",
    summary: "Call a DOS or BIOS service by number.",
    operands: ["immediate byte (0–255)"],
    rules: ["AH usually selects the function: set it first.", "Many services change AX, so save it if you need it."],
    flags: "I = 0 (restored on return). The service may change others",
    operation: "push FLAGS, CS, IP; IF = 0; jump to the interrupt handler",
    example: `MOV AH, 2        ; DOS: print one character
MOV DL, 'A'
INT 21h          ; prints A`,
    exampleExpect: { output: "A" },
  },
  {
    name: "INTO",
    category: "Interrupt & I/O",
    summary: "Raise INT 4 if the last signed result overflowed.",
    operands: NONE,
    rules: ["Put it right after signed arithmetic.", "It does nothing when OF = 0."],
    flags: "unchanged",
    operation: "if OF = 1 then INT 4",
    example: `MOV AL, -5
SUB AL, 2        ; −7 fits: OF = 0
INTO             ; nothing happens
MOV BL, 1        ; BL = 1`,
    exampleExpect: { regs: { BL: 1, OF: 0 } },
  },
  {
    name: "IRET",
    category: "Interrupt & I/O",
    summary: "Return from an interrupt handler.",
    operands: NONE,
    rules: ["Ends an interrupt handler. A normal procedure ends with RET."],
    flags: "All flags are loaded from the stack",
    operation: "IP = pop; CS = pop; FLAGS = pop",
    example: `PUSHF            ; build what INT would push
PUSH CS
MOV AX, OFFSET BACK
PUSH AX
IRET             ; continues at BACK
BACK: MOV BL, 1  ; BL = 1`,
    exampleExpect: { regs: { BL: 1 } },
  },
  {
    name: "IN",
    category: "Interrupt & I/O",
    summary: "Read a byte or word from a hardware port.",
    operands: ["AL, immediate byte", "AL, DX", "AX, immediate byte", "AX, DX"],
    rules: ["The destination is always AL or AX.", "Port numbers above 255 must be in DX."],
    flags: "unchanged",
    operation: "AL or AX = value at the port",
    example: `IN AL, 60h       ; port up to 255: write it directly
MOV DX, 3F8h
IN AL, DX        ; larger port numbers go in DX`,
    note: "The simulator has no hardware attached: every port reads as all ones.",
  },
  {
    name: "OUT",
    category: "Interrupt & I/O",
    summary: "Write a byte or word to a hardware port.",
    operands: ["immediate byte, AL", "immediate byte, AX", "DX, AL", "DX, AX"],
    rules: ["The source is always AL or AX.", "Port numbers above 255 must be in DX."],
    flags: "unchanged",
    operation: "port = AL or AX",
    example: `MOV AL, 00000100b
OUT 7, AL        ; port 7 receives bit 2 = 1
MOV DX, 3F8h
OUT DX, AL       ; port 3F8h`,
    note: "The simulator has no hardware attached, so OUT has no visible effect.",
  },

  /* ---------------- String ---------------- */
  {
    name: "MOVSB",
    category: "String",
    summary: "Copy one byte from DS:[SI] to ES:[DI] and move on.",
    operands: NONE,
    rules: ["ES must point to the destination segment.", STR_DF, "Usually written with REP and a count in CX."],
    flags: "unchanged",
    operation: "ES:[DI] = DS:[SI]; SI and DI ± 1",
    example: `LEA SI, SRC
LEA DI, DST
MOV CX, 5
CLD
REP MOVSB        ; DST = 1, 2, 3, 4, 5
INT 20h
SRC DB 1, 2, 3, 4, 5
DST DB 5 DUP(0)`,
    exampleExpect: { vars: { DST: [1, 2, 3, 4, 5] }, regs: { CX: 0 } },
  },
  {
    name: "MOVSW",
    category: "String",
    summary: "Copy one word from DS:[SI] to ES:[DI] and move on.",
    operands: NONE,
    rules: ["ES must point to the destination segment.", STR_DF, "With REP, CX counts words, not bytes."],
    flags: "unchanged",
    operation: "ES:[DI] = DS:[SI]; SI and DI ± 2",
    example: `LEA SI, SRC
LEA DI, DST
MOV CX, 3
CLD
REP MOVSW        ; copies 3 words = 6 bytes
INT 20h
SRC DW 100h, 200h, 300h
DST DW 3 DUP(0)`,
    exampleExpect: { vars: { DST: [0x100, 0x200, 0x300] } },
  },
  {
    name: "LODSB",
    category: "String",
    summary: "Load the byte at DS:[SI] into AL and move on.",
    operands: NONE,
    rules: [STR_DF, "Good for reading a string character by character. REP is rarely useful here."],
    flags: "unchanged",
    operation: "AL = DS:[SI]; SI ± 1",
    example: `LEA SI, TEXT
MOV CX, 5
CLD
MOV AH, 0Eh      ; BIOS: print AL
NEXT: LODSB
INT 10h
LOOP NEXT        ; prints Hello
INT 20h
TEXT DB 'Hello'`,
    exampleExpect: { output: "Hello" },
  },
  {
    name: "LODSW",
    category: "String",
    summary: "Load the word at DS:[SI] into AX and move on.",
    operands: NONE,
    rules: [STR_DF],
    flags: "unchanged",
    operation: "AX = DS:[SI]; SI ± 2",
    example: `LEA SI, NUMS
CLD
LODSW            ; AX = 111h
MOV BX, AX
LODSW            ; AX = 222h
INT 20h
NUMS DW 111h, 222h`,
    exampleExpect: { regs: { BX: 0x111, AX: 0x222 } },
  },
  {
    name: "STOSB",
    category: "String",
    summary: "Store AL at ES:[DI] and move on.",
    operands: NONE,
    rules: ["ES must point to the destination segment.", STR_DF, "REP STOSB fills a block with one value."],
    flags: "unchanged",
    operation: "ES:[DI] = AL; DI ± 1",
    example: `LEA DI, LINE1
MOV AL, '*'
MOV CX, 4
CLD
REP STOSB        ; LINE1 = ****
INT 20h
LINE1 DB 4 DUP(' ')`,
    exampleExpect: { vars: { LINE1: [42, 42, 42, 42] } },
    note: "The sheet says SI is updated. It is **DI** that moves; SI is not used.",
  },
  {
    name: "STOSW",
    category: "String",
    summary: "Store AX at ES:[DI] and move on.",
    operands: NONE,
    rules: ["ES must point to the destination segment.", STR_DF],
    flags: "unchanged",
    operation: "ES:[DI] = AX; DI ± 2",
    example: `LEA DI, BUFW
MOV AX, 1234h
MOV CX, 3
CLD
REP STOSW        ; three words of 1234h
INT 20h
BUFW DW 3 DUP(0)`,
    exampleExpect: { vars: { BUFW: [0x1234, 0x1234, 0x1234] } },
    note: "The sheet says SI is updated. It is **DI** that moves; SI is not used.",
  },
  {
    name: "CMPSB",
    category: "String",
    summary: "Compare the byte at DS:[SI] with the byte at ES:[DI] and move on.",
    operands: NONE,
    rules: ["Sets the flags as `CMP DS:[SI], ES:[DI]` would.", STR_DF, "Use REPE to compare two strings."],
    flags: f("rrrrrr"),
    operation: "DS:[SI] − ES:[DI], result discarded; SI and DI ± 1",
    example: `LEA SI, WORD1
LEA DI, WORD2
MOV CX, 4
CLD
REPE CMPSB       ; stops at the first difference: CX = 1
INT 20h          ; ZF = 0, so the words differ
WORD1 DB 'LOOP'
WORD2 DB 'LOAD'`,
    exampleExpect: { regs: { ZF: 0, CX: 1 } },
  },
  {
    name: "CMPSW",
    category: "String",
    summary: "Compare the word at DS:[SI] with the word at ES:[DI] and move on.",
    operands: NONE,
    rules: ["Sets the flags as CMP would.", STR_DF, "With REPE, CX counts words."],
    flags: f("rrrrrr"),
    operation: "DS:[SI] − ES:[DI], result discarded; SI and DI ± 2",
    example: `LEA SI, LIST1
LEA DI, LIST2
MOV CX, 2
CLD
REPE CMPSW       ; all equal: ZF = 1, CX = 0
INT 20h
LIST1 DW 500, 600
LIST2 DW 500, 600`,
    exampleExpect: { regs: { ZF: 1, CX: 0 } },
  },
  {
    name: "SCASB",
    category: "String",
    summary: "Compare AL with the byte at ES:[DI] and move on.",
    operands: NONE,
    rules: ["ES must point to the text.", STR_DF, "After REPNE SCASB, DI points one byte **after** the match."],
    flags: f("rrrrrr"),
    operation: "AL − ES:[DI], result discarded; DI ± 1",
    example: `LEA DI, TEXT
MOV AL, 'e'
MOV CX, 5
CLD
REPNE SCASB      ; found: ZF = 1
SUB DI, OFFSET TEXT + 1   ; DI = 1: position of 'e'
INT 20h
TEXT DB 'Hello'`,
    exampleExpect: { regs: { DI: 1, CX: 3 } },
    note: "The sheet writes the subtraction as ES:[DI] − AL. The CPU computes AL − ES:[DI], which matters for CF and SF.",
  },
  {
    name: "SCASW",
    category: "String",
    summary: "Compare AX with the word at ES:[DI] and move on.",
    operands: NONE,
    rules: ["ES must point to the data.", STR_DF],
    flags: f("rrrrrr"),
    operation: "AX − ES:[DI], result discarded; DI ± 2",
    example: `LEA DI, NUMS
MOV AX, 300
MOV CX, 4
CLD
REPNE SCASW      ; found at the third word: ZF = 1, CX = 1
INT 20h
NUMS DW 100, 200, 300, 400`,
    exampleExpect: { regs: { ZF: 1, CX: 1 } },
    note: "The sheet writes the subtraction as ES:[DI] − AX. The CPU computes AX − ES:[DI], which matters for CF and SF.",
  },
  {
    name: "REP",
    category: "String",
    summary: "Repeat MOVS, LODS or STOS CX times.",
    operands: ["string instruction"],
    rules: ["If CX = 0, nothing happens (unlike LOOP).", "Works only in front of a string instruction."],
    flags: "unchanged",
    operation: "while CX ≠ 0: do the string instruction; CX = CX − 1",
    example: `LEA DI, ZEROS
MOV AL, 0
MOV CX, 3
CLD
REP STOSB        ; clears 3 bytes, CX = 0
INT 20h
ZEROS DB 9, 9, 9, 9`,
    exampleExpect: { vars: { ZEROS: [0, 0, 0, 9] }, regs: { CX: 0 } },
    note: "The sheet marks ZF as changed. MOVS, LODS and STOS change no flags, so plain REP does not either.",
  },
  {
    name: "REPE",
    aliases: ["REPZ"],
    category: "String",
    summary: "Repeat CMPS or SCAS while the values are equal, at most CX times.",
    operands: ["string instruction"],
    rules: ["ZF = 1 afterwards means that everything matched.", "Use it with CMPSB to compare strings."],
    flags: "Set by the last CMPS or SCAS",
    operation: "while CX ≠ 0: do the instruction; CX = CX − 1; stop if ZF = 0",
    example: `LEA SI, PASS1
LEA DI, PASS2
MOV CX, 4
CLD
REPE CMPSB       ; equal: ZF = 1
INT 20h
PASS1 DB '8086'
PASS2 DB '8086'`,
    exampleExpect: { regs: { ZF: 1, CX: 0 } },
  },
  {
    name: "REPNE",
    aliases: ["REPNZ"],
    category: "String",
    summary: "Repeat CMPS or SCAS while the values differ, at most CX times.",
    operands: ["string instruction"],
    rules: ["ZF = 1 afterwards means that a match was found.", "Use it with SCASB to search for a character."],
    flags: "Set by the last CMPS or SCAS",
    operation: "while CX ≠ 0: do the instruction; CX = CX − 1; stop if ZF = 1",
    example: `LEA DI, NAME1
MOV AL, '$'
MOV CX, 10
CLD
REPNE SCASB      ; CX = 10 − 5 = 5: '$' is the 5th byte
INT 20h
NAME1 DB 'Omar$     '`,
    exampleExpect: { regs: { ZF: 1, CX: 5 } },
  },

  /* ---------------- Flag & Control ---------------- */
  {
    name: "CLC",
    category: "Flag & Control",
    summary: "Clear the carry flag.",
    operands: NONE,
    rules: ["Use it before the first ADC, SBB, RCL or RCR in a loop."],
    flags: f("0-----"),
    operation: "CF = 0",
    example: `STC
CLC              ; CF = 0
MOV AL, 1
ADC AL, 1        ; AL = 2`,
    exampleExpect: { regs: { AL: 2, CF: 0 } },
  },
  {
    name: "STC",
    category: "Flag & Control",
    summary: "Set the carry flag.",
    operands: NONE,
    rules: ["Procedures often return CF = 1 to signal an error."],
    flags: f("1-----"),
    operation: "CF = 1",
    example: `STC              ; CF = 1
MOV AL, 1
ADC AL, 1        ; AL = 1 + 1 + CF = 3`,
    exampleExpect: { regs: { AL: 3 } },
  },
  {
    name: "CMC",
    category: "Flag & Control",
    summary: "Invert the carry flag.",
    operands: NONE,
    rules: [],
    flags: f("r-----"),
    operation: "CF = NOT CF",
    example: `CLC
CMC              ; CF = 1`,
    exampleExpect: { regs: { CF: 1 } },
  },
  {
    name: "CLD",
    category: "Flag & Control",
    summary: "Clear the direction flag: string instructions go up.",
    operands: NONE,
    rules: ["Write it before string instructions, so an earlier STD cannot reverse them."],
    flags: "D = 0",
    operation: "DF = 0",
    example: `LEA SI, DATA1
CLD              ; forward
LODSB            ; AL = 1
LODSB            ; AL = 2
INT 20h
DATA1 DB 1, 2, 3`,
    exampleExpect: { regs: { AL: 2, DF: 0 } },
  },
  {
    name: "STD",
    category: "Flag & Control",
    summary: "Set the direction flag: string instructions go down.",
    operands: NONE,
    rules: ["Start SI and DI at the last element.", "Use CLD afterwards to return to the normal direction."],
    flags: "D = 1",
    operation: "DF = 1",
    example: `LEA SI, DATA1 + 2
STD              ; backward
LODSB            ; AL = 3
LODSB            ; AL = 2
CLD
INT 20h
DATA1 DB 1, 2, 3`,
    exampleExpect: { regs: { AL: 2, DF: 0 } },
  },
  {
    name: "CLI",
    category: "Flag & Control",
    summary: "Disable hardware interrupts.",
    operands: NONE,
    rules: ["Keep the disabled part short, and end it with STI.", "INT instructions still work."],
    flags: "I = 0",
    operation: "IF = 0",
    example: `CLI              ; IF = 0: no hardware interrupts
MOV AX, 1        ; a step that must not be interrupted
STI              ; IF = 1 again`,
    exampleExpect: { regs: { IF: 1, AX: 1 } },
  },
  {
    name: "STI",
    category: "Flag & Control",
    summary: "Enable hardware interrupts.",
    operands: NONE,
    rules: ["The keyboard and the clock need interrupts to be enabled."],
    flags: "I = 1",
    operation: "IF = 1",
    example: `CLI
STI              ; IF = 1`,
    exampleExpect: { regs: { IF: 1 } },
  },
  {
    name: "NOP",
    category: "Flag & Control",
    summary: "Do nothing for one instruction.",
    operands: NONE,
    rules: ["Takes 1 byte. Used for small delays or as a place for a label."],
    flags: "unchanged",
    operation: "none",
    example: `MOV AX, 5
NOP              ; nothing changes
NOP`,
    exampleExpect: { regs: { AX: 5 } },
  },
  {
    name: "HLT",
    category: "Flag & Control",
    summary: "Stop the CPU until a hardware interrupt arrives.",
    operands: NONE,
    rules: ["Do not use it to end a DOS program. Use `MOV AH, 4Ch` and `INT 21h`."],
    flags: "unchanged",
    operation: "stop executing instructions",
    example: `MOV AX, 5
HLT              ; the simulator stops here
MOV AX, 0        ; not reached`,
    exampleExpect: { regs: { AX: 5 } },
  },
];

export const directives: { name: string; summary: string; syntax: string; example: string }[] = [
  {
    name: ".MODEL",
    summary: "Chooses the memory layout. SMALL gives one code segment and one data segment, which suits every lab program.",
    syntax: ".MODEL SMALL",
    example: ".MODEL SMALL",
  },
  {
    name: ".STACK",
    summary: "Reserves the stack. The number is its size in bytes; without a number, TASM reserves 1024.",
    syntax: ".STACK size",
    example: ".STACK 100h      ; 256 bytes",
  },
  {
    name: ".DATA",
    summary: "Starts the data segment, where variables are defined.",
    syntax: ".DATA",
    example: `.DATA
COUNT DB 0
MSG   DB 'Hello$'`,
  },
  {
    name: ".CODE",
    summary: "Starts the code segment, where instructions and procedures go.",
    syntax: ".CODE",
    example: `.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX
    MOV AH, 4Ch
    INT 21h
MAIN ENDP
END MAIN`,
  },
  {
    name: "END",
    summary: "Marks the end of the source file and names the label where execution starts. Lines after it are ignored.",
    syntax: "END start_label",
    example: "END MAIN",
  },
  {
    name: "PROC / ENDP",
    summary: "Mark the beginning and end of a procedure. They create no code, so you still need RET.",
    syntax: "name PROC\n    ...\n    RET\nname ENDP",
    example: `NEWLINE PROC
    MOV AH, 2
    MOV DL, 13
    INT 21h
    MOV DL, 10
    INT 21h
    RET
NEWLINE ENDP`,
  },
  {
    name: "SEGMENT / ENDS",
    summary: "Define a segment by hand. This is the older style, before .MODEL, .DATA and .CODE.",
    syntax: "name SEGMENT\n    ...\nname ENDS",
    example: `DATA SEGMENT
    COUNT DB 0
DATA ENDS`,
  },
  {
    name: "ASSUME",
    summary: "Tells the assembler which segment each segment register points to. It does not load the register: you still need MOV DS, AX.",
    syntax: "ASSUME CS:code_name, DS:data_name",
    example: "ASSUME CS:CODE, DS:DATA, SS:STK",
  },
  {
    name: "DB",
    summary: "Defines bytes: numbers from −128 to 255, characters or text. Use ? for an uninitialized byte.",
    syntax: "name DB value, value, ...",
    example: `AGE   DB 21
MSG   DB 'Hello', 13, 10, '$'
TEMP  DB ?`,
  },
  {
    name: "DW",
    summary: "Defines 16-bit words, stored low byte first.",
    syntax: "name DW value, value, ...",
    example: `TOTAL DW 1234h      ; in memory: 34h, 12h
LIST  DW 100, 200, 300`,
  },
  {
    name: "DD",
    summary: "Defines 32-bit doublewords. Read them as two words with WORD PTR.",
    syntax: "name DD value, value, ...",
    example: `BIG DD 100000
; MOV AX, WORD PTR BIG     ; low word
; MOV DX, WORD PTR BIG+2   ; high word`,
  },
  {
    name: "DUP",
    summary: "Repeats a value. Used to reserve arrays and buffers.",
    syntax: "count DUP(value)",
    example: `BUFFER DB 20 DUP('$')
SCORES DW 10 DUP(0)`,
  },
  {
    name: "EQU",
    summary: "Gives a constant a name. It uses no memory: the assembler replaces the name with the value.",
    syntax: "name EQU value",
    example: `CR    EQU 13
LF    EQU 10
LIMIT EQU 100`,
  },
  {
    name: "OFFSET",
    summary: "Gives the address of a variable inside its segment, instead of its contents.",
    syntax: "MOV REG, OFFSET name",
    example: `MSG DB 'Hi$'
; MOV DX, OFFSET MSG   ; same result as LEA DX, MSG`,
  },
  {
    name: "BYTE PTR / WORD PTR",
    summary: "State the size of a memory operand when the assembler cannot tell, or read a variable with a different size.",
    syntax: "BYTE PTR memory\nWORD PTR memory",
    example: `MOV BYTE PTR [BX], 5     ; store one byte
INC WORD PTR [SI]        ; increment two bytes`,
  },
  {
    name: "ORG",
    summary: "Sets the offset of the next byte. .COM programs start at 100h, because DOS puts its own 256-byte block (the PSP) in front of them.",
    syntax: "ORG address",
    example: "ORG 100h",
  },
  {
    name: "@DATA",
    summary: "The segment address of .DATA. DOS does not set DS for you, so an .EXE program must load it first.",
    syntax: "MOV AX, @DATA\nMOV DS, AX",
    example: `MOV AX, @DATA    ; a constant cannot go straight into DS
MOV DS, AX`,
  },
];
