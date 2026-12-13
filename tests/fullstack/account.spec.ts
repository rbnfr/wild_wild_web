import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { getDictionary } from "../../src/content/dictionaries";
import { linkFromLatestEmail } from "./mailpit";

const t = getDictionary("es").account;
const wcag = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const password = "una frase bastante larga";

const status = (page: Page) => page.locator(".form-status:not(:empty)");
const accountLink = (page: Page, name: string) =>
  page
    .getByRole("navigation", { name: "Navegación principal" })
    .getByRole("link", { name });

test("an account is created, confirmed by email, used and deleted", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const email = `luna-${Date.now()}@example.com`;

  await page.goto("/es/cuenta/");
  await page
    .getByRole("group", { name: t.tabs.label })
    .getByRole("button", { name: t.tabs.signUp })
    .click();
  await page.getByLabel(t.fields.displayName).fill("Luna");
  await page.getByLabel(t.fields.email).fill(email);
  await page.getByLabel(t.fields.password).fill(password);
  await page.getByRole("checkbox", { name: /política de privacidad/ }).check();
  await page.getByRole("checkbox", { name: t.consent.age }).check();
  await page
    .locator("form.account-form")
    .getByRole("button", { name: t.actions.signUp })
    .click();
  await expect(status(page)).toHaveText(t.messages.checkEmail);

  // Not usable until the email is confirmed.
  const form = page.locator("form.account-form");
  await page
    .getByRole("group", { name: t.tabs.label })
    .getByRole("button", { name: t.tabs.signIn })
    .click();
  await page.getByLabel(t.fields.email).fill(email);
  await page.getByLabel(t.fields.password).fill(password);
  await form.getByRole("button", { name: t.actions.signIn }).click();
  await expect(status(page)).toHaveText(t.errors.email_not_verified);

  const link = await linkFromLatestEmail(email, "Confirma tu email");
  const verify = new URL(link);
  await page.goto(verify.pathname + verify.hash);
  await expect(status(page)).toHaveText(t.messages.verified);
  // The token leaves the address bar once read.
  expect(new URL(page.url()).hash).toBe("");
  await expect(accountLink(page, t.nav.account)).toBeVisible();

  await page.getByRole("link", { name: t.actions.goToAccount }).click();
  await expect(page.locator(".account-greeting")).toContainText("Hola, Luna");
  const result = await new AxeBuilder({ page }).withTags(wcag).analyze();
  expect(result.violations).toEqual([]);

  await page.getByLabel(t.fields.displayName).fill("Kira");
  await page.getByRole("button", { name: t.actions.save }).click();
  await expect(status(page)).toHaveText(t.messages.saved);
  await expect(page.locator(".account-greeting")).toContainText("Hola, Kira");

  await page.getByRole("button", { name: t.actions.signOut }).click();
  await expect(accountLink(page, t.nav.signIn)).toBeVisible();
  await expect(page.getByLabel(t.fields.password)).toBeVisible();

  await page.getByLabel(t.fields.email).fill(email);
  await page.getByLabel(t.fields.password).fill("contraseña equivocada");
  await form.getByRole("button", { name: t.actions.signIn }).click();
  await expect(status(page)).toHaveText(t.errors.bad_credentials);
  await page.getByLabel(t.fields.password).fill(password);
  await form.getByRole("button", { name: t.actions.signIn }).click();
  await expect(page.locator(".account-greeting")).toContainText("Kira");

  // A reload keeps the session; other pages see it through the hint cookie.
  await page.reload();
  await expect(page.locator(".account-greeting")).toContainText("Kira");
  await page.goto("/es/");
  await expect(accountLink(page, t.nav.account)).toBeVisible();

  await page.goto("/es/cuenta/");
  await page.getByRole("button", { name: t.actions.deleteAccount }).click();
  await page.getByLabel(t.fields.currentPassword).last().fill(password);
  await page.getByRole("button", { name: t.actions.confirmDelete }).click();
  await expect(status(page)).toHaveText(t.messages.deleted);
  await expect(accountLink(page, t.nav.signIn)).toBeVisible();
  const cookies = await page.context().cookies();
  expect(cookies.map((cookie) => cookie.name)).not.toContain("pet");

  await page.getByLabel(t.fields.email).fill(email);
  await page.getByLabel(t.fields.password).fill(password);
  await form.getByRole("button", { name: t.actions.signIn }).click();
  await expect(status(page)).toHaveText(t.errors.bad_credentials);
  expect(errors).toEqual([]);
});

test("a forgotten password is reset from the emailed link", async ({
  page,
  request,
}) => {
  const email = `kira-${Date.now()}@example.com`;
  const register = await request.post("/api/auth/register", {
    headers: {
      Origin: new URL(test.info().project.use.baseURL!).origin,
      "X-Requested-With": "fetch",
    },
    data: {
      email,
      password,
      displayName: "Kira",
      locale: "es",
      acceptPrivacy: true,
      ageConfirmed: true,
    },
  });
  expect(register.status()).toBe(202);
  const verify = new URL(await linkFromLatestEmail(email, "Confirma tu email"));
  await page.goto(verify.pathname + verify.hash);
  await expect(status(page)).toHaveText(t.messages.verified);
  await page.context().clearCookies();

  await page.goto("/es/cuenta/");
  await page.getByRole("button", { name: t.actions.forgot }).click();
  await page.getByLabel(t.fields.email).fill(email);
  await page.getByRole("button", { name: t.actions.sendReset }).click();
  await expect(status(page)).toHaveText(t.messages.resetSent);

  const link = new URL(
    await linkFromLatestEmail(email, "Restablece tu contraseña"),
  );
  await page.goto(link.pathname + link.hash);
  await page.getByLabel(t.fields.newPassword).fill("otra frase igual de larga");
  await page.getByRole("button", { name: t.actions.setPassword }).click();
  await expect(status(page)).toHaveText(t.messages.resetDone);

  // The same link cannot be used twice (load another page first so the
  // second visit is a real navigation, not a fragment change).
  await page.goto("/es/");
  await page.goto(link.pathname + link.hash);
  await page.getByLabel(t.fields.newPassword).fill("una tercera frase larga");
  await page.getByRole("button", { name: t.actions.setPassword }).click();
  await expect(status(page)).toHaveText(t.errors.invalid_token);
});
