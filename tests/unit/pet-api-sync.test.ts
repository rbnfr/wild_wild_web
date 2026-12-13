import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ACCESSORIES,
  ACCESSORY_COLOUR_NAMES,
  ACCESSORY_KINDS,
  CAT_BREEDS,
  DOG_BREEDS,
} from "@/lib/pet";

// The PHP API validates adoptions and accessories against its own lists;
// they must name exactly what the sprite engine can draw.
const php = readFileSync("api/lib/pet.php", "utf8");
const constant = (name: string) => {
  const body = php.match(
    new RegExp(`const ${name} = \\[([\\s\\S]*?)\\];`),
  )?.[1];
  if (!body) throw new Error(`${name} not found in api/lib/pet.php`);
  return body;
};
const quoted = (text: string) =>
  [...text.matchAll(/'([a-z-]+)'/g)].map((match) => match[1]);

describe("pet API lists", () => {
  it("has the same breeds per species", () => {
    const breeds = constant("BREEDS");
    expect(quoted(breeds.match(/'dog' => \[(.*?)\]/)![1]!)).toEqual([
      ...DOG_BREEDS,
    ]);
    expect(quoted(breeds.match(/'cat' => \[(.*?)\]/)![1]!)).toEqual([
      ...CAT_BREEDS,
    ]);
  });

  it("has the same accessories, worn in the same places", () => {
    const pairs = [
      ...constant("ACCESSORIES").matchAll(/'([a-z]+)' => '([a-z]+)'/g),
    ].map((match) => [match[1], match[2]]);
    expect(pairs).toEqual(
      ACCESSORY_KINDS.map((kind) => [kind, ACCESSORIES[kind].place]),
    );
  });

  it("has the same colours", () => {
    expect(quoted(constant("COLOURS"))).toEqual(ACCESSORY_COLOUR_NAMES);
  });
});
