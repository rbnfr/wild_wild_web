import type { Breed } from "../breeds";
import type { Pose } from "./pose";
import {
  type Pixels,
  accent,
  base,
  secondary,
  outline,
  ink,
  white,
  iris,
  nose,
  pink,
  blush,
  light,
  shadow,
} from "./pixels";

// Cheek width from the crown to the chin. Fluffy breeds have a wider ruff.
const skull = [
  5, 8, 10, 11, 12, 12, 13, 13, 13, 13, 13, 13, 14, 14, 13, 12, 11, 9, 7, 4,
];
function mask(b: Breed, dx: number, dy: number) {
  const a = Math.abs(dx);
  switch (b.id) {
    case "ragdoll":
      return a > Math.max(1, dy + 3) && dy < 4 ? secondary : base;
    case "siamese":
      return dx * dx + dy * dy * 2 < 108 ? secondary : dy > 4 ? accent : base;
    case "turkish-van":
      return dy < -3 && a > 1 && a + dy < 8 ? secondary : base;
    case "husky":
      return dy > 1 || (a - 6) ** 2 + (dy + 1) ** 2 < 18 || (a < 2 && dy > -7)
        ? secondary
        : base;
    case "german-shepherd":
      return (dy > 1 && a < 7) || (a > 9 && dy < -2)
        ? secondary
        : dy > 3
          ? accent
          : base;
    case "dalmatian":
      return (dx + 6) ** 2 + (dy + 1) ** 2 < 28 ||
        (dx - 6) ** 2 + (dy + 7) ** 2 < 7 ||
        (dx > 9 && dy > 1)
        ? secondary
        : base;
    case "chihuahua":
      return dy >= 3 || (a < 2 && dy >= -4) ? secondary : base;
    case "corgi":
    case "beagle":
    case "border-collie":
      return dy >= 3 || a <= Math.max(1, dy + 1) ? secondary : base;
    default:
      if (b.pattern === "tabby" || b.pattern === "spotted") {
        if (
          dy < -3 &&
          ((a === 0 && dy < -4) ||
            a === 4 + Math.floor((dy + 5) / 3) ||
            (a === 5 && dy < -6))
        )
          return secondary;
        if (a >= 9 && (dy === 1 || dy === -2 || (dy === 3 && a >= 11)))
          return secondary;
        if (dy >= 4) return accent;
      }
      return base;
  }
}

function ears(p: Pixels, b: Breed, s: Pose, side: number) {
  const large = b.ears === "large";
  const fold =
    b.id === "galgo" ||
    (b.species === "dog" && (s.action === "sad" || s.lying));
  const floppy = b.ears === "floppy";
  const coat =
    b.pattern === "points" ||
    b.id === "german-shepherd" ||
    b.id === "turkish-van" ||
    b.id === "dalmatian"
      ? secondary
      : floppy && b.id !== "border-collie"
        ? accent
        : base;
  const inner = b.species === "cat" || large ? pink : shadow(coat);
  const twitch = (s.f === 1 || s.f === 2) && side === -1 ? 1 : 0;
  const drop = floppy || fold;
  const length = drop
    ? b.id === "beagle"
      ? 16
      : b.id === "galgo"
        ? 8
        : 13
    : large
      ? 14
      : 11;
  for (let i = 0; i < length; i++) {
    const y = s.y + (drop ? -8 + i : -5 - i) + twitch;
    const offset = drop
      ? 11 + Math.min(3, Math.floor(i / 2))
      : 9 + Math.floor(i / 6);
    const centre = s.x - 1 + side * offset;
    const w = drop
      ? Math.min(i + 1, 4, length - i)
      : Math.min(5, Math.ceil((length - i) * 0.5));
    const inside = Math.max(0, w - 2);
    p.line(centre - w, y, w * 2 + 1, outline);
    if (!drop && i === 0) continue;
    if (i === length - 1 || (drop && i === 0)) continue;
    p.line(
      centre - w + 1,
      y,
      2 * w - 1,
      i >= length - 3 && drop ? shadow(coat) : coat,
    );
    if (!drop && inside > 0) p.line(centre - inside, y, 2 * inside - 1, inner);
    if (w > 2) p.dot(centre - w + 1, y, light(coat));
    if (drop && w > 2) p.dot(centre + w - 1, y, shadow(coat));
  }
  if (b.id === "maine-coon" && !drop)
    p.line(s.x - 1 + side * 12, s.y - 19 + twitch, 1, outline);
}

export function face(p: Pixels, b: Breed, s: Pose) {
  const { x, y, closed, action } = s;
  const cat = b.species === "cat";
  const wide = b.longFur || b.id === "british-shorthair";
  const droopy =
    b.ears === "floppy" ||
    b.id === "galgo" ||
    (!cat && (action === "sad" || s.lying));
  if (!droopy) for (const d of [-1, 1]) ears(p, b, s, d);
  const widths = skull.map(
    (w, i) =>
      w +
      (wide ? 1 : 0) +
      (b.longFur && [10, 13, 15].includes(i) ? 2 : 0) -
      (b.build === "lean" ? 1 : 0),
  );
  widths.forEach((w, i) => {
    const dy = i - 10;
    const edge = Math.min(w - 1, widths[i - 1] ?? -1, widths[i + 1] ?? -1);
    for (let j = -w; j <= w; j++) {
      const dx = j - 1;
      const c = mask(b, dx, dy);
      const a = Math.abs(j);
      const shade = i > 16 || j >= w - 2 || (i === 15 && a > 7);
      const shine = (i <= 2 && j <= 4) || (j < 0 && a === edge && i < 10);
      p.dot(
        x + dx,
        y + dy,
        a > edge ? outline : shade ? shadow(c) : shine ? light(c) : c,
      );
    }
  });
  if (droopy) for (const d of [-1, 1]) ears(p, b, s, d);
  if (b.longFur) {
    p.stamp(x - 6, y - 12, ["..o...o.", ".oho.oho", "ohhhhhhho", "..ahhaaa."], {
      o: outline,
      h: light(base),
      a: base,
    });
  }
  const muzzle =
    b.pattern === "bicolour" && b.id !== "german-shepherd"
      ? secondary
      : b.pattern === "points"
        ? b.id === "ragdoll"
          ? base
          : light(secondary)
        : b.id === "german-shepherd"
          ? secondary
          : b.id === "labrador"
            ? secondary
            : cat && b.pattern !== "solid"
              ? accent
              : light(base);
  for (const d of [-1, 1]) {
    const ex = x + d * 5;
    p.oval(x + d * 2, y + 4, cat ? 3 : 4, 3, muzzle);
    if (closed) {
      p.line(ex - 2, y + 1, 5, ink);
      p.line(ex - 1, y + (s.lying ? 2 : 0), 3, ink);
    } else {
      const ey = y + (action === "chase" ? -1 : 0);
      p.oval(ex, ey, 2, 2, ink);
      p.line(ex - 1, ey + 2, 3, iris);
      if (cat || b.id === "husky") {
        p.line(ex - 1, ey + 1, 3, iris);
        p.dot(ex, ey + 1, ink);
        p.dot(ex + 2, ey, iris);
      }
      p.dot(ex + 1, ey + 1, iris);
      p.line(ex - 1, ey - 1, 2, white);
      p.dot(ex - 1, ey, white);
      if (!s.adult) p.dot(ex + 1, ey + 1, white);
    }
    const brow =
      b.id === "german-shepherd" || b.id === "border-collie"
        ? accent
        : light(mask(b, d * 5, -4));
    p.line(ex - 1, y - 4, 3, action === "sad" ? ink : brow);
    if (action === "sad") p.dot(ex - 2 * d, y - 5, ink);
    if (!s.lying && action !== "sad") p.line(ex + 2 * d - 1, y + 3, 3, blush);
    if (cat) {
      p.line(x + d * 11 - 3, y + 4, 7, outline);
      p.line(x + d * 11 - 2, y + 6, 5, outline);
      p.line(x + d * 14 - 1, y + 7, 2, outline);
    } else {
      p.dot(x + d * 4, y + 4, shadow(base));
      p.dot(x + d * 3, y + 5, shadow(base));
    }
  }
  if (b.id === "dalmatian") p.oval(x - 1, y - 7, 1, 1, secondary);
  if (b.id === "bengal")
    for (const d of [-1, 1]) p.oval(x + 8 * d, y - 5, 1, 1, secondary);
  const ny = y + (b.face === "flat" ? 1 : 2);
  p.oval(x, ny, cat ? 1 : 2, 1, nose);
  p.dot(x - 1, ny - 1, cat ? pink : white);
  p.dot(x, ny + 2, ink);
  for (const d of [-1, 1]) {
    p.line(x + d * 2 - 1, ny + 3, 3, ink);
    p.dot(x + 3 * d, ny + 2, ink);
  }
  if (
    !closed &&
    (["play", "jump", "paw"].includes(action) ||
      (!cat && ["idle", "sit", "walk"].includes(action) && s.f < 4))
  ) {
    p.stamp(x - 2, ny + 3, ["ottto", "otdto", ".oto.", "..o.."], {
      o: ink,
      t: pink,
      d: blush,
    });
  }
}
