/* Lemonspy : petit Worker devant les fichiers statiques.
   - http:// et www. → https://lemonspy.com (une seule adresse pour Google)
   - dashboard (/app/) et onboarding (/start/) : pas d'indexation
   - adresses de test (workers.dev, previews) : pas d'indexation */
const HOST = "lemonspy.com";
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const prod = url.hostname === HOST || url.hostname === "www." + HOST;
    if (prod && (url.protocol === "http:" || url.hostname !== HOST)) {
      url.protocol = "https:"; url.hostname = HOST;
      return Response.redirect(url.toString(), 301);
    }
    let res = await env.ASSETS.fetch(request);
    // Safari/iPhone lit les vidéos par morceaux (en-tête Range) : on répond 206
    const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("Range") || "");
    if (request.method === "GET" && range && (range[1] || range[2]) && res.status === 200 && url.pathname.endsWith(".mp4")) {
      const buf = await res.arrayBuffer(), size = buf.byteLength;
      const start = range[1] ? Number(range[1]) : Math.max(size - Number(range[2]), 0);
      const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
      const headers = new Headers(res.headers);
      headers.set("Accept-Ranges", "bytes");
      if (start > end) {
        headers.set("Content-Range", `bytes */${size}`);
        res = new Response(null, { status: 416, headers });
      } else {
        headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
        headers.set("Content-Length", String(end - start + 1));
        res = new Response(buf.slice(start, end + 1), { status: 206, headers });
      }
    }
    if (prod && !/^\/(app|start)(\/|$)/.test(url.pathname)) return res;
    const out = new Response(res.body, res);
    out.headers.set("X-Robots-Tag", "noindex");
    return out;
  }
};
