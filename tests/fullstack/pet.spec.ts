import { devices, expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { getDictionary } from "../../src/content/dictionaries";
import { signUpAndVerify } from "./helpers";

const t = getDictionary("es").pet;
const wcag = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const status = (page: Page) => page.locator(".form-status:not(:empty)");
// The walking pet itself; after a tap a second "Visitar a…" link shows.
const walker = (page: Page, name = "Miso") =>
  page.locator(`.pet-walker-link[aria-label="Visitar a ${name}"]`);
const hideButton = (page: Page, name = "Miso") =>
  page.getByRole("button", { name: `Ocultar a ${name}` });

test("a pet is adopted, cared for, dressed and walks the site", async ({
  page,
  request,
  baseURL,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await signUpAndVerify(
    page,
    request,
    baseURL!,
    `miso-${Date.now()}@example.com`,
  );

  // The header leads to the pet once signed in.
  await page.goto("/es/");
  await expect(walker(page)).toHaveCount(0);
  await page
    .getByRole("navigation", { name: "Navegación principal" })
    .getByRole("link", { name: "Mi mascota" })
    .click();
  await expect(page).toHaveURL(/\/es\/mascota\/$/);

  await page.getByText(t.species.cat, { exact: true }).click();
  await page.getByText("Ragdoll", { exact: true }).click();
  await expect(page.locator(".pet-preview")).toContainText("Ragdoll");
  await page.getByText("Siamés", { exact: true }).click();
  await page.getByLabel(t.adopt.name).fill("Miso");
  let result = await new AxeBuilder({ page }).withTags(wcag).analyze();
  expect(result.violations).toEqual([]);
  await page.getByRole("button", { name: t.adopt.submit, exact: true }).click();

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Miso");
  await expect(page.getByText("Siamés · Gatito")).toBeVisible();
  await expect(page.getByRole("img", { name: /^Miso: Siamés/ })).toBeVisible();
  await expect(
    page.getByRole("progressbar", { name: t.stats.satiety }),
  ).toHaveAttribute("value", "80");

  await page.getByRole("button", { name: "Dar mimos a Miso" }).click();
  await expect(page.locator(".pet-hint")).toHaveText(
    "Miso se acurruca contigo.",
  );
  for (const name of ["jump", "brush", "chase", "paw"] as const) {
    await page.getByRole("button", { name: t.tricks[name] }).press("Enter");
    await expect(page.locator(".pet-hint")).toHaveText(
      t.tricks.reaction[name].replace("{name}", "Miso"),
    );
  }
  await expect(
    page.getByRole("progressbar", { name: t.stats.happiness }),
  ).toHaveAttribute("value", "80");
  const feed = page.getByRole("button", { name: t.actions.feed });
  await feed.click();
  await expect(status(page).first()).toHaveText("Miso ha comido con ganas.");
  await expect(feed).toBeDisabled();
  await expect(page.getByText("Otra vez en 2 h")).toBeVisible();
  await expect(
    page.getByRole("progressbar", { name: t.stats.satiety }),
  ).toHaveAttribute("value", "100");

  await page
    .getByRole("combobox", { name: t.wardrobe.places.head })
    .selectOption("crown");
  await page.getByRole("radio", { name: "Azul" }).check();
  await page
    .getByRole("combobox", { name: t.wardrobe.places.neck })
    .selectOption("scarf");
  await page
    .getByRole("radiogroup", { name: "Color: Bufanda" })
    .getByRole("radio", { name: "Menta" })
    .check();
  await page
    .getByRole("combobox", { name: t.wardrobe.places.face })
    .selectOption("monocle");
  await page.getByRole("button", { name: t.wardrobe.save }).click();
  await expect(page.getByText(t.wardrobe.saved)).toBeVisible();
  // No walker on the pet's own page.
  await expect(walker(page)).toHaveCount(0);
  result = await new AxeBuilder({ page }).withTags(wcag).analyze();
  expect(result.violations).toEqual([]);

  // Everywhere else it walks along the bottom of the page.
  await page.goto("/es/privacidad/");
  await expect(walker(page)).toBeVisible();
  // The hide button only shows while the mouse is over the pet.
  await expect(hideButton(page)).toHaveCSS("opacity", "0");
  await walker(page).hover();
  await expect(hideButton(page)).toHaveCSS("opacity", "1");
  await hideButton(page).click();
  await expect(walker(page)).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(walker(page)).toHaveCount(0);

  // The pet page brings it back.
  await walkSetting(page).goto();
  await expect(walkSetting(page).box).not.toBeChecked();
  for (const [place, kind] of [
    ["head", "crown"],
    ["neck", "scarf"],
    ["face", "monocle"],
  ] as const) {
    await expect(
      page.getByRole("combobox", { name: t.wardrobe.places[place] }),
    ).toHaveValue(kind);
  }
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.getByRole("button", { name: t.tricks.pause }).click();
  await expect(
    page.getByRole("button", { name: t.tricks.resume }),
  ).toBeVisible();
  await page.setViewportSize({ width: 360, height: 740 });
  await expect(page.locator(".pet-mirror canvas")).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
  await page.setViewportSize({ width: 1280, height: 840 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await walkSetting(page).box.check();
  await expect(page.getByText(t.wardrobe.saved)).toBeVisible();
  await page.goto("/es/");
  await expect(walker(page)).toBeVisible();
  await walker(page).click();
  await expect(page).toHaveURL(/\/es\/mascota\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Miso");
  expect(errors).toEqual([]);
});

function walkSetting(page: Page) {
  return {
    box: page.getByRole("checkbox", { name: t.walk.label }),
    goto: () => page.goto("/es/mascota/"),
  };
}

test("a second pet has its own needs, and a tap shows the hide button", async ({
  page,
  request,
  baseURL,
  browser,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await signUpAndVerify(
    page,
    request,
    baseURL!,
    `pair-${Date.now()}@example.com`,
  );
  await page.goto("/es/mascota/");
  await page.getByText(t.species.cat, { exact: true }).click();
  await page.getByText("Siamés", { exact: true }).click();
  await page.getByLabel(t.adopt.name).fill("Miso");
  await page.getByRole("button", { name: t.adopt.submit, exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Miso");

  // A second pet is optional: the switcher offers it next to the first.
  const pets = page.getByRole("navigation", { name: t.pets.label });
  await pets.getByRole("button", { name: t.pets.adoptAnother }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    t.pets.adoptTitle,
  );
  await expect(page.getByText(t.pets.anotherIntro)).toBeVisible();
  await page.getByText(t.species.dog, { exact: true }).click();
  await page.getByText("Beagle", { exact: true }).click();
  await page.getByLabel(t.adopt.name).fill("Toby");
  await page.getByRole("button", { name: t.adopt.submit, exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Toby");
  await expect(pets.getByRole("button")).toHaveText(["Miso", "Toby"]);
  await expect(pets.getByRole("button", { name: "Toby" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  // Feeding Toby leaves Miso hungry for food.
  const feed = page.getByRole("button", { name: t.actions.feed });
  await feed.click();
  await expect(feed).toBeDisabled();
  await pets.getByRole("button", { name: "Miso" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Miso");
  await expect(feed).toBeEnabled();
  const result = await new AxeBuilder({ page }).withTags(wcag).analyze();
  expect(result.violations).toEqual([]);

  // Both walk the site.
  await page.goto("/es/privacidad/");
  await expect(walker(page)).toBeVisible();
  await expect(walker(page, "Toby")).toBeVisible();

  // On a phone, a tap shows the hide button and the way to the pet page;
  // a second tap, or a few seconds, put them away.
  const phone = await browser.newContext({
    ...devices["Pixel 7"],
    baseURL,
    reducedMotion: "reduce",
    storageState: await page.context().storageState(),
  });
  const mobile = await phone.newPage();
  mobile.on("pageerror", (error) => errors.push(error.message));
  await mobile.goto("/es/");
  await expect(walker(mobile)).toBeVisible();
  await expect(hideButton(mobile)).toHaveCSS("opacity", "0");
  await walker(mobile).tap();
  await expect(hideButton(mobile)).toHaveCSS("opacity", "1");
  await expect(mobile).toHaveURL(/\/es\/$/);
  await expect(
    mobile.locator(".pet-walker-visit", { hasText: "Visitar a Miso" }),
  ).toBeVisible();
  await walker(mobile).tap();
  await expect(hideButton(mobile)).toHaveCSS("opacity", "0");
  await walker(mobile).tap();
  await expect(hideButton(mobile)).toHaveCSS("opacity", "1");
  await expect(hideButton(mobile)).toHaveCSS("opacity", "0", {
    timeout: 8000,
  });
  // Hiding one leaves the other walking.
  await walker(mobile).tap();
  await hideButton(mobile).tap();
  await expect(walker(mobile)).toHaveCount(0);
  await expect(walker(mobile, "Toby")).toBeVisible();
  await phone.close();
  expect(errors).toEqual([]);
});
