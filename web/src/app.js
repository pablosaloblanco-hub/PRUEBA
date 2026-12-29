import { groups, regions, entries as catalog, sources, featuredGuides, socials, directories, trustLabels, ficha, sumarRonda3, sumarGemini } from './data.js';
import { districts, itineraries } from './editorial.js';
import { backupLimit, createBackup, mergeBackup, readBackup } from './progress.js';
import {cleanRoutes, cleanSavedRoutes, escapeText, routeLimit, stopLimit} from './routes.js';
import {setupCommunity} from './community.js';
import { mapRaster } from './atlas-update.js';
import { iniciarCatalogos } from './catalogos.js';
import { glyph, glyphs } from './iconos.js';
import { leonidaSvg, rasterTerrain, regionLabels, rotulosMapa } from './mapa.js';
import { avisoImagenes, cargarMedios, destacadas, foto, marcarCargadas } from './medios.js';
import { avisoDe, capaMapa, cargarMapa } from './mapa-oficial.js';
import { escenaRegion, scene } from './postales.js';
import { sustituidas } from './atlas-ronda3-ajustes.js';
import { creditoDatos, enlaceDatos } from './capas.js';
import { coincide, variantes } from './nombres.js';

const icons = {
  phone:'<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  download:'<path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"/>',
  upload:'<path d="M12 16V4m-4 4 4-4 4 4M4 16v4h16v-4"/>',
  route:'<circle cx="5" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 6h9a3 3 0 0 1 0 6H8a3 3 0 0 0 0 6h9"/>',
  music:'<path d="M9 18V6l11-3v12M9 12l11-3"/><ellipse cx="6" cy="18" rx="3" ry="2"/><ellipse cx="17" cy="15" rx="3" ry="2"/>',
  map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>',
  book:'<path d="M12 6c-3-3-7-3-10-1v14c3-2 7-2 10 1 3-3 7-3 10-1V5c-3-2-7-2-10 1Zm0 0v14"/>',
  home:'<path d="M3 11.5 12 4l9 7.5M5.5 9.8V20h4.5v-5.5h4V20h4.5V9.8"/>',
  users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-4m-3-12a4 4 0 0 1 0 8"/><circle cx="9" cy="7" r="4"/>',
  filter:'<path d="M4 6h16M7 12h10m-7 6h4"/><circle cx="8" cy="6" r="1" fill="currentColor"/><circle cx="15" cy="12" r="1" fill="currentColor"/>',
  search:'<circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/>',
  pin:'<path d="M20 10c0 5-8 11-8 11s-8-6-8-11a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  flag:'<path d="M5 22V3m0 2c4-3 7 2 14-1v11c-7 3-10-2-14 1"/>',
  safe:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="12" cy="12" r="3"/><path d="M12 9v1m0 4v1M9 12h1m4 0h1"/>',
  target:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/>',
  car:'<path d="M5 17v2m14-2v2M5 11l2-5h10l2 5m-14 6h14a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2Zm2-3h1m8 0h1"/>',
  gem:'<path d="m3 9 4-5h10l4 5-9 11Zm0 0h18M10 4 8 9l4 11 4-11-2-5"/>',
  keyhole:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="2.5"/><path d="m11 12.3-1 4.7h4l-1-4.7"/>',
  compass:'<circle cx="12" cy="12" r="9"/><path d="m16 8-2 6-6 2 2-6z"/>',
  chevron:'<path d="m7 10 5 5 5-5"/>',
  bookmark:'<path d="M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4z"/>',
  check:'<path d="m5 12 4 4 10-10"/>',
  layers:'<path d="m12 3 9 5-9 5-9-5zm-9 9 9 5 9-5m-18 4 9 5 9-5"/>',
  'eye-off':'<path d="M3 3l18 18M2 12s3-6 10-6c6 0 10 6 10 6s-2 3-4 4M4 9l-2 3s4 6 10 6c1 0 2 0 3-.5m-6-5.5a3 3 0 0 0 3 3"/>',
  eye:'<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="3"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  minus:'<path d="M5 12h14"/>',
  locate:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
  expand:'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>',
  rotulos:'<path d="M3.5 7.5V5h11v2.5M9 5v14m-2.2 0h4.4M14 12v-1.5h6.5V12m-3.2-1.5V19m-1.5 0h3"/>',
  'rotulos-off':'<path d="M3.5 7.5V5h11v2.5M9 5v14m-2.2 0h4.4M14 12v-1.5h6.5V12m-3.2-1.5V19m-1.5 0h3M3 3l18 18"/>',
  shrink:'<path d="M4 9h5V4m11 5h-5V4M9 20v-5H4m11 5v-5h5"/>',
  external:'<path d="M12 4h8v8m0-8L10 14m8 0v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  x:'<path d="m6 6 12 12M18 6 6 18"/>',
  link:'<path d="M10 13a4 4 0 0 0 6 .5l4-4a4 4 0 0 0-5.5-5.5l-2 2m1 5a4 4 0 0 0-6-.5l-4 4a4 4 0 0 0 5.5 5.5l2-2"/>',
  instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
  tiktok:'<path d="M14 3v13a4.5 4.5 0 1 1-4-4.5M14 3c1 3.5 3 5 6 5"/>',
  youtube:'<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z"/>',
  twitch:'<path d="M4 3h17v10l-5 5h-4l-3 3v-3H4zm7 4v5m5-5v5"/>',
  panel:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
  'chevron-left':'<path d="m15 6-6 6 6 6"/>',
  'chevron-right':'<path d="m9 6 6 6-6 6"/>',
  image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 17-5-5-9 8"/>',
  // Iconos de categoría y de tipo de sitio (iconos.js): sustituyen a los antiguos.
  ...glyphs
};

const el = (selector) => document.querySelector(selector);
const icon = (name) => `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24">${icons[name]}</svg>`;
const entries = [...catalog];
const index = new Map(entries.map((entry) => [entry.id, entry]));
const routeIndex = new Map();
const {width:worldW,height:worldH,left:worldLeft,top:worldTop} = mapRaster;
const map = el('#viewport');
const world = el('#world');
const markers = el('#markers');
const preview = el('#preview');
const detail = el('#detail');
const results = el('#results');
const input = el('#search');
// Temporizador del buscador (input.oninput): filtra al dejar de escribir.
let busqueda;
const region = el('#region');
const officialOnly = el('#official-only');
const mapEvidence = el('#map-evidence');
const guideEvidence = el('#guide-evidence');
const guideSubtype = el('#guide-subtype');
const routeOverlay = el('#route-overlay');
const routeLine = routeOverlay.querySelector('polyline');
const routeDock = el('#route-dock');
const mobileLayout = matchMedia('(max-width: 760px)');
const camera = {x:0,y:0,z:1,width:0,height:0,base:1};
const minZoom = .76;
const maxZoom = 20;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const active = new Set(Object.keys(groups));
const pointers = new Map();
let drag;
let filtered = [];
let selected;
let selectedCluster;
let focusedFrom;
let previewAt;
let clustered = [];
let clusterZoom;
let markerNodes = [];
let onlySaved = false;
let onlyUnvisited = false;
let guide;
let guideButton;
let toastTimer;
let ready = false;
let cameraFrame;
let showCode = false;
let pendingSharedId;
// Armas y vehículos del catálogo por id ([vista, elemento]): llegan con catalogo.js.
let elementos = new Map();
let activeRoute;
let sheetState = 'peek';
let panelOpen = true;
let detailAt;
let mapClickStart;
let progressState;
let routeState;
let myRoutesOnly = false;
let editingRoute;
let draftStops = [];
let pickCommunityPoint;
let pickStart;
let communityApp;
let catalogos;
// Capas de GTAVIMap (capas.js, fase 1, Pablo 23/12): llegan al abrir el mapa.
// `capasVisibles` son sus puntos que pasan los filtros; van al mapa junto a
// `filtered` (las fichas), pero no a la lista del panel, que tiene su sección.
let capasDatos;
let capasCarga;
let capasFallo = false;
const puntosCapas = new Map();
let capasVisibles = [];
let capasEnMapa = new Set();
let capasEstado;
let marcasVersion = 0;
let controlCache;
// Medidas y orden de los rótulos del mapa (renderLabels, measureLabels).
let labelSizes;
let labelOrder;
const routeEditor = el('#route-editor');
// Compilación sin comunidad (ATLAS_SIN_COMUNIDAD=1, la de Cloudflare): sin
// aportaciones, avisos ni inicio de sesión. La marca la pone scripts/build.mjs.
const comunidad = !document.querySelector('meta[name="atlas-comunidad"][content="no"]');

function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(`gta6espa-atlas:${key}`)) ?? fallback; }
  catch { return fallback; }
}

function write(key, value) {
  try {
    localStorage.setItem(`gta6espa-atlas:${key}`,JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function readProgress() {
  const stored = read('progress', {});
  const saved = stored.saved ?? read('saved', []);
  const visited = stored.visited ?? read('visited', []);
  return {
    saved: Array.isArray(saved) ? saved : [],
    visited: Array.isArray(visited) ? visited : [],
    routes:cleanRoutes(stored.routes),
    savedRoutes:cleanSavedRoutes(stored.savedRoutes)
  };
}

// Ids que ya no existen → el que los sustituye: las fichas de la ronda 3
// retiradas por repetidas y, cuando llega el catálogo, las del informe de Gemini
// publicadas el 21/12 que ya están en él (enCatalogo). Así «Mi partida» no pierde
// lo guardado, lo encontrado ni las paradas de las rutas.
let idsAntiguos = new Map(Object.entries(sustituidas));
function traducirProgreso(progress) {
  const nuevos = (ids) => [...new Set(ids.map((id) => idsAntiguos.get(id) ?? id))];
  return {...progress,saved:nuevos(progress.saved),visited:nuevos(progress.visited),
    routes:progress.routes.map((route) => ({...route,stops:nuevos(route.stops)}))};
}

const initialProgress = traducirProgreso(readProgress());
const opened = new Set(initialProgress.visited);
const bookmarked = new Set(initialProgress.saved);
let personalRoutes = initialProgress.routes;
let savedRoutes = new Set(initialProgress.savedRoutes);

function currentProgress() {
  return {saved:[...bookmarked],visited:[...opened],routes:personalRoutes,savedRoutes:[...savedRoutes]};
}

function ponerProgreso(progress) {
  marcasVersion++;
  bookmarked.clear();
  opened.clear();
  for (const id of progress.saved) bookmarked.add(id);
  for (const id of progress.visited) opened.add(id);
  personalRoutes = progress.routes;
  savedRoutes = new Set(progress.savedRoutes);
}

function applyProgress(progress) {
  ponerProgreso(traducirProgreso(progress));
  buildRouteIndex();
  refresh();
  renderDetail();
}

addEventListener('storage', (event) => {
  if (event.key === 'gta6espa-atlas:progress' || event.key === null) applyProgress(readProgress());
});
let safeMode = read('hideSpoilers', true);
// «+18»: desactivado por defecto; la confirmación se pide la primera vez.
let adultMode = read('adult', false) === true;
let adultConfirmed = read('adultConfirmed', false) === true;
let adultTrigger;
let night = read('night', true);
let rotulos = read('rotulos', true) !== false;
// Capas de GTAVIMap encendidas: cada una empieza como diga el archivo (las
// marcadas `apagada`, como en GTAVIMap, empiezan ocultas) y en el dispositivo
// solo se guarda lo que cambia el usuario. Los puntos que GTAVIMap oculta
// (`oculto`) no salen salvo con «Incluir los puntos que GTAVIMap oculta».
const capasGuardadas = read('capas', {});
const capasApagadas = new Set(Array.isArray(capasGuardadas.apagadas) ? capasGuardadas.apagadas : []);
const capasEncendidas = new Set(Array.isArray(capasGuardadas.encendidas) ? capasGuardadas.encendidas : []);
let verOcultos = read('capasOcultos', false) === true;
const capaActiva = (capa) => capa.apagada ? capasEncendidas.has(capa.id) : !capasApagadas.has(capa.id);
function ponerCapa(capa, encendida) {
  const cambios = capa.apagada ? capasEncendidas : capasApagadas;
  if (encendida === Boolean(capa.apagada)) cambios.add(capa.id);
  else cambios.delete(capa.id);
}

function normalize(text) {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim();
}

// Con los alias de nombres.js: «Cayo Lento» encuentra también lo que dice «Key Lento».
function matching(entry, query) {
  const code = safeMode ? '' : entry.code ?? '';
  const haystack = normalize(`${entry.rawTitle ?? entry.title} ${entry.region} ${groups[entry.type].label} ${entry.subtype ?? ''} ${entry.rawBody ?? entry.body} ${code}`);
  return coincide(haystack,variantes(normalize(query)));
}

function byGroup(arr) {
  return Object.fromEntries(Object.keys(groups).map((type) => [type,arr.filter((item) => item.type === type).length]));
}

function toast(message) {
  const node = el('#toast');
  node.textContent = message;
  node.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.remove('visible'),2600);
}

function markControls() {
  el('#spoiler').setAttribute('aria-pressed',String(safeMode));
  el('#spoiler').innerHTML = icon(safeMode ? 'eye-off' : 'eye') + (safeMode ? 'Sin spoilers' : 'Spoilers visibles');
  el('#adult').setAttribute('aria-pressed',String(adultMode));
  el('#adult').innerHTML = icon(adultMode ? 'eye' : 'eye-off') + '+18';
  el('#spoiler-toggle').checked = safeMode;
  el('#adult-toggle').checked = adultMode;
  el('#layer').setAttribute('aria-pressed',String(!night));
  el('#layer').innerHTML = icon('layers') + (night ? 'Vista clara' : 'Vista nocturna');
  map.classList.toggle('map-contrast',!night);
  // Interruptores de contenido de las vistas de catálogo: se actualizan en su
  // sitio para no perder el foco del botón pulsado.
  for (const box of document.querySelectorAll('[data-content-toggles]')) {
    if (!box.children.length) {
      box.innerHTML = '<button type="button" class="map-action" data-toggle="spoiler"></button><button type="button" class="map-action" data-toggle="adult" aria-label="Contenido +18" title="Muestra u oculta el contenido para mayores de 18"></button>';
    }
    const [spoiler,adult] = box.children;
    spoiler.setAttribute('aria-pressed',String(safeMode));
    spoiler.innerHTML = icon(safeMode ? 'eye-off' : 'eye') + (safeMode ? 'Sin spoilers' : 'Spoilers visibles');
    adult.setAttribute('aria-pressed',String(adultMode));
    adult.innerHTML = icon(adultMode ? 'eye' : 'eye-off') + '+18';
  }
  ensureTerrain();
}

const categoryGroups = [
  ['Ubicaciones',['place','activity']],
  ['Botín y secretos',['safe','weapon','vehicle','collectible','secret']],
  ['Comunidad',['community']]
];

function renderFilters(facets) {
  const categoryCounts = byGroup(facets);
  const categories = el('#categories');
  categories.innerHTML = categoryGroups.map(([title,types]) => {
    const shown = types.filter((key) => key !== 'community' || entries.some((entry) => entry.type === key));
    if (!shown.length) return '';
    return `<fieldset class="category-group"><legend>${title}</legend>${shown.map((key) => {
      const group = groups[key];
      return `<label class="category" style="--accent:${group.color}">
        <input type="checkbox" data-type="${key}" ${active.has(key) ? 'checked' : ''}>
        <span class="category-icon">${icon(group.icon)}</span><span class="category-name">${group.label}</span><span class="category-number">${categoryCounts[key]}</span>
      </label>`;
    }).join('')}</fieldset>`;
  }).join('');
  el('#reset-filters').hidden = !hasMapFilters();
  el('#show-all').disabled = active.size === Object.keys(groups).length;
  el('#hide-all').disabled = !active.size;
  el('#saved-toggle').checked = onlySaved;
  el('#visited-toggle').checked = onlyUnvisited;
  el('#saved-count').textContent = entries.filter((entry) => bookmarked.has(entry.id) && contentVisible(entry)).length;
}

// Lo visible con los filtros de contenido: «Sin spoilers» oculta las fichas
// de capítulo 2 en adelante (y las aportaciones con spoilers) y las fichas
// para adultos solo salen con «+18».
function contentVisible(entry) {
  return (!safeMode || (!entry.spoiler && (entry.capitulo ?? 1) <= 1)) && (adultMode || !entry.adulto);
}

// Lo mismo para armas, vehículos, emisoras y personajes de los catálogos.
function itemVisible(item) {
  return (!safeMode || (!item.spoiler && (item.capitulo ?? 1) <= 1)) && (adultMode || !item.adulto);
}

// Puntos de las capas de GTAVIMap. Uno enlazado con una ficha del Atlas (lo
// mismo en el mismo sitio) no se pinta: manda la ficha, que cuenta en el
// progreso de su capa, y se filtra como ella.
const fichaDePunto = (punto) => punto.ficha ? index.get(punto.ficha) : undefined;
const idHecho = (punto) => fichaDePunto(punto)?.id ?? punto.id;
const puntoDisponible = (punto) => (verOcultos || !punto.oculto) && contentVisible(fichaDePunto(punto) ?? punto);
const buscarPunto = (id) => index.get(id) ?? puntosCapas.get(id);
// Color e icono de un marcador: el de su categoría o el del grupo de su capa.
const estilo = (entry) => entry.gv ? entry.capa.grupo : groups[entry.type];
const iconoDe = (entry) => entry.gv ? entry.capa.icono : glyph(entry,groups[entry.type].icon);

function coincideCapa(punto, lista) {
  const texto = punto.buscar ??= normalize(`${punto.rawTitle} ${punto.capa.rawNombre} ${punto.capa.grupo.nombre} ${punto.rawBody}`);
  return coincide(texto,lista);
}

// Lo que se pinta de las capas con los filtros del panel. Las capas no tienen
// región, ni van a guardados, rutas ni al mapa oficial, y nada en ellas está
// verificado: con esos filtros no salen.
function filtrarCapas() {
  capasVisibles = [];
  if (capasDatos && !activeRoute && !region.value && !onlySaved && !officialOnly.checked && mapEvidence.value !== 'confirmed') {
    const query = normalize(input.value);
    const lista = query ? variantes(query) : null;
    for (const capa of capasDatos.capas) {
      if (!capaActiva(capa)) continue;
      for (const punto of capa.puntos) {
        if ((punto.ficha && index.has(punto.ficha)) || !puntoDisponible(punto) || (onlyUnvisited && opened.has(punto.id))) continue;
        if (lista && !coincideCapa(punto,lista)) continue;
        capasVisibles.push(punto);
      }
    }
  }
  capasEnMapa = new Set(capasVisibles);
}

const chapterLabel = (entry) => `${entry.capitulo >= 9 ? 'Tras la historia' : `Capítulo ${entry.capitulo}`}${entry.capituloNota ? ` (${entry.capituloNota})` : ''}`;

// «Capítulo N · contiene spoilers» con capítulo 2 en adelante y «Contiene
// spoilers» en las de capítulo 1 marcadas con `spoiler` (aportaciones con
// spoilers o fichas tras una misión de capítulo desconocido).
function spoilerText(entry) {
  if ((entry.capitulo ?? 1) > 1) return `${chapterLabel(entry)} · contiene spoilers`;
  return entry.spoiler ? 'Contiene spoilers' : '';
}

function contentNote(entry) {
  const spoiler = spoilerText(entry);
  return `${spoiler ? ' · ' + spoiler : ''}${entry.adulto ? ' · +18' : ''}`;
}

function contentBadges(entry) {
  const spoiler = spoilerText(entry);
  return `${spoiler ? `<span class="content-badge" data-content="spoiler">${spoiler}</span>` : ''}${
    entry.adulto ? '<span class="content-badge" data-content="adult">+18</span>' : ''}`;
}

function chapterText(entry) {
  return entry.chapter && (entry.capitulo ?? 1) <= 1 ? ` · Capítulo ${entry.chapter}${entry.capituloNota ? ` (${entry.capituloNota})` : ''}` : '';
}

// Tipo en singular («Arma única»…). `etiqueta` lo cambia en una ficha que no es
// lo que dice su grupo: el Hauners H-AT es un arma de tienda.
function unidad(entry) {
  return entry.etiqueta ?? groups[entry.type].one;
}

function evidenceMatches(entry, value) {
  const confirmed = entry.trust === 'official' || entry.trust === 'verified';
  return !value || (value === 'confirmed' ? confirmed : !confirmed);
}

function hasMapFilters() {
  return Boolean(input.value.trim() || region.value || onlySaved || onlyUnvisited || mapEvidence.value ||
    officialOnly.checked || active.size !== Object.keys(groups).length);
}

function refresh(keepList = false) {
  // Cualquier filtrado lee ya el texto del buscador: la espera pendiente sobra.
  clearTimeout(busqueda);
  busqueda = undefined;
  results.removeAttribute('aria-busy');
  if (!keepList) listLimit = Math.max(listStep,filtered.indexOf(selected) + 20);
  const scope = activeRoute?.points ?? entries;
  const facets = scope.filter((entry) => contentVisible(entry) && (!region.value || entry.region === region.value) &&
    (!onlySaved || bookmarked.has(entry.id)) && (!onlyUnvisited || !opened.has(entry.id)) &&
    (!officialOnly.checked || entry.mapped) && evidenceMatches(entry,mapEvidence.value) && matching(entry,input.value));
  filtered = facets.filter((entry) => active.has(entry.type));
  if (input.value.trim() && !activeRoute) {
    const frases = variantes(normalize(input.value)).map((variante) => variante.texto);
    const rank = (entry) => {
      const title = normalize(entry.rawTitle ?? entry.title);
      return Math.min(...frases.map((query) => title === query ? 0 : title.startsWith(query) ? 1 : title.includes(query) ? 2 : 3));
    };
    filtered.sort((a,b) => rank(a) - rank(b));
  }
  filtrarCapas();
  const enMapa = (entry) => entry.gv ? capasEnMapa.has(entry) : filtered.includes(entry);
  if ((selected && !enMapa(selected)) || selectedCluster?.some((entry) => !enMapa(entry))) closeDetail(false);
  renderFilters(facets);
  renderList();
  renderCapas();
  renderProgress();
  renderRoutes();
  clusterZoom = undefined;
  draw();
}

function renderList() {
  el('#result-title').textContent = onlySaved ? 'Tus guardados' : 'En el mapa';
  el('#result-total').textContent = filtered.length;
  const visitedVisible = filtered.filter((entry) => opened.has(entry.id)).length;
  el('#map-count').textContent = `${filtered.length} ${filtered.length === 1 ? 'ficha visible' : 'fichas visibles'} · ${visitedVisible} ${visitedVisible === 1 ? 'encontrada' : 'encontradas'}`;
  const scrollTop = results.scrollTop;
  const shown = filtered.slice(0,listLimit);
  results.innerHTML = filtered.length ? shown.map((entry) => {
    const group = groups[entry.type];
    const status = opened.has(entry.id) ? icon('check') : bookmarked.has(entry.id) ? icon('bookmark') : '';
    return `<button type="button" class="result" data-id="${entry.id}" aria-current="${selected === entry}" style="--accent:${group.color}">
      <span class="result-icon">${icon(glyph(entry,group.icon))}</span><span><span class="result-name">${entry.title}</span><span class="result-area">${entry.region} · ${trustLabels[entry.trust][0]}${contentNote(entry)}</span></span><span class="status-icon">${status}</span>
    </button>`;
  }).join('') + (filtered.length > shown.length ? `<button type="button" class="outline results-more" data-more-results>Mostrar ${Math.min(listStep,filtered.length - shown.length)} más (${filtered.length - shown.length} restantes)</button>` : '')
    : `<div class="empty empty-state">${icon('search')}<p>No hay fichas con estos filtros.</p><p class="empty-hint">${capasVisibles.length
      ? `En el mapa ${capasVisibles.length === 1 ? 'hay 1 punto' : `hay ${capasVisibles.length} puntos`} de «Coleccionables y secretos» que ${capasVisibles.length === 1 ? 'coincide' : 'coinciden'}.`
      : 'Prueba con otra palabra o pulsa «Mostrar todo» en las categorías.'}</p></div>`;
  results.scrollTop = scrollTop;
}

// La lista del panel pinta las fichas por tandas para que 900+ no pesen.
const listStep = 150;
let listLimit = listStep;

function displayCamera() {
  controlCache = undefined;
  labelSizes = undefined;
  const bounds = map.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  const oldX = (camera.width / 2 - camera.x) / camera.z;
  const oldY = (camera.height / 2 - camera.y) / camera.z;
  const ratio = camera.z / camera.base;
  camera.width = bounds.width;
  camera.height = bounds.height;
  camera.base = Math.min(bounds.width / 678, (bounds.height - 10) / 1100);
  if (!ready) {
    ready = true;
    camera.z = camera.base;
    camera.x = camera.width / 2 - worldW * camera.z * .5;
    camera.y = camera.height / 2 - worldH * camera.z * .5;
    draw();
    (window.requestIdleCallback ?? setTimeout)(ensureTerrain);
    return;
  }
  camera.z = ratio * camera.base;
  camera.x = bounds.width / 2 - oldX * camera.z;
  camera.y = bounds.height / 2 - oldY * camera.z;
  limitPan();
  draw();
}

function limitPan() {
  const edge = Math.min(camera.width,camera.height) * .24;
  camera.x = Math.min(camera.width - edge,Math.max(edge - worldW * camera.z,camera.x));
  camera.y = Math.min(camera.height - edge,Math.max(edge - worldH * camera.z,camera.y));
}

function fromWorld(x,y) {
  return [(x - worldLeft) * camera.z + camera.x,(y - worldTop) * camera.z + camera.y];
}

function resetCamera() {
  const z = camera.base;
  flyTo({x:worldLeft + worldW / 2,y:worldTop + worldH / 2,z});
  hidePreview();
}

// Cámara animada. Tres movimientos que se pueden combinar en el mismo bucle de
// requestAnimationFrame: el zoom suave hacia un punto (rueda, botones, doble
// toque), la inercia al soltar un arrastre y el vuelo hasta una ficha. Solo se
// toca `transform`, nunca el diseño, y todo se detiene con «reducir movimiento».
let zoomTarget;
let anchor;
let inertia;
let fly;
// Constante de frenado de la inercia: el recorrido extra es velocidad × tau.
const inertiaTau = 180;
let lastTick;

function stopCamera() {
  cancelAnimationFrame(cameraFrame);
  cameraFrame = undefined;
  zoomTarget = anchor = inertia = fly = undefined;
}

function clampZoom(z) {
  return Math.min(camera.base * maxZoom,Math.max(camera.base * minZoom,z));
}

function applyAnchor(z) {
  camera.z = z;
  camera.x = anchor.sx - anchor.wx * z;
  camera.y = anchor.sy - anchor.wy * z;
  limitPan();
}

function runCamera() {
  if (cameraFrame) return;
  lastTick = performance.now();
  cameraFrame = requestAnimationFrame(tick);
}

function tick(now) {
  const dt = Math.min(48,Math.max(1,now - lastTick));
  lastTick = now;
  let busy = false;
  if (fly) {
    const t = Math.min(1,(now - fly.start) / fly.duration);
    const e = t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
    const z = Math.exp(Math.log(fly.from.z) + (Math.log(fly.to.z) - Math.log(fly.from.z)) * e) * (1 - fly.arc * Math.sin(Math.PI * t));
    const wx = fly.from.x + (fly.to.x - fly.from.x) * e;
    const wy = fly.from.y + (fly.to.y - fly.from.y) * e;
    camera.z = z;
    camera.x = fly.fx - (wx - worldLeft) * z;
    camera.y = fly.fy - (wy - worldTop) * z;
    limitPan();
    if (t < 1) busy = true;
    else fly = undefined;
  }
  if (zoomTarget !== undefined) {
    const k = 1 - Math.exp(-dt / 70);
    const z = Math.exp(Math.log(camera.z) + (Math.log(zoomTarget) - Math.log(camera.z)) * k);
    if (Math.abs(Math.log(zoomTarget / z)) < .003) {
      applyAnchor(zoomTarget);
      zoomTarget = anchor = undefined;
    } else {
      applyAnchor(z);
      busy = true;
    }
  }
  if (inertia) {
    camera.x += inertia.vx * dt;
    camera.y += inertia.vy * dt;
    const decay = Math.exp(-dt / inertiaTau);
    inertia.vx *= decay;
    inertia.vy *= decay;
    limitPan();
    if (Math.hypot(inertia.vx,inertia.vy) < .01) inertia = undefined;
    else busy = true;
  }
  cameraFrame = undefined;
  draw();
  if (busy) {
    cameraFrame = requestAnimationFrame(tick);
    lastTick = now;
  }
}

// Zoom hacia un punto de la pantalla. Las llamadas seguidas (rueda, pellizco
// de trackpad) acumulan el destino y la cámara lo alcanza con suavidad.
function zoom(factor, x = camera.width/2, y = camera.height/2) {
  fly = undefined;
  inertia = undefined;
  const next = clampZoom((zoomTarget ?? camera.z) * factor);
  anchor = {sx:x,sy:y,wx:(x - camera.x) / camera.z,wy:(y - camera.y) / camera.z};
  hidePreview();
  if (reduceMotion.matches) {
    zoomTarget = undefined;
    applyAnchor(next);
    anchor = undefined;
    draw();
    return;
  }
  zoomTarget = next;
  runCamera();
}

// Vuelo a un punto del mundo: en recorridos largos se aleja un poco a mitad de camino.
function flyTo({x,y,z},panelSpace = 0,drop = 0) {
  stopCamera();
  const fx = (camera.width - panelSpace) / 2;
  const fy = camera.height / 2 + drop;
  const from = {x:(fx - camera.x) / camera.z + worldLeft,y:(fy - camera.y) / camera.z + worldTop,z:camera.z};
  const to = {x,y,z:clampZoom(z)};
  const distance = Math.hypot((to.x - from.x) * camera.z,(to.y - from.y) * camera.z);
  if (reduceMotion.matches || !ready) {
    camera.z = to.z;
    camera.x = fx - (to.x - worldLeft) * to.z;
    camera.y = fy - (to.y - worldTop) * to.z;
    limitPan();
    draw();
    return;
  }
  const arc = Math.min(.32,distance / Math.max(camera.width,camera.height) * .22);
  fly = {from,to,fx,fy,arc,start:performance.now(),duration:Math.min(820,380 + distance * .45)};
  runCamera();
}

function centerOn(x,y,nextZoom,panelSpace = 0,drop = 0) {
  flyTo({x,y,z:nextZoom},panelSpace,drop);
}

// Agrupación por rejilla: cada marcador se une a los vecinos que caen a menos de
// `radius` píxeles en pantalla. Es lineal, así que 900+ puntos van fluidos.
// Radio ≥ diámetro del cluster más grande (34–54 px): dos clusters nunca se pisan.
const clusterRadius = 56;
const clusterSize = (count) => Math.round(34 + Math.min(20,Math.log2(count) * 4));
// Con las capas de GTAVIMap hay más de 5.000 puntos y, de cerca, casi todos
// irían sueltos: solo se agrupa lo que cae en la pantalla y media pantalla
// más alrededor. `clusterArea` es esa zona, en
// coordenadas del mapa; al salir de ella, draw() vuelve a agrupar.
let clusterArea;
// Zona visible en coordenadas del mapa, con `margin` pantallas y `pixels` píxeles más alrededor.
function viewArea(margin = 0, pixels = 0) {
  const left = -camera.x / camera.z + worldLeft;
  const top = -camera.y / camera.z + worldTop;
  const width = camera.width / camera.z;
  const height = camera.height / camera.z;
  const extra = pixels / camera.z;
  return {left:left - width * margin - extra,top:top - height * margin - extra,right:left + width * (1 + margin) + extra,bottom:top + height * (1 + margin) + extra};
}
function clusterPoints() {
  const cell = clusterRadius / camera.z;
  const grid = new Map();
  const keyOf = (x,y) => `${Math.floor(x / cell)}:${Math.floor(y / cell)}`;
  clusterArea = viewArea(.5);
  const {left,top,right,bottom} = clusterArea;
  const pool = [];
  for (const list of [filtered,capasVisibles]) for (const entry of list) {
    if (entry.x < left || entry.x > right || entry.y < top || entry.y > bottom) continue;
    pool.push(entry);
    const key = keyOf(entry.x,entry.y);
    if (!grid.has(key)) grid.set(key,[]);
    grid.get(key).push(entry);
  }
  const taken = new Set();
  const next = [];
  for (const entry of pool) {
    if (taken.has(entry)) continue;
    taken.add(entry);
    const nearby = [entry];
    if (entry !== selected && !activeRoute) {
      const cx = Math.floor(entry.x / cell);
      const cy = Math.floor(entry.y / cell);
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
        for (const other of grid.get(`${cx + dx}:${cy + dy}`) ?? []) {
          if (taken.has(other) || other === selected) continue;
          if (Math.hypot(other.x - entry.x,other.y - entry.y) < cell) {
            taken.add(other);
            nearby.push(other);
          }
        }
      }
    }
    next.push(clusterOf(nearby));
  }
  clustered = activeRoute ? next : mergeClusters(next);
}

function clusterOf(nearby) {
  return {
    key:nearby.length === 1 ? nearby[0].id : nearby.map((item) => item.id).sort().join('|'),
    entries:nearby,
    x:nearby.reduce((sum,item) => sum + item.x,0) / nearby.length,
    y:nearby.reduce((sum,item) => sum + item.y,0) / nearby.length
  };
}

// El centro de cada grupo es la media de sus puntos: con las capas, dos grupos
// vecinos pueden acabar casi uno encima del otro. Los que se pisan se funden
// (sin tocar los marcadores sueltos ni la ficha abierta).
function mergeClusters(list) {
  const groupsOnly = list.filter((point) => point.entries.length > 1);
  const rest = list.filter((point) => point.entries.length === 1);
  let merged = true;
  while (merged) {
    merged = false;
    for (let i = 0; i < groupsOnly.length && !merged; i++) for (let j = i + 1; j < groupsOnly.length; j++) {
      const [a,b] = [groupsOnly[i],groupsOnly[j]];
      const limit = (clusterSize(a.entries.length) + clusterSize(b.entries.length)) / 2 * .9;
      if (Math.hypot(a.x - b.x,a.y - b.y) * camera.z >= limit) continue;
      groupsOnly[i] = clusterOf([...a.entries,...b.entries]);
      groupsOnly.splice(j,1);
      merged = true;
      break;
    }
  }
  return [...rest,...groupsOnly];
}

function clusterRing(point) {
  const counts = new Map();
  for (const item of point.entries) {
    const {color} = estilo(item);
    counts.set(color,(counts.get(color) ?? 0) + 1);
  }
  const total = point.entries.length;
  let at = 0;
  const stops = [...counts].sort((a,b) => b[1] - a[1]).map(([color,count]) => {
    const start = at;
    at += count / total * 100;
    return `${color} ${start}% ${at}%`;
  });
  return {ring:`conic-gradient(${stops.join(',')})`,main:[...counts].sort((a,b) => b[1] - a[1])[0][0]};
}

// Solo tienen botón los marcadores que caen en pantalla o a menos de 64 px
// (`markerArea`). Al desplazar el mapa, draw() pide los que entran sin rehacer
// los demás (`incremental`): con las capas de GTAVIMap, de cerca hay cientos de
// grupos en la zona agrupada y crearlos todos se notaba.
let markerArea;
const inArea = (point,area) => point.x >= area.left && point.x <= area.right && point.y >= area.top && point.y <= area.bottom;
function renderMarkers(incremental = false) {
  markerArea = viewArea(0,64);
  const previous = new Map(markerNodes.map((node) => [node.point.key,node]));
  markerNodes = clustered.filter((point) => inArea(point,markerArea) || point.entries.includes(selected)).map((point) => {
    const old = previous.get(point.key);
    previous.delete(point.key);
    if (incremental && old) return old;
    return {button:paintMarker(point,old?.button,!incremental),point};
  });
  previous.forEach(({button}) => button.remove());
  if (!reduceMotion.matches) requestAnimationFrame(() => markerNodes.forEach(({button}) => button.classList.remove('is-new')));
}

function paintMarker(point, reused, animate) {
  const button = reused ?? document.createElement('button');
  const [entry] = point.entries;
  const group = estilo(entry);
  const isCluster = point.entries.length > 1;
  button.type = 'button';
  button.className = `map-point${isCluster ? ' cluster' : entry.gv ? ' dato' : ' pin'}${!isCluster && opened.has(entry.id) ? ' is-visited' : ''}${reused || !animate || reduceMotion.matches ? '' : ' is-new'}`;
  const step = activeRoute && !isCluster ? activeRoute.points.indexOf(entry) + 1 : 0;
  button.setAttribute('aria-label',step ? `Parada ${step}: ${entry.rawTitle ?? entry.title}` : isCluster ? `${point.entries.length} ubicaciones cerca de ${entry.rawTitle ?? entry.title}` :
    entry.gv ? `${entry.rawTitle} · ${entry.capa.rawNombre}${opened.has(entry.id) ? ' · hecho' : ''}` : `${entry.title} · ${unidad(entry)}`);
  if (isCluster) {
    button.removeAttribute('aria-current');
    const {ring,main} = clusterRing(point);
    button.style.setProperty('--accent',main);
    button.style.setProperty('--ring',ring);
    button.style.setProperty('--size',`${clusterSize(point.entries.length)}px`);
  } else {
    button.setAttribute('aria-current',String(entry === selected));
    button.style.setProperty('--accent',group.color);
  }
  const markerContent = isCluster ? String(point.entries.length) : step ? String(step) : `${entry.gv ? 'dato:' : ''}${iconoDe(entry)}`;
  if (button.dataset.content !== markerContent) {
    button.innerHTML = isCluster ? `<span class="cluster-count">${markerContent}</span>` : entry.gv ? icon(iconoDe(entry)) : pinShape + `<span class="pin-glyph">${step ? markerContent : icon(markerContent)}</span>`;
    button.dataset.content = markerContent;
  }
  button.classList.toggle('route-stop-marker',Boolean(step));
  button.classList.toggle('pending-marker',!isCluster && (entry.gv ? entry.pendiente : !evidenceMatches(entry,'confirmed')));
  button.onpointerenter = (event) => { if (event.pointerType === 'mouse') showPreview(point); };
  button.onpointerleave = hidePreview;
  button.onfocus = () => showPreview(point);
  button.onblur = hidePreview;
  button.onclick = () => {
    hidePreview();
    if (!isCluster) {
      selectEntry(entry,button,false);
    } else {
      const nextZoom = clampZoom(camera.z * 2.2);
      const spread = Math.max(...point.entries.map((item) => Math.hypot(item.x - point.x,item.y - point.y)));
      if (spread * camera.base * maxZoom < 14 || camera.z >= camera.base * maxZoom * .95) showCluster(point,button);
      else flyTo({x:point.x,y:point.y,z:Math.max(nextZoom,Math.min(camera.base * maxZoom,clusterRadius / Math.max(spread,1) * 1.4))});
    }
  };
  if (!button.parentNode) markers.append(button);
  return button;
}

// Rótulos: regionLabels sobre la cartografía SVG propia; con el mapa del juego,
// rotulosMapa por niveles (no trae nombres); con el póster de reserva, ninguno
// (ya los trae). renderLabels() los cambia según el mapa que se ve.
let labelPoints = regionLabels;
let labelsTiles = false;
const pinShape = '<svg class="pin-shape" viewBox="0 0 30 38" aria-hidden="true"><path d="M15 36.5S2.5 23.2 2.5 14a12.5 12.5 0 0 1 25 0c0 9.2-12.5 22.5-12.5 22.5Z"/></svg>';
world.innerHTML = leonidaSvg({id:'atlas-base',layers:'base'}) + leonidaSvg({id:'atlas-mapa',layers:'top'});
let medios = null;
// Mapa oficial de Rockstar en teselas (mapa-oficial.js): undefined mientras se
// lee medios/mapa.json y null si no existe o no es válido (cartografía propia).
let mapaOficial;
let teselas;

// Relieve rasterizado una vez por paleta: el zoom solo escala un mapa de bits.
// Con el mapa oficial no hace falta.
const terrains = new Map();
async function ensureTerrain() {
  if (!ready || mapaOficial !== null) return;
  const palette = night ? 'noche' : 'clara';
  if (!terrains.has(palette)) terrains.set(palette,rasterTerrain(palette,matchMedia('(pointer: coarse)').matches ? 1.75 : 2.5));
  const canvas = await terrains.get(palette);
  if (!canvas || (night ? 'noche' : 'clara') !== palette || mapaOficial) return;
  world.querySelector('.map-terrain')?.remove();
  world.querySelector('.layers-base').after(canvas);
  world.classList.add('terrain-ready');
}
let labels = [];
// Tamaño de cada rótulo en pantalla y franja libre del mapa (entre la barra de
// botones de arriba y los créditos de abajo, que en el móvil van sobre la hoja
// del panel): se mide una vez (no depende del zoom) y otra vez si cambia el
// tamaño del mapa o la hoja (displayCamera, updateSheet).
// modo: «propio» (SVG, regionLabels), «juego» (teselas del juego, rotulosMapa)
// o «poster» (el póster de reserva ya trae sus nombres: sin rótulos ni botón).
let labelMode;
function renderLabels(modo) {
  labelMode = modo;
  labelsTiles = modo === 'juego';
  labelPoints = modo === 'juego' ? Object.entries(rotulosMapa).flatMap(([nivel,lista]) => lista.map(([texto,x,y,principal]) => [texto,x,y,nivel,principal])) : modo === 'propio' ? regionLabels : [];
  el('#labels-toggle').hidden = modo === 'poster';
  // «Condado de …» (condados y subregiones) se parte en dos líneas en pantallas
  // estrechas (style.css, .corte).
  el('#map-labels').innerHTML = labelPoints.map(([label,,,nivel]) => `<span class="map-label${nivel ? ' ' + nivel : ''}">${nivel === 'condado' || nivel === 'zona' ? label.replace(/^(condado de) /i,'$1 <br class="corte">') : label}</span>`).join('');
  labels = [...el('#map-labels').children];
  labelSizes = undefined;
  labelOrder = undefined;
}
renderLabels('propio');
function measureLabels() {
  if (labelSizes !== undefined || !labelsTiles) return labelSizes;
  const sizes = labels.map((label) => [label.offsetWidth,label.offsetHeight]);
  // Ocultos (mapa sin dibujar o fuentes sin cargar): se vuelve a intentar.
  if (!sizes.every(([w]) => w > 0)) return null;
  const frame = map.getBoundingClientRect();
  const toolbar = el('.map-toolbar')?.getBoundingClientRect();
  const credits = el('.map-credits')?.getBoundingClientRect();
  // La brújula de la esquina: ningún rótulo se pinta debajo.
  const compass = el('.compass')?.getBoundingClientRect();
  return labelSizes = {
    sizes,
    top:Math.max(8,toolbar?.height ? toolbar.bottom - frame.top + 4 : 57),
    bottom:Math.min(camera.height - 4,credits?.height ? credits.top - frame.top - 2 : camera.height - 26),
    brujula:compass?.width ? {left:compass.left - frame.left,right:compass.right - frame.left,top:compass.top - frame.top,bottom:compass.bottom - frame.top} : null
  };
}
// Tramos de zoom de cada nivel (zoom relativo al inicial, 1 = 100 %), como en
// el mapa del juego: los condados se ven al zoom inicial y se van al acercar;
// las ciudades y las subregiones («zona») llegan con el primer «Acercar»
// (× 1,6) y las subregiones se van al acercar más; los barrios, islas y lugares
// y las bahías, lagos y ríos («aguas»), solo de cerca, y el océano y el golfo
// («agua») se quedan hasta que se acerca mucho. Si dos rótulos se tocan, se
// oculta el de nivel más bajo (orden: condado, ciudad, zona, agua, lugar,
// aguas), y ninguno se pinta bajo los botones de zoom o la brújula ni fuera de
// la franja libre. Dentro de cada nivel manda el orden de mapa.js (los lugares van por
// importancia: primero los grandes sitios y al final las islas y los cayos), y
// los lugares marcados «principal» (el aeropuerto, la base aérea y el centro)
// van por delante de las ciudades. Los condados son zonas: se desplazan un
// poco para caber en pantalla o no quedar bajo los botones.
const tramosRotulo = {condado:[0,1.5],zona:[1.5,3.2],ciudad:[1.3,Infinity],agua:[0,2.6],lugar:[2.3,Infinity],aguas:[2.3,Infinity]};
const prioridadRotulo = {condado:0,principal:.5,ciudad:1,zona:2,agua:3,lugar:4,aguas:5};
const prioridadDe = ([,,,nivel,principal]) => prioridadRotulo[principal ?? nivel];
function placeLabels(medidas, controls) {
  labelOrder ??= labels.map((label,i) => i).sort((a,b) => prioridadDe(labelPoints[a]) - prioridadDe(labelPoints[b]) || a - b);
  const ratio = camera.z / camera.base;
  // Cajas reservadas: los botones de zoom y la brújula.
  const placed = [controls,medidas?.brujula].filter(Boolean);
  const pad = 3;
  for (const i of labelOrder) {
    const [,x,y,nivel] = labelPoints[i];
    let [px,py] = fromWorld(x,y);
    const [w,h] = medidas ? medidas.sizes[i] : [0,0];
    const [min,max] = tramosRotulo[nivel];
    let visible = Boolean(medidas) && ratio >= min && ratio < max && py - h / 2 >= medidas.top && py + h / 2 <= medidas.bottom;
    if (visible && nivel === 'condado') {
      const half = w / 2 + pad;
      const besideControls = controls && py + h / 2 + pad > controls.top && py - h / 2 - pad < controls.bottom && px + half > controls.left;
      const right = besideControls ? Math.min(controls.left,camera.width - 6) : camera.width - 6;
      const shifted = Math.max(6 + half,Math.min(right - half,px));
      if (Math.abs(shifted - px) <= w * .6) px = shifted;
    }
    const box = {left:px - w / 2 - pad,right:px + w / 2 + pad,top:py - h / 2 - pad,bottom:py + h / 2 + pad};
    visible &&= box.left >= 0 && box.right <= camera.width
      && !placed.some((other) => box.left < other.right && box.right > other.left && box.top < other.bottom && box.bottom > other.top);
    if (visible) placed.push(box);
    labels[i].style.translate = `${px.toFixed(1)}px ${py.toFixed(1)}px`;
    labels[i].classList.toggle('is-faded',!visible);
  }
}

// Alto de los créditos del mapa (una o dos líneas según el ancho y el mapa):
// en el móvil, los botones del mapa y la ficha abierta se colocan encima.
const mapCredits = el('.map-credits');
new ResizeObserver(() => {
  map.style.setProperty('--creditos-alto',`${Math.ceil(mapCredits.offsetHeight)}px`);
  controlCache = undefined;
  labelSizes = undefined;
}).observe(mapCredits);

// Caja de .control-stack relativa al mapa, con margen de medio marcador.
const controlStack = el('.control-stack');
// Se guarda hasta que cambia el tamaño del mapa o la hoja del panel (displayCamera,
// updateSheet): leerla en cada fotograma obligaba a recalcular los estilos de
// todos los marcadores recién movidos.
function controlBox() {
  if (controlCache !== undefined) return controlCache;
  if (!controlStack || controlStack.offsetParent === null) return null;
  const box = controlStack.getBoundingClientRect();
  const frame = map.getBoundingClientRect();
  if (!box.width) return null;
  const pad = 16;
  return controlCache = {left:box.left - frame.left - pad,right:box.right - frame.left + pad,top:box.top - frame.top - pad,bottom:box.bottom - frame.top + pad};
}

// Nivel de agrupación: cambia cada ~26 % de zoom, no en cada fotograma.
const clusterLevel = () => Math.round(Math.log2(camera.z / camera.base) * 3);

function draw() {
  if (!ready) return;
  // Se lee antes de escribir nada: así no obliga a recalcular el diseño a mitad de fotograma.
  const controls = controlBox();
  const sizes = measureLabels();
  world.style.transform = `translate3d(${camera.x}px,${camera.y}px,0) scale(${camera.z})`;
  teselas?.actualizar(camera);
  if (activeRoute) {
    routeLine.setAttribute('points',activeRoute.points.filter(contentVisible).map((point) => fromWorld(point.x,point.y).join(',')).join(' '));
  }
  const ratio = camera.z/camera.base;
  const level = clusterLevel();
  const view = viewArea();
  const inside = (area) => area && view.left >= area.left && view.top >= area.top && view.right <= area.right && view.bottom <= area.bottom;
  if (level !== clusterZoom || !inside(clusterArea)) {
    clusterZoom = level;
    clusterPoints();
    renderMarkers();
  } else if (!inside(markerArea)) renderMarkers(true);
  // Los marcadores que caerían bajo los botones de zoom no se dibujan.
  for (const {button,point} of markerNodes) {
    const [x,y] = fromWorld(point.x,point.y);
    const underControls = controls && !point.entries.includes(selected) && x > controls.left && x < controls.right && y > controls.top && y < controls.bottom;
    const outside = underControls || x < -40 || y < -40 || x > camera.width + 40 || y > camera.height + 40;
    if (button.hidden !== outside) button.hidden = outside;
    if (!outside) button.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
  }
  if (labelsTiles) {
    if (rotulos) placeLabels(sizes,controls);
  } else labelPoints.forEach(([,x,y],i) => {
    const [px,py] = fromWorld(x,y);
    labels[i].style.translate = `${px.toFixed(1)}px ${py.toFixed(1)}px`;
    labels[i].classList.toggle('is-faded',ratio > 2.2 || px < 50 || py < 57 || px > camera.width - 50 || py > camera.height - 26);
  });
  map.style.setProperty('--zoom',ratio.toFixed(3));
  el('#zoom-in').disabled = ratio >= maxZoom - .001;
  el('#zoom-out').disabled = ratio <= minZoom + .001;
  el('#scale').textContent = `${Math.round(ratio*100)} % · Arrastra para explorar`;
  if (previewAt) positionPreview();
  positionDetail();
}

function positionPreview() {
  const point = previewAt;
  const [x,y] = fromWorld(previewAt.x,previewAt.y);
  const width = preview.offsetWidth;
  const height = preview.offsetHeight;
  preview.style.left = `${Math.max(7,Math.min(camera.width - width - 7,x-width/2))}px`;
  const lift = point.entries.length > 1 ? 20 : 44;
  preview.style.top = `${y-height-lift > 8 ? y-height-lift : y+16}px`;
}

function hidePreview() {
  preview.hidden = true;
  previewAt = undefined;
}

function showPreview(point) {
  if (map.classList.contains('dragging')) return;
  const [entry] = point.entries;
  previewAt = point;
  preview.innerHTML = point.entries.length === 1 && entry.gv ?
    `<strong>${entry.title}</strong><small>${entry.capa.nombre} · ${entry.capa.grupo.nombre}<br>${confianzaPunto(entry)[1]}${entry.porConfirmar ? ' · Capítulo por confirmar' : ''}${contentNote(entry)}${opened.has(entry.id) ? ' · Hecho' : ''}</small>` :
    point.entries.length === 1 ?
    `<strong>${entry.title}</strong><small>${unidad(entry)} · ${entry.region}<br>${trustLabels[entry.trust][0]} · ${referenceText(entry)}${contentNote(entry)}</small>` :
    `<strong>${point.entries.length} ubicaciones</strong><small>${point.entries.slice(0,3).map((item) => item.title).join(' · ')}${point.entries.length > 3 ? '…' : ''}</small>`;
  preview.hidden = false;
  positionPreview();
}

// Confianza de un punto de capa: «Probable» (dos fuentes o más contando
// GTAVIMap, como el catálogo) o «Pendiente de verificación · 1 fuente». Con una
// sola fuente en su capa nunca sale como «Probable», diga lo que diga el archivo.
function confianzaPunto(punto) {
  return punto.pendiente || punto.capa.fuentes.length < 2
    ? ['single','Pendiente de verificación · 1 fuente','Falta una segunda fuente seria que lo confirme o comprobarlo en el juego.']
    : ['reported',`Probable · ${punto.capa.fuentes.length} fuentes`,'Dos o más fuentes coinciden. No es un dato oficial.'];
}

function fuenteCapa(clave) {
  const [text,href] = capasDatos.fuentes[clave];
  if (!href) return `<span class="source">${text}</span>`;
  return `<a class="source" href="${href}" target="_blank" rel="noopener">${text} ${icon('external')}</a>`;
}

const creditoDatosMarkup = () => `<a class="data-source" href="${enlaceDatos}" target="_blank" rel="noopener">${creditoDatos} ${icon('external')}</a>`;

// Ficha de un punto de capa: qué es, cómo se consigue, su estado y sus fuentes.
// Una capa «pendiente · 1 fuente» lista solo la que cuenta; las demás que cita la
// clasificación van aparte, como «Referencia general» (importar-gtavimap.mjs).
// Se marca como hecho (el progreso es el de «Mi partida»); no se guarda ni va a rutas.
function renderPunto(punto) {
  const {capa} = punto;
  const hecho = opened.has(punto.id);
  const [trust,label,explanation] = confianzaPunto(punto);
  detail.classList.remove('has-cover');
  detail.style.setProperty('--accent',capa.grupo.color);
  detail.innerHTML = `<div class="detail-head"><span class="detail-icon">${icon(capa.icono)}</span><div><div class="detail-type">${capa.grupo.nombre} · ${capa.nombre}</div><h3>${punto.title}</h3>
    <div class="detail-area">Posición de GTAVIMap</div></div>
    <button class="icon-button" type="button" data-action="close" aria-label="Cerrar punto">${icon('x')}</button></div>
    <div class="evidence-line"><span class="trust-badge" data-trust="${trust}" title="${explanation}">${label}</span>${punto.porConfirmar ? '<span class="content-badge" data-content="chapter">Capítulo por confirmar</span>' : ''}${contentBadges(punto)}${punto.oculto ? '<span class="content-badge">Oculto en GTAVIMap</span>' : ''}</div>
    <p class="detail-copy">${punto.texto ? punto.texto + ' ' : ''}${capa.que}</p>
    <p class="detail-copy"><strong>Cómo:</strong> ${capa.como}</p>${capa.nota ? `<p class="detail-copy capa-nota">${capa.nota}</p>` : ''}
    <button type="button" class="found-button" data-action="visit" aria-pressed="${hecho}">${icon('check')} ${hecho ? 'Hecho' : 'Marcar como hecho'}</button>
    <div class="detail-sources"><span>Fuentes</span><div class="entry-sources">${capa.fuentes.map(fuenteCapa).join('')}</div></div>${capa.referencias?.length ? `
    <div class="detail-sources referencias"><span>Referencia general</span><div class="entry-sources">${capa.referencias.map(fuenteCapa).join('')}</div></div>` : ''}
    <p class="source-date">${creditoDatosMarkup()} · Textos propios del Atlas</p>`;
  detail.hidden = false;
  positionDetail();
}

function sourceLink(source) {
  const [text,href] = sources[source];
  // Medios citados sin dirección pública: se nombran junto a la fuente enlazada.
  if (!href) return `<span class="source">${text}</span>`;
  return `<a class="source" href="${href}" target="_blank" rel="noopener">${text} ${icon('external')}</a>`;
}

function referenceText(entry) {
  if (entry.mapped) return 'Rotulado en el mapa oficial';
  if (entry.type === 'community') return 'Punto propuesto';
  return entry.approx ? 'Zona aproximada' : 'Referencia regional';
}

function evidenceBadge(entry) {
  const [label, explanation] = trustLabels[entry.trust];
  return `<span class="trust-badge" data-trust="${entry.trust}" title="${explanation}">${label}</span>`;
}

function relatedMarkup(entry) {
  const related = (entry.related ?? []).map((id) => index.get(id)).filter((item) => item && contentVisible(item));
  if (!related.length) return '';
  return `<div class="related-entries"><h4>Fichas relacionadas</h4><div>${related.map((item) =>
    `<button type="button" class="minor" data-point="${item.id}">${icon(groups[item.type].icon)} ${item.title}</button>`).join('')}</div></div>`;
}

function sourcesMarkup(entry) {
  return `<div class="entry-sources">${[entry.source,...(entry.evidence ?? [])].map(sourceLink).join('')}</div>`;
}

function showCluster(point,trigger) {
  detailAt = {x:point.x,y:point.y,cluster:true};
  if (mobileLayout.matches) setSheet('peek');
  selected = undefined;
  selectedCluster = point.entries;
  focusedFrom = trigger;
  renderDetail();
  detail.scrollTop = 0;
  renderList();
  detail.focus({preventScroll:true});
}

function codeMarkup(entry, mode) {
  if (entry.trust === 'disputed') return '<p class="code-review">Combinación pendiente de confirmar para este local.</p>';
  if (!entry.code) return '';
  if (entry.code === 'Variable') return '<div class="code-wrap"><span>Combinación</span><strong>Variable</strong></div>';
  if (safeMode && (mode === 'guide' || !showCode)) {
    const reveal = mode === 'guide' ? '' : '<button class="quiet" data-action="code" type="button">Mostrar código</button>';
    return `<div class="code-wrap"><span>Código oculto</span>${reveal}</div>`;
  }
  const copy = mode === 'detail' ? '<button class="quiet" type="button" data-action="copy-code">Copiar</button>' : '';
  const hide = mode === 'detail' && safeMode ? '<button class="quiet" type="button" data-action="code">Ocultar</button>' : '';
  return `<div class="code-wrap"><span>${entry.codeLabel ?? 'Combinación'}</span><strong class="code">${entry.code}</strong>${copy}${hide}</div>`;
}

function renderDetail() {
  if (selectedCluster) {
    detail.classList.remove('has-cover');
    detail.style.setProperty('--accent','#65efda');
    detail.innerHTML = `<div class="detail-head"><div><div class="detail-type">Marcadores próximos</div><h3>${selectedCluster.length} fichas en esta zona</h3></div>
      <button class="icon-button" type="button" data-action="close" aria-label="Cerrar marcadores próximos">${icon('x')}</button></div>
      <div class="cluster-entries">${selectedCluster.map((entry) => `<button type="button" class="minor" data-action="cluster-entry" data-id="${entry.id}">${icon(entry.gv ? entry.capa.icono : groups[entry.type].icon)} ${entry.title}</button>`).join('')}</div>`;
    detail.hidden = false;
    positionDetail();
    return;
  }
  if (!selected) {
    detail.hidden = true;
    return;
  }
  if (selected.gv) {
    renderPunto(selected);
    return;
  }
  const group = groups[selected.type];
  const saved = bookmarked.has(selected.id);
  const visited = opened.has(selected.id);
  const kind = `${unidad(selected)}${selected.subtype && selected.subtype !== unidad(selected) ? ' · ' + selected.subtype : ''}${chapterText(selected)}`;
  detail.style.setProperty('--accent',group.color);
  const cover = selected.type === 'place' ? medios?.fondo(selected.region) : null;
  // La foto de cabecera se conserva al rehacer la ficha (guardar, encontrado…)
  // para que no vuelva a negro ni repita el fundido.
  const previous = detail.querySelector('.detail-cover');
  const kept = cover && previous?.querySelector('img')?.getAttribute('src') === cover.src[800] ? previous : null;
  detail.classList.toggle('has-cover',Boolean(cover));
  detail.innerHTML = `${cover && !kept ? foto(cover,{sizes:'340px',className:'detail-cover',alt:''}) : ''}<div class="detail-head"><span class="detail-icon">${icon(group.icon)}</span><div><div class="detail-type">${kind}</div><h3>${selected.title}</h3>
    <div class="detail-area">${selected.region} · ${referenceText(selected)}</div></div>
    <button class="icon-button" type="button" data-action="close" aria-label="Cerrar ficha">${icon('x')}</button></div>
    <div class="evidence-line">${evidenceBadge(selected)}${contentBadges(selected)}</div>
    <p class="detail-copy">${selected.body}</p>${codeMarkup(selected,'detail')}
    <button type="button" class="found-button" data-action="visit" aria-pressed="${visited}">${icon('check')} ${visited ? 'Encontrado' : 'Marcar como encontrado'}</button>
    <div class="detail-actions">
      <button type="button" class="minor" data-action="save" aria-pressed="${saved}">${icon('bookmark')} ${saved ? 'Guardado' : 'Guardar'}</button>
      <button type="button" class="minor" data-action="route">${icon('route')} Añadir a ruta</button>
      <button type="button" class="minor" data-action="share">${icon('link')} Enlace</button>
      ${comunidad ? `<button type="button" class="minor" data-action="correction">${icon('flag')} Sugerir corrección</button>` : ''}
    </div>${relatedMarkup(selected)}<div class="detail-sources"><span>Fuente</span>${sourcesMarkup(selected)}</div>
    ${selected.reviewedAt ? `<p class="source-date">Revisión editorial · ${selected.reviewedAt}</p>` : ''}${selected.posicionGtavimap ? `<p class="source-date">Posición: ${creditoDatosMarkup()}</p>` : ''}`;
  if (kept) detail.prepend(kept);
  else marcarCargadas(detail);
  detail.hidden = false;
  positionDetail();
}

// Ficha emergente: en escritorio se ancla sobre el pin; en móvil es una tarjeta inferior.
function positionDetail() {
  if (detail.hidden || !detailAt) return;
  if (mobileLayout.matches || !camera.width) {
    detail.style.left = detail.style.top = '';
    detail.removeAttribute('data-placement');
    return;
  }
  const [x,y] = fromWorld(detailAt.x,detailAt.y);
  const lift = detailAt.cluster ? 22 : 44;
  const width = detail.offsetWidth;
  const height = detail.offsetHeight;
  // Abajo quedan libres los créditos («Datos: GTAVIMap» y, con teselas, el del mapa).
  const bottom = camera.height - 26;
  let left = Math.max(10,Math.min(camera.width - width - 10,x - width / 2));
  let top;
  let placement = 'top';
  if (y - lift - height >= 10) top = y - lift - height;
  else if (y + 14 + height <= bottom) {
    top = y + 14;
    placement = 'bottom';
  } else {
    placement = 'side';
    top = Math.max(10,Math.min(bottom - height,y - height / 2 - 18));
    left = x + 26 + width <= camera.width - 10 ? x + 26 : Math.max(10,x - width - 26);
  }
  detail.style.left = `${left}px`;
  detail.style.top = `${top}px`;
  detail.dataset.placement = placement;
  detail.style.setProperty('--arrow-x',`${Math.max(18,Math.min(width - 18,x - left))}px`);
}

function closeDetail(restore) {
  selected = undefined;
  selectedCluster = undefined;
  showCode = false;
  renderDetail();
  renderList();
  clusterZoom = undefined;
  draw();
  if (restore) {
    const replacement = focusedFrom?.matches('.result') ? results.querySelector(`[data-id="${focusedFrom.dataset.id}"]`) : null;
    if (replacement) replacement.focus({preventScroll:true});
    else if (focusedFrom?.isConnected) focusedFrom.focus({preventScroll:true});
    else map.focus({preventScroll:true});
  }
  focusedFrom = undefined;
}

function selectEntry(entry, trigger, center = true) {
  selectedCluster = undefined;
  selected = entry;
  detailAt = {x:entry.x,y:entry.y};
  if (mobileLayout.matches) setSheet('peek');
  focusedFrom = trigger;
  showCode = false;
  hidePreview();
  renderDetail();
  detail.scrollTop = 0;
  renderList();
  clusterZoom = undefined;
  draw();
  if (center) centerOn(entry.x,entry.y,Math.max(camera.z,camera.base*2.05),0,mobileLayout.matches ? -camera.height * .2 : camera.height * .2);
  detail.focus({preventScroll:true});
}

function resetMapFilters() {
  for (const type of Object.keys(groups)) active.add(type);
  onlySaved = false;
  onlyUnvisited = false;
  officialOnly.checked = false;
  mapEvidence.value = '';
  input.value = '';
  region.value = '';
}

const viewFor = (hash) => ['', '#', '#inicio'].includes(hash) ? 'home' : hash === '#explorar' ? 'map' : 'page';
const pagesWithAllEntries = new Set(['regiones','rutas','guias','mi-partida','armas','vehiculos']);
const pageFor = (hash) => hash.startsWith('#region-') ? 'regiones' : hash.slice(1) || 'inicio';

// Cambio de vista. Con `animate` usa la View Transitions API si el navegador la
// tiene (el cambio se aplica un fotograma después); si no, o desde código que
// necesita la vista ya puesta (abrir el mapa y centrarlo), se aplica al momento
// con una entrada en CSS. «Reducir movimiento» quita las dos animaciones.
function setView(view, animate = false) {
  const root = document.documentElement;
  const page = pageFor(location.hash);
  if (root.dataset.view === view && root.dataset.page === page) return false;
  const apply = () => {
    root.dataset.view = view;
    root.dataset.page = page;
    scrollTo({top:0,behavior:'instant'});
    if (view === 'map') {
      // La hoja inferior se mide con el mapa ya visible (oculto mide 0 y taparía el mapa).
      updateSheet();
      displayCamera();
    }
    // Las vistas que cuentan o enseñan fichas necesitan la ronda 3 y las del
    // catálogo (bajo demanda). En una microtarea: setView corre también al
    // arrancar, antes de declarar mergeCatalog.
    if (view === 'map' || pagesWithAllEntries.has(page)) queueMicrotask(() => mergeCatalog());
    if (view === 'map') queueMicrotask(() => cargarCapasMapa());
    dispatchEvent(new CustomEvent('atlas:view',{detail:view}));
  };
  if (animate && document.startViewTransition && !reduceMotion.matches && document.visibilityState === 'visible') {
    document.startViewTransition(apply);
  } else {
    apply();
    if (!reduceMotion.matches) {
      const shown = view === 'map' ? el('#explorar') : document.getElementById(page);
      shown?.classList.remove('view-enter');
      void shown?.offsetWidth;
      shown?.classList.add('view-enter');
    }
  }
  return true;
}

// Abre el mapa a pantalla completa y deja la cámara lista antes de centrar nada.
function scrollToMap() {
  if (location.hash !== '#explorar') history.pushState(null,'','#explorar');
  setView('map');
  updateNavigation();
  displayCamera();
}

function openOnMap(id,trigger,scroll = true) {
  const entry = index.get(id);
  if (!entry || !contentVisible(entry)) return;
  if (activeRoute && !activeRoute.stops.includes(id)) activeRoute = undefined;
  if (scroll) scrollToMap();
  resetMapFilters();
  refresh();
  selectEntry(entry,trigger);
}

async function shareEntry(entry) {
  const link = new URL('/',location.origin);
  link.searchParams.set('p',entry.id);
  if ((mobileLayout.matches || matchMedia('(display-mode: standalone)').matches) && navigator.share) {
    try {
      await navigator.share({title:entry.title,url:link.href});
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(link.href);
    toast(comunidad ? 'Enlace copiado. Requiere acceso al atlas privado.' : 'Enlace copiado.');
  } catch {
    if (selected !== entry) return;
    const share = document.createElement('input');
    share.type = 'url';
    share.value = link.href;
    share.readOnly = true;
    share.setAttribute('aria-label','Enlace de la ubicación');
    share.className = 'share-url';
    const old = detail.querySelector('.share-url');
    if (old) old.remove();
    detail.append(share);
    share.select();
  }
}

function renderGuide() {
  if (!guide) return;
  const group = groups[guide];
  const directory = el('#guide-directory');
  const [label,href] = directories[guide];
  directory.hidden = false;
  directory.href = href;
  directory.innerHTML = icon('external') + label;
  el('#code-filter').hidden = guide !== 'safe';
  el('#db-title').textContent = featuredGuides.find(([type]) => type === guide)?.[1] ?? group.label;
  el('#db-copy').textContent = group.description;
  const search = el('#guide-search').value;
  const codeType = el('#code-type').value;
  const subtype = guideSubtype.value;
  const trust = guideEvidence.value;
  const available = entries.filter((entry) => (
    entry.type === guide && contentVisible(entry) && evidenceMatches(entry,trust) &&
    (guide !== 'safe' || !codeType || (codeType === 'disputed' ? entry.trust === 'disputed' :
      codeType === 'variable' ? entry.code === 'Variable' : Boolean(entry.code && entry.code !== 'Variable'))) &&
    (!subtype || entry.subtype === subtype) &&
    matching(entry,search)
  ));
  el('#db-results').innerHTML = available.length ? available.map((entry) => `<article class="db-result" style="--accent:${group.color}">
    <div class="evidence-line">${evidenceBadge(entry)}<span>${referenceText(entry)}</span></div>
    <div class="entry-flags">${entry.region} · ${entry.subtype ?? group.one}${chapterText(entry)}${contentNote(entry)}</div>
    <h4>${entry.title}</h4><p>${entry.body}</p>${codeMarkup(entry,'guide')}
    ${sourcesMarkup(entry)}<button type="button" class="minor" data-action="open" data-id="${entry.id}">${icon('pin')} Ver en el mapa</button></article>`).join('') :
    '<p class="empty">No hay fichas que coincidan con tu búsqueda.</p>';
}

function changeSpoilers(value, trigger = el('#spoiler')) {
  safeMode = value;
  showCode = false;
  write('hideSpoilers',safeMode);
  markControls();
  contentChanged(trigger);
}

function changeAdult(value, trigger) {
  if (value && !adultConfirmed) {
    adultTrigger = trigger;
    markControls();
    el('#adult-dialog').showModal();
    return;
  }
  adultMode = value;
  write('adult',adultMode);
  markControls();
  contentChanged(trigger);
}

// Recuentos, listas y fichas tras cambiar «Sin spoilers» o «+18».
function contentChanged(trigger) {
  refresh();
  renderDetail();
  renderGuide();
  updateContentCounts();
  catalogos?.contenidoCambiado();
  communityApp?.render();
  // Lo que abría un enlace compartido y estaba oculto se abre en cuanto se
  // puede ver; si aún falta un interruptor, se dice cuál.
  const pending = pendingSharedId && index.get(pendingSharedId);
  const [vista,item] = (!pending && pendingSharedId && elementos.get(pendingSharedId)) || [];
  if (pending && contentVisible(pending)) {
    pendingSharedId = undefined;
    openOnMap(pending.id,trigger);
  } else if (item && itemVisible(item)) {
    pendingSharedId = undefined;
    catalogos.abrir(vista,item.id,item.nombre);
  } else if (pending) toast(avisoOculto(pending));
  else if (item) toast(avisoOculto(item,vista));
}

// Por qué no se ve lo que abre un enlace compartido: «+18», spoilers o las dos.
function avisoOculto(cosa, vista) {
  const [quien,la,donde] = vista === 'armas' ? ['Esta arma','la',''] : vista === 'vehiculos' ? ['Este vehículo','lo',''] : ['La ubicación','la',' en el mapa'];
  const adulto = cosa.adulto && !adultMode;
  const spoilers = safeMode && (cosa.spoiler || (cosa.capitulo ?? 1) > 1);
  if (adulto && spoilers) return `${quien} es +18 y tiene spoilers. Activa «+18» y los spoilers${donde} para ver${la}.`;
  return adulto ? `${quien} es +18. Activa «+18»${donde} para ver${la}.` : `${quien} incluye spoilers. Actívalos${donde} para ver${la}.`;
}

function toggleExpand() {
  const atlas = el('#explorar');
  const button = el('#expand-map');
  const expanded = atlas.classList.toggle('expanded');
  document.body.classList.toggle('map-expanded',expanded);
  const label = expanded ? 'Salir de mapa ampliado' : 'Ampliar mapa';
  button.setAttribute('aria-pressed',String(expanded));
  button.title = label;
  button.setAttribute('aria-label',label);
  button.innerHTML = icon(expanded ? 'shrink' : 'expand');
}

// Arrastre con inercia, pellizco que acerca hacia los dedos, doble toque y rueda.
let samples = [];
let dragStart;
let lastTap;
let pinch;
// Sobre un marcador el arrastre espera a que el puntero se mueva más de 6 px:
// así un toque sigue abriendo la ficha y un arrastre no la abre.
let pendingDrag;
let swallowClick = false;
const dragSlop = 6;
const mapInputs = {
  pointerdown(event) {
    if (event.button > 0) return;
    const onMarker = event.target.closest('.map-point');
    if (!onMarker && event.target.closest('button,a,input,.map-ui')) return;
    swallowClick = false;
    stopCamera();
    if (!onMarker) hidePreview();
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    drag = dragStart = {x:event.clientX,y:event.clientY};
    samples = [{x:event.clientX,y:event.clientY,t:event.timeStamp}];
    pinch = undefined;
    if (onMarker && pointers.size === 1) {
      pendingDrag = {id:event.pointerId,x:event.clientX,y:event.clientY};
      return;
    }
    pendingDrag = undefined;
    map.setPointerCapture(event.pointerId);
    map.classList.add('dragging');
  },
  pointermove(event) {
    if (!pointers.has(event.pointerId)) return;
    if (pendingDrag?.id === event.pointerId) {
      if (Math.hypot(event.clientX - pendingDrag.x,event.clientY - pendingDrag.y) <= dragSlop) return;
      pendingDrag = undefined;
      swallowClick = true;
      hidePreview();
      map.setPointerCapture(event.pointerId);
      map.classList.add('dragging');
    }
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    if (pointers.size >= 2) {
      const [a,b] = [...pointers.values()];
      const bounds = map.getBoundingClientRect();
      const mid = {x:(a.x + b.x) / 2 - bounds.left,y:(a.y + b.y) / 2 - bounds.top};
      const distance = Math.hypot(a.x - b.x,a.y - b.y);
      if (pinch && distance > 1) {
        const next = clampZoom(camera.z * distance / pinch.distance);
        const ratio = next / camera.z;
        camera.x = mid.x - (pinch.mid.x - camera.x) * ratio;
        camera.y = mid.y - (pinch.mid.y - camera.y) * ratio;
        camera.z = next;
        limitPan();
        draw();
      }
      pinch = {mid,distance};
      samples = [];
      return;
    }
    if (drag) {
      camera.x += event.clientX - drag.x;
      camera.y += event.clientY - drag.y;
      drag = {x:event.clientX,y:event.clientY};
      samples.push({x:event.clientX,y:event.clientY,t:event.timeStamp});
      if (samples.length > 6) samples.shift();
      limitPan();
      draw();
    }
  }
};

for (const [name,handler] of Object.entries(mapInputs)) map.addEventListener(name,handler);
// Un arrastre que empezó sobre un marcador no lo abre al soltar.
map.addEventListener('click',(event) => {
  if (!swallowClick) return;
  swallowClick = false;
  event.preventDefault();
  event.stopPropagation();
},true);
for (const name of ['pointerup','pointercancel','lostpointercapture']) map.addEventListener(name,(event) => {
  if (!pointers.has(event.pointerId)) return;
  const wasPinch = pointers.size > 1 || pinch;
  const wasPending = pendingDrag?.id === event.pointerId;
  pendingDrag = undefined;
  pointers.delete(event.pointerId);
  if (pointers.size) {
    drag = [...pointers.values()][0];
    pinch = undefined;
    return;
  }
  drag = undefined;
  map.classList.remove('dragging');
  if (name !== 'pointerup' || wasPinch || wasPending) return;
  // Inercia suave: velocidad media de los últimos 100 ms, con un recorrido
  // extra de como mucho el 40 % de lo arrastrado (100 px → ≤ 140 px en total).
  const recent = samples.filter((sample) => event.timeStamp - sample.t < 100);
  if (recent.length > 1 && !reduceMotion.matches) {
    const first = recent[0];
    const last = recent.at(-1);
    const time = Math.max(16,last.t - first.t);
    let vx = (last.x - first.x) / time;
    let vy = (last.y - first.y) / time;
    const speed = Math.hypot(vx,vy);
    const dragged = Math.hypot(samples.at(-1).x - dragStart.x,samples.at(-1).y - dragStart.y);
    const budget = Math.min(dragged * .4,(speed * inertiaTau));
    if (speed > .25 && budget > 4) {
      const scale = budget / (speed * inertiaTau);
      vx *= scale;
      vy *= scale;
      inertia = {vx,vy};
      runCamera();
    }
  }
  // Doble toque en pantallas táctiles: acerca hacia el dedo.
  if (event.pointerType === 'touch' && !event.target.closest('button,a,.map-ui')) {
    const moved = samples.length > 1 && Math.hypot(samples.at(-1).x - samples[0].x,samples.at(-1).y - samples[0].y) > 8;
    if (!moved && lastTap && event.timeStamp - lastTap.t < 320 && Math.hypot(event.clientX - lastTap.x,event.clientY - lastTap.y) < 30) {
      const box = map.getBoundingClientRect();
      zoom(2,event.clientX - box.left,event.clientY - box.top);
      lastTap = undefined;
    } else if (!moved) lastTap = {x:event.clientX,y:event.clientY,t:event.timeStamp};
  }
});
map.addEventListener('dblclick',(event) => {
  if (event.target.closest('button,a,input,.map-ui,.detail')) return;
  const box = map.getBoundingClientRect();
  zoom(event.shiftKey ? .5 : 2,event.clientX - box.left,event.clientY - box.top);
});
map.addEventListener('wheel',(event) => {
  if (event.target.closest('.detail,.map-preview')) return;
  event.preventDefault();
  const box = map.getBoundingClientRect();
  const delta = event.deltaMode === 1 ? event.deltaY * 33 : event.deltaMode === 2 ? event.deltaY * 400 : event.deltaY;
  // El pellizco del trackpad llega como rueda con Ctrl y deltas pequeños.
  const strength = event.ctrlKey ? .012 : .0022;
  zoom(Math.min(2,Math.max(.5,Math.exp(-delta * strength))),event.clientX - box.left,event.clientY - box.top);
},{passive:false});
map.addEventListener('keydown',(event) => {
  if (event.target !== map) return;
  const delta = {ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[event.key];
  if (delta) {
    event.preventDefault();
    stopCamera();
    if (reduceMotion.matches) {
      camera.x += delta[0] * 60;
      camera.y += delta[1] * 60;
      limitPan();
      draw();
    } else {
      inertia = {vx:delta[0] * .9,vy:delta[1] * .9};
      runCamera();
    }
  }
  if (['+','=','-','Home'].includes(event.key)) {
    event.preventDefault();
    if (event.key === 'Home') resetCamera();
    else zoom(event.key === '-' ? 1/1.6 : 1.6);
  }
});

el('#zoom-in').onclick = () => zoom(1.6);
el('#zoom-out').onclick = () => zoom(1/1.6);
el('#reset-map').onclick = () => activeRoute ? centerRoute() : resetCamera();
el('#expand-map').onclick = toggleExpand;
el('#spoiler').onclick = () => changeSpoilers(!safeMode);
el('#spoiler-toggle').onchange = (event) => changeSpoilers(event.target.checked);
el('#adult').onclick = (event) => changeAdult(!adultMode,event.currentTarget);
el('#adult-toggle').onchange = (event) => changeAdult(event.target.checked,event.target);
el('#adult-confirm').onclick = () => {
  adultConfirmed = true;
  write('adultConfirmed',true);
  el('#adult-dialog').close();
  changeAdult(true,adultTrigger);
};
el('#adult-dialog').addEventListener('close',() => adultTrigger?.focus({preventScroll:true}));
// Rótulos del mapa: se pueden ocultar para ver el mapa limpio (se recuerda en
// este dispositivo; por defecto, visibles).
function markRotulos() {
  const button = el('#labels-toggle');
  button.setAttribute('aria-pressed',String(rotulos));
  button.title = rotulos ? 'Ocultar los rótulos del mapa' : 'Mostrar los rótulos del mapa';
  button.innerHTML = icon(rotulos ? 'rotulos' : 'rotulos-off');
  map.classList.toggle('sin-rotulos',!rotulos);
}
markRotulos();
el('#labels-toggle').onclick = () => {
  rotulos = !rotulos;
  write('rotulos',rotulos);
  markRotulos();
  draw();
};
el('#layer').onclick = () => {
  night = !night;
  write('night',night);
  markControls();
  // Con variante nocturna en mapa.json, la vista nocturna usa sus teselas.
  teselas?.noche(night);
};
el('#categories').onchange = (event) => {
  const type = event.target.dataset.type;
  if (!type) return;
  if (event.target.checked) active.add(type);
  else active.delete(type);
  refresh();
  el(`#categories [data-type="${type}"]`)?.focus({preventScroll:true});
};
el('#show-all').onclick = () => {
  Object.keys(groups).forEach((type) => active.add(type));
  refresh();
  el('#hide-all').focus({preventScroll:true});
};
el('#hide-all').onclick = () => {
  active.clear();
  refresh();
  el('#show-all').focus({preventScroll:true});
};
el('#saved-toggle').onchange = (event) => { onlySaved = event.target.checked; refresh(); };
el('#visited-toggle').onchange = (event) => { onlyUnvisited = event.target.checked; refresh(); };
officialOnly.onchange = refresh;
mapEvidence.onchange = refresh;
el('#reset-filters').onclick = () => {
  resetMapFilters();
  refresh();
  if (activeRoute) centerRoute();
  else resetCamera();
  input.focus({preventScroll:true});
};
// Con más de 5.000 puntos, filtrar en cada tecla se nota en móviles lentos:
// se filtra cuando se deja de escribir 150 ms (Intro filtra ya). Mientras,
// la lista lleva aria-busy.
input.oninput = () => {
  clearTimeout(busqueda);
  results.setAttribute('aria-busy','true');
  busqueda = setTimeout(() => refresh(),150);
};
input.addEventListener('keydown',(event) => {
  if (event.key === 'Enter' && busqueda !== undefined) refresh();
});
region.onchange = () => {
  refresh();
  if (!region.value) resetCamera();
  else if (filtered.length) {
    const points = filtered.find((item) => item.type === 'place') ?? filtered[0];
    centerOn(points.x,points.y,camera.base*1.75);
  }
};
results.onclick = (event) => {
  if (event.target.closest('[data-more-results]')) {
    const before = listLimit;
    listLimit += listStep;
    renderList();
    results.querySelectorAll('.result')[before]?.focus({preventScroll:true});
    return;
  }
  const button = event.target.closest('[data-id]');
  if (!button) return;
  selectEntry(index.get(button.dataset.id),button);
};
detail.onclick = async (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const {action} = button.dataset;
  if (action === 'close') {
    closeDetail(true);
    return;
  }
  if (action === 'cluster-entry') {
    selectEntry(buscarPunto(button.dataset.id),focusedFrom);
    return;
  }
  if (!selected) return;
  if (action === 'route') {
    editRoute(undefined,selected.id);
    return;
  }
  if (action === 'correction') {
    const entry = selected;
    if (el('#explorar').classList.contains('expanded')) toggleExpand();
    communityApp.open({kind:'correction',title:entry.rawTitle ?? entry.title,region:entry.region,x:entry.x,y:entry.y,reference:entry.id});
    return;
  }
  if (action === 'share') {
    shareEntry(selected);
    return;
  }
  if (action === 'copy-code') {
    const code = selected.code;
    try {
      await navigator.clipboard.writeText(code);
      toast('Código copiado.');
    } catch {
      const codeText = detail.querySelector('.code');
      if (codeText?.textContent !== code) return;
      const selection = window.getSelection();
      selection?.selectAllChildren(codeText);
      toast('Código seleccionado para copiar.');
    }
    return;
  }
  if (action === 'code') showCode = !showCode;
  if (action === 'save' || action === 'visit') {
    toggleProgressMark(selected.id, action === 'save', selected.gv);
  }
  renderDetail();
  detail.querySelector(`[data-action="${action}"]`)?.focus({preventScroll:true});
};

function toggleProgressMark(id, save = false, punto = false) {
  const marks = save ? bookmarked : opened;
  const wasMarked = marks.has(id);
  if (wasMarked) marks.delete(id);
  else marks.add(id);
  marcasVersion++;
  const persisted = write('progress',currentProgress());
  const message = save
    ? (wasMarked ? 'Ficha eliminada de guardados.' : 'Ficha guardada.')
    : punto ? (wasMarked ? 'Punto marcado como pendiente.' : 'Punto marcado como hecho.')
    : (wasMarked ? 'Ficha marcada como pendiente.' : 'Ficha marcada como encontrada.');
  toast(persisted ? message : 'Cambio aplicado temporalmente. Exporta tu progreso para conservarlo.');
  refresh();
}

el('#featured').onclick = (event) => {
  const button = event.target.closest('[data-guide]');
  if (!button) return;
  if (guide === button.dataset.guide) {
    el('#close-guide').click();
    return;
  }
  if (guideButton) guideButton.setAttribute('aria-expanded','false');
  guideButton = button;
  guideButton.setAttribute('aria-expanded','true');
  guide = button.dataset.guide;
  el('#guide-database').hidden = false;
  el('#guide-search').value = '';
  el('#code-type').value = '';
  guideEvidence.value = '';
  const subtypes = [...new Set(entries.filter((entry) => entry.type === guide && entry.subtype).map((entry) => entry.subtype))].sort((a,b) => a.localeCompare(b,'es'));
  guideSubtype.replaceChildren(new Option('Todos los tipos',''),...subtypes.map((subtype) => new Option(subtype,subtype)));
  el('#subtype-filter').hidden = subtypes.length < 2;
  renderGuide();
  el('#guide-database').scrollIntoView({block:'nearest',behavior:reduceMotion.matches ? 'instant' : 'smooth'});
};
el('#close-guide').onclick = () => {
  el('#guide-database').hidden = true;
  guide = undefined;
  guideButton?.setAttribute('aria-expanded','false');
  guideButton?.focus({preventScroll:true});
};
el('#db-results').onclick = (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  openOnMap(button.dataset.id,button);
};
el('#guide-search').oninput = renderGuide;
el('#code-type').onchange = renderGuide;
guideSubtype.onchange = renderGuide;
guideEvidence.onchange = renderGuide;

document.addEventListener('keydown',(event) => {
  if (event.key === 'Escape') {
    if (pickCommunityPoint) { finishCommunityPick(); return; }
    if (selected || selectedCluster) closeDetail(true);
    else if (el('#explorar').classList.contains('expanded')) toggleExpand();
  }
  // Con cualquier diálogo abierto (menú, emisora, ruta, aportación…) «/» no hace nada.
  if (event.key === '/' && !document.querySelector('dialog[open]') && !event.altKey && !event.metaKey && !event.ctrlKey && !event.target.closest('input,textarea,select,[contenteditable]')) {
    event.preventDefault();
    if (document.documentElement.dataset.view === 'map') input.focus();
    else {
      if (location.hash && location.hash !== '#inicio') history.pushState(null,'','#inicio');
      setView('home');
      updateNavigation();
      catalogos?.enfocarBuscador();
    }
  }
});
function showRegion(name, pending = false) {
  scrollToMap();
  resetMapFilters();
  activeRoute = undefined;
  region.value = name;
  onlyUnvisited = pending;
  if (pending) active.delete('community');
  closeDetail(false);
  region.onchange();
  map.focus({preventScroll:true});
}

function centerRoute() {
  const points = activeRoute.points.filter(contentVisible);
  if (!points.length) return;
  const xs = points.map((entry) => entry.x);
  const ys = points.map((entry) => entry.y);
  const west = Math.min(...xs);
  const east = Math.max(...xs);
  const north = Math.min(...ys);
  const south = Math.max(...ys);
  const idealZoom = Math.min((camera.width - 100)/(east-west || 1),(camera.height - 125)/(south-north || 1));
  centerOn((west+east)/2,(north+south)/2,Math.max(camera.base,Math.min(camera.base*3,idealZoom)));
}

function setRoute(id, scroll = true) {
  if (scroll) scrollToMap();
  resetMapFilters();
  activeRoute = routeIndex.get(id);
  closeDetail(false);
  refresh();
  displayCamera();
  if (activeRoute) centerRoute();
  else resetCamera();
  if (scroll) map.focus({preventScroll:true});
}

function buildRouteIndex() {
  const activeId = activeRoute?.id;
  routeIndex.clear();
  for (const route of [...itineraries,...personalRoutes]) {
    const personal = route.id.startsWith('personal-');
    routeIndex.set(route.id,{
      ...(personal ? {label:'Ruta personal',color:'#77ebd6'} : {}),
      ...route, personal, points:route.stops.map((id) => index.get(id)).filter(Boolean)
    });
  }
  activeRoute = routeIndex.get(activeId);
  routeState = undefined;
}

function saveRouteState(routes, saved) {
  const progress = {...currentProgress(),routes,savedRoutes:[...saved]};
  if (!write('progress',progress)) {
    toast('El navegador no ha podido guardar la ruta.');
    return false;
  }
  applyProgress(progress);
  return true;
}

function toggleSavedRoute(id) {
  const saved = new Set(savedRoutes);
  if (saved.has(id)) saved.delete(id);
  else {
    if (saved.size >= routeLimit) {
      toast('Has alcanzado el límite de rutas guardadas.');
      return;
    }
    saved.add(id);
  }
  if (saveRouteState(personalRoutes,saved)) {
    toast(saved.has(id) ? 'Ruta añadida a Mis rutas.' : 'Ruta quitada de Mis rutas.');
    (el(`[data-route-save="${id}"]`) ?? el('#my-itineraries')).focus({preventScroll:true});
  }
}

function renderRoutes() {
  const state = JSON.stringify([activeRoute?.id,safeMode,adultMode,myRoutesOnly,[...opened],[...savedRoutes],personalRoutes]);
  if (routeState === state) return;
  routeState = state;
  const cards = [...routeIndex.values()].filter((route) =>
    myRoutesOnly ? route.personal || savedRoutes.has(route.id) : !route.personal);
  el('#all-itineraries').setAttribute('aria-pressed',String(!myRoutesOnly));
  el('#my-itineraries').setAttribute('aria-pressed',String(myRoutesOnly));
  el('#my-route-count').textContent = [...routeIndex.values()].filter((route) => route.personal || savedRoutes.has(route.id)).length;
  el('#itineraries').innerHTML = cards.length ? cards.map((route) => {
    const visible = route.points.filter(contentVisible);
    const visited = visible.filter((entry) => opened.has(entry.id)).length;
    const omitted = route.stops.length - visible.length;
    const saved = savedRoutes.has(route.id);
    return `<article class="route-card" style="--accent:${route.color}">
      <div class="route-photo"></div><div class="editorial-card-body">
        <div class="route-type">${icon('route')} ${route.label}</div>
        <h3>${escapeText(route.title)}</h3><p>${route.summary ?? (omitted ? `${omitted} paradas ocultas o fuera del catálogo.` : `${visible.length} ${visible.length === 1 ? 'parada' : 'paradas'} a tu medida.`)}</p>
        <div class="route-card-actions">
          <button type="button" class="outline" data-route="${route.id}" aria-pressed="${activeRoute?.id === route.id}"
            aria-label="Abrir ruta: ${escapeText(route.title)}" ${visible.length ? '' : 'disabled'}>
            Ver en el mapa <span class="route-total">${visited} de ${visible.length} visitadas</span>
          </button>
          ${route.personal
            ? `<button class="minor" type="button" data-route-edit="${route.id}">${icon('route')} Editar ruta</button>`
            : `<button class="minor" type="button" data-route-save="${route.id}" aria-pressed="${saved}">${icon('bookmark')} ${saved ? 'Guardada' : 'Guardar ruta'}</button>`}
        </div>
      </div></article>`;
  }).join('') : '<p class="community-box">Tus rutas guardadas y las que crees aparecerán aquí.</p>';

  routeDock.hidden = !activeRoute;
  routeOverlay.toggleAttribute('hidden',!activeRoute);
  if (!activeRoute) {
    routeDock.replaceChildren();
    return;
  }
  const dockFocused = routeDock.contains(document.activeElement) ? document.activeElement.dataset : null;
  routeDock.style.setProperty('--route',activeRoute.color);
  routeOverlay.style.setProperty('--route',activeRoute.color);
  const stops = activeRoute.points.filter(contentVisible);
  const nextStop = stops.find((entry) => !opened.has(entry.id));
  routeDock.innerHTML = `
    <div class="route-dock-head"><strong>${icon('route')} ${escapeText(activeRoute.title)}</strong><button type="button" class="quiet" data-route-clear>Cerrar ruta</button></div>
    ${nextStop ? `<button type="button" class="minor route-next" data-point="${nextStop.id}" data-route-next>${icon('locate')} Siguiente parada pendiente</button>` : `<p class="route-next">${stops.length === activeRoute.stops.length ? 'Ruta completada' : 'Consulta las paradas ocultas o que están fuera del catálogo.'}</p>`}
    <ol>${stops.map((entry,i) => `<li><button type="button" class="minor" data-point="${entry.id}" aria-label="Parada ${i+1}: ${entry.title}${opened.has(entry.id) ? ', visitada' : ''}">
      <span class="stop-order">${i+1}</span> ${entry.title} ${opened.has(entry.id) ? icon('check') : ''}</button></li>`).join('')}</ol>`;
  if (dockFocused?.routeNext !== undefined) (routeDock.querySelector('[data-route-next]') ?? routeDock.querySelector('[data-route-clear]')).focus({preventScroll:true});
  else if (dockFocused?.point) routeDock.querySelector(`[data-point="${dockFocused.point}"]`)?.focus({preventScroll:true});
  else if (dockFocused) routeDock.querySelector('[data-route-clear]').focus({preventScroll:true});
}

function editRoute(id,firstStop) {
  editingRoute = personalRoutes.find((route) => route.id === id);
  draftStops = editingRoute ? [...editingRoute.stops] : firstStop ? [firstStop] : [];
  el('#route-editor-title').textContent = editingRoute ? 'Editar ruta' : 'Crear ruta';
  el('#route-name').value = editingRoute?.title ?? '';
  el('#route-search').value = '';
  el('#route-delete').hidden = !editingRoute;
  el('#route-delete').textContent = 'Eliminar ruta';
  el('#route-form-status').textContent = '';
  renderRouteDraft();
  routeEditor.showModal();
}

function renderRouteDraft() {
  const query = el('#route-search').value;
  const suggestions = entries.filter((entry) =>
    !draftStops.includes(entry.id) && contentVisible(entry) && (query ? matching(entry,query) : bookmarked.has(entry.id))).slice(0,8);
  el('#route-suggestions').innerHTML = suggestions.length ? suggestions.map((entry) =>
    `<button type="button" class="minor" data-draft-add="${entry.id}">${icon('plus')} ${entry.title} <small>${entry.region}</small></button>`
  ).join('') : `<p>${query ? 'No hay coincidencias entre las paradas disponibles.' : 'Busca una ubicación o añade una desde tus favoritos.'}</p>`;
  el('#route-stops-edit').innerHTML = draftStops.length ? draftStops.map((id,i) => {
    const entry = index.get(id);
    const title = entry && contentVisible(entry) ? entry.title : 'Parada oculta o fuera del catálogo';
    return `<li><span>${title}</span><div>
      <button class="minor" type="button" data-draft="up" data-order="${i}" aria-label="Subir parada ${i+1}" ${i ? '' : 'disabled'}>Subir</button>
      <button class="minor" type="button" data-draft="down" data-order="${i}" aria-label="Bajar parada ${i+1}" ${i+1 < draftStops.length ? '' : 'disabled'}>Bajar</button>
      <button class="minor" type="button" data-draft="remove" data-order="${i}" aria-label="Quitar parada ${i+1}">Quitar</button>
      </div></li>`;
  }).join('') : '<li>Añade al menos una parada.</li>';
}

function routeListMode(mine) {
  myRoutesOnly = mine;
  renderRoutes();
}

el('#new-route').onclick = () => editRoute();
el('#all-itineraries').onclick = () => routeListMode(false);
el('#my-itineraries').onclick = () => routeListMode(true);
el('#route-search').oninput = renderRouteDraft;
el('#route-search').onkeydown = (event) => { if (event.key === 'Enter') event.preventDefault(); };
routeEditor.addEventListener('click',(event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const {draft,order,draftAdd} = button.dataset;
  if (draftAdd) {
    if (draftStops.length >= stopLimit) {
      el('#route-form-status').textContent = `Puedes añadir hasta ${stopLimit} paradas.`;
      return;
    }
    draftStops.push(draftAdd);
    renderRouteDraft();
    el('#route-search').focus();
  }
  if (draft) {
    const i = Number(order);
    const [id] = draftStops.splice(i,1);
    const next = i + (draft === 'up' ? -1 : 1);
    if (draft !== 'remove') draftStops.splice(next,0,id);
    renderRouteDraft();
    const focus = el(`[data-draft="${draft}"][data-order="${draft === 'remove' ? i : next}"]:not(:disabled)`);
    (focus ?? el('#route-search')).focus();
  }
});
el('#route-form').onsubmit = (event) => {
  event.preventDefault();
  const status = el('#route-form-status');
  const title = el('#route-name').value.trim();
  if (title.length < 3 || !draftStops.length) {
    status.textContent = 'Escribe un nombre de al menos tres caracteres y añade una parada.';
    return;
  }
  if (!editingRoute && personalRoutes.length >= routeLimit) {
    status.textContent = 'Has alcanzado el límite de rutas personales.';
    return;
  }
  const route = {id:editingRoute?.id ?? 'personal-' + crypto.randomUUID(),title,stops:[...draftStops]};
  const routes = editingRoute ? personalRoutes.map((item) => item.id === route.id ? route : item) : [...personalRoutes,route];
  if (!saveRouteState(routes,savedRoutes)) return;
  routeListMode(true);
  routeEditor.close();
  if (el('#rutas').getBoundingClientRect().top >= 0 && el('#rutas').getBoundingClientRect().top < innerHeight) {
    el(`[data-route="${route.id}"]`)?.focus({preventScroll:true});
  } else if (selected) detail.querySelector('[data-action="route"]')?.focus({preventScroll:true});
  toast('Ruta guardada en Mis rutas.');
};
el('#route-delete').onclick = (event) => {
  if (!editingRoute) return;
  if (event.currentTarget.textContent !== 'Confirmar eliminación') {
    event.currentTarget.textContent = 'Confirmar eliminación';
    el('#route-form-status').textContent = 'Se eliminará esta ruta de tu dispositivo.';
    return;
  }
  if (!saveRouteState(personalRoutes.filter((route) => route.id !== editingRoute.id),savedRoutes)) return;
  routeEditor.close();
  el('#my-itineraries').focus({preventScroll:true});
  toast('Ruta eliminada.');
};

// Panel «Coleccionables y secretos»: grupos de capas con su interruptor y
// «hechos / total» (lo que dejan ver «Sin spoilers», «+18» y los ocultos).
// Los 107 vehículos únicos van en una sola fila.
function cuentaCapas(capas) {
  let hechos = 0;
  let total = 0;
  for (const capa of capas) for (const punto of capa.puntos) {
    if (!puntoDisponible(punto)) continue;
    total++;
    if (opened.has(idHecho(punto))) hechos++;
  }
  return [hechos,total];
}

// Por qué una capa no tiene nada que enseñar con los filtros de contenido.
function capaOculta(capas) {
  const puntos = capas.flatMap((capa) => capa.puntos).filter((punto) => verOcultos || !punto.oculto);
  if (!puntos.length) return 'Solo puntos que GTAVIMap oculta';
  const adulto = !adultMode && puntos.some((punto) => punto.adulto);
  const spoiler = safeMode && puntos.some((punto) => punto.spoiler || (punto.capitulo ?? 1) > 1);
  return adulto && spoiler ? 'Oculta por «+18» y «Sin spoilers»' : adulto ? 'Oculta por «+18»' : 'Oculta por «Sin spoilers»';
}

function filaCapa(capas, nombre, clave, pendiente) {
  const [hechos,total] = cuentaCapas(capas);
  const activas = capas.filter(capaActiva).length;
  const marcada = activas === capas.length;
  const nota = !total ? capaOculta(capas) : pendiente ? 'Pendiente de verificación' : '';
  return `<label class="capa"><input type="checkbox" ${clave} ${marcada ? 'checked' : ''} ${activas && !marcada ? 'data-mixta' : ''}>
    <span class="capa-nombre">${nombre}${nota ? `<small${total ? '' : ' class="capa-oculta"'}>${nota}</small>` : ''}</span>
    <span class="capa-cuenta" title="${hechos} de ${total} hechos">${hechos} / ${total}</span></label>`;
}

function renderCapas() {
  const box = el('#capas');
  if (!capasDatos) {
    box.innerHTML = `<p class="capas-nota">${capasFallo ? 'No se han podido cargar las capas. Vuelve a abrir el mapa más tarde.' : 'Cargando capas…'}</p>`;
    return;
  }
  const state = JSON.stringify([safeMode,adultMode,verOcultos,marcasVersion,index.size,[...capasApagadas],[...capasEncendidas]]);
  el('#capas-total').textContent = capasVisibles.length.toLocaleString('es-ES');
  if (capasEstado === state) return;
  capasEstado = state;
  const abiertos = new Set([...box.querySelectorAll('details[open]')].map((node) => node.dataset.grupo));
  el('#capas-ocultos').checked = verOcultos;
  box.innerHTML = capasDatos.grupos.map((grupo) => {
    const [hechos,total] = cuentaCapas(grupo.capas);
    const activas = grupo.capas.filter(capaActiva).length;
    const junto = grupo.id === 'vehiculos';
    const filas = junto ? filaCapa(grupo.capas,`Todos los vehículos únicos (${grupo.capas.length} modelos)`,`data-capas-grupo="${grupo.id}"`,false)
      : grupo.capas.map((capa) => filaCapa([capa],capa.nombre,`data-capa="${capa.id}"`,capa.pendiente)).join('');
    return `<details class="capa-grupo" data-grupo="${grupo.id}" style="--accent:${grupo.color}" ${abiertos.has(grupo.id) ? 'open' : ''}>
      <summary><span class="category-icon">${icon(grupo.icon)}</span><span class="capa-nombre">${grupo.nombre}</span><span class="capa-cuenta" title="${hechos} de ${total} hechos">${hechos} / ${total}</span>${icon('chevron')}</summary>
      ${junto ? '' : `<div class="capa-acciones"><button type="button" class="quiet" data-grupo-todas="${grupo.id}" ${activas === grupo.capas.length ? 'disabled' : ''}>Mostrar todas</button><button type="button" class="quiet" data-grupo-ninguna="${grupo.id}" ${activas ? '' : 'disabled'}>Ocultar todas</button></div>`}
      <div class="capa-lista">${filas}</div>
    </details>`;
  }).join('');
  for (const mixta of box.querySelectorAll('[data-mixta]')) mixta.indeterminate = true;
}

function cambiarCapas(capas, encendida, foco) {
  for (const capa of capas) ponerCapa(capa,encendida);
  write('capas',{apagadas:[...capasApagadas],encendidas:[...capasEncendidas]});
  refresh(true);
  el(`#capas ${foco}`)?.focus({preventScroll:true});
}

el('#capas').onchange = (event) => {
  const {capa,capasGrupo} = event.target.dataset;
  if (capa) cambiarCapas(capasDatos.capas.filter((item) => item.id === capa),event.target.checked,`[data-capa="${capa}"]`);
  else if (capasGrupo) cambiarCapas(capasDatos.grupos.find((grupo) => grupo.id === capasGrupo).capas,event.target.checked,`[data-capas-grupo="${capasGrupo}"]`);
};
el('#capas').onclick = (event) => {
  const button = event.target.closest('[data-grupo-todas],[data-grupo-ninguna]');
  if (!button) return;
  const id = button.dataset.grupoTodas ?? button.dataset.grupoNinguna;
  const encendida = Boolean(button.dataset.grupoTodas);
  cambiarCapas(capasDatos.grupos.find((grupo) => grupo.id === id).capas,encendida,`[data-grupo-${encendida ? 'ninguna' : 'todas'}="${id}"]`);
};
el('#capas-ocultos').onchange = (event) => {
  verOcultos = event.target.checked;
  write('capasOcultos',verOcultos);
  refresh(true);
};

function renderProgress() {
  const state = JSON.stringify([safeMode,adultMode,[...opened],[...bookmarked],entries.length]);
  if (progressState === state) return;
  progressState = state;
  const visible = catalog.filter(contentVisible);
  const visitedCount = visible.filter((entry) => opened.has(entry.id)).length;
  const saved = entries.filter((entry) => contentVisible(entry) && bookmarked.has(entry.id));
  const percent = Math.round(visitedCount * 100 / visible.length);
  el('#progress-overview').innerHTML = `
    <div class="progress-dial" style="--percent:${percent}%"><strong>${percent}%</strong></div>
    <div><h3>Exploración del atlas</h3><p>${visitedCount} de ${visible.length} fichas encontradas</p>
    <p>${saved.length} ${saved.length === 1 ? 'ubicación guardada' : 'ubicaciones guardadas'}${safeMode ? ' · Modo sin spoilers' : ''}${adultMode ? ' · +18 visible' : ''}</p></div>
    <button class="outline" type="button" data-map-pending>${icon('pin')} Ver pendientes</button>`;
  el('#progress-global').innerHTML = `<div class="progress-global-text"><strong>${visitedCount} de ${visible.length}</strong> encontrados <span>${percent} %</span></div>
    <progress max="${visible.length}" value="${visitedCount}" aria-label="Progreso global: ${visitedCount} de ${visible.length} encontrados"></progress>`;
  catalogos?.cifras();
  el('#progress-groups').innerHTML = Object.entries(groups)
    .filter(([type]) => visible.some((entry) => entry.type === type))
    .map(([type, group]) => {
      const available = visible.filter((entry) => entry.type === type);
      const visited = available.filter((entry) => opened.has(entry.id)).length;
      const share = Math.round(visited * 100 / available.length);
      return `<div class="progress-item" style="--accent:${group.color};--percent:${share}%">
        <span class="progress-ring" aria-hidden="true">${icon(group.icon)}</span>
        <span>${group.label}</span><strong>${visited} / ${available.length}</strong>
        <progress max="${available.length}" value="${visited}" aria-label="Progreso en ${group.label.toLowerCase()}"></progress>
      </div>`;
    }).join('');
  el('#progress-regions').innerHTML = districts.map(([name,id]) => {
    const available = visible.filter((entry) => entry.region === name);
    if (!available.length) return '';
    const visited = available.filter((entry) => opened.has(entry.id)).length;
    const share = Math.round(visited * 100 / available.length);
    const image = medios?.fondo(name);
    return `<li><button type="button" class="progress-region" data-region-page="${id}" style="--percent:${share}%" aria-label="${name}: ${share} % explorado, ${visited} de ${available.length}. Ver región">
      ${image ? foto(image,{sizes:"(max-width: 760px) 46vw, 220px",alt:"",tag:"span"}) : `<span class="progress-region-art" aria-hidden="true">${scene(escenaRegion[name] ?? 'vice',`pr-${id}`)}</span>`}
      <span class="progress-region-copy"><strong>${share} %</strong><span>${name}</span><span class="progress-region-bar"><span></span></span></span></button></li>`;
  }).join('');
  el('#progress-saved').innerHTML = saved.length ? `<ul>${saved.map((entry) =>
    `<li><button class="minor" type="button" data-point="${entry.id}">${icon('bookmark')} ${entry.title}</button></li>`).join('')}</ul>`
    : '<p>Guarda una ubicación desde su ficha y aparecerá aquí.</p>';
  renderBreakdown();
}

function renderBreakdown() {
  const selection = el('#progress-filter').value;
  const rows = el('#progress-breakdown');
  const expanded = new Set([...rows.querySelectorAll('details[open]')].map((node) => node.dataset.progress));
  const collections = new Map();
  for (const entry of catalog) {
    if (!contentVisible(entry)) continue;
    if (selection === 'collectible' && entry.type !== 'collectible') continue;
    const name = selection === 'region' ? entry.region : entry.subtype ?? 'Otros coleccionables';
    if (!collections.has(name)) collections.set(name,[]);
    collections.get(name).push(entry);
  }
  const sorted = [...collections].sort(([a],[b]) => a.localeCompare(b,'es',{numeric:true}));
  rows.innerHTML = sorted.map(([name,group]) => {
    const pending = group.filter((entry) => !opened.has(entry.id));
    const completed = group.length - pending.length;
    const key = escapeText(name);
    const content = selection === 'region' ? regionBreakdown(key,group,pending) : collectionBreakdown(pending);
    return `<details class="progress-collection" data-progress="${key}" ${expanded.has(name) ? 'open' : ''}>
      <summary><span>${key}</span><progress max="${group.length}" value="${completed}" aria-label="${key}"></progress><strong>${completed}/${group.length}</strong>${icon('chevron')}</summary>
      ${content}
    </details>`;
  }).join('');
}

function collectionBreakdown(pending) {
  if (!pending.length) return '<p>Has completado todas las fichas de este grupo.</p>';
  return `<ul>${pending.map((entry) => `<li><button class="minor" type="button" data-point="${entry.id}">${icon('pin')} ${entry.title}</button></li>`).join('')}</ul>`;
}

function regionBreakdown(name, group, pending) {
  const total = byGroup(group);
  const remaining = byGroup(pending);
  const stats = Object.entries(groups).filter(([type]) => total[type]).map(([type, item]) =>
    `<li><span>${item.label}</span><strong>${total[type] - remaining[type]} / ${total[type]}</strong></li>`).join('');
  return `<ul class="region-totals">${stats}</ul><p>${pending.length
    ? `<button type="button" class="minor" data-progress-region="${name}">${icon('pin')} Ver pendientes en el mapa</button>`
    : 'Has completado todas las fichas visibles de esta región.'}</p>`;
}

el('#progress-filter').onchange = renderBreakdown;

// Hoja inferior del panel en móvil: «peek» muestra buscador y progreso,
// «half» y «full» abren los filtros. Se arrastra desde el asa o se pulsa.
const panel = el('#map-panel');
const sheetStates = ['peek','half','full'];

function sheetHeights() {
  const total = panel.parentElement.clientHeight;
  return {peek:Math.min(166,total * .4),half:Math.round(total * .55),full:total - 8};
}

function setSheet(state, focus = false) {
  sheetState = state;
  if (state === 'peek') el('#panel-body').scrollTop = 0;
  updateSheet();
  if (focus && state !== 'peek') el('#search').focus({preventScroll:true});
}

function updateSheet(offset) {
  controlCache = undefined;
  labelSizes = undefined;
  const button = el('#mobile-filters');
  if (!mobileLayout.matches) {
    panel.style.removeProperty('--sheet-offset');
    panel.removeAttribute('data-sheet');
    button.setAttribute('aria-expanded','true');
    el('#explorar').style.removeProperty('--sheet-visible');
    return;
  }
  const heights = sheetHeights();
  const visible = offset ?? heights[sheetState];
  panel.dataset.sheet = sheetState;
  panel.style.setProperty('--sheet-offset',`${heights.full - visible}px`);
  el('#explorar').style.setProperty('--sheet-visible',`${Math.min(visible,heights.half)}px`);
  button.setAttribute('aria-expanded',String(sheetState !== 'peek'));
  el('#sheet-label').textContent = sheetState === 'peek' ? 'Abrir filtros y progreso' : 'Cerrar filtros';
  requestAnimationFrame(positionDetail);
}

let sheetDrag;
el('.sheet-handle').addEventListener('pointerdown',(event) => {
  if (!mobileLayout.matches) return;
  const heights = sheetHeights();
  sheetDrag = {y:event.clientY,start:heights[sheetState],moved:false,pointer:event.pointerId};
});
el('.sheet-handle').addEventListener('pointermove',(event) => {
  if (!sheetDrag) return;
  const heights = sheetHeights();
  const dy = sheetDrag.y - event.clientY;
  if (!sheetDrag.moved && Math.abs(dy) > 6) {
    sheetDrag.moved = true;
    event.currentTarget.setPointerCapture(sheetDrag.pointer);
  }
  if (!sheetDrag.moved) return;
  panel.classList.add('dragging');
  updateSheet(Math.max(heights.peek,Math.min(heights.full,sheetDrag.start + dy)));
});
el('.sheet-handle').addEventListener('pointerup',(event) => {
  if (!sheetDrag) return;
  const drag = sheetDrag;
  sheetDrag = undefined;
  panel.classList.remove('dragging');
  if (!drag.moved) return;
  const heights = sheetHeights();
  const visible = drag.start + drag.y - event.clientY;
  sheetState = sheetStates.reduce((best,state) => Math.abs(heights[state] - visible) < Math.abs(heights[best] - visible) ? state : best,'peek');
  updateSheet();
  el('#mobile-filters').dataset.skipClick = '1';
  setTimeout(() => delete el('#mobile-filters').dataset.skipClick,400);
});
el('.sheet-handle').addEventListener('pointercancel',() => {
  sheetDrag = undefined;
  panel.classList.remove('dragging');
  updateSheet();
});
el('#mobile-filters').onclick = (event) => {
  if (event.currentTarget.dataset.skipClick) {
    delete event.currentTarget.dataset.skipClick;
    return;
  }
  setSheet(sheetState === 'peek' ? 'half' : 'peek');
};
el('#panel-body').addEventListener('focusin',(event) => {
  if (mobileLayout.matches && sheetState === 'peek' && !event.target.closest('.search')) setSheet('full');
});
el('#search').addEventListener('focus',() => {
  if (mobileLayout.matches && sheetState === 'peek') setSheet('half');
});

// Panel lateral plegable en escritorio.
function updatePanel() {
  const open = mobileLayout.matches || panelOpen;
  el('#explorar').classList.toggle('panel-closed',!open);
  const button = el('#panel-toggle');
  button.setAttribute('aria-expanded',String(open));
  button.innerHTML = icon('panel') + (open ? 'Ocultar panel' : 'Mostrar panel');
}
el('#panel-toggle').onclick = () => {
  panelOpen = !panelOpen;
  write('panel',panelOpen);
  updatePanel();
  if (panelOpen) el('#search').focus({preventScroll:true});
};
panelOpen = read('panel',true) !== false;
mobileLayout.addEventListener('change',() => {
  updateSheet();
  updatePanel();
});

function regionArt(name, id, {sizes = '(max-width: 760px) 92vw, 25vw',hero = false} = {}) {
  const image = medios?.fondo(name);
  return image ? foto(image,{sizes,alt:'',loading:hero ? 'eager' : 'lazy',priority:hero})
    : `<div class="region-scene" aria-hidden="true">${scene(escenaRegion[name] ?? 'vice',`${hero ? 'rp' : 'd'}-${id}`)}</div>`;
}

function renderDistricts() {
  el('#districts').innerHTML = districts.map(([name,id,label,body]) => {
    const places = visiblePlaces(name);
    const photos = medios?.porRegion.get(name)?.length ?? 0;
    return `<article class="district-card">
      <div class="district-photo">${regionArt(name,id)}<span class="district-label">${label}</span>${photos ? `<span class="district-count">${icon('image')} ${photos}</span>` : ''}</div>
      <div class="editorial-card-body"><h3>${name}</h3><p>${body}</p>
        <div class="district-actions">
          <button class="primary" type="button" data-region-page="${id}" aria-label="Ver la página de ${name}">${icon('image')} Ver región</button>
          <button class="outline" type="button" data-district="${id}" aria-label="${districtMapLabel(name,places)}">${icon('pin')} Mapa</button>
        </div>
      </div></article>`;
  }).join('');
}

// Página de región: cabecera con foto, recuento por categoría y galería con visor.
let regionPageId;
let regionOpener;
let regionReturn = '#regiones';
let gallery = [];
let galleryIndex = 0;
let galleryTrigger;

function renderRegionPage() {
  const page = el('#region-page');
  const district = districts.find(([,id]) => id === regionPageId);
  if (!district) {
    page.hidden = true;
    return;
  }
  const [name,id,label,body] = district;
  const visible = entries.filter((entry) => entry.region === name && contentVisible(entry));
  const found = visible.filter((entry) => opened.has(entry.id)).length;
  const counts = byGroup(visible);
  gallery = medios?.porRegion.get(name) ?? [];
  page.innerHTML = `<header class="region-hero">${regionArt(name,id,{sizes:'100vw',hero:true})}
      <div class="region-hero-copy"><p class="region-kicker">${label}</p><h2 id="region-page-title">${name}</h2><p>${body}</p>
        <div class="region-hero-actions"><button class="primary" type="button" data-district="${id}">${icon('map')} Ver en el mapa</button>
        <button class="outline" type="button" data-region-close>${icon('x')} Cerrar región</button></div></div></header>
    <div class="region-stats" aria-label="Fichas de ${name} por categoría">
      <div class="region-stat region-stat-total"><strong>${visible.length}</strong><span>fichas · ${found} encontradas</span></div>
      ${Object.entries(groups).filter(([type]) => counts[type]).map(([type,group]) => `<div class="region-stat" style="--accent:${group.color}"><span class="region-stat-icon">${icon(group.icon)}</span><strong>${counts[type]}</strong><span>${group.label}</span></div>`).join('')}
    </div>
    <section class="region-gallery" aria-labelledby="region-gallery-title"><h3 id="region-gallery-title">Galería de ${name}</h3>
      ${gallery.length ? `<ul class="gallery-grid">${gallery.map((image,i) => `<li><button type="button" class="gallery-item" data-gallery="${i}" aria-label="Ampliar foto: ${escapeText(image.alt)}">${foto(image,{sizes:'(max-width: 760px) 46vw, 300px',tag:'span'})}</button></li>`).join('')}</ul>`
        : medios ? `<div class="empty-state">${icon('image')}<p>Todavía no hay fotos de ${name} en el Atlas.</p><p class="empty-hint">Usa «Ver en el mapa» para recorrer sus fichas.</p></div>`
        : `<div class="empty-state">${icon('image')}<p>Esta copia del Atlas no incluye fotos.</p><p class="empty-hint">Las capturas se preparan con <code>npm run imagenes</code> y no se publican en el repositorio.</p></div>`}
    </section>`;
  page.hidden = false;
}

function openRegionPage(id, focus = true) {
  if (!districts.some(([,district]) => district === id)) return;
  regionPageId = id;
  renderRegionPage();
  // Los recuentos incluyen las fichas que llegan con el catálogo: se piden y
  // la página se repinta al sumarlas (sumarCatalogo). En una microtarea, porque
  // con #region-… en la dirección esto corre antes de declarar mergeCatalog.
  queueMicrotask(() => mergeCatalog());
  const page = el('#region-page');
  page.scrollIntoView({block:'start',behavior:reduceMotion.matches ? 'instant' : 'smooth'});
  if (focus) page.focus({preventScroll:true});
}

function showGallery(i) {
  const image = gallery[i];
  if (!image) return;
  galleryIndex = i;
  const img = el('#lightbox-image');
  img.src = image.src[1600];
  img.width = image.ancho;
  img.height = image.alto;
  img.alt = image.alt;
  el('#lightbox-caption').textContent = image.alt;
  el('#lightbox-count').textContent = `${i + 1} de ${gallery.length}`;
  const focused = document.activeElement;
  el('#lightbox-prev').disabled = i === 0;
  el('#lightbox-next').disabled = i === gallery.length - 1;
  // Si el botón con el foco se desactiva (primera o última foto), el foco pasa a uno activo.
  if (lightbox.open && (focused?.disabled || !lightbox.contains(document.activeElement))) focusGallery();
}

function focusGallery() {
  const target = ['#lightbox-next','#lightbox-prev'].map(el).find((button) => !button.disabled) ?? lightbox.querySelector('[data-close-dialog]');
  target.focus();
}

const lightbox = el('#lightbox');
el('#lightbox-prev').onclick = () => showGallery(galleryIndex - 1);
el('#lightbox-next').onclick = () => showGallery(galleryIndex + 1);
lightbox.addEventListener('keydown',(event) => {
  if (event.key === 'ArrowLeft') showGallery(galleryIndex - 1);
  if (event.key === 'ArrowRight') showGallery(galleryIndex + 1);
});
lightbox.addEventListener('click',(event) => { if (event.target === lightbox) lightbox.close(); });
lightbox.addEventListener('close',() => galleryTrigger?.focus({preventScroll:true}));

const guideCount = (type) => `${entries.filter((entry) => entry.type === type && contentVisible(entry)).length} fichas`;
const visiblePlaces = (name) => entries.filter((entry) => entry.type === 'place' && entry.region === name && contentVisible(entry)).length;
const districtMapLabel = (name, places) => `Explorar ${name} en el mapa (${places} ${places === 1 ? 'lugar' : 'lugares'})`;

// Actualiza en su sitio los recuentos de guías y regiones (sin rehacer las fotos).
function updateContentCounts() {
  document.querySelectorAll('#featured [data-guide]').forEach((card) => {
    card.querySelector('.guide-count').textContent = guideCount(card.dataset.guide);
  });
  for (const [name,id] of districts) {
    el(`#districts [data-district="${id}"]`)?.setAttribute('aria-label',districtMapLabel(name,visiblePlaces(name)));
  }
}

function renderFeatured() {
  el('#featured').innerHTML = featuredGuides.map(([type,title,copy]) => {
    const image = medios?.get(destacadas.guias[type]);
    return `<button type="button" class="guide-card${image ? ' has-photo' : ''}" data-guide="${type}" aria-expanded="${guide === type}" aria-controls="guide-database" style="--accent:${groups[type].color}">
      ${image ? foto(image,{sizes:'(max-width: 760px) 50vw, 33vw',alt:'',tag:'span'}) : ''}
      <span class="guide-card-body"><span class="guide-symbol">${icon(groups[type].icon)}</span><h3>${title}</h3><p>${copy}</p>
      <span class="guide-count">${guideCount(type)}</span></span>
    </button>`;
  }).join('');
  if (guide) guideButton = el(`[data-guide="${guide}"]`);
}

function renderEditorial() {
  renderDistricts();
}

document.addEventListener('click',(event) => {
  const search = event.target.closest('[data-buscar-abrir]');
  if (search) {
    event.preventDefault();
    if (location.hash !== '#inicio') history.pushState(null,'','#inicio');
    setView('home');
    updateNavigation();
    catalogos?.enfocarBuscador();
    return;
  }
  const toggle = event.target.closest('[data-toggle]');
  if (toggle) {
    if (toggle.dataset.toggle === 'spoiler') changeSpoilers(!safeMode,toggle);
    else changeAdult(!adultMode,toggle);
    return;
  }
  const button = event.target.closest('button');
  if (!button) return;
  const {district, route, point, routeSave, routeEdit, progressRegion, portadaType, regionPage} = button.dataset;
  if (regionPage) {
    // Se recuerda el botón y la sección de origen para volver a ellos al cerrar.
    regionOpener = button;
    if (!location.hash.startsWith('#region-')) regionReturn = location.hash || '#regiones';
    if (location.hash !== '#region-' + regionPage) history.pushState(null,'','#region-' + regionPage);
    // pushState no lanza hashchange: la vista (página «regiones») se pone aquí.
    setView(viewFor(location.hash));
    openRegionPage(regionPage);
  }
  else if (button.hasAttribute('data-region-close')) {
    const id = regionPageId;
    regionPageId = undefined;
    el('#region-page').hidden = true;
    history.pushState(null,'',regionReturn);
    setView(viewFor(location.hash));
    updateNavigation();
    const opener = regionOpener?.isConnected && !regionOpener.closest('[hidden]') ? regionOpener
      : document.getElementById(regionReturn.slice(1))?.querySelector(`[data-region-page="${id}"]`) ?? el(`#districts [data-region-page="${id}"]`);
    opener?.scrollIntoView({block:'center',behavior:'instant'});
    opener?.focus({preventScroll:true});
  }
  else if (button.dataset.gallery !== undefined) {
    galleryTrigger = button;
    showGallery(Number(button.dataset.gallery));
    lightbox.showModal();
    focusGallery();
  }
  else if (district) showRegion(index.get(district).region);
  else if (portadaType) {
    scrollToMap();
    activeRoute = undefined;
    resetMapFilters();
    active.clear();
    active.add(portadaType);
    closeDetail(false);
    refresh();
    resetCamera();
    map.focus({preventScroll:true});
  }
  else if (progressRegion) showRegion(progressRegion,true);
  else if (route) setRoute(route);
  else if (routeSave) toggleSavedRoute(routeSave);
  else if (routeEdit) editRoute(routeEdit);
  else if (button.hasAttribute('data-close-dialog')) button.closest('dialog')?.close();
  else if (point) openOnMap(point,button);
  else if (button.hasAttribute('data-map-all')) showRegion('');
  else if (button.hasAttribute('data-route-clear')) {
    setRoute(undefined,false);
    map.focus({preventScroll:true});
  }
  else if (button.hasAttribute('data-map-pending')) {
    scrollToMap();
    resetMapFilters();
    activeRoute = undefined;
    onlyUnvisited = true;
    refresh();
    resetCamera();
    map.focus({preventScroll:true});
  }
});

const backupInput = el('#backup-file');
const backupStatus = el('#backup-status');

el('#backup-export').onclick = () => {
  const backup = createBackup(currentProgress());
  const url = URL.createObjectURL(new Blob([backup],{type:'application/json'}));
  const file = document.createElement('a');
  file.href = url;
  file.download = `atlas-leonida-progreso-${new Date().toISOString().slice(0,10)}.json`;
  document.body.append(file);
  file.click();
  file.remove();
  setTimeout(() => URL.revokeObjectURL(url),10000);
  backupStatus.textContent = 'Copia preparada. Busca el archivo JSON en tus descargas.';
};

el('#backup-import').onclick = () => backupInput.click();
backupInput.onchange = async () => {
  const [file] = backupInput.files;
  backupInput.value = '';
  if (!file) return;
  if (file.size > backupLimit) {
    backupStatus.textContent = 'El archivo supera el tamaño de una copia de seguridad del atlas.';
    return;
  }
  let imported;
  try {
    imported = readBackup(await file.text());
  } catch {
    backupStatus.textContent = 'El archivo no es una copia válida de Atlas Vice City GTAVI.';
    return;
  }
  const current = currentProgress();
  const merged = mergeBackup(current,imported);
  if (!write('progress',merged)) {
    backupStatus.textContent = 'El navegador no ha podido guardar la copia. Conserva tu archivo e inténtalo de nuevo.';
    return;
  }
  applyProgress(merged);
  const count = (progress) => progress.saved.length + progress.visited.length + progress.routes.length + progress.savedRoutes.length;
  const added = count(merged) - count(current);
  backupStatus.textContent = added === 0
    ? 'La copia no tenía marcas ni rutas nuevas.'
    : added === 1 ? 'Se ha añadido 1 elemento a este dispositivo.' : `Se han añadido ${added} elementos a este dispositivo.`;
};

const menuLinks = [...document.querySelectorAll('.navigation a,.mobile-dock a')];
function updateNavigation() {
  for (const link of menuLinks) {
    const current = link.hash === location.hash || (link.hash === '#regiones' && location.hash.startsWith('#region-'));
    link.classList.toggle('current',current);
    if (current) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
function regionFromHash() {
  const match = /^#region-([a-z0-9-]+)$/.exec(location.hash);
  if (match) openRegionPage(match[1],false);
  else if (regionPageId) {
    regionPageId = undefined;
    el('#region-page').hidden = true;
  }
  return Boolean(match);
}

// Enlaces antiguos a secciones retiradas (radio, noticias, ayuda…) van al inicio.
function knownHash() {
  if (viewFor(location.hash) !== 'page' || document.getElementById(pageFor(location.hash))?.matches('main>section')) return true;
  history.replaceState(null,'',location.pathname + location.search + '#inicio');
  setView('home');
  updateNavigation();
  return false;
}
knownHash();
addEventListener('hashchange',() => {
  knownHash();
  const view = viewFor(location.hash);
  setView(view,!location.hash.startsWith('#region-'));
  updateNavigation();
  regionFromHash();
});
updateNavigation();
document.querySelectorAll('[data-icon]').forEach((node) => node.insertAdjacentHTML('afterbegin',icon(node.dataset.icon)));
for (const name of regions) region.add(new Option(name,name));
renderEditorial();
buildRouteIndex();
updateSheet();
updatePanel();
renderFeatured();
el('#socials').innerHTML = socials.map(([name,symbol,url,handle]) => `<a class="social" aria-label="${name} ${handle}" href="${url}" target="_blank" rel="noopener">${icon(symbol)} ${name}</a>`).join('');
function finishCommunityPick(point) {
  if (!pickCommunityPoint) return;
  const done = pickCommunityPoint;
  pickCommunityPoint = undefined;
  pickStart = undefined;
  map.classList.remove('picking');
  el('#pick-point-hint').hidden = true;
  done(point);
}

function startCommunityPick(done) {
  pickCommunityPoint = done;
  closeDetail(false);
  map.classList.add('picking');
  el('#pick-point-hint').hidden = false;
  scrollToMap();
  map.focus({preventScroll:true});
}

map.addEventListener('pointerdown',(event) => {
  if (pickCommunityPoint) pickStart = {x:event.clientX,y:event.clientY};
},true);
map.addEventListener('click',(event) => {
  if (!pickCommunityPoint || event.target.closest('.map-ui') || !pickStart) return;
  event.stopPropagation();
  if (Math.hypot(event.clientX-pickStart.x,event.clientY-pickStart.y) > 5) return;
  const box = map.getBoundingClientRect();
  const x = Math.round((event.clientX-box.left-camera.x)/camera.z + worldLeft);
  const y = Math.round((event.clientY-box.top-camera.y)/camera.z + worldTop);
  if (x < worldLeft || x > worldLeft + worldW || y < worldTop || y > worldTop + worldH) {
    toast('Selecciona un punto dentro de la cartografía.');
    return;
  }
  finishCommunityPick({x,y});
},true);
map.addEventListener('keydown',(event) => {
  if (!pickCommunityPoint || event.target !== map || event.key !== 'Enter') return;
  event.preventDefault();
  const x = Math.round((camera.width/2-camera.x)/camera.z + worldLeft);
  const y = Math.round((camera.height/2-camera.y)/camera.z + worldTop);
  if (x >= worldLeft && x <= worldLeft + worldW && y >= worldTop && y <= worldTop + worldH) finishCommunityPick({x,y});
  else toast('Centra la cartografía antes de seleccionar un punto.');
});
el('#cancel-pick').onclick = () => finishCommunityPick();
map.addEventListener('pointerdown',(event) => { mapClickStart = {x:event.clientX,y:event.clientY}; });
map.addEventListener('click',(event) => {
  if (!mapClickStart || pickCommunityPoint || !(selected || selectedCluster)) return;
  if (event.target.closest('button,a,input,select,.map-ui,.map-point')) return;
  if (Math.hypot(event.clientX - mapClickStart.x,event.clientY - mapClickStart.y) > 5) return;
  closeDetail(false);
});

function hydrateFinds(rows) {
  const selectedId = selected?.id;
  for (let i = entries.length - 1; i >= 0; i--) {
    if (entries[i].type !== 'community') continue;
    index.delete(entries[i].id);
    entries.splice(i,1);
  }
  for (const row of rows) {
    if (row.kind !== 'find' || !Number.isInteger(row.x) || !Number.isInteger(row.y)) continue;
    const entry = {id:'community-' + row.id,type:'community',title:escapeText(row.title),rawTitle:row.title,
      body:escapeText(row.body),rawBody:row.body,region:row.region,x:row.x,y:row.y,source:'community',trust:'community',approx:true,spoiler:Boolean(row.spoiler)};
    entries.push(entry);
    index.set(entry.id,entry);
  }
  if (selectedId?.startsWith('community-')) {
    selected = index.get(selectedId);
    renderDetail();
  }
  buildRouteIndex();
  progressState = undefined;
  refresh();
  if (sharedId?.startsWith('community-') && index.has(sharedId) && !openedSharedFind) {
    openedSharedFind = true;
    showSharedPoint(sharedId);
  }
}

world.style.width = `${worldW}px`;
world.style.height = `${worldH}px`;
markControls();
displayCamera();
refresh();
new ResizeObserver(displayCamera).observe(map);
const sharedId = new URLSearchParams(location.search).get('p');
let openedSharedFind = false;
let pendingCatalogId;
function showSharedPoint(id) {
  if (!id) return;
  if (!index.has(id)) {
    // Puede ser un arma o un vehículo del catálogo, que llega bajo demanda.
    if (document.documentElement.dataset.catalogo !== 'listo') pendingCatalogId = id;
    // Los hallazgos de la comunidad llegan aparte (hydrateFinds).
    else if (!(comunidad && id.startsWith('community-'))) showSharedItem(id);
    return;
  }
  const entry = index.get(id);
  if (!contentVisible(entry)) {
    pendingSharedId = id;
    scrollToMap();
    toast(avisoOculto(entry));
  } else openOnMap(id,undefined);
}

// Un enlace a un arma o un vehículo sin punto en el mapa (como los de las fichas
// de Gemini que el catálogo tiene sin ubicación) abre su tarjeta del catálogo.
// Si está oculta, se abre su vista y se dice qué interruptor falta; si ya no
// existe, un aviso breve.
function showSharedItem(id) {
  const [vista,item] = elementos.get(id) ?? [];
  if (!item) {
    toast('Ese enlace es de una ficha que ya no está en el atlas.');
    return;
  }
  if (itemVisible(item)) {
    catalogos.abrir(vista,id,item.nombre);
    return;
  }
  pendingSharedId = id;
  if (location.hash !== '#' + vista) location.hash = '#' + vista;
  toast(avisoOculto(item,vista));
}
showSharedPoint(sharedId);
regionFromHash();
// Fotos del pack oficial: solo si esta copia tiene medios/ (no están en el repositorio).
cargarMedios().then((loaded) => {
  if (!loaded) return;
  medios = loaded;
  document.documentElement.classList.add('has-photos');
  el('#footer-credit').hidden = false;
  el('.panel-notice').append(` ${avisoImagenes.split(' · ')[0]}.`);
  renderDistricts();
  renderFeatured();
  progressState = undefined;
  renderProgress();
  if (selected) renderDetail();
  if (regionPageId) renderRegionPage();
  catalogos.fotos(loaded);
});
// Mapa en teselas (el del juego o, de reserva, el póster de Rockstar): solo si
// esta copia tiene medios/mapa.json. Mientras se lee, el SVG propio y sus
// rótulos esperan ocultos y el pie solo dice «Cuenta fan · No oficial»
// (index.html), para que no se vea un cambio de mapa; sin él, todo sigue con
// la cartografía propia. El crédito, el aviso y el enlace del pie salen de
// mapa.json (validarMapa solo admite los dos orígenes conocidos).
function mapSource(oficial) {
  map.classList.toggle('official-map',Boolean(oficial));
  map.classList.toggle('mapa-juego',oficial?.tipo === 'juego');
  const modo = !oficial ? 'propio' : oficial.tipo === 'juego' ? 'juego' : 'poster';
  if (modo !== labelMode) renderLabels(modo);
  el('#map-credit').hidden = !oficial;
  if (oficial) el('#map-credit').textContent = oficial.credito;
  for (const node of document.querySelectorAll('[data-map-source]')) {
    node.textContent = !oficial ? node.dataset.propio : node.dataset.mapSource === 'aviso' ? avisoDe(oficial) : oficial.credito + '.';
  }
  const enlace = el('#map-source-link');
  enlace.href = oficial ? oficial.fuente : enlace.dataset.propio;
  enlace.textContent = oficial ? oficial.enlace : enlace.dataset.propioTexto;
}
function dropOfficialMap() {
  teselas?.destruir();
  teselas = undefined;
  mapaOficial = null;
  mapSource(false);
  draw();
  ensureTerrain();
}
cargarMapa().then((loaded) => {
  map.classList.remove('map-pending');
  if (!loaded) {
    mapaOficial = null;
    mapSource(false);
    ensureTerrain();
    return;
  }
  mapaOficial = loaded;
  world.querySelector('.map-terrain')?.remove();
  world.classList.remove('terrain-ready');
  teselas = capaMapa(world,loaded,{fallo:dropOfficialMap,noche:night});
  mapSource(loaded);
  draw();
});
// Armas únicas, vehículos destacados y aeronaves con posición: llegan con
// catalogo.js (bajo demanda) y se suman al mapa sin bloquear la primera carga.
// Devuelve siempre la misma promesa: quien la espera ya tiene las fichas sumadas.
let catalogMerge;
// Con él llegan también las 362 fichas de la ronda 3 (atlas-ronda3.js), que
// van antes: si comparten id con una del catálogo, manda la de la ronda 3. Al
// final, las del informe de Gemini (atlas-gemini.js) que el catálogo no tiene,
// situadas junto a su ancla entre todas las anteriores.
// Capas de GTAVIMap: se piden al abrir el mapa, cuando el navegador queda libre.
// `data-capas` en <html> dice «listo» (o «error») para las comprobaciones.
function cargarCapasMapa() {
  capasCarga ??= new Promise((done) => (window.requestIdleCallback ?? ((next) => setTimeout(next,200)))(done,{timeout:1200}))
    .then(() => import('./capas.js')).then(({cargarCapas}) => cargarCapas()).then((datos) => {
      capasDatos = datos;
      for (const capa of datos.capas) for (const punto of capa.puntos) puntosCapas.set(punto.id,punto);
      document.documentElement.dataset.capas = 'listo';
      refresh(true);
    },(error) => {
      capasFallo = true;
      document.documentElement.dataset.capas = 'error';
      console.warn(error);
      renderCapas();
    });
  return capasCarga;
}
const mergeCatalog = () => (catalogMerge ??= Promise.all([import('./catalogo.js'),import('./atlas-ronda3.js'),import('./atlas-gemini.js')]).then(sumarCatalogo));
function sumarCatalogo([{fichasCatalogo,catalogoSources,armas,vehiculos},ronda,gemini]) {
  Object.assign(sources,catalogoSources);
  elementos = new Map([...armas.map((item) => [item.id,['armas',item]]),...vehiculos.map((item) => [item.id,['vehiculos',item]])]);
  const firstCommunity = entries.findIndex((entry) => entry.type === 'community');
  const seen = new Set(index.keys());
  const nuevas = [...sumarRonda3(ronda),...fichasCatalogo.map(ficha)];
  const added = [...nuevas,...sumarGemini(gemini,[...catalog,...nuevas])].filter((entry) => !seen.has(entry.id) && seen.add(entry.id));
  entries.splice(firstCommunity < 0 ? entries.length : firstCommunity,0,...added);
  for (const entry of added) index.set(entry.id,entry);
  // También en la lista de datos: el progreso de «Mi partida» las cuenta.
  catalog.push(...added);
  // «Mi partida»: los ids de las fichas de Gemini que ya están en el catálogo
  // (guardados o encontrados desde el 21/12) pasan a la ficha o al elemento que
  // las sustituye, y se guarda si había alguno.
  idsAntiguos = new Map([...Object.entries(gemini.enCatalogo),...Object.entries(sustituidas)]);
  ponerProgreso(traducirProgreso(currentProgress()));
  const guardado = readProgress();
  if (JSON.stringify(traducirProgreso(guardado)) !== JSON.stringify(guardado)) write('progress',currentProgress());
  buildRouteIndex();
  progressState = undefined;
  refresh(true);
  updateContentCounts();
  if (guide) renderGuide();
  renderDistricts();
  if (regionPageId) renderRegionPage();
  catalogos.cifras();
  document.documentElement.dataset.catalogo = 'listo';
  if (pendingCatalogId) {
    // Un enlace a una ficha de Gemini que ya está en el catálogo (o a una retirada
    // por repetida) abre la que la sustituye: su ficha del mapa o, si no tiene
    // punto, la tarjeta de su arma o vehículo.
    const id = idsAntiguos.get(pendingCatalogId) ?? pendingCatalogId;
    pendingCatalogId = undefined;
    showSharedPoint(id);
  }
}

catalogos = iniciarCatalogos({
  icon,groups,entries,reduceMotion,
  visible:contentVisible,
  visibleItem:itemVisible,
  fichaVisible:(id) => index.has(id) && contentVisible(index.get(id)),
  glyph:(entry) => glyph(entry,groups[entry.type].icon),
  openOnMap:(id,trigger) => openOnMap(id,trigger),
  catalogoCargado:mergeCatalog
});
if (sharedId && !index.has(sharedId) || document.documentElement.dataset.view === 'map') catalogos.cargarMapa().then(mergeCatalog);
if (document.documentElement.dataset.view === 'map') cargarCapasMapa();
// El catálogo, la radio y los personajes solo se traen cuando hacen falta: al
// abrir su vista, al usar el buscador o cuando las cifras del inicio (que los
// cuentan) se acercan a la pantalla. Así no pesan en la primera carga.
else {
  const cifrasInicio = el('#inicio-cifras');
  const cargarCifras = () => (window.requestIdleCallback ?? ((done) => setTimeout(done,200)))(() => catalogos.cargarTodo(),{timeout:1500});
  if (!cifrasInicio || !('IntersectionObserver' in window)) cargarCifras();
  else {
    const vigia = new IntersectionObserver((vistas) => {
      if (!vistas.some((vista) => vista.isIntersecting)) return;
      vigia.disconnect();
      cargarCifras();
    },{rootMargin:'0px 0px 120px 0px'});
    vigia.observe(cifrasInicio);
  }
}
// «Mi partida», las rutas, las guías y las regiones cuentan todas las fichas (y
// «Mi partida» traduce los ids antiguos al llegar el catálogo): si se abren
// directamente, vista.js ya ha puesto la vista y setView no lo pide.
if (document.documentElement.dataset.view === 'page' && pagesWithAllEntries.has(document.documentElement.dataset.page)) mergeCatalog();

if (comunidad) communityApp = setupCommunity({
  regions,isSpoilerFree:() => safeMode,pickPoint:startCommunityPick,
  hydrate:hydrateFinds,canOpen:(id) => index.has(id) && contentVisible(index.get(id))
});
