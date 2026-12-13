import type { Breed } from "../breeds";
import type { Pose } from "./pose";
import {
  type Pixels,
  base,
  secondary,
  accent,
  outline,
  pink,
  light,
  shadow,
} from "./pixels";

function tail(p: Pixels, b: Breed, s: Pose) {
  const cat = b.species === "cat";
  const curled = b.tail === "curled";
  const thick = b.tail === "bushy";
  const low = s.lying || s.action === "sad" || b.id === "galgo";
  const striped =
    b.pattern === "tabby" || b.pattern === "spotted" || b.id === "turkish-van";
  const length = s.bodyX - 6;
  const startY = s.bodyY - 2;
  const path = Array.from({ length: 24 }, (_, i) => {
    const t = i / 23;
    const x =
      s.bodyX -
      6 -
      Math.round(
        (length - 5) * Math.sin(t * (curled ? 2.45 : cat ? 2.1 : 1.7)),
      );
    const bend = curled ? 15 * Math.sin(t * 1.65) : cat ? 17 * t : 11 * t * t;
    const y = low
      ? startY + Math.round((s.floor - startY - 4) * t)
      : startY - Math.round(bend - s.wag * t);
    const r = thick ? Math.round(2 + 2 * Math.sin(t * Math.PI)) : 2;
    const c =
      b.id === "turkish-van"
        ? i % 7 < 3
          ? accent
          : secondary
        : b.pattern === "points" ||
            (striped && i % 7 < 3) ||
            (b.pattern === "bicolour" && i > 17)
          ? secondary
          : base;
    return { x, y, r, c };
  });
  for (const { x, y, r } of path) p.oval(x, y, r, r, outline);
  for (const { x, y, r, c } of path) {
    p.oval(x, y, r - 1, r - 1, shadow(c));
    p.oval(x, y - 1, r - 2, r - 2, c);
    p.dot(x, y - r + 1, light(c));
  }
}

function leg(p: Pixels, b: Breed, s: Pose, front: boolean, far: boolean) {
  const { bodyX, bodyY, walking, feet, sitting, lying } = s;
  const stride = walking ? (s.f + (front === far ? 4 : 0)) % 8 : 0;
  const step = walking ? [3, 2, 0, -2, -3, -2, 0, 2][stride]! : 0;
  const lift = walking
    ? [0, 0, 0, 0, 0, 2, 3, 2][stride]!
    : Math.max(0, Math.round(s.lift / 2));
  const hip =
    bodyX + (front ? 6 : -7) + (far ? 5 : -2) + (sitting && front ? -2 : 0);
  const fx = hip + step + (lying ? 3 : 0);
  const fy = feet - lift - (far ? 2 : 0);
  const foot =
    (b.pattern === "points" && b.id !== "ragdoll") ||
    (b.pattern === "bicolour" && b.id !== "german-shepherd")
      ? secondary
      : base;
  const width = b.build === "lean" ? 2 : 3;
  if (!far && !front) {
    p.oval(hip, bodyY + 2, 5, 4, outline);
    p.oval(hip, bodyY + 1, 4, 4, base);
    p.line(hip - 2, bodyY - 2, 3, light(base));
    if (b.pattern === "spotted") {
      p.oval(hip - 2, bodyY + 2, 1, 1, secondary);
      p.oval(hip + 1, bodyY - 1, 1, 1, secondary);
    } else if (b.pattern === "tabby") {
      p.line(hip - 3, bodyY, 4, secondary);
      p.line(hip - 3, bodyY + 2, 2, secondary);
    }
  }
  for (let y = bodyY + (far ? 0 : 3); y < fy - 2; y++) {
    const x = hip + Math.round(((fx - hip) * (y - bodyY)) / (fy - bodyY));
    const c = y >= fy - 5 ? foot : base;
    p.line(x - width, y, width * 2 + 1, outline);
    p.line(x - width + 1, y, width * 2 - 1, shadow(c));
    if (!far) p.line(x - width + 1, y, width * 2 - 3, c);
  }
  p.oval(fx + 1, fy - 2, width + 1, 2, outline);
  p.oval(fx + 1, fy - 2, width, 1, far ? shadow(foot) : foot);
  if (!far) {
    p.line(fx - 1, fy - 3, 3, light(foot));
    p.dot(fx + 1, fy - 1, shadow(foot));
    p.dot(fx + 3, fy - 1, shadow(foot));
  }
}

export function body(p: Pixels, b: Breed, s: Pose) {
  const { bodyX: x, bodyY: y } = s;
  tail(p, b, s);
  for (const front of [false, true])
    if (!front || !s.wave) leg(p, b, s, front, true);
  const rx = s.sitting ? 12 : s.adult ? 17 : 14;
  const ry = s.lying ? 6 : b.build === "lean" ? 6 : s.sitting ? 9 : 8;
  p.oval(x, y, rx, ry, outline);
  for (let j = 1 - ry; j < ry; j++) {
    const w = Math.floor((rx - 0.65) * Math.sqrt(1 - (j / (ry - 0.5)) ** 2));
    for (let i = -w; i <= w; i++) {
      let coat = base;
      if (
        b.pattern === "tabby" &&
        j < 3 &&
        (i + Math.floor(j / 3) + 16) % 5 < 2
      )
        coat = secondary;
      if (b.pattern === "spotted") {
        const dx = ((i + 24 + (j < 0 ? 3 : 0)) % 8) - 4;
        const dy = Math.abs(j) - 3;
        const dist = dx * dx + dy * dy;
        if (dist <= 5) coat = b.id === "bengal" && dist <= 1 ? base : secondary;
      }
      if (j < 1 && i < 3) {
        if (b.id === "beagle") coat = accent;
        if (b.id === "german-shepherd") coat = secondary;
      }
      if (i > 2 && b.pattern === "bicolour")
        coat = b.id === "german-shepherd" ? accent : secondary;
      if (j > ry - 4 && (b.pattern === "tabby" || b.id === "bengal"))
        coat = accent;
      p.dot(
        x + i,
        y + j,
        j > ry - 4 || i > w - 2
          ? shadow(coat)
          : j < 3 - ry || i === -w
            ? light(coat)
            : coat,
      );
    }
  }
  // Bib connects the neck to the breast, including in the tallest seated pose.
  if (!s.lying && s.action !== "eat") {
    const bib =
      b.pattern === "bicolour" && b.id !== "german-shepherd"
        ? secondary
        : b.pattern === "tabby" && b.species === "cat"
          ? accent
          : base;
    const bx = s.x - 2;
    p.oval(bx, s.y + 9, 8, 7, outline);
    p.oval(bx, s.y + 9, 7, 6, shadow(bib));
    p.oval(bx - 1, s.y + 10, 6, 5, bib);
    if (b.longFur)
      p.stamp(
        bx - 6,
        s.y + 12,
        ["haaaaaahaah", "ahaaahhaah.", "..haa.hah..", "...h...h..."],
        { a: bib, h: light(bib) },
      );
  }
  if (!s.sitting && !s.lying) leg(p, b, s, false, false);
  else {
    p.oval(x - 8, s.feet - 5, 6, 5, outline);
    p.oval(x - 8, s.feet - 5, 5, 4, base);
    p.oval(x - 6, s.feet - 2, 4, 2, outline);
    p.oval(x - 6, s.feet - 2, 3, 1, light(base));
  }
  leg(p, b, s, true, false);
}

export function raisedPaw(p: Pixels, b: Breed, s: Pose) {
  if (!s.wave) return;
  const x = s.bodyX + 10 + Math.floor(s.wave / 2),
    y = s.feet - 5 - s.wave;
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < s.wave; j++)
      p.oval(x - Math.floor(j / 2), y + j, 3 - i, 3 - i, i ? base : outline);
  }
  p.oval(x, y, 5, 5, outline);
  p.oval(x, y, 4, 4, light(base));
  p.oval(x, y + 2, 2, 1, pink);
  for (let i = -1; i <= 1; i++)
    p.oval(x + 3 * i, y - 2 + Math.abs(i), 1, 1, pink);
}
