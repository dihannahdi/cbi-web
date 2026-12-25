import Link from "next/link";
import { Metadata } from "next";
import { notFound } from "next/navigation";

import IpalLabChecker from "@/components/tools/IpalLabChecker";
import { Locale } from "@/i18n-config";
import { SITE_CONFIG, normalizeSeoTitle } from "@/utils/seo";
import {
  generateBreadcrumbSchema,
  generateFAQSchema,
  generateWebPageSchema,
  MultipleStructuredData,
} from "@/utils/structuredData";
import {
  IPAL_CHECKER_PATH,
  PARAMS,
  PERMEN11_URL,
  REFERENCE_COLUMNS,
  WHEN_LABEL,
  formatLimit,
} from "@/utils/ipalStandards";

/**
 * IPAL LAB-RESULT CHECKER (Indonesian only)
 *
 * Why this page exists (2026-10-09): the IPAL article cluster starts with no
 * wastewater authority on this domain (GSC: 12 wastewater queries in 90
 * days), and the moment a contractor or kitchen operator is ready to pay is
 * when a lab result fails. This page compares a lab sheet with Permen LH
 * 11/2025 and hands the numbers to WhatsApp, so a chat arrives with data
 * instead of "halo, mau tanya". No search turned up an existing checker for
 * this regulation, which also makes it the page most likely to be linked.
 */

export const revalidate = 86400;

export async function generateStaticParams() {
  return [{ lang: "id" }];
}

const TITLE = "Cek Hasil Lab IPAL terhadap Baku Mutu Permen LH 11/2025";
const META_TITLE = "Cek Hasil Lab IPAL: Baku Mutu Permen LH 11/2025";
const DESCRIPTION =
  "Masukkan debit dan hasil uji lab air limbah (BOD, COD, TSS, amoniak, minyak-lemak, coliform). Lihat parameter yang melebihi baku mutu Permen LH 11/2025.";
const URL = `${SITE_CONFIG.url}${IPAL_CHECKER_PATH}`;

const FAQS = [
  {
    question: "Baku mutu apa yang dipakai alat ini?",
    answer:
      "Lampiran I Permen LH/BPLH Nomor 11 Tahun 2025 tentang baku mutu air limbah domestik, yang berlaku sejak 9 September 2025 dan mencabut Permen LHK P.68/2016. Kelas ditentukan dari debit harian: 3 m3/hari atau kurang, lebih dari 3 sampai 50 m3/hari, dan lebih dari 50 m3/hari.",
  },
  {
    question: "Apakah hasil dari alat ini mengikat?",
    answer:
      "Tidak. Angka yang mengikat usaha Anda tercantum di Persetujuan Lingkungan atau SPPL dan dapat diatur aturan sektor. Usaha yang sudah berjalan dan baku mutunya belum sesuai mendapat masa penyesuaian paling lama 2 tahun sejak 9 September 2025 (Pasal 12).",
  },
  {
    question: "Bagaimana dengan air limbah dapur SPPG?",
    answer:
      "Air limbah SPPG diatur Keputusan Menteri LH Nomor 2760 Tahun 2025. Alat ini memakai Permen LH 11/2025 sebagai acuan umum air limbah domestik, jadi pastikan angka yang mengikat dapur Anda ke lampiran Kepmen tersebut dan DLH setempat.",
  },
  {
    question: "Kenapa COD, TSS, dan amoniak tidak dibandingkan untuk debit kecil?",
    answer:
      "Untuk kelas 3 m3/hari atau kurang yang dibuang ke badan air, Lampiran I.A.2 Permen LH 11/2025 tidak mencantumkan COD, TSS, dan amoniak. Alat ini hanya membandingkan parameter yang tercantum.",
  },
  {
    question: "Apakah angka hasil lab saya disimpan?",
    answer:
      "Tidak. Perhitungan berjalan di browser Anda. Angka baru terkirim bila Anda sendiri mengirim pesan WhatsApp ke tim teknis.",
  },
];

const RELATED = [
  { slug: "baku-mutu-air-limbah-domestik-permen-lh-11-2025", title: "Baku Mutu Air Limbah Domestik Terbaru: Isi Permen LH 11/2025" },
  { slug: "formula-mikroba-custom-ipal", title: "Formula Mikroba IPAL: Panduan Bioaugmentasi untuk Kontraktor" },
  { slug: "ipal-dapur-mbg-sppg-panduan-lengkap", title: "IPAL Dapur MBG: Panduan Lengkap Memenuhi Standar Air Limbah" },
  { slug: "uji-lab-ipal-mbg-tidak-memenuhi-baku-mutu", title: "Uji Lab Air Limbah MBG Gagal Baku Mutu: Langkah Perbaikan" },
  { slug: "checklist-audit-ipal-mbg-sebelum-uji-lab", title: "Checklist IPAL MBG: Audit Dapur SPPG Sebelum Uji Lab" },
];

const FLOAT_MESSAGE =
  "Halo tim teknis Centra Biotech, saya memakai alat cek hasil lab IPAL di website. Saya ingin konsultasi formula mikroba untuk IPAL.";

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  if (lang !== "id") return {};
  return {
    title: { absolute: normalizeSeoTitle(META_TITLE) },
    description: DESCRIPTION,
    keywords: [
      "cek baku mutu air limbah",
      "baku mutu air limbah domestik",
      "permen lh 11 tahun 2025",
      "hasil uji lab ipal",
      "kalkulator baku mutu ipal",
      "baku mutu ipal sppg",
    ],
    alternates: { canonical: URL },
    openGraph: {
      title: META_TITLE,
      description: DESCRIPTION,
      url: URL,
      siteName: SITE_CONFIG.name,
      locale: "id_ID",
      type: "website",
    },
  };
}

export default async function IpalLabCheckerPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  if (lang !== "id") notFound();

  const schemas = [
    generateWebPageSchema({ name: TITLE, description: DESCRIPTION, url: IPAL_CHECKER_PATH }),
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: "Cek Hasil Lab IPAL",
      url: URL,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Web",
      inLanguage: "id-ID",
      isAccessibleForFree: true,
      description: DESCRIPTION,
      publisher: { "@type": "Organization", name: SITE_CONFIG.legalName, url: SITE_CONFIG.url },
      citation: PERMEN11_URL,
    },
    generateBreadcrumbSchema([
      { name: "Beranda", url: "/id" },
      { name: "Cek Hasil Lab IPAL", url: IPAL_CHECKER_PATH },
    ]),
    generateFAQSchema(FAQS),
  ];

  return (
    <>
      <MultipleStructuredData dataArray={schemas} />
      {/* Gives the floating WhatsApp button the IPAL message on this page. */}
      <span hidden data-wa-float-message={FLOAT_MESSAGE} data-wa-float-source="whatsapp_float_ipal" />

      <main className="bg-white">
        <section className="bg-gradient-to-b from-[#F0F8F2] to-white pb-6 pt-16 lg:pt-24">
          <div className="container mx-auto max-w-5xl px-4">
            <nav aria-label="Breadcrumb" className="mb-6 text-sm text-gray-600">
              <Link href="/id" className="hover:text-brand-green-800">Beranda</Link>
              <span className="mx-2 text-gray-400">/</span>
              <span className="text-brand-green-800">Cek Hasil Lab IPAL</span>
            </nav>
            <h1 className="mb-4 text-3xl font-bold leading-tight text-brand-green-800 lg:text-4xl">{TITLE}</h1>
            <p className="max-w-3xl text-base text-[#555] lg:text-lg">
              Untuk kontraktor IPAL, operator, dan pengelola dapur, hotel, restoran, atau gedung. Isi debit harian dan angka dari laporan uji lab outlet, lalu lihat parameter mana yang melebihi baku mutu air limbah domestik dan apa penyebab yang biasa ada di baliknya.
            </p>
          </div>
        </section>

        <section className="pb-12">
          <div className="container mx-auto max-w-5xl px-4">
            <IpalLabChecker />
          </div>
        </section>

        <section className="bg-gray-50 py-12">
          <div className="container mx-auto max-w-5xl px-4">
            <h2 className="mb-2 text-2xl font-bold text-[#222]">Baku mutu yang dipakai alat ini</h2>
            <p className="mb-6 text-sm text-[#555]">
              Kadar paling tinggi air limbah domestik nonkakus atau gabungan kakus dan nonkakus, dari Lampiran I{" "}
              <a href={PERMEN11_URL} target="_blank" rel="noopener noreferrer" className="underline">
                Permen LH/BPLH 11/2025
              </a>
              . Tanda * berarti batas hanya berlaku pada kondisi tertentu.
            </p>
            <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="bg-[#F0F8F2] text-[#222]">
                  <tr>
                    <th className="p-3 font-semibold">Parameter</th>
                    {REFERENCE_COLUMNS.map((c) => (
                      <th key={c.title} className="p-3 font-semibold">
                        {c.title}
                        <span className="block text-xs font-normal text-[#888]">{c.note}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-[#555]">
                  {PARAMS.map((p) => (
                    <tr key={p.key}>
                      <th scope="row" className="p-3 font-medium text-[#222]">
                        {p.label} {p.unit && <span className="font-normal text-[#888]">({p.unit})</span>}
                      </th>
                      {REFERENCE_COLUMNS.map((c) => (
                        <td key={c.title} className="p-3">{formatLimit(c.table[p.key])}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-[#888]">
              * Deterjen total (MBAS): {WHEN_LABEL.laundry}. Sisa klorin pada pembuangan ke badan air: {WHEN_LABEL.fasyankes}, yang juga wajib negatif Salmonela, Shigela, Vibrio cholera, dan Streptococus. Sisa klorin pada drainase dan pemanfaatan: {WHEN_LABEL.khlorinasi}. Tanda - berarti parameter tidak dibandingkan alat ini.
            </p>
          </div>
        </section>

        <section className="py-12">
          <div className="container mx-auto max-w-5xl px-4">
            <h2 className="mb-6 text-2xl font-bold text-[#222]">Pertanyaan yang Sering Diajukan</h2>
            <div className="space-y-5">
              {FAQS.map((f) => (
                <div key={f.question}>
                  <h3 className="font-semibold text-[#222]">{f.question}</h3>
                  <p className="mt-1 text-[#555]">{f.answer}</p>
                </div>
              ))}
            </div>

            <h2 className="mb-4 mt-12 text-2xl font-bold text-[#222]">Baca juga</h2>
            <ul className="list-disc space-y-2 pl-5 text-[#555]">
              {RELATED.map((r) => (
                <li key={r.slug}>
                  <Link href={`/id/blog/${r.slug}`} className="text-green-700 hover:underline">
                    {r.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
    </>
  );
}
