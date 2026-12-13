import type { EarPose, TailPose } from "./art/types";
import type { CoatRegion } from "./regions";
import type {
  Build,
  BreedPalette,
  CoatPattern,
  ColourSlot,
  EarType,
  Face,
  Species,
  TailType,
} from "./types";

export const DOG_BREEDS = [
  "labrador",
  "german-shepherd",
  "beagle",
  "border-collie",
  "chihuahua",
  "galgo",
] as const;
export const CAT_BREEDS = [
  "european-shorthair",
  "siamese",
  "persian",
  "maine-coon",
  "bengal",
  "british-shorthair",
] as const;

export type DogBreedId = (typeof DOG_BREEDS)[number];
export type CatBreedId = (typeof CAT_BREEDS)[number];
export type BreedId = DogBreedId | CatBreedId;

export interface Breed {
  readonly id: BreedId;
  readonly species: Species;
  readonly names: { readonly es: string; readonly en: string };
  readonly palette: BreedPalette;
  readonly ears: EarType;
  readonly tail: TailType;
  readonly pattern: CoatPattern;
  /** Adds tufts of fur along the outline. */
  readonly longFur: boolean;
  /**
   * Relative size against a medium breed (1). Sprites keep their pixel grid;
   * use `pixelScale` to turn this into a whole-number drawing scale.
   */
  readonly scale: number;
  /** "lean" tucks the belly up (sighthounds). */
  readonly build: Build;
  /** "flat" shortens the muzzle (brachycephalic cats). */
  readonly face: Face;
  /**
   * How the breed always holds its ears or tail, whatever the animation says:
   * a galgo's folded rose ears and low tail.
   */
  readonly carriage?: { readonly ears?: EarPose; readonly tail?: TailPose };
  /** Regions that take a different slot than the pattern gives them. */
  readonly markings?: Partial<Record<CoatRegion, ColourSlot>>;
}

const pink = "#e57b8c";

export const BREEDS: Record<BreedId, Breed> = {
  labrador: {
    id: "labrador",
    species: "dog",
    names: { es: "Labrador", en: "Labrador" },
    palette: {
      outline: "#5b3a1e",
      base: "#e4b96f",
      secondary: "#f3d9a4",
      accent: "#c99550",
      eyes: "#3b2313",
      nose: "#3a2a22",
      tongue: pink,
    },
    ears: "floppy",
    tail: "straight",
    pattern: "solid",
    longFur: false,
    scale: 1,
    build: "normal",
    face: "normal",
    markings: { m: "secondary", c: "secondary", u: "secondary", r: "accent" },
  },
  "german-shepherd": {
    id: "german-shepherd",
    species: "dog",
    names: { es: "Pastor alemán", en: "German Shepherd" },
    palette: {
      outline: "#16110d",
      base: "#c8843f",
      secondary: "#2a211c",
      accent: "#e2b47a",
      eyes: "#5a3615",
      nose: "#16110d",
      tongue: pink,
    },
    ears: "large",
    tail: "bushy",
    pattern: "bicolour",
    longFur: false,
    scale: 1.1,
    build: "normal",
    face: "normal",
    markings: {
      s: "secondary",
      m: "secondary",
      r: "secondary",
      x: "secondary",
      y: "secondary",
      c: "accent",
      u: "accent",
      l: "accent",
      f: "base",
    },
  },
  beagle: {
    id: "beagle",
    species: "dog",
    names: { es: "Beagle", en: "Beagle" },
    palette: {
      outline: "#3a2414",
      base: "#c98a45",
      secondary: "#f6f1e8",
      accent: "#2b2420",
      eyes: "#3b2313",
      nose: "#2b2420",
      tongue: pink,
    },
    ears: "floppy",
    tail: "straight",
    pattern: "bicolour",
    longFur: false,
    scale: 0.9,
    build: "normal",
    face: "normal",
    markings: { s: "accent", x: "accent" },
  },
  "border-collie": {
    id: "border-collie",
    species: "dog",
    names: { es: "Border collie", en: "Border Collie" },
    palette: {
      outline: "#08080b",
      base: "#26262e",
      secondary: "#f4f3ef",
      accent: "#4a4a55",
      eyes: "#8a5a2b",
      nose: "#08080b",
      tongue: pink,
    },
    ears: "floppy",
    tail: "bushy",
    pattern: "bicolour",
    longFur: true,
    scale: 1,
    build: "normal",
    face: "normal",
  },
  chihuahua: {
    id: "chihuahua",
    species: "dog",
    names: { es: "Chihuahua", en: "Chihuahua" },
    palette: {
      outline: "#5a3a22",
      base: "#e0b27a",
      secondary: "#f7e7cf",
      accent: "#c89160",
      eyes: "#24160c",
      nose: "#3a2a22",
      tongue: pink,
    },
    ears: "large",
    tail: "curled",
    pattern: "bicolour",
    longFur: false,
    scale: 0.7,
    build: "normal",
    face: "normal",
    markings: { l: "base", m: "base" },
  },
  galgo: {
    id: "galgo",
    species: "dog",
    names: { es: "Galgo español", en: "Spanish Galgo" },
    palette: {
      outline: "#2e1c10",
      base: "#a8774a",
      secondary: "#5e3f26",
      accent: "#f1e8dc",
      eyes: "#2a1a0e",
      nose: "#2a1a0e",
      tongue: pink,
    },
    ears: "erect",
    tail: "straight",
    pattern: "tabby",
    longFur: false,
    scale: 1.15,
    build: "lean",
    face: "normal",
    carriage: { ears: "back", tail: "down" },
    markings: { m: "base" },
  },
  "european-shorthair": {
    id: "european-shorthair",
    species: "cat",
    names: { es: "Europeo común", en: "European Shorthair" },
    palette: {
      outline: "#2f2318",
      base: "#a8865e",
      secondary: "#4f3b29",
      accent: "#f1e6d2",
      eyes: "#a7b833",
      nose: "#c9776d",
      tongue: pink,
    },
    ears: "erect",
    tail: "straight",
    pattern: "tabby",
    longFur: false,
    scale: 1,
    build: "normal",
    face: "normal",
  },
  siamese: {
    id: "siamese",
    species: "cat",
    names: { es: "Siamés", en: "Siamese" },
    palette: {
      outline: "#2f231b",
      base: "#f1e4cb",
      secondary: "#4a3327",
      accent: "#e3d0b0",
      eyes: "#3d97e0",
      nose: "#2f231b",
      tongue: pink,
    },
    ears: "large",
    tail: "straight",
    pattern: "points",
    longFur: false,
    scale: 0.95,
    build: "lean",
    face: "normal",
  },
  persian: {
    id: "persian",
    species: "cat",
    names: { es: "Persa", en: "Persian" },
    palette: {
      outline: "#6e5d4e",
      base: "#f8f3ea",
      secondary: "#e2d6c4",
      accent: "#efe6d8",
      eyes: "#d9802a",
      nose: "#e0909b",
      tongue: pink,
    },
    ears: "erect",
    tail: "bushy",
    pattern: "solid",
    longFur: true,
    scale: 1,
    build: "normal",
    face: "flat",
  },
  "maine-coon": {
    id: "maine-coon",
    species: "cat",
    names: { es: "Maine coon", en: "Maine Coon" },
    palette: {
      outline: "#24180f",
      base: "#8e6843",
      secondary: "#3b2a1b",
      accent: "#ecdcc3",
      eyes: "#cfa62a",
      nose: "#a4675a",
      tongue: pink,
    },
    ears: "large",
    tail: "bushy",
    pattern: "tabby",
    longFur: true,
    scale: 1.25,
    build: "normal",
    face: "normal",
  },
  bengal: {
    id: "bengal",
    species: "cat",
    names: { es: "Bengalí", en: "Bengal" },
    palette: {
      outline: "#2c1a0d",
      base: "#dfa452",
      secondary: "#4a2d17",
      accent: "#f7e8c9",
      eyes: "#7fb437",
      nose: "#b8685b",
      tongue: pink,
    },
    ears: "erect",
    tail: "straight",
    pattern: "spotted",
    longFur: false,
    scale: 1.05,
    build: "normal",
    face: "normal",
  },
  "british-shorthair": {
    id: "british-shorthair",
    species: "cat",
    names: { es: "British shorthair", en: "British Shorthair" },
    palette: {
      outline: "#353c47",
      base: "#8d97a6",
      secondary: "#7a8494",
      accent: "#a3adbb",
      eyes: "#e8892b",
      nose: "#59616e",
      tongue: pink,
    },
    ears: "erect",
    tail: "straight",
    pattern: "solid",
    longFur: false,
    scale: 1.1,
    build: "normal",
    face: "normal",
  },
};

export const BREED_IDS = Object.keys(BREEDS) as BreedId[];

export const breedsOf = (species: Species): Breed[] =>
  BREED_IDS.map((id) => BREEDS[id]).filter((b) => b.species === species);

export const isBreedId = (value: unknown): value is BreedId =>
  typeof value === "string" && Object.hasOwn(BREEDS, value);

/** Whole-number drawing scale for a breed, from the scale used for a medium one. */
export const pixelScale = (breed: Breed, base: number): number =>
  Math.max(1, Math.round(base * breed.scale));
