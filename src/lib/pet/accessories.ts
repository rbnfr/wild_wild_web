export const ACCESSORY_KINDS = [
  "collar",
  "bandana",
  "scarf",
  "bowtie",
  "bow",
  "hat",
  "crown",
  "flower",
  "beanie",
  "glasses",
  "shades",
  "monocle",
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
  mint: { main: "#49cbb9", dark: "#177e82", es: "Menta", en: "Mint" },
  orange: { main: "#fe893e", dark: "#ba4928", es: "Naranja", en: "Orange" },
  ivory: { main: "#fff1ca", dark: "#c68e58", es: "Marfil", en: "Ivory" },
} as const;
export type AccessoryColour = keyof typeof ACCESSORY_COLOURS;
export const ACCESSORY_COLOUR_NAMES = Object.keys(
  ACCESSORY_COLOURS,
) as AccessoryColour[];

export interface Accessory {
  readonly kind: AccessoryKind;
  readonly colour: AccessoryColour;
}

/** Each grid is relative to the centre of the head, at eye level.
 * a/d/h are fabric, shadow and highlight. o ink, w shine, g gold, b lens.
 * Both stages share the same eye spacing and accessory anchors. */
interface AccessoryArt {
  place: AccessoryPlace;
  names: { es: string; en: string };
  x: number;
  y: number;
  grid: readonly string[];
}

function piece(
  place: AccessoryPlace,
  es: string,
  en: string,
  x: number,
  y: number,
  grid: string[],
): AccessoryArt {
  return { place, names: { es, en }, x, y, grid };
}

export const ACCESSORIES: Record<AccessoryKind, AccessoryArt> = {
  collar: piece("neck", "Collar", "Collar", -10, 7, [
    "oo.................oo",
    "oaoo.............ooao",
    "odhaoooooooooooooaado",
    ".oodaaahhhhhaaaaaddo.",
    "...oooddddooooodooo..",
    "......oooogwggooo....",
    "..........oggo.......",
    "...........oo........",
  ]),
  bandana: piece("neck", "Pañuelo", "Bandana", -11, 7, [
    "oo.................oo",
    "oaooo...........oooao",
    "odhaaaooooooooooaaado",
    ".oaddaaaaahhhhhaaddo.",
    "..ooadddaaaaaaadado..",
    "....ooaaddddaawado...",
    "......oaawaawaado....",
    ".......oaaaaaado.....",
    "........oaawado......",
    ".........oaado.......",
    "..........odo........",
    "...........o.........",
  ]),
  scarf: piece("neck", "Bufanda", "Scarf", -11, 7, [
    ".oo................oo",
    "oahoooo........oooohdo",
    "ohhaaaaoooooooohaaaado",
    "oaaaahaaahhaaaaahaaddo",
    ".odddaaaahhaaaaaddddo.",
    "..oaaoodddddddddoooo..",
    "..ohadoooooooooo......",
    ".oaaado...............",
    ".ohhhho...............",
    "oaaddo................",
    "oddddo................",
    "o.o.o.................",
  ]),
  bowtie: piece("neck", "Pajarita", "Bow tie", -7, 9, [
    ".ooo.........ooo.",
    "ohaaoo.....ooaaho",
    "ohaaadooooodaaaho",
    "oaaddoahhadoaddao",
    "oadadoaaaddodadao",
    "odaadoodddooaaado",
    "odadoo.ooo.oodado",
    ".ooo.........ooo.",
  ]),
  bow: piece("head", "Lazo", "Bow", -14, -13, [
    ".oooo.......ooo.",
    "ohaaaoo...ooaaho",
    "owhaaadoooaaahho",
    "ohaaddoahhoadaao",
    "oaaaadoaaaoaddao",
    "odaadoodddoaaado",
    ".odoo..ooo.oodo.",
    "..oo.oaado...o..",
    ".....odoao......",
    ".....o..o.......",
  ]),
  hat: piece("head", "Sombrero", "Hat", -10, -17, [
    ".....oooooooooo.....",
    "....ohhaaaaaaaao....",
    "....ohaaaaaaaado....",
    "....ohaaaaaaaado....",
    "....oaaaaaaaaddo....",
    "....odddddggwddo....",
    "..oooggggggggggoo...",
    "oohhaaaaaaaaaaaaddoo",
    "oddddddddddddddddddo",
    ".oooooooooooooooooo.",
  ]),
  crown: piece("head", "Corona", "Crown", -8, -17, [
    "........g........",
    "g......gwg......g",
    "gg......g......gg",
    "ogo....gag....ogo",
    "oggg..ggagg..gggo",
    ".owggggahaggggwo.",
    ".ogggggahagggggo.",
    ".ogadaagggaaadago.",
    ".ogggggggggggggo.",
    ".ooooooooooooooo.",
  ]),
  flower: piece("head", "Flor", "Flower", -13, -13, [
    "....ooo....",
    "...ohaho...",
    ".ooohahooo.",
    "ohhaaadaaao",
    "oaaagggaado",
    ".odogwgodo.",
    ".oaagggadoo",
    "ohaaddaaao.",
    "oaadoohado.",
    ".ooo..ooo..",
  ]),
  beanie: piece("head", "Gorro de lana", "Beanie", -11, -18, [
    ".........ooo.........",
    "........owwwo........",
    "........owhho........",
    "......ooohhhooo......",
    "....oohaaaaaaadoo....",
    "...ohaahaahaahaado...",
    "..ohaaahaahaahaaado..",
    ".ohadaadaadaadaadado.",
    "ohoooooooooooooooohao",
    "oahhahhahhahhahhahhdo",
    "oaaadaadaadaadaadaddo",
    ".odddddddddddddddddo.",
    "..ooooooooooooooooo..",
  ]),
  glasses: piece("face", "Gafas", "Glasses", -10, -3, [
    "...oooooo....oooooo...",
    "..ohaaahao..ohaaahao..",
    ".oaw....daooaw....dao.",
    "oaow....oaaaow....oaoo",
    "odo.....odddo.....odo.",
    ".oa.....ao..oa....ao..",
    "..oa...ao....oa..ao...",
    "...odddo......oddo....",
  ]),
  shades: piece("face", "Gafas de sol", "Sunglasses", -10, -3, [
    ".oooooooooooooooooooo.",
    "ohhhhaaaaaaaaaaaaaaado",
    "oabbwwbbbaaaabbwwbbado",
    ".obwwbbbbo..obwwbbbo..",
    ".owwbbbbbo..owwbbbbo..",
    "..obbbbbo....obbbbo...",
    "...odddo......oddo....",
  ]),
  monocle: piece("face", "Monóculo", "Monocle", -9, -4, [
    "..oggggo..",
    ".ogahhago.",
    "ogw.....go",
    "ga.w....ag",
    "ga......ag",
    "gd......dg",
    "og......go",
    ".ogddddgo.",
    "g.oggggo..",
    ".g........",
    "g.........",
    ".g........",
    "..g.......",
    "...g......",
  ]),
};

export const isAccessoryKind = (value: unknown): value is AccessoryKind =>
  typeof value === "string" && Object.hasOwn(ACCESSORIES, value);

export const isAccessoryColour = (value: unknown): value is AccessoryColour =>
  typeof value === "string" && Object.hasOwn(ACCESSORY_COLOURS, value);
