import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { getDictionary } from "../../src/content/dictionaries";
import { locales } from "../../src/i18n/config";
import { appPageIds, href } from "../../src/i18n/routes";

// The static preview has no PHP: these tests cover what the exported pages
// do on their own. tests/fullstack covers them against the real API.
const wcag = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

for (const lang of locales)
  for (const pageId of appPageIds) {
    const path = href(lang, pageId);
    test(`${path} is private, accessible and calls no API without a session`, async ({
      page,
    }) => {
      const errors: string[] = [];
      const apiCalls: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      page.on("request", (request) => {
        if (new URL(request.url()).pathname.startsWith("/api/"))
          apiCalls.push(request.url());
      });
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      const t = getDictionary(lang).account;
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        t.pages[pageId].title,
      );
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        "content",
        "noindex, nofollow",
      );
      if (pageId === "verify" || pageId === "reset")
        await expect(page.locator(".form-status[role=alert]")).toHaveText(
          t.errors.missingToken,
        );
      // Without a session the pet page only invites the visitor to sign in.
      if (pageId === "pet")
        await expect(
          page.getByRole("link", { name: getDictionary(lang).pet.signInLink }),
        ).toHaveAttribute("href", href(lang, "account"));
      const result = await new AxeBuilder({ page }).withTags(wcag).analyze();
      expect(result.violations).toEqual([]);
      expect(apiCalls).toEqual([]);
      expect(errors).toEqual([]);
    });
  }

test("the header leads to the account page and its forms switch", async ({
  page,
}) => {
  const t = getDictionary("es").account;
  await page.goto("/es/");
  await page
    .getByRole("navigation", { name: "Navegación principal" })
    .getByRole("link", { name: t.nav.signIn })
    .click();
  await expect(page).toHaveURL(/\/es\/cuenta\/$/);
  await expect(page.getByLabel(t.fields.email)).toBeVisible();
  await expect(page.getByLabel(t.fields.displayName)).toHaveCount(0);

  const tabs = page.getByRole("group", { name: t.tabs.label });
  await tabs.getByRole("button", { name: t.tabs.signUp }).click();
  await expect(
    tabs.getByRole("button", { name: t.tabs.signUp }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel(t.fields.displayName)).toBeVisible();
  await expect(
    page.getByRole("checkbox", { name: t.consent.age }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: t.consent.privacyLink }),
  ).toHaveAttribute("href", "/es/privacidad/");

  await tabs.getByRole("button", { name: t.tabs.signIn }).click();
  await page.getByRole("button", { name: t.actions.forgot }).click();
  await expect(
    page.getByRole("button", { name: t.actions.sendReset }),
  ).toBeVisible();
});

test("without PHP the account page explains the server is unreachable", async ({
  page,
}) => {
  const t = getDictionary("en").account;
  await page.goto("/en/account/");
  await page.getByLabel(t.fields.email).fill("someone@example.com");
  await page.getByLabel(t.fields.password).fill("a long enough password");
  await page
    .locator("form.account-form")
    .getByRole("button", { name: t.actions.signIn })
    .click();
  await expect(page.locator(".form-status[role=alert]")).toHaveText(
    t.errors.unavailable,
  );
});
