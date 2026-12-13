import type { Breed } from "../breeds";
import type { Grid } from "../types";

// Keep indices 1–7 compatible with the original breed palettes.
export const outline = 1,
  base = 2,
  secondary = 3,
  accent = 4,
  iris = 5,
  nose = 6,
  pink = 7;
export const ink = 8,
  white = 9,
  gold = 10,
  blush = 11,
  cherry = 12,
  sky = 13,
  teal = 14,
  cream = 15;
export const fabric = 22;
export const shadow = (colour: number) => colour + 14;
export const light = (colour: number) => colour + 17;

export function tint(hex: string, towards: string, amount: number) {
  let result = "#";
  for (const i of [1, 3, 5]) {
    const a = parseInt(hex.slice(i, i + 2), 16),
      b = parseInt(towards.slice(i, i + 2), 16);
    result += Math.round(a + (b - a) * amount)
      .toString(16)
      .padStart(2, "0");
  }
  return result;
}

export function palette({ palette: p }: Breed) {
  const coat = [p.base, p.secondary, p.accent];
  return [
    "transparent",
    p.outline,
    ...coat,
    p.eyes,
    p.nose,
    p.tongue,
    "#211b30",
    "#fffdf7",
    "#ffbd42",
    "#ffaca1",
    "#cf395b",
    "#79d9ff",
    "#226b9b",
    "#fff2cb",
    ...coat.map((c) => tint(c, "#43243d", 0.24)),
    ...coat.map((c) => tint(c, "#fff4d8", 0.32)),
  ];
}

/** Integer-only drawing. All parts use local coordinates, so markings and
 * the outline move together even on a single step of the walk cycle. */
export class Pixels {
  readonly pixels: Uint8Array;
  constructor(readonly size: number) {
    this.pixels = new Uint8Array(size * size);
  }
  dot(x: number, y: number, c: number) {
    if (x >= 0 && y >= 0 && x < this.size && y < this.size)
      this.pixels[y * this.size + x] = c;
  }
  line(x: number, y: number, length: number, c: number) {
    for (let i = 0; i < length; i++) this.dot(x + i, y, c);
  }
  oval(x: number, y: number, rx: number, ry: number, c: number) {
    for (let j = -ry; j <= ry; j++) {
      const w = Math.floor((rx + 0.45) * Math.sqrt(1 - (j / (ry + 0.45)) ** 2));
      this.line(x - w, y + j, w * 2 + 1, c);
    }
  }
  stamp(x: number, y: number, rows: Grid, colours: Record<string, number>) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = colours[row[i]!];
        if (c) this.dot(x + i, y + j, c);
      }
    });
  }
}
