// Text for `man name` and `name --help`, made from the command reference.
import { unixCommands } from "./commands";

const wrap = (s: string, indent: string, width = 78) => {
  const out: string[] = [];
  let line = "";
  for (const w of s.replace(/[`*]/g, "").split(/\s+/)) {
    if (line && indent.length + line.length + 1 + w.length > width) {
      out.push(indent + line);
      line = w;
    } else line = line ? `${line} ${w}` : w;
  }
  return [...out, indent + line].join("\n");
};

export function manualPage(name: string): string | null {
  const c = unixCommands.find((x) => x.name === name || x.name.split(/[,/ ]+/).includes(name));
  if (!c) return null;
  const pad = "       ";
  const parts = [
    `NAME\n${wrap(`${name} - ${c.summary}`, pad)}`,
    `SYNOPSIS\n${c.syntax.split("\n").map((l) => pad + l).join("\n")}`,
    c.options.length ? `OPTIONS\n${c.options.map((o) => `${pad}${o.flag}\n${wrap(o.meaning, `${pad}       `)}`).join("\n\n")}` : "",
    `EXAMPLE\n${c.example.split("\n").map((l) => pad + l).join("\n")}`,
    c.note ? `NOTES\n${wrap(c.note, pad)}` : "",
    `ABOUT THIS PAGE\n${wrap("A short version from the command reference of this course. On a real computer, man shows the complete manual.", pad)}`,
  ];
  return `${parts.filter(Boolean).join("\n\n")}\n`;
}
