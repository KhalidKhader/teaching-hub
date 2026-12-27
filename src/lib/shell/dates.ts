// strftime for date, ls and stat.
export const pad2 = (n: number) => String(n).padStart(2, "0");
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function zone(d: Date): { name: string; offset: string } {
  const m = -d.getTimezoneOffset();
  const s = `${m < 0 ? "-" : "+"}${pad2(Math.floor(Math.abs(m) / 60))}${pad2(Math.abs(m) % 60)}`;
  return { name: { "+0200": "EET", "+0300": "EEST", "+0000": "UTC" }[s] ?? s.slice(0, 3), offset: s };
}

export function formatDate(d: Date, f: string): string {
  const h12 = d.getHours() % 12 || 12;
  const yday = Math.floor((new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - new Date(d.getFullYear(), 0, 1).getTime()) / 86_400_000 + 0.5) + 1;
  return f.replace(/%([-_^]?)([a-zA-Z%])/g, (all, flag: string, k: string) => {
    const v = ((): string => {
      switch (k) {
        case "Y": return String(d.getFullYear());
        case "y": return pad2(d.getFullYear() % 100);
        case "C": return String(Math.floor(d.getFullYear() / 100));
        case "m": return pad2(d.getMonth() + 1);
        case "d": return pad2(d.getDate());
        case "e": return String(d.getDate()).padStart(2);
        case "H": return pad2(d.getHours());
        case "k": return String(d.getHours()).padStart(2);
        case "I": return pad2(h12);
        case "l": return String(h12).padStart(2);
        case "M": return pad2(d.getMinutes());
        case "S": return pad2(d.getSeconds());
        case "N": return `${String(d.getMilliseconds()).padStart(3, "0")}000000`;
        case "p": return d.getHours() < 12 ? "AM" : "PM";
        case "P": return d.getHours() < 12 ? "am" : "pm";
        case "a": return DAYS[d.getDay()].slice(0, 3);
        case "A": return DAYS[d.getDay()];
        case "b":
        case "h": return MONTHS[d.getMonth()].slice(0, 3);
        case "B": return MONTHS[d.getMonth()];
        case "j": return String(yday).padStart(3, "0");
        case "u": return String(d.getDay() || 7);
        case "w": return String(d.getDay());
        case "s": return String(Math.floor(d.getTime() / 1000));
        case "F": return formatDate(d, "%Y-%m-%d");
        case "T": return formatDate(d, "%H:%M:%S");
        case "R": return formatDate(d, "%H:%M");
        case "r": return formatDate(d, "%I:%M:%S %p");
        case "D": return formatDate(d, "%m/%d/%y");
        case "x": return formatDate(d, "%m/%d/%Y");
        case "X": return formatDate(d, "%r");
        case "c": return formatDate(d, "%a %d %b %Y %r %Z");
        case "Z": return zone(d).name;
        case "z": return zone(d).offset;
        case "n": return "\n";
        case "t": return "\t";
        case "%": return "%";
        default: return all;
      }
    })();
    return flag === "-" ? v.replace(/^[0 ]+(?=\d)/, "") : flag === "_" ? v.replace(/^0+(?=\d)/, (z) => " ".repeat(z.length)) : flag === "^" ? v.toUpperCase() : v;
  });
}
