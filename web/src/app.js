import { groups, regions, entries as catalog, sources, featuredGuides, news, socials, directories, trustLabels } from './data.js';
import { districts, itineraries, characters, editionGuide, media, questions } from './editorial.js';
import { backupLimit, createBackup, mergeBackup, readBackup } from './progress.js';
import {cleanRoutes, cleanSavedRoutes, escapeText, routeLimit, stopLimit} from './routes.js';
import {setupCommunity} from './community.js';
import { mapRaster, radioStations } from './atlas-update.js';
import { leonidaSvg, rasterTerrain, regionLabels } from './mapa.js';
import { avisoImagenes, cargarMedios, destacadas, foto, marcarCargadas } from './medios.js';
import { avisoMapa, capaMapa, cargarMapa, creditoMapa } from './mapa-oficial.js';
import { escenaRegion, scene } from './postales.js';

const icons = {
  phone:'<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  download:'<path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"/>',
  upload:'<path d="M12 16V4m-4 4 4-4 4 4M4 16v4h16v-4"/>',
  route:'<circle cx="5" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 6h9a3 3 0 0 1 0 6H8a3 3 0 0 0 0 6h9"/>',
  music:'<path d="M9 18V6l11-3v12M9 12l11-3"/><ellipse cx="6" cy="18" rx="3" ry="2"/><ellipse cx="17" cy="15" rx="3" ry="2"/>',
  map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>',
  book:'<path d="M12 6c-3-3-7-3-10-1v14c3-2 7-2 10 1 3-3 7-3 10-1V5c-3-2-7-2-10 1Zm0 0v14"/>',
  news:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8m-8 4h8m-8 4h4"/>',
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
  image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 17-5-5-9 8"/>'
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

const initialProgress = readProgress();
const opened = new Set(initialProgress.visited);
const bookmarked = new Set(initialProgress.saved);
let personalRoutes = initialProgress.routes;
let savedRoutes = new Set(initialProgress.savedRoutes);

function currentProgress() {
  return {saved:[...bookmarked],visited:[...opened],routes:personalRoutes,savedRoutes:[...savedRoutes]};
}

function applyProgress(progress) {
  bookmarked.clear();
  opened.clear();
  for (const id of progress.saved) bookmarked.add(id);
  for (const id of progress.visited) opened.add(id);
  personalRoutes = progress.routes;
  savedRoutes = new Set(progress.savedRoutes);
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

function normalize(text) {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim();
}

function matching(entry, query) {
  const code = safeMode ? '' : entry.code ?? '';
  const haystack = normalize(`${entry.rawTitle ?? entry.title} ${entry.region} ${groups[entry.type].label} ${entry.subtype ?? ''} ${entry.rawBody ?? entry.body} ${code}`);
  return normalize(query).split(/\s+/).every((token) => haystack.includes(token));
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

// «Capítulo N · contiene spoilers» con capítulo 2 en adelante y «Contiene
// spoilers» en las de capítulo 1 marcadas con `spoiler` (tras la historia o
// tras una misión de capítulo desconocido).
function spoilerText(entry) {
  if ((entry.capitulo ?? 1) > 1) return `Capítulo ${entry.capitulo} · contiene spoilers`;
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
  return entry.chapter && (entry.capitulo ?? 1) <= 1 ? ' · Capítulo ' + entry.chapter : '';
}

function evidenceMatches(entry, value) {
  const confirmed = entry.trust === 'official' || entry.trust === 'verified';
  return !value || (value === 'confirmed' ? confirmed : !confirmed);
}

function hasMapFilters() {
  return Boolean(input.value.trim() || region.value || onlySaved || onlyUnvisited || mapEvidence.value ||
    officialOnly.checked || active.size !== Object.keys(groups).length);
}

function refresh() {
  const scope = activeRoute?.points ?? entries;
  const facets = scope.filter((entry) => contentVisible(entry) && (!region.value || entry.region === region.value) &&
    (!onlySaved || bookmarked.has(entry.id)) && (!onlyUnvisited || !opened.has(entry.id)) &&
    (!officialOnly.checked || entry.mapped) && evidenceMatches(entry,mapEvidence.value) && matching(entry,input.value));
  filtered = facets.filter((entry) => active.has(entry.type));
  if (input.value.trim() && !activeRoute) {
    const query = normalize(input.value);
    const rank = (entry) => {
      const title = normalize(entry.rawTitle ?? entry.title);
      return title === query ? 0 : title.startsWith(query) ? 1 : title.includes(query) ? 2 : 3;
    };
    filtered.sort((a,b) => rank(a) - rank(b));
  }
  if ((selected && !filtered.includes(selected)) || selectedCluster?.some((entry) => !filtered.includes(entry))) closeDetail(false);
  renderFilters(facets);
  renderList();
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
  results.innerHTML = filtered.length ? filtered.map((entry) => {
    const group = groups[entry.type];
    const status = opened.has(entry.id) ? icon('check') : bookmarked.has(entry.id) ? icon('bookmark') : '';
    return `<button type="button" class="result" data-id="${entry.id}" aria-current="${selected === entry}" style="--accent:${group.color}">
      <span class="result-icon">${icon(group.icon)}</span><span><span class="result-name">${entry.title}</span><span class="result-area">${entry.region} · ${trustLabels[entry.trust][0]}${contentNote(entry)}</span></span><span class="status-icon">${status}</span>
    </button>`;
  }).join('') : `<div class="empty empty-state">${icon('search')}<p>No hay resultados con estos filtros.</p><p class="empty-hint">Prueba con otra palabra o pulsa «Mostrar todo» en las categorías.</p></div>`;
  results.scrollTop = scrollTop;
}

function displayCamera() {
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
    resetCamera();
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
  stopCamera();
  camera.z = camera.base;
  camera.x = camera.width / 2 - worldW * camera.z * .5;
  camera.y = camera.height / 2 - worldH * camera.z * .5;
  hidePreview();
  draw();
}

function stopCamera() {
  cancelAnimationFrame(cameraFrame);
  cameraFrame = undefined;
}

function zoom(factor, x = camera.width/2, y = camera.height/2) {
  stopCamera();
  const next = Math.min(camera.base * maxZoom,Math.max(camera.base * minZoom,camera.z * factor));
  const ratio = next / camera.z;
  camera.x = x - (x - camera.x) * ratio;
  camera.y = y - (y - camera.y) * ratio;
  camera.z = next;
  limitPan();
  hidePreview();
  draw();
}

function centerOn(x,y,nextZoom,panelSpace = 0,drop = 0) {
  stopCamera();
  const start = {x:camera.x,y:camera.y,z:camera.z};
  const end = {
    x: (camera.width - panelSpace)/2 - (x - worldLeft)*nextZoom,
    y: camera.height / 2 + drop - (y - worldTop)*nextZoom,
    z: nextZoom
  };
  const started = performance.now();
  function frame(time) {
    const progress = reduceMotion.matches ? 1 : Math.min(1,(time-started)/260);
    const ease = 1 - (1-progress)**3;
    for (const prop of ['x','y','z']) camera[prop] = start[prop]+(end[prop]-start[prop])*ease;
    limitPan();
    draw();
    cameraFrame = progress < 1 ? requestAnimationFrame(frame) : undefined;
  }
  cameraFrame = requestAnimationFrame(frame);
}

function clusterPoints() {
  const distance = (camera.z / camera.base < 4.5 ? 35 : 25) / camera.z;
  const next = [];
  const pool = [...filtered];
  while (pool.length) {
    const first = pool.shift();
    const nearby = [first];
    for (let i = pool.length - 1; i >= 0; i--) {
      const point = pool[i];
      if (point === selected || first === selected) continue;
      if (Math.hypot(first.x - point.x,first.y - point.y) < distance) nearby.push(...pool.splice(i,1));
    }
    next.push({
      key: nearby.map((item) => item.id).join('|'),
      entries: nearby,
      x: nearby.reduce((sum,item) => sum + item.x,0) / nearby.length,
      y: nearby.reduce((sum,item) => sum + item.y,0) / nearby.length
    });
  }
  clustered = next;
}

function renderMarkers() {
  const previous = new Map(markerNodes.map((node) => [node.point.key,node.button]));
  markerNodes = clustered.map((point) => {
    const button = previous.get(point.key) ?? document.createElement('button');
    previous.delete(point.key);
    const [entry] = point.entries;
    const group = groups[entry.type];
    const isCluster = point.entries.length > 1;
    button.type = 'button';
    button.className = `map-point${isCluster ? ' cluster' : ' pin'}${!isCluster && opened.has(entry.id) ? ' is-visited' : ''}`;
    const mixed = [...new Set(point.entries.map((item) => item.type))];
    const colors = mixed.map((type) => groups[type].color);
    button.style.setProperty('--accent',isCluster ? colors[0] : group.color);
    button.style.setProperty('--ring',mixed.length > 1
      ? `conic-gradient(${colors.map((color,i) => `${color} ${i/colors.length*100}% ${(i+1)/colors.length*100}%`).join(',')})`
      : group.color);
    const step = activeRoute && !isCluster ? activeRoute.points.indexOf(entry) + 1 : 0;
    button.setAttribute('aria-label',step ? `Parada ${step}: ${entry.title}` : isCluster ? `${point.entries.length} ubicaciones cerca de ${entry.title}` : entry.title);
    if (isCluster) button.removeAttribute('aria-current');
    else button.setAttribute('aria-current',String(entry === selected));
    const markerContent = isCluster ? String(point.entries.length) : step ? String(step) : icon(group.icon);
    if (button.dataset.content !== markerContent) {
      button.innerHTML = isCluster ? markerContent : pinShape + `<span class="pin-glyph">${markerContent}</span>`;
      button.dataset.content = markerContent;
    }
    button.classList.toggle('route-stop-marker',Boolean(step));
    button.classList.toggle('pending-marker',!isCluster && !evidenceMatches(entry,'confirmed'));
    button.onpointerenter = (event) => { if (event.pointerType === 'mouse') showPreview(point); };
    button.onpointerleave = hidePreview;
    button.onfocus = () => showPreview(point);
    button.onblur = hidePreview;
    button.onclick = () => {
      hidePreview();
      if (!isCluster) {
        selectEntry(entry,button,false);
      } else {
        const nextZoom = Math.min(camera.base * maxZoom,camera.z * 1.95);
        const staysGrouped = point.entries.every((item) => Math.hypot(item.x - entry.x,item.y - entry.y) * nextZoom < 25);
        if (staysGrouped || camera.z >= camera.base * maxZoom * .95) showCluster(point,button);
        else centerOn(point.x,point.y,nextZoom);
      }
    };
    if (!button.parentNode) markers.append(button);
    return {button,point};
  });
  previous.forEach((button) => button.remove());
}

const labelPoints = regionLabels;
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
el('#map-labels').innerHTML = labelPoints.map(([label]) => `<span class="map-label">${label}</span>`).join('');
const labels = [...el('#map-labels').children];

function draw() {
  if (!ready) return;
  world.style.transform = `translate3d(${camera.x}px,${camera.y}px,0) scale(${camera.z})`;
  teselas?.actualizar(camera);
  if (activeRoute) {
    routeLine.setAttribute('points',activeRoute.points.filter(contentVisible).map((point) => fromWorld(point.x,point.y).join(',')).join(' '));
  }
  const ratio = camera.z/camera.base;
  const bucket = Math.round(Math.log2(ratio)*12);
  if (bucket !== clusterZoom) {
    clusterZoom = bucket;
    clusterPoints();
    renderMarkers();
  }
  for (const {button,point} of markerNodes) {
    const [x,y] = fromWorld(point.x,point.y);
    button.style.left = `${x}px`;
    button.style.top = `${y}px`;
    button.hidden = x < -15 || y < -15 || x > camera.width + 15 || y > camera.height + 15;
  }
  if (!teselas) labelPoints.forEach(([,x,y],i) => {
    const [px,py] = fromWorld(x,y);
    labels[i].style.left = `${px}px`;
    labels[i].style.top = `${py}px`;
    labels[i].hidden = ratio > 2.2 || px < 50 || py < 57 || px > camera.width - 50 || py > camera.height - 26;
  });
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
  preview.innerHTML = point.entries.length === 1 ?
    `<strong>${entry.title}</strong><small>${groups[entry.type].one} · ${entry.region}<br>${trustLabels[entry.trust][0]} · ${referenceText(entry)}${contentNote(entry)}</small>` :
    `<strong>${point.entries.length} ubicaciones</strong><small>${point.entries.slice(0,3).map((item) => item.title).join(' · ')}${point.entries.length > 3 ? '…' : ''}</small>`;
  preview.hidden = false;
  positionPreview();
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
      <div class="cluster-entries">${selectedCluster.map((entry) => `<button type="button" class="minor" data-action="cluster-entry" data-id="${entry.id}">${icon(groups[entry.type].icon)} ${entry.title}</button>`).join('')}</div>`;
    detail.hidden = false;
    positionDetail();
    return;
  }
  if (!selected) {
    detail.hidden = true;
    return;
  }
  const group = groups[selected.type];
  const saved = bookmarked.has(selected.id);
  const visited = opened.has(selected.id);
  const kind = `${group.one}${selected.subtype && selected.subtype !== group.one ? ' · ' + selected.subtype : ''}${chapterText(selected)}`;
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
    ${selected.reviewedAt ? `<p class="source-date">Revisión editorial · ${selected.reviewedAt}</p>` : ''}`;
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
  // Con el mapa oficial, abajo queda libre el crédito «Mapa: Rockstar Games».
  const bottom = camera.height - (mapaOficial ? 26 : 10);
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

function setView(view) {
  const root = document.documentElement;
  if (root.dataset.view === view) return false;
  root.dataset.view = view;
  if (view === 'map') {
    scrollTo(0,0);
    displayCamera();
  }
  dispatchEvent(new CustomEvent('atlas:view',{detail:view}));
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

function changeSpoilers(value) {
  safeMode = value;
  showCode = false;
  write('hideSpoilers',safeMode);
  markControls();
  contentChanged(el('#spoiler'));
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
  communityApp?.render();
  const pending = pendingSharedId && index.get(pendingSharedId);
  if (pending && contentVisible(pending)) {
    pendingSharedId = undefined;
    openOnMap(pending.id,trigger);
  }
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

const mapInputs = {
  pointerdown(event) {
    if (event.target.closest('button,a,input,.map-ui') || event.button > 0) return;
    stopCamera();
    hidePreview();
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    map.setPointerCapture(event.pointerId);
    map.classList.add('dragging');
    drag = {x:event.clientX,y:event.clientY};
  },
  pointermove(event) {
    if (!pointers.has(event.pointerId)) return;
    const old = pointers.get(event.pointerId);
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    if (pointers.size === 2) {
      const other = [...pointers].find(([key]) => key !== event.pointerId)[1];
      const before = Math.hypot(old.x-other.x,old.y-other.y);
      const after = Math.hypot(event.clientX-other.x,event.clientY-other.y);
      const bounds = map.getBoundingClientRect();
      if (before > 1 && after > 1) zoom(after/before,(event.clientX+other.x)/2-bounds.left,(event.clientY+other.y)/2-bounds.top);
      return;
    }
    if (drag) {
      camera.x += event.clientX - drag.x;
      camera.y += event.clientY - drag.y;
      drag = {x:event.clientX,y:event.clientY};
      limitPan();
      draw();
    }
  }
};

for (const [name,handler] of Object.entries(mapInputs)) map.addEventListener(name,handler);
for (const name of ['pointerup','pointercancel','lostpointercapture']) map.addEventListener(name,(event) => {
  pointers.delete(event.pointerId);
  drag = pointers.size ? [...pointers.values()][0] : undefined;
  map.classList.toggle('dragging',pointers.size > 0);
});
map.addEventListener('wheel',(event) => {
  if (event.target.closest('.detail,.map-preview')) return;
  event.preventDefault();
  const box = map.getBoundingClientRect();
  const delta = event.deltaMode === 1 ? event.deltaY * 33 : event.deltaY;
  zoom(Math.min(1.25,Math.max(.8,Math.pow(1.0018,-delta))),event.clientX-box.left,event.clientY-box.top);
},{passive:false});
map.addEventListener('keydown',(event) => {
  if (event.target !== map) return;
  const delta = {ArrowLeft:[45,0],ArrowRight:[-45,0],ArrowUp:[0,45],ArrowDown:[0,-45]}[event.key];
  if (delta) {
    event.preventDefault();
    stopCamera();
    camera.x += delta[0];
    camera.y += delta[1];
    limitPan();
    draw();
  }
  if (['+','=','-','Home'].includes(event.key)) {
    event.preventDefault();
    if (event.key === 'Home') resetCamera();
    else zoom(event.key === '-' ? 1/1.5 : 1.5);
  }
});

el('#zoom-in').onclick = () => zoom(1.5);
el('#zoom-out').onclick = () => zoom(1/1.5);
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
el('#layer').onclick = () => {
  night = !night;
  write('night',night);
  markControls();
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
input.oninput = refresh;
region.onchange = () => {
  refresh();
  if (!region.value) resetCamera();
  else if (filtered.length) {
    const points = filtered.find((item) => item.type === 'place') ?? filtered[0];
    centerOn(points.x,points.y,camera.base*1.75);
  }
};
results.onclick = (event) => {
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
    selectEntry(index.get(button.dataset.id),focusedFrom);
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
    toggleProgressMark(selected.id, action === 'save');
  }
  renderDetail();
  detail.querySelector(`[data-action="${action}"]`)?.focus({preventScroll:true});
};

function toggleProgressMark(id, save = false) {
  const marks = save ? bookmarked : opened;
  const wasMarked = marks.has(id);
  if (wasMarked) marks.delete(id);
  else marks.add(id);
  const persisted = write('progress',currentProgress());
  const message = save
    ? (wasMarked ? 'Ficha eliminada de guardados.' : 'Ficha guardada.')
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
  if (event.key === '/' && !routeEditor.open && !el('#find-dialog')?.open && !event.altKey && !event.metaKey && !event.ctrlKey && !event.target.closest('input,textarea,select,[contenteditable]')) {
    event.preventDefault();
    input.focus();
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
  renderPortada(visible);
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

// Recuento real de la portada «Lo que encontrarás».
const portadaTypes = ['safe','weapon','vehicle','collectible','secret','activity',...(comunidad ? ['community'] : [])];
let portadaState;
function renderPortada(visible) {
  const counts = byGroup(entries.filter(contentVisible));
  const state = JSON.stringify([counts,visible.length]);
  if (state === portadaState) return;
  portadaState = state;
  el('#portada-total').textContent = entries.filter(contentVisible).length;
  el('#portada-categories').style.setProperty('--n',portadaTypes.length);
  el('#portada-categories').innerHTML = portadaTypes.map((type,i) => {
    const group = groups[type];
    return `<li style="--i:${i};--accent:${group.color}"><button type="button" class="ring-item" data-portada-type="${type}">
      <span class="ring-icon">${icon(group.icon)}</span><strong>${counts[type]}</strong><span>${group.label}</span></button></li>`;
  }).join('');
}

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
  el('#characters').innerHTML = characters.map(([name,role,bio,id]) => `
    <article class="profile-card"><span class="profile-role">${role}</span><h3>${name}</h3><p>${bio}</p>
      ${id ? `<button type="button" class="quiet" data-point="${id}" aria-label="Ver región de ${name} en el mapa">${icon('pin')} Ver región</button>` : ''}
    </article>`).join('');
  el('#editions').innerHTML = editionGuide.map(([name,body,href,id]) => `
    <article><h4>${name}</h4><p>${body}</p>
      <div class="edition-actions"><a class="quiet" href="${href}" target="_blank" rel="noopener">${icon('external')} Ficha oficial</a>
      ${id ? `<button class="quiet" type="button" data-point="${id}">${icon('pin')} Ocean Beach</button>` : ''}</div>
    </article>`).join('');
  el('#media-grid').innerHTML = media.map(([symbol,title,body,href]) => `
    <a href="${href}" class="media-card" target="_blank" rel="noopener noreferrer">
      <span class="media-icon">${icon(symbol)}</span><div><h3>${title}</h3><p>${body}</p></div>
    </a>`).join('');
  el('#questions').innerHTML = questions.filter((item) => comunidad || item[2] !== null).map(([question,answer,sinComunidad]) => `
    <details class="faq-item"><summary>${question}${icon('chevron')}</summary><p>${comunidad ? answer : sinComunidad ?? answer}</p></details>`).join('');
  el('#radio-stations').innerHTML = radioStations.map(([name,genre,body]) => `
    <article class="profile-card"><span class="profile-role">${genre}</span><h3>${name}</h3><p>${body}</p></article>`).join('');
}

document.addEventListener('click',(event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const {district, route, point, routeSave, routeEdit, progressRegion, portadaType, regionPage} = button.dataset;
  if (regionPage) {
    // Se recuerda el botón y la sección de origen para volver a ellos al cerrar.
    regionOpener = button;
    if (!location.hash.startsWith('#region-')) regionReturn = location.hash || '#regiones';
    if (location.hash !== '#region-' + regionPage) history.pushState(null,'','#region-' + regionPage);
    openRegionPage(regionPage);
  }
  else if (button.hasAttribute('data-region-close')) {
    const id = regionPageId;
    regionPageId = undefined;
    el('#region-page').hidden = true;
    history.pushState(null,'',regionReturn);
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
    backupStatus.textContent = 'El archivo no es una copia válida de Atlas Leonida.';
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

addEventListener('hashchange',() => {
  const view = viewFor(location.hash);
  const changed = setView(view);
  updateNavigation();
  if (regionFromHash()) return;
  if (!changed) return;
  if (view === 'home') scrollTo(0,0);
  else if (view === 'page') document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({block:'start'});
});
updateNavigation();
document.querySelectorAll('[data-icon]').forEach((node) => node.insertAdjacentHTML('afterbegin',icon(node.dataset.icon)));
for (const name of regions) region.add(new Option(name,name));
renderEditorial();
buildRouteIndex();
updateSheet();
updatePanel();
renderFeatured();
el('#news').innerHTML = news.map(([date,title,copy,url]) => `<a class="news-card" href="${url}" target="_blank" rel="noopener">
  <small>${date}</small><h3>${title}</h3><p>${copy}</p></a>`).join('');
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
  for (const entry of entries.splice(catalog.length)) index.delete(entry.id);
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
function showSharedPoint(id) {
  if (!index.has(id)) return;
  const entry = index.get(id);
  if (!contentVisible(entry)) {
    pendingSharedId = id;
    scrollToMap();
    toast(entry.adulto && !adultMode ? 'La ubicación es +18. Activa «+18» en el mapa para verla.' : 'La ubicación incluye spoilers. Actívalos en el mapa para verla.');
  } else openOnMap(id,undefined);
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
});
// Mapa oficial (póster de Rockstar en teselas): solo si esta copia tiene
// medios/mapa.json. Mientras se lee, el SVG propio y sus rótulos esperan
// ocultos y el pie solo dice «Cuenta fan · No oficial» (index.html), para que
// no se vea un cambio de mapa; sin él, todo sigue con la cartografía propia.
function mapSource(oficial) {
  map.classList.toggle('official-map',oficial);
  el('#map-credit').hidden = !oficial;
  el('#map-credit').textContent = creditoMapa;
  for (const node of document.querySelectorAll('[data-map-source]')) {
    node.textContent = !oficial ? node.dataset.propio : node.dataset.mapSource === 'aviso' ? avisoMapa : creditoMapa + '.';
  }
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
  teselas = capaMapa(world,loaded,{fallo:dropOfficialMap});
  mapSource(true);
  draw();
});
if (comunidad) communityApp = setupCommunity({
  regions,isSpoilerFree:() => safeMode,pickPoint:startCommunityPick,
  hydrate:hydrateFinds,canOpen:(id) => index.has(id) && contentVisible(index.get(id))
});
