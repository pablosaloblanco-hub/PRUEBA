// Worker del Atlas en Cloudflare (fase 1, sin comunidad).
// Los archivos de dist/ los sirven antes los recursos estáticos (binding
// ASSETS) con las cabeceras de _headers. Aquí solo llega lo que no es un
// archivo: la API de la comunidad, que en esta fase no existe; el antiguo
// inicio de sesión de ChatGPT, que no existe en Cloudflare, y las rutas
// desconocidas (incluido dist/server/, que .assetsignore deja fuera).
const protection = {
  'X-Content-Type-Options':'nosniff',
  'Referrer-Policy':'strict-origin-when-cross-origin',
  'X-Robots-Tag':'noindex, nofollow, noarchive'
};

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
    return new Response('Página no encontrada',{status:404, headers:{...protection, 'Content-Type':'text/plain; charset=utf-8'}});
  }
};
