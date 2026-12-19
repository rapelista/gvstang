import rss from '@astrojs/rss';
import type { APIContext } from 'astro';

import { SITE } from '~/configs/site';
import { getPosts } from '~/lib/posts';

export async function GET(context: APIContext) {
  const posts = await getPosts();

  return rss({
    title: SITE.name,
    description: SITE.description,
    site: context.site ?? SITE.url,
    trailingSlash: false,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.published,
      link: `/blog/${post.id}`,
      categories: post.data.keywords,
    })),
    customData: '<language>en</language>',
  });
}
