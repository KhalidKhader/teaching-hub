// POSIX regular expressions (basic and extended, with the GNU extras) and
// shell patterns, translated to JavaScript RegExp.

const CLASSES: Record<string, string> = {
  alpha: "a-zA-Z",
  digit: "0-9",
  alnum: "a-zA-Z0-9",
  upper: "A-Z",
  lower: "a-z",
  space: " \\t\\n\\r\\f\\v",
  blank: " \\t",
  punct: "!-\\/:-@\\[-`{-~",
  xdigit: "0-9A-Fa-f",
  word: "\\w",
  cntrl: "\\x00-\\x1f\\x7f",
  print: "\\x20-\\x7e\\u00a0-\\uffff",
  graph: "\\x21-\\x7e\\u00a1-\\uffff",
};

/** Reads a bracket expression that starts at `i`. Returns null when it never closes. */
function bracket(p: string, i: number, negations: string): { src: string; end: number } | null {
  let j = i + 1;
  let neg = false;
  if (negations.includes(p[j])) {
    neg = true;
    j++;
  }
  let body = "";
  for (let first = true; j < p.length; first = false) {
    if (p[j] === "]" && !first) return { src: `[${neg ? "^" : ""}${body}]`, end: j + 1 };
    if (p[j] === "[" && p[j + 1] === ":") {
      const k = p.indexOf(":]", j);
      const name = k > 0 ? p.slice(j + 2, k) : "";
      if (CLASSES[name]) {
        body += CLASSES[name];
        j = k + 2;
        continue;
      }
    }
    body += /[\\\]^[]/.test(p[j]) ? `\\${p[j]}` : p[j];
    j++;
  }
  return null;
}

export class RegexError extends Error {}

export function posix(p: string, extended: boolean, flags = ""): RegExp {
  let out = "";
  let groups = 0;
  let atStart = true; // start of the pattern, a group or an alternative
  const lit = (c: string) => (/[.*+?^${}()|[\]\\/]/.test(c) ? `\\${c}` : c);
  for (let i = 0; i < p.length; ) {
    const c = p[i];
    const was: boolean = atStart;
    atStart = false;
    if (c === "[") {
      const b = bracket(p, i, "^");
      const cls = p.slice(i).match(/^\[\^?[^\]]*\[:(\w*):\]/)?.[1];
      if (b && cls !== undefined && !CLASSES[cls]) throw new RegexError("Invalid character class name");
      if (!b) throw new RegexError("Unmatched [, [^, [:, [., or [=");
      out += b.src;
      i = b.end;
      continue;
    }
    // In basic syntax \( \) \{ \} \+ \? \| are special; in extended syntax the bare characters are.
    const esc = c === "\\" && i + 1 < p.length;
    const op = esc ? p[i + 1] : c;
    if ("(){}+?|".includes(op) && esc !== extended) {
      i += esc ? 2 : 1;
      if (op === "(") {
        groups++;
        atStart = true;
      }
      if (op === ")") {
        if (extended && groups === 0) {
          out += "\\)";
          continue;
        }
        groups--;
      }
      if (op === "|") atStart = true;
      if (op === "{") {
        const m = p.slice(i).match(/^(\d*)(,?)(\d*)(\\?\})/);
        if (!m || was || (!m[1] && !m[2])) {
          out += "\\{";
          continue;
        }
        out += `{${m[1] || 0}${m[2]}${m[3]}}`;
        i += m[0].length;
        continue;
      }
      if (was && "+?".includes(op)) {
        out += `\\${op}`;
        continue;
      }
      out += op === "}" ? "\\}" : op;
      continue;
    }
    if (esc) {
      i += 2;
      if (op === "<") out += "\\b(?=\\w)";
      else if (op === ">") out += "\\b(?<=\\w)";
      else if ("bBwWsS".includes(op)) out += `\\${op}`;
      else if (op === "n") out += "\\n";
      else if (op === "t") out += "\\t";
      else if (/[1-9]/.test(op)) out += `\\${op}(?:)`;
      else out += lit(op);
      continue;
    }
    i++;
    if (c === "\\") throw new RegexError("Trailing backslash");
    if (c === "*") out += was ? "\\*" : "*";
    else if (c === ".") out += "[^\\n]";
    else if (c === "^") {
      out += extended || was ? "^" : "\\^";
      atStart = was;
    } else if (c === "$") out += extended || i === p.length || p.startsWith("\\)", i) || p.startsWith("\\|", i) ? "$" : "\\$";
    else out += lit(c);
  }
  if (groups > 0) throw new RegexError("Unmatched ( or \\(");
  if (groups < 0) throw new RegexError("Unmatched ) or \\)");
  try {
    return new RegExp(out, flags);
  } catch {
    throw new RegexError("Invalid regular expression");
  }
}

/** Shell pattern to the source of a RegExp. A backslash makes the next character ordinary. */
export function globSource(p: string, pathMode = false): string {
  let out = "";
  const any = pathMode ? "[^/]" : "[^]";
  for (let i = 0; i < p.length; ) {
    const c = p[i];
    if (c === "\\" && i + 1 < p.length) {
      out += p[i + 1].replace(/[.*+?^${}()|[\]\\/-]/, "\\$&");
      i += 2;
    } else if (c === "*") {
      out += `${any}*`;
      i++;
    } else if (c === "?") {
      out += any;
      i++;
    } else if (c === "[") {
      const b = bracket(p, i, "!^");
      if (b) {
        out += b.src;
        i = b.end;
      } else {
        out += "\\[";
        i++;
      }
    } else {
      out += c.replace(/[.*+?^${}()|[\]\\/-]/, "\\$&");
      i++;
    }
  }
  return out;
}

export const glob = (p: string, flags = "") => new RegExp(`^(?:${globSource(p)})$`, flags);
export const hasGlob = (p: string) => /(^|[^\\])(\\\\)*[*?[]/.test(p);
export const escapeGlob = (s: string) => s.replace(/[\\*?[\]]/g, "\\$&");
export const unescapeGlob = (s: string) => s.replace(/\\([^])/g, "$1");
