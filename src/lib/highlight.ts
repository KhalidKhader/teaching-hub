// Tiny regex-based syntax highlighter for read-only code blocks (Python, Java,
// C++, 8086 assembly, Bash). The editable editor uses CodeMirror instead.
import type { CodeLang } from "../types/content";

export interface Token {
  text: string;
  cls?: string;
}

const KW: Record<string, string[]> = {
  python: "False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case self".split(" "),
  java: "abstract boolean break byte case catch char class continue default do double else enum extends final finally float for if implements import instanceof int interface long new null package private protected public return short static super switch this throw throws try void while true false var".split(" "),
  cpp: "auto bool break case catch char class const continue default delete do double else enum explicit false float for friend if inline int long namespace new nullptr operator private protected public return short signed sizeof static struct switch template this throw true try typedef typename unsigned using virtual void while NULL".split(" "),
  asm: "mov add sub mul imul div idiv inc dec neg cmp and or xor not test shl shr sal sar rol ror rcl rcr jmp je jne jz jnz jg jge jl jle ja jae jb jbe jc jnc jo jno js jns loop loope loopne loopz loopnz call ret push pop pushf popf int iret lea lds les xchg xlat cbw cwd clc stc cmc cld std cli sti nop hlt in out movsb movsw lodsb lodsw stosb stosw cmpsb scasb rep repe repne aaa aas aam aad daa das proc endp segment ends assume end db dw dd dup offset ptr byte word model stack data code startup exit equ org".split(" "),
};

const BUILTINS: Record<string, string[]> = {
  python: "print len range int str float list dict set tuple bool isinstance super enumerate zip min max sum abs sorted reversed type object Exception ValueError IndexError KeyError TypeError AttributeError".split(" "),
  java: "String System Integer Math Object List ArrayList".split(" "),
  cpp: "cout cin endl std string".split(" "),
  asm: [],
};

const ASM_REGS = new Set("ax bx cx dx ah al bh bl ch cl dh dl si di sp bp cs ds es ss ip flags eax ebx ecx edx".split(" "));

const BASH_KW = new Set("if then elif else fi for while until do done case esac in select function time return break continue exit local export readonly declare".split(" "));
const BASH_CMDS = new Set(
  "alias awk basename bash bc bg cal cat cd chgrp chmod chown clear cmp comm cp crontab cut date df diff dirname du echo env eval exec expr false fg file find free getopts grep groupadd groups gunzip gzip head help history hostname id jobs join kill killall less let ln locate ls man mkdir mktemp more mv nano nice nl nohup passwd paste pgrep ping pkill printf ps pwd read rm rmdir sed seq set sh shift sleep sort source split ssh stat su sudo tac tail tar tee test top touch tr trap tree true type umask unalias uname uniq unset unzip useradd userdel usermod vi vim wait wc whatis whereis which who whoami xargs zip".split(" "),
);

/** Bash needs the whole text: quotes and here-documents run over several lines. */
function tokenizeBash(code: string): Token[][] {
  const lines: Token[][] = [[]];
  const push = (text: string, cls?: string) =>
    text.split("\n").forEach((part, i) => {
      if (i) lines.push([]);
      if (part) lines[lines.length - 1].push({ text: part, cls });
    });
  // Where we are: a command, or text in double quotes. $( ) opens a command inside either.
  const stack: ("cmd" | "dq")[] = ["cmd"];
  let first = true; // the next word is a command name
  let loop = false; // "in" and "do" may follow: for, case, select
  let heredoc = "";
  let i = 0;
  while (i < code.length) {
    const rest = code.slice(i);
    const quoted = stack[stack.length - 1] === "dq";
    let m: RegExpMatchArray | null;
    let cls: string | undefined;
    if ((m = rest.match(/^\$(?:\{[^}\n]*\}|[A-Za-z_]\w*|[\d@*#?$!-])/))) {
      cls = "tok-reg";
      first = false;
    } else if ((m = rest.match(/^\$?\(/)) && (!quoted || m[0] === "$(")) {
      stack.push("cmd");
      first = true;
    } else if ((m = rest.match(/^\\[\s\S]/))) {
      cls = quoted ? "tok-str" : undefined;
    } else if ((m = rest.match(/^"/))) {
      cls = "tok-str";
      if (quoted) stack.pop();
      else if (rest.indexOf('"', 1) > 0) stack.push("dq");
      first = false;
    } else if (quoted) {
      m = rest.match(/^(?:[^"$\\]+|\$)/)!;
      cls = "tok-str";
    } else if ((m = rest.match(/^\)/))) {
      if (stack.length > 1) stack.pop();
      first = stack.length === 1;
    } else if ((m = rest.match(/^'[^']*'/))) {
      cls = "tok-str";
      first = false;
    } else if (rest[0] === "#" && /^$|[\s;&|(]/.test(code[i - 1] ?? "")) {
      m = rest.match(/^.*/)!;
      cls = "tok-com";
    } else if ((m = rest.match(/^<<-?[ \t]*(["']?)(\w+)\1/))) {
      heredoc = m[2];
    } else if (rest[0] === "\n") {
      const body: RegExpMatchArray | null = heredoc ? rest.match(new RegExp(`^\\n[\\s\\S]*?\\n\\t*${heredoc}(?=\\n|$)`)) : null;
      m = body ?? ["\n"];
      cls = body ? "tok-str" : undefined;
      heredoc = "";
      first = true;
    } else if ((m = rest.match(/^(?:[;|&{!]+|\[\[?(?=\s)|\$ (?=\S))/))) {
      first = m[0][0] !== "[";
    } else if ((m = rest.match(/^[A-Za-z_]\w*(?=\+?=)/)) && first) {
      cls = "tok-reg";
    } else if ((m = rest.match(/^=/))) {
      first = false;
    } else if ((m = rest.match(/^\d+(?![\w./-])/)) && !/[\w./-]/.test(code[i - 1] ?? "")) {
      cls = "tok-num";
    } else if ((m = rest.match(/^[^\s"'$\\();|&<>=]+/))) {
      const w = m[0];
      if (first && BASH_KW.has(w)) cls = "tok-kw";
      else if (loop && w === "in") cls = "tok-kw";
      else if (first && BASH_CMDS.has(w)) cls = "tok-bi";
      else if (first && /^\(\)/.test(rest.slice(w.length))) cls = "tok-fn";
      if (first) loop = ["for", "case", "select"].includes(w);
      first = first && (["if", "then", "elif", "else", "while", "until", "do", "time", "sudo", "exec", "xargs", "nohup"].includes(w));
    } else {
      m = [rest[0]];
    }
    push(m[0], cls);
    i += m[0].length;
  }
  return lines;
}

export function tokenize(code: string, lang: CodeLang = "python"): Token[][] {
  if (lang === "text" || lang === "prose") return code.split("\n").map((l) => [{ text: l }]);
  if (lang === "bash") return tokenizeBash(code);
  const kw = new Set(KW[lang] ?? []);
  const bi = new Set(BUILTINS[lang] ?? []);
  const commentStart = lang === "python" ? "#" : lang === "asm" ? ";" : "//";
  const caseInsensitive = lang === "asm";

  return code.split("\n").map((line) => {
    const tokens: Token[] = [];
    let i = 0;
    while (i < line.length) {
      const rest = line.slice(i);
      if (rest.startsWith(commentStart)) {
        tokens.push({ text: rest, cls: "tok-com" });
        break;
      }
      const str = rest.match(/^([fFrRbB]?"(?:[^"\\]|\\.)*"?|[fFrRbB]?'(?:[^'\\]|\\.)*'?)/);
      if (str) {
        tokens.push({ text: str[0], cls: "tok-str" });
        i += str[0].length;
        continue;
      }
      const num = rest.match(/^(0[xX][0-9a-fA-F]+|[0-9][0-9a-fA-F]*[hHbB]\b|\d+(\.\d+)?)/);
      if (num && (i === 0 || !/\w/.test(line[i - 1]))) {
        tokens.push({ text: num[0], cls: "tok-num" });
        i += num[0].length;
        continue;
      }
      const word = rest.match(/^[A-Za-z_@.][\w@]*/);
      if (word) {
        const w = word[0];
        const key = caseInsensitive ? w.toLowerCase() : w;
        let cls: string | undefined;
        if (lang === "asm" && ASM_REGS.has(key)) cls = "tok-reg";
        else if (kw.has(key)) cls = "tok-kw";
        else if (bi.has(key)) cls = "tok-bi";
        else if (line.slice(i + w.length).trimStart().startsWith("(")) cls = "tok-fn";
        tokens.push({ text: w, cls });
        i += w.length;
        continue;
      }
      tokens.push({ text: line[i] });
      i++;
    }
    return tokens;
  });
}
