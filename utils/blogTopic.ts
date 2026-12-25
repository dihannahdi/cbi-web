import type { BlocksContent } from "@strapi/blocks-react-renderer";

/**
 * Blog articles about wastewater treatment (IPAL) are written for B2B
 * readers: IPAL contractors, operators, and facility managers. They need a
 * different CTA and author expertise than the agriculture articles.
 *
 * These articles are produced by scripts/ipal-content, which always writes a
 * level-2 heading starting with WASTEWATER_MARKER (see
 * scripts/ipal-content/lib/assemble.mjs). Detecting by that heading keeps the
 * signal explicit: no slug guessing, and none of the existing agriculture
 * articles (e.g. "pupuk-organik-dari-limbah-tahu-dan-tempe") can match.
 */
export const WASTEWATER_MARKER = "Konsultasi Formula Mikroba Custom untuk IPAL";

type Block = { type?: string; level?: number; children?: Array<{ text?: string; children?: unknown[] }> };

const blockText = (block: Block): string =>
  (block.children || [])
    .map((child) => (typeof child.text === "string" ? child.text : blockText(child as Block)))
    .join("");

export function isWastewaterArticle(content: BlocksContent | null | undefined): boolean {
  if (!Array.isArray(content)) return false;
  return (content as Block[]).some(
    (block) => block.type === "heading" && block.level === 2 && blockText(block).startsWith(WASTEWATER_MARKER)
  );
}

export const WASTEWATER_KNOWS_ABOUT = [
  "Instalasi Pengolahan Air Limbah (IPAL)",
  "Pengolahan Air Limbah Biologis",
  "Bioaugmentasi",
  "Formula Mikroba",
  "Baku Mutu Air Limbah Domestik",
];

/**
 * FAQ pairs from a blocks article: the level-2 FAQ heading, then each
 * level-3 heading is a question and the paragraphs under it its answer.
 */
export function extractFaqs(content: BlocksContent | null | undefined): Array<{ question: string; answer: string }> {
  if (!Array.isArray(content)) return [];
  const blocks = content as Block[];
  const start = blocks.findIndex(
    (b) => b.type === "heading" && b.level === 2 && /^(pertanyaan yang sering diajukan|faq|frequently asked questions)/i.test(blockText(b).trim())
  );
  if (start === -1) return [];

  const faqs: Array<{ question: string; answer: string }> = [];
  for (let i = start + 1; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.type === "heading" && b.level === 2) break;
    if (b.type === "heading" && b.level === 3) {
      faqs.push({ question: blockText(b).trim(), answer: "" });
    } else if (b.type === "paragraph" && faqs.length) {
      const last = faqs[faqs.length - 1];
      last.answer = `${last.answer} ${blockText(b)}`.trim();
    }
  }
  return faqs.filter((f) => f.question && f.answer);
}
