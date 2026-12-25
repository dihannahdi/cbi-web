import { Locale } from "@/i18n-config";

/**
 * Maps a Strapi-authored blog article's topic signals (slug, title, and the
 * `focus_keyphrase` SEO field) to 0-2 of Centra Biotech's own product pages.
 *
 * Why this exists: GSC (last 28 days, checked 2026-09-15) shows almost all
 * organic traffic lands on informational /blog/* articles, which convert far
 * worse than the commercial /produk-layanan/pertanian/* pages on the same
 * topic (example: the humic-acid dosage article gets 37,840 impressions with
 * no link to BLACK TURBO, CBI's own humic acid product, while that product
 * page's CTR is 7-23% on matching queries). Article bodies come from Strapi
 * at runtime, so 1,000+ articles can't be hand-edited - this single mapping,
 * consumed by components/media/article-detail/BlogProductLinks.tsx, is the
 * one place that bridges every article to the right product automatically.
 *
 * Every blurb below is a short, neutral category description taken from the
 * product's own live page copy under
 * app/[lang]/produk-layanan/pertanian/<slug>/page.tsx (`description` field,
 * checked 2026-09-15) - never a number, dosage, price, or certification.
 * See utils/productSEOData.ts's header comment for the fabricated-data
 * incident this repo already had once; don't repeat it here.
 *
 * Confidence rule: a wrong product link is worse than no link. Buckets are
 * checked in order from most specific to broadest, and a bucket only fires
 * on an actual keyword match - there is no default/fallback product.
 *
 * Deviation from the original brief worth flagging: the brief suggested
 * "azotobacter / penambat nitrogen" -> BIOJAGAT. Checked against the live
 * pages (grep for "azotobacter"/"nitrogen" under produk-layanan/pertanian):
 * BIOJAGAT's own page never mentions Azotobacter or nitrogen at all - it
 * self-describes as a plain "pupuk organik cair (POC)", the same framing as
 * RAJABIO. FLORAONE's solid variant explicitly lists Azotobacter in its
 * microbe consortium (floraone-pupuk-hayati-padat/page.tsx:150), and SIMBIOS
 * explicitly claims "mikroorganisme penambat nitrogen"
 * (simbios-pupuk-hayati-cair/page.tsx:790). So the nitrogen-fixing bucket
 * below points to SIMBIOS + FLORAONE instead, and BIOJAGAT is reached
 * through the POC bucket alongside RAJABIO, which matches what BIOJAGAT's
 * own page actually says about itself.
 */

export interface BlogProductLink {
  name: string;
  href: string;
  blurb: string;
}

interface BlogProductLinkInput {
  slug: string;
  title?: string;
  focusKeyphrase?: string;
  lang: Locale;
}

interface ProductCopy {
  /**
   * Segment under /produk-layanan/. Defaults to "pertanian" because the
   * original eight entries are all crop products. Livestock and fishery
   * targets set it explicitly.
   */
  section?: "pertanian" | "peternakan" | "perikanan";
  slug: string;
  name: Record<Locale, string>;
  blurb: Record<Locale, string>;
}

const BLACKTURBO: ProductCopy = {
  slug: "blackturbo-asam-humat-cair",
  name: {
    id: "BLACK TURBO - Asam Humat Cair",
    en: "BLACK TURBO - Liquid Humic Acid",
  },
  blurb: {
    id: "Asam humat cair untuk memperbaiki struktur tanah dan penyerapan hara.",
    en: "Liquid humic acid to improve soil structure and nutrient uptake.",
  },
};

const BIOKALSI: ProductCopy = {
  slug: "biokalsi-dolomit-pembenah-tanah",
  name: {
    id: "BIOKALSI - Dolomit Pembenah Tanah",
    en: "BIOKALSI - Dolomite Soil Conditioner",
  },
  blurb: {
    id: "Dolomit pembenah tanah untuk menetralkan pH tanah asam.",
    en: "Dolomite soil conditioner to neutralize acidic soil pH.",
  },
};

const RAJABIO: ProductCopy = {
  slug: "rajabio-pupuk-organik-cair",
  name: {
    id: "RAJABIO - Pupuk Organik Cair",
    en: "RAJABIO - Liquid Organic Fertilizer",
  },
  blurb: {
    id: "Pupuk organik cair untuk menyuburkan tanah dan tanaman.",
    en: "Liquid organic fertilizer to nourish soil and plants.",
  },
};

const BIOJAGAT: ProductCopy = {
  slug: "biojagat-pupuk-hayati-cair",
  name: {
    id: "BIOJAGAT - Pupuk Organik Cair",
    en: "BIOJAGAT - Liquid Organic Fertilizer",
  },
  blurb: {
    id: "Pupuk organik cair dengan mikroorganisme menguntungkan untuk kesuburan tanah.",
    en: "Liquid organic fertilizer with beneficial microorganisms for soil fertility.",
  },
};

const FLORAONE_CAIR: ProductCopy = {
  slug: "floraone-pupuk-hayati",
  name: {
    id: "FLORAONE - Pupuk Hayati Cair",
    en: "FLORAONE - Liquid Biofertilizer",
  },
  blurb: {
    id: "Pupuk hayati cair dengan konsorsium mikroba untuk kesehatan tanah.",
    en: "Liquid biofertilizer with a microbial consortium for soil health.",
  },
};

const FLORAONE_PADAT: ProductCopy = {
  slug: "floraone-pupuk-hayati-padat",
  name: {
    id: "FLORAONE - Pupuk Hayati Padat",
    en: "FLORAONE - Solid Biofertilizer",
  },
  blurb: {
    id: "Pupuk hayati padat dengan konsorsium mikroba untuk kesuburan tanah.",
    en: "Solid biofertilizer with a microbial consortium for soil fertility.",
  },
};

const SIMBIOS: ProductCopy = {
  slug: "simbios-pupuk-hayati-cair",
  name: {
    id: "SIMBIOS - Pupuk Hayati Cair",
    en: "SIMBIOS - Liquid Biofertilizer",
  },
  blurb: {
    id: "Pupuk hayati cair dengan mikroorganisme penambat nitrogen dan pelarut fosfat.",
    en: "Liquid biofertilizer with nitrogen-fixing and phosphate-solubilizing microorganisms.",
  },
};

const BIOKILLER: ProductCopy = {
  slug: "biokiller-insektisida-hayati",
  name: {
    id: "BIO KILLER - Insektisida Hayati",
    en: "BIO KILLER - Biological Insecticide",
  },
  blurb: {
    id: "Insektisida hayati untuk pengendalian hama tanaman.",
    en: "Biological insecticide for crop pest control.",
  },
};

/**
 * LIVESTOCK AND FISHERY TARGETS (added 2026-09-15)
 *
 * These four are CATEGORY pages, not single products, so the copy below is a
 * category description rather than a product claim. Every string is condensed
 * from that page's own dictionary entry in dictionaries/id.json and en.json
 * (`products.livestockUnggas`, `products.livestockRuminant`,
 * `products.fisheryBiofloc`, `products.fisheryUdang`) - nothing here is
 * invented. Added because high-impression livestock and fishery articles were
 * falling through with no destination at all: /id/blog/
 * fermentasi-ampas-tahu-untuk-pakan-ternak alone drew 8,618 impressions in the
 * 28 days to 2026-09-15, and pupuk-kandang-ayam-cara-fermentasi-yang-benar
 * another 7,793, with nowhere commercial to send the reader.
 */
const UNGGAS: ProductCopy = {
  section: "peternakan",
  slug: "unggas",
  name: {
    id: "Bioteknologi Unggas",
    en: "Poultry Biotechnology",
  },
  blurb: {
    id: "Probiotik dan bioaktivator untuk ayam broiler, petelur, dan bebek.",
    en: "Probiotics and bioactivators for broilers, layers, and ducks.",
  },
};

const RUMINANSIA: ProductCopy = {
  section: "peternakan",
  slug: "ruminant",
  name: {
    id: "Bioteknologi Ruminansia",
    en: "Ruminant Biotechnology",
  },
  blurb: {
    id: "Probiotik dan suplemen pakan untuk sapi, kambing, dan domba.",
    en: "Probiotics and feed supplements for cattle, goats, and sheep.",
  },
};

const BIOFLOK: ProductCopy = {
  section: "perikanan",
  slug: "biofloc",
  name: {
    id: "Bioteknologi Sistem Bioflok",
    en: "Biofloc System Biotechnology",
  },
  blurb: {
    id: "Probiotik sistem bioflok untuk budidaya lele, nila, dan gurame.",
    en: "Biofloc-system probiotics for catfish, tilapia, and gourami farming.",
  },
};

const UDANG: ProductCopy = {
  section: "perikanan",
  slug: "udang",
  name: {
    id: "Bioteknologi Udang",
    en: "Shrimp Biotechnology",
  },
  blurb: {
    id: "Probiotik akuakultur untuk udang vannamei dan windu.",
    en: "Aquaculture probiotics for vannamei and black tiger shrimp.",
  },
};

function toLink(product: ProductCopy, lang: Locale): BlogProductLink {
  const section = product.section ?? "pertanian";
  return {
    name: product.name[lang],
    href: `/${lang}/produk-layanan/${section}/${product.slug}`,
    blurb: product.blurb[lang],
  };
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * True on a match. A single-word keyword (no space) is matched with word
 * boundaries so short/common words - "hama", "poc", "kapur" - don't fire
 * inside an unrelated longer word. A multi-word phrase is already specific
 * enough to match as a plain substring.
 */
function hasKeyword(haystack: string, keyword: string): boolean {
  if (!keyword.includes(" ")) {
    return new RegExp(`\\b${escapeRegExp(keyword)}\\b`, "i").test(haystack);
  }
  return haystack.includes(keyword);
}

function matchesAny(haystack: string, keywords: string[]): boolean {
  return keywords.some((keyword) => hasKeyword(haystack, keyword));
}

/**
 * Pure function: article topic signals in, 0-2 product entries out.
 */
export function getBlogProductLinks({
  slug,
  title,
  focusKeyphrase,
  lang,
}: BlogProductLinkInput): BlogProductLink[] {
  const haystack = [slug.replace(/-/g, " "), title, focusKeyphrase]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (!haystack.trim()) return [];

  const wantsSolidVariant = matchesAny(haystack, ["padat", "granul"]);

  // 0. Fishery and livestock run BEFORE the crop buckets, because an article
  //    about pond or feed biology would otherwise fall through to a crop
  //    product or to nothing at all.
  //
  //    MANURE GUARD. An animal noun in a title does not make it a livestock
  //    article. "pupuk kandang ayam cara fermentasi yang benar" (7,793
  //    impressions) and "pupuk kandang kambing keunggulan dan penggunaan"
  //    (2,826) are both about turning manure into CROP fertiliser; routing
  //    them to a poultry or ruminant page would be plainly wrong. Detect the
  //    fertiliser framing once, here, instead of trying to keep every animal
  //    noun out of the keyword lists below - that approach already let
  //    "kambing" slip through.
  const isManureOrCompostArticle = matchesAny(haystack, [
    "pupuk kandang",
    "kotoran",
    "kompos",
    "manure",
    "compost",
  ]);

  if (!isManureOrCompostArticle) {
  // 0a. Shrimp -> UDANG (checked before general fishery: a shrimp article is
  //     always also a pond article, but not the other way round)
  if (matchesAny(haystack, ["udang", "vannamei", "windu", "tambak"])) {
    return [toLink(UDANG, lang)];
  }

  // 0b. Fish / pond aquaculture -> BIOFLOK
  if (
    matchesAny(haystack, [
      "bioflok",
      "biofloc",
      "akuakultur",
      "budidaya ikan",
      "kolam ikan",
      "lele",
      "nila",
      "gurame",
      "probiotik ikan",
      "kualitas air kolam",
    ])
  ) {
    return [toLink(BIOFLOK, lang)];
  }

  // 0c. Ruminants -> RUMINANSIA
  if (
    matchesAny(haystack, [
      "ruminansia",
      "rumen",
      "sapi potong",
      "sapi perah",
      "kambing",
      "domba",
    ])
  ) {
    return [toLink(RUMINANSIA, lang)];
  }

  // 0d. Poultry -> UNGGAS
  if (
    matchesAny(haystack, ["unggas", "broiler", "petelur", "ayam potong", "bebek"])
  ) {
    return [toLink(UNGGAS, lang)];
  }

  // 0e. Generic animal feed with no species signal -> both livestock pages
  if (matchesAny(haystack, ["pakan ternak", "pakan fermentasi", "probiotik ternak"])) {
    return [toLink(RUMINANSIA, lang), toLink(UNGGAS, lang)];
  }
  } // end manure guard

  // 1. Humic acid -> BLACK TURBO
  if (matchesAny(haystack, ["asam humat", "humat", "black turbo", "blackturbo"])) {
    return [toLink(BLACKTURBO, lang)];
  }

  // 2. Dolomite / soil conditioner -> BIOKALSI
  if (matchesAny(haystack, ["dolomit", "pembenah tanah", "kapur pertanian", "kapur"])) {
    return [toLink(BIOKALSI, lang)];
  }

  // 3. Nitrogen-fixing microbes -> SIMBIOS + FLORAONE (see the header
  //    comment above for why this replaces the brief's suggested BIOJAGAT).
  if (
    matchesAny(haystack, [
      "azotobacter",
      "penambat nitrogen",
      "pengikat nitrogen",
      "fiksasi nitrogen",
      "nitrogen fixation",
    ])
  ) {
    return [
      toLink(SIMBIOS, lang),
      toLink(wantsSolidVariant ? FLORAONE_PADAT : FLORAONE_CAIR, lang),
    ];
  }

  // 4. Insecticide / pest control -> BIO KILLER
  if (matchesAny(haystack, ["insektisida", "hama", "wereng", "pestisida"])) {
    return [toLink(BIOKILLER, lang)];
  }

  // 5. Liquid organic fertilizer / POC -> RAJABIO + BIOJAGAT (both
  //    self-describe as "pupuk organik cair (POC)" on their own live pages)
  if (matchesAny(haystack, ["pupuk organik cair", "poc"])) {
    return [toLink(RAJABIO, lang), toLink(BIOJAGAT, lang)];
  }

  // 6. Biofertilizer / beneficial microbes (broadest bucket, checked last)
  //    -> FLORAONE + SIMBIOS
  if (
    matchesAny(haystack, [
      "pupuk hayati",
      "mikroba",
      "biofertilizer",
      "biological fertilizer",
    ])
  ) {
    return [
      toLink(wantsSolidVariant ? FLORAONE_PADAT : FLORAONE_CAIR, lang),
      toLink(SIMBIOS, lang),
    ];
  }

  return [];
}
