import type { APIRoute, GetStaticPaths } from 'astro';

import { renderPostOgImage } from '~/lib/og';
import { getPosts, type Post } from '~/lib/posts';

export const getStaticPaths = (async () => {
  const posts = await getPosts();

  return posts.map((post) => ({ params: { slug: post.id }, props: { post } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute<{ post: Post }> = async ({ props }) =>
  new Response(await renderPostOgImage(props.post), {
    headers: { 'Content-Type': 'image/png' },
  });
