import { SITE } from '~/configs/site';
import type { Post } from '~/lib/posts';
import { absoluteUrl } from '~/lib/url';

/** One schema.org node; `BaseHead` wraps the nodes in a single `@graph`. */
export type JsonLd = Record<string, unknown>;

export interface Crumb {
  name: string;
  path: string;
}

const PERSON_ID = absoluteUrl('/#person');

export function personSchema(): JsonLd {
  return {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: SITE.author,
    url: absoluteUrl('/'),
    jobTitle: SITE.jobTitle,
    sameAs: Object.values(SITE.links),
  };
}

export function websiteSchema(): JsonLd {
  return {
    '@type': 'WebSite',
    '@id': absoluteUrl('/#website'),
    name: SITE.name,
    url: absoluteUrl('/'),
    description: SITE.description,
    author: { '@id': PERSON_ID },
    publisher: { '@id': PERSON_ID },
  };
}

/** `url` is the post's canonical URL; `image` its social card path. */
export function blogPostingSchema(
  post: Post,
  url: string,
  image: string,
): JsonLd {
  const { title, description, published, updated, lang, keywords } = post.data;

  return {
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    headline: title,
    description,
    datePublished: published.toISOString(),
    dateModified: (updated ?? published).toISOString(),
    inLanguage: lang,
    keywords,
    image: absoluteUrl(image),
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    author: personSchema(),
  };
}

export function breadcrumbSchema(crumbs: Crumb[]): JsonLd {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map(({ name, path }, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: absoluteUrl(path),
    })),
  };
}

/** Script-safe JSON-LD: `<` is escaped so a value can never close the tag. */
export function toJsonLd(nodes: JsonLd[]): string {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': nodes,
  }).replaceAll('<', '\\u003c');
}
