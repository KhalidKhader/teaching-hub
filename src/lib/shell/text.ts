// Filters: programs that read text and write text.
import { calc, MathErr } from "./arith";
import { formatDate } from "./dates";
import { formatNumber } from "./format";
import { posix, RegexError } from "./regex";
import { collate, type Gen, type Program } from "./shell";
import { getopt, inputs, join, lines, q, uq, UsageErr, why } from "./util";
import { byteLength, FsError } from "./vfs";

export const text: Record<string, Program> = {};

const chunks = (s: string): string[] => s.match(/[^\n]*\n|[^\n]+$/g) ?? [];
const HELP = (n: string) => `Try '${n} --help' for more information.\n`;

/* grep */

const GREP_USAGE = "Usage: grep [OPTION]... PATTERNS [FILE]...\nTry 'grep --help' for more information.\n";
const grep: Program = function* (c, args): Gen<number> {
  let o;
  args = args.flatMap((a) => (/^-\d+$/.test(a) ? [`-C${a.slice(1)}`] : [a]));
  try {
    o = getopt(
      args,
      "EFGPivwxcnlLqshHorRe:f:A:B:C:m:ayUzTI",
      { "extended-regexp": "E", "fixed-strings": "F", "ignore-case": "i", "invert-match": "v", "word-regexp": "w", "line-regexp": "x", count: "c", "line-number": "n", "files-with-matches": "l", "files-without-match": "L", quiet: "q", silent: "q", "no-messages": "s", "no-filename": "h", "with-filename": "H", "only-matching": "o", recursive: "r", "regexp:": "e", "after-context:": "A", "before-context:": "B", "context:": "C", "max-count:": "m", "color?": "col", "colour?": "col", "include:": "inc", "exclude:": "exc", "exclude-dir:": "exd" },
      { code: 2 },
    );
  } catch (e) {
    if (e instanceof UsageErr) e.usage = GREP_USAGE;
    throw e;
  }
  const pats = [...(o.all.e ?? [])];
  for (const f of o.all.f ?? [])
    try {
      pats.push(...lines(yield* c.read(f)));
    } catch (e) {
      return c.fail(`${f}: ${why(e)}`, 2);
    }
  const files = [...o.rest];
  if (!o.on.has("e") && !o.on.has("f")) {
    const p = files.shift();
    if (p === undefined) {
      c.err(GREP_USAGE);
      return 2;
    }
    pats.push(p);
  }
  const extended = o.on.has("E") || o.on.has("P") || c.name === "egrep";
  const fixed = o.on.has("F") || c.name === "fgrep";
  const flags = `g${o.on.has("i") || o.on.has("y") ? "i" : ""}`;
  let res: RegExp[];
  try {
    res = pats
      .flatMap((p) => p.split("\n"))
      .map((p) => {
        let r = fixed ? new RegExp(p.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&"), flags) : o.on.has("P") ? new RegExp(p, flags) : posix(p, extended, flags);
        if (o.on.has("w")) r = new RegExp(`(?<!\\w)(?:${r.source})(?!\\w)`, flags);
        if (o.on.has("x")) r = new RegExp(`^(?:${r.source})$`, flags);
        return r;
      });
  } catch (e) {
    if (e instanceof RegexError || e instanceof SyntaxError) return c.fail(pats[0] === "[" ? "Invalid regular expression" : e.message, 2);
    throw e;
  }
  /** Matches of a line, from left to right, without overlaps. */
  const find = (l: string): [number, number][] => {
    const all: [number, number][] = [];
    for (const r of res) {
      r.lastIndex = 0;
      for (const m of l.matchAll(r)) all.push([m.index, m.index + m[0].length]);
    }
    all.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
    const out: [number, number][] = [];
    for (const m of all) if (!out.length || m[0] >= out[out.length - 1][1]) out.push(m);
    return out;
  };
  const quiet = o.on.has("q");
  const rec = o.on.has("r") || o.on.has("R");
  let status = 0;
  let found = false;
  const color = o.on.has("col") && (o.val.col === "always" || (o.val.col !== "never" && c.tty));
  const C = (code: string, s: string) => (color ? `\x1b[${code}m\x1b[K${s}\x1b[m\x1b[K` : s);
  const targets: string[] = [];
  const names = files.length ? files : rec ? ["."] : ["-"];
  const wants = (n: string) => {
    const base = n.split("/").pop()!;
    const hit = (list?: string[]) => list?.some((g) => new RegExp(`^${g.replace(/[.+^${}()|\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".")}$`).test(base));
    return !hit(o.all.exc) && (!o.all.inc || !!hit(o.all.inc));
  };
  for (const f of names) {
    if (!rec || f === "-") {
      targets.push(f);
      continue;
    }
    const walk = (p: string) => {
      const n = c.fs.peek(p, c.sh.cwd, c.cred, p === f);
      if (n?.type === "link") return;
      if (n?.type !== "dir") {
        if (p === f || wants(p)) targets.push(p);
        return;
      }
      if (o.all.exd?.includes(p.split("/").pop()!)) return;
      try {
        for (const k of c.fs.readdir(n, c.cred)) walk(files.length || p !== "." ? `${p.replace(/\/$/, "")}/${k}` : k);
      } catch (e) {
        if (!o.on.has("s")) c.fail(`${p}: ${why(e)}`);
        status = 2;
      }
    };
    walk(f);
  }
  const titled = (targets.length > 1 || names.length > 1 || o.on.has("H") || (rec && c.fs.peek(names[0], c.sh.cwd, c.cred)?.type === "dir")) && !o.on.has("h");
  const max = o.val.m !== undefined ? Number(o.val.m) : Infinity;
  const after = Number(o.val.A ?? o.val.C ?? 0);
  const before = Number(o.val.B ?? o.val.C ?? 0);
  let gap = false;
  for (const f of targets) {
    const label = f === "-" ? "(standard input)" : f;
    const head = (sep: string, no: number) => `${titled ? C("35", label) + C("36", sep) : ""}${o.on.has("n") ? C("32", String(no)) + C("36", sep) : ""}`;
    const show = (l: string, no: number, sep: string, ms: [number, number][]) => {
      let s = "";
      let at = 0;
      if (color) for (const [a, b] of ms) if (b > a) {
        s += l.slice(at, a) + C("01;31", l.slice(a, b));
        at = b;
      }
      c.out(`${head(sep, no)}${s}${l.slice(at)}\n`);
    };
    let count = 0;
    if (f === "-" && c.fds[0].tty && !o.on.has("c") && !o.on.has("l") && !before && !after) {
      // Typed text is answered line by line.
      for (let l = yield* c.line(), no = 1; l !== null && count < max; l = yield* c.line(), no++) {
        const line = l.replace(/\n$/, "");
        const ms = find(line);
        if (!!ms.length === o.on.has("v")) continue;
        count++;
        if (quiet) return 0;
        if (o.on.has("o")) for (const [a, b] of ms) c.out(`${head(":", no)}${C("01;31", line.slice(a, b))}\n`);
        else show(line, no, ":", o.on.has("v") ? [] : ms);
      }
      found ||= count > 0;
      continue;
    }
    let body: string;
    try {
      if (f !== "-" && c.node(f).type === "dir") {
        if (!o.on.has("s")) c.fail(`${f}: Is a directory`);
        status = 2;
        continue;
      }
      body = yield* c.read(f);
    } catch (e) {
      if (!o.on.has("s")) c.fail(`${f}: ${why(e)}`);
      status = 2;
      continue;
    }
    const l = lines(body);
    const plain = !o.on.has("c") && !o.on.has("l") && !o.on.has("L") && !quiet;
    let last = -1;
    let owed = 0;
    for (let i = 0; i < l.length; i++) {
      const ms = count < max ? find(l[i]) : [];
      const hit = count < max && !!ms.length !== o.on.has("v");
      if (hit) {
        count++;
        if (!plain) {
          if (o.on.has("l") || quiet) break;
          continue;
        }
        if (o.on.has("o")) {
          if (!o.on.has("v")) for (const [a, b] of ms) if (b > a) c.out(`${head(":", i + 1)}${C("01;31", l[i].slice(a, b))}\n`);
          continue;
        }
        const from = Math.max(last + 1, i - before);
        if ((before || after) && gap && from > last + 1 || (gap && last < 0 && (before || after))) c.out(`${C("36", "--")}\n`);
        for (let k = from; k < i; k++) show(l[k], k + 1, "-", []);
        show(l[i], i + 1, ":", o.on.has("v") ? [] : ms);
        gap = true;
        last = i;
        owed = after;
      } else if (owed > 0) {
        show(l[i], i + 1, "-", []);
        last = i;
        owed--;
      } else if (count >= max) break;
    }
    if (count) found = true;
    if (quiet) {
      if (count) return 0;
    } else if (o.on.has("l")) {
      if (count) c.out(`${C("35", label)}\n`);
    } else if (o.on.has("L")) {
      if (!count) c.out(`${C("35", label)}\n`);
    } else if (o.on.has("c")) c.out(`${titled ? C("35", label) + C("36", ":") : ""}${count}\n`);
  }
  return status || (found ? 0 : 1);
};
text.grep = text.egrep = text.fgrep = grep;

/* sort */

interface Key {
  from: number;
  fromChar: number;
  to: number;
  toChar: number;
  f: string;
}
/** Number at the start of a field, as `sort -n` reads it. */
const leading = (s: string) => Number(s.match(/^\s*(-?\d*\.?\d+|-?\d+)/)?.[1] ?? 0);
const humanValue = (s: string) => {
  const m = s.match(/^\s*(-?\d*\.?\d+)([KMGTPkmg]?)/);
  return m ? Number(m[1]) * 1024 ** (m[2] ? "KMGTP".indexOf(m[2].toUpperCase()) + 1 : 0) : 0;
};
const MONTH = "JANFEBMARAPRMAYJUNJULAUGSEPOCTNOVDEC";

text.sort = function* (c, args): Gen<number> {
  const o = getopt(args, "nrfuk:t:o:bhVdgMcCsimRz", { "numeric-sort": "n", reverse: "r", "ignore-case": "f", unique: "u", "key:": "k", "field-separator:": "t", "output:": "o", "human-numeric-sort": "h", "version-sort": "V", check: "c", stable: "s", "ignore-leading-blanks": "b", "random-sort": "R" }, { code: 2 });
  let sep = o.val.t;
  if (sep !== undefined) {
    if (sep === "\\0") sep = "\0";
    if (sep === "") return c.fail("empty tab", 2);
    if ([...sep].length > 1) return c.fail(`multi-character tab ${uq(sep)}`, 2);
  }
  const keys: Key[] = [];
  for (const k of o.all.k ?? []) {
    const m = k.match(/^(\d+)(?:\.(\d+))?([a-zA-Z]*)(?:,(\d+)(?:\.(\d+))?([a-zA-Z]*))?$/);
    if (!m) return c.fail(`invalid number at field start: invalid count at start of ${uq(k)}`, 2);
    if (m[1] === "0") return c.fail(`field number is zero: invalid field specification ${uq(k)}`, 2);
    keys.push({ from: Number(m[1]), fromChar: Number(m[2] ?? 1), to: m[4] ? Number(m[4]) : Infinity, toChar: Number(m[5] ?? 0), f: m[3] + (m[6] ?? "") });
  }
  const global = [...o.on].filter((x) => "nrfbhVdgMR".includes(x)).join("");
  const all: string[] = [];
  for (const f of o.rest.length ? o.rest : ["-"])
    try {
      all.push(...lines(yield* c.read(f)));
    } catch (e) {
      return c.fail(e instanceof FsError && e.code === "EISDIR" ? `read failed: ${f}: ${why(e)}` : `cannot read: ${f}: ${why(e)}`, 2);
    }
  const fields = (l: string): string[] => (sep !== undefined ? l.split(sep) : (l.match(/\s*\S+/g) ?? [""]));
  const part = (l: string, k: Key): string => {
    const f = fields(l);
    const cut = (s: string, b: boolean) => (b ? s.replace(/^\s+/, "") : s);
    const b = k.f.includes("b") || (!k.f && global.includes("b"));
    const glue = sep ?? "";
    if (k.from > f.length) return "";
    if (k.to === k.from) {
      const s = cut(f[k.from - 1], b);
      return k.toChar ? s.slice(k.fromChar - 1, k.toChar) : s.slice(k.fromChar - 1);
    }
    const mid = f.slice(k.from - 1, k.to === Infinity ? undefined : k.toChar ? k.to - 1 : k.to);
    let s = cut(mid.join(glue), b).slice(k.fromChar - 1);
    if (k.toChar && f[k.to - 1] !== undefined) s += glue + f[k.to - 1].slice(0, k.toChar);
    return s;
  };
  const shuffled = new Map<string, number>();
  const by = (a: string, b: string, f: string): number => {
    let r: number;
    if (f.includes("R")) {
      for (const x of [a, b]) if (!shuffled.has(x)) shuffled.set(x, Math.random());
      r = shuffled.get(a)! - shuffled.get(b)!;
    } else if (f.includes("n") || f.includes("g")) r = leading(a) - leading(b);
    else if (f.includes("h")) r = humanValue(a) - humanValue(b);
    else if (f.includes("M")) r = MONTH.indexOf(a.trim().slice(0, 3).toUpperCase()) - MONTH.indexOf(b.trim().slice(0, 3).toUpperCase());
    else if (f.includes("V")) r = a.localeCompare(b, "en", { numeric: true });
    else {
      if (f.includes("d")) [a, b] = [a, b].map((x) => x.replace(/[^\w\s]/g, ""));
      if (f.includes("f")) [a, b] = [a.toUpperCase(), b.toUpperCase()];
      r = locale === "C" ? (a < b ? -1 : a > b ? 1 : 0) : collate(a, b);
    }
    return f.includes("r") ? -r : r;
  };
  const locale = [c.sh.get("LC_ALL"), c.sh.get("LC_COLLATE"), c.sh.get("LANG")].find((x) => x) === "C" ? "C" : "";
  const cmpKeys = (a: string, b: string) => {
    if (!keys.length) return by(a, b, global);
    for (const k of keys) {
      const ordered = /[nfhVdgMRr]/.test(k.f) ? k.f : k.f + global;
      const r = by(part(a, k), part(b, k), ordered);
      if (r) return r;
    }
    return 0;
  };
  const cmp = (a: string, b: string) => cmpKeys(a, b) || (o.on.has("s") || o.on.has("u") || (!keys.length && !/[nfhVdgM]/.test(global)) ? 0 : by(a, b, o.on.has("r") ? "r" : ""));
  if (o.on.has("c") || o.on.has("C")) {
    for (let i = 1; i < all.length; i++)
      if (cmp(all[i - 1], all[i]) > 0 || (o.on.has("u") && cmpKeys(all[i - 1], all[i]) === 0)) {
        if (!o.on.has("C")) c.fail(`${o.rest[0] ?? "-"}:${i + 1}: disorder: ${all[i]}`);
        return 1;
      }
    return 0;
  }
  let out = [...all].sort(cmp);
  if (o.on.has("u")) out = out.filter((l, i) => !i || cmpKeys(out[i - 1], l) !== 0);
  if (o.val.o !== undefined)
    try {
      c.fs.write(c.fs.openWrite(o.val.o, c.sh.cwd, c.cred, c.sh.umask), join(out));
    } catch (e) {
      return c.fail(`open failed: ${o.val.o}: ${why(e)}`, 2);
    }
  else c.out(join(out));
  return 0;
};

text.uniq = function* (c, args): Gen<number> {
  const o = getopt(args, "cdiuDf:s:w:", { count: "c", repeated: "d", unique: "u", "ignore-case": "i", "skip-fields:": "f", "skip-chars:": "s" });
  if (o.rest.length > 2) return c.err(`uniq: extra operand ${uq(o.rest[2])}\n${HELP("uniq")}`), 1;
  let body: string;
  try {
    body = yield* c.read(o.rest[0] ?? "-");
  } catch (e) {
    return c.fail(`${o.rest[0]}: ${why(e)}`);
  }
  const key = (l: string) => {
    if (o.val.f) l = l.replace(new RegExp(`^(?:\\s*\\S+){0,${Number(o.val.f)}}`), "");
    if (o.val.s) l = l.slice(Number(o.val.s));
    if (o.val.w) l = l.slice(0, Number(o.val.w));
    return o.on.has("i") ? l.toLowerCase() : l;
  };
  const groups: string[][] = [];
  for (const l of lines(body)) {
    const g = groups[groups.length - 1];
    if (g && key(g[0]) === key(l)) g.push(l);
    else groups.push([l]);
  }
  const out = groups
    .filter((g) => (o.on.has("d") || o.on.has("D") ? g.length > 1 : true) && (o.on.has("u") ? g.length === 1 : true))
    .flatMap((g) => (o.on.has("D") ? g : [`${o.on.has("c") ? `${String(g.length).padStart(7)} ` : ""}${g[0]}`]));
  if (o.rest[1]) c.fs.write(c.fs.openWrite(o.rest[1], c.sh.cwd, c.cred, c.sh.umask), join(out));
  else c.out(join(out));
  return 0;
};

/* cut, tr, wc */

function ranges(spec: string): [number, number][] | null {
  const out: [number, number][] = [];
  for (const p of spec.split(",")) {
    const m = p.match(/^(\d*)(-?)(\d*)$/);
    if (!m || (!m[1] && !m[3])) return null;
    out.push([Number(m[1] || 1), m[2] ? Number(m[3] || Infinity) : Number(m[1])]);
  }
  return out;
}
text.cut = function* (c, args): Gen<number> {
  const o = getopt(args, "d:f:c:b:sn", { "delimiter:": "d", "fields:": "f", "characters:": "c", "bytes:": "b", "only-delimited": "s", complement: "C", "output-delimiter:": "O" });
  const bad = (m: string) => {
    c.err(`cut: ${m}\n${HELP("cut")}`);
    return 1;
  };
  const kinds = ["f", "c", "b"].filter((k) => o.on.has(k));
  if (!kinds.length) return bad("you must specify a list of bytes, characters, or fields");
  if (kinds.length > 1 || (o.all[kinds[0]]?.length ?? 0) > 1) return bad("only one type of list may be specified");
  const k = kinds[0];
  if (o.on.has("d") && k !== "f") return bad("an input delimiter may be specified only when operating on fields");
  if (o.on.has("d") && [...o.val.d].length > 1) return bad("the delimiter must be a single character");
  const r = ranges(o.val[k]);
  if (!r) return bad(k === "f" ? `invalid field value ${uq(o.val[k])}`.replace("value", /^-$/.test(o.val[k]) ? "range with no endpoint: -" : "value") : `invalid byte/character position ${uq(o.val[k])}`);
  if (r.some(([a]) => a === 0)) return bad(k === "f" ? "fields are numbered from 1" : "byte/character positions are numbered from 1");
  if (r.some(([a, b]) => b < a)) return bad("invalid decreasing range");
  const has = (i: number) => r.some(([a, b]) => i >= a && i <= b) !== o.on.has("C");
  const d = o.val.d || (o.on.has("d") ? "\0" : "\t");
  const f = yield* inputs(c, o.rest);
  for (const { text: t } of f.list)
    for (const l of lines(t)) {
      if (k !== "f") c.out(`${[...l].filter((_, i) => has(i + 1)).join("")}\n`);
      else if (!l.includes(d)) {
        if (!o.on.has("s")) c.out(`${l}\n`);
      } else c.out(`${l.split(d).filter((_, i) => has(i + 1)).join(o.val.O ?? d)}\n`);
    }
  return f.status;
};

const SETS: Record<string, string> = {
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lower: "abcdefghijklmnopqrstuvwxyz",
  digit: "0123456789",
  space: "\t\n\v\f\r ",
  blank: "\t ",
  punct: "!\"#$%&'()*+,-./:;<=>?@[\\]^_`{|}~",
};
SETS.alpha = SETS.upper + SETS.lower;
SETS.alnum = SETS.digit + SETS.alpha;
SETS.xdigit = "0123456789ABCDEFabcdef";
SETS.print = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join("");
SETS.graph = SETS.print.slice(1);
SETS.cntrl = Array.from({ length: 32 }, (_, i) => String.fromCharCode(i)).join("") + "\x7f";

function trSet(spec: string): string[] {
  const raw: { ch: string; lit: boolean }[] = [];
  let i = 0;
  const out: string[] = [];
  const flush = () => {
    for (let k = 0; k < raw.length; k++)
      if (raw[k + 1]?.ch === "-" && !raw[k + 1].lit && k + 2 < raw.length) {
        const a = raw[k].ch.charCodeAt(0);
        const b = raw[k + 2].ch.charCodeAt(0);
        if (b < a) throw new UsageErr(`range-endpoints of '${raw[k].ch}-${raw[k + 2].ch}' are in reverse collating sequence order`, 1, "");
        for (let x = a; x <= b; x++) out.push(String.fromCharCode(x));
        k += 2;
      } else out.push(raw[k].ch);
    raw.length = 0;
  };
  while (i < spec.length) {
    const cls = spec.slice(i).match(/^\[:(\w*):\]/);
    if (cls) {
      if (!SETS[cls[1]]) throw new UsageErr(`invalid character class ${uq(cls[1])}`, 1, "");
      flush();
      out.push(...SETS[cls[1]]);
      i += cls[0].length;
      continue;
    }
    const esc = spec.slice(i).match(/^\\([0-7]{1,3}|[abfnrtv\\-]|.)/);
    if (esc) {
      const e = esc[1];
      raw.push({ ch: /^[0-7]/.test(e) ? String.fromCharCode(parseInt(e, 8)) : ({ a: "\x07", b: "\b", f: "\f", n: "\n", r: "\r", t: "\t", v: "\v" }[e] ?? e), lit: true });
      i += esc[0].length;
      continue;
    }
    raw.push({ ch: spec[i], lit: false });
    i++;
  }
  flush();
  return out;
}
text.tr = function* (c, args): Gen<number> {
  const o = getopt(args, "cCdst", { complement: "c", delete: "d", "squeeze-repeats": "s", "truncate-set1": "t" }, { ordered: true });
  const comp = o.on.has("c") || o.on.has("C");
  const del = o.on.has("d");
  const sq = o.on.has("s");
  const [a, b] = o.rest;
  const need = (m: string) => {
    c.err(`tr: ${m}\n${HELP("tr")}`);
    return 1;
  };
  if (a === undefined) return need("missing operand");
  if (b === undefined && !del && !sq) return need(`missing operand after ${uq(a)}\nTwo strings must be given when translating.`);
  if (b !== undefined && del && !sq) return need(`extra operand ${uq(b)}\nOnly one string may be given when deleting without squeezing repeats.`);
  if (o.rest.length > 2) return need(`extra operand ${uq(o.rest[2])}`);
  const one = trSet(a);
  const two = b === undefined ? null : trSet(b);
  if (two && !two.length && !del) return c.fail("when not truncating set1, string2 must be non-empty");
  const map = new Map<string, string>();
  if (two && !del && !comp) {
    if (o.on.has("t")) one.length = Math.min(one.length, two.length);
    one.forEach((ch, i) => map.set(ch, two[Math.min(i, two.length - 1)]));
  }
  const inOne = new Set(one);
  const squeeze = new Set(two ?? one);
  let last = "";
  const run = (s: string) => {
    let out = "";
    for (const ch of s) {
      let x = ch;
      const hit = inOne.has(ch) !== comp;
      if (del) {
        if (hit) continue;
      } else if (two) x = comp ? (hit ? two[two.length - 1] : ch) : (map.get(ch) ?? ch);
      const canSqueeze = sq && (two ? squeeze.has(x) : hit);
      if (canSqueeze && x === last) continue;
      last = x;
      out += x;
    }
    return out;
  };
  for (let l = yield* c.line(); l !== null; l = yield* c.line()) c.out(run(l));
  return 0;
};

text.wc = function* (c, args): Gen<number> {
  const o = getopt(args, "lwcmL", { lines: "l", words: "w", bytes: "c", chars: "m", "max-line-length": "L" });
  const show = o.on.size ? ["l", "w", "m", "c", "L"].filter((k) => o.on.has(k)) : ["l", "w", "c"];
  const rows: { v: number[]; name: string }[] = [];
  const total = show.map(() => 0);
  let status = 0;
  const fromStdin = !o.rest.length;
  let width = 1;
  const size = c.fds[0].bytes?.();
  let odd = fromStdin && size === undefined;
  let bytes = 0;
  for (const name of fromStdin ? ["-"] : o.rest) {
    let t = "";
    if (name === "-") {
      bytes += size ?? 0;
      odd ||= size === undefined;
    } else {
      const n = c.fs.peek(name, c.sh.cwd, c.cred);
      if (n?.type === "file" && !n.gen) bytes += c.fs.size(n);
      else if (n) odd = true;
    }
    try {
      if (name !== "-" && c.node(name).type === "dir") {
        status = c.fail(`${name}: Is a directory`);
      } else t = yield* c.read(name);
    } catch (e) {
      status = c.fail(`${name}: ${why(e)}`);
      continue;
    }
    const all: Record<string, () => number> = {
      l: () => (t.match(/\n/g) ?? []).length,
      w: () => (t.match(/\S+/g) ?? []).length,
      c: () => byteLength(t),
      m: () => [...t].length,
      L: () => Math.max(0, ...lines(t).map((x) => x.length)),
    };
    const v = show.map((k) => all[k]());
    v.forEach((x, i) => (total[i] = show[i] === "L" ? Math.max(total[i], x) : total[i] + x));
    rows.push({ v, name: fromStdin ? "" : name });
  }
  // The same column width GNU wc chooses.
  if (show.length > 1 || o.rest.length > 1) width = odd ? 7 : String(bytes).length;
  if (show.length === 1 && o.rest.length <= 1) width = 1;
  if (o.rest.length > 1) rows.push({ v: total, name: "total" });
  for (const r of rows) c.out(`${r.v.map((x) => String(x).padStart(width)).join(" ")}${r.name ? ` ${r.name}` : ""}\n`);
  return status;
};

text.tee = function* (c, args): Gen<number> {
  const o = getopt(args, "aip", { append: "a" });
  let status = 0;
  const outs = [];
  for (const f of o.rest)
    try {
      const n = c.fs.openWrite(f, c.sh.cwd, c.cred, c.sh.umask);
      if (!o.on.has("a") && n.type === "file") c.fs.write(n, "");
      outs.push(n);
    } catch (e) {
      status = c.fail(`${f}: ${why(e)}`);
    }
  for (let l = yield* c.line(); l !== null; l = yield* c.line()) {
    c.out(l);
    for (const n of outs) if (n.type === "file") c.fs.write(n, n.content + l);
  }
  return status;
};

/* Small filters */

text.nl = function* (c, args): Gen<number> {
  const o = getopt(args, "b:w:s:n:v:i:", {});
  const f = yield* inputs(c, o.rest);
  let no = Number(o.val.v ?? 1);
  const w = Number(o.val.w ?? 6);
  for (const l of f.list.flatMap((x) => lines(x.text)))
    if (l === "" && o.val.b !== "a") c.out(`${" ".repeat(w + (o.val.s ?? "\t").length)}\n`);
    else {
      const n = String(no);
      c.out(`${o.val.n === "ln" ? n.padEnd(w) : n.padStart(w, o.val.n === "rz" ? "0" : " ")}${o.val.s ?? "\t"}${l}\n`);
      no += Number(o.val.i ?? 1);
    }
  return f.status;
};
text.rev = function* (c, args): Gen<number> {
  const f = yield* inputs(c, args);
  c.out(f.list.flatMap((x) => chunks(x.text)).map((l) => `${[...l.replace(/\n$/, "")].reverse().join("")}${l.endsWith("\n") ? "\n" : ""}`).join(""));
  return f.status;
};
text.fold = function* (c, args): Gen<number> {
  const o = getopt(args, "w:sb", { "width:": "w", spaces: "s" });
  const w = Number(o.val.w ?? 80);
  const f = yield* inputs(c, o.rest);
  for (let l of f.list.flatMap((x) => lines(x.text))) {
    while (l.length > w) {
      let k = o.on.has("s") ? l.lastIndexOf(" ", w - 1) + 1 : w;
      if (k <= 0) k = w;
      c.out(`${l.slice(0, k)}\n`);
      l = l.slice(k);
    }
    c.out(`${l}\n`);
  }
  return f.status;
};
text.paste = function* (c, args): Gen<number> {
  const o = getopt(args, "d:s", { "delimiters:": "d", serial: "s" });
  const f = yield* inputs(c, o.rest);
  if (f.status) return 1;
  const ds = (o.val.d ?? "\t").replace(/\\n/g, "\n").replace(/\\t/g, "\t") || "";
  const glue = (cells: string[]) => cells.reduce((s, x, i) => s + (i ? (ds ? ds[(i - 1) % ds.length] : "") : "") + x, "");
  const cols = f.list.map((x) => lines(x.text));
  if (o.on.has("s")) cols.forEach((l) => c.out(`${glue(l)}\n`));
  else if (o.rest.length > 1 && o.rest.every((n) => n === "-")) {
    const l = cols[0];
    for (let i = 0; i < l.length; i += o.rest.length) c.out(`${glue(o.rest.map((_, k) => l[i + k] ?? ""))}\n`);
  } else for (let i = 0; i < Math.max(...cols.map((l) => l.length)); i++) c.out(`${glue(cols.map((l) => l[i] ?? ""))}\n`);
  return 0;
};
text.column = function* (c, args): Gen<number> {
  const o = getopt(args, "ts:o:", { table: "t", "separator:": "s", "output-separator:": "o" });
  const f = yield* inputs(c, o.rest);
  const rows = f.list.flatMap((x) => lines(x.text)).filter((l) => l.trim());
  if (!o.on.has("t")) {
    c.out(join(rows));
    return f.status;
  }
  const cells = rows.map((l) => (o.val.s ? l.split(o.val.s) : l.trim().split(/\s+/)));
  const w: number[] = [];
  cells.forEach((r) => r.forEach((x, i) => (w[i] = Math.max(w[i] ?? 0, x.length))));
  const gap = o.val.o ?? "  ";
  for (const r of cells) c.out(`${r.map((x, i) => (i === w.length - 1 ? x : x.padEnd(w[i]))).join(gap)}\n`);
  return f.status;
};
text.comm = function* (c, args): Gen<number> {
  const o = getopt(args, "123", {});
  const f = yield* inputs(c, o.rest);
  if (f.list.length < 2) return 1;
  const [a, b] = f.list.map((x) => lines(x.text));
  let i = 0;
  let j = 0;
  const t1 = o.on.has("1") ? "" : "\t";
  const t2 = o.on.has("2") ? "" : "\t";
  while (i < a.length || j < b.length) {
    const r = i >= a.length ? 1 : j >= b.length ? -1 : collate(a[i], b[j]);
    if (r < 0) {
      if (!o.on.has("1")) c.out(`${a[i]}\n`);
      i++;
    } else if (r > 0) {
      if (!o.on.has("2")) c.out(`${t1}${b[j]}\n`);
      j++;
    } else {
      if (!o.on.has("3")) c.out(`${t1}${t2}${a[i]}\n`);
      i++;
      j++;
    }
  }
  return 0;
};

/** Longest common subsequence as a list of hunks [a0,a1,b0,b1]. */
function hunks(a: string[], b: string[]): number[][] {
  const n = a.length;
  const m = b.length;
  const t = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  const out: number[][] = [];
  let i = 0;
  let j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    const s = [i, i, j, j];
    while ((i < n || j < m) && !(i < n && j < m && a[i] === b[j])) j >= m || (i < n && t[i + 1][j] >= t[i][j + 1]) ? i++ : j++;
    s[1] = i;
    s[3] = j;
    out.push(s);
  }
  return out;
}
text.diff = function* (c, args): Gen<number> {
  const o = getopt(args, "uqsiwbBry", { unified: "u", brief: "q", "report-identical-files": "s", "ignore-case": "i", recursive: "r" }, { code: 2 });
  if (o.rest.length < 2) {
    c.err(`diff: missing operand after ${q(o.rest[0] ?? "diff")}\ndiff: Try 'diff --help' for more information.\n`);
    return 2;
  }
  const [d1, d2] = o.rest.map((p) => c.fs.peek(p, c.sh.cwd, c.cred));
  if (d1?.type === "dir" && d2?.type === "dir") {
    const [p1, p2] = o.rest;
    let r = 0;
    for (const k of [...new Set([...d1.entries.keys(), ...d2.entries.keys()])].sort(collate)) {
      const [x, y] = [d1.entries.get(k), d2.entries.get(k)];
      if (!x || !y) c.out(`Only in ${x ? p1 : p2}: ${k}\n`);
      else if (x.type === "dir" && y.type === "dir") {
        if (o.on.has("r")) r ||= yield* c.sh.invoke(["diff", ...args.filter((a) => /^-/.test(a)), `${p1}/${k}`, `${p2}/${k}`], c.fds, true);
        else c.out(`Common subdirectories: ${p1}/${k} and ${p2}/${k}\n`);
        continue;
      } else if (x === y || c.fs.read(x, c.cred) === c.fs.read(y, c.cred)) continue;
      else {
        if (!o.on.has("q")) c.out(`diff ${args.filter((a) => /^-/.test(a)).join(" ")} ${p1}/${k} ${p2}/${k}\n`);
        yield* c.sh.invoke(["diff", ...args.filter((a) => /^-/.test(a)), `${p1}/${k}`, `${p2}/${k}`], c.fds, true);
      }
      r = 1;
    }
    return r;
  }
  const bodies: string[] = [];
  let bad = false;
  for (const p of o.rest.slice(0, 2))
    try {
      bodies.push(yield* c.read(p));
    } catch (e) {
      c.fail(`${p}: ${why(e)}`);
      bad = true;
    }
  if (bad) return 2;
  const norm = (l: string) => {
    if (o.on.has("w")) l = l.replace(/\s+/g, "");
    if (o.on.has("b")) l = l.replace(/\s+/g, " ").trimEnd();
    return o.on.has("i") ? l.toLowerCase() : l;
  };
  const [a, b] = bodies.map(lines);
  const h = hunks(a.map(norm), b.map(norm));
  const [n1, n2] = o.rest;
  if (!h.length && bodies[0].endsWith("\n") === bodies[1].endsWith("\n")) {
    if (o.on.has("s")) c.out(`Files ${n1} and ${n2} are identical\n`);
    return 0;
  }
  if (o.on.has("q")) {
    c.out(`Files ${n1} and ${n2} differ\n`);
    return 1;
  }
  if (o.on.has("u")) {
    for (const [mark, p] of [["---", n1], ["+++", n2]] as const) c.out(`${mark} ${p}\t${formatDate(new Date(p === "-" ? c.m.now() : c.node(p).mtime), "%Y-%m-%d %H:%M:%S.%N %z")}\n`);
    for (let k = 0; k < h.length; ) {
      let e = k;
      while (e + 1 < h.length && h[e + 1][0] - h[e][1] <= 6) e++;
      const a0 = Math.max(0, h[k][0] - 3);
      const a1 = Math.min(a.length, h[e][1] + 3);
      const b0 = Math.max(0, h[k][2] - 3);
      const b1 = Math.min(b.length, h[e][3] + 3);
      const r = (s: number, x: number) => (x - s === 1 ? String(s + 1) : `${x > s ? s + 1 : s},${x - s}`);
      c.out(`@@ -${r(a0, a1)} +${r(b0, b1)} @@\n`);
      let at = a0;
      for (const [x0, x1, y0, y1] of h.slice(k, e + 1)) {
        for (; at < x0; at++) c.out(` ${a[at]}\n`);
        for (; at < x1; at++) c.out(`-${a[at]}\n`);
        for (let y = y0; y < y1; y++) c.out(`+${b[y]}\n`);
      }
      for (; at < a1; at++) c.out(` ${a[at]}\n`);
      k = e + 1;
    }
    return 1;
  }
  for (const [a0, a1, b0, b1] of h) {
    const r = (s: number, e: number) => (e - s <= 1 ? String(e === s ? s : s + 1) : `${s + 1},${e}`);
    c.out(`${r(a0, a1)}${a1 === a0 ? "a" : b1 === b0 ? "d" : "c"}${r(b0, b1)}\n`);
    for (const l of a.slice(a0, a1)) c.out(`< ${l}\n`);
    if (a1 > a0 && b1 > b0) c.out("---\n");
    for (const l of b.slice(b0, b1)) c.out(`> ${l}\n`);
  }
  return 1;
};
text.cmp = function* (c, args): Gen<number> {
  const names = args.filter((a) => !/^-./.test(a));
  const [a, b] = [yield* c.read(names[0]), yield* c.read(names[1] ?? "-")];
  if (a === b) return 0;
  if (args.includes("-s")) return 1;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  if (i === Math.min(a.length, b.length)) c.err(`cmp: EOF on ${a.length < b.length ? names[0] : names[1]} after byte ${i}, ${a.slice(0, i).endsWith("\n") ? "" : "in "}line ${a.slice(0, i).split("\n").length - (a.slice(0, i).endsWith("\n") ? 1 : 0)}\n`);
  else c.out(`${names[0]} ${names[1]} differ: byte ${i + 1}, line ${a.slice(0, i).split("\n").length}\n`);
  return 1;
};

/* Making text */

text.seq = (c, args) => {
  const o = getopt(
    args.map((a) => (/^-[\d.]/.test(a) ? `\0${a}` : a)),
    "s:wf:",
    { "separator:": "s", "equal-width": "w" },
  );
  const n = o.rest.map((x) => x.replace("\0", ""));
  if (!n.length) {
    c.err(`seq: missing operand\n${HELP("seq")}`);
    return 1;
  }
  for (const x of n) if (x === "" || Number.isNaN(Number(x))) {
    c.err(`seq: invalid floating point argument: ${uq(x)}\n${HELP("seq")}`);
    return 1;
  }
  const [a, by, b] = n.length === 1 ? ["1", "1", n[0]] : n.length === 2 ? [n[0], "1", n[1]] : n;
  if (Number(by) === 0) return c.fail(`invalid Zero increment value: ${uq(by)}`);
  const dec = Math.max(...[a, by].map((x) => (x.split(".")[1] ?? "").length));
  const list: string[] = [];
  for (let i = 0; ; i++) {
    const x = Number(a) + i * Number(by);
    if (Number(by) > 0 ? x > Number(b) + 1e-9 : x < Number(b) - 1e-9) break;
    list.push(formatNumber("f", x, dec));
    if (list.length > 200_000) throw new FsError("EINVAL");
  }
  const w = o.on.has("w") ? Math.max(...list.map((x) => x.length)) : 0;
  if (list.length) c.out(`${list.map((x) => (x[0] === "-" ? `-${x.slice(1).padStart(w - 1, "0")}` : x.padStart(w, "0"))).join(o.val.s ?? "\n")}\n`);
};
text.yes = function* (c, args): Gen<number> {
  const s = `${args.length ? args.join(" ") : "y"}\n`;
  // In a pipe a fixed amount is enough; on the screen it runs until Ctrl+C.
  for (let i = 0; c.tty || i < 5000; i++) {
    c.out(s);
    if (i % 20 === 19) yield { t: "tick" };
  }
  return 0;
};
text.shuf = function* (c, args): Gen<number> {
  const o = getopt(args, "n:i:e", { "head-count:": "n", "input-range:": "i" });
  const r = o.val.i?.split("-").map(Number);
  const l = r ? Array.from({ length: r[1] - r[0] + 1 }, (_, i) => String(r[0] + i)) : o.on.has("e") ? [...o.rest] : lines(yield* c.read(o.rest[0] ?? "-"));
  for (let i = l.length - 1; i > 0; i--) {
    const k = Math.floor(Math.random() * (i + 1));
    [l[i], l[k]] = [l[k], l[i]];
  }
  c.out(join(l.slice(0, Number(o.val.n ?? l.length))));
  return 0;
};
text.xargs = function* (c, args): Gen<number> {
  const o = getopt(args, "n:I:0rtd:P:", { null: "0", "no-run-if-empty": "r", "max-args:": "n" }, { ordered: true });
  const cmd = o.rest.length ? o.rest : ["echo"];
  const body = yield* c.stdin();
  let items: string[];
  if (o.on.has("0")) items = body.split("\0").filter((x) => x);
  else if (o.on.has("I")) items = lines(body).map((l) => l.trim()).filter((x) => x);
  else if (o.val.d) items = body.replace(/\n$/, "").split(o.val.d === "\\n" ? "\n" : o.val.d);
  else {
    if ((body.match(/'/g) ?? []).length % 2) return c.fail("unmatched single quote; by default quotes are special to xargs unless you use the -0 option");
    items = (body.match(/(?:'[^'\n]*'|"[^"\n]*"|\\[^]|[^\s'"\\])+/g) ?? []).map((w) => w.replace(/'([^']*)'|"([^"]*)"|\\([^])/g, (_, a, b, e) => a ?? b ?? e));
  }
  const runs: string[][] = [];
  if (o.on.has("I")) for (const x of items) runs.push(cmd.map((w) => w.split(o.val.I).join(x)));
  else if (o.val.n) for (let i = 0; i < items.length; i += Number(o.val.n)) runs.push([...cmd, ...items.slice(i, i + Number(o.val.n))]);
  else if (items.length || !o.on.has("r")) runs.push([...cmd, ...items]);
  let status = 0;
  for (const r of runs) {
    if (o.on.has("t")) c.err(`${r.join(" ")}\n`);
    if (!c.sh.which(r[0]) && !r[0].includes("/")) return c.fail(`${r[0]}: No such file or directory`, 127);
    if (yield* c.sh.invoke(r, c.fds, true)) status = 123;
  }
  return status;
};

/* expr */

text.expr = (c, args) => {
  if (!args.length) {
    c.err(`expr: missing operand\n${HELP("expr")}`);
    return 2;
  }
  let i = 0;
  const err = (m: string) => new UsageErr(m, 2, "");
  const isInt = (s: string) => /^-?\d+$/.test(s);
  const bool = (b: boolean) => (b ? "1" : "0");
  const falsy = (s: string) => s === "" || /^-?0+$/.test(s);
  const math = (a: string, op: string, b: string): string => {
    if (!isInt(a) || !isInt(b)) throw err("non-integer argument");
    if ((op === "/" || op === "%") && BigInt(b) === 0n) throw err("division by zero");
    const x = BigInt(a);
    const y = BigInt(b);
    return String(op === "+" ? x + y : op === "-" ? x - y : op === "*" ? x * y : op === "/" ? x / y : x % y);
  };
  const atom = (): string => {
    const a = args[i++];
    if (a === undefined) throw err(`syntax error: missing argument after ${uq(args[i - 2])}`);
    if (a === "(") {
      const v = or();
      if (args[i++] !== ")") throw err(`syntax error: expecting ')' after ${uq(args[i - 2])}`);
      return v;
    }
    if (a === "length") return String(atom().length);
    if (a === "substr") {
      const [s, p, n] = [atom(), Number(atom()), Number(atom())];
      return p > 0 && n > 0 ? s.slice(p - 1, p - 1 + n) : "";
    }
    if (a === "index") {
      const [s, set] = [atom(), atom()];
      return String([...s].findIndex((x) => set.includes(x)) + 1);
    }
    if (a === "match") return match(atom(), atom());
    return a;
  };
  const match = (s: string, p: string) => {
    const m = posix(p, false).source;
    const r = new RegExp(`^(?:${m})`).exec(s);
    return /\\\(/.test(p) ? (r?.[1] ?? "") : String(r?.[0].length ?? 0);
  };
  const colon = () => {
    let v = atom();
    while (args[i] === ":") {
      i++;
      v = match(v, atom());
    }
    return v;
  };
  const level = (ops: string[], next: () => string, f: (a: string, op: string, b: string) => string) => () => {
    let v = next();
    while (ops.includes(args[i])) {
      const op = args[i++];
      v = f(v, op, next());
    }
    return v;
  };
  const mul = level(["*", "/", "%"], colon, math);
  const add = level(["+", "-"], mul, math);
  const cmp = level(["<", "<=", "=", "==", "!=", ">=", ">"], add, (a, op, b) => {
    const r = isInt(a) && isInt(b) ? Number(BigInt(a) - BigInt(b)) : collate(a, b);
    return bool(op === "<" ? r < 0 : op === "<=" ? r <= 0 : op === ">" ? r > 0 : op === ">=" ? r >= 0 : op === "!=" ? r !== 0 : r === 0);
  });
  const and = level(["&"], cmp, (a, _, b) => (falsy(a) || falsy(b) ? "0" : a));
  const or: () => string = level(["|"], and, (a, _, b) => (falsy(a) ? (falsy(b) ? "0" : b) : a));
  const v = or();
  if (i < args.length) throw err(`syntax error: unexpected argument ${uq(args[i])}`);
  c.out(`${v}\n`);
  return falsy(v) ? 1 : 0;
};

/** bc: line by line arithmetic, enough for `echo "3 / 2" | bc`. */
text.bc = function* (c, args): Gen<number> {
  let scale = args.includes("-l") ? 20 : 0;
  for (let l = yield* c.line(); l !== null; l = yield* c.line())
    for (const part of l.trim().split(";")) {
      const s = part.trim();
      if (!s) continue;
      if (s === "quit") return 0;
      const m = s.match(/^scale\s*=\s*(\d+)$/);
      if (m) {
        scale = Number(m[1]);
        continue;
      }
      if (!/^[\d\s.+\-*/%^()<>=!&|]+$/.test(s)) {
        c.err("(standard_in) 1: syntax error\n");
        continue;
      }
      if (!s.includes(".") && !scale)
        try {
          c.out(`${calc(s.replace(/\^/g, "**"), { get: () => undefined, set: () => {} } as never)}\n`);
        } catch (e) {
          if (!(e instanceof MathErr)) throw e;
          c.err(/division by 0/.test(e.message) ? "Runtime error (func=(main), adr=3): Divide by zero\n" : "(standard_in) 1: syntax error\n");
        }
      else
        try {
          c.out(`${decimal(s, scale)}\n`);
        } catch (e) {
          if (!(e instanceof UsageErr)) throw e;
          c.err("Runtime error (func=(main), adr=3): Divide by zero\n");
        }
    }
  return 0;
};
/** Decimal arithmetic with a fixed number of digits, cut and not rounded. */
function decimal(src: string, scale: number): string {
  let i = 0;
  const t = src.replace(/\s+/g, "");
  type D = { n: bigint; s: number }; // n / 10^s
  const ten = (k: number) => 10n ** BigInt(Math.max(0, k));
  const to = (a: D, s: number): D => ({ n: s >= a.s ? a.n * ten(s - a.s) : a.n / ten(a.s - s), s });
  const zero = () => new UsageErr("Divide by zero", 1, "");
  const atom = (): D => {
    if (t[i] === "-") {
      i++;
      const a = atom();
      return { n: -a.n, s: a.s };
    }
    if (t[i] === "(") {
      i++;
      const a = add();
      i++;
      return a;
    }
    const m = t.slice(i).match(/^\d*\.?\d*/)![0];
    i += m.length || 1;
    const [w, f = ""] = m.split(".");
    return { n: BigInt(w + f || "0"), s: f.length };
  };
  const pow = (): D => {
    const a = atom();
    if (t[i] !== "^") return a;
    i++;
    const b = to(pow(), 0).n;
    if (b < 0n) return div({ n: 1n, s: 0 }, { n: a.n ** -b, s: a.s * Number(-b) });
    return to({ n: a.n ** b, s: a.s * Number(b) }, Math.min(a.s * Number(b), Math.max(scale, a.s)));
  };
  const div = (a: D, b: D): D => {
    if (b.n === 0n) throw zero();
    return { n: (a.n * ten(b.s + scale)) / (b.n * ten(a.s)), s: scale };
  };
  const mul = (): D => {
    let a = pow();
    while (t[i] === "*" || t[i] === "/" || t[i] === "%") {
      const op = t[i++];
      const b = pow();
      if (op === "*") a = to({ n: a.n * b.n, s: a.s + b.s }, Math.min(a.s + b.s, Math.max(scale, a.s, b.s)));
      else if (op === "/") a = div(a, b);
      else {
        const d = div(a, b);
        const s = Math.max(scale + b.s, a.s);
        a = { n: to(a, s).n - to({ n: b.n * d.n, s: b.s + d.s }, s).n, s };
      }
    }
    return a;
  };
  const add = (): D => {
    let a = mul();
    while (t[i] === "+" || t[i] === "-") {
      const op = t[i++];
      const b = mul();
      const s = Math.max(a.s, b.s);
      a = { n: to(a, s).n + (op === "+" ? 1n : -1n) * to(b, s).n, s };
    }
    return a;
  };
  const r = add();
  if (r.n === 0n) return "0";
  const d = String(r.n < 0n ? -r.n : r.n).padStart(r.s, "0");
  const whole = d.slice(0, d.length - r.s);
  return `${r.n < 0n ? "-" : ""}${whole}${r.s ? `.${d.slice(d.length - r.s)}` : ""}`;
}
