// Commands that are part of Bash itself.
import { MathErr } from "./arith";
import { format, unescape } from "./format";
import { Parser } from "./parse";
import { BUILTINS, collate, compareNumbers, Ctx, shellQuote, ShellErr, type Gen, type Job, type Program, type Shell } from "./shell";
import { applyMode, FsError, modeString, normalize } from "./vfs";

const def = (names: string, p: Program) => names.split(" ").forEach((n) => BUILTINS.set(n, p));

/** Messages of builtins carry the script name and line: "bash: cd: …". */
const complain = (c: Ctx, msg: string, code = 1) => {
  c.err(`${c.sh.where}${c.name}: ${msg}\n`);
  return code;
};

/** Splits "-abc" into flags. Returns null and prints a message for an unknown one. */
function flags(c: Ctx, args: string[], known: string, usage?: string): { on: Set<string>; rest: string[] } | null {
  const on = new Set<string>();
  let i = 0;
  for (; i < args.length && /^-./.test(args[i]); i++) {
    if (args[i] === "--") {
      i++;
      break;
    }
    for (const f of args[i].slice(1)) {
      if (!known.includes(f)) {
        complain(c, `-${f}: invalid option`);
        if (usage) c.err(`${c.name}: usage: ${usage}\n`);
        return null;
      }
      on.add(f);
    }
  }
  return { on, rest: args.slice(i) };
}

def(":", () => 0);
def("true", () => 0);
def("false", () => 1);

def("cd", (c, args) => {
  const o = flags(c, args, "LP", "cd [-L|[-P [-e]] [-@]] [dir]");
  if (!o) return 2;
  if (o.rest.length > 1) return complain(c, "too many arguments");
  let to = o.rest[0] ?? c.sh.get("HOME");
  if (to === undefined) return complain(c, "HOME not set");
  if (to === "-") {
    const old = c.sh.get("OLDPWD");
    if (!old) return complain(c, "OLDPWD not set");
    to = old;
    c.out(`${old}\n`);
  }
  if (to === "") return 0;
  try {
    const abs = normalize(to, c.sh.cwd);
    const n = c.fs.get(to, c.sh.cwd, c.cred);
    if (n.type !== "dir") throw new FsError("ENOTDIR");
    if (!c.fs.can(n, "x", c.cred)) throw new FsError("EACCES");
    c.sh.set("OLDPWD", c.sh.cwd);
    c.sh.cwd = o.on.has("P") ? c.fs.real(abs, "/", c.cred) : abs;
    c.sh.set("PWD", c.sh.cwd);
  } catch (e) {
    return complain(c, `${to}: ${(e as Error).message}`);
  }
});

def("pwd", (c, args) => {
  const o = flags(c, args, "LP", "pwd [-LP]");
  if (!o) return 2;
  c.out(`${o.on.has("P") ? c.fs.real(c.sh.cwd, "/", c.cred) : c.sh.cwd}\n`);
});

export const echo: Program = (c, args) => {
  let esc = false;
  let nl = true;
  while (args.length && /^-[neE]+$/.test(args[0])) {
    for (const f of args[0].slice(1)) {
      if (f === "n") nl = false;
      else esc = f === "e";
    }
    args = args.slice(1);
  }
  const s = args.join(" ");
  if (!esc) return c.out(s + (nl ? "\n" : ""));
  const u = unescape(s, true);
  c.out(u.text + (nl && !u.stop ? "\n" : ""));
};
def("echo", echo);

export const printf: Program = (c, args) => {
  if (args[0] === "--") args = args.slice(1);
  let to = "";
  if (args[0] === "-v") {
    to = args[1] ?? "";
    args = args.slice(2);
  }
  if (!args.length) {
    c.err("printf: usage: printf [-v var] format [arguments]\n");
    return 2;
  }
  const [fmt, ...rest] = args;
  let i = 0;
  let bad = 0;
  let out = "";
  const src = {
    next: () => rest[i++],
    integer: (s: string): bigint => {
      if (/^['"]/.test(s)) return BigInt(s.codePointAt(1) ?? 0);
      const m = s.match(/^\s*([+-]?)(0[xX][0-9a-fA-F]+|\d+)/);
      if (s !== "" && (!m || m[0].length !== s.length)) {
        bad = complain(c, `${s}: invalid number`);
      }
      if (!m) return 0n;
      const octal = /^0\d/.test(m[2]) ? m[2].match(/^[0-7]+/)?.[0] : undefined;
      if (/^0\d/.test(m[2]) && octal !== m[2]) bad = complain(c, `${s}: invalid octal number`);
      const n = octal ? BigInt(parseInt(octal, 8)) : BigInt(m[2]);
      return m[1] === "-" ? -n : n;
    },
    float: (s: string): number => {
      const x = parseFloat(s);
      if (s !== "" && !/^\s*[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s)) bad = complain(c, `${s}: invalid number`);
      return Number.isNaN(x) ? 0 : x;
    },
  };
  const invalid = fmt.match(/%(?!%|[-+ 0#]*(?:\*|\d*)(?:\.(?:\*|\d*))?[lh]*[diouxXcsbqfFeEgG]).?/);
  if (invalid && !/%%/.test(fmt.slice(Math.max(0, invalid.index! - 1), invalid.index! + 1))) {
    c.out(unescape(fmt.slice(0, invalid.index)).text);
    return complain(c, `\`${invalid[0][1] ?? ""}': invalid format character`);
  }
  do {
    const r = format(fmt, src, true);
    out += r.text;
    if (r.stop || !r.used) break;
  } while (i < rest.length);
  if (to) c.sh.set(to, out);
  else c.out(out);
  return bad;
};
def("printf", printf);

/* test and [ */

class TestErr extends Error {}

function evalTest(sh: Shell, a: string[]): boolean {
  const int = (s: string): bigint => {
    if (!/^\s*[+-]?\d+\s*$/.test(s)) throw new TestErr(`${s}: integer expression expected`);
    return BigInt(s.trim().replace(/^\+/, ""));
  };
  const BIN = /^(=|==|!=|<|>|-eq|-ne|-lt|-le|-gt|-ge|-nt|-ot|-ef)$/;
  const UN = /^-[abcdefghknoprstuvwxzGLNOS]$/;
  const binary = (x: string, op: string, y: string): boolean => {
    if (op === "=" || op === "==") return x === y;
    if (op === "!=") return x !== y;
    if (op === "<") return x < y;
    if (op === ">") return x > y;
    if (/^-(nt|ot|ef)$/.test(op)) return sh.compareFiles(op, x, y);
    return compareNumbers(op, int(x), int(y));
  };
  switch (a.length) {
    case 0:
      return false;
    case 1:
      return a[0] !== "";
    case 2:
      if (a[0] === "!") return a[1] === "";
      if (UN.test(a[0])) return sh.unary(a[0], a[1]);
      throw new TestErr(`${a[0]}: unary operator expected`);
    case 3:
      if (BIN.test(a[1])) return binary(a[0], a[1], a[2]);
      if (a[1] === "-a") return a[0] !== "" && a[2] !== "";
      if (a[1] === "-o") return a[0] !== "" || a[2] !== "";
      if (a[0] === "!") return !evalTest(sh, a.slice(1));
      if (a[0] === "(" && a[2] === ")") return a[1] !== "";
      throw new TestErr(`${a[1]}: binary operator expected`);
  }
  if (a.length === 4 && a[0] === "!") return !evalTest(sh, a.slice(1));
  // Longer expressions with -a, -o, ! and parentheses.
  let i = 0;
  const or = (): boolean => {
    let v = and();
    while (a[i] === "-o") {
      i++;
      const w = and();
      v = v || w;
    }
    return v;
  };
  const and = (): boolean => {
    let v = one();
    while (a[i] === "-a") {
      i++;
      const w = one();
      v = v && w;
    }
    return v;
  };
  const one = (): boolean => {
    if (a[i] === "!") {
      i++;
      return !one();
    }
    if (a[i] === "(") {
      i++;
      const v = or();
      if (a[i++] !== ")") throw new TestErr("`)' expected");
      return v;
    }
    if (i + 2 < a.length + 0 && BIN.test(a[i + 1] ?? "")) {
      i += 3;
      return binary(a[i - 3], a[i - 2], a[i - 1]);
    }
    if (UN.test(a[i] ?? "") && i + 1 < a.length) {
      i += 2;
      return sh.unary(a[i - 2], a[i - 1]);
    }
    if (i >= a.length) throw new TestErr("argument expected");
    return a[i++] !== "";
  };
  const v = or();
  if (i < a.length) throw new TestErr("too many arguments");
  return v;
}

def("test [", (c, args) => {
  if (c.name === "[") {
    if (args[args.length - 1] !== "]") return complain(c, "missing `]'", 2);
    args = args.slice(0, -1);
  }
  try {
    return evalTest(c.sh, args) ? 0 : 1;
  } catch (e) {
    if (e instanceof TestErr) return complain(c, e.message, 2);
    throw e;
  }
});

def("read", function* (c, args): Gen<number> {
  let prompt = "";
  let raw = false;
  let array = "";
  let count = 0;
  let delim = "\n";
  let silent = false;
  const names: string[] = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (!/^-./.test(a) || names.length) {
      names.push(a);
      continue;
    }
    for (let k = 1; k < a.length; k++) {
      const f = a[k];
      if (f === "r") raw = true;
      else if (f === "s") silent = true;
      else if (f === "e") continue;
      else if ("pandtNu".includes(f)) {
        const v = a.slice(k + 1) || args[++i] || "";
        if (f === "p") prompt = v;
        if (f === "a") array = v;
        if (f === "n" || f === "N") count = Number(v);
        if (f === "d") delim = v[0] ?? "\0";
        break;
      } else {
        complain(c, `-${f}: invalid option`);
        c.err("read: usage: read [-ers] [-a array] [-d delim] [-i text] [-n nchars] [-N nchars] [-p prompt] [-t timeout] [-u fd] [name ...]\n");
        return 2;
      }
    }
  }
  for (const n of names) if (!/^[A-Za-z_]\w*(\[.*\])?$/.test(n)) return complain(c, `\`${n}': not a valid identifier`);
  if (prompt && c.fds[0].tty) c.err(prompt);
  c.m.silent = silent;
  let text = "";
  let ended = false;
  for (;;) {
    const l = yield* c.line();
    if (l === null) {
      ended = true;
      break;
    }
    text += l;
    if (delim !== "\n") {
      const k = text.indexOf(delim);
      if (k >= 0) {
        text = text.slice(0, k);
        break;
      }
      continue;
    }
    if (!raw && /(^|[^\\])(\\\\)*\\\n$/.test(text)) {
      text = text.slice(0, -2);
      continue;
    }
    if (!text.endsWith("\n")) ended = true;
    text = text.replace(/\n$/, "");
    break;
  }
  c.m.silent = false;
  if (count) text = text.slice(0, count);
  // Escaped characters are not separators.
  const chars: { c: string; q: boolean }[] = [];
  for (let i = 0; i < text.length; i++) {
    if (!raw && text[i] === "\\" && i + 1 < text.length) chars.push({ c: text[++i], q: true });
    else chars.push({ c: text[i], q: false });
  }
  const ifs = c.sh.get("IFS") ?? " \t\n";
  const isWs = (x: { c: string; q: boolean }) => !x.q && " \t\n".includes(x.c) && ifs.includes(x.c);
  const isSep = (x: { c: string; q: boolean }) => !x.q && ifs.includes(x.c);
  const str = (x: { c: string }[]) => x.map((y) => y.c).join("");
  const fields: string[] = [];
  let i = 0;
  const skip = () => {
    while (i < chars.length && isWs(chars[i])) i++;
  };
  if (!names.length && !array) {
    c.sh.set("REPLY", str(chars));
    return ended && !text ? 1 : ended ? 1 : 0;
  }
  skip();
  const max = array ? Infinity : names.length;
  while (i < chars.length) {
    if (fields.length === max - 1) {
      let rest = chars.slice(i);
      while (rest.length && isWs(rest[rest.length - 1])) rest = rest.slice(0, -1);
      // A single trailing separator is dropped when it ends the last field.
      if (rest.length && isSep(rest[rest.length - 1]) && !rest.slice(0, -1).some(isSep)) rest = rest.slice(0, -1);
      fields.push(str(rest));
      break;
    }
    const from = i;
    while (i < chars.length && !isSep(chars[i])) i++;
    fields.push(str(chars.slice(from, i)));
    skip();
    if (i < chars.length && isSep(chars[i]) && !isWs(chars[i])) {
      i++;
      skip();
    }
  }
  if (array) c.sh.vars.set(array, { v: "", items: new Map(fields.map((f, k) => [String(k), f])) });
  else names.forEach((n, k) => c.sh.set(n, fields[k] ?? ""));
  return ended ? 1 : 0;
});

def("mapfile readarray", function* (c, args): Gen<number> {
  const trim = args.includes("-t");
  const name = args.filter((a) => !a.startsWith("-"))[0] ?? "MAPFILE";
  const items = new Map<string, string>();
  for (let l = yield* c.line(), i = 0; l !== null; l = yield* c.line(), i++) items.set(String(i), trim ? l.replace(/\n$/, "") : l);
  c.sh.vars.set(name, { v: "", items });
  return 0;
});

/* Variables */

const describe = (sh: Shell, n: string): string => {
  const v = sh.vars.get(n)!;
  const f = `${v.items ? (v.assoc ? "A" : "a") : ""}${v.integer ? "i" : ""}${v.readonly ? "r" : ""}${v.exported ? "x" : ""}` || "-";
  if (v.items) return `declare -${f} ${n}=(${[...v.items].map(([k, x]) => `[${k}]=${JSON.stringify(x)}`).join(" ")}${v.assoc && v.items.size ? " " : ""})`;
  return `declare -${f} ${n}${v.declared ? "" : `=${JSON.stringify(v.v)}`}`;
};

const declare: Program = (c, args) => {
  const o = flags(c, args, "aAirxpgfFnlu");
  if (!o) return 2;
  const sh = c.sh;
  const local = c.name === "local" || ((c.name === "declare" || c.name === "typeset") && sh.inFunction && !o.on.has("g"));
  if (c.name === "local" && !sh.inFunction) return complain(c, "can only be used in a function");
  if (o.on.has("f") || o.on.has("F")) {
    for (const n of o.rest.length ? o.rest : sh.funcs.keys()) if (sh.funcs.has(n)) c.out(o.on.has("F") && !o.rest.length ? `declare -f ${n}\n` : `${n}\n`);
      else return 1;
    return 0;
  }
  if (!o.rest.length || o.on.has("p")) {
    for (const n of (o.rest.length ? o.rest : [...sh.vars.keys()]).sort()) {
      if (sh.vars.has(n)) {
        if (o.rest.length || o.on.has("p") || c.name === "export" ? c.name !== "export" || sh.vars.get(n)!.exported : true) c.out(`${c.name === "declare" && !o.on.has("p") && !o.rest.length ? `${n}=${shellQuote(sh.vars.get(n)!.v)}` : describe(sh, n)}\n`);
      } else return complain(c, `${n}: not found`);
    }
    return 0;
  }
  let status = 0;
  for (const a of o.rest) {
    const m = a.match(/^([A-Za-z_]\w*)(?:(\+?)=([^]*))?$/);
    if (!m) {
      status = complain(c, `\`${a}': not a valid identifier`);
      continue;
    }
    if (local) sh.localize(m[1]);
    let v = sh.vars.get(m[1]);
    if (v?.readonly && (m[3] !== undefined || o.on.has("i"))) {
      c.err(`${sh.where}${m[1]}: readonly variable\n`);
      return 1;
    }
    if (!v) sh.vars.set(m[1], (v = { v: "", declared: true }));
    if (o.on.has("i")) v.integer = true;
    if (o.on.has("a")) v.items ??= new Map();
    if (o.on.has("A")) {
      v.items ??= new Map();
      v.assoc = true;
    }
    if (m[3] !== undefined) sh.set(m[1], m[2] ? (sh.get(m[1]) ?? "") + m[3] : m[3]);
    v = sh.vars.get(m[1])!;
    if (o.on.has("x") || c.name === "export") v.exported = !(c.name === "export" && o.on.has("n"));
    if (o.on.has("r") || c.name === "readonly") v.readonly = true;
  }
  return status;
};
def("declare typeset local export readonly", declare);

def("unset", (c, args) => {
  let s = 0;
  for (const a of args.filter((x) => x !== "-v" && x !== "-f")) {
    if (args[0] === "-f") c.sh.funcs.delete(a);
    else if (!c.sh.unset(a)) s = complain(c, `${a}: cannot unset: readonly variable`);
  }
  return s;
});

def("let", (c, args) => {
  if (!args.length) return complain(c, "expression expected");
  let v = 0n;
  try {
    for (const a of args) v = c.sh.math(a);
  } catch (e) {
    if (e instanceof MathErr) return complain(c, e.message);
    throw e;
  }
  return v === 0n ? 1 : 0;
});

const LONG: Record<string, "e" | "u" | "x" | "n" | "pipefail"> = { errexit: "e", nounset: "u", xtrace: "x", noexec: "n", pipefail: "pipefail" };
def("set", (c, args) => {
  const sh = c.sh;
  if (!args.length) {
    for (const [k, v] of [...sh.vars].sort((a, b) => (a[0] < b[0] ? -1 : 1))) c.out(`${k}=${v.items ? `(${[...v.items].map(([i, x]) => `[${i}]="${x}"`).join(" ")})` : shellQuote(v.v)}\n`);
    return 0;
  }
  let i = 0;
  for (; i < args.length; i++) {
    const a = args[i];
    if (a === "--") {
      sh.args = args.slice(i + 1);
      return 0;
    }
    if (!/^[-+]./.test(a)) break;
    const on = a[0] === "-";
    for (const f of a.slice(1)) {
      if (f === "o") {
        const n = args[++i];
        if (!n) for (const [k, s] of Object.entries(LONG)) c.out(`${k.padEnd(15)}\t${sh.opts[s] ? "on" : "off"}\n`);
        else if (LONG[n]) sh.opts[LONG[n]] = on;
        else if (!/^(emacs|vi|history|monitor|noclobber|noglob|allexport|verbose)$/.test(n)) return complain(c, `${n}: invalid option name`, 2);
      } else if ("euxn".includes(f)) sh.opts[f as "e"] = on;
      else if (!"abfhkmptvBCEHPT".includes(f)) {
        complain(c, `${a}: invalid option`);
        c.err("set: usage: set [-abefhkmnptuvxBCEHPT] [-o option-name] [--] [-] [arg ...]\n");
        return 2;
      }
    }
  }
  if (i < args.length) sh.args = args.slice(i);
});

def("shift", (c, args) => {
  const n = Number(args[0] ?? 1);
  if (!Number.isInteger(n)) return complain(c, `${args[0]}: numeric argument required`);
  if (n > c.sh.args.length) return 1;
  c.sh.args = c.sh.args.slice(n);
});

/* Control */

const number = (c: Ctx, args: string[], dflt: number): number => {
  if (!args.length) return dflt;
  if (/^-?\d+$/.test(args[0])) return Number(args[0]);
  complain(c, `${args[0]}: numeric argument required`);
  return 2;
};
def("exit logout", (c, args) => {
  if (args.length > 1 && /^-?\d+$/.test(args[0])) return complain(c, "too many arguments");
  c.sh.exit(number(c, args, c.sh.status));
});
def("return", (c, args) => (c.sh.inFunction || c.sh.sourced ? c.sh.jump("return", number(c, args, c.sh.status) & 255) : complain(c, "can only `return' from a function or sourced script", 2)));
def("break continue", (c, args) => {
  if (!c.sh.inLoop) {
    c.err(`${c.sh.where}${c.name}: only meaningful in a \`for', \`while', or \`until' loop\n`);
    return 0;
  }
  c.sh.jump(c.name as "break", Math.max(1, number(c, args, 1)));
});

def("eval", function* (c, args): Gen<number> {
  const p = new Parser(args.join(" "));
  const l = p.next();
  if (l) yield* c.sh.list(l);
  for (let m = p.next(); m; m = p.next()) yield* c.sh.list(m);
  return l ? c.sh.status : 0;
});

def("source .", function* (c, args): Gen<number> {
  if (!args.length) {
    complain(c, "filename argument required");
    c.err(`${c.name}: usage: ${c.name} filename [arguments]\n`);
    return 2;
  }
  let text: string;
  try {
    text = c.fs.read(c.node(args[0]), c.cred);
  } catch (e) {
    c.err(`${c.sh.where}${args[0]}: ${(e as Error).message}\n`);
    return 1;
  }
  const p = new Parser(text);
  const old = c.sh.args;
  if (args.length > 1) c.sh.args = args.slice(1);
  c.sh.sourced++;
  try {
    for (let l = p.next(); l; l = p.next()) yield* c.sh.list(l);
  } catch (e) {
    if (!(e instanceof Error && "kind" in e && e.kind === "return")) throw e;
    return (e as unknown as { n: number }).n;
  } finally {
    c.sh.sourced--;
    c.sh.args = old;
  }
  return c.sh.status;
});

def("exec", function* (c, args): Gen<number> {
  if (!args.length) {
    c.sh.fds = c.fds;
    return 0;
  }
  const s = yield* c.sh.invoke(args, c.fds, true);
  return c.sh.exit(s);
});

def("trap", (c, args) => {
  if (args.length > 1 && args.slice(1).some((s) => /^(EXIT|0)$/.test(s))) c.sh.exitTrap = args[0] === "-" ? "" : args[0];
});

/* Looking up commands */

const KEYWORDS = new Set("if then else elif fi case esac for while until do done in function time { } ! [[ ]]".split(" "));
type Kind = { kind: "alias" | "keyword" | "function" | "builtin" | "file"; text: string };
function lookup(c: Ctx, n: string): Kind | null {
  const a = c.sh.interactive ? c.sh.aliases.get(n) : undefined;
  if (a) return { kind: "alias", text: `${n} is aliased to \`${a}'` };
  if (KEYWORDS.has(n)) return { kind: "keyword", text: `${n} is a shell keyword` };
  if (c.sh.funcs.has(n)) return { kind: "function", text: `${n} is a function` };
  if (BUILTINS.has(n)) return { kind: "builtin", text: `${n} is a shell builtin` };
  const p = n.includes("/") ? (c.sh.unary("-x", n) ? n : null) : c.sh.which(n);
  return p ? { kind: "file", text: `${n} is ${p}` } : null;
}
def("type", (c, args) => {
  const o = flags(c, args, "tapPf", "type [-afptP] name [name ...]");
  if (!o) return 2;
  let s = 0;
  for (const n of o.rest) {
    const k = lookup(c, n);
    if (!k) {
      if (!o.on.has("t") && !o.on.has("p")) complain(c, `${n}: not found`);
      s = 1;
      continue;
    }
    if (o.on.has("t")) c.out(`${k.kind}\n`);
    else if (o.on.has("p")) c.out(k.kind === "file" ? `${c.sh.which(n)}\n` : "");
    else c.out(`${k.text}\n`);
    if (o.on.has("a") && k.kind !== "file") {
      if (k.kind === "alias" && BUILTINS.has(n)) c.out(`${n} is a shell builtin\n`);
      const w = c.sh.which(n);
      if (w) c.out(`${n} is ${w}\n${w.startsWith("/usr/bin/") ? `${n} is ${w.slice(4)}\n` : ""}`);
    }
  }
  return s;
});
def("command", function* (c, args): Gen<number> {
  if (args[0] === "-v" || args[0] === "-V") {
    let s = 1;
    for (const n of args.slice(1)) {
      const k = lookup(c, n);
      if (!k) continue;
      s = 0;
      c.out(`${args[0] === "-V" ? k.text : k.kind === "alias" ? `alias ${n}='${c.sh.aliases.get(n)}'` : k.kind === "file" ? (c.sh.which(n) ?? n) : n}\n`);
    }
    return s;
  }
  return args.length ? yield* c.sh.invoke(args, c.fds, true) : 0;
});
def("alias", (c, args) => {
  let s = 0;
  if (!args.length || args[0] === "-p") for (const [k, v] of [...c.sh.aliases].sort()) c.out(`alias ${k}='${v}'\n`);
  for (const a of args.filter((x) => x !== "-p")) {
    const i = a.indexOf("=");
    if (i > 0) c.sh.aliases.set(a.slice(0, i), a.slice(i + 1));
    else if (c.sh.aliases.has(a)) c.out(`alias ${a}='${c.sh.aliases.get(a)}'\n`);
    else s = complain(c, `${a}: not found`);
  }
  return s;
});
def("unalias", (c, args) => {
  let s = 0;
  for (const a of args) if (a === "-a") c.sh.aliases.clear();
    else if (!c.sh.aliases.delete(a)) s = complain(c, `${a}: not found`);
  return s;
});

export const BUILTIN_HELP: Record<string, [string, string]> = {
  alias: ["alias [-p] [name[=value] ... ]", "Define or display aliases."],
  bg: ["bg [job_spec ...]", "Move jobs to the background."],
  break: ["break [n]", "Exit for, while, or until loops."],
  cd: ["cd [-L|[-P [-e]] [-@]] [dir]", "Change the shell working directory."],
  continue: ["continue [n]", "Resume for, while, or until loops."],
  declare: ["declare [-aAfFgiIlnrtux] [name[=value] ...]", "Set variable values and attributes."],
  echo: ["echo [-neE] [arg ...]", "Write arguments to the standard output."],
  exit: ["exit [n]", "Exit the shell."],
  export: ["export [-fn] [name[=value] ...] or export -p", "Set export attribute for shell variables."],
  fg: ["fg [job_spec]", "Move job to the foreground."],
  help: ["help [-dms] [pattern ...]", "Display information about builtin commands."],
  history: ["history [-c] [n]", "Display or manipulate the history list."],
  jobs: ["jobs [-lnprs] [jobspec ...]", "Display status of jobs."],
  kill: ["kill [-s sigspec | -n signum | -sigspec] pid | jobspec ...", "Send a signal to a job."],
  local: ["local [option] name[=value] ...", "Define local variables."],
  printf: ["printf [-v var] format [arguments]", "Formats and prints ARGUMENTS under control of the FORMAT."],
  pwd: ["pwd [-LP]", "Print the name of the current working directory."],
  read: ["read [-ers] [-a array] [-p prompt] [-t timeout] [name ...]", "Read a line from the standard input and split it into fields."],
  return: ["return [n]", "Return from a shell function."],
  set: ["set [-abefhkmnptuvxBCEHPT] [-o option-name] [--] [arg ...]", "Set or unset values of shell options and positional parameters."],
  shift: ["shift [n]", "Shift positional parameters."],
  source: ["source filename [arguments]", "Execute commands from a file in the current shell."],
  test: ["test [expr]", "Evaluate conditional expression."],
  type: ["type [-afptP] name [name ...]", "Display information about command type."],
  umask: ["umask [-p] [-S] [mode]", "Display or set file mode mask."],
  unset: ["unset [-f] [-v] [-n] [name ...]", "Unset values and attributes of shell variables and functions."],
  wait: ["wait [-fn] [id ...]", "Wait for job completion and return exit status."],
};
def("hash", (c, args) => {
  if (!args.length) c.out("hash: hash table empty\n");
});
def("help", (c, args) => {
  if (!args.length) {
    c.out("GNU bash, version 5.2.21(1)-release\nThese shell commands are defined internally. Type `help name' to find out more.\nUse `man name' for programs that are not part of the shell.\n\n");
    for (const [use] of Object.values(BUILTIN_HELP)) c.out(` ${use.slice(0, 60)}\n`);
    return 0;
  }
  let s = 0;
  const how = args.find((x) => x.startsWith("-"));
  for (const a of args.filter((x) => !x.startsWith("-"))) {
    const h = BUILTIN_HELP[a];
    if (h) c.out(how === "-s" ? `${a}: ${h[0]}\n` : how === "-d" ? `${a} - ${h[1].split("\n")[0]}\n` : `${a}: ${h[0]}\n    ${h[1]}\n`);
    else s = complain(c, `no help topics match \`${a}'.  Try \`help help' or \`man -k ${a}' or \`info ${a}'.`);
  }
  return s;
});

def("history", (c, args) => {
  const h = c.m.history;
  if (args[0] === "-c") {
    h.length = 0;
    return 0;
  }
  if (args.length && !/^\d+$/.test(args[0])) return complain(c, `${args[0]}: numeric argument required`);
  const from = args.length ? Math.max(0, h.length - Number(args[0])) : 0;
  h.slice(from).forEach((l, i) => c.out(`${String(from + i + 1).padStart(5)}  ${l}\n`));
});

def("umask", (c, args) => {
  const o = flags(c, args, "Sp", "umask [-p] [-S] [mode]");
  if (!o) return 2;
  const a = o.rest[0];
  const show = () => {
    const s = modeString(0o777 & ~c.sh.umask);
    c.out(o.on.has("S") ? `u=${s.slice(0, 3)},g=${s.slice(3, 6)},o=${s.slice(6)}\n`.replace(/-/g, "") : `${c.sh.umask.toString(8).padStart(4, "0")}\n`);
  };
  if (a === undefined) return show();
  if (/^\d+$/.test(a)) {
    if (!/^[0-7]+$/.test(a)) return complain(c, `${a}: octal number out of range`);
    c.sh.umask = parseInt(a, 8) & 0o777;
  } else {
    const m = applyMode(a, 0o777 & ~c.sh.umask, false);
    if (m === null) return complain(c, `\`${a[0]}': invalid symbolic mode operator`);
    c.sh.umask = 0o777 & ~m;
  }
  if (o.on.has("S")) show();
});

/* Jobs */

const active = (j: Job) => j.state === "Running" || j.state === "Stopped";
export function jobLine(j: Job, all: Job[], long = false): string {
  const live = all.filter(active);
  const mark = j === live[live.length - 1] || (!live.length && j === all[all.length - 1]) ? "+" : j === live[live.length - 2] ? "-" : " ";
  const state = j.state === "Exit" ? `Exit ${j.status}` : j.state;
  return `[${j.id}]${mark}  ${long ? `${j.pid} ` : ""}${state.padEnd(24)}${j.text}${j.state === "Running" ? " &" : ""}\n`;
}
function findJob(c: Ctx, spec: string | undefined): Job | null {
  const live = c.sh.myJobs().filter(active);
  if (spec === undefined || spec === "%%" || spec === "%+") return live[live.length - 1] ?? null;
  if (spec === "%-") return live[live.length - 2] ?? null;
  const n = spec.replace(/^%/, "");
  return live.find((j) => (/^\d+$/.test(n) ? j.id === Number(n) : j.text.startsWith(n))) ?? null;
}
def("jobs", (c, args) => {
  c.m.settle();
  const mine = c.sh.myJobs();
  for (const j of mine) c.out(args.includes("-p") ? `${j.pid}\n` : jobLine(j, mine, args.includes("-l")));
  c.m.jobs = c.m.jobs.filter((j) => active(j) || !mine.includes(j));
});
const SIGNALS: Record<string, number> = { HUP: 1, INT: 2, QUIT: 3, KILL: 9, TERM: 15, CONT: 18, STOP: 19, TSTP: 20 };
export const kill: Program = (c, args) => {
  c.m.settle();
  let sig = 15;
  if (args[0] === "-l") {
    c.out(`${Object.entries(SIGNALS).map(([n, v]) => `${v}) SIG${n}`).join("  ")}\n`);
    return 0;
  }
  if (args[0] === "-s" || args[0] === "-n") args = [`-${args[1]}`, ...args.slice(2)];
  if (/^-/.test(args[0] ?? "") && args[0] !== "--") {
    const n = args[0].slice(1).replace(/^SIG/i, "").toUpperCase();
    const v = /^\d+$/.test(n) ? Number(n) : SIGNALS[n];
    if (v === undefined || v > 64) return complain(c, `${args[0].slice(1)}: invalid signal specification`);
    sig = v;
    args = args.slice(1);
  }
  if (!args.length) {
    c.err("kill: usage: kill [-s sigspec | -n signum | -sigspec] pid | jobspec ... or kill -l [sigspec]\n");
    return 2;
  }
  let s = 0;
  for (const a of args) {
    let j: Job | null | undefined;
    if (a.startsWith("%")) {
      j = findJob(c, a);
      if (!j) {
        s = complain(c, `${a}: no such job`);
        continue;
      }
    } else if (!/^-?\d+$/.test(a)) {
      s = complain(c, `${a}: arguments must be process or job IDs`);
      continue;
    } else {
      j = c.m.jobs.find((x) => active(x) && x.pid === Number(a));
      if (!j) {
        const other = [1, 2, 640, 811].includes(Number(a));
        if (Number(a) !== c.sh.pid && Number(a) !== c.m.shell.pid) s = complain(c, `(${a}) - ${other ? "Operation not permitted" : "No such process"}`);
        continue;
      }
    }
    if (sig === 0) continue;
    if (sig === 18) {
      if (j.state === "Stopped") {
        j.state = "Running";
        j.ends = c.m.now() + (j.left ?? 0);
      }
    } else if (sig === 19 || sig === 20) {
      j.state = "Stopped";
      j.left = j.ends - c.m.now();
    } else {
      j.state = sig === 9 ? "Killed" : "Terminated";
      j.status = 128 + sig;
    }
  }
  return s;
};
def("kill", kill);

/** Waits for a job. The screen decides whether the wait is real. */
function* waitFor(c: Ctx, j: Job): Gen<number> {
  c.m.settle();
  if (j.state === "Running" && j.ends > c.m.now()) yield { t: "sleep", ms: j.ends - c.m.now() };
  c.m.settle();
  c.m.jobs = c.m.jobs.filter((x) => x !== j);
  return j.status;
}
def("fg", function* (c, args): Gen<number> {
  c.m.settle();
  const j = findJob(c, args[0]);
  if (!j) return complain(c, args[0] ? `${args[0]}: no such job` : "current: no such job");
  c.out(`${j.text}\n`);
  if (j.state === "Stopped") {
    j.state = "Running";
    j.ends = c.m.now() + (j.left ?? 0);
  }
  return yield* waitFor(c, j);
});
def("bg", (c, args) => {
  c.m.settle();
  const j = findJob(c, args[0]);
  if (!j) return complain(c, args[0] ? `${args[0]}: no such job` : "current: no such job");
  if (j.state === "Stopped") {
    j.state = "Running";
    j.ends = c.m.now() + (j.left ?? 0);
  }
  c.out(`[${j.id}]+ ${j.text} &\n`);
});
def("wait", function* (c, args): Gen<number> {
  let s = 0;
  const list = args.length ? args.map((a) => (a.startsWith("%") ? findJob(c, a) : c.m.jobs.find((j) => j.pid === Number(a)))) : c.sh.myJobs();
  for (const j of list) s = j ? yield* waitFor(c, j) : 127;
  return args.length ? s : 0;
});

export { collate, ShellErr };
