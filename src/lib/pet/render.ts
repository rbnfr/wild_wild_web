import {
  composeSheet,
  composeFrame,
  frameColours,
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
  // Bound memory while trying on different outfits.
  if (cache.size >= 12) cache.delete(cache.keys().next().value!);
  cache.set(key, sheet);
  return sheet;
}

/** Still cards and reduced motion need just one frame, never a full atlas. */
export function drawStill(
  context: CanvasRenderingContext2D,
  options: SpriteOptions,
  animation: AnimationName,
  x: number,
  y: number,
  scale: number,
  flip: boolean,
) {
  const frame =
    (
      { paw: 3, jump: 4, play: 4, cuddle: 3, eat: 3, chase: 3 } as Partial<
        Record<AnimationName, number>
      >
    )[animation] ?? 0;
  const { size, pixels } = composeFrame(options, animation, frame);
  const colours = frameColours(options);
  context.save();
  context.translate(x + (flip ? size * scale : 0), y);
  context.scale(flip ? -scale : scale, scale);
  for (let i = 0; i < pixels.length; i++) {
    const index = pixels[i]!;
    if (!index) continue;
    context.fillStyle = colours[index]!;
    context.fillRect(i % size, Math.floor(i / size), 1, 1);
  }
  context.restore();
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
  const durations: readonly number[] = FRAME_DURATIONS[animation];
  const loop = durations.reduce((sum, ms) => sum + ms, 0);
  let time = ((elapsed % loop) + loop) % loop;
  for (const [index, ms] of durations.entries()) {
    if (time < ms) return index;
    time -= ms;
  }
  return 0;
}
