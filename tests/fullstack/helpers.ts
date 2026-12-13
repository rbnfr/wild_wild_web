import { expect, type APIRequestContext, type Page } from "@playwright/test";
import { linkFromLatestEmail } from "./mailpit";

export const PASSWORD = "una frase bastante larga";

/** Creates an account through the API and confirms it in the page. */
export async function signUpAndVerify(
  page: Page,
  request: APIRequestContext,
  baseURL: string,
  email: string,
) {
  const register = await request.post("/api/auth/register", {
    headers: { Origin: new URL(baseURL).origin, "X-Requested-With": "fetch" },
    data: {
      email,
      password: PASSWORD,
      displayName: "Kira",
      locale: "es",
      acceptPrivacy: true,
      ageConfirmed: true,
    },
  });
  expect(register.status()).toBe(202);
  const link = new URL(await linkFromLatestEmail(email, "Confirma tu email"));
  await page.goto(link.pathname + link.hash);
  await expect(page.locator(".form-status:not(:empty)")).toHaveText(
    /Email confirmado/,
  );
}
