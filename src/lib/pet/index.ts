// Pixel-art pets: breeds, accessories and a canvas sprite renderer.
// Everything is drawn from data in this folder: no images, no network.
export {
  ANIMATIONS,
  ANIMATION_NAMES,
  FRAME_DURATIONS,
  SPECIES,
  SPRITE_SIZE,
  STAGES,
  type AnimationName,
  type Species,
  type Stage,
} from "./types";
export {
  BREEDS,
  BREED_IDS,
  CAT_BREEDS,
  DOG_BREEDS,
  breedsOf,
  isBreedId,
  pixelScale,
  type Breed,
  type BreedId,
  type CatBreedId,
  type DogBreedId,
} from "./breeds";
export {
  ACCESSORIES,
  ACCESSORY_COLOURS,
  ACCESSORY_COLOUR_NAMES,
  ACCESSORY_KINDS,
  isAccessoryColour,
  isAccessoryKind,
  type Accessory,
  type AccessoryColour,
  type AccessoryKind,
  type AccessoryPlace,
} from "./accessories";
export {
  SHEET_COLUMNS,
  SHEET_ROWS,
  composeFrame,
  composeSheet,
  type SpriteOptions,
} from "./compose";
export {
  clearSpriteCache,
  drawFrame,
  drawStill,
  frameAt,
  getSpriteSheet,
  spriteKey,
  type SpriteSheet,
} from "./render";
