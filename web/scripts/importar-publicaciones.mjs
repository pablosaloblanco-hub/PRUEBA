import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { mkdir, rename, rm, writeFile } from 'node:fs/promises';
import { curatePublications, publicationsPath } from './publicaciones.mjs';

const temporaryPath = new URL(`publicaciones.${randomUUID()}.tmp`, publicationsPath);
try {
  const source = JSON.parse(readFileSync(0, 'utf8'));
  const snapshot = curatePublications(source, process.argv[2]);
  await mkdir(new URL('.', publicationsPath), { recursive: true, mode: 0o700 });
  await writeFile(temporaryPath, JSON.stringify(snapshot, null, 2) + '\n', { mode: 0o600 });
  await rename(temporaryPath, publicationsPath);
  console.log(`Importadas ${snapshot.datos.length} publicaciones del commit ${snapshot.origen}.`);
} catch (error) {
  console.error(`No se importaron las publicaciones: ${error.message}`);
  process.exitCode = 1;
} finally {
  await rm(temporaryPath, { force: true });
}
