export const SPECIES = ["dog", "cat"] as const;
export type Species = (typeof SPECIES)[number];

/** Growth stage: a puppy or kitten (16×16 sprite) or an adult (24×24). */
export const STAGES = ["young", "adult"] as const;
export type Stage = (typeof STAGES)[number];

/** Frames per animation, in the order they appear on a sprite sheet row. */
export const ANIMATIONS = {
  idle: 2,
  walk: 4,
  sit: 1,
  eat: 2,
  play: 2,
  sleep: 1,
  sad: 1,
} as const;
export type AnimationName = keyof typeof ANIMATIONS;
export const ANIMATION_NAMES = Object.keys(ANIMATIONS) as AnimationName[];

/** Suggested time on screen for each frame, in milliseconds. */
export const FRAME_DURATIONS: Record<AnimationName, readonly number[]> = {
  idle: [1400, 160],
  walk: [140, 140, 140, 140],
  sit: [1000],
  eat: [260, 260],
  play: [320, 260],
  sleep: [1000],
  sad: [1000],
};

/** Sprite side, in art pixels. */
export const SPRITE_SIZE: Record<Stage, number> = { young: 16, adult: 24 };

/**
 * Palette slots a breed fills in. Index 0 is always transparent; sprite art
 * never names a colour, only a slot, so one drawing serves every breed.
 */
export const PALETTE_SLOTS = [
  "transparent",
  "outline",
  "base",
  "secondary",
  "accent",
  "eyes",
  "nose",
  "tongue",
] as const;
export type PaletteSlot = (typeof PALETTE_SLOTS)[number];
export type ColourSlot = Exclude<PaletteSlot, "transparent">;
export type BreedPalette = Record<ColourSlot, string>;

export type EarType = "floppy" | "erect" | "large";
export type TailType = "straight" | "curled" | "bushy";
export type CoatPattern = "solid" | "points" | "tabby" | "spotted" | "bicolour";
export type Build = "normal" | "lean";
export type Face = "normal" | "flat";

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** An ASCII drawing, one string per row; see `REGION_CODES`. */
export type Grid = readonly string[];
