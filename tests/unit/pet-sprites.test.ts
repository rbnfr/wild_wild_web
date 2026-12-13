import { describe, expect, it } from "vitest";
import { pose } from "@/lib/pet/art/pose";
import { fabric } from "@/lib/pet/art/pixels";
import { frameColours } from "@/lib/pet/compose";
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
import { PALETTE_SLOTS } from "@/lib/pet/types";

const hex = /^#[0-9a-f]{6}$/;

it("uses recognised inks in each accessory", () => {
  for (const item of Object.values(ACCESSORIES)) {
    expect(item.grid.length).toBeGreaterThan(0);
    for (const row of item.grid) expect(row).toMatch(/^[.oadhwgb]+$/);
  }
});

describe("breeds", () => {
  it("has nine dogs and nine cats with Spanish and English names", () => {
    expect(breedsOf("dog")).toHaveLength(9);
    expect(breedsOf("cat")).toHaveLength(9);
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

  it("draws distinct silhouettes and coats in both stages", () => {
    for (const stage of STAGES) {
      const looks = BREED_IDS.map((breed) => {
        const options = { breed, species: BREEDS[breed].species, stage };
        const palette = frameColours(options);
        return Array.from(
          composeFrame(options, "idle", 0).pixels,
          (index) => palette[index],
        ).join();
      });
      expect(new Set(looks).size).toBe(BREED_IDS.length);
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
              const blinking = pose(
                BREEDS[breed],
                stage,
                animation,
                frame,
              ).closed;
              if (!accessories.length && !blinking)
                expect(used.has(PALETTE_SLOTS.indexOf("eyes"))).toBe(true);
              const colours = frameColours({
                species,
                breed,
                stage,
                accessories,
              });
              expect(Math.max(...used)).toBeLessThan(colours.length);
            }
    });
  });

  it("shows each accessory in both stages throughout the walk", () => {
    for (const stage of STAGES)
      for (let frame = 0; frame < ANIMATIONS.walk; frame++) {
        for (const kind of ACCESSORY_KINDS) {
          const options = {
            species: "dog" as const,
            breed: "labrador" as const,
            stage,
          };
          const bare = composeFrame(options, "walk", frame).pixels;
          const dressed = composeFrame(
            { ...options, accessories: [{ kind, colour: "red" }] },
            "walk",
            frame,
          ).pixels;
          expect(
            dressed.some((index) => index >= fabric),
            kind,
          ).toBe(true);
          expect(dressed).not.toEqual(bare);
        }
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
    expect(sheet.frameSize).toBe(SPRITE_SIZE.young);
    expect(sheet.width).toBe(SPRITE_SIZE.young * SHEET_COLUMNS);
    expect(sheet.height).toBe(SPRITE_SIZE.young * ANIMATION_NAMES.length);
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
    for (const animation of ANIMATION_NAMES) {
      const sequence = new Set<string>();
      let elapsed = 0;
      FRAME_DURATIONS[animation].forEach((ms, frame) => {
        expect(frameAt(animation, elapsed)).toBe(frame);
        elapsed += ms;
        const { pixels } = composeFrame(
          { species: "cat", breed: "ragdoll", stage: "young" },
          animation,
          frame,
        );
        sequence.add(pixels.join());
      });
      expect(frameAt(animation, elapsed)).toBe(0);
      expect(sequence.size, animation).toBeGreaterThan(2);
    }
  });
});
