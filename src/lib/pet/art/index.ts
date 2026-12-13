import type { Species, Stage } from "../types";
import { catAdult, catYoung } from "./cat";
import { dogAdult, dogYoung } from "./dog";
import type { BodyArt } from "./types";

/** Every drawing, by species and growth stage. */
export const ART: Record<Species, Record<Stage, BodyArt>> = {
  dog: { young: dogYoung, adult: dogAdult },
  cat: { young: catYoung, adult: catAdult },
};
