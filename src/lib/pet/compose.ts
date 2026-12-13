import {
  ACCESSORIES,
  ACCESSORY_COLOURS,
  ACCESSORY_INK,
  ACCESSORY_KINDS,
  type Accessory,
} from "./accessories";
import { ART } from "./art";
import type { FaceVariant, FrameArt, HeadArt, PartArt } from "./art/types";
import { BREEDS, type Breed, type BreedId } from "./breeds";
import { isCoatRegion, type CoatRegion } from "./regions";
import {
  ANIMATION_NAMES,
  ANIMATIONS,
  PALETTE_SLOTS,
  type AnimationName,
  type CoatPattern,
  type ColourSlot,
  type Grid,
  type PaletteSlot,
  type Species,
  type Stage,
} from "./types";

export interface SpriteOptions {
  readonly species: Species;
  readonly breed: BreedId;
  readonly stage: Stage;
  readonly accessories?: readonly Accessory[];
}

/**
 * A frame as colour indices into `colours`; index 0 is transparent.
 * Indices 1–7 are the breed's palette slots, the rest accessory colours.
 */
export interface ComposedFrame {
  readonly size: number;
  readonly pixels: Uint8Array;
}

const SLOT_INDEX = Object.fromEntries(
  PALETTE_SLOTS.map((slot, index) => [slot, index]),
) as Record<PaletteSlot, number>;

const ACCESSORY_CODE_INDEX = { o: 8, w: 9, g: 10 } as const;
/** First index used for an accessory's own colours (main, dark). */
const FIRST_ACCESSORY_COLOUR = 11;

const PATTERN_MARKINGS: Record<
  CoatPattern,
  Partial<Record<CoatRegion, ColourSlot>>
> = {
  solid: {},
  bicolour: {
    m: "secondary",
    f: "secondary",
    c: "secondary",
    u: "secondary",
    l: "secondary",
    y: "secondary",
  },
  points: {
    m: "secondary",
    r: "secondary",
    p: "secondary",
    l: "secondary",
    x: "secondary",
    y: "secondary",
  },
  tabby: { c: "accent", u: "accent", m: "accent", y: "secondary" },
  spotted: { c: "accent", u: "accent", m: "accent", y: "secondary" },
};

type PartKind = "body" | "head" | "ear" | "tail";

/** Stripes and spots, in the part's own coordinates so they move with it. */
function markedBy(
  pattern: CoatPattern,
  region: CoatRegion,
  kind: PartKind,
  x: number,
  y: number,
): boolean {
  if (pattern === "tabby") {
    if (kind === "tail") return x % 2 === 0;
    if (kind === "head") return region === "h" && y <= 2 && x % 2 === 1;
    if (region === "l") return y % 2 === 0;
    if (region === "s" || region === "b") return (x + (y >> 2)) % 3 === 0;
    return false;
  }
  if (pattern === "spotted") {
    if (kind === "tail") return x % 3 === 0;
    if (kind === "head") return region === "h" && y <= 2 && x % 2 === 0;
    if (region === "s" || region === "b" || region === "l") {
      const shift = Math.floor(y / 2) % 2 === 0 ? 0 : 2;
      return y % 2 === 0 && (x + shift) % 4 < 2;
    }
    return false;
  }
  return false;
}

function coatSlot(
  breed: Breed,
  region: CoatRegion,
  kind: PartKind,
  x: number,
  y: number,
): ColourSlot {
  const marked =
    breed.markings?.[region] ??
    PATTERN_MARKINGS[breed.pattern][region] ??
    (region === "p" && breed.species === "cat" ? "tongue" : undefined);
  if (marked) return marked;
  return markedBy(breed.pattern, region, kind, x, y) ? "secondary" : "base";
}

/** A frame being drawn: colour index and art region for every pixel. */
class Canvas {
  readonly pixels: Uint8Array;
  readonly regions: string[];
  readonly size: number;
  constructor(size: number) {
    this.size = size;
    this.pixels = new Uint8Array(size * size);
    this.regions = Array<string>(size * size).fill(".");
  }
  inside(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < this.size && y < this.size;
  }
  region(x: number, y: number): string {
    return this.inside(x, y) ? (this.regions[y * this.size + x] ?? ".") : ".";
  }
  set(x: number, y: number, index: number, region: string): void {
    if (!this.inside(x, y)) return;
    this.pixels[y * this.size + x] = index;
    this.regions[y * this.size + x] = region;
  }
  get(x: number, y: number): number {
    return this.inside(x, y) ? (this.pixels[y * this.size + x] ?? 0) : 0;
  }
}

function stamp(
  canvas: Canvas,
  breed: Breed,
  grid: Grid,
  left: number,
  top: number,
  kind: PartKind,
  coatOrigin = { x: left, y: top },
): void {
  grid.forEach((row, y) => {
    [...row].forEach((code, x) => {
      if (code === "." || code === "T") return;
      let slot: PaletteSlot;
      if (isCoatRegion(code))
        slot = coatSlot(
          breed,
          code,
          kind,
          left + x - coatOrigin.x,
          top + y - coatOrigin.y,
        );
      else if (code === "e") slot = "eyes";
      else if (code === "n") slot = "nose";
      else if (code === "t") slot = "tongue";
      else slot = "outline";
      canvas.set(left + x, top + y, SLOT_INDEX[slot], code);
    });
  });
}

const placePart = (
  canvas: Canvas,
  breed: Breed,
  part: PartArt,
  at: { x: number; y: number },
  kind: PartKind,
) =>
  stamp(
    canvas,
    breed,
    part.grid,
    at.x - part.anchor.x,
    at.y - part.anchor.y,
    kind,
  );

/** Sighthound tuck-up: the belly line moves up into the `u` row. */
function leanBody(grid: Grid): Grid {
  return grid.map((row, y) =>
    [...row]
      .map((code, x) => {
        if (code === "u") return "o";
        if (code === "o" && grid[y - 1]?.[x] === "u") return ".";
        return code;
      })
      .join(""),
  );
}

function faceGrid(head: HeadArt, face: FaceVariant, flat: boolean): Grid {
  const open = face === "tongue";
  let grid: Grid = head.grid.map((row, y) =>
    [...row]
      .map((code, x) => {
        if (code === "J") return open ? "t" : "o";
        if (code === "T") return open ? "t" : ".";
        if (code === "e" && face === "blink") return "o";
        if (face === "sad" && y === head.eye.y - 1 && x === head.eye.x + 1)
          return "o";
        return code;
      })
      .join(""),
  );
  if (flat) grid = flattenMuzzle(grid);
  return grid;
}

/** Pulls the muzzle in by one pixel: the nose column moves left. */
function flattenMuzzle(grid: Grid): Grid {
  return grid.map((row) => {
    const chars = [...row];
    let last = chars.length - 1;
    while (last >= 0 && chars[last] === ".") last--;
    if (last < 1) return row;
    const tip = chars[last];
    if (chars[last - 1] === "m" || chars[last - 1] === "n") {
      chars[last - 1] = tip === "n" ? "n" : (tip ?? ".");
      chars[last] = ".";
    }
    return chars.join("");
  });
}

const FUR_REGIONS = new Set(["h", "c", "u", "b", "s", "x", "y", "r", "f"]);

/** Long coats: every other pixel along lower and back edges pokes out. */
function addTufts(canvas: Canvas): void {
  const { size } = canvas;
  const outline = SLOT_INDEX.outline;
  const moves: Array<[number, number, number, string]> = [];
  for (let y = 1; y < size - 3; y++) {
    for (let x = 0; x < size; x++) {
      if (canvas.region(x, y) !== "o") continue;
      const above = canvas.region(x, y - 1);
      if (
        (x + y) % 2 === 0 &&
        canvas.region(x, y + 1) === "." &&
        FUR_REGIONS.has(above)
      ) {
        moves.push([x, y, canvas.get(x, y - 1), above]);
        moves.push([x, y + 1, outline, "o"]);
        continue;
      }
      const right = canvas.region(x + 1, y);
      if (
        y % 2 === 0 &&
        canvas.region(x - 1, y) === "." &&
        FUR_REGIONS.has(right)
      ) {
        moves.push([x, y, canvas.get(x + 1, y), right]);
        moves.push([x - 1, y, outline, "o"]);
      }
    }
  }
  for (const [x, y, index, region] of moves) canvas.set(x, y, index, region);
}

function placeAccessory(
  canvas: Canvas,
  accessory: Accessory,
  stage: Stage,
  head: HeadArt,
  headAt: { x: number; y: number },
  colourIndex: number,
): void {
  const art = ACCESSORIES[accessory.kind];
  const part = art.art[stage];
  const point = head[art.point];
  const left = headAt.x + point.x - part.anchor.x;
  const top = headAt.y + point.y - part.anchor.y;
  part.grid.forEach((row, y) =>
    [...row].forEach((code, x) => {
      if (code === ".") return;
      const index =
        code === "a"
          ? colourIndex
          : code === "d"
            ? colourIndex + 1
            : ACCESSORY_CODE_INDEX[code as keyof typeof ACCESSORY_CODE_INDEX];
      canvas.set(left + x, top + y, index, "accessory");
    }),
  );
}

/** One accessory per place, in a fixed drawing order. */
export function normaliseAccessories(
  accessories: readonly Accessory[] = [],
): Accessory[] {
  const byPlace = new Map<string, Accessory>();
  for (const accessory of accessories)
    byPlace.set(ACCESSORIES[accessory.kind].place, accessory);
  return [...byPlace.values()].sort(
    (a, b) => ACCESSORY_KINDS.indexOf(a.kind) - ACCESSORY_KINDS.indexOf(b.kind),
  );
}

export function resolveBreed(options: SpriteOptions): Breed {
  const breed = BREEDS[options.breed];
  if (!breed) throw new Error(`Unknown breed: ${options.breed}`);
  if (breed.species !== options.species)
    throw new Error(`${breed.id} is not a ${options.species}`);
  return breed;
}

export function frameArt(
  species: Species,
  stage: Stage,
  animation: AnimationName,
  frame: number,
): FrameArt {
  const frames = ART[species][stage].frames[animation];
  const art = frames[frame];
  if (!art) throw new Error(`No frame ${frame} in ${animation}`);
  return art;
}

export function composeFrame(
  options: SpriteOptions,
  animation: AnimationName,
  frame: number,
): ComposedFrame {
  const breed = resolveBreed(options);
  const body = ART[breed.species][options.stage];
  const art = frameArt(breed.species, options.stage, animation, frame);
  const canvas = new Canvas(body.size);

  const tailPose =
    breed.carriage?.tail && art.tail.pose !== "rest"
      ? breed.carriage.tail
      : art.tail.pose;
  const earPose = breed.carriage?.ears ?? art.ears;
  const tail = body.tails[breed.tail][tailPose];
  placePart(canvas, breed, tail, art.tail.at, "tail");
  const bodyGrid = breed.build === "lean" ? leanBody(art.body) : art.body;
  stamp(canvas, breed, bodyGrid, 0, 0, "body");
  const ears = body.ears[breed.ears];
  if (!ears) throw new Error(`${breed.species} has no ${breed.ears} ears`);
  const earAt = (point: { x: number; y: number }) => ({
    x: art.head.x + point.x,
    y: art.head.y + point.y,
  });
  if (body.head.farEar)
    placePart(canvas, breed, ears[earPose], earAt(body.head.farEar), "ear");
  stamp(
    canvas,
    breed,
    faceGrid(body.head, art.face, breed.face === "flat"),
    art.head.x,
    art.head.y,
    "head",
  );
  placePart(canvas, breed, ears[earPose], earAt(body.head.ear), "ear");
  if (breed.longFur) addTufts(canvas);

  normaliseAccessories(options.accessories).forEach((accessory, i) =>
    placeAccessory(
      canvas,
      accessory,
      options.stage,
      body.head,
      art.head,
      FIRST_ACCESSORY_COLOUR + i * 2,
    ),
  );
  return { size: body.size, pixels: canvas.pixels };
}

/** Colour table for `ComposedFrame.pixels`, as `#rrggbb` strings. */
export function frameColours(options: SpriteOptions): string[] {
  const breed = resolveBreed(options);
  const colours: string[] = [
    "transparent",
    ...PALETTE_SLOTS.slice(1).map((slot) => breed.palette[slot as ColourSlot]),
    ACCESSORY_INK.outline,
    ACCESSORY_INK.light,
    ACCESSORY_INK.glass,
  ];
  for (const accessory of normaliseAccessories(options.accessories)) {
    const colour = ACCESSORY_COLOURS[accessory.colour];
    colours.push(colour.main, colour.dark);
  }
  return colours;
}

/** Layout of a sprite sheet: one row per animation, one column per frame. */
export const SHEET_COLUMNS = Math.max(...Object.values(ANIMATIONS));
export const SHEET_ROWS = ANIMATION_NAMES;

export interface ComposedSheet {
  readonly frameSize: number;
  readonly width: number;
  readonly height: number;
  /** RGBA, row-major, `width × height × 4` bytes. */
  readonly rgba: Uint8ClampedArray;
}

function hexToRgb(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

export function composeSheet(options: SpriteOptions): ComposedSheet {
  const breed = resolveBreed(options);
  const frameSize = ART[breed.species][options.stage].size;
  const width = frameSize * SHEET_COLUMNS;
  const height = frameSize * SHEET_ROWS.length;
  const rgba = new Uint8ClampedArray(width * height * 4);
  const colours = frameColours(options).map((c, i) =>
    i === 0 ? null : hexToRgb(c),
  );
  SHEET_ROWS.forEach((animation, row) => {
    for (let column = 0; column < ANIMATIONS[animation]; column++) {
      const { pixels } = composeFrame(options, animation, column);
      pixels.forEach((index, i) => {
        const colour = colours[index];
        if (!colour) return;
        const x = column * frameSize + (i % frameSize);
        const y = row * frameSize + Math.floor(i / frameSize);
        const at = (y * width + x) * 4;
        rgba.set([colour[0], colour[1], colour[2], 255], at);
      });
    }
  });
  return { frameSize, width, height, rgba };
}
