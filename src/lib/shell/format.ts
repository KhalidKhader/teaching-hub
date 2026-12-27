// printf-style formatting, shared by printf and awk.
import { unescape1 } from "./parse";

export function unescape(s: string, echo = false): { text: string; stop: boolean } {
  let stop = false;
  let out = "";
  for (let i = 0; i < s.length; i++) {
    if (s[i] !== "\\") {
      out += s[i];
      continue;
    }
    const m = s.slice(i).match(/^\\(c|[abefnrtv\\]|"|'|x[0-9a-fA-F]{1,2}|0?[0-7]{1,3}|u[0-9a-fA-F]{1,4})/);
    if (!m || (echo && /^["']$/.test(m[1])) || (echo && /^[1-7]/.test(m[1]))) {
      out += "\\";
      continue;
    }
    if (m[1] === "c") {
      stop = true;
      break;
    }
    out += unescape1(m[1]);
    i += m[0].length - 1;
  }
  return { text: out, stop };
}

function pad(s: string, flags: string, width: number, numeric: boolean): string {
  if (s.length >= width) return s;
  if (flags.includes("-")) return s.padEnd(width);
  if (flags.includes("0") && numeric) {
    const sign = /^[+-]/.test(s) ? s[0] : "";
    return sign + s.slice(sign.length).padStart(width - sign.length, "0");
  }
  return s.padStart(width);
}

export function formatNumber(conv: string, x: number, precision: number): string {
  switch (conv) {
    case "f":
    case "F": return x.toFixed(Math.min(precision, 100));
    case "e":
    case "E": {
      const s = x.toExponential(precision).replace(/e([+-])(\d)$/, "e$10$2");
      return conv === "E" ? s.toUpperCase() : s;
    }
    default: {
      // %g
      const p = precision || 1;
      if (x === 0) return "0";
      const e = Number(x.toExponential(p - 1).split("e")[1]);
      const s = e < -4 || e >= p ? formatNumber("e", x, p - 1).replace(/\.?0+e/, "e") : x.toFixed(Math.max(0, p - 1 - e));
      return s.includes("e") ? s : s.includes(".") ? s.replace(/\.?0+$/, "") : s;
    }
  }
}

export interface FormatArgs {
  /** Next argument, or undefined when there are no more. */
  next(): string | undefined;
  integer(s: string): bigint;
  float(s: string): number;
}

/** Formats once. Returns true in `used` when an argument was consumed. */
export function format(fmt: string, a: FormatArgs, escapes: boolean): { text: string; used: boolean; stop: boolean } {
  let out = "";
  let used = false;
  let stop = false;
  const re = /%(%|([-+ 0#]*)(\*|\d*)(?:\.(\*|\d*))?[lh]*([diouxXcsbqfFeEgG]))/g;
  let last = 0;
  const plain = (s: string) => {
    if (!escapes) return s;
    const u = unescape(s);
    if (u.stop) stop = true;
    return u.text;
  };
  for (let m = re.exec(fmt); m && !stop; m = re.exec(fmt)) {
    out += plain(fmt.slice(last, m.index));
    last = m.index + m[0].length;
    if (stop) return { text: out, used, stop };
    if (m[1] === "%") {
      out += "%";
      continue;
    }
    used = true;
    let flags = m[2];
    let width = m[3] === "*" ? Number(a.next() ?? 0) : Number(m[3] || 0);
    if (width < 0) {
      flags += "-";
      width = -width;
    }
    const prec = m[4] === undefined ? undefined : m[4] === "*" ? Number(a.next() ?? 0) : Number(m[4] || 0);
    const conv = m[5];
    const arg = a.next();
    let s: string;
    if ("di".includes(conv)) {
      const n = a.integer(arg ?? "");
      s = (n < 0n ? -n : n).toString();
      if (prec !== undefined) s = s.padStart(prec, "0");
      s = (n < 0n ? "-" : flags.includes("+") ? "+" : flags.includes(" ") ? " " : "") + s;
      out += pad(s, prec === undefined ? flags : flags.replace("0", ""), width, true);
    } else if ("uoxX".includes(conv)) {
      const n = BigInt.asUintN(64, a.integer(arg ?? ""));
      s = n.toString(conv === "u" ? 10 : conv === "o" ? 8 : 16);
      if (conv === "X") s = s.toUpperCase();
      if (flags.includes("#") && n) s = (conv === "o" ? "0" : conv === "u" ? "" : `0${conv}`) + s;
      out += pad(s, flags, width, true);
    } else if (/[feg]/i.test(conv)) {
      const x = a.float(arg ?? "");
      s = Number.isFinite(x) ? formatNumber(conv, x, prec ?? 6) : Number.isNaN(x) ? "nan" : x < 0 ? "-inf" : "inf";
      if (x >= 0 && flags.includes("+")) s = `+${s}`;
      out += pad(s, flags, width, true);
    } else if (conv === "c") out += pad((arg ?? "").slice(0, 1), flags, width, false);
    else if (conv === "q") out += pad(/^[\w@%+=:,./-]+$/.test(arg ?? "") ? arg! : (arg ?? "") === "" ? "''" : arg!.replace(/([^\w@%+=:,./-])/g, "\\$1"), flags, width, false);
    else {
      s = arg ?? "";
      if (conv === "b") {
        const u = unescape(s, true);
        s = u.text;
        stop = u.stop;
      }
      out += pad(prec === undefined ? s : s.slice(0, prec), flags, width, false);
    }
  }
  if (!stop) out += plain(fmt.slice(last));
  return { text: out, used, stop };
}
