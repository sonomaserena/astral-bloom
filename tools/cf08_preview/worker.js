// CF-08 Mrs. Birdsong playtest: a self-contained static bundle. No proxy, no database, no shared gardens.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      return new Response(JSON.stringify({ok: false, error: 'Shared gardens are disabled in the CF-08 preview'}), {
        status: 404, headers: {'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex'}});
    }
    const res = await env.ASSETS.fetch(request);
    const out = new Response(res.body, res);
    out.headers.set('x-robots-tag', 'noindex');
    out.headers.set('x-content-type-options', 'nosniff');
    if (url.pathname === '/' || url.pathname.endsWith('.html')) out.headers.set('cache-control', 'no-cache');
    return out;
  }
};
