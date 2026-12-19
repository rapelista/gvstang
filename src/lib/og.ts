import { readFile } from 'node:fs/promises';

import { Resvg } from '@resvg/resvg-js';
import satori, { type Font } from 'satori';

import { SITE } from '~/configs/site';
import { formatDate } from '~/lib/date';
import type { Post } from '~/lib/posts';

/** sRGB values of the `globals.css` tokens; a raster image cannot read CSS. */
const COLOR = {
  background: '#0B0B0B',
  foreground: '#F2F2F2',
  primary: '#FC7756',
  muted: '#A4A4A4',
  border: '#383838',
};

/** Titles longer than this drop to the smaller size to stay within 3 lines. */
const LONG_TITLE = 40;

// Paths are relative to the project root, where `astro build` runs.
const fontsPromise: Promise<Font[]> = Promise.all([
  readFile(
    './node_modules/@fontsource/bricolage-grotesque/files/bricolage-grotesque-latin-800-normal.woff2',
  ),
  readFile('./src/assets/fonts/ibm-plex-mono/IBMPlexMono-Medium-Latin1.woff2'),
]).then(([display, mono]) => [
  { name: 'Display', data: display, weight: 800, style: 'normal' },
  { name: 'Mono', data: mono, weight: 500, style: 'normal' },
]);

type Style = Record<string, string | number>;

interface Node {
  type: string;
  props: { style: Style; children?: (Node | string)[] };
}

function h(type: string, style: Style, ...children: (Node | string)[]): Node {
  return { type, props: { style, children } };
}

const meta: Style = {
  display: 'flex',
  fontFamily: 'Mono',
  fontSize: 24,
  letterSpacing: 1,
  textTransform: 'uppercase',
};

interface Card {
  /** Shown after the site name, in the accent colour; at most 3 fit. */
  kicker: string[];
  title: string;
  /** Footer text before the host, e.g. the post date. */
  detail: string;
}

function kickerRow(labels: string[]): Node {
  const items = [SITE.name, ...labels.slice(0, 3)];

  return h(
    'div',
    { ...meta, gap: 16, color: COLOR.primary },
    ...items.flatMap((item, i) => [
      ...(i > 0 ? [h('span', { color: COLOR.border }, '/')] : []),
      h('span', { color: i === 0 ? COLOR.foreground : COLOR.primary }, item),
    ]),
  );
}

function card({ kicker, title, detail }: Card): Node {
  return h(
    'div',
    {
      width: SITE.image.width,
      height: SITE.image.height,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      boxSizing: 'border-box',
      padding: 72,
      backgroundColor: COLOR.background,
      color: COLOR.foreground,
    },
    kickerRow(kicker),
    h(
      'div',
      {
        display: 'flex',
        fontFamily: 'Display',
        fontSize: title.length > LONG_TITLE ? 72 : 88,
        lineHeight: 1,
        letterSpacing: '-0.035em',
      },
      title.replaceAll(' — ', '\u00A0— '),
    ),
    h(
      'div',
      {
        ...meta,
        justifyContent: 'space-between',
        paddingTop: 24,
        borderTop: `4px solid ${COLOR.foreground}`,
        color: COLOR.muted,
      },
      h(
        'div',
        { display: 'flex', gap: 16 },
        h('span', { color: COLOR.primary }, '**'),
        h('span', { color: COLOR.foreground }, SITE.author),
      ),
      h(
        'div',
        { display: 'flex', gap: 16 },
        h('span', {}, detail),
        h('span', { color: COLOR.border }, '/'),
        h('span', {}, new URL(SITE.url).host),
      ),
    ),
  );
}

/** 1200×630 PNG, matching `SITE.image` dimensions. */
async function render(content: Card): Promise<Uint8Array<ArrayBuffer>> {
  const svg = await satori(card(content), {
    width: SITE.image.width,
    height: SITE.image.height,
    fonts: await fontsPromise,
  });
  const png = new Resvg(svg).render().asPng();

  // A Node Buffer is backed by a plain ArrayBuffer; view it without copying.
  return new Uint8Array(png.buffer as ArrayBuffer, png.byteOffset, png.length);
}

/** Social card for a post: its tags, title and last-revised date. */
export function renderPostOgImage(
  post: Post,
): Promise<Uint8Array<ArrayBuffer>> {
  const { title, published, updated, keywords } = post.data;

  return render({
    kicker: keywords,
    title,
    detail: formatDate(updated ?? published),
  });
}

/** Default social card (`SITE.image`) for every page that is not a post. */
export function renderSiteOgImage(): Promise<Uint8Array<ArrayBuffer>> {
  return render({
    kicker: ['Software engineering'],
    title: SITE.tagline,
    detail: SITE.jobTitle,
  });
}
