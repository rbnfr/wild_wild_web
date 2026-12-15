"use client";

import { useReducedMotion } from "@/hooks/use-reduced-motion";
import {
  setSnowStopped,
  useChristmasSeason,
  useSnowStopped,
} from "@/lib/christmas";

/*
 * The falling snow runs on its own for as long as the page is open, so it
 * needs a way to stop it (WCAG 2.2.2). With reduced motion nothing falls,
 * so there is nothing to stop and the button is not shown.
 */
export function SnowToggle({ stop, start }: { stop: string; start: string }) {
  const season = useChristmasSeason();
  const reducedMotion = useReducedMotion();
  const stopped = useSnowStopped();
  if (!season || reducedMotion) return null;
  return (
    <button
      type="button"
      className="snow-toggle"
      onClick={() => setSnowStopped(!stopped)}
    >
      <span aria-hidden="true">❄</span>
      {stopped ? start : stop}
    </button>
  );
}
