import { cp, mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { curatePublications, publicationsPath, renderPublications } from './publicaciones.mjs';

const source = fileURLToPath(new URL('../src/', import.meta.url));
const output = fileURLToPath(new URL('../dist/', import.meta.url));
const snapshot = JSON.parse(await readFile(publicationsPath, 'utf8'));
const publications = renderPublications(curatePublications(snapshot, snapshot.origen));
const placeholder = '<!-- publicaciones-editoriales -->';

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
  const target = join(output, path);
  const content = path === 'index.html'
    ? Buffer.from(template.replace(placeholder, () => publications))
    : await readFile(file);
  assets['/' + path.split(sep).join('/')] = content.toString('base64');
  await mkdir(dirname(target), { recursive:true });
  await writeFile(target, content);
}
await mkdir(join(output, 'server'), { recursive:true });
await writeFile(join(output, 'server/index.js'), `const assets = ${JSON.stringify(assets)};\n${worker}`);

// Capturas de Rockstar preparadas con `npm run imagenes` (web/medios, fuera de git).
// Se copian aparte y no se incrustan en el Worker. Sin ellas, la web usa las
// postales SVG propias como sustituto.
const media = fileURLToPath(new URL('../medios/', import.meta.url));
if (await stat(media).then((info) => info.isDirectory(),() => false)) {
  await cp(media, join(output, 'medios'), { recursive:true });
}
