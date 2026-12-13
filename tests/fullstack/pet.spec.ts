import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { getDictionary } from "../../src/content/dictionaries";
import { signUpAndVerify } from "./helpers";

const t = getDictionary("es").pet;
const wcag = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const status = (page: Page) => page.locator(".form-status:not(:empty)");
const walker = (page: Page) =>
  page.getByRole("link", { name: "Visitar a Miso" });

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
  await page.getByText("Siamés", { exact: true }).click();
  await page.getByLabel(t.adopt.name).fill("Miso");
  let result = await new AxeBuilder({ page }).withTags(wcag).analyze();
  expect(result.violations).toEqual([]);
  await page.getByRole("button", { name: t.adopt.submit }).click();

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Miso");
  await expect(page.getByText("Siamés · Gatito")).toBeVisible();
  await expect(page.getByRole("img", { name: /^Miso: Siamés/ })).toBeVisible();
  await expect(
    page.getByRole("progressbar", { name: t.stats.satiety }),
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
    .selectOption("hat");
  await page.getByRole("radio", { name: "Azul" }).check();
  await page.getByRole("button", { name: t.wardrobe.save }).click();
  await expect(page.getByText(t.wardrobe.saved)).toBeVisible();
  // No walker on the pet's own page.
  await expect(walker(page)).toHaveCount(0);
  result = await new AxeBuilder({ page }).withTags(wcag).analyze();
  expect(result.violations).toEqual([]);

  // Everywhere else it walks along the bottom of the page.
  await page.goto("/es/privacidad/");
  await expect(walker(page)).toBeVisible();
  await page.getByRole("button", { name: "Ocultar a Miso" }).click();
  await expect(walker(page)).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(walker(page)).toHaveCount(0);

  // The pet page brings it back.
  await walkSetting(page).goto();
  await expect(walkSetting(page).box).not.toBeChecked();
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
