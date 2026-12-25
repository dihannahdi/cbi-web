import React from "react";
import Link from "next/link";
import { Metadata } from "next";

import { SITE_CONFIG, normalizeSeoTitle } from "@/utils/seo";
import {
  generateServiceSchema,
  generateBreadcrumbSchema,
  generateFAQSchema,
  generateWebPageSchema,
  MultipleStructuredData,
} from "@/utils/structuredData";
import { getBusinessWhatsAppNumber } from "@/utils/whatsappContact";

import { Locale, i18n } from "@/i18n-config";

export const revalidate = 3600;

export async function generateStaticParams() {
  return i18n.locales.map((locale) => ({ lang: locale }));
}

/**
 * MAKLON (CONTRACT MANUFACTURING) LANDING PAGE
 *
 * Why this page exists (2026-09-15 SEO audit):
 * Google Search Console returned ZERO impressions for every query containing
 * "maklon" over the 28 days to 2026-09-15 - not a low click-through rate, no
 * visibility at all. The cause was not ranking: no route, no sitemap entry, and
 * no `page.tsx` anywhere in the repo contained the word. Meanwhile
 * `utils/seo.ts` describes the site as "OPTIMIZED FOR: Maklon services, B2B
 * manufacturing" and carries a full maklon keyword block, and
 * `components/home/SEOLinksSection.tsx` links the phrase "jasa maklon pupuk"
 * with no destination that targets it. This page is that destination.
 *
 * COPY DISCIPLINE - read before editing:
 * Every factual claim below is sourced from SITE_CONFIG (credentials,
 * certifications, capabilities, flagshipProducts) or is definitional. There are
 * deliberately NO minimum order quantities, prices, production-capacity figures,
 * turnaround times, or client names, because none of those exist as verified
 * data in this repo or the CMS. `utils/productSEOData.ts` documents what
 * happened the last time invented commercial values shipped into structured
 * data. Do not add a number here that you cannot point at a source for.
 */

const CONTACT_MESSAGE: Record<Locale, string> = {
  id: "Halo CBI, saya ingin konsultasi mengenai jasa maklon pupuk.",
  en: "Hello CBI, I would like to discuss fertilizer contract manufacturing.",
};

/**
 * Typed explicitly rather than inferred with `as const`. With `as const` the
 * two locale objects become distinct readonly tuple types, so `translations[lang]`
 * is a union and `t.scope.map(...)` fails to compile ("each member has
 * signatures, but none of those signatures are compatible"). This repo builds
 * with `typescript: { ignoreBuildErrors: false }`, so that would break the build.
 */
interface MaklonCopy {
  metaTitle: string;
  metaDescription: string;
  breadcrumbHome: string;
  breadcrumbCurrent: string;
  h1: string;
  heroLead: string;
  ctaPrimary: string;
  ctaSecondary: string;
  whatTitle: string;
  whatBody: string;
  scopeTitle: string;
  scopeIntro: string;
  scope: Array<{ name: string; desc: string }>;
  capabilityTitle: string;
  capabilities: string[];
  credentialTitle: string;
  credentialIntro: string;
  processTitle: string;
  processIntro: string;
  process: Array<{ step: string; desc: string }>;
  faqTitle: string;
  faqs: Array<{ question: string; answer: string }>;
  closingTitle: string;
  closingBody: string;
  addressLabel: string;
}

const translations: Record<Locale, MaklonCopy> = {
  id: {
    metaTitle: "Jasa Maklon Pupuk Organik & Hayati",
    metaDescription:
      "Jasa maklon pupuk organik dan pupuk hayati oleh PT Centra Biotech Indonesia. Produsen dengan pengalaman 14+ tahun, produk bersertifikat Izin Edar Kementan RI, SNI, dan TKDN. Konsultasikan formulasi dan private label Anda.",
    breadcrumbHome: "Beranda",
    breadcrumbCurrent: "Jasa Maklon Pupuk",
    h1: "Jasa Maklon Pupuk Organik dan Pupuk Hayati",
    heroLead:
      "PT Centra Biotech Indonesia memproduksi pupuk hayati, pupuk organik cair, insektisida hayati, dan pembenah tanah untuk merek Anda. Pengalaman 14+ tahun sebagai produsen, dengan lini produk sendiri yang telah mengantongi Izin Edar Kementerian Pertanian RI.",
    ctaPrimary: "Konsultasi via WhatsApp",
    ctaSecondary: "Lihat Produk Kami",
    whatTitle: "Apa Itu Maklon Pupuk",
    whatBody:
      "Maklon pupuk adalah kerja sama produksi: Anda membawa merek dan pasarnya, pabrik yang memproduksi. Anda tidak perlu membangun fasilitas fermentasi, laboratorium, maupun lini pengisian sendiri. Model ini juga dikenal sebagai toll manufacturing, contract manufacturing, atau OEM pupuk.",
    scopeTitle: "Yang Bisa Dimaklonkan",
    scopeIntro:
      "Kategori produk yang kami produksi, sesuai lini produk yang sudah berjalan di CBI:",
    scope: [
      {
        name: "Pupuk Hayati Cair",
        desc: "Formulasi berbasis mikroba fungsional. Lini produk kami sendiri di kategori ini adalah FLORAONE dan SIMBIOS.",
      },
      {
        name: "Pupuk Organik Cair",
        desc: "Pupuk organik cair untuk aplikasi kocor maupun semprot. Lini produk kami di kategori ini adalah RAJABIO.",
      },
      {
        name: "Insektisida Hayati Cair",
        desc: "Pengendali hama berbasis agens hayati. Lini produk kami di kategori ini adalah BIO KILLER.",
      },
      {
        name: "Pembenah Tanah",
        desc: "Asam humat cair dan dolomit untuk perbaikan struktur serta pH tanah.",
      },
    ],
    capabilityTitle: "Kapabilitas Produksi",
    capabilities: [
      "Volume kecil hingga skala industri",
      "Private label dengan merek Anda sendiri",
      "Kapasitas produksi besar",
      "Siap ekspor",
    ],
    credentialTitle: "Dasar Kepercayaan",
    credentialIntro:
      "Sertifikasi dan standar yang melekat pada operasi produksi kami:",
    processTitle: "Alur Kerja Sama",
    processIntro:
      "Alur di bawah ini adalah kerangka umum. Detail, lini waktu, dan komitmen volume ditentukan pada saat konsultasi.",
    process: [
      {
        step: "Konsultasi",
        desc: "Sampaikan target pasar, kategori produk, dan spesifikasi yang Anda inginkan.",
      },
      {
        step: "Formulasi",
        desc: "Tim kami menyusun formulasi yang sesuai dengan kebutuhan dan kategori produk tersebut.",
      },
      {
        step: "Uji Mutu",
        desc: "Pengujian mutu dan efektivitas sebelum produksi berjalan.",
      },
      {
        step: "Produksi",
        desc: "Produksi dijalankan sesuai volume yang disepakati, dari skala kecil hingga industri.",
      },
      {
        step: "Pengemasan",
        desc: "Pengemasan dan pelabelan dengan merek Anda sendiri.",
      },
    ],
    faqTitle: "Pertanyaan yang Sering Diajukan",
    faqs: [
      {
        question: "Apa itu jasa maklon pupuk?",
        answer:
          "Maklon pupuk adalah kerja sama di mana produsen memproduksi pupuk untuk merek pihak lain. Pemilik merek menangani pemasaran dan penjualan, sementara produsen menangani formulasi, produksi, dan pengemasan. Istilah lain untuk model ini adalah toll manufacturing, contract manufacturing, atau OEM.",
      },
      {
        question: "Produk apa saja yang bisa dimaklonkan di Centra Biotech Indonesia?",
        answer:
          "Kategori yang kami produksi adalah pupuk hayati cair, pupuk organik cair, insektisida hayati cair, dan pembenah tanah seperti asam humat cair serta dolomit. Kategori ini sama dengan lini produk kami sendiri, yaitu FLORAONE, RAJABIO, BIO KILLER, dan SIMBIOS.",
      },
      {
        question: "Apakah bisa memakai merek sendiri?",
        answer:
          "Bisa. Private label termasuk kapabilitas produksi kami, sehingga produk diproduksi dan dikemas dengan merek Anda sendiri.",
      },
      {
        question: "Berapa volume minimum pemesanan?",
        answer:
          "Volume ditentukan pada saat konsultasi. Kami menangani produksi dari volume kecil hingga skala industri, sehingga besaran minimum menyesuaikan kategori produk dan kemasan yang dipilih. Hubungi kami untuk angka yang sesuai dengan rencana Anda.",
      },
      {
        question: "Sertifikasi apa yang dimiliki Centra Biotech Indonesia?",
        answer:
          "Lini produk kami telah mengantongi Izin Edar Kementerian Pertanian RI serta melewati Uji Mutu dan Efektivitas. Operasi kami juga mengacu pada standar GMP, TKDN, SNI, dan LeSOS.",
      },
      {
        question: "Berapa lama pengalaman Centra Biotech Indonesia?",
        answer:
          "Lebih dari 14 tahun sebagai produsen pupuk hayati, pupuk organik, dan insektisida hayati di Indonesia.",
      },
    ],
    closingTitle: "Diskusikan Rencana Produksi Anda",
    closingBody:
      "Sampaikan kategori produk dan target pasar Anda, dan kami bantu petakan langkah berikutnya.",
    addressLabel: "Pabrik dan kantor",
  },
  en: {
    metaTitle: "Fertilizer Contract Manufacturing (Maklon) Services",
    metaDescription:
      "Organic and biological fertilizer contract manufacturing by PT Centra Biotech Indonesia. A manufacturer with 14+ years of experience and a product line certified by the Indonesian Ministry of Agriculture, SNI, and TKDN. Discuss your formulation and private label.",
    breadcrumbHome: "Home",
    breadcrumbCurrent: "Contract Manufacturing",
    h1: "Organic and Biological Fertilizer Contract Manufacturing",
    heroLead:
      "PT Centra Biotech Indonesia produces biological fertilizers, liquid organic fertilizers, biological insecticides, and soil conditioners under your brand. Over 14 years as a manufacturer, with our own product line certified by the Indonesian Ministry of Agriculture.",
    ctaPrimary: "Talk to us on WhatsApp",
    ctaSecondary: "See our products",
    whatTitle: "What Contract Manufacturing Means",
    whatBody:
      "Contract manufacturing, known locally as maklon, is a production partnership: you bring the brand and the market, we run the production. There is no need to build your own fermentation facility, laboratory, or filling line. The model is also called toll manufacturing or OEM.",
    scopeTitle: "What We Can Manufacture",
    scopeIntro:
      "Product categories we produce, matching the product lines already running at CBI:",
    scope: [
      {
        name: "Liquid Biological Fertilizer",
        desc: "Functional microbe based formulations. Our own lines in this category are FLORAONE and SIMBIOS.",
      },
      {
        name: "Liquid Organic Fertilizer",
        desc: "Liquid organic fertilizer for both drench and foliar application. Our own line in this category is RAJABIO.",
      },
      {
        name: "Liquid Biological Insecticide",
        desc: "Biological agent based pest control. Our own line in this category is BIO KILLER.",
      },
      {
        name: "Soil Conditioner",
        desc: "Liquid humic acid and dolomite for soil structure and pH correction.",
      },
    ],
    capabilityTitle: "Production Capability",
    capabilities: [
      "Small to industrial volumes",
      "Private label under your own brand",
      "Large production capacity",
      "Export ready",
    ],
    credentialTitle: "Basis for Trust",
    credentialIntro:
      "Certifications and standards attached to our production operation:",
    processTitle: "How the Partnership Works",
    processIntro:
      "The flow below is a general framework. Details, timelines, and volume commitments are set during consultation.",
    process: [
      {
        step: "Consultation",
        desc: "Tell us your target market, product category, and the specification you have in mind.",
      },
      {
        step: "Formulation",
        desc: "Our team builds a formulation that fits that need and product category.",
      },
      {
        step: "Quality Testing",
        desc: "Quality and efficacy testing before production runs.",
      },
      {
        step: "Production",
        desc: "Production runs at the agreed volume, from small batches to industrial scale.",
      },
      {
        step: "Packaging",
        desc: "Packaging and labelling under your own brand.",
      },
    ],
    faqTitle: "Frequently Asked Questions",
    faqs: [
      {
        question: "What is fertilizer contract manufacturing?",
        answer:
          "Contract manufacturing is an arrangement where a producer manufactures fertilizer for another company's brand. The brand owner handles marketing and sales while the producer handles formulation, production, and packaging. The model is also called toll manufacturing, maklon, or OEM.",
      },
      {
        question: "Which products can Centra Biotech Indonesia manufacture?",
        answer:
          "We produce liquid biological fertilizer, liquid organic fertilizer, liquid biological insecticide, and soil conditioners such as liquid humic acid and dolomite. These are the same categories as our own lines: FLORAONE, RAJABIO, BIO KILLER, and SIMBIOS.",
      },
      {
        question: "Can I use my own brand?",
        answer:
          "Yes. Private label is part of our production capability, so products are manufactured and packaged under your own brand.",
      },
      {
        question: "What is the minimum order volume?",
        answer:
          "Volume is set during consultation. We handle production from small volumes through to industrial scale, so the minimum depends on the product category and packaging chosen. Contact us for a figure that matches your plan.",
      },
      {
        question: "What certifications does Centra Biotech Indonesia hold?",
        answer:
          "Our product lines hold distribution permits from the Indonesian Ministry of Agriculture and have passed quality and efficacy testing. Our operation also follows GMP, TKDN, SNI, and LeSOS standards.",
      },
      {
        question: "How long has Centra Biotech Indonesia been operating?",
        answer:
          "More than 14 years as a producer of biological fertilizer, organic fertilizer, and biological insecticide in Indonesia.",
      },
    ],
    closingTitle: "Discuss Your Production Plan",
    closingBody:
      "Tell us your product category and target market, and we will help map the next step.",
    addressLabel: "Factory and office",
  },
};

const PATH = "maklon-pupuk";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const t = translations[lang] ?? translations.id;
  const url = `${SITE_CONFIG.url}/${lang}/${PATH}`;

  return {
    title: { absolute: normalizeSeoTitle(t.metaTitle) },
    description: t.metaDescription,
    keywords: [
      "maklon pupuk",
      "maklon pupuk hayati",
      "maklon pupuk organik",
      "jasa maklon pupuk",
      "pabrik pupuk hayati",
      "produsen pupuk organik",
      "private label pupuk",
      "toll manufacturing pupuk",
      "OEM pupuk",
    ],
    alternates: {
      canonical: url,
      languages: {
        id: `${SITE_CONFIG.url}/id/${PATH}`,
        en: `${SITE_CONFIG.url}/en/${PATH}`,
        "x-default": `${SITE_CONFIG.url}/id/${PATH}`,
      },
    },
    openGraph: {
      title: t.metaTitle,
      description: t.metaDescription,
      url,
      siteName: SITE_CONFIG.name,
      locale: lang === "id" ? "id_ID" : "en_US",
      type: "website",
      images: [
        {
          url: `${SITE_CONFIG.url}${SITE_CONFIG.ogImage}`,
          width: 1200,
          height: 630,
          alt: t.metaTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: t.metaTitle,
      description: t.metaDescription,
    },
  };
}

export default async function MaklonPage({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const t = translations[lang] ?? translations.id;
  const url = `${SITE_CONFIG.url}/${lang}/${PATH}`;

  const waMessage = encodeURIComponent(
    CONTACT_MESSAGE[lang] ?? CONTACT_MESSAGE.id,
  );
  const waUrl = `https://wa.me/${getBusinessWhatsAppNumber()}?text=${waMessage}`;

  const schemas = [
    generateServiceSchema({
      name: t.metaTitle,
      description: t.metaDescription,
      provider: SITE_CONFIG.name,
      areaServed: "Indonesia",
      serviceType:
        lang === "id"
          ? "Maklon Pupuk Organik dan Hayati"
          : "Fertilizer Contract Manufacturing",
      url: `/${lang}/${PATH}`,
      image: SITE_CONFIG.logo,
    }),
    generateWebPageSchema({
      name: t.metaTitle,
      description: t.metaDescription,
      url: `/${lang}/${PATH}`,
    }),
    generateBreadcrumbSchema([
      { name: t.breadcrumbHome, url: `/${lang}` },
      { name: t.breadcrumbCurrent, url: `/${lang}/${PATH}` },
    ]),
    generateFAQSchema(
      t.faqs.map((f) => ({ question: f.question, answer: f.answer })),
    ),
  ];

  return (
    <>
      <MultipleStructuredData dataArray={schemas} />

      <main className="bg-white">
        {/* Hero */}
        <section className="bg-gradient-to-b from-[#F0F8F2] to-white py-16 lg:py-24">
          <div className="container mx-auto max-w-5xl px-4">
            <nav aria-label="Breadcrumb" className="mb-6 text-sm text-gray-600">
              <Link href={`/${lang}`} className="hover:text-brand-green-800">
                {t.breadcrumbHome}
              </Link>
              <span className="mx-2 text-gray-400">/</span>
              <span className="text-brand-green-800">{t.breadcrumbCurrent}</span>
            </nav>

            <h1 className="mb-6 text-3xl font-bold leading-tight text-brand-green-800 lg:text-5xl">
              {t.h1}
            </h1>
            <p className="mb-8 max-w-3xl text-lg leading-relaxed text-gray-700">
              {t.heroLead}
            </p>

            <div className="flex flex-col gap-3 sm:flex-row">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-lg bg-brand-green-800 px-8 py-4 font-semibold text-white transition-colors hover:bg-brand-green-700"
              >
                {t.ctaPrimary}
              </a>
              <Link
                href={`/${lang}/produk-layanan`}
                className="inline-flex items-center justify-center rounded-lg border-2 border-brand-green-800 px-8 py-4 font-semibold text-brand-green-800 transition-colors hover:bg-brand-green-50"
              >
                {t.ctaSecondary}
              </Link>
            </div>
          </div>
        </section>

        {/* What is maklon */}
        <section className="py-16">
          <div className="container mx-auto max-w-5xl px-4">
            <h2 className="mb-4 text-2xl font-bold text-brand-green-800 lg:text-3xl">
              {t.whatTitle}
            </h2>
            <p className="max-w-3xl text-lg leading-relaxed text-gray-700">
              {t.whatBody}
            </p>
          </div>
        </section>

        {/* Scope */}
        <section className="bg-[#F0F8F2] py-16">
          <div className="container mx-auto max-w-5xl px-4">
            <h2 className="mb-3 text-2xl font-bold text-brand-green-800 lg:text-3xl">
              {t.scopeTitle}
            </h2>
            <p className="mb-8 text-gray-700">{t.scopeIntro}</p>

            <div className="grid gap-6 md:grid-cols-2">
              {t.scope.map((item) => (
                <div
                  key={item.name}
                  className="rounded-lg border border-brand-green-200 bg-white p-6"
                >
                  <h3 className="mb-2 text-lg font-semibold text-brand-green-800">
                    {item.name}
                  </h3>
                  <p className="text-gray-700">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Capability + credentials */}
        <section className="py-16">
          <div className="container mx-auto max-w-5xl px-4">
            <div className="grid gap-12 md:grid-cols-2">
              <div>
                <h2 className="mb-6 text-2xl font-bold text-brand-green-800 lg:text-3xl">
                  {t.capabilityTitle}
                </h2>
                <ul className="space-y-3">
                  {t.capabilities.map((c) => (
                    <li key={c} className="flex gap-3 text-gray-700">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-2 w-2 shrink-0 rounded-full bg-brand-green-600"
                      />
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h2 className="mb-3 text-2xl font-bold text-brand-green-800 lg:text-3xl">
                  {t.credentialTitle}
                </h2>
                <p className="mb-5 text-gray-700">{t.credentialIntro}</p>
                <ul className="flex flex-wrap gap-2">
                  {SITE_CONFIG.credentials.certifications.map((cert) => (
                    <li
                      key={cert}
                      className="rounded-full border border-brand-green-200 bg-brand-green-50 px-4 py-2 text-sm font-medium text-brand-green-800"
                    >
                      {cert}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Process */}
        <section className="bg-[#F0F8F2] py-16">
          <div className="container mx-auto max-w-5xl px-4">
            <h2 className="mb-3 text-2xl font-bold text-brand-green-800 lg:text-3xl">
              {t.processTitle}
            </h2>
            <p className="mb-8 max-w-3xl text-gray-700">{t.processIntro}</p>

            <ol className="grid gap-6 md:grid-cols-5">
              {t.process.map((p, i) => (
                <li
                  key={p.step}
                  className="rounded-lg border border-brand-green-200 bg-white p-5"
                >
                  <span className="mb-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-green-800 text-sm font-bold text-white">
                    {i + 1}
                  </span>
                  <h3 className="mb-1 font-semibold text-brand-green-800">
                    {p.step}
                  </h3>
                  <p className="text-sm text-gray-700">{p.desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-16">
          <div className="container mx-auto max-w-4xl px-4">
            <h2 className="mb-8 text-2xl font-bold text-brand-green-800 lg:text-3xl">
              {t.faqTitle}
            </h2>
            <div className="space-y-6">
              {t.faqs.map((f) => (
                <div
                  key={f.question}
                  className="border-b border-gray-200 pb-6 last:border-0"
                >
                  <h3 className="mb-2 text-lg font-semibold text-brand-green-800">
                    {f.question}
                  </h3>
                  <p className="leading-relaxed text-gray-700">{f.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="bg-brand-green-800 py-16">
          <div className="container mx-auto max-w-4xl px-4 text-center">
            <h2 className="mb-4 text-2xl font-bold text-white lg:text-3xl">
              {t.closingTitle}
            </h2>
            <p className="mb-8 text-lg text-brand-green-100">{t.closingBody}</p>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-lg bg-white px-8 py-4 font-semibold text-brand-green-800 transition-colors hover:bg-brand-green-50"
            >
              {t.ctaPrimary}
            </a>
            <p className="mt-8 text-sm text-brand-green-100">
              {t.addressLabel}: {SITE_CONFIG.address.fullAddress}
            </p>
          </div>
        </section>
      </main>
    </>
  );
}
