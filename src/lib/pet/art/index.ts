import { ACCESSORIES, type Accessory } from "../accessories";
import type { Breed } from "../breeds";
import { SPRITE_SIZE, type AnimationName, type Stage } from "../types";
import { body, raisedPaw } from "./body";
import { face } from "./face";
import {
  Pixels,
  ink,
  white,
  gold,
  pink,
  blush,
  cherry,
  sky,
  teal,
  cream,
  fabric,
} from "./pixels";
import { pose, type Pose } from "./pose";

function props(p: Pixels, s: Pose) {
  const { action, f, floor, x, y } = s;
  const colours = {
    o: ink,
    w: white,
    g: gold,
    p: pink,
    r: cherry,
    h: blush,
    b: sky,
    d: teal,
    c: cream,
  };
  switch (action) {
    case "sleep":
      p.stamp(8 + f, 16 - f, ["dddd", "..d.", ".d..", "dddd"], colours);
      p.stamp(
        14 + f,
        9 - f,
        ["ddddd", "...d.", "..d..", ".d...", "ddddd"],
        colours,
      );
      break;
    case "cuddle":
      p.stamp(
        1 + (f % 3),
        10 - f,
        [
          ".rr...rr.",
          "rhhrrrhpr",
          "rhwpppppr",
          "rpppppppr",
          ".rpppppr.",
          "..rpppr..",
          "...rpr...",
          "....r....",
        ],
        colours,
      );
      if (f > 2)
        p.stamp(12, 9 - f, ["rr.rr", "rpppr", ".rpr.", "..r.."], colours);
      break;
    case "brush":
      p.stamp(
        1 + Math.abs(f - 4),
        y - 6 + (f % 4),
        [
          ".ooo.........",
          "owwbo........",
          "obbbbooooooo.",
          "odbbbbbbbbdbo",
          ".odddooooooo.",
          "..ooo........",
          "..o.o........",
        ],
        colours,
      );
      for (const dx of [-11, 9])
        p.stamp(
          x + dx,
          y - 14 + (f % 3),
          ["..g..", ".gwg.", "gwwwg", ".gwg.", "..g.."],
          colours,
        );
      break;
    case "eat":
      p.stamp(
        x - 5,
        floor - 7,
        [
          "...ogo..oo....",
          "..ogcgogcgo...",
          ".ogggggggggo..",
          "oooooooooooooo",
          "obbbwwbbbbbbbo",
          ".odbbwwbbdddo.",
          ".oddddddddddo.",
          "..oooooooooo..",
        ],
        colours,
      );
      break;
    case "play": {
      const bx = p.size - 6 - Math.abs(4 - f),
        by = floor - 5 - [0, 4, 9, 13, 15, 13, 9, 4][f]!;
      p.oval(bx, by, 5, 5, ink);
      p.oval(bx, by, 4, 4, cherry);
      p.oval(bx, by - 1, 4, 3, pink);
      p.line(bx - 4, by, 9, cream);
      p.line(bx - 2, by - 3, 2, white);
      break;
    }
    case "chase": {
      const bx = [6, 11, 18, 28, 34, 37, 34, 25, 15, 9][f]!;
      p.stamp(
        bx,
        2 + Math.abs(5 - f),
        f % 2
          ? [".bo.ob.", ".dbobd.", "..gog..", ".dbobd."]
          : [
              "obo...obo",
              "bwbo.obwb",
              "dbbbobbbd",
              ".ddgogdd.",
              ".obdodbo.",
              "..d.o.d..",
            ],
        colours,
      );
      break;
    }
  }
}

export function drawPet(
  breed: Breed,
  stage: Stage,
  action: AnimationName,
  frame: number,
  worn: Accessory[],
) {
  const p = new Pixels(SPRITE_SIZE[stage]);
  const s = pose(breed, stage, action, frame);
  body(p, breed, s);
  // Lowering the head progressively covers the collar.
  const behind = s.lying || action === "eat";
  const dress = ({ kind }: Accessory, i: number) => {
    const art = ACCESSORIES[kind];
    const a = fabric + i * 3;
    const y = art.place === "neck" && behind ? Math.min(s.y, s.bodyY - 9) : s.y;
    p.stamp(s.x + art.x, y + art.y, art.grid, {
      a,
      d: a + 1,
      h: a + 2,
      o: ink,
      w: white,
      g: gold,
      b: teal,
    });
  };
  const behindHead = (item: Accessory) =>
    behind && ACCESSORIES[item.kind].place === "neck";
  worn.forEach((item, i) => {
    if (behindHead(item)) dress(item, i);
  });
  face(p, breed, s);
  worn.forEach((item, i) => {
    if (!behindHead(item)) dress(item, i);
  });
  raisedPaw(p, breed, s);
  props(p, s);
  return { size: p.size, pixels: p.pixels };
}
