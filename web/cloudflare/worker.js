// Worker del Atlas en Cloudflare (fase 1, sin comunidad).
// Los archivos de dist/ los sirven antes los recursos estáticos (binding
// ASSETS) con las cabeceras de _headers. Aquí solo llega lo que no es un
// archivo: la API de la comunidad, que en esta fase no existe; el antiguo
// inicio de sesión de ChatGPT, que no existe en Cloudflare, y las rutas
// desconocidas (incluido dist/server/, que .assetsignore deja fuera). La página
// 404 lleva el aviso de cuenta fan, como todo lo público.
const protection = {
  'X-Content-Type-Options':'nosniff',
  'Referrer-Policy':'strict-origin-when-cross-origin',
  'X-Robots-Tag':'noindex, nofollow, noarchive'
};

const notFound = `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Página no encontrada · Atlas Vice City GTAVI</title><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#10121c;color:#f3f1f7;font:17px/1.5 system-ui,sans-serif;text-align:center;padding:24px"><main><h1 style="font-size:28px;margin:0 0 8px">Esta página no existe</h1><p style="margin:0 0 20px">Puede que el enlace sea de una versión anterior del atlas.</p><a href="/" style="display:inline-block;padding:12px 20px;border-radius:999px;background:#ff7ac8;color:#10121c;font-weight:700;text-decoration:none">Volver al atlas</a><p style="margin:28px 0 0;font-size:14px;color:#c2c9d6">Cuenta fan · No oficial · Sin relación con Rockstar Games ni Take-Two Interactive</p></main></body></html>`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
      return Response.json({error:'La comunidad del Atlas no está disponible en esta versión.'},
        {status:404, headers:{...protection, 'Cache-Control':'no-store'}});
    }
    if (url.pathname.startsWith('/signin-with-chatgpt')) {
      return new Response(null,{status:302, headers:{...protection, Location:url.origin + '/', 'Cache-Control':'no-store'}});
    }
    const asset = await env.ASSETS.fetch(request);
    if (asset.status !== 404) return asset;
    return new Response(notFound,{status:404, headers:{...protection, 'Content-Type':'text/html; charset=utf-8'}});
  }
};
