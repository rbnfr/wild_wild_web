// The pet as /api/pet returns it (see api/lib/pet.php), and small helpers
// shared by the pet page and the walker.
import type { Accessory, AccessoryKind, AccessoryPlace } from "./accessories";
import { ACCESSORIES, ACCESSORY_KINDS } from "./accessories";
import type { BreedId } from "./breeds";
import type { Species, Stage } from "./types";

export const CARE_ACTIONS = ["feed", "play", "pet", "rest"] as const;
export type CareAction = (typeof CARE_ACTIONS)[number];
export type Mood = "happy" | "content" | "sad";
export const STAT_NAMES = ["satiety", "happiness", "energy"] as const;
export type StatName = (typeof STAT_NAMES)[number];

export type ApiPet = {
  species: Species;
  breed: BreedId;
  name: string;
  stage: Stage;
  bornAt: number;
  adultAt: number | null;
  stats: Record<StatName, number>;
  mood: Mood;
  growth: { points: number; adultAt: number; today: number; dailyMax: number };
  /** Seconds until each action can be done again, as of the response. */
  cooldowns: Record<CareAction, number>;
  accessories: Accessory[];
  walkHidden: boolean;
};

export const PET_NAME_MAX = 24;
export const ACCESSORY_PLACES = ["neck", "head", "face"] as const;

/** The accessory kinds worn in a place, e.g. neck: collar and bandana. */
export const kindsFor = (place: AccessoryPlace): AccessoryKind[] =>
  ACCESSORY_KINDS.filter((kind) => ACCESSORIES[kind].place === place);

/** Fills "{name}"-style placeholders. */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );

/** A short wait such as "45 min" or "2 h 5 min". */
export function formatWait(seconds: number): string {
  const minutes = Math.max(1, Math.ceil(seconds / 60));
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}

// The walker and the pet page tell each other about changes (a new name,
// accessories, the walk switched off) without another request.
const EVENT = "pet-change";
export const announcePet = (pet: ApiPet | null) =>
  window.dispatchEvent(new CustomEvent<ApiPet | null>(EVENT, { detail: pet }));
export function onPetChange(listener: (pet: ApiPet | null) => void) {
  const handler = (event: Event) =>
    listener((event as CustomEvent<ApiPet | null>).detail);
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}
