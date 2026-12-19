import type { MarkdownHeading } from 'astro';

export interface TocEntry {
  id: string;
  text: string;
}

export interface TocItem extends TocEntry {
  children: TocEntry[];
}

/** h2 → item; h3 → child of the last h2 (or a top-level item if no h2 precedes it); other depths ignored. */
export function buildToc(headings: MarkdownHeading[]): TocItem[] {
  const items: TocItem[] = [];
  let lastH2: TocItem | undefined;

  for (const { depth, slug, text } of headings) {
    if (depth === 2) {
      lastH2 = { id: slug, text, children: [] };
      items.push(lastH2);
    } else if (depth === 3) {
      if (lastH2) lastH2.children.push({ id: slug, text });
      else items.push({ id: slug, text, children: [] });
    }
  }

  return items;
}
