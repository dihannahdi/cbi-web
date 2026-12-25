import { i18n, type Locale } from "@/i18n-config";
import { SITE_CONFIG } from "@/utils/seo";

const API_URL = (process.env.NEXT_PUBLIC_URL_API || "https://backend.centrabiotechindonesia.com").trim();

// Site section -> Strapi collection that serves it.
const COLLECTIONS = { blog: "blogs", news: "articles" } as const;

async function hasTranslation(section: keyof typeof COLLECTIONS, slug: string, locale: Locale): Promise<boolean> {
  try {
    const response = await fetch(
      `${API_URL}/api/${COLLECTIONS[section]}?filters[slug][$eq]=${encodeURIComponent(slug)}&fields[0]=slug&locale=${locale}`,
      { next: { revalidate: 600 }, headers: { "Content-Type": "application/json" } }
    );
    if (!response.ok) return false;
    const json = await response.json();
    return (json?.data?.length ?? 0) > 0;
  } catch {
    return false;
  }
}

/**
 * Canonical + hreflang for an article that is known to exist in `lang`.
 *
 * Other languages are listed only when that translation exists in the CMS:
 * advertising /en/blog/<slug> for Indonesian-only articles sent Googlebot to
 * over a thousand 404s (found 2026-12-23).
 */
export async function getArticleAlternates(section: keyof typeof COLLECTIONS, slug: string, lang: Locale) {
  const available = await Promise.all(
    i18n.locales.map(async (locale) => locale === lang || (await hasTranslation(section, slug, locale)))
  );
  const url = (locale: Locale) => `${SITE_CONFIG.url}/${locale}/${section}/${slug}`;
  const locales = i18n.locales.filter((_, index) => available[index]);
  const languages: Record<string, string> = Object.fromEntries(locales.map((locale) => [locale, url(locale)]));
  languages["x-default"] = url(locales.includes(i18n.defaultLocale) ? i18n.defaultLocale : lang);

  return { canonical: url(lang), languages };
}
