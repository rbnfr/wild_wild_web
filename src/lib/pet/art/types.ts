import type { AnimationName, EarType, Grid, Point, TailType } from "../types";

/** A small drawing placed so that its `anchor` pixel lands on a target point. */
export interface PartArt {
  readonly grid: Grid;
  readonly anchor: Point;
}

export type EarPose = "up" | "back";
export type TailPose = "up" | "mid" | "down" | "rest";
export type FaceVariant = "open" | "blink" | "sad" | "tongue";

/**
 * The head is drawn once per species and stage and placed on every frame.
 * Points are in the head grid's own coordinates; accessories hang off them.
 */
export interface HeadArt {
  readonly grid: Grid;
  /** Where the near ear attaches. */
  readonly ear: Point;
  /** Where the far ear attaches, when both ears show (cats). */
  readonly farEar?: Point;
  /** The visible eye (glasses). */
  readonly eye: Point;
  /** Top of the skull (hat, bow). */
  readonly crown: Point;
  /** Back of the neck, just under the skull (collar, bandana). */
  readonly neck: Point;
}

export interface FrameArt {
  /** Body without head, ears or tail, full sprite size. */
  readonly body: Grid;
  /** Top-left corner of the head grid on the frame. */
  readonly head: Point;
  readonly face: FaceVariant;
  readonly ears: EarPose;
  readonly tail: { readonly at: Point; readonly pose: TailPose };
}

export interface BodyArt {
  readonly size: number;
  readonly head: HeadArt;
  readonly ears: Partial<Record<EarType, Record<EarPose, PartArt>>>;
  readonly tails: Record<TailType, Record<TailPose, PartArt>>;
  readonly frames: Record<AnimationName, readonly FrameArt[]>;
}
