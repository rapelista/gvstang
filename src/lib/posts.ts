import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'blog'>;

export interface Tag {
  slug: string;
  label: string;
}

export interface TagWithCount extends Tag {
  count: number;
}

const WORDS_PER_MINUTE = 200;

export function toTagSlug(label: string): string {
  return label.trim().toLowerCase().replace(/\s+/g, '-');
}

export function getPostTags(post: Post): Tag[] {
  return post.data.keywords.map((label) => ({ slug: toTagSlug(label), label }));
}

/** Words outside fenced code blocks / 200, rounded up, minimum 1. */
export function getReadingMinutes(post: Post): number {
  const prose = (post.body ?? '').replace(/```[\s\S]*?```/g, ' ');
  const words = prose.match(/\S+/g)?.length ?? 0;

  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

/** Newest first. */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('blog');

  return posts.sort(
    (a, b) => b.data.published.getTime() - a.data.published.getTime(),
  );
}

/** The next older post, wrapping to the newest; none if it is the only one. */
export async function getNextPost(post: Post): Promise<Post | undefined> {
  const posts = await getPosts();
  const i = posts.findIndex(({ id }) => id === post.id);

  return posts.length > 1 ? posts[(i + 1) % posts.length] : undefined;
}

/** Unique by slug, A→Z by label; count = number of posts carrying the tag. */
export async function getAllTags(): Promise<TagWithCount[]> {
  const tags = new Map<string, TagWithCount>();

  for (const post of await getPosts()) {
    const seen = new Set<string>();

    for (const tag of getPostTags(post)) {
      if (seen.has(tag.slug)) continue;
      seen.add(tag.slug);

      const existing = tags.get(tag.slug);

      if (existing) existing.count += 1;
      else tags.set(tag.slug, { ...tag, count: 1 });
    }
  }

  return [...tags.values()].sort((a, b) => a.label.localeCompare(b.label));
}

export async function getPostsByTag(slug: string): Promise<Post[]> {
  const posts = await getPosts();

  return posts.filter((post) =>
    getPostTags(post).some((tag) => tag.slug === slug),
  );
}
