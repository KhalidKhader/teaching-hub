// Bash integer arithmetic: $(( )), (( )), let and numeric tests. 64-bit integers.

export class MathErr extends Error {}

type Tok = { k: "num" | "id" | "op"; v: string; at: number };

const wrap = (n: bigint) => BigInt.asIntN(64, n);
const ASSIGN = new Set(["=", "+=", "-=", "*=", "/=", "%=", "<<=", ">>=", "&=", "|=", "^="]);
const LEVELS = [["||"], ["&&"], ["|"], ["^"], ["&"], ["==", "!="], ["<", "<=", ">", ">="], ["<<", ">>"], ["+", "-"], ["*", "/", "%"]];

export interface Scope {
  get(name: string): string;
  set(name: string, v: string): void;
}

export function calc(src: string, scope: Scope, depth = 0): bigint {
  if (depth > 50) throw new MathErr(`${src}: expression recursion level exceeded (error token is "${src}")`);
  const toks: Tok[] = [];
  const err = (msg: string, at: number): never => {
    throw new MathErr(`${src.trim()}: ${msg} (error token is "${src.slice(at).trimEnd()}")`);
  };
  for (let i = 0; i < src.length; ) {
    if (/\s/.test(src[i])) {
      i++;
      continue;
    }
    const s = src.slice(i);
    const num = s.match(/^\d[\w#@]*/);
    const id = s.match(/^[A-Za-z_]\w*(\[[^\]]*\])?/);
    const op = s.match(/^(<<=|>>=|\*\*|\+\+|--|&&|\|\||<<|>>|<=|>=|==|!=|[-+*/%&|^]=|[-+*/%<>=!~&|^?:(),])/);
    const m = num ?? id ?? op;
    if (!m) return err(/[.]/.test(src[i]) && toks.length ? "syntax error: invalid arithmetic operator" : "syntax error: operand expected", i);
    toks.push({ k: num ? "num" : id ? "id" : "op", v: m[0], at: i });
    i += m[0].length;
  }
  if (!toks.length) return 0n;
  let p = 0;
  const peek = () => toks[p]?.v;
  const isOp = (v: string) => toks[p]?.k === "op" && toks[p].v === v;
  const end = () => src.length;

  const number = (t: Tok): bigint => {
    const s = t.v;
    const m = s.match(/^(\d+)#([\w@]+)$/);
    const base = m ? Number(m[1]) : /^0[xX]/.test(s) ? 16 : s.length > 1 && s[0] === "0" ? 8 : 10;
    const digits = m ? m[2] : base === 16 ? s.slice(2) : s;
    let n = 0n;
    for (const ch of digits) {
      const d = /\d/.test(ch) ? Number(ch) : /[a-z]/.test(ch) ? ch.charCodeAt(0) - 87 : /[A-Z]/.test(ch) ? ch.charCodeAt(0) - (base <= 36 ? 55 : 29) : 99;
      if (d >= base) throw new MathErr(`${src.trim()}: value too great for base (error token is "${s}")`);
      n = n * BigInt(base) + BigInt(d);
    }
    return wrap(n);
  };
  const value = (name: string): bigint => {
    const v = scope.get(name).trim();
    if (/^-?\d+$/.test(v) && !/^-?0\d/.test(v)) return wrap(BigInt(v));
    return v ? calc(v, scope, depth + 1) : 0n;
  };
  const apply = (op: string, a: bigint, b: bigint, at: number): bigint => {
    const bool = (x: boolean) => (x ? 1n : 0n);
    switch (op) {
      case "+": return wrap(a + b);
      case "-": return wrap(a - b);
      case "*": return wrap(a * b);
      case "/":
      case "%":
        if (b === 0n) err("division by 0", at);
        return wrap(op === "/" ? a / b : a % b);
      case "<<": return wrap(a << (b & 63n));
      case ">>": return wrap(a >> (b & 63n));
      case "&": return a & b;
      case "|": return a | b;
      case "^": return a ^ b;
      case "==": return bool(a === b);
      case "!=": return bool(a !== b);
      case "<": return bool(a < b);
      case "<=": return bool(a <= b);
      case ">": return bool(a > b);
      default: return bool(a >= b);
    }
  };

  // `on` is false in a branch that must not run: x && (y = 1).
  const primary = (on: boolean): bigint => {
    const t = toks[p];
    if (!t) return err("syntax error: operand expected", Math.max(0, toks[p - 1]?.at ?? end()));
    if (t.k === "num") {
      p++;
      return number(t);
    }
    if (t.k === "id") {
      p++;
      if (isOp("++") || isOp("--")) {
        const d = toks[p++].v === "++" ? 1n : -1n;
        const old = value(t.v);
        if (on) scope.set(t.v, String(wrap(old + d)));
        return old;
      }
      return on ? value(t.v) : 0n;
    }
    if (t.v === "(") {
      p++;
      const v = comma(on);
      if (!isOp(")")) return err("missing `)'", toks[p]?.at ?? end());
      p++;
      return v;
    }
    if (t.v === "++" || t.v === "--") {
      p++;
      const id = toks[p];
      if (id?.k !== "id") return err("syntax error: operand expected", t.at);
      p++;
      const v = wrap(value(id.v) + (t.v === "++" ? 1n : -1n));
      if (on) scope.set(id.v, String(v));
      return v;
    }
    if ("+-!~".includes(t.v)) {
      p++;
      const v = primary(on);
      return t.v === "-" ? wrap(-v) : t.v === "!" ? (v === 0n ? 1n : 0n) : t.v === "~" ? ~v : v;
    }
    return err("syntax error: operand expected", t.at);
  };
  const power = (on: boolean): bigint => {
    const a = primary(on);
    if (!isOp("**")) return a;
    const at = toks[p++].at;
    const b = power(on);
    if (b < 0n) return err("exponent less than 0", at);
    return wrap(a ** b);
  };
  const binary = (l: number, on: boolean): bigint => {
    if (l === LEVELS.length) return power(on);
    let a = binary(l + 1, on);
    while (toks[p]?.k === "op" && LEVELS[l].includes(peek())) {
      const op = toks[p++].v;
      const at = toks[p]?.at ?? end();
      if (op === "&&") {
        const b = binary(l + 1, on && a !== 0n);
        a = a !== 0n && b !== 0n ? 1n : 0n;
      } else if (op === "||") {
        const b = binary(l + 1, on && a === 0n);
        a = a !== 0n || b !== 0n ? 1n : 0n;
      } else {
        const b = binary(l + 1, on);
        a = on ? apply(op, a, b, at) : 0n;
      }
    }
    return a;
  };
  const assign = (on: boolean): bigint => {
    const t = toks[p];
    const op = toks[p + 1];
    if (t?.k === "id" && op?.k === "op" && ASSIGN.has(op.v)) {
      p += 2;
      const at = toks[p]?.at ?? end();
      let v = assign(on);
      if (!on) return 0n;
      if (op.v !== "=") v = apply(op.v.slice(0, -1), value(t.v), v, at);
      scope.set(t.v, String(v));
      return v;
    }
    const c = binary(0, on);
    if (!isOp("?")) return c;
    p++;
    const a = assign(on && c !== 0n);
    if (!isOp(":")) return err("`:' expected for conditional expression", toks[p]?.at ?? end());
    p++;
    const b = assign(on && c === 0n);
    return c !== 0n ? a : b;
  };
  const comma = (on: boolean): bigint => {
    let v = assign(on);
    while (isOp(",")) {
      p++;
      v = assign(on);
    }
    return v;
  };
  const v = comma(true);
  if (p < toks.length) return err(toks[p].v === "=" ? "attempted assignment to non-variable" : "syntax error in expression", toks[p].at);
  return v;
}
