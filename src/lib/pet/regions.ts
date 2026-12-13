/**
 * Characters used in the sprite grids. Art names body regions, not colours:
 * a breed's coat pattern decides which palette slot each region takes, so
 * the same drawing becomes a black-and-white collie or a tan beagle.
 */
export const COAT_REGIONS = {
  h: "head",
  m: "muzzle",
  f: "blaze",
  c: "chest",
  u: "belly",
  s: "saddle",
  b: "body",
  l: "leg",
  r: "ear",
  p: "innerEar",
  x: "tail",
  y: "tailTip",
} as const;
export type CoatRegion = keyof typeof COAT_REGIONS;

export const FIXED_REGIONS = {
  ".": "empty",
  o: "outline",
  e: "eye",
  n: "nose",
  t: "tongue",
  /** Outline while the mouth is closed, tongue while it is open. */
  J: "jaw",
  /** Empty while the mouth is closed, tongue while it is open. */
  T: "tongueOut",
} as const;

export type RegionCode = CoatRegion | keyof typeof FIXED_REGIONS;

export const REGION_CODES: ReadonlySet<string> = new Set([
  ...Object.keys(COAT_REGIONS),
  ...Object.keys(FIXED_REGIONS),
]);

export const isCoatRegion = (code: string): code is CoatRegion =>
  code in COAT_REGIONS;

/** Characters an accessory grid may use; see accessories.ts. */
export const ACCESSORY_CODES: ReadonlySet<string> = new Set([
  ".",
  "o",
  "a",
  "d",
  "w",
  "g",
]);
