import type { AnimationName, Stage } from "../types";
import { ANIMATIONS, SPRITE_SIZE } from "../types";
import type { Breed } from "../breeds";

export type Pose = ReturnType<typeof pose>;
export function pose(
  breed: Breed,
  stage: Stage,
  action: AnimationName,
  f: number,
) {
  if (!Number.isInteger(f) || f < 0 || f >= ANIMATIONS[action])
    throw new Error("Invalid sprite frame");
  const adult = stage === "adult";
  const size = SPRITE_SIZE[stage];
  const beat = Math.sin((2 * Math.PI * f) / ANIMATIONS[action]);
  const walking = action === "walk";
  const lying = action === "sleep";
  const sitting = ["sit", "paw", "cuddle", "brush", "sad"].includes(action);
  const lift =
    action === "jump"
      ? [0, -1, 1, 3, 5, 4, 2, 0, -1, 0][f]!
      : action === "play"
        ? [0, 0, 1, 3, 4, 2, 0, 0][f]!
        : 0;
  const sway = action === "chase" ? [-2, -2, -1, 0, 1, 1, 1, 0, -1, -2][f]! : 0;
  const floor = size - 2;
  const feet = floor - Math.max(0, lift);
  const bob = walking ? (f % 4 === 2 ? 1 : 0) : Math.round(beat);
  const height = adult ? 19 : 15;
  const back =
    feet -
    height -
    bob -
    Math.min(0, lift) +
    (breed.build === "short" ? 2 : breed.build === "lean" ? -2 : 0);
  const bodyX = size / 2 - 2 + sway;
  const bodyY = lying ? floor - 7 : sitting ? feet - 11 : back + 3;
  const nod =
    action === "eat"
      ? [2, 6, 10, 12, 11, 8, 4, 2][f]!
      : action === "sad"
        ? 3
        : action === "cuddle"
          ? Math.round(beat * 2)
          : 0;
  const x = bodyX + (sitting ? 3 : adult ? 10 : 7);
  const y = lying
    ? floor - 10
    : Math.min(
        floor - 10,
        Math.max(19, (sitting ? feet - 21 - bob : back - 7) + nod),
      );
  const closed =
    lying ||
    action === "cuddle" ||
    action === "brush" ||
    (action === "eat" && f >= 2 && f <= 4) ||
    (action === "idle" && f === 3) ||
    (action === "sit" && f === 3) ||
    (action === "sad" && f === 2);
  const wag = Math.round(beat * (breed.species === "cat" ? 3 : 5));
  const wave = action === "paw" ? [0, 3, 6, 9, 7, 9, 5, 0][f]! : 0;
  return {
    action,
    f,
    adult,
    feet,
    floor,
    bodyX,
    bodyY,
    x,
    y,
    walking,
    lying,
    sitting,
    closed,
    wag,
    wave,
    lift,
  };
}
