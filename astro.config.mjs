import { readdirSync, readFileSync } from 'node:fs';
import { URL } from 'node:url';

import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, envField, fontProviders } from 'astro/config';

// Colours are the --color-code-* tokens in src/styles/globals.css.
const codeTheme = {
  name: 'deep-blue',
  type: 'dark',
  bg: 'var(--color-deeper)',
  fg: 'var(--color-code-text)',
  settings: [
    {
      scope: ['comment', 'punctuation.definition.comment'],
      settings: { foreground: 'var(--color-code-note)' },
    },
    {
      // Resets variables inside template strings, which are `string` scopes.
      scope: ['variable'],
      settings: { foreground: 'var(--color-code-text)' },
    },
    {
      scope: ['keyword', 'storage', 'variable.language', 'string.regexp'],
      settings: { foreground: 'var(--color-code-key)' },
    },
    {
      scope: [
        'constant.numeric',
        'constant.language',
        'entity.name',
        'entity.other.attribute-name',
        'support.class',
        'support.constant',
        'support.function',
        'support.type',
      ],
      settings: { foreground: 'var(--color-code-fn)' },
    },
    {
      scope: ['string', 'punctuation.definition.template-expression'],
      settings: { foreground: 'var(--color-code-str)' },
    },
  ],
};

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
  markdown: { shikiConfig: { theme: codeTheme, wrap: false } },
  vite: { plugins: [tailwindcss()] },
  // Variable latin subsets from Google Fonts (OFL-1.1). They have no ← → ↗
  // glyphs: draw arrows with `Icon.astro`.
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Archivo',
      cssVariable: '--font-display',
      options: {
        variants: [
          {
            weight: '100 900',
            stretch: '62% 125%',
            style: 'normal',
            src: ['./src/assets/fonts/archivo/archivo-latin-var.woff2'],
          },
        ],
      },
      fallbacks: ['Helvetica Neue', 'Helvetica', 'sans-serif'],
    },
    {
      provider: fontProviders.local(),
      name: 'JetBrains Mono',
      cssVariable: '--font-mono',
      options: {
        variants: [
          {
            weight: '400 700',
            style: 'normal',
            src: [
              './src/assets/fonts/jetbrains-mono/jetbrains-mono-latin-var.woff2',
            ],
          },
        ],
      },
      fallbacks: ['ui-monospace', 'SF Mono', 'Menlo', 'monospace'],
    },
  ],
});
