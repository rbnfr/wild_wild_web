"use client";
import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import {
  drawFrame,
  drawStill,
  SPRITE_SIZE,
  frameAt,
  getSpriteSheet,
  spriteKey,
  type AnimationName,
  type SpriteOptions,
} from "@/lib/pet";

/**
 * A pet drawn on a canvas, `scale` CSS pixels per art pixel, standing on the
 * bottom edge and centred. Animates with requestAnimationFrame (which the
 * browser stops in background tabs) and only repaints when the frame
 * changes. With reduced motion, or `still`, it shows one representative frame.
 */
export function PetSprite({
  look,
  animation,
  scale,
  width,
  height,
  still = false,
  flip = false,
  label,
  className,
}: {
  look: SpriteOptions;
  animation: AnimationName;
  scale: number;
  width: number;
  height: number;
  still?: boolean;
  flip?: boolean;
  /** Describes the pet to screen readers; without it the canvas is hidden. */
  label?: string;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lookRef = useRef(look);
  const reduced = useReducedMotion();
  const key = spriteKey(look);

  useEffect(() => {
    lookRef.current = look;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    const size = SPRITE_SIZE[lookRef.current.stage];
    const pixel = Math.max(
      1,
      Math.min(
        Math.round(scale * ratio),
        Math.floor(Math.min(canvas.width, canvas.height) / size),
      ),
    );
    const drawn = size * pixel;
    const x = Math.round((canvas.width - drawn) / 2);
    const y = canvas.height - drawn;
    if (still || reduced) {
      drawStill(context, lookRef.current, animation, x, y, pixel, flip);
      return;
    }
    const sheet = getSpriteSheet(lookRef.current);
    const paint = (frame: number) => {
      context.clearRect(0, 0, canvas.width, canvas.height);
      drawFrame(context, sheet, animation, frame, x, y, pixel, flip);
    };
    const start = performance.now();
    let shown = -1;
    let request = 0;
    const tick = (time: number) => {
      const frame = frameAt(animation, time - start);
      if (frame !== shown) paint((shown = frame));
      request = requestAnimationFrame(tick);
    };
    request = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(request);
  }, [key, animation, scale, width, height, still, flip, reduced]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{ width, height }}
      {...(label
        ? { role: "img", "aria-label": label }
        : { "aria-hidden": true })}
    />
  );
}
