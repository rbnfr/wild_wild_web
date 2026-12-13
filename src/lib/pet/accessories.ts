import type { PartArt } from "./art/types";
import type { Stage } from "./types";

export const ACCESSORY_KINDS = [
  "collar",
  "bandana",
  "bow",
  "hat",
  "glasses",
] as const;
export type AccessoryKind = (typeof ACCESSORY_KINDS)[number];

/** Where an accessory is worn; a pet wears at most one per place. */
export type AccessoryPlace = "neck" | "head" | "face";

export const ACCESSORY_COLOURS = {
  red: { main: "#d93a3a", dark: "#9c2228", es: "Rojo", en: "Red" },
  blue: { main: "#1a64c6", dark: "#0c3a7a", es: "Azul", en: "Blue" },
  green: { main: "#3aa35a", dark: "#22703a", es: "Verde", en: "Green" },
  yellow: { main: "#f2c230", dark: "#b8861a", es: "Amarillo", en: "Yellow" },
  pink: { main: "#f07aa8", dark: "#b8487a", es: "Rosa", en: "Pink" },
  purple: { main: "#8a5cd0", dark: "#5a3596", es: "Morado", en: "Purple" },
  black: { main: "#2c3038", dark: "#15181d", es: "Negro", en: "Black" },
} as const;
export type AccessoryColour = keyof typeof ACCESSORY_COLOURS;
export const ACCESSORY_COLOUR_NAMES = Object.keys(
  ACCESSORY_COLOURS,
) as AccessoryColour[];

export interface Accessory {
  readonly kind: AccessoryKind;
  readonly colour: AccessoryColour;
}

/** Fixed colours an accessory grid may use besides its own. */
export const ACCESSORY_INK = {
  outline: "#1b2230",
  light: "#ffffff",
  glass: "#bfe0ff",
} as const;

/**
 * Accessory art. Each grid uses: `o` outline, `a` main colour, `d` darker
 * main colour, `w` white, `g` glass. The anchor pixel lands on the head
 * point named by `point`, so accessories follow the head in every frame.
 */
interface AccessoryArt {
  readonly place: AccessoryPlace;
  readonly point: "neck" | "crown" | "eye";
  readonly names: { readonly es: string; readonly en: string };
  readonly art: Record<Stage, PartArt>;
}

export const ACCESSORIES: Record<AccessoryKind, AccessoryArt> = {
  collar: {
    place: "neck",
    point: "neck",
    names: { es: "Collar", en: "Collar" },
    art: {
      young: { grid: ["ad.", "add", ".dw"], anchor: { x: 0, y: 0 } },
      adult: {
        grid: ["aa...", "dada.", "..daa", "...dw"],
        anchor: { x: 0, y: 0 },
      },
    },
  },
  bandana: {
    place: "neck",
    point: "neck",
    names: { es: "Pañuelo", en: "Bandana" },
    art: {
      young: {
        grid: ["oaao", ".ada", ".oao", "..o."],
        anchor: { x: 0, y: 0 },
      },
      adult: {
        grid: ["oaaao.", ".aawao", ".oaaad", "..oaad", "...oao", "....o."],
        anchor: { x: 0, y: 0 },
      },
    },
  },
  bow: {
    place: "head",
    point: "crown",
    names: { es: "Lazo", en: "Bow" },
    art: {
      young: { grid: ["o.o", "ada", "o.o"], anchor: { x: 1, y: 2 } },
      adult: {
        grid: [".o.o.", "oaoao", "oadao", "oaoao", ".o.o."],
        anchor: { x: 2, y: 3 },
      },
    },
  },
  hat: {
    place: "head",
    point: "crown",
    names: { es: "Sombrero", en: "Hat" },
    art: {
      young: {
        grid: [".ooo.", ".aaa.", "odddo", "ooooo"],
        anchor: { x: 2, y: 3 },
      },
      adult: {
        grid: ["..ooo..", ".oaaao.", ".oaaao.", ".odddo.", "ooooooo"],
        anchor: { x: 3, y: 4 },
      },
    },
  },
  glasses: {
    place: "face",
    point: "eye",
    names: { es: "Gafas", en: "Glasses" },
    art: {
      young: { grid: ["ooo", "agg"], anchor: { x: 1, y: 1 } },
      adult: {
        grid: ["oooo", "aggo", "aggo", "oooo"],
        anchor: { x: 1, y: 1 },
      },
    },
  },
};

export const isAccessoryKind = (value: unknown): value is AccessoryKind =>
  typeof value === "string" && Object.hasOwn(ACCESSORIES, value);

export const isAccessoryColour = (value: unknown): value is AccessoryColour =>
  typeof value === "string" && Object.hasOwn(ACCESSORY_COLOURS, value);
