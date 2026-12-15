import { useSyncExternalStore } from "react";

/*
 * The Christmas decoration (snow and garlands). The site is a static export,
 * so the season is decided in the visitor's browser, in their own time zone:
 * it appears on 1 December and leaves after 6 January (Reyes) every year,
 * with no new build.
 */

export const SEASON = {
  start: { month: 12, day: 1 },
  end: { month: 1, day: 6 },
} as const;

export function isChristmasSeason(date: Date): boolean {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  if (month === SEASON.start.month) return day >= SEASON.start.day;
  if (month === SEASON.end.month) return day <= SEASON.end.day;
  return false;
}

const never = () => () => {};

// False on the server and while hydrating, so the exported HTML never
// carries the decoration and nothing mismatches.
export function useChristmasSeason(): boolean {
  return useSyncExternalStore(
    never,
    () => isChristmasSeason(new Date()),
    () => false,
  );
}

// The visitor can stop the falling snow; the choice is kept on this device.
const STOP_KEY = "snow-stopped";
const STOP_EVENT = "snow-stopped-change";

function readStopped(): boolean {
  try {
    return localStorage.getItem(STOP_KEY) === "1";
  } catch {
    return false;
  }
}

function subscribeStopped(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(STOP_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(STOP_EVENT, onChange);
  };
}

export function useSnowStopped(): boolean {
  return useSyncExternalStore(subscribeStopped, readStopped, () => false);
}

export function setSnowStopped(stopped: boolean) {
  try {
    if (stopped) localStorage.setItem(STOP_KEY, "1");
    else localStorage.removeItem(STOP_KEY);
  } catch {
    // Storage blocked: the choice lasts until the page is left.
  }
  window.dispatchEvent(new Event(STOP_EVENT));
}

export type Snowflake = {
  /** Horizontal start, in % of the viewport width. */
  x: number;
  /** Diameter in px. */
  size: number;
  /** Seconds for one fall from top to bottom. */
  duration: number;
  /** Negative, so the sky is already dotted when the page opens. */
  delay: number;
  /** Side-to-side sway, in px. */
  sway: number;
  opacity: number;
};

// A fixed seed: every visit gets the same gentle pattern, and rendering
// stays pure (no Math.random during render).
function random(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const round = (value: number, digits = 2) =>
  Math.round(value * 10 ** digits) / 10 ** digits;

export function makeSnowflakes(count: number, seed = 1225): Snowflake[] {
  const next = random(seed);
  return Array.from({ length: count }, (_, index) => {
    const duration = 16 + next() * 14;
    return {
      // Spread evenly across the width, then jittered inside each slot.
      x: round(((index + next()) / count) * 100),
      size: round(3 + next() * 5, 1),
      duration: round(duration, 1),
      delay: round(-next() * duration, 1),
      sway: Math.round(12 + next() * 28),
      opacity: round(0.55 + next() * 0.4),
    };
  });
}
