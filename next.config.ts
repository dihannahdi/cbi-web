import type { NextConfig } from "next";

/**
 * ENGLISH PRODUCT SLUG -> CANONICAL INDONESIAN SLUG (added 2026-09-15)
 *
 * Every one of these English product URLs was returning a hard 404 in
 * production after two redirect hops. Verified against a local production build
 * on 2026-09-15:
 *   /id/product/agriculture/blackturbo-humic-acid
 *     -> /id/produk-layanan/agriculture/blackturbo-humic-acid
 *     -> /id/produk-layanan/pertanian/blackturbo-humic-acid   404
 *
 * Cause: the generic `'/:lang/product/:path*' -> '/:lang/produk-layanan/:path*'`
 * rule further down matches first, so the per-product redirect shims under
 * `app/[lang]/product/agriculture/<slug>/page.tsx` never execute - their
 * `redirect()` calls are unreachable code. The generic rule then hands the slug to
 * the `agriculture -> pertanian` rule, which produces an Indonesian path with an
 * English product slug that no route serves.
 *
 * Next.js evaluates `redirects()` in array order, so these explicit mappings are
 * spread in FIRST, ahead of every generic rule.
 */
const ENGLISH_PRODUCT_SLUGS: Record<string, string> = {
  "blackturbo-humic-acid": "blackturbo-asam-humat-cair",
  "biojagat-biofertilizer": "biojagat-pupuk-hayati-cair",
  "biokalsi-dolomite": "biokalsi-dolomit-pembenah-tanah",
  "biokiller-biopesticide": "biokiller-insektisida-hayati",
  "floraone-liquid-biofertilizer": "floraone-pupuk-hayati",
  "floraone-solid-biofertilizer": "floraone-pupuk-hayati-padat",
  "rajabio-organic-fertilizer": "rajabio-pupuk-organik-cair",
  "simbios-biofertilizer": "simbios-pupuk-hayati-cair",
};

// Both entry prefixes are covered: the original `/product/agriculture/...` and
// the `/produk-layanan/agriculture/...` shape the generic rule rewrites it into,
// so an inbound link or a stale backlink lands on the canonical page in one hop
// from either direction.
const englishProductRedirects = Object.entries(ENGLISH_PRODUCT_SLUGS).flatMap(
  ([englishSlug, indonesianSlug]) =>
    ["product", "produk-layanan"].map((prefix) => ({
      source: `/:lang(id|en)/${prefix}/agriculture/${englishSlug}`,
      destination: `/:lang/produk-layanan/pertanian/${indonesianSlug}`,
      permanent: true,
    })),
);

const nextConfig: NextConfig = {
  output: "standalone",
  // Image optimization
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "backend.centrabiotechindonesia.com",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "9337",
      },
      {
        protocol: "http",
        hostname: "213.210.21.45",
        port: "9337",
      },
    ],
    // Disable optimization for external images to avoid Vercel 402 errors
    unoptimized: false,
    // Optimize image formats
    formats: ['image/avif', 'image/webp'],
    // Minimize image sizes for performance
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    // Enable blur placeholder
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    // Add loader config to bypass Vercel's image optimization for external URLs
    loader: 'default',
  },
  
  // Enable compression
  compress: true,
  
  // Generate source maps for production (for error tracking)
  productionBrowserSourceMaps: false,
  
  // Strict mode for better development
  reactStrictMode: true,
  
  // Power TypeScript checking
  typescript: {
    ignoreBuildErrors: false,
  },
  
  // Security and performance headers
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          // Security Headers
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(self), interest-cohort=()',
          },
        ],
      },
      // Cache static assets aggressively
      {
        source: '/(.*)\\.(ico|png|jpg|jpeg|gif|webp|svg|woff|woff2|ttf|eot)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      // Cache JavaScript and CSS
      {
        source: '/_next/static/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      // Blog pages: Enable CDN caching for Googlebot crawl efficiency
      {
        source: '/:lang(id|en)/blog/:slug*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, s-maxage=3600, stale-while-revalidate=86400',
          },
        ],
      },
      // Blog listing: Enable CDN caching
      {
        source: '/:lang(id|en)/blog',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, s-maxage=3600, stale-while-revalidate=86400',
          },
        ],
      },
    ];
  },
  
  // Redirects for SEO (handle trailing slashes, old routes, etc.)
  // Canonical host is www. nginx and Cloudflare serve both hosts without
  // redirecting either way (checked 2026-12-23), so this is the only host
  // redirect. Never add a www -> non-www rule anywhere: it would loop.
  async redirects() {
    return [
      // /api/ is left out so existing callers on the bare host keep working.
      {
        source: '/:path((?!api/).*)',
        has: [{ type: 'host', value: 'centrabiotechindonesia.com' }],
        destination: 'https://www.centrabiotechindonesia.com/:path',
        permanent: true,
      },
      // Explicit English product slugs FIRST - see ENGLISH_PRODUCT_SLUGS above.
      // These must outrank the generic '/:lang/product/:path*' rule below,
      // which otherwise sends every one of them to a 404.
      ...englishProductRedirects,
      // =====================================================
      // LEGACY /produk/ FOLDER REDIRECTS (keep for old links)
      // Redirect old /produk/ paths to new /produk-layanan/ paths
      // =====================================================
      {
        source: '/:lang(id|en)/produk',
        destination: '/:lang/produk-layanan',
        permanent: true,
      },
      {
        source: '/:lang(id|en)/produk/pertanian',
        destination: '/:lang/produk-layanan/pertanian',
        permanent: true,
      },
      {
        source: '/:lang(id|en)/produk/pertanian/:slug*',
        destination: '/:lang/produk-layanan/pertanian/:slug*',
        permanent: true,
      },
      {
        source: '/:lang(id|en)/produk/peternakan',
        destination: '/:lang/produk-layanan/peternakan',
        permanent: true,
      },
      {
        source: '/:lang(id|en)/produk/peternakan/:slug*',
        destination: '/:lang/produk-layanan/peternakan/:slug*',
        permanent: true,
      },
      {
        source: '/:lang(id|en)/produk/perikanan',
        destination: '/:lang/produk-layanan/perikanan',
        permanent: true,
      },
      {
        source: '/:lang(id|en)/produk/perikanan/:slug*',
        destination: '/:lang/produk-layanan/perikanan/:slug*',
        permanent: true,
      },
      // =====================================================
      // SEO Optimization: Product section URL restructure for INDONESIAN only
      // Indonesian uses produk-layanan paths, English uses product paths
      // =====================================================
      {
        source: '/id/product',
        destination: '/id/produk-layanan',
        permanent: true, // 301 redirect for SEO
      },
      {
        source: '/id/product/agriculture',
        destination: '/id/produk-layanan/pertanian',
        permanent: true, // 301 redirect for SEO
      },
      {
        source: '/id/product/livestock',
        destination: '/id/produk-layanan/peternakan',
        permanent: true, // 301 redirect for SEO
      },
      {
        source: '/id/product/fishery',
        destination: '/id/produk-layanan/perikanan',
        permanent: true, // 301 redirect for SEO
      },
      // SEO Optimization: RAJABIO URL restructure (updated to new slug)
      {
        source: '/:lang(id|en)/rajabio-pupuk-organik-cair',
        destination: '/:lang/produk-layanan/pertanian/rajabio-pupuk-organik-cair',
        permanent: true, // 301 redirect for SEO
      },
      {
        source: '/:lang(id|en)/produk/pertanian/rajabio-pupuk-organik-cair',
        destination: '/:lang/produk-layanan/pertanian/rajabio-pupuk-organik-cair',
        permanent: true, // 301 redirect for SEO
      },
      // Old slug redirects to new slugs (URL rename 2026)
      {
        source: '/:lang(id|en)/produk-layanan/pertanian/rajabio-pupuk-organik',
        destination: '/:lang/produk-layanan/pertanian/rajabio-pupuk-organik-cair',
        permanent: true,
      },
      {
        source: '/:lang(id|en)/produk-layanan/pertanian/blackturbo-asam-humat',
        destination: '/:lang/produk-layanan/pertanian/blackturbo-asam-humat-cair',
        permanent: true,
      },
      {
        source: '/:lang(id|en)/produk-layanan/pertanian/biokalsi-dolomit',
        destination: '/:lang/produk-layanan/pertanian/biokalsi-dolomit-pembenah-tanah',
        permanent: true,
      },
      {
        source: '/:lang(id|en)/produk-layanan/pertanian/simbios-pupuk-hayati',
        destination: '/:lang/produk-layanan/pertanian/simbios-pupuk-hayati-cair',
        permanent: true,
      },
      // =====================================================
      // BARE PRODUCT-NAME SLUGS (added 2026-09-15)
      // Editors link to the bare brand name from Strapi article bodies, e.g.
      // /id/produk-layanan/pertanian/blackturbo. That link is live on
      // /id/blog/dosis-dan-cara-aplikasi-asam-humat, the highest-impression
      // page on the site (37,840 impressions in the last 28 days), and it
      // returned a hard 404. All eight bare names were checked on 2026-09-15
      // and every one 404'd, so none of these shadows a real route.
      // =====================================================
      {
        source: '/:lang(id|en)/produk-layanan/pertanian/blackturbo',
        destination: '/:lang/produk-layanan/pertanian/blackturbo-asam-humat-cair',
        permanent: true,
      },
      {
        source: '/:lang(id|en)/produk-layanan/pertanian/rajabio',
        destination: '/:lang/produk-layanan/pertanian/rajabio-pupuk-organik-cair',
        permanent: true,
      },
      {
        source: '/:lang(id|en)/produk-layanan/pertanian/floraone-padat',
        destination: '/:lang/produk-layanan/pertanian/floraone-pupuk-hayati-padat',
        permanent: true,
      },
      {
        source: '/:lang(id|en)/produk-layanan/pertanian/floraone',
        destination: '/:lang/produk-layanan/pertanian/floraone-pupuk-hayati',
        permanent: true,
      },
      {
        source: '/:lang(id|en)/produk-layanan/pertanian/simbios',
        destination: '/:lang/produk-layanan/pertanian/simbios-pupuk-hayati-cair',
        permanent: true,
      },
      {
        source: '/:lang(id|en)/produk-layanan/pertanian/biokiller',
        destination: '/:lang/produk-layanan/pertanian/biokiller-insektisida-hayati',
        permanent: true,
      },
      {
        source: '/:lang(id|en)/produk-layanan/pertanian/biokalsi',
        destination: '/:lang/produk-layanan/pertanian/biokalsi-dolomit-pembenah-tanah',
        permanent: true,
      },
      {
        source: '/:lang(id|en)/produk-layanan/pertanian/biojagat',
        destination: '/:lang/produk-layanan/pertanian/biojagat-pupuk-hayati-cair',
        permanent: true,
      },
      // Fix common URL mistakes - mixing language prefixes (Indonesian locale with English words)
      {
        source: '/id/produk-layanan/agriculture',
        destination: '/id/produk-layanan/pertanian',
        permanent: true,
      },
      {
        source: '/id/produk-layanan/agriculture/:slug*',
        destination: '/id/produk-layanan/pertanian/:slug*',
        permanent: true,
      },
      {
        source: '/id/produk-layanan/livestock',
        destination: '/id/produk-layanan/peternakan',
        permanent: true,
      },
      {
        source: '/id/produk-layanan/livestock/:slug*',
        destination: '/id/produk-layanan/peternakan/:slug*',
        permanent: true,
      },
      {
        source: '/id/produk-layanan/fishery',
        destination: '/id/produk-layanan/perikanan',
        permanent: true,
      },
      {
        source: '/id/produk-layanan/fishery/:slug*',
        destination: '/id/produk-layanan/perikanan/:slug*',
        permanent: true,
      },
      {
        source: '/id/product/:path*',
        destination: '/id/produk-layanan/:path*',
        permanent: true,
      },
      // Fix English locale with mixed path words (produk-layanan + English category)
      // These redirect to the proper Indonesian path structure which supports both languages
      {
        source: '/en/produk-layanan/agriculture',
        destination: '/en/produk-layanan/pertanian',
        permanent: true,
      },
      {
        source: '/en/produk-layanan/agriculture/:slug*',
        destination: '/en/produk-layanan/pertanian/:slug*',
        permanent: true,
      },
      {
        source: '/en/produk-layanan/livestock',
        destination: '/en/produk-layanan/peternakan',
        permanent: true,
      },
      {
        source: '/en/produk-layanan/livestock/:slug*',
        destination: '/en/produk-layanan/peternakan/:slug*',
        permanent: true,
      },
      {
        source: '/en/produk-layanan/fishery',
        destination: '/en/produk-layanan/perikanan',
        permanent: true,
      },
      {
        source: '/en/produk-layanan/fishery/:slug*',
        destination: '/en/produk-layanan/perikanan/:slug*',
        permanent: true,
      },
      // Redirect English /product paths to Indonesian /produk-layanan paths (which support both languages)
      {
        source: '/en/product',
        destination: '/en/produk-layanan',
        permanent: true,
      },
      {
        source: '/en/product/agriculture',
        destination: '/en/produk-layanan/pertanian',
        permanent: true,
      },
      {
        source: '/en/product/agriculture/:slug*',
        destination: '/en/produk-layanan/pertanian/:slug*',
        permanent: true,
      },
      {
        source: '/en/product/livestock',
        destination: '/en/produk-layanan/peternakan',
        permanent: true,
      },
      {
        source: '/en/product/livestock/:slug*',
        destination: '/en/produk-layanan/peternakan/:slug*',
        permanent: true,
      },
      {
        source: '/en/product/fishery',
        destination: '/en/produk-layanan/perikanan',
        permanent: true,
      },
      {
        source: '/en/product/fishery/:slug*',
        destination: '/en/produk-layanan/perikanan/:slug*',
        permanent: true,
      },
      // Fix incorrect mixed language URLs (someone types Indonesian category in English /product/ path)
      {
        source: '/en/product/pertanian',
        destination: '/en/produk-layanan/pertanian',
        permanent: true,
      },
      {
        source: '/en/product/pertanian/:path*',
        destination: '/en/produk-layanan/pertanian/:path*',
        permanent: true,
      },
      {
        source: '/en/product/peternakan',
        destination: '/en/produk-layanan/peternakan',
        permanent: true,
      },
      {
        source: '/en/product/peternakan/:path*',
        destination: '/en/produk-layanan/peternakan/:path*',
        permanent: true,
      },
      {
        source: '/en/product/perikanan',
        destination: '/en/produk-layanan/perikanan',
        permanent: true,
      },
      {
        source: '/en/product/perikanan/:path*',
        destination: '/en/produk-layanan/perikanan/:path*',
        permanent: true,
      },
      // Old routes redirects (add as needed)
      {
        source: '/produk/:path*',
        destination: '/product/:path*',
        permanent: true,
      },
      {
        source: '/berita/:path*',
        destination: '/news/:path*',
        permanent: true,
      },
      {
        source: '/tentang-kami',
        destination: '/about-us',
        permanent: true,
      },
      {
        source: '/kontak',
        destination: '/contact',
        permanent: true,
      },
    ];
  },
  
  // Experimental features for performance
  experimental: {
    // Enable Web Vitals attribution for detailed debugging
    // This provides more context for INP, LCP, CLS issues
    webVitalsAttribution: ['CLS', 'LCP', 'INP', 'FCP', 'TTFB'],
    // Optimize package imports - reduces bundle size by tree-shaking
    optimizePackageImports: [
      'lucide-react', 
      '@radix-ui/react-accordion', 
      '@radix-ui/react-dialog',
      'swiper',
      'swiper/modules',
    ],
  },
};

export default nextConfig;
