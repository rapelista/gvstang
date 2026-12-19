import type { APIRoute } from 'astro';

import { renderSiteOgImage } from '~/lib/og';

/** `SITE.image`: the social card for every page that is not a post. */
export const GET: APIRoute = async () =>
  new Response(await renderSiteOgImage(), {
    headers: { 'Content-Type': 'image/png' },
  });
