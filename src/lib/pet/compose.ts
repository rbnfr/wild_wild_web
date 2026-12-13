import {
  ACCESSORIES,
  ACCESSORY_COLOURS,
  ACCESSORY_KINDS,
  type Accessory,
} from "./accessories";
import { drawPet } from "./art";
import { palette, tint } from "./art/pixels";
import { BREEDS, type Breed, type BreedId } from "./breeds";
import {
  ANIMATIONS,
  ANIMATION_NAMES,
  SPRITE_SIZE,
  type AnimationName,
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
 * Indices 1–7 are the breed's palette slots, followed by detail, shading and accessory colours.
 */
export interface ComposedFrame {
  readonly size: number;
  readonly pixels: Uint8Array;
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

export function composeFrame(
  options: SpriteOptions,
  animation: AnimationName,
  frame: number,
): ComposedFrame {
  return drawPet(
    resolveBreed(options),
    options.stage,
    animation,
    frame,
    normaliseAccessories(options.accessories),
  );
}

export function frameColours(options: SpriteOptions) {
  const colours = palette(resolveBreed(options));
  for (const item of normaliseAccessories(options.accessories)) {
    const { main, dark } = ACCESSORY_COLOURS[item.colour];
    colours.push(main, dark, tint(main, "#ffffff", 0.48));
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
  const frameSize = SPRITE_SIZE[options.stage];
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
        rgba[at] = colour[0];
        rgba[at + 1] = colour[1];
        rgba[at + 2] = colour[2];
        rgba[at + 3] = 255;
      });
    }
  });
  return { frameSize, width, height, rgba };
}
