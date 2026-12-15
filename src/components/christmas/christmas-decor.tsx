"use client";

import { useEffect, type CSSProperties } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import {
  makeSnowflakes,
  useChristmasSeason,
  useSnowStopped,
} from "@/lib/christmas";

// Narrow screens show every other flake (see styles/christmas.css).
const FLAKES = makeSnowflakes(36);

/*
 * In season it marks <html data-season="christmas">, which turns on the
 * static decoration in CSS (garlands under the header, snow on the footer),
 * and lets a few snowflakes fall over the page. The snow is decoration only:
 * hidden from assistive technology, it takes no clicks, and it is left out
 * with reduced motion or when the visitor stops it from the footer.
 */
export function ChristmasDecor() {
  const season = useChristmasSeason();
  const reducedMotion = useReducedMotion();
  const stopped = useSnowStopped();

  useEffect(() => {
    if (!season) return;
    const root = document.documentElement;
    root.dataset.season = "christmas";
    return () => {
      delete root.dataset.season;
    };
  }, [season]);

  if (!season || reducedMotion || stopped) return null;
  return (
    <div className="snowfall" aria-hidden="true">
      {FLAKES.map((flake, index) => (
        <span
          key={index}
          className="snowflake"
          style={
            {
              "--x": `${flake.x}%`,
              "--size": `${flake.size}px`,
              "--duration": `${flake.duration}s`,
              "--delay": `${flake.delay}s`,
              "--sway": `${flake.sway}px`,
              "--opacity": flake.opacity,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
