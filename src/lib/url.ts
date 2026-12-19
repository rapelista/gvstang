/**
 * Route path of the current page without `.html` (static builds use
 * `build.format: 'file'`, so `Astro.url.pathname` ends in `.html` at build
 * time) and without a trailing slash: `/`, `/blog`, `/blog/<slug>`.
 */
export function pagePath(url: URL): string {
  return (
    url.pathname.replace(/(?:\/index)?\.html$/, '').replace(/\/+$/, '') || '/'
  );
}
