import { readFile } from 'node:fs/promises';

import satori, { type Font } from 'satori';
import sharp from 'sharp';

import { SITE } from '~/configs/site';
import { formatDate } from '~/lib/date';
import type { Post } from '~/lib/posts';
import { splitTitle } from '~/lib/title';

/** sRGB values of the `globals.css` tokens; a raster image cannot read CSS. */
const COLOR = {
  surround: '#15181d',
  bone: '#f4f7fb',
  rule: 'rgba(244, 247, 251, 0.62)',
  /** `deep`, heavier than on the page: the text sits right on the photo. */
  scrim: 'rgba(4, 10, 28, 0.35)',
};

/** Surround left visible on every side of the photo frame. */
const INSET = 20;

// Paths are relative to the project root, where `astro build` runs. The fonts
// are static instances of the variable files next to them, which satori would
// render at their default weight and width.
const fontsPromise: Promise<Font[]> = Promise.all([
  readFile('./src/assets/fonts/archivo/archivo-latin-800-108.woff2'),
  readFile('./src/assets/fonts/jetbrains-mono/jetbrains-mono-latin-400.woff2'),
]).then(([display, mono]) => [
  { name: 'Display', data: display, weight: 800, style: 'normal' },
  { name: 'Mono', data: mono, weight: 400, style: 'normal' },
]);

/** `src/assets/tissue/brain-blue-400x.webp`, cropped to the frame. */
const tissuePromise = readFile('./src/assets/og/tissue-1160x590.jpg', 'base64');

type Style = Record<string, string | number>;

interface Node {
  type: string;
  props: { style: Style; children?: (Node | string)[] };
}

function h(type: string, style: Style, ...children: (Node | string)[]): Node {
  return { type, props: { style, children } };
}

/** Shrinks with length to fill about the same area, and never the frame top. */
function titleSize(title: string): number {
  return Math.min(96, Math.round(Math.sqrt(330_000 / title.length)));
}

interface Card {
  /** Bracketed above the title; at most 3 fit. */
  lede: string[];
  title: string;
  /** Footer text between the author and the host, e.g. the post date. */
  detail: string;
}

function card({ lede, title, detail }: Card, tissue: string): Node {
  return h(
    'div',
    {
      display: 'flex',
      boxSizing: 'border-box',
      width: '100%',
      height: '100%',
      padding: INSET,
      backgroundColor: COLOR.surround,
    },
    h(
      'div',
      {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        boxSizing: 'border-box',
        width: '100%',
        padding: '0 40px',
        borderRadius: 20,
        backgroundImage: `linear-gradient(${COLOR.scrim}, ${COLOR.scrim}), url(data:image/jpeg;base64,${tissue})`,
        color: COLOR.bone,
        fontFamily: 'Mono',
        fontSize: 24,
        textTransform: 'uppercase',
      },
      h('div', {}, `[ ${lede.slice(0, 3).join(' / ')} ]`),
      h(
        'div',
        {
          margin: '20px 0 36px',
          fontFamily: 'Display',
          fontSize: titleSize(title),
          lineHeight: 0.92,
          letterSpacing: '-0.04em',
          textTransform: 'none',
          textWrap: 'balance',
          wordBreak: 'break-word',
        },
        splitTitle(title)
          .map(({ text, keepCase }) => (keepCase ? text : text.toUpperCase()))
          .join(''),
      ),
      h(
        'div',
        {
          display: 'flex',
          justifyContent: 'space-between',
          padding: '20px 0 24px',
          borderTop: `1px solid ${COLOR.rule}`,
        },
        h('span', {}, SITE.author),
        h('span', {}, detail),
        h('span', {}, new URL(SITE.url).host),
      ),
    ),
  );
}

/** 1200×630 PNG, matching `SITE.image` dimensions. */
async function render(content: Card): Promise<Uint8Array<ArrayBuffer>> {
  const svg = await satori(card(content, await tissuePromise), {
    width: SITE.image.width,
    height: SITE.image.height,
    fonts: await fontsPromise,
  });
  // A palette PNG just below full quality: about half the size of a lossless
  // one, well under WhatsApp's 600 KB limit.
  const png = await sharp(Buffer.from(svg)).png({ quality: 90 }).toBuffer();

  // A Node Buffer is backed by a plain ArrayBuffer; view it without copying.
  return new Uint8Array(png.buffer as ArrayBuffer, png.byteOffset, png.length);
}

/** Social card for a post: its tags, title and last-revised date. */
export function renderPostOgImage(
  post: Post,
): Promise<Uint8Array<ArrayBuffer>> {
  const { title, published, updated, keywords } = post.data;

  return render({
    lede: keywords,
    title,
    detail: formatDate(updated ?? published),
  });
}

/** Default social card (`SITE.image`) for every page that is not a post. */
export function renderSiteOgImage(): Promise<Uint8Array<ArrayBuffer>> {
  return render({
    lede: [SITE.name, 'Software engineering'],
    title: SITE.tagline,
    detail: SITE.jobTitle,
  });
}
