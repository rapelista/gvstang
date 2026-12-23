# Repository Guidelines

## Project Overview

Gvstang is Farih Akmal Haqiqi's personal technical blog, deployed at
`https://akmal.is-a.dev`. It is a fully static **Astro 7** site with a dark-only
"deep blue tissue" design: microscope photos in rounded frames above solid deep
blue panels. The design source is `design/deep-blue-tissue/` (reference only;
lint, Prettier and Tailwind ignore it). Posts are Markdown, in English or
Indonesian. Commit `97ad002` migrated the site from Next.js. That migration
intentionally removed `/projects` and `/business/privacy`, so do not recreate
those pages unless asked.

## Architecture & Data Flow

```
src/content/blog/*.md
  → src/content.config.ts      (glob loader + zod schema; id = filename without .md)
  → src/lib/posts.ts           (ONLY data layer: getPosts, getNextPost, getAllTags, getPostsByTag, getPostTags, getReadingMinutes)
  → src/pages/**               (getStaticPaths + page frontmatter call lib helpers)
  → src/layouts/BaseLayout.astro → BaseHead (SEO/fonts/feeds) + SiteHeader/SiteFooter
  → src/components/*.astro     (presentation only, typed Props)
```

- Output is static only: no SSR adapter, no API routes, no islands, no UI
  framework (no React).
- Post URL is `/blog/<id>` and tag URL is `/blog/tags/<toTagSlug(keyword)>`.
  Tags come from the frontmatter `keywords` field.
- `pages/blog/[slug].astro`: `render(post)` produces `Content` and `headings`.
  `buildToc(headings)` (`src/lib/toc.ts`) nests h3 under h2 and ignores h1/h4+.
  Its output goes to `Toc.astro`, rendered twice: `variant="side"` (sticky
  column from `lg`) and `variant="inline"` (fold-out below `lg`).
- `pages/feed.xml.ts` builds RSS with `@astrojs/rss`. `@astrojs/sitemap`
  generates `sitemap-index.xml`, which `public/robots.txt` references. The
  sitemap omits tag archives and takes `lastmod` from post `updated` (else
  `published`) dates, which `astro.config.mjs` reads straight from the Markdown
  frontmatter.
- Social cards (1200×630) are rendered at build time by `src/lib/og.ts` (satori
  → `sharp`): `pages/og/[slug].png.ts` per post, and `pages/og.png.ts` for every
  other page (`SITE.image`, from `SITE.tagline`). Satori cannot use variable
  fonts, so it reads the static WOFF2 instances next to them. Its colours are
  copies of the `globals.css` tokens; keep them in sync. Keep each PNG under 600
  KB (WhatsApp's limit). There is no `public/og.png`.
- SEO: pages pass `description`, `lang`, `noindex`, and `schema` (JSON-LD nodes
  from `src/lib/schema.ts`) to `BaseLayout`, which hands them to `BaseHead`. Tag
  pages with fewer than 2 posts are `noindex`. A `noindex` page has no
  canonical.
- Client JS is limited to these component `<script>`s, all plain DOM code and
  none needed to read the content:
  - `SiteHeader.astro`: menu, and tucking the bar away while scrolling down.
  - `Toc.astro`: scroll-spy that sets `aria-current="location"`.
  - `Keyword.astro`: keyword shuffle stored in `sessionStorage['gv:keyword']`.
  - `Frame.astro`: mouse crosshair and coordinates.
  - `FrameLinks.astro`: the Malang clock.
  - `KeepScroll.astro`: keeps the scroll position between archive pages when the
    tag changes. It runs inline before the first paint, which the archive pages'
    `<link rel="expect">` holds back for it.

  Do not add more client JS without being asked.

## Key Directories

| Path                     | Purpose                                                                                                                                 |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| `src/content/blog/`      | Posts (`.md`). The filename is the URL slug.                                                                                            |
| `src/pages/`             | Routes: `index`, `404`, `feed.xml.ts`, `blog/index`, `blog/[slug]`, `blog/tags/[tag]`                                                   |
| `src/components/`        | PascalCase `.astro` components (`Frame`, `Headline`, `PostRow`, `PostList`, `Toc`, …)                                                   |
| `src/layouts/`           | `BaseLayout.astro`, the single page shell                                                                                               |
| `src/lib/`               | Pure TS helpers: `posts`, `toc`, `date`, `url`, `title` (display-case splitting), `schema` (JSON-LD), `ui` (class strings), `constants` |
| `src/configs/site.ts`    | `SITE` constant: name, url, description, author, keywords, social links                                                                 |
| `src/styles/globals.css` | The only CSS entry: Tailwind v4 import, tokens, prose and code-block styling                                                            |
| `src/assets/fonts/`      | Local variable Archivo and JetBrains Mono (latin), plus static instances for `og.ts`                                                    |
| `src/assets/tissue/`     | Frame photos, grain texture, `credits.json` (all CC0)                                                                                   |
| `public/`                | Favicons (`favicon.svg` source, PNG/ICO renders), `manifest.webmanifest`, `robots.txt`                                                  |

## Development Commands

```sh
pnpm install          # from pnpm-lock.yaml
pnpm dev              # astro dev
pnpm build            # astro build → dist/
pnpm preview          # serve dist/
pnpm check            # astro check (types + content schema)
pnpm lint             # eslint . --max-warnings 0
pnpm format           # prettier --write .  (WRITES; use `pnpm exec prettier --check <files>` to verify)
```

Environment variables are declared in `astro.config.mjs` (`env.schema`) and read
through `astro:env`. They are inlined at build time, so a change needs a
redeploy. Locally they come from `.env` (gitignored); in production, from Vercel
project settings.

- `GOOGLE_SITE_VERIFICATION` (optional): the Search Console HTML-tag token.
  `BaseHead` emits `<meta name="google-site-verification">` only when it is set.

## Code Conventions & Common Patterns

**Formatting** (`.prettierrc`): single quotes, semicolons, trailing commas,
width 80, 2 spaces, and `proseWrap: always`. Because of `proseWrap`, Prettier
re-wraps Markdown posts. Formatting uses `prettier-plugin-astro`. There is no
Tailwind class-sorting plugin.

**Lint** (`eslint.config.mjs`): any warning fails lint because the script uses
`--max-warnings 0`.

- `padding-line-between-statements`: put a blank line before every `return` and
  after a block of `const`/`let`/`var` declarations.
- Unused variables are allowed only with a `_` prefix. `no-console` is enabled.
- The a11y rules come from `astro/jsx-a11y/*`. `<ul role="list">` and
  `<ol role="list">` are **intentional** because they keep list semantics in
  Safari/VoiceOver when lists are unstyled. Do not remove these roles.

**Imports and naming**

- Always use the `~/` alias for anything under `src/` (`~/lib/posts`,
  `~/components/PostCard.astro`). Relative imports are not used.
- Components are `PascalCase.astro`. Route files are lowercase or `[param]`. TS
  helpers use named exports and `camelCase` functions.

**Components**

- Declare `interface Props { … }` in the frontmatter and destructure
  `Astro.props`. Export `Props` only when it is shared: `BaseLayout` re-exports
  `BaseHead`'s `Props`.
- Dynamic routes type their static paths as
  `export const getStaticPaths = (async () => …) satisfies GetStaticPaths;` and
  pass data via `props`.
- New pages wrap content in `<BaseLayout title description>` and open with a
  `<Frame>`: `variant` is `full` (home, 404), `half` (archives) or `post`, and
  `magnification` picks the photo (404 40×, posts 100×, archives 200×, home
  400×). The page's single `<h1>` goes inside it: `Headline` for short fixed
  lines, `PostHeadline` for titles that wrap. `<FrameLinks slot="foot" />` fills
  the footer row.
- Content below the frame sits in a `leaf` panel. For post lists, use
  `<PostList>` with a correct `headingLevel` (2 in archives, 3 under an h2).
- Titles are uppercased by CSS. Render them through `TitleText`, which keeps
  camelCase identifiers such as `queryFn` in their own case.
- Icons come from `Icon.astro`. The fonts have no `← → ↗` glyphs, so never type
  arrows as text.

**Styling (Tailwind v4, CSS-first, no `tailwind.config`)**

- Colours, type and motion are tokens in `@theme` in `src/styles/globals.css`.
  Values that change per breakpoint (`--inset`, `--pad`, `--gutter`, `--start`,
  headline sizes, …) are `:root` variables, phone first, exposed as `p-pad`,
  `gap-x-gutter`, `col-start-(--start)`, `text-headline`, and so on.
- Everything aligns to one 12-column grid (`grid12`) whose text starts at column
  `--start`: 1 on phones, 3 from `sm`, 5 from `lg`. Use `side` and `main` from
  `src/lib/ui.ts` for the two areas.
- Use token classes only: `bg-surround` (page), `bg-deep` (panels), `text-bone`,
  `text-bone-dim`, `text-ink-dim` (secondary text on bone), `border-line`,
  `border-edge`, `border-rule`, `text-label`, `text-lede`, `text-row`,
  `font-display`, `font-mono`, `max-w-measure`. Tailwind's default palette is
  removed. Do not use hex or arbitrary colors.
- `font-mono text-label` is the body default; UI labels add `uppercase`, and
  short ones are set in brackets with `Bracketed`: `[ Latest ]`. Titles and
  prose use `font-display`.
- The theme is dark only. Only frames and leaves are rounded (`rounded-frame`);
  controls are square. There are no decorative gradients, blur, or soft shadows.
  Interaction is shown by colour inversion (bone ↔ deep).
- Reusable class strings live in `src/lib/ui.ts`. Keep class names **literal**
  so Tailwind can detect them. Never build them with `bg-${x}`.
- Compose conditional classes with `class:list={[...]}`. There is no clsx.
- State styling uses ARIA/data attributes, for example `aria-[current=page]:`
  and `group-has-aria-expanded/nav:`.
- Hit targets are at least 44px (`min-h-11`).
- Decorative animation goes behind `motion-safe:`.
- Post body styling is the `.prose` block in `globals.css` (no typography
  plugin). Shiki uses the `codeTheme` object in `astro.config.mjs`, whose
  colours are the `--color-code-*` tokens, with `wrap: false`.

**Dates and i18n**

- Format dates with `formatDate(date)`, which returns "01 Aug 2026" in UTC, and
  use `isoDate(date)` for `<time datetime>`. Never format dates in local time.
- UI copy is English. Put `lang={post.data.lang}` on elements that contain
  post-language text, such as the title, description, prose, and TOC. Do not put
  it on wrappers that contain English UI. `<html lang="en">` is hard-coded in
  `BaseLayout`, and the RSS feed also sets `<language>en</language>`.

**URLs**: static builds use `build.format: 'file'` and `trailingSlash: 'never'`,
and Vercel serves them with `cleanUrls`. To get canonical paths, use
`pagePath(Astro.url)` from `~/lib/url`, which strips `.html`. Do not read
`Astro.url.pathname` directly.

**Error handling**: there is no try/catch and there are no fallbacks. An invalid
frontmatter field fails the build, and that is intended. Unknown routes fall
through to `src/pages/404.astro`, which is `noindex`.

## Adding a Blog Post

Create `src/content/blog/<lowercase-hyphenated-slug>.md`. The filename becomes
`/blog/<slug>`. Keep slugs short and free of `---`. Renaming a published post
needs a `permanent` redirect in `vercel.json`. Aim for a title of at most 50
characters (the " — Gvstang" suffix brings it to about 60) and a description of
at most 160.

```md
---
title: Simplify React Query with a Default queryFn
description: One or two sentences, used for cards and the meta description.
published: 2026-12-19
updated: 2027-01-05 # optional; set only after a substantive revision
lang: en # required: en | id
keywords: # optional; each one becomes a tag (/blog/tags/react-query)
  - React Query
  - TypeScript
---

## First Section

Use `##` and `###` only. `PostHeadline` renders the single `<h1>`, so do not
start the body with `# Title`.
```

## Important Files

- `astro.config.mjs` configures the following:
  - `site` and `trailingSlash`/`build.format`
  - sitemap
  - the Shiki theme
  - the Tailwind Vite plugin
  - fonts: local variable Archivo (`--font-display`, with a width axis for
    `font-stretch-108%`) and JetBrains Mono (`--font-mono`)
- The site URL is duplicated in `astro.config.mjs` (`site`),
  `src/configs/site.ts` (`SITE.url`), and `public/robots.txt`. Change all three
  together.
- `src/content.config.ts` holds the post schema.
- `src/lib/posts.ts` holds all post and tag queries. Add new queries there, not
  in pages.
- `src/components/BaseHead.astro` holds the title pattern `"<title> — Gvstang"`
  (homepage: `SITE.title`), the canonical URL, robots, OG/Twitter (`/og.png`),
  favicons, RSS, sitemap, JSON-LD, and `<Font>` tags.
- `eslint.config.mjs`, `.prettierrc`, and `tsconfig.json` are the tool configs.
  `tsconfig.json` uses `astro/tsconfigs/strict` and the `~/*` path alias.

## Runtime/Tooling Preferences

- **pnpm only** (`packageManager: pnpm@10.15.1`) and Node `>=22.23.4`. No
  `.npmrc`; default pnpm isolation, so every package a config imports must be a
  direct dependency.
- **TypeScript is pinned to `~6.0.3`**: `typescript-eslint` 8.76 requires TS
  `<6.1`, and `@astrojs/check` requires `^5 || ^6`. Do not bump it to TS 7.
- ESLint 10 uses flat config. Tailwind v4 runs through `@tailwindcss/vite`.
- Deployment is Vercel (`vercel.json`: `framework: astro`, `cleanUrls: true`).
  There is no CI and there are no git hooks.
- Never reintroduce Next/React dependencies or files (`next-env.d.ts`,
  `.next/`). tsconfig `include: ["**/*"]` would pick them up.
- `.omp/agents/` holds project subagent definitions (`ui-ux-designer`,
  `website-builder`, `seo-optimizer`). ESLint ignores `.omp/`, but Prettier does
  not.

## Testing & QA

There is **no test framework**: no unit tests, no e2e tests, and no coverage.
Verify changes in this order:

1. `pnpm lint`: must report zero warnings, including the a11y rules for `.astro`
   markup.
2. `pnpm check`: covers types and the content-collection schema.
3. `pnpm build`: the only end-to-end check. It exercises content, RSS, sitemap,
   fonts, and every `getStaticPaths`.
4. For UI changes, run `pnpm preview` and inspect the page in a browser.
   Automated visual checks do not exist, so state that UI was verified manually
   or was not verified.

Accessibility target is WCAG 2.2 AA:

- Contrast of at least 4.5:1 for text and 3:1 for UI.
- A 2px focus ring.
- A skip link to `#main`, which has `tabindex="-1"`.
- Motion removed under `prefers-reduced-motion`.
