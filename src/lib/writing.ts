// Text analysis for the writing studio. Pure functions, no React.
// Every flag is advice with a character range, so the editor can highlight it.
import { informal, vague, wordy } from "../data/tw/phrases";

export interface Range {
  start: number;
  end: number;
}

export type FlagKind = "placeholder" | "wordy" | "informal" | "vague" | "passive" | "long";

export interface Flag extends Range {
  kind: FlagKind;
  text: string;
  note: string;
  /** Replacement text. Empty means: delete. Missing means: the writer decides. */
  fix?: string;
}

export interface Analysis {
  words: number;
  sentences: number;
  /** Average words per sentence. */
  average: number;
  /** Words in each paragraph of running text (lists are left out). */
  paragraphs: number[];
  flags: Flag[];
}

export const LONG_SENTENCE = 25;

/** Words hold at least one letter or digit, so bullets and dashes do not count. */
export const countWords = (text: string) => text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

/* ---------------- Sentences ---------------- */

// Never end a sentence.
const TITLES = new Set("dr mr mrs ms prof eng e.g i.e vs cf approx dept univ proc commun trans assoc gen hon".split(" "));
// Abbreviations only before a number or a single letter: Fig. 3, no. 2, Mar. 2027.
const BEFORE_NUMBER = new Set("fig figs eq eqs no nos vol vols p pp ch sec sect ver art jan feb mar apr jun jul aug sep sept oct nov dec".split(" "));
// End a sentence only when a capital letter follows.
const MAYBE = new Set("etc al a.m p.m inc ltd co corp jr sr st ed eds u.s u.k ph.d m.s b.s b.sc m.sc".split(" "));
const STARTERS = /^(?:The|A|An|We|It|This|That|These|Those|I|In|If|Then|They|He|She|You|Please|But|And|However|When|Our|My|There|After|Before)\b/;

function endsSentence(before: string, mark: string, after: string): boolean {
  if (!after) return true;
  const next = after.replace(/^["'“‘([]+/, "");
  if (/^(?:\.\.|…)/.test(mark)) return !/^\p{Ll}/u.test(next);
  if (mark[0] !== ".") return !/^\p{Ll}/u.test(next) || !/["'”’)\]]$/.test(mark); // "Why?" they asked
  const word = before.match(/[^\s"'“‘([]*$/)![0].toLowerCase();
  if (TITLES.has(word)) return false;
  if (BEFORE_NUMBER.has(word)) return !/^(?:\d|[A-Z]\b)/.test(next);
  if (MAYBE.has(word)) return /^[\p{Lu}\d]/u.test(next) && !(word === "al" && /^[[(]/.test(after));
  if (/^\p{L}$/u.test(word) && word !== "i") return STARTERS.test(next); // initials: E. W. Dijkstra
  return true;
}

const BULLET = /^\s*(?:[-*•–]|\d+[.)]|[a-z][.)])\s+/;
const LABEL = /^\s*[*_]*\p{L}[\p{L} /-]{0,24}[*_]*:\s*\S/u; // "Subject: …"
const ENDED = /[.!?…][*_"'”’)\]]*\s*$/;

/** Bullet lines, headings, labels and running text, one unit each. Lines wrapped by hand are joined. */
function units(text: string): (Range & { bullet: boolean; paragraph: number })[] {
  const out: (Range & { bullet: boolean; paragraph: number })[] = [];
  let pos = 0;
  let paragraph = 0;
  let open = false;
  for (const line of text.split("\n")) {
    const start = pos;
    const end = pos + line.length;
    pos = end + 1;
    if (!line.trim() || /^\s*(?:\||```|-{3,}\s*$|#{1,6}\s|\[\d+\]\s)/.test(line)) {
      if (!line.trim()) paragraph++;
      open = false;
      continue;
    }
    const bullet = line.match(BULLET)?.[0].length ?? 0;
    const last = out[out.length - 1];
    if (open && !bullet && /^\s*\p{Ll}/u.test(line)) last.end = end;
    else out.push({ start: start + bullet, end, bullet: bullet > 0, paragraph });
    open = line.length > 50 && !ENDED.test(line);
  }
  return out;
}

export interface Sentence extends Range {
  words: number;
  bullet: boolean;
  paragraph: number;
}

/** Real sentences only: headings, greetings, sign-offs, tables, references and "Subject:" lines are left out. */
export function splitSentences(text: string): Sentence[] {
  const out: Sentence[] = [];
  for (const u of units(text)) {
    const unit = text.slice(u.start, u.end);
    const label = LABEL.test(unit) && !ENDED.test(unit);
    let from = 0;
    const add = (to: number, ended: boolean) => {
      const raw = unit.slice(from, to);
      const start = u.start + from + (raw.length - raw.trimStart().length);
      const words = countWords(raw);
      const counts = ended ? words > 0 : !label && (u.bullet ? words > 2 : words > 8 || (words > 3 && /:\s*$/.test(raw)));
      if (counts) out.push({ start, end: start + raw.trim().length, words, bullet: u.bullet, paragraph: u.paragraph });
      from = to;
    };
    for (const m of unit.matchAll(/[.!?…]+[*_"'”’)\]]*(?=\s|$)/g)) {
      if (endsSentence(unit.slice(from, m.index), m[0], unit.slice(m.index + m[0].length).trimStart())) add(m.index + m[0].length, true);
    }
    if (unit.slice(from).trim()) add(unit.length, false);
  }
  return out;
}

/* ---------------- Phrases ---------------- */

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const phraseSource = (p: string) => escape(p).replace(/ /g, "\\s+").replace(/'/g, "['’]");
const whole = (source: string) => new RegExp(`(?<![\\p{L}\\p{N}'’_-])(?:${source})(?![\\p{L}\\p{N}_-]|['’]\\p{L})`, "giu");

/** Finds a phrase from the start of a word: "thing" also finds "things", but "prove" does not find "improve". */
export function hasPhrase(text: string, phrase: string): boolean {
  const p = phrase.trim();
  return new RegExp(`${/^[\p{L}\p{N}]/u.test(p) ? "(?<![\\p{L}\\p{N}])" : ""}${phraseSource(p)}`, "iu").test(text);
}

const key = (s: string) => s.toLowerCase().replace(/\s+/g, " ").replace(/’/g, "'");
type Entry = Pick<Flag, "kind" | "note" | "fix">;
const ENTRIES = new Map<string, Entry>([
  ...vague.map((v): [string, Entry] => [key(v.word), { kind: "vague", note: v.ask }]),
  ...informal.map((p): [string, Entry] => [key(p.from), { kind: "informal", fix: p.to, note: p.note ?? "Too informal for most workplace texts." }]),
  ...wordy.map((p): [string, Entry] => [key(p.from), { kind: "wordy", fix: p.to, note: p.note ?? (p.to ? "Fewer words, same meaning." : "Adds no information. Delete it.") }]),
]);
// Longest first, so "in spite of the fact that" wins over shorter phrases.
const PHRASES = whole(
  [...ENTRIES.keys()]
    .sort((a, b) => b.length - a.length)
    .map(phraseSource)
    .join("|"),
);

/** Fixed expressions that only look like a listed phrase. */
const FINE = /^(?:good\s+(?:morning|afternoon|evening|luck)|nice\s+to\s+meet|u\.\p{L})/iu;

/* ---------------- Passive voice ---------------- */

const IRREGULAR =
  "beaten begun bent bitten bound bought broken brought built burnt caught chosen cut dealt done drawn driven eaten fed felt found forgotten fought frozen given grown heard held hidden hit hung kept known laid led left lent lost made meant met overwritten paid proven put read rebuilt rewritten run said seen sent set shown shut sold spent split spoken stolen struck swept taken taught thought thrown told torn understood undone withdrawn won worn written";
// Used as adjectives after "be", so they are rarely a passive.
const ADJECTIVES = new Set(
  "advanced amazed annoyed ashamed based bored committed complicated concerned confused connected crowded dedicated delighted detailed devoted disappointed embarrassed excited experienced finished frightened frustrated honored interested involved limited located married motivated organized outdated pleased prepared qualified related relaxed retired satisfied scared shocked skilled sophisticated supposed surprised talented thrilled tired worried unrelated unlimited unemployed broken done left lost set".split(" "),
);
// These end in -ed but are not participles.
const NOT_VERBS = new Set("bed red shed sled wed hundred indeed naked sacred wicked rugged speed need seed feed weed deed breed greed reed exceed proceed succeed".split(" "));
const PASSIVE = new RegExp(
  `(?<![\\p{L}'’-])(?:am|is|are|was|were|be|been|being|(?:is|are|was|were)n['’]t)\\s+(?:(?:not|never|also|often|always|still|already|just|now|then|soon|once|\\p{L}+ly)\\s+){0,2}(\\p{L}+ed|${IRREGULAR.split(" ").join("|")})(?![\\p{L}'’-])(?=(\\s+by\\b)?(\\s+to\\s+\\p{L}+ing\\b)?)`,
  "giu",
);

function isPassive(participle: string, by: boolean, toDoing: boolean): boolean {
  const p = participle.toLowerCase();
  if (NOT_VERBS.has(p)) return false;
  if (p === "used" && toDoing) return false; // "is used to working"
  return !ADJECTIVES.has(p) || (by && /^(?:broken|done|finished|set|lost|left|organized|prepared)$/.test(p));
}

/* ---------------- Placeholders ---------------- */

/** [name] and [your email], but not citations ([3] or [3, p. 12]), "[Online]", check boxes or array[index]. */
export function placeholders(text: string): Range[] {
  return [...text.matchAll(/(?<![\p{L}\p{N}_])\[(?!(?:online|internet|sic)\]|\d+,\s*(?:pp?|ch|sec|fig|eq|th|table|app)\b)(?=[^[\]]*\p{L})[^[\]\n]{2,300}\]/giu)].map((m) => ({ start: m.index, end: m.index + m[0].length }));
}

/* ---------------- All together ---------------- */

export function analyze(text: string): Analysis {
  const sentences = splitSentences(text);
  const flags: Flag[] = [];
  const add = (kind: FlagKind, start: number, end: number, note: string, fix?: string) => flags.push({ kind, start, end, text: text.slice(start, end), note, fix });

  const unfilled = placeholders(text);
  for (const p of unfilled) add("placeholder", p.start, p.end, "Fill this in with real information.");

  // Links, email addresses, `code` and placeholders are not checked for style.
  let plain = text.replace(/\bhttps?:\/\/\S+|\bwww\.\S+|\S+@\S+|`[^`\n]+`/g, (m) => "\u0001".repeat(m.length));
  for (const p of unfilled) plain = plain.slice(0, p.start) + "\u0001".repeat(p.end - p.start) + plain.slice(p.end);

  for (const m of plain.matchAll(PHRASES)) {
    if (FINE.test(plain.slice(m.index, m.index + 40))) continue;
    const e = ENTRIES.get(key(m[0]))!;
    const upper = /^\p{Lu}/u.test(m[0]);
    add(e.kind, m.index, m.index + m[0].length, e.note, e.fix && upper ? e.fix[0].toUpperCase() + e.fix.slice(1) : e.fix);
  }
  for (const m of plain.matchAll(PASSIVE)) {
    if (isPassive(m[1], !!m[2], !!m[3])) add("passive", m.index, m.index + m[0].length, "If the doer matters, make it the subject.");
  }
  for (const s of sentences) if (s.words > LONG_SENTENCE) add("long", s.start, s.end, `${s.words} words. Consider two sentences.`);

  const paragraphs = new Map<number, number>();
  for (const s of sentences) if (!s.bullet) paragraphs.set(s.paragraph, (paragraphs.get(s.paragraph) ?? 0) + s.words);
  const total = sentences.reduce((n, s) => n + s.words, 0);
  return {
    words: countWords(text),
    sentences: sentences.length,
    average: sentences.length ? Math.round((total / sentences.length) * 10) / 10 : 0,
    paragraphs: [...paragraphs.values()],
    flags: flags.sort((a, b) => a.start - b.start || b.end - a.end),
  };
}

/** The edit that applies a suggestion. Deleting also removes the space after it and keeps the capital letter. */
export function applyFix(text: string, flag: Flag): Range & { insert: string } {
  const fix = flag.fix ?? flag.text;
  if (fix) return { start: flag.start, end: flag.end, insert: fix };
  const rest = text.slice(flag.end).match(/^\s*(\S?)/)!;
  const end = flag.end + rest[0].length;
  return { start: flag.start, end, insert: /^\p{Lu}/u.test(flag.text) ? rest[1].toUpperCase() : rest[1] };
}

/** Cuts [from, to) where marks start or end, so overlapping highlights can be drawn. */
export function splitRanges<T extends Range>(from: number, to: number, marks: T[]): (Range & { marks: T[] })[] {
  const inside = marks.filter((m) => m.start < to && m.end > from);
  const cuts = [...new Set([from, to, ...inside.flatMap((m) => [m.start, m.end]).filter((c) => c > from && c < to)])].sort((a, b) => a - b);
  return cuts.slice(0, -1).map((start, i) => ({ start, end: cuts[i + 1], marks: inside.filter((m) => m.start <= start && m.end >= cuts[i + 1]) }));
}
