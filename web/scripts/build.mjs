import { cp, mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { curatePublications, publicationsPath, renderPublications } from './publicaciones.mjs';

const source = fileURLToPath(new URL('../src/', import.meta.url));
const output = fileURLToPath(new URL('../dist/', import.meta.url));
const snapshot = JSON.parse(await readFile(publicationsPath, 'utf8'));
const publications = renderPublications(curatePublications(snapshot, snapshot.origen));
const placeholder = '<!-- publicaciones-editoriales -->';

// Modo sin comunidad (ATLAS_SIN_COMUNIDAD=1 o --sin-comunidad, el de Cloudflare): sin
// aportaciones, avisos, moderación ni inicio de sesión de ChatGPT. En
// src/index.html, lo que va entre <!-- comunidad --> y <!-- /comunidad -->
// solo sale con comunidad, y <!-- sin-comunidad … --> solo sin ella. La
// revisión y las normas no se publican y la privacidad sale de su versión
// propia. app.js lo sabe por <meta name="atlas-comunidad" content="no">.
const sinComunidad = process.env.ATLAS_SIN_COMUNIDAD === '1' || process.argv.includes('--sin-comunidad');
const soloComunidad = new Set(['revision.html','review.js','normas-comunidad.html']);
const privacidadSinComunidad = 'privacidad-sin-comunidad.html';
function modoComunidad(html) {
  const result = html
    .replace(/<!-- comunidad -->([\s\S]*?)<!-- \/comunidad -->/g,(_,block) => sinComunidad ? '' : block)
    .replace(/<!-- sin-comunidad ([\s\S]*?) -->/g,(_,block) => sinComunidad ? block : '');
  if (sinComunidad && /#hallazgos|signin-with-chatgpt|\/api\/|revision\.html|normas-comunidad/.test(result)) {
    throw new Error('Quedan enlaces de la comunidad en index.html: revisa las marcas <!-- comunidad -->.');
  }
  return result;
}

const files = (await readdir(source, { withFileTypes:true, recursive:true }))
  .filter((file) => file.isFile())
  .map((file) => join(file.parentPath, file.name))
  .sort();
const template = await readFile(join(source, 'index.html'), 'utf8');
if (!template.includes(placeholder)) throw new Error('Falta el marcador de publicaciones editoriales en src/index.html.');
const worker = await readFile(new URL('../worker/index.js', import.meta.url), 'utf8');

await rm(output, { recursive:true, force:true });
const assets = {};
for (const file of files) {
  const path = relative(source, file);
  if (path === privacidadSinComunidad || (sinComunidad && soloComunidad.has(path))) continue;
  const target = join(output, path);
  const content = path === 'index.html'
    ? Buffer.from(modoComunidad(template.replace(placeholder, () => publications)))
    : await readFile(sinComunidad && path === 'privacidad.html' ? join(source, privacidadSinComunidad) : file);
  assets['/' + path.split(sep).join('/')] = content.toString('base64');
  await mkdir(dirname(target), { recursive:true });
  await writeFile(target, content);
}
await mkdir(join(output, 'server'), { recursive:true });
await writeFile(join(output, 'server/index.js'), `const assets = ${JSON.stringify(assets)};\n${worker}`);

// Cabeceras y exclusiones de los recursos estáticos de Cloudflare
// (wrangler.jsonc): .assetsignore deja fuera dist/server/.
for (const name of ['_headers','.assetsignore']) {
  await cp(new URL('../cloudflare/' + name, import.meta.url), join(output, name));
}

// Capturas de Rockstar preparadas con `npm run imagenes` (web/medios, fuera de git).
// Se copian aparte y no se incrustan en el Worker. Sin ellas, la web usa las
// postales SVG propias como sustituto.
const media = fileURLToPath(new URL('../medios/', import.meta.url));
if (await stat(media).then((info) => info.isDirectory(),() => false)) {
  await cp(media, join(output, 'medios'), { recursive:true });
}
