// "$ command" transcripts in lecture cards: split them into commands and output.
export interface Exchange {
  cmd: string;
  out: string;
}
/** Null when the text is not a transcript. "> " continues a command. */
export function parseTranscript(text: string): Exchange[] | null {
  if (!/^\$ /m.test(text)) return null;
  const list: Exchange[] = [];
  for (const l of text.replace(/\n+$/, "").split("\n")) {
    const last = list[list.length - 1];
    if (l.startsWith("$ ")) list.push({ cmd: l.slice(2), out: "" });
    else if (!last) return null;
    else if (l.startsWith("> ") && !last.out) last.cmd += `\n${l.slice(2)}`;
    else last.out += `${l}\n`;
  }
  return list;
}
