// Development-only sprite review page; see index.html for how to run it.
import {
  ACCESSORIES,
  ACCESSORY_COLOUR_NAMES,
  ACCESSORY_KINDS,
  ANIMATION_NAMES,
  BREEDS,
  BREED_IDS,
  SPRITE_SIZE,
  STAGES,
  drawFrame,
  frameAt,
  getSpriteSheet,
  type Accessory,
  type AccessoryColour,
  type AccessoryKind,
  type AnimationName,
  type BreedId,
  type SpriteOptions,
  type Stage,
} from "../index";

const state = {
  scale: 2,
  stages: new Set<Stage>(STAGES),
  choice: {} as Partial<Record<AccessoryKind, AccessoryColour>>,
};

interface Cell {
  canvas: HTMLCanvasElement;
  options: SpriteOptions;
  animation: AnimationName;
  scale: number;
  sheet: ReturnType<typeof getSpriteSheet>;
}
let cells: Cell[] = [];

const byId = <T extends HTMLElement>(id: string) =>
  document.getElementById(id) as T;

const accessories = (): Accessory[] =>
  ACCESSORY_KINDS.flatMap((kind) => {
    const colour = state.choice[kind];
    return colour ? [{ kind, colour }] : [];
  });

const optionsFor = (
  breed: BreedId,
  stage: Stage,
  worn: Accessory[] = accessories(),
): SpriteOptions => ({
  species: BREEDS[breed].species,
  breed,
  stage,
  accessories: worn,
});

function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function sprite(options: SpriteOptions, animation: AnimationName): Node {
  const size = SPRITE_SIZE[options.stage] * state.scale;
  const canvas = element("canvas", { width: size, height: size });
  canvas.setAttribute(
    "aria-label",
    `${options.breed} ${options.stage} ${animation}`,
  );
  cells.push({
    canvas,
    options,
    animation,
    scale: state.scale,
    sheet: getSpriteSheet(options),
  });
  return element("td", {}, canvas);
}

function select(
  label: string,
  values: readonly (string | number)[],
  current: string | number,
  onChange: (value: string) => void,
): HTMLLabelElement {
  const control = element(
    "select",
    {},
    ...values.map((value) =>
      element("option", {
        value: String(value),
        textContent: String(value) || "none",
        selected: value === current,
      }),
    ),
  );
  control.addEventListener("change", () => onChange(control.value));
  return element("label", {}, label, control);
}

function buildOptions(): void {
  const fieldset = byId<HTMLFieldSetElement>("options");
  fieldset.append(
    select("Scale", [2, 3, 4, 6], state.scale, (value) => {
      state.scale = Number(value);
      build();
    }),
    ...STAGES.map((stage) => {
      const box = element("input", { type: "checkbox", checked: true });
      box.addEventListener("change", () => {
        if (box.checked) state.stages.add(stage);
        else state.stages.delete(stage);
        build();
      });
      return element("label", {}, box, stage);
    }),
    ...ACCESSORY_KINDS.map((kind) =>
      select(
        ACCESSORIES[kind].names.en,
        ["", ...ACCESSORY_COLOUR_NAMES],
        "",
        (value) => {
          state.choice[kind] = (value || undefined) as
            AccessoryColour | undefined;
          build();
        },
      ),
    ),
  );
}

function build(): void {
  cells = [];
  const stages = STAGES.filter((stage) => state.stages.has(stage));

  const grid = byId<HTMLTableElement>("grid");
  grid.replaceChildren(
    element(
      "thead",
      {},
      element(
        "tr",
        {},
        element("th", { scope: "col", textContent: "Breed" }),
        ...ANIMATION_NAMES.map((animation) =>
          element("th", { scope: "col", textContent: animation }),
        ),
      ),
    ),
    element(
      "tbody",
      {},
      ...BREED_IDS.flatMap((breed) =>
        stages.map((stage) => {
          const options = optionsFor(breed, stage);
          return element(
            "tr",
            {},
            element(
              "th",
              { scope: "row" },
              BREEDS[breed].names.es,
              element("br"),
              element("small", {
                textContent: `${BREEDS[breed].names.en} · ${stage}`,
              }),
            ),
            ...ANIMATION_NAMES.map((animation) => sprite(options, animation)),
          );
        }),
      ),
    ),
  );

  const showcase = ["labrador", "chihuahua", "siamese", "maine-coon"] as const;
  const table = byId<HTMLTableElement>("accessories");
  table.replaceChildren(
    element(
      "tbody",
      {},
      ...ACCESSORY_KINDS.map((kind) =>
        element(
          "tr",
          {},
          element("th", {
            scope: "row",
            textContent: ACCESSORIES[kind].names.en,
          }),
          ...showcase
            .flatMap((breed) => STAGES.map((stage) => ({ breed, stage })))
            .map(({ breed, stage }, i) =>
              sprite(
                optionsFor(breed, stage, [
                  {
                    kind,
                    colour:
                      ACCESSORY_COLOUR_NAMES[
                        i % ACCESSORY_COLOUR_NAMES.length
                      ]!,
                  },
                ]),
                i % 2 ? "sit" : "idle",
              ),
            ),
        ),
      ),
    ),
  );

  const sheets = byId<HTMLDivElement>("sheets");
  const sheetScale = Math.max(2, state.scale - 1);
  sheets.replaceChildren(
    ...BREED_IDS.flatMap((breed) =>
      stages.map((stage) => {
        const source = getSpriteSheet(optionsFor(breed, stage)).canvas;
        const canvas = element("canvas", {
          width: source.width * sheetScale,
          height: source.height * sheetScale,
        });
        const context = canvas.getContext("2d")!;
        context.imageSmoothingEnabled = false;
        context.drawImage(source, 0, 0, canvas.width, canvas.height);
        return element(
          "figure",
          {},
          canvas,
          element("figcaption", {
            textContent: `${BREEDS[breed].names.en} · ${stage}`,
          }),
        );
      }),
    ),
  );
}

/** Every breed walking to and fro, flipping at each end, like the page walker. */
const walkers = BREED_IDS.map((breed, i) =>
  getSpriteSheet(optionsFor(breed, i % 3 === 2 ? "young" : "adult")),
);
function drawWalker(context: CanvasRenderingContext2D, elapsed: number) {
  const { canvas } = context;
  context.clearRect(0, 0, canvas.width, canvas.height);
  BREED_IDS.forEach((_, i) => {
    const sheet = walkers[i]!;
    const scale = 1;
    const size = sheet.frameSize * scale;
    const span = canvas.width - size;
    const speed = 0.035 + (i % 4) * 0.008;
    const distance = (elapsed * speed + i * 97) % (span * 2);
    const goingLeft = distance > span;
    const x = goingLeft ? span * 2 - distance : distance;
    const y = canvas.height - size - 6 - (i % 3) * 22;
    const frame = frameAt("walk", elapsed + i * 50);
    drawFrame(
      context,
      sheet,
      "walk",
      frame,
      Math.round(x),
      y,
      scale,
      goingLeft,
    );
  });
}

buildOptions();
build();
const walker = byId<HTMLCanvasElement>("walker").getContext("2d")!;
const start = performance.now();
const tick = (now: number) => {
  const elapsed = now - start;
  drawWalker(walker, elapsed);
  for (const cell of cells) {
    const context = cell.canvas.getContext("2d");
    if (!context) continue;
    context.clearRect(0, 0, cell.canvas.width, cell.canvas.height);
    const sheet = cell.sheet;
    const frame = frameAt(cell.animation, elapsed);
    drawFrame(context, sheet, cell.animation, frame, 0, 0, cell.scale);
  }
  requestAnimationFrame(tick);
};
requestAnimationFrame(tick);
