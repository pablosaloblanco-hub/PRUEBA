import { escapeText } from '../src/routes.js';

const networks = {
  instagram: { name: 'Instagram', host: 'www.instagram.com' },
  tiktok: { name: 'TikTok', host: 'www.tiktok.com' },
  youtube: { name: 'YouTube', host: 'www.youtube.com' },
};
const formats = new Set(['reel', 'carrusel', 'suelta', 'historia']);
const publicationLimit = 6;
export const publicationsPath = new URL('../datos/publicaciones.json', import.meta.url);

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const hasText = (value) => typeof value === 'string' && !!value.trim();

function validDate(value) {
  // Las dos fechas comparadas usan la misma hora local del exportador (Madrid).
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(value)) return false;
  const date = new Date(value.replace(' ', 'T') + 'Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 16).replace('T', ' ') === value;
}

function validLink([network, href]) {
  if (!Object.hasOwn(networks, network) || typeof href !== 'string' || !href.startsWith('https://') || /[\s\\]/.test(href)) return false;
  const url = URL.parse(href);
  return url?.origin === `https://${networks[network].host}` && !url.username && !url.password &&
    !/^\/stories(?:\/|$)/i.test(url.pathname);
}

export function curatePublications(source, revision) {
  if (!/^[0-9a-f]{40}$/i.test(revision ?? '')) throw new Error('Indica el SHA completo del commit de origen.');
  if (source?.version !== 1 || !validDate(source.generado) || !hasText(source.aviso) || !Array.isArray(source.datos)) {
    throw new Error('Se esperaba publicaciones.json v1 con generado, aviso y datos.');
  }

  const ids = new Set();
  const published = [];
  for (const post of source.datos) {
    if (!isObject(post) || !hasText(post.id) || ids.has(post.id) || !hasText(post.titulo) ||
        !validDate(post.fecha) || !formats.has(post.formato) || !isObject(post.enlaces)) {
      throw new Error(`Publicación inválida o duplicada en datos[${ids.size}].`);
    }
    ids.add(post.id);
    if (post.formato === 'historia' || post.fecha > source.generado) continue;
    const enlaces = Object.fromEntries(Object.entries(post.enlaces).filter(validLink));
    if (Object.keys(enlaces).length) {
      published.push({ id: post.id, titulo: post.titulo, formato: post.formato, fecha: post.fecha, enlaces });
    }
  }

  return {
    version: 1,
    origen: revision,
    generado: source.generado,
    aviso: source.aviso,
    datos: published.sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, publicationLimit),
  };
}

export function renderPublications({ aviso, datos }) {
  const notice = `<p>${escapeText(aviso)}</p>`;
  if (!datos.length) return `${notice}\n        <p>No hay publicaciones disponibles.</p>`;
  const entries = datos.map(({ titulo, enlaces }) => {
    const title = escapeText(titulo);
    const links = Object.entries(enlaces).map(([network, href]) => {
      const { name } = networks[network];
      return `<a href="${escapeText(href)}" target="_blank" rel="noopener noreferrer" aria-label="${name}: ${title}">${name}</a>`;
    }).join(' ');
    return `<li><strong>${title}</strong><div class="publication-links">${links}</div></li>`;
  }).join('\n          ');
  return `${notice}\n        <ul class="publication-list">\n          ${entries}\n        </ul>`;
}
