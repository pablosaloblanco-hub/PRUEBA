import { createServer } from 'node:http';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { Readable } from 'node:stream';
import { execFileSync } from 'node:child_process';

execFileSync(process.execPath,['scripts/build.mjs']);
const {default:worker} = await import('../dist/server/index.js');
const sqlite = new DatabaseSync(':memory:');
for (const migration of readdirSync('drizzle').filter((file) => file.endsWith('.sql')).sort()) {
  sqlite.exec(readFileSync('drizzle/' + migration,'utf8'));
}
const objects = new Map();
const DB = {
  prepare(sql) {
    const statement = sqlite.prepare(sql);
    function bind(...values) {
      return {
        async first(column) {
          const row = statement.get(...values);
          return column ? row?.[column] ?? null : row ?? null;
        },
        async all() { return {results:statement.all(...values)}; }
      };
    }
    return {...bind(),bind};
  }
};
const BUCKET = {
  async put(key, body) { objects.set(key,await new Response(body).arrayBuffer()); },
  async get(key) { return objects.has(key) ? {body:objects.get(key)} : null; },
  async delete(key) { objects.delete(key); }
};
const env = {DB,BUCKET,ATLAS_MODERATOR_EMAIL:'moderator@example.test'};
const args = process.argv.slice(2);
const portArg = args.indexOf('--port');
const port = Number(portArg >= 0 ? args[portArg+1] : process.env.PORT || 4173);
const server = createServer(async (req,res) => {
  try {
    const url = new URL(req.url,'http://' + req.headers.host);
    // Las capturas y las teselas del mapa oficial (dist/medios/mapa-*/z/col-fila.webp)
    // no van dentro del Worker: la vista local las sirve aparte.
    // ATLAS_SIN_MEDIOS=1 simula un clon sin imágenes ni mapa oficial.
    if (url.pathname.startsWith('/medios/')) {
      const name = url.pathname.slice('/medios/'.length);
      const file = 'dist/medios/' + name;
      if (process.env.ATLAS_SIN_MEDIOS !== '1' && /^([a-z0-9-]+\.(webp|json)|mapa-[0-9a-f]{8}\/\d\/\d+-\d+\.webp)$/.test(name) && existsSync(file)) {
        res.writeHead(200,{'Content-Type':name.endsWith('.json') ? 'application/json' : 'image/webp','Cache-Control':'public, max-age=3600','X-Content-Type-Options':'nosniff'});
        res.end(readFileSync(file));
      } else res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'}).end('No encontrado');
      return;
    }
    const headers = new Headers(req.headers);
    if (process.env.ATLAS_PREVIEW_MODERATOR === '1') {
      headers.set('oai-authenticated-user-id','local-moderator');
      headers.set('oai-authenticated-user-email',env.ATLAS_MODERATOR_EMAIL);
    }
    const request = new Request(url,{method:req.method, headers,
      ...(!['GET','HEAD'].includes(req.method) && {body:Readable.toWeb(req),duplex:'half'})});
    const response = await worker.fetch(request,env);
    res.writeHead(response.status,Object.fromEntries(response.headers));
    if (response.body) Readable.fromWeb(response.body).pipe(res);
    else res.end();
  } catch (error) {
    console.error(error);
    res.writeHead(500).end();
  }
});
server.listen(port,'127.0.0.1',() => console.log('Atlas local en http://127.0.0.1:' + port));
