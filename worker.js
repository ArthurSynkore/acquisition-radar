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
    const res = await env.ASSETS.fetch(request);
    if (prod && !/^\/(app|start)(\/|$)/.test(url.pathname)) return res;
    const out = new Response(res.body, res);
    out.headers.set("X-Robots-Tag", "noindex");
    return out;
  }
};
