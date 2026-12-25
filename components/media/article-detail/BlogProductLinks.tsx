import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Locale } from "@/i18n-config";
import { BlogProductLink } from "@/utils/blogProductLinks";

interface BlogProductLinksProps {
  products: BlogProductLink[];
  lang: Locale;
}

interface BlogProductLinksCopy {
  heading: string;
}

const translations: Record<Locale, BlogProductLinksCopy> = {
  id: {
    heading: "Produk CBI yang Relevan dengan Topik Ini",
  },
  en: {
    heading: "CBI Products Related to This Topic",
  },
};

/**
 * Contextual bridge from an informational blog article to Centra Biotech's
 * own commercial product pages. Entirely driven by
 * utils/blogProductLinks.ts's keyword mapping so it covers every
 * Strapi-authored article automatically, without editing article bodies.
 *
 * Renders nothing when the mapping found no confident match - see that
 * file's header for why a wrong link is treated as worse than no link.
 */
const BlogProductLinks = ({ products, lang }: BlogProductLinksProps) => {
  if (products.length === 0) return null;

  const t = translations[lang];

  return (
    <div className="mt-6 rounded-xl border border-brand-green-100 bg-brand-green-50 p-5 lg:p-6">
      <h3 className="text-sm font-bold uppercase tracking-wide text-brand-green-800">
        {t.heading}
      </h3>
      <div
        className={`mt-4 grid gap-4 ${
          products.length > 1 ? "sm:grid-cols-2" : "grid-cols-1"
        }`}
      >
        {products.map((product) => (
          <Link
            key={product.href}
            href={product.href}
            className="group flex flex-col gap-1 rounded-lg border border-brand-green-100 bg-white p-4 transition-colors hover:border-brand-green-400"
          >
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-green-800 group-hover:text-brand-green-600">
              {product.name}
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
            <span className="text-sm text-gray-600">{product.blurb}</span>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default BlogProductLinks;
