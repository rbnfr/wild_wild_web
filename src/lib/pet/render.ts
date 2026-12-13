import {
  composeSheet,
  normaliseAccessories,
  resolveBreed,
  SHEET_ROWS,
  type SpriteOptions,
} from "./compose";
import { ANIMATIONS, FRAME_DURATIONS, type AnimationName } from "./types";

type SheetCanvas = HTMLCanvasElement | OffscreenCanvas;

/**
 * Every frame of one pet look, drawn once at 1 art pixel per canvas pixel:
 * one row per animation (in `SHEET_ROWS` order), one column per frame.
 */
export interface SpriteSheet {
  readonly key: string;
  readonly canvas: SheetCanvas;
  readonly frameSize: number;
}

const cache = new Map<string, SpriteSheet>();

/** Identifies a look; accessories in any order give the same key. */
export function spriteKey(options: SpriteOptions): string {
  const accessories = normaliseAccessories(options.accessories)
    .map((a) => `${a.kind}:${a.colour}`)
    .join(",");
  return `${options.species}/${options.breed}/${options.stage}/${accessories}`;
}

function createCanvas(width: number, height: number): SheetCanvas {
  if (typeof document !== "undefined") {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }
  if (typeof OffscreenCanvas !== "undefined")
    return new OffscreenCanvas(width, height);
  throw new Error("Sprite sheets need a browser canvas");
}

/** Builds (or returns the cached) sprite sheet for a pet look. Browser only. */
export function getSpriteSheet(options: SpriteOptions): SpriteSheet {
  resolveBreed(options);
  const key = spriteKey(options);
  const cached = cache.get(key);
  if (cached) return cached;
  const composed = composeSheet(options);
  const canvas = createCanvas(composed.width, composed.height);
  const context = canvas.getContext("2d") as
    CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null;
  if (!context) throw new Error("Canvas 2D context unavailable");
  const image = context.createImageData(composed.width, composed.height);
  image.data.set(composed.rgba);
  context.putImageData(image, 0, 0);
  const sheet = { key, canvas, frameSize: composed.frameSize };
  cache.set(key, sheet);
  return sheet;
}

/** Forgets cached sheets, e.g. after a pet changes accessories many times. */
export function clearSpriteCache(): void {
  cache.clear();
}

/**
 * Draws one frame at (x, y), `scale` screen pixels per art pixel, with
 * nearest-neighbour sampling. `flip` mirrors it to face left. Frame indexes
 * wrap, so a running counter can be passed straight in.
 */
export function drawFrame(
  context: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  sheet: SpriteSheet,
  animation: AnimationName,
  frameIndex: number,
  x: number,
  y: number,
  scale = 1,
  flip = false,
): void {
  const count = ANIMATIONS[animation];
  const frame = ((Math.floor(frameIndex) % count) + count) % count;
  const size = sheet.frameSize;
  const sourceX = frame * size;
  const sourceY = SHEET_ROWS.indexOf(animation) * size;
  const drawn = size * scale;
  context.save();
  context.imageSmoothingEnabled = false;
  if (flip) {
    context.translate(x + drawn, y);
    context.scale(-1, 1);
  } else context.translate(x, y);
  context.drawImage(
    sheet.canvas,
    sourceX,
    sourceY,
    size,
    size,
    0,
    0,
    drawn,
    drawn,
  );
  context.restore();
}

/** The frame to show `elapsed` milliseconds into a looping animation. */
export function frameAt(animation: AnimationName, elapsed: number): number {
  const durations = FRAME_DURATIONS[animation];
  const loop = durations.reduce((sum, ms) => sum + ms, 0);
  let time = ((elapsed % loop) + loop) % loop;
  for (const [index, ms] of durations.entries()) {
    if (time < ms) return index;
    time -= ms;
  }
  return 0;
}
