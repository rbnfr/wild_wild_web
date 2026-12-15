import { describe, expect, it } from "vitest";
import { isChristmasSeason, makeSnowflakes } from "@/lib/christmas";

// Local dates, as the visitor's browser sees them.
const on = (month: number, day: number, hour = 12) =>
  new Date(2026, month - 1, day, hour);

describe("Christmas season", () => {
  it("runs from 1 December to 6 January, every year", () => {
    expect(isChristmasSeason(on(11, 30, 23))).toBe(false);
    expect(isChristmasSeason(on(12, 1, 0))).toBe(true);
    expect(isChristmasSeason(on(12, 25))).toBe(true);
    expect(isChristmasSeason(on(12, 31, 23))).toBe(true);
    expect(isChristmasSeason(on(1, 1))).toBe(true);
    expect(isChristmasSeason(on(1, 6, 23))).toBe(true);
    expect(isChristmasSeason(on(1, 7, 0))).toBe(false);
    expect(isChristmasSeason(on(7, 15))).toBe(false);
    expect(isChristmasSeason(new Date(2031, 11, 24))).toBe(true);
  });
});

describe("snowflakes", () => {
  const flakes = makeSnowflakes(36);

  it("are the same on every render", () => {
    expect(makeSnowflakes(36)).toEqual(flakes);
  });

  it("are small, slow, translucent and spread across the width", () => {
    for (const flake of flakes) {
      expect(flake.x).toBeGreaterThanOrEqual(0);
      expect(flake.x).toBeLessThanOrEqual(100);
      expect(flake.size).toBeLessThanOrEqual(8);
      expect(flake.duration).toBeGreaterThanOrEqual(16);
      expect(flake.delay).toBeLessThanOrEqual(0);
      expect(-flake.delay).toBeLessThanOrEqual(flake.duration);
      expect(flake.opacity).toBeLessThan(1);
    }
    // Each half of the screen gets its share, also with every other flake
    // (narrow screens show only the odd ones).
    const odd = flakes.filter((_, index) => index % 2 === 0);
    for (const set of [flakes, odd]) {
      const left = set.filter((flake) => flake.x < 50).length;
      expect(left / set.length).toBeGreaterThan(0.4);
      expect(left / set.length).toBeLessThan(0.6);
    }
  });
});
