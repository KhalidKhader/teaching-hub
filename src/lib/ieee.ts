// Builds references in IEEE style from form fields. Pure functions, no React.
export type SourceType = "book" | "journal" | "conference" | "website" | "thesis" | "report";
export type Fields = Record<string, string>;
/** Part of a reference; `i` = italic. */
export type Piece = { t: string; i?: boolean };

export interface Field {
  id: string;
  label: string;
  hint?: string;
  required?: boolean;
  options?: string[];
  type?: "date" | "url";
}

const MONTHS = ["", "Jan.", "Feb.", "Mar.", "Apr.", "May", "June", "July", "Aug.", "Sep.", "Oct.", "Nov.", "Dec."];
const month: Field = { id: "month", label: "Month", options: MONTHS };
const year: Field = { id: "year", label: "Year", hint: "2027", required: true };
const pages: Field = { id: "pages", label: "Pages", hint: "147-148" };
const doi: Field = { id: "doi", label: "DOI", hint: "10.1145/362384.362685" };
const city: Field = { id: "city", label: "City and country", hint: "Cambridge, MA, USA", required: true };

export const SOURCES: Record<SourceType, { name: string; fields: Field[]; example: Fields }> = {
  book: {
    name: "Book",
    fields: [
      { id: "title", label: "Book title", hint: "Capital letters on main words", required: true },
      { id: "edition", label: "Edition", hint: "2 (leave empty for the first)" },
      city,
      { id: "publisher", label: "Publisher", required: true },
      year,
      pages,
    ],
    example: { authors: "Brian W. Kernighan\nDennis M. Ritchie", title: "The C Programming Language", edition: "2", city: "Englewood Cliffs, NJ, USA", publisher: "Prentice Hall", year: "1988" },
  },
  journal: {
    name: "Journal article",
    fields: [
      { id: "title", label: "Article title", hint: "Capital letter on the first word only", required: true },
      { id: "container", label: "Journal name", hint: "Short form if you know it: Commun. ACM", required: true },
      { id: "volume", label: "Volume", required: true },
      { id: "number", label: "Number (issue)" },
      { ...pages, required: true },
      month,
      year,
      doi,
    ],
    example: { authors: "Edgar F. Codd", title: "A relational model of data for large shared data banks", container: "Commun. ACM", volume: "13", number: "6", pages: "377-387", month: "June", year: "1970", doi: "10.1145/362384.362685" },
  },
  conference: {
    name: "Conference paper",
    fields: [
      { id: "title", label: "Paper title", hint: "Capital letter on the first word only", required: true },
      { id: "container", label: "Conference name", hint: "Proc. IEEE Int. Conf. Commun. (ICC)", required: true },
      city,
      month,
      year,
      { ...pages, required: true },
      doi,
    ],
    example: { authors: "Jeffrey Dean\nSanjay Ghemawat", title: "MapReduce: Simplified data processing on large clusters", container: "Proc. 6th Symp. Operating Syst. Design Implementation (OSDI)", city: "San Francisco, CA, USA", month: "Dec.", year: "2004", pages: "137-150" },
  },
  website: {
    name: "Website",
    fields: [
      { id: "title", label: "Page title", required: true },
      { id: "container", label: "Website name", hint: "Leave empty if it is the same as the author" },
      { id: "accessed", label: "Date you opened it", type: "date", required: true },
      { id: "url", label: "Full link", type: "url", hint: "https://…", required: true },
    ],
    example: { authors: "World Wide Web Consortium", org: "1", title: "Web Content Accessibility Guidelines (WCAG) 2.2", accessed: "2027-02-15", url: "https://www.w3.org/TR/WCAG22/" },
  },
  thesis: {
    name: "Thesis",
    fields: [
      { id: "title", label: "Thesis title", hint: "Capital letter on the first word only", required: true },
      { id: "degree", label: "Type", options: ["M.S. thesis", "Ph.D. dissertation", "B.S. thesis"], required: true },
      { id: "department", label: "Department", hint: "Dept. Comput. Sci.", required: true },
      { id: "university", label: "University", required: true },
      city,
      year,
    ],
    example: { authors: "Roy T. Fielding", title: "Architectural styles and the design of network-based software architectures", degree: "Ph.D. dissertation", department: "Dept. Inf. Comput. Sci.", university: "Univ. California, Irvine", city: "Irvine, CA, USA", year: "2000" },
  },
  report: {
    name: "Report",
    fields: [
      { id: "title", label: "Report title", hint: "Capital letter on the first word only", required: true },
      { id: "publisher", label: "Company or institution", required: true },
      city,
      { id: "number", label: "Report number", hint: "TR-2027-04" },
      month,
      year,
    ],
    example: { authors: "Tim Berners-Lee", title: "Information management: A proposal", publisher: "CERN", city: "Geneva, Switzerland", month: "Mar.", year: "1989" },
  },
};

const PARTICLES = new Set("van von der den de del della di da dos la le el al abu bin ibn ben ten ter".split(" "));
const SUFFIX = /^(?:Jr\.?|Sr\.?|II|III|IV)$/;

/** "Edsger W. Dijkstra" and "Dijkstra, Edsger W." both become "E. W. Dijkstra". */
export function formatName(name: string): string {
  const comma = name.split(",").map((s) => s.trim());
  const familyFirst = !!comma[1] && !SUFFIX.test(comma[1]);
  const words = (familyFirst ? comma[1] : comma.join(" ")).replace(/(\p{Lu}\.)(?=\p{Lu})/gu, "$1 ").split(/\s+/).filter(Boolean);
  let at = familyFirst ? words.length : words.length - 1; // where the family name starts
  if (!familyFirst) {
    if (at > 1 && SUFFIX.test(words[at])) at--;
    while (at > 1 && PARTICLES.has(words[at - 1].toLowerCase())) at--;
  }
  const initials = words.slice(0, at).map((w) => w.split("-").map((x) => `${x.charAt(0).toUpperCase()}.`).join("-"));
  return [...initials, ...(familyFirst ? [comma[0]] : words.slice(at))].join(" ");
}

/** One name per line (or separated by ";"). More than six authors: first author et al. */
export function formatAuthors(raw: string, organization = false): string {
  const names = raw.split(/[\n;]+/).map((n) => n.trim()).filter(Boolean).map((n) => (organization ? n : formatName(n)));
  if (names.length > 6) return `${names[0]} et al.`;
  if (names.length < 3) return names.join(" and ");
  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
}

export function ordinal(edition: string): string {
  const n = parseInt(edition, 10);
  if (!n) return edition;
  const end = n % 100 > 10 && n % 100 < 14 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th");
  return `${n}${end}`;
}

const formatPages = (p: string) => `${/[-–,]/.test(p) ? "pp." : "p."} ${p.replace(/\s*[-–]+\s*/g, "–")}`;
function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return d ? `${MONTHS[m]} ${d}, ${y}` : iso;
}

/** Missing required fields appear as [Label], so nothing is forgotten. */
export function buildReference(type: SourceType, f: Fields): Piece[] {
  const get = (id: string) => f[id]?.trim() ?? "";
  const need = (id: string) => {
    const field = SOURCES[type].fields.find((x) => x.id === id);
    return get(id) || (field?.required ? `[${field.label}]` : "");
  };
  const list = (parts: string[]) => `${parts.filter(Boolean).join(", ")}.`;
  const authors = formatAuthors(get("authors"), !!get("org")) || "[Author]";
  const title = (end: string) => `“${need("title")}${/[?!]$/.test(get("title")) ? "" : end}” `;
  const date = [get("month"), need("year")].filter(Boolean).join(" ");
  const pp = need("pages") && (get("pages") ? formatPages(get("pages")) : `pp. ${need("pages")}`);
  const doi = get("doi") && `doi: ${get("doi").replace(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)/i, "")}`;
  const edition = parseInt(get("edition"), 10) === 1 ? "" : ordinal(get("edition"));

  switch (type) {
    case "book":
      return [{ t: `${authors}, ` }, { t: need("title"), i: true }, { t: `${edition ? `, ${edition} ed.` : "."} ${need("city")}: ${list([need("publisher"), date, pp])}` }];
    case "journal":
      return [{ t: `${authors}, ${title(",")}` }, { t: need("container"), i: true }, { t: `, ${list([`vol. ${need("volume")}`, get("number") && `no. ${get("number")}`, pp, date, doi])}` }];
    case "conference":
      return [{ t: `${authors}, ${title(",")}in ` }, { t: need("container"), i: true }, { t: `, ${list([need("city"), date, pp, doi])}` }];
    case "website":
      return [{ t: `${authors.replace(/\.$/, "")}. ${title(".")}${get("container") ? `${get("container")}. ` : ""}Accessed: ${formatDate(need("accessed"))}. [Online]. Available: ${need("url")}` }];
    case "thesis":
      return [{ t: `${authors}, ${title(",")}${list([get("degree") || "M.S. thesis", need("department"), need("university"), need("city"), date])}` }];
    case "report":
      return [{ t: `${authors}, ${title(",")}${list([need("publisher"), need("city"), get("number") && `Rep. ${get("number")}`, date])}` }];
  }
}

export const toText = (pieces: Piece[]) => pieces.map((p) => p.t).join("");
const html = (s: string) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);
export const toHtml = (pieces: Piece[]) => pieces.map((p) => (p.i ? `<i>${html(p.t)}</i>` : html(p.t))).join("");
