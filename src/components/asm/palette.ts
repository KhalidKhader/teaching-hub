// Default VGA palette for mode 13h (256 colors) and the 16 text colors.
export const TEXT_COLORS = ["#000000", "#0000aa", "#00aa00", "#00aaaa", "#aa0000", "#aa00aa", "#aa5500", "#aaaaaa", "#555555", "#5555ff", "#55ff55", "#55ffff", "#ff5555", "#ff55ff", "#ffff55", "#ffffff"];

const GRAYS = [0, 5, 8, 11, 14, 17, 20, 24, 28, 32, 36, 40, 45, 50, 56, 63];
// Five levels from low to high for each intensity / saturation block.
const RAMPS = [
  [0, 16, 31, 47, 63], [31, 39, 47, 55, 63], [45, 49, 54, 58, 63],
  [0, 7, 14, 21, 28], [14, 17, 21, 24, 28], [20, 22, 24, 26, 28],
  [0, 4, 8, 12, 16], [8, 10, 12, 14, 16], [11, 12, 13, 15, 16],
];

export const VGA: [number, number, number][] = (() => {
  const six = (v: number) => Math.round((v * 255) / 63);
  const out: [number, number, number][] = TEXT_COLORS.map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) as [number, number, number]);
  for (const g of GRAYS) out.push([six(g), six(g), six(g)]);
  for (const r of RAMPS) {
    const [lo, hi] = [r[0], r[4]];
    for (let h = 0; h < 24; h++) {
      const k = h % 4;
      const up = r[k];
      const down = r[4 - k];
      const c = [
        [up, lo, hi], // blue to magenta
        [hi, lo, down], // magenta to red
        [hi, up, lo], // red to yellow
        [down, hi, lo], // yellow to green
        [lo, hi, up], // green to cyan
        [lo, down, hi], // cyan to blue
      ][Math.floor(h / 4)];
      out.push(c.map(six) as [number, number, number]);
    }
  }
  while (out.length < 256) out.push([0, 0, 0]);
  return out;
})();
export const vgaCss = (i: number) => `rgb(${VGA[i & 255].join(",")})`;
