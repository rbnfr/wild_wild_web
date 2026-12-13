import { describe, expect, it } from "vitest";
import { ART } from "@/lib/pet/art";
import type { PartArt } from "@/lib/pet/art/types";
import {
  ACCESSORIES,
  ACCESSORY_COLOUR_NAMES,
  ACCESSORY_KINDS,
  ANIMATIONS,
  ANIMATION_NAMES,
  BREEDS,
  BREED_IDS,
  FRAME_DURATIONS,
  SHEET_COLUMNS,
  SPECIES,
  SPRITE_SIZE,
  STAGES,
  breedsOf,
  composeFrame,
  composeSheet,
  frameAt,
  pixelScale,
  spriteKey,
  type Accessory,
} from "@/lib/pet";
import { ACCESSORY_CODES, REGION_CODES } from "@/lib/pet/regions";
import { PALETTE_SLOTS } from "@/lib/pet/types";

const hex = /^#[0-9a-f]{6}$/;

const expectGrid = (
  grid: readonly string[],
  codes: ReadonlySet<string>,
  size?: number,
) => {
  expect(grid.length).toBeGreaterThan(0);
  const width = grid[0]!.length;
  for (const row of grid) {
    expect(row.length).toBe(size ?? width);
    for (const code of row)
      expect(codes.has(code), `code "${code}"`).toBe(true);
  }
  if (size) expect(grid.length).toBe(size);
};

const expectAnchorInside = (part: PartArt) => {
  expect(part.anchor.y).toBeGreaterThanOrEqual(0);
  expect(part.anchor.y).toBeLessThan(part.grid.length);
  expect(part.anchor.x).toBeGreaterThanOrEqual(0);
  expect(part.anchor.x).toBeLessThan(part.grid[0]!.length);
};

describe.each(SPECIES)("%s art", (species) => {
  describe.each(STAGES)("%s", (stage) => {
    const art = ART[species][stage];

    it("has the stage's sprite size", () => {
      expect(art.size).toBe(SPRITE_SIZE[stage]);
    });

    it("draws every frame of every animation at full size with valid codes", () => {
      for (const animation of ANIMATION_NAMES) {
        expect(art.frames[animation]).toHaveLength(ANIMATIONS[animation]);
        for (const frame of art.frames[animation]) {
          expectGrid(frame.body, REGION_CODES, art.size);
          for (const poses of Object.values(art.tails))
            expect(poses).toHaveProperty(frame.tail.pose);
        }
      }
    });

    it("keeps the head, its points and its parts consistent", () => {
      expectGrid(art.head.grid, REGION_CODES);
      for (const point of [
        art.head.ear,
        art.head.eye,
        art.head.crown,
        art.head.neck,
      ]) {
        expect(art.head.grid[point.y]?.[point.x]).toBeDefined();
      }
      expect(art.head.grid[art.head.eye.y]![art.head.eye.x]).toBe("e");
      for (const poses of Object.values(art.ears))
        for (const part of Object.values(poses)) {
          expectGrid(part.grid, REGION_CODES);
          expectAnchorInside(part);
        }
      for (const poses of Object.values(art.tails))
        for (const part of Object.values(poses)) {
          expectGrid(part.grid, REGION_CODES);
          expectAnchorInside(part);
        }
    });

    it("draws every accessory for the stage", () => {
      for (const kind of ACCESSORY_KINDS) {
        const part = ACCESSORIES[kind].art[stage];
        expectGrid(part.grid, ACCESSORY_CODES);
        expectAnchorInside(part);
      }
    });
  });
});

describe("breeds", () => {
  it("has six dogs and six cats with Spanish and English names", () => {
    expect(breedsOf("dog")).toHaveLength(6);
    expect(breedsOf("cat")).toHaveLength(6);
    for (const id of BREED_IDS) {
      const breed = BREEDS[id];
      expect(breed.id).toBe(id);
      expect(breed.names.es.length).toBeGreaterThan(0);
      expect(breed.names.en.length).toBeGreaterThan(0);
    }
    expect(BREEDS["german-shepherd"].names.es).toBe("Pastor alemán");
    expect(BREEDS.galgo.names.es).toBe("Galgo español");
    expect(BREEDS["european-shorthair"].names.es).toBe("Europeo común");
  });

  it("fills every palette slot with a hex colour", () => {
    for (const id of BREED_IDS)
      for (const slot of PALETTE_SLOTS.slice(1))
        expect(Object.entries(BREEDS[id].palette)).toContainEqual([
          slot,
          expect.stringMatching(hex),
        ]);
  });

  it("only uses ears its species is drawn with", () => {
    for (const id of BREED_IDS) {
      const breed = BREEDS[id];
      for (const stage of STAGES)
        expect(ART[breed.species][stage].ears[breed.ears]).toBeDefined();
    }
  });

  it("turns relative size into a whole drawing scale", () => {
    expect(pixelScale(BREEDS.labrador, 4)).toBe(4);
    expect(pixelScale(BREEDS.chihuahua, 4)).toBe(3);
    expect(pixelScale(BREEDS["maine-coon"], 4)).toBe(5);
    expect(pixelScale(BREEDS.chihuahua, 1)).toBe(1);
  });
});

describe("composition", () => {
  const allAccessories = (i: number): Accessory[] =>
    ACCESSORY_KINDS.map((kind, k) => ({
      kind,
      colour: ACCESSORY_COLOUR_NAMES[(i + k) % ACCESSORY_COLOUR_NAMES.length]!,
    }));

  it("resolves every breed, stage, animation and frame, bare and dressed", () => {
    BREED_IDS.forEach((breed, i) => {
      const species = BREEDS[breed].species;
      for (const stage of STAGES)
        for (const accessories of [[], allAccessories(i)])
          for (const animation of ANIMATION_NAMES)
            for (let frame = 0; frame < ANIMATIONS[animation]; frame++) {
              const composed = composeFrame(
                { species, breed, stage, accessories },
                animation,
                frame,
              );
              expect(composed.size).toBe(SPRITE_SIZE[stage]);
              expect(composed.pixels).toHaveLength(composed.size ** 2);
              const used = new Set(composed.pixels);
              expect(used.has(PALETTE_SLOTS.indexOf("outline"))).toBe(true);
              const blinking =
                ART[species][stage].frames[animation][frame]!.face === "blink";
              if (!accessories.length && !blinking)
                expect(used.has(PALETTE_SLOTS.indexOf("eyes"))).toBe(true);
              // Accessories use indices past the palette and accessory inks.
              const max = 10 + accessories.length * 2;
              for (const index of used) expect(index).toBeLessThanOrEqual(max);
            }
    });
  });

  it("shows each accessory somewhere on the sprite", () => {
    for (const kind of ACCESSORY_KINDS) {
      const options = {
        species: "dog" as const,
        breed: "labrador" as const,
        stage: "adult" as const,
      };
      const bare = composeFrame(options, "idle", 0).pixels;
      const dressed = composeFrame(
        { ...options, accessories: [{ kind, colour: "red" }] },
        "idle",
        0,
      ).pixels;
      expect(
        dressed.some((index) => index >= 11),
        kind,
      ).toBe(true);
      expect(dressed).not.toEqual(bare);
    }
  });

  it("keeps one accessory per place, the last one given", () => {
    const options = {
      species: "cat" as const,
      breed: "siamese" as const,
      stage: "young" as const,
    };
    const both = spriteKey({
      ...options,
      accessories: [
        { kind: "collar", colour: "red" },
        { kind: "bandana", colour: "blue" },
      ],
    });
    expect(both).toBe(
      spriteKey({
        ...options,
        accessories: [{ kind: "bandana", colour: "blue" }],
      }),
    );
  });

  it("rejects a breed of the other species", () => {
    expect(() =>
      composeFrame(
        { species: "cat", breed: "labrador", stage: "adult" },
        "idle",
        0,
      ),
    ).toThrow();
  });

  it("lays every animation out as one row of a sheet", () => {
    const sheet = composeSheet({
      species: "dog",
      breed: "beagle",
      stage: "young",
    });
    expect(sheet.frameSize).toBe(16);
    expect(sheet.width).toBe(16 * SHEET_COLUMNS);
    expect(sheet.height).toBe(16 * ANIMATION_NAMES.length);
    expect(sheet.rgba).toHaveLength(sheet.width * sheet.height * 4);
  });

  it("gives the same key whatever the accessory order", () => {
    const options = {
      species: "dog" as const,
      breed: "beagle" as const,
      stage: "adult" as const,
    };
    expect(
      spriteKey({
        ...options,
        accessories: [
          { kind: "hat", colour: "red" },
          { kind: "glasses", colour: "black" },
        ],
      }),
    ).toBe(
      spriteKey({
        ...options,
        accessories: [
          { kind: "glasses", colour: "black" },
          { kind: "hat", colour: "red" },
        ],
      }),
    );
  });
});

describe("timing", () => {
  it("has one duration per frame", () => {
    for (const animation of ANIMATION_NAMES)
      expect(FRAME_DURATIONS[animation]).toHaveLength(ANIMATIONS[animation]);
  });

  it("picks frames by elapsed time and loops", () => {
    expect(frameAt("walk", 0)).toBe(0);
    expect(frameAt("walk", 150)).toBe(1);
    expect(frameAt("walk", 560 + 290)).toBe(2);
    expect(frameAt("idle", 1500)).toBe(1);
    expect(frameAt("sit", 123456)).toBe(0);
  });
});
