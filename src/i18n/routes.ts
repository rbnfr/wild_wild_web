import { defaultLocale, hasLocale, locales, type Locale } from "./config";

// Every public page and its slug in each language ("" is the home page).
export const routes = {
  home: { es: "", en: "" },
  legalNotice: { es: "aviso-legal", en: "legal-notice" },
  privacy: { es: "privacidad", en: "privacy" },
  cookies: { es: "cookies", en: "cookies" },
  // Account pages: rendered empty and filled in the browser from /api.
  // Not indexed, and left out of the sitemap and llms.txt.
  account: { es: "cuenta", en: "account" },
  verify: { es: "verificar", en: "verify" },
  reset: { es: "recuperar", en: "reset" },
  pet: { es: "mascota", en: "pet" },
} as const satisfies Record<string, Record<Locale, string>>;

export type PageId = keyof typeof routes;
export const pageIds = Object.keys(routes) as PageId[];
export const legalPageIds = ["legalNotice", "privacy", "cookies"] as const;
export type LegalPageId = (typeof legalPageIds)[number];
export const appPageIds = ["account", "verify", "reset", "pet"] as const;
export type AppPageId = (typeof appPageIds)[number];
// Pages for search engines, the sitemap and llms.txt.
export const indexablePageIds: PageId[] = ["home", ...legalPageIds];
export const isAppPage = (page: PageId): page is AppPageId =>
  (appPageIds as readonly PageId[]).includes(page);

export function href(lang: Locale, page: PageId = "home", hash = ""): string {
  const slug = routes[page][lang];
  return `/${lang}/${slug ? `${slug}/` : ""}${hash}`;
}

export const pageFromSlug = (lang: Locale, slug: string) =>
  pageIds.find((id) => routes[id][lang] === slug);

// The same page in another language, so the switcher keeps the reader in place.
export function translatePath(pathname: string, target: Locale): string {
  const [lang = "", slug = ""] = pathname.split("/").filter(Boolean);
  const page = hasLocale(lang) ? pageFromSlug(lang, slug) : undefined;
  return href(target, page);
}

// hreflang alternates. The home page's x-default is the language detector at "/".
export function alternates(page: PageId, lang: Locale) {
  return {
    canonical: href(lang, page),
    languages: {
      ...Object.fromEntries(locales.map((code) => [code, href(code, page)])),
      "x-default": page === "home" ? "/" : href(defaultLocale, page),
    },
  };
}
