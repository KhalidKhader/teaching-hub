// The stream editor.
import { posix, RegexError } from "./regex";
import { StopErr, type Gen, type Program } from "./shell";
import { getopt, UsageErr, why } from "./util";
import type { Inode } from "./vfs";

type Addr = { t: "line"; n: number } | { t: "last" } | { t: "re"; re: RegExp | null } | { t: "step"; from: number; by: number } | { t: "plus"; n: number };
interface Cmd {
  a?: Addr;
  b?: Addr;
  not: boolean;
  c: string;
  text: string;
  re?: RegExp | null;
  to?: string;
  global?: boolean;
  nth?: number;
  print?: boolean;
  file?: string;
  body?: Cmd[];
  active?: number; // line where an open range started
}

class SedErr extends Error {}

/** Parses a whole script. `flags` holds the script split at each -e. */
function parse(src: string, ext: boolean): Cmd[] {
  let i = 0;
  let unit = "-e expression #1, char ";
  const err = (m: string, at = i) => new SedErr(`${unit}${at}: ${m}`);
  const space = (nl = false) => {
    while (i < src.length && (nl ? /[\s;]/ : /[ \t]/).test(src[i])) i++;
  };
  /** Text up to a delimiter. `\d` stands for the delimiter itself. */
  const until = (d: string, regex: boolean, missing: string): string => {
    let s = "";
    let inSet = false;
    for (; ; i++) {
      if (i >= src.length || (src[i] === "\n" && regex)) throw err(missing, src.length);
      const ch = src[i];
      if (ch === "\\" && i + 1 < src.length) {
        const n = src[++i];
        if (n === d) s += regex && /[.*[\]^$+?(){}|]/.test(d) ? `\\${d}` : d;
        else if (n === "\n") s += regex ? "\\n" : "\n";
        else s += `\\${n}`;
        continue;
      }
      if (regex && ch === "[" && !inSet) {
        inSet = true;
        s += ch;
        if (src[i + 1] === "^") s += src[++i];
        if (src[i + 1] === "]") s += src[++i];
        continue;
      }
      if (inSet && ch === "]") inSet = false;
      if (ch === d && !inSet) {
        i++;
        return s;
      }
      s += ch;
    }
  };
  const regex = (s: string, flags = ""): RegExp | null => {
    if (s === "") return null;
    try {
      return posix(s, ext, `g${flags}`);
    } catch (e) {
      if (e instanceof RegexError) throw err(e.message);
      throw e;
    }
  };
  const addr = (): Addr | undefined => {
    const num = src.slice(i).match(/^\d+/);
    if (num) {
      i += num[0].length;
      const step = src.slice(i).match(/^~(\d+)/);
      if (step) {
        i += step[0].length;
        return { t: "step", from: Number(num[0]), by: Number(step[1]) };
      }
      return { t: "line", n: Number(num[0]) };
    }
    if (src[i] === "$") {
      i++;
      return { t: "last" };
    }
    if (src[i] === "/" || src[i] === "\\") {
      if (src[i] === "\\") i++;
      const d = src[i++];
      const s = until(d, true, "unterminated address regex");
      const flags = src[i] === "I" ? (i++, "i") : "";
      return { t: "re", re: regex(s, flags) };
    }
    return undefined;
  };
  const endOfCmd = () => {
    space();
    if (i < src.length && !/[;\n}#]/.test(src[i])) throw err("extra characters after command", i + 1);
  };
  const list = (inner: boolean): Cmd[] => {
    const out: Cmd[] = [];
    for (;;) {
      space(true);
      if (i >= src.length) {
        if (inner) throw err("unmatched `{'", 0);
        return out;
      }
      if (src[i] === "}") {
        if (!inner) throw err("unexpected `}'", i + 1);
        i++;
        return out;
      }
      if (src[i] === "#") {
        while (i < src.length && src[i] !== "\n") i++;
        continue;
      }
      const cmd: Cmd = { not: false, c: "", text: "" };
      cmd.a = addr();
      space();
      if (cmd.a && src[i] === ",") {
        i++;
        space();
        if (src[i] === "+") {
          i++;
          const n = src.slice(i).match(/^\d+/)?.[0] ?? "0";
          i += n.length;
          cmd.b = { t: "plus", n: Number(n) };
        } else cmd.b = addr();
        if (!cmd.b) throw err("unexpected `,'", i + 1);
      }
      if (cmd.a?.t === "line" && cmd.a.n === 0 && cmd.b?.t !== "re") throw err("invalid usage of line address 0", i + 1);
      space();
      while (src[i] === "!") {
        cmd.not = true;
        i++;
        space();
      }
      const c = src[i++];
      if (c === undefined) throw err("missing command", src.length);
      cmd.c = c;
      if (c === "{") cmd.body = list(true);
      else if (c === "s" || c === "y") {
        const d = src[i++];
        if (d === undefined || d === "\n" || d === "\\") throw err(`unterminated \`${c}' command`, src.length);
        const from = until(d, c === "s", `unterminated \`${c}' command`);
        const to = until(d, false, `unterminated \`${c}' command`);
        if (c === "y") {
          const un = (s: string) => s.replace(/\\n/g, "\n").replace(/\\\\/g, "\\");
          cmd.text = un(from);
          cmd.to = un(to);
          if (cmd.text.length !== cmd.to.length) throw err("strings for `y' command are different lengths");
        } else {
          let flags = "";
          for (; i < src.length && !/[;\n} \t#]/.test(src[i]); i++) {
            const f = src[i];
            if (f === "g") cmd.global = true;
            else if (f === "p") cmd.print = true;
            else if (f === "i" || f === "I") flags = "i";
            else if (/\d/.test(f)) {
              const n = src.slice(i).match(/^\d+/)![0];
              if (Number(n) === 0) throw err("number option to `s' command may not be zero", i + 1);
              cmd.nth = Number(n);
              i += n.length - 1;
            } else if (f === "w") {
              cmd.file = src.slice(i + 1).split("\n")[0].trim();
              i = src.indexOf("\n", i) < 0 ? src.length : src.indexOf("\n", i);
              break;
            } else throw err("unknown option to `s'", i + 1);
          }
          cmd.re = regex(from, flags);
          cmd.to = to;
          const groups = cmd.re ? new RegExp(`${cmd.re.source}|`).exec("")!.length - 1 : 9;
          for (const m of to.matchAll(/\\([1-9\\])/g)) if (m[1] !== "\\" && Number(m[1]) > groups) throw err(`invalid reference \\${m[1]} on \`s' command's RHS`);
        }
        endOfCmd();
      } else if ("aic".includes(c)) {
        // GNU form "a text" and the older "a\" with the text on the next line.
        space();
        if (src[i] === "\\") {
          i++;
          if (src[i] === "\n") i++;
          else space();
        }
        if (i >= src.length) throw err(`expected \\ after \`a', \`c' or \`i'`, src.length);
        let s = "";
        for (; i < src.length && src[i] !== "\n"; i++) {
          if (src[i] === "\\" && i + 1 < src.length) i++;
          s += src[i];
        }
        cmd.text = s;
      } else if ("rw".includes(c)) {
        space();
        const e = src.indexOf("\n", i);
        cmd.file = src.slice(i, e < 0 ? undefined : e);
        i = e < 0 ? src.length : e;
        if (!cmd.file) throw err("missing filename in r/R/w/W commands", src.length);
      } else if (":btT".includes(c)) {
        space();
        const m = src.slice(i).match(/^[^;\s}]*/)![0];
        cmd.text = m;
        i += m.length;
        if (c === ":" && !m) throw err('":" lacks a label', i);
      } else if ("qQ".includes(c)) {
        space();
        const m = src.slice(i).match(/^\d*/)![0];
        cmd.text = m;
        i += m.length;
        endOfCmd();
      } else if ("dDpPnNhHgGx=lFz".includes(c)) endOfCmd();
      else if (/[;\n]/.test(c)) throw err("missing command", i);
      else throw err(`unknown command: \`${c}'`, i);
      out.push(cmd);
    }
  };
  return list(false);
}

/** Builds the replacement: &, \1, \n, \U \L \u \l \E. */
function replacement(to: string, m: RegExpMatchArray): string {
  let out = "";
  let mode = "";
  let once = "";
  const add = (s: string) => {
    if (!s) return;
    if (mode === "U") s = s.toUpperCase();
    if (mode === "L") s = s.toLowerCase();
    if (once) s = (once === "u" ? s[0].toUpperCase() : s[0].toLowerCase()) + s.slice(1);
    once = "";
    out += s;
  };
  for (let i = 0; i < to.length; i++) {
    if (to[i] === "&") add(m[0]);
    else if (to[i] === "\\" && i + 1 < to.length) {
      const c = to[++i];
      if (/\d/.test(c)) add(m[Number(c)] ?? "");
      else if ("UL".includes(c)) mode = c;
      else if (c === "E") mode = "";
      else if ("ul".includes(c)) once = c;
      else add({ n: "\n", t: "\t" }[c] ?? c);
    } else add(to[i]);
  }
  return out;
}

export const sed: Program = function* (c, args): Gen<number> {
  // -i can carry a suffix: -i.bak
  let suffix: string | null = null;
  args = args.flatMap((a) => {
    const m = a.match(/^(-[nErsuz]*)i(.*)$/) ?? a.match(/^(--in-place)(?:=(.*))?$/);
    if (!m) return [a];
    suffix = m[2] ?? "";
    return m[1].length > 1 && !m[1].startsWith("--") ? [m[1]] : [];
  });
  const USAGE = "Usage: sed [OPTION]... {script-only-if-no-other-script} [input-file]...\n\n";
  let o;
  try {
    o = getopt(args, "ne:f:Ersuz", { quiet: "n", silent: "n", "expression:": "e", "file:": "f", "regexp-extended": "E", separate: "s" });
  } catch (e) {
    if (e instanceof UsageErr) e.usage = USAGE;
    throw e;
  }
  const parts = [...(o.all.e ?? [])];
  for (const f of o.all.f ?? [])
    try {
      parts.push(c.fs.read(c.node(f), c.cred));
    } catch (e) {
      return c.fail(`couldn't open file ${f}: ${why(e)}`);
    }
  const files = [...o.rest];
  if (!parts.length) {
    const s = files.shift();
    if (s === undefined) {
      c.err(USAGE);
      return 1;
    }
    parts.push(s);
  }
  let prog: Cmd[];
  try {
    prog = parse(parts.join("\n"), o.on.has("E") || o.on.has("r"));
  } catch (e) {
    if (e instanceof SedErr) return c.fail(e.message);
    throw e;
  }
  const silent = o.on.has("n") || /^#n\n/.test(parts[0]);
  const inPlace = suffix !== null;
  let status = 0;
  let lineNo = 0;
  let current = -1;
  let hold = "";
  let lastRe: RegExp | null = null;
  let quit: number | null = null;
  const written = new Map<string, Inode>();
  const names = files.length ? files : ["-"];
  let out: (s: string) => void = (s) => c.out(s);
  const toFile = (f: string, s: string) => {
    if (f === "/dev/stdout") return out(s);
    let n = written.get(f);
    if (!n) {
      n = c.fs.openWrite(f, c.sh.cwd, c.cred, c.sh.umask);
      c.fs.write(n, "");
      written.set(f, n);
    }
    c.fs.write(n, n.content + s);
  };

  /** The input as a queue of lines, read one ahead so that `$` works. */
  let queue: { text: string; nl: boolean; file: number }[] = [];
  let opened = 0;
  const load = function* (): Gen<void> {
    while (!queue.length && opened < names.length) {
      const k = opened++;
      try {
        const n = names[k] === "-" ? null : c.node(names[k]);
        if (n?.type === "dir") {
          c.err(inPlace ? `sed: couldn't edit ${names[k]}: not a regular file\n` : `sed: couldn't read ${names[k]}: Is a directory\n`.replace("couldn't read", "read error on"));
          status = inPlace ? 4 : 2;
          continue;
        }
        const t = yield* c.read(names[k]);
        queue = (t.match(/[^\n]*\n|[^\n]+$/g) ?? []).map((l) => ({ text: l.replace(/\n$/, ""), nl: l.endsWith("\n"), file: k }));
      } catch (e) {
        c.err(`sed: can't read ${names[k]}: ${why(e)}\n`);
        status = 2;
      }
    }
  };
  const run = function* (only?: number): Gen<void> {
    let space = "";
    let nl = true;
    let appended: string[] = [];
    let steps = 0;
    const next = function* (): Gen<boolean> {
      if (only === undefined) yield* load();
      const l = queue.shift();
      if (!l) return false;
      if (o.on.has("s") && l.file !== current) lineNo = 0;
      current = l.file;
      lineNo++;
      space = l.text;
      nl = l.nl;
      return true;
    };
    const isLast = function* (): Gen<boolean> {
      if (only === undefined && !queue.length) yield* load();
      return !queue.length;
    };
    const match = function* (a: Addr): Gen<boolean> {
      if (a.t === "line") return lineNo === a.n;
      if (a.t === "last") return yield* isLast();
      if (a.t === "step") return a.by ? lineNo >= a.from && (lineNo - a.from) % a.by === 0 : lineNo === a.from;
      if (a.t === "re") {
        const re = a.re ?? lastRe;
        if (!re) return false;
        lastRe = re;
        re.lastIndex = 0;
        return re.test(space);
      }
      return false;
    };
    const selected = function* (x: Cmd): Gen<boolean> {
      if (!x.a) return true;
      if (!x.b) return yield* match(x.a);
      if (x.active === undefined) {
        if (x.a.t === "line" && x.a.n === 0) x.active = 0;
        else {
          if (!(yield* match(x.a))) return false;
          x.active = lineNo;
          if ((x.b.t === "line" && x.b.n <= lineNo) || (x.b.t === "plus" && x.b.n === 0)) x.active = undefined;
          return true;
        }
      }
      const done = x.b.t === "line" ? lineNo >= x.b.n : x.b.t === "plus" ? lineNo >= x.active + x.b.n : yield* match(x.b);
      if (x.b.t === "line" && lineNo > x.b.n) {
        x.active = undefined;
        return yield* match(x.a);
      }
      if (done) x.active = undefined;
      return true;
    };
    const flush = () => {
      for (const s of appended) out(s);
      appended = [];
    };
    const end = (print: boolean) => {
      if (print && !silent) out(`${space}${nl ? "\n" : ""}`);
      if (!nl && appended.length) out("\n");
      flush();
    };
    let keep = false; // D restarts without reading
    while (quit === null) {
      if (!keep && !(yield* next())) return;
      keep = false;
      let subbed = false;
      let print = true;
      /** Returns a label to jump to, "" for the end of the script, or null. */
      const exec = function* (list: Cmd[]): Gen<string | null> {
        for (let k = 0; k < list.length; k++) {
          if (++steps > 2_000_000) throw new StopErr("sed runs without end");
          const x = list[k];
          if ((yield* selected(x)) === x.not) continue;
          let jump: string | null = null;
          switch (x.c) {
            case "{":
              jump = yield* exec(x.body!);
              break;
            case "s": {
              const re = x.re ?? lastRe;
              if (!re) {
                c.err("sed: no previous regular expression\n");
                quit = 1;
                return "\0";
              }
              lastRe = re;
              re.lastIndex = 0;
              let n = 0;
              let hit = false;
              space = space.replace(re, (...m) => {
                n++;
                const nth = x.nth ?? 1;
                if (x.global ? n < nth : n !== nth) return m[0];
                hit = true;
                return replacement(x.to!, m as unknown as RegExpMatchArray);
              });
              if (hit) {
                subbed = true;
                if (x.print) out(`${space}\n`);
                if (x.file) toFile(x.file, `${space}\n`);
              }
              break;
            }
            case "y":
              space = [...space].map((ch) => (x.text.includes(ch) ? x.to![x.text.indexOf(ch)] : ch)).join("");
              break;
            case "p":
              out(`${space}\n`);
              break;
            case "P":
              out(`${space.split("\n")[0]}\n`);
              break;
            case "d":
              print = false;
              return "\0";
            case "D":
              print = false;
              if (space.includes("\n")) {
                space = space.slice(space.indexOf("\n") + 1);
                keep = true;
              }
              return "\0";
            case "=":
              out(`${lineNo}\n`);
              break;
            case "a":
              appended.push(`${x.text}\n`);
              break;
            case "i":
              out(`${x.text}\n`);
              break;
            case "c":
              print = false;
              if (!x.b || x.not || x.active === undefined) out(`${x.text}\n`);
              return "\0";
            case "n":
              if (yield* isLast()) return "\0";
              end(true);
              yield* next();
              break;
            case "N": {
              if (yield* isLast()) return "\0";
              flush();
              const old = space;
              yield* next();
              space = `${old}\n${space}`;
              break;
            }
            case "h":
              hold = space;
              break;
            case "H":
              hold += `\n${space}`;
              break;
            case "g":
              space = hold;
              break;
            case "G":
              space += `\n${hold}`;
              break;
            case "x":
              [space, hold] = [hold, space];
              break;
            case "z":
              space = "";
              break;
            case "F":
              out(`${names[opened - 1] ?? "-"}\n`);
              break;
            case "l":
              out(`${space.replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\n/g, "\\n")}$\n`);
              break;
            case "r":
              try {
                const t = c.fs.read(c.node(x.file!), c.cred);
                appended.push(t);
              } catch {
                /* a missing file is ignored, as in GNU sed */
              }
              break;
            case "w":
              toFile(x.file!, `${space}\n`);
              break;
            case "q":
              quit = Number(x.text || 0);
              return "\0";
            case "Q":
              quit = Number(x.text || 0);
              print = false;
              return "\0";
            case "b":
              jump = x.text;
              break;
            case "t":
              if (subbed) {
                subbed = false;
                jump = x.text;
              }
              break;
            case "T":
              if (!subbed) jump = x.text;
              subbed = false;
              break;
          }
          if (jump === "\0") return "\0";
          if (jump !== null) {
            if (jump === "") return "\0";
            const at = list.findIndex((y) => y.c === ":" && y.text === jump);
            if (at < 0) return jump;
            k = at;
          }
        }
        return null;
      };
      const r = yield* exec(prog);
      if (r && r !== "\0") {
        c.err(`sed: -e expression #1, char 0: can't find label for jump to \`${r}'\n`);
        quit = 1;
        return;
      }
      if (!keep) end(print);
      else flush();
    }
  };
  if (!inPlace) {
    yield* run();
    return quit ?? status;
  }
  if (!files.length) return c.fail("no input files");
  for (let k = 0; k < names.length && quit === null; k++) {
    opened = k;
    queue = [];
    const one = names[k];
    opened = k;
    const before = status;
    // Load exactly this file.
    const saved = names.length;
    names.length = k + 1;
    yield* load();
    names.length = saved;
    names[k] = one;
    if (status !== before) {
      restore();
      continue;
    }
    restore();
    const f = c.fs.find(one, c.sh.cwd, c.cred);
    const old = f.node!;
    let body = "";
    out = (s) => (body += s);
    lineNo = 0;
    yield* run(k);
    body += queue.map((l) => `${l.text}${l.nl ? "\n" : ""}`).join("");
    out = (s) => c.out(s);
    if (!c.fs.can(f.parent, "w", c.cred)) {
      c.err(`sed: couldn't open temporary file ${one.includes("/") ? one.slice(0, one.lastIndexOf("/")) : "."}/sed${"kP3xYz"}: Permission denied\n`);
      return 4;
    }
    // sed -i writes a new file and renames it: the name gets a new inode.
    c.fs.unlink(f.parent, f.name, c.cred);
    if (suffix) {
      const bak = (suffix as string).includes("*") ? (suffix as string).replace("*", f.name) : f.name + suffix;
      if (f.parent.entries.has(bak)) c.fs.unlink(f.parent, bak, c.cred);
      c.fs.link(f.parent, bak, old, c.cred);
      old.nlink++;
    }
    const n = c.fs.make("file", old.mode, c.cred);
    c.fs.link(f.parent, f.name, n, c.cred);
    c.fs.write(n, body);
  }
  return quit ?? status;

  function restore() {
    for (let j = 0; j < files.length; j++) names[j] = files[j];
    names.length = files.length;
  }
};
