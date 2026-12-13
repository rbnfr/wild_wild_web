export const SPECIES = ["dog", "cat"] as const;
export type Species = (typeof SPECIES)[number];

/** Growth stage: a puppy or kitten or an adult. */
export const STAGES = ["young", "adult"] as const;
export type Stage = (typeof STAGES)[number];

/** Durations also define the frame count and order of each sheet row. */
export const FRAME_DURATIONS = {
  idle: [650, 320, 350, 120, 380, 480, 350, 140],
  walk: [90, 80, 85, 85, 90, 80, 85, 85],
  sit: [550, 300, 250, 110, 400, 320],
  eat: [220, 140, 170, 170, 200, 160, 120, 120],
  play: [140, 120, 120, 120, 160, 120, 120, 160],
  sleep: [450, 380, 450, 460, 410, 460],
  sad: [600, 310, 170, 350, 420, 310],
  cuddle: [200, 150, 180, 200, 230, 180, 180, 180],
  paw: [200, 140, 120, 270, 140, 240, 130, 220],
  jump: [180, 110, 100, 100, 150, 110, 110, 100, 200, 240],
  chase: [220, 150, 140, 150, 150, 140, 160, 150, 150, 220],
  brush: [180, 150, 140, 140, 170, 150, 150, 170],
} as const;
export type AnimationName = keyof typeof FRAME_DURATIONS;
export const ANIMATION_NAMES = Object.keys(FRAME_DURATIONS) as AnimationName[];
export const ANIMATIONS = Object.fromEntries(
  ANIMATION_NAMES.map((name) => [name, FRAME_DURATIONS[name].length]),
) as Record<AnimationName, number>;

/** Sprite side, in art pixels. */
export const SPRITE_SIZE: Record<Stage, number> = { young: 48, adult: 56 };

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
export type Build = "normal" | "lean" | "short";
export type Face = "normal" | "flat";

export type Grid = readonly string[];
