import { readdirSync, readFileSync } from 'node:fs';
import { URL } from 'node:url';

import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, envField, fontProviders } from 'astro/config';

// Official IBM Plex Mono split WOFF2 files (@ibm/plex-mono 2.5.0, OFL-1.1), with
// IBM's own unicode ranges. Google's `latin` subset lacks the ← → ↗ arrows the
// UI uses; IBM's Pi subset carries them.
const PLEX_MONO_SUBSETS = {
  Latin1: [
    'U+0020-007E',
    'U+00A0-00FF',
    'U+0131',
    'U+0152-0153',
    'U+02C6',
    'U+02DA',
    'U+02DC',
    'U+2013-2014',
    'U+2018-201A',
    'U+201C-201E',
    'U+2020-2022',
    'U+2026',
    'U+2030',
    'U+2039-203A',
    'U+2044',
    'U+20AC',
    'U+2122',
    'U+2212',
    'U+FB01-FB02',
  ],
  Pi: [
    'U+03C0',
    'U+0E3F',
    'U+2000-200D',
    'U+2010-2012',
    'U+2015',
    'U+2028-2029',
    'U+202F',
    'U+2032-2033',
    'U+203E',
    'U+205F',
    'U+2070',
    'U+2074-2079',
    'U+2080-2089',
    'U+2113',
    'U+2116',
    'U+2126',
    'U+212E',
    'U+2150-2151',
    'U+2153-215E',
    'U+2190-2199',
    'U+21A9-21AA',
    'U+21B0-21B3',
    'U+21B6-21B7',
    'U+21BA-21BB',
    'U+21C4',
    'U+21C6',
    'U+2202',
    'U+2206',
    'U+220F',
    'U+2211',
    'U+2215',
    'U+2219-221A',
    'U+221E',
    'U+222B',
    'U+2236',
    'U+2248',
    'U+2260',
    'U+2264-2265',
    'U+2400-2421',
    'U+2500-259F',
    'U+25CA',
    'U+2713',
    'U+274C',
    'U+2B0E-2B11',
    'U+3000',
    'U+FEFF',
    'U+FFFD',
  ],
};

const plexMonoVariants = [
  ['Regular', 400, 'normal'],
  ['Medium', 500, 'normal'],
  ['Italic', 400, 'italic'],
  ['MediumItalic', 500, 'italic'],
].flatMap(([file, weight, style]) =>
  Object.entries(PLEX_MONO_SUBSETS).map(([subset, unicodeRange]) => ({
    weight,
    style,
    unicodeRange,
    src: [
      `./src/assets/fonts/ibm-plex-mono/IBMPlexMono-${file}-${subset}.woff2`,
    ],
  })),
);

// Sitemap lastmod: the config cannot query content collections, so read each
// post's `updated` (else `published`) frontmatter directly. A post without
// `published` fails the build.
const BLOG_DIR = './src/content/blog';

const postDates = new Map(
  readdirSync(BLOG_DIR)
    .filter((file) => file.endsWith('.md'))
    .map((file) => {
      const [, frontmatter = ''] = readFileSync(
        `${BLOG_DIR}/${file}`,
        'utf8',
      ).split(/^---$/m);
      const date = (field) =>
        frontmatter.match(
          new RegExp(`^${field}:\\s*['"]?([^'"\\s]+)`, 'm'),
        )?.[1];
      const lastmod = date('updated') ?? date('published');

      if (!lastmod) throw new Error(`${file}: missing \`published\``);

      return [`/blog/${file.replace(/\.md$/, '')}`, new Date(lastmod)];
    }),
);
const latestPost = new Date(
  Math.max(...[...postDates.values()].map((date) => date.getTime())),
);

/** Lists (home, archive) change with their newest post; posts on revision. */
function lastmodFor(pathname) {
  if (pathname === '/' || pathname === '/blog') return latestPost;

  return postDates.get(pathname);
}

export default defineConfig({
  site: 'https://akmal.is-a.dev',
  env: {
    schema: {
      // Search Console HTML-tag token; read at build time, so a change needs a
      // redeploy. Unset → no verification tag.
      GOOGLE_SITE_VERIFICATION: envField.string({
        context: 'server',
        access: 'public',
        optional: true,
      }),
    },
  },
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [
    sitemap({
      // Tag archives are thin listings (noindex below 2 posts); crawlers still
      // reach them through tag links, so the sitemap lists only content pages.
      filter: (page) => !new URL(page).pathname.startsWith('/blog/tags/'),
      serialize(item) {
        const lastmod = lastmodFor(new URL(item.url).pathname);

        return lastmod ? { ...item, lastmod: lastmod.toISOString() } : item;
      },
    }),
  ],
  markdown: { shikiConfig: { theme: 'vesper', wrap: false } },
  vite: { plugins: [tailwindcss()] },
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Bricolage Grotesque',
      cssVariable: '--font-display',
      weights: [700, 800],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Inter',
      cssVariable: '--font-sans',
      weights: [400, 600],
      styles: ['normal', 'italic'],
      subsets: ['latin'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
    {
      provider: fontProviders.local(),
      name: 'IBM Plex Mono',
      cssVariable: '--font-mono',
      options: { variants: plexMonoVariants },
      fallbacks: ['ui-monospace', 'monospace'],
    },
  ],
});
