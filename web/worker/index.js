const imageTypes = new Set(['image/jpeg','image/png','image/webp']);
const regions = new Set(['Vice City','Leonida Keys','Grassrivers','Port Gellhorn','Ambrosia','Mount Kalaga','Leonida Norte','Costa Este']);
const statuses = new Set(['pending','published','archived']);
const reportReasons = new Set(['inappropriate','privacy','rights','spam']);
const reportScopes = new Set(['content','author']);
const termsVersion = '2026-11-27';
const recordId = /^[0-9a-f-]{36}$/;
const entryId = /^[a-z0-9-]{1,90}$/;
const day = 86400000;
const maxImage = 2 * 1024 * 1024;
const publicFields = 'id, kind, title, region, body, reference_id, x, y, image_type, spoiler, created_at';
const types = {
  html:'text/html; charset=utf-8', js:'text/javascript; charset=utf-8', css:'text/css; charset=utf-8',
  webmanifest:'application/manifest+json', webp:'image/webp', png:'image/png',
  svg:'image/svg+xml', woff2:'font/woff2', json:'application/json'
};
const protection = { 'X-Content-Type-Options':'nosniff', 'Referrer-Policy':'strict-origin-when-cross-origin', 'X-Robots-Tag':'noindex, nofollow, noarchive' };

function json(value,status = 200) {
  return Response.json(value,{status,headers:{...protection,'Cache-Control':'no-store'}});
}

function assetBytes(encoded) {
  const decoded = atob(encoded);
  const bytes = new Uint8Array(decoded.length);
  for (let i = 0; i < decoded.length; i++) bytes[i] = decoded.charCodeAt(i);
  return bytes;
}

function page(request,url) {
  const path = url.pathname === '/' ? '/index.html' : url.pathname;
  if (!Object.hasOwn(assets,path)) return new Response('Página no encontrada',{status:404});
  if (!['GET','HEAD'].includes(request.method)) return new Response(null,{status:405});
  const extension = path.split('.').at(-1);
  return new Response(request.method === 'HEAD' ? null : assetBytes(assets[path]),{
    headers:{...protection,'Content-Type':types[extension] ?? 'application/octet-stream','Cache-Control':'private, no-store'}
  });
}

function identity(request,env) {
  const id = request.headers.get('oai-authenticated-user-id');
  const email = request.headers.get('oai-authenticated-user-email')?.trim().toLowerCase();
  const allowed = env.ATLAS_MODERATOR_EMAIL?.trim().toLowerCase();
  return {id, moderator:Boolean(id && email && allowed && email === allowed)};
}

async function digest(value) {
  const bytes = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
  return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2,'0')).join('');
}

const authorKey = (id) => digest('atlas-community:' + id);

function sameOrigin(request,url) {
  const origin = request.headers.get('Origin');
  return origin === url.origin ||
    (!origin && request.headers.get('Sec-Fetch-Site') === 'same-origin');
}

async function boundedForm(request,limit) {
  if (Number(request.headers.get('Content-Length')) > limit) throw new RangeError();
  const reader = request.body?.getReader();
  if (!reader) throw new TypeError();
  const chunks = [];
  let size = 0;
  while (true) {
    const {value,done} = await reader.read();
    if (done) break;
    size += value.length;
    if (size > limit) {
      await reader.cancel();
      throw new RangeError();
    }
    chunks.push(value);
  }
  return new Response(new Blob(chunks),{headers:{'Content-Type':request.headers.get('Content-Type')}}).formData();
}

function photoType(bytes) {
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return 'image/jpeg';
  if ([137,80,78,71,13,10,26,10].every((byte,i) => bytes[i] === byte)) return 'image/png';
  const text = new TextDecoder().decode(bytes);
  if (text.startsWith('RIFF') && text.slice(8,12) === 'WEBP') return 'image/webp';
  return null;
}

async function submit(request,env,user) {
  if (!user.id) return json({error:'Inicia sesión para enviar un hallazgo.'},401);
  if (!request.headers.get('Content-Type')?.startsWith('multipart/form-data;')) {
    return json({error:'El formato del envío no es válido.'},415);
  }
  let form;
  try { form = await boundedForm(request,maxImage + 16000); }
  catch (error) {
    return error instanceof RangeError
      ? json({error:'La captura supera el límite de 2 MB.'},413)
      : json({error:'No se pudo leer el envío.'},400);
  }
  const field = (name) => typeof form.get(name) === 'string' ? form.get(name).trim() : '';
  const title = field('title');
  const body = field('description');
  const region = field('region');
  const kind = field('kind');
  const reference = field('reference');
  const x = field('x') ? Number(field('x')) : null;
  const y = field('y') ? Number(field('y')) : null;
  if (field('terms') !== termsVersion) return json({error:'Acepta las normas de la comunidad para enviar el hallazgo.'},400);
  const consent = field('consent') === 'on';
  const validPin = Number.isInteger(x) && x >= 29 && x <= 847 && Number.isInteger(y) && y >= 30 && y <= 1169;
  if (title.length < 4 || title.length > 90 || body.length < 15 || body.length > 1200 ||
      !consent || !regions.has(region) || !['find','correction'].includes(kind) ||
      (reference && !entryId.test(reference)) || ((x !== null || y !== null) && !validPin)) {
    return json({error:'Revisa los campos y la ubicación del hallazgo.'},400);
  }

  const photo = form.get('photo');
  let imageType = null;
  if (photo instanceof File && photo.size) {
    if (photo.size > maxImage) return json({error:'La captura supera el límite de 2 MB.'},413);
    imageType = photoType(new Uint8Array(await photo.slice(0,12).arrayBuffer()));
    if (!imageTypes.has(imageType)) return json({error:'Adjunta una captura JPG, PNG o WebP.'},415);
  }
  const id = crypto.randomUUID();
  const key = await authorKey(user.id);
  const now = Date.now();
  const recent = await env.DB.prepare('SELECT count(*) AS total FROM community_finds WHERE author_key = ? AND created_at >= ?').bind(key,now-day).first('total');
  if (recent >= 5) return json({error:'Has alcanzado el límite de cinco envíos en 24 horas.'},429);
  if (imageType) await env.BUCKET.put(id,await photo.arrayBuffer(),{httpMetadata:{contentType:imageType}});

  let inserted;
  try {
    inserted = await env.DB.prepare(`
      INSERT INTO community_finds (id, author_key, kind, title, region, body, reference_id, x, y, image_type, spoiler, created_at, terms_version)
      SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
      WHERE (SELECT count(*) FROM community_finds WHERE author_key = ? AND created_at >= ?) < 5
      RETURNING id
    `).bind(id,key,kind,title,region,body,reference || null,x,y,imageType,Number(field('spoiler') === 'on'),now,termsVersion,key,now-day).first();
  } catch (error) {
    if (imageType) await env.BUCKET.delete(id).catch(() => {});
    throw error;
  }
  if (inserted) return json({id,status:'pending'},201);
  if (imageType) await env.BUCKET.delete(id);
  return json({error:'Has alcanzado el límite de cinco envíos en 24 horas.'},429);
}

async function image(request,env,user,id) {
  const row = await env.DB.prepare('SELECT image_type, status FROM community_finds WHERE id = ?').bind(id).first();
  if (!row?.image_type || (row.status !== 'published' && !user.moderator)) return new Response(null,{status:404});
  const object = await env.BUCKET.get(id);
  if (!object) return new Response(null,{status:404});
  return new Response(request.method === 'HEAD' ? null : object.body,{
    headers:{...protection,
      'Content-Type':row.image_type,
      'Cache-Control':'private, no-store',
      'Content-Security-Policy':"default-src 'none'; sandbox"
    }
  });
}

async function report(request,env,user,id) {
  if (!user.id) return json({error:'Inicia sesión para enviar un aviso.'},401);
  let form;
  try { form = await boundedForm(request,1500); }
  catch { return json({error:'No se pudo leer el aviso.'},400); }
  const scope = form.get('scope');
  const reason = form.get('reason');
  if (!reportScopes.has(scope) || !reportReasons.has(reason)) return json({error:'Selecciona el motivo del aviso.'},400);
  const key = await authorKey(user.id);
  const now = Date.now();
  const recorded = await env.DB.prepare(`
    INSERT INTO community_reports (find_id, reporter_key, scope, reason, created_at)
    SELECT id, ?, ?, ?, ? FROM community_finds
    WHERE id = ? AND status = 'published'
      AND (SELECT count(*) FROM community_reports WHERE reporter_key = ? AND created_at >= ?) < 15
    ON CONFLICT (find_id, reporter_key, scope) DO NOTHING
    RETURNING find_id
  `).bind(key,scope,reason,now,id,key,now-day).first();
  if (recorded) return json({received:true},201);
  const existing = await env.DB.prepare('SELECT find_id FROM community_reports WHERE find_id = ? AND reporter_key = ? AND scope = ?').bind(id,key,scope).first();
  if (existing) return json({received:true});
  const published = await env.DB.prepare("SELECT id FROM community_finds WHERE id = ? AND status = 'published'").bind(id).first();
  return published ? json({error:'Has alcanzado el límite de avisos de hoy.'},429) : json({error:'El hallazgo ya no está publicado.'},404);
}

async function community(request,url,env) {
  const path = url.pathname;
  const user = identity(request,env);
  if (request.method === 'GET' && path === '/api/community/session') return json({signedIn:Boolean(user.id),moderator:user.moderator});
  if (!user.id) return json({error:'Inicia sesión para consultar los hallazgos del atlas privado.'},401);
  if (path.startsWith('/api/community/review') && !user.moderator) return json({error:'Esta sección está reservada a moderación.'},403);
  if (!env.DB || !env.BUCKET) return json({error:'La comunidad no está disponible en este momento.'},503);
  if (request.method === 'POST' && !sameOrigin(request,url)) return json({error:'El origen de la solicitud no es válido.'},403);

  if (path === '/api/community' && request.method === 'POST') return submit(request,env,user);
  if (path === '/api/community' && request.method === 'GET') {
    const {results} = await env.DB.prepare(`SELECT ${publicFields}, author_key FROM community_finds WHERE status = 'published' ORDER BY reviewed_at DESC`).all();
    return json({results:await Promise.all(results.map(async ({author_key,...row}) => ({
      ...row, author_tag:await digest('atlas-public-author:' + author_key)
    })))});
  }
  if (path === '/api/community/mine' && request.method === 'GET') {
    if (!user.id) return json({error:'Inicia sesión para consultar tus aportaciones.'},401);
    const {results} = await env.DB.prepare('SELECT id, title, status, created_at FROM community_finds WHERE author_key = ? ORDER BY created_at DESC LIMIT 50').bind(await authorKey(user.id)).all();
    return json({results});
  }
  if (path === '/api/community/review' && request.method === 'GET') {
    const status = url.searchParams.get('status') || 'pending';
    if (status === 'reported') {
      const {results} = await env.DB.prepare(`
        SELECT ${publicFields}, status, reports.content_count, reports.author_count, reports.reasons
        FROM community_finds
        JOIN (
          SELECT find_id, sum(scope = 'content') AS content_count, sum(scope = 'author') AS author_count,
                 group_concat(DISTINCT reason) AS reasons, max(created_at) AS latest
          FROM community_reports WHERE closed_at IS NULL GROUP BY find_id
        ) AS reports ON reports.find_id = community_finds.id
        WHERE status = 'published' ORDER BY reports.latest DESC LIMIT 100
      `).all();
      return json({results});
    }
    if (!statuses.has(status)) return json({error:'Estado no válido.'},400);
    const {results} = await env.DB.prepare(`SELECT ${publicFields}, status FROM community_finds WHERE status = ? ORDER BY created_at DESC LIMIT 100`).bind(status).all();
    return json({results});
  }

  const [, , , action, id] = path.split('/');
  if (path === '/api/community/image/' + id && recordId.test(id) && ['GET','HEAD'].includes(request.method)) return image(request,env,user,id);
  if (path === '/api/community/report/' + id && recordId.test(id) && request.method === 'POST') return report(request,env,user,id);
  if (action === 'review' && recordId.test(id) && path === '/api/community/review/' + id + '/reports' && request.method === 'POST') {
    const closed = await env.DB.prepare('UPDATE community_reports SET closed_at = ? WHERE find_id = ? AND closed_at IS NULL RETURNING find_id').bind(Date.now(),id).first();
    return closed ? json({id,resolved:true}) : json({error:'No quedan avisos abiertos para esta aportación.'},404);
  }
  if (action === 'review' && path === '/api/community/review/' + id && recordId.test(id) && request.method === 'POST') {
    let form;
    try { form = await boundedForm(request,1500); }
    catch { return json({error:'No se pudo leer la revisión.'},400); }
    const next = form.get('status');
    const previous = form.get('previous');
    if (!statuses.has(next) || !statuses.has(previous) || next === previous) return json({error:'Estado no válido.'},400);
    const row = await env.DB.prepare('UPDATE community_finds SET status = ?, reviewed_at = ? WHERE id = ? AND status = ? RETURNING id').bind(next,Date.now(),id,previous).first();
    return row ? json({id,status:next}) : json({error:'La propuesta cambió. Recarga la bandeja y vuelve a revisarla.'},409);
  }
  return json({error:'Página no encontrada.'},404);
}

export default {
  async fetch(request,env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return page(request,url);
    try { return await community(request,url,env); }
    catch (error) {
      console.error('Atlas community request failed:',error.message);
      return json({error:'No se ha podido completar la solicitud. Vuelve a intentarlo.'},503);
    }
  }
};
