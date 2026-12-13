import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AccountPage } from "@/components/account/account-page";
import { ResetPage, VerifyPage } from "@/components/account/token-pages";
import { LegalPage } from "@/components/legal-page";
import { PetPage } from "@/components/pet/pet-page";
import { getDictionary } from "@/content/dictionaries";
import { hasLocale } from "@/i18n/config";
import {
  alternates,
  appPageIds,
  href,
  isAppPage,
  legalPageIds,
  pageFromSlug,
  routes,
  type AppPageId,
  type LegalPageId,
} from "@/i18n/routes";

// One route serves every legal and account page, each with its translated slug.
export const dynamicParams = false;
export function generateStaticParams({
  params: { lang },
}: {
  params: { lang: string };
}) {
  if (!hasLocale(lang)) return [];
  return [...legalPageIds, ...appPageIds].map((page) => ({
    slug: routes[page][lang],
  }));
}

async function resolve(params: PageProps<"/[lang]/[slug]">["params"]) {
  const { lang, slug } = await params;
  const page = hasLocale(lang) ? pageFromSlug(lang, slug) : undefined;
  if (!hasLocale(lang) || !page || page === "home") notFound();
  return { lang, page: page as LegalPageId | AppPageId };
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/[slug]">): Promise<Metadata> {
  const { lang, page } = await resolve(params);
  const t = getDictionary(lang);
  if (isAppPage(page)) {
    const { title, description } = t.account.pages[page];
    // Personal pages: nothing for search engines to index.
    return {
      title,
      description,
      alternates: alternates(page, lang),
      robots: { index: false, follow: false },
    };
  }
  const { title, description } = t.legal[page];
  return { title, description, alternates: alternates(page, lang) };
}

export default async function Page({ params }: PageProps<"/[lang]/[slug]">) {
  const { lang, page } = await resolve(params);
  const t = getDictionary(lang);
  const accountHref = href(lang, "account");
  switch (page) {
    case "account":
      return (
        <AccountPage
          lang={lang}
          t={t.account}
          privacyHref={href(lang, "privacy")}
        />
      );
    case "verify":
      return <VerifyPage t={t.account} accountHref={accountHref} />;
    case "reset":
      return <ResetPage t={t.account} accountHref={accountHref} />;
    case "pet":
      return (
        <PetPage
          lang={lang}
          t={t.pet}
          account={t.account}
          accountHref={accountHref}
        />
      );
    default:
      return <LegalPage lang={lang} page={page} t={t} />;
  }
}
