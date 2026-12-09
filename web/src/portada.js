// Portada narrativa (#inicio): un mapa de papel se despliega, se convierte en
// Leonida, se inclina y la cámara visita cada región. Todo es diseño propio
// (SVG, CSS y degradados). Con «reducir movimiento» se muestra estática.
import { entries } from './data.js';
import { leonidaSvg, rasterTerrain, worldBox } from './mapa.js';
import { avisoImagenes, cargarMedios, destacadas, foto } from './medios.js';
import { postal } from './postales.js';

const el = (selector) => document.querySelector(selector);
const story = el('#story');
const stage = story.querySelector('.story-stage');
const plane = el('#story-plane');
const paper = el('#story-paper');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const compact = matchMedia('(max-width: 760px)');
const byId = new Map(entries.map((entry) => [entry.id,entry]));

const stops = [
  {id:'vice-city',title:'VICE CITY',scene:'vice',focus:[628,600]},
  {id:'mount-kalaga',title:'MOUNT KALAGA',scene:'kalaga',focus:[432,272]},
  {id:'ambrosia',title:'AMBROSIA',scene:'ambrosia',focus:[505,405]},
  {id:'grassrivers',title:'GRASSRIVERS',scene:'grassrivers',focus:[405,790]},
  {id:'port-gellhorn',title:'PORT GELLHORN',scene:'port',focus:[252,420]},
  {id:'leonida-keys',title:'LEONIDA KEYS',scene:'keys',focus:[380,1028]}
].map((stop) => ({...stop,place:byId.get(stop.id)})).filter((stop) => stop.place).map((stop) => ({...stop,region:stop.place.region}));

// «La gente de Leonida»: solo nombre y una línea neutra, nunca Lucia ni Jason.
export const personas = ['Real Dimez','DreQuan Priest','Raul Bautista','Boobie Ike','Brian Heder','Cal Hampton'];
// Punto de interés horizontal de cada foto para el recorte vertical de la tarjeta.
// Boobie Ike y Brian Heder no tienen foto permitida y usan iniciales.
const encuadre = {'Real Dimez':'22%','DreQuan Priest':'50%','Raul Bautista':'80%','Cal Hampton':'84%'};
let medios = null;
const loadedStops = new Set();
let pinsLoaded = false;
const caption = (stop) => `Saludos desde ${stop.place.title}`;
// Fondos a pantalla completa: en vertical la foto se recorta y necesita más ancho.
const cover = '(max-aspect-ratio: 16/9) calc(100vh * 1.78), 100vw';

function emblem() {
  return `<svg viewBox="0 0 200 200" role="img" aria-label="Emblema de GTA 6 Español, Atlas de Leonida">
    <defs><path id="emblem-ring" d="M100 100m-74 0a74 74 0 1 1 148 0a74 74 0 1 1-148 0"/>
    <linearGradient id="emblem-fill" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5fa8"/><stop offset="1" stop-color="#ff9a5c"/></linearGradient></defs>
    <circle cx="100" cy="100" r="96" fill="#1b0f3a" opacity=".55"/><circle cx="100" cy="100" r="94" fill="none" stroke="#fff" stroke-width="2.5"/>
    <circle cx="100" cy="100" r="60" fill="none" stroke="#64e4d5" stroke-width="2" stroke-dasharray="3 5"/>
    <text class="emblem-text"><textPath href="#emblem-ring">GTA 6 ESPAÑOL · ATLAS DE LEONIDA · GTA 6 ESPAÑOL ·</textPath></text>
    <path d="M100 52 110 92l40 8-40 8-10 40-10-40-40-8 40-8Z" fill="url(#emblem-fill)"/><path d="M100 52v96M52 100h96" stroke="#1b0f3a" stroke-width="1.5" opacity=".5"/>
    <circle cx="100" cy="100" r="6" fill="#fff"/></svg>`;
}

// Paleta de papel para el mapa plegado, embebida porque se usa como imagen.
const paperStyle = `<style>.lm-shallow,.lm-coast,.lm-river,.lm-road,.lm-road-casing,.lm-road-minor,.lm-grid-line,.lm-relief,.lm-runway{fill:none}
.lm-shallow{stroke:#bcd6dc;stroke-width:8}.lm-shallow-out{display:none}.lm-coast{stroke:#7a8c86;stroke-width:1.2}.lm-land{fill:#f1e4c4}
.lm-forest{fill:#d9d6a6;opacity:.6}.lm-marsh{fill:#cfd9b0;opacity:.6}.lm-marsh-texture{opacity:.5}.lm-marsh-mark{stroke:#8ea27a;stroke-width:1}
.lm-relief{stroke:#b9a27a;stroke-width:1}.lm-urban{fill:#e9cfb2;opacity:.8}.lm-water{fill:#bcd6dc}.lm-river{stroke:#9cc3cf;stroke-width:1.6}
.lm-road-casing{stroke:#f1e4c4;stroke-width:4}.lm-road{stroke:#c8694a;stroke-width:2}.lm-road-minor{stroke:#b08a6a;stroke-width:1;stroke-dasharray:4 3}
.lm-runway{stroke:#9a8a70;stroke-width:2.5}.lm-block{fill:#dcbf9e}.lm-block-core{fill:#cfa983}.lm-shield rect{fill:#fff;stroke:#c8694a}.lm-shield text{font:700 8px sans-serif;text-anchor:middle;fill:#7a3a2a}
.lm-sea{font:700 13px sans-serif;letter-spacing:5px;fill:#7fa6b0;text-anchor:middle}.lm-lake{font:italic 7px sans-serif;fill:#6f97a3;text-anchor:middle}</style>`;
const paperImage = 'data:image/svg+xml,' + encodeURIComponent(leonidaSvg({id:'papel',className:'papel'}).replace(/(<svg[^>]*>)/,`$1${paperStyle}`));

function build() {
  plane.innerHTML = leonidaSvg({id:'portada-base',className:'story-map',layers:'base',grid:true}) +
    leonidaSvg({id:'portada-mapa',className:'story-map story-top',labels:true,layers:'top'}) +
    stops.map((stop,i) => `<button type="button" class="story-pin" data-district="${stop.id}" style="--x:${stop.focus[0] - worldBox.left};--y:${stop.focus[1] - worldBox.top};--r:${(i % 2 ? 4 : -5)}deg"
      aria-label="Abrir el mapa en ${stop.place.title}" tabindex="-1">${postal({region:stop.region,caption:caption(stop),uid:`pin-${i}`,tag:'span'})}</button>`).join('');
  paper.innerHTML = Array.from({length:4},(_,i) => `<div class="paper-panel" style="--i:${i};background-image:url(&quot;${paperImage}&quot;)"></div>`).join('');
  el('#story-emblem').innerHTML = emblem();
  el('#story-backdrops').innerHTML = stops.map((_,i) => `<div class="story-backdrop" data-backdrop="${i}"></div>`).join('');
  el('#story-stops').innerHTML = stops.map((stop,i) => `<li class="story-stop" data-stop="${i}">
    <div class="story-card" style="--r:${i % 2 ? 3 : -4}deg">${postal({region:stop.region,caption:caption(stop),uid:`stop-${i}`})}</div>
    <div class="story-copy"><p class="story-kicker"><span>${String(i + 1).padStart(2,'0')} / ${String(stops.length).padStart(2,'0')}</span> Leonida</p><h2>${stop.title}</h2><p>${stop.place.body}</p>
    <button type="button" class="pill pill-outline" data-district="${stop.id}">Ver ${stop.place.title} en el mapa</button></div></li>`).join('');
  el('#story-pins').innerHTML = stops.map((stop) => `<button type="button" class="pill pill-outline" data-district="${stop.id}">${stop.place.title}</button>`).join('');
  renderCollage();
  renderPeople();
}

function renderCollage() {
  el('#cierre-collage').innerHTML = stops.map((stop,i) => `<div class="collage-card" style="--i:${i - (stops.length - 1) / 2}">${postal({region:stop.region,caption:caption(stop),uid:`cierre-${i}`,image:medios?.postal(stop.region)})}</div>`).join('');
}

function initials(name) {
  return name.split(' ').map((part) => part[0]).join('');
}

function renderPeople() {
  el('#gente-track').innerHTML = personas.map((name,i) => {
    const image = medios?.persona(name);
    const art = image ? foto(image,{sizes:'(max-width: 760px) 78vw, 380px',className:'persona-foto'})
      : `<div class="persona-foto persona-sustituto" aria-hidden="true"><span>${initials(name)}</span></div>`;
    return `<li class="persona" style="--i:${i};--fx:${encuadre[name] ?? '50%'}">${art}<div class="persona-texto"><h3>${name}</h3><p>Personaje presentado por Rockstar Games</p></div></li>`;
  }).join('');
  updateCarousel();
}

// Carga diferida: el fondo y la postal de cada parada se piden al acercarse.
function loadStop(i) {
  if (!medios || loadedStops.has(i) || !stops[i]) return;
  loadedStops.add(i);
  const stop = stops[i];
  const background = medios.fondo(stop.region);
  if (background && animated) el(`[data-backdrop="${i}"]`).innerHTML = foto(background,{sizes:cover,loading:'eager',alt:''});
  const card = story.querySelector(`.story-stop[data-stop="${i}"] .story-card`);
  card.innerHTML = postal({region:stop.region,caption:caption(stop),uid:`stop-${i}`,image:medios.postal(stop.region),loading:animated ? 'eager' : 'lazy'});
}

function loadPins() {
  if (!medios || pinsLoaded) return;
  pinsLoaded = true;
  plane.querySelectorAll('.story-pin').forEach((pin,i) => {
    const stop = stops[i];
    pin.innerHTML = postal({region:stop.region,caption:caption(stop),uid:`pin-${i}`,tag:'span',image:medios.postal(stop.region),loading:'eager'});
  });
}

function applyMedia() {
  if (!medios) return;
  story.classList.add('has-photos');
  el('#story-credit').hidden = false;
  const hero = medios.get(destacadas.hero) ?? medios.fondo('Vice City');
  // Fuera de la portada (mapa o páginas) la foto espera a que #inicio se muestre.
  const home = document.documentElement.dataset.view === 'home';
  if (hero) el('#story-hero').innerHTML = foto(hero,{sizes:cover,loading:home ? 'eager' : 'lazy',priority:home,alt:''});
  el('.cierre-notice').textContent = `${avisoImagenes} · Sin relación con Rockstar Games`;
  renderCollage();
  renderPeople();
  if (!animated) stops.forEach((_,i) => loadStop(i));
  else {
    measure();
    schedule();
  }
}

// Relieve rasterizado para el plano de la portada (una sola vez por tamaño).
let terrainScale;
async function paintTerrain() {
  const scale = Math.min(2,Math.max(1,layout?.base ?? 1.2));
  if (terrainScale && Math.abs(terrainScale - scale) < .2) return;
  terrainScale = scale;
  const canvas = await rasterTerrain('portada',scale);
  if (!canvas) return;
  plane.querySelector('.map-terrain')?.remove();
  plane.querySelector('.layers-base').after(canvas);
  plane.classList.add('terrain-ready');
}

const track = el('#gente-track');
function updateCarousel() {
  const max = track.scrollWidth - track.clientWidth - 2;
  el('#gente-prev').disabled = track.scrollLeft <= 2;
  el('#gente-next').disabled = track.scrollLeft >= max;
}
function moveCarousel(direction) {
  const card = track.querySelector('.persona');
  track.scrollBy({left:direction * ((card?.offsetWidth ?? 300) + 18),behavior:reduceMotion.matches ? 'instant' : 'smooth'});
}
el('#gente-prev').onclick = () => moveCarousel(-1);
el('#gente-next').onclick = () => moveCarousel(1);
track.addEventListener('scroll',() => requestAnimationFrame(updateCarousel),{passive:true});
track.addEventListener('keydown',(event) => {
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    moveCarousel(event.key === 'ArrowRight' ? 1 : -1);
  }
});

const clamp = (value, min = 0, max = 1) => Math.min(max,Math.max(min,value));
const ease = (t) => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const step = (from, to, value) => ease(clamp((value - from) / (to - from)));
const center = [worldBox.left + worldBox.width / 2,worldBox.top + worldBox.height / 2 - 10];
const stopStart = .32;
const stopLength = (.88 - stopStart) / stops.length;

let layout;
let frame;
let animated = false;

function keyframes() {
  const zoom = compact.matches ? 2 : 2.6;
  const keys = [{p:0,f:center,s:1,t:0},{p:.24,f:center,s:1,t:0},{p:stopStart,f:center,s:1.08,t:1}];
  stops.forEach((stop,i) => {
    const start = stopStart + i * stopLength;
    keys.push({p:start + stopLength * .38,f:stop.focus,s:zoom,t:1},{p:start + stopLength * .96,f:stop.focus,s:zoom,t:1});
  });
  keys.push({p:.95,f:[center[0],center[1] + 40],s:.98,t:1},{p:1,f:[center[0],center[1] + 40],s:.98,t:1});
  return {keys,zoom};
}

function measure() {
  const width = stage.clientWidth;
  const height = stage.clientHeight;
  const fit = Math.min(width / worldBox.width,height / worldBox.height) * (compact.matches ? .92 : .86);
  const {keys,zoom} = keyframes();
  const base = fit * zoom;
  const credit = el('#story-credit');
  layout = {width,height,fit,base,keys,tilt:compact.matches ? 32 : 44,
    creditTop:credit.hidden ? Infinity : credit.offsetTop,topH:el('.top').offsetHeight};
  plane.style.width = `${worldBox.width * base}px`;
  plane.style.height = `${worldBox.height * base}px`;
  plane.style.setProperty('--plane-scale',base);
  plane.style.setProperty('--pin-size',`${(compact.matches ? 50 : 76) / (fit * .98) * base}px`);
  paper.style.width = `${worldBox.width * fit}px`;
  paper.style.height = `${worldBox.height * fit}px`;
  paper.style.setProperty('--panel',`${worldBox.width * fit / 4}px`);
}

function camera(p) {
  const {keys} = layout;
  let i = keys.findIndex((key) => key.p >= p);
  if (i <= 0) return keys[Math.max(0,i)];
  const a = keys[i - 1];
  const b = keys[i];
  const t = ease(clamp((p - a.p) / (b.p - a.p || 1)));
  const mix = (x,y) => x + (y - x) * t;
  return {f:[mix(a.f[0],b.f[0]),mix(a.f[1],b.f[1])],s:mix(a.s,b.s),t:mix(a.t,b.t)};
}

function apply(p) {
  const {width,height,fit,base,tilt} = layout;
  const cam = camera(p);
  const scale = fit * cam.s / base;
  const fx = (cam.f[0] - worldBox.left) * base;
  const fy = (cam.f[1] - worldBox.top) * base;
  const angle = cam.t * tilt;
  plane.style.transform = `translate3d(${width / 2}px,${height * (.5 + cam.t * .06)}px,0) rotateX(${angle}deg) scale(${scale}) translate3d(${-fx}px,${-fy}px,0)`;
  plane.style.setProperty('--tilt',`${-angle}deg`);
  const unfold = step(.01,.13,p);
  const mapIn = step(.115,.17,p);
  stage.style.setProperty('--unfold',unfold);
  stage.style.setProperty('--map-in',mapIn);
  stage.style.setProperty('--intro',step(.14,.18,p) * (1 - step(.24,.29,p)));
  stage.style.setProperty('--tagline',1 - step(.1,.14,p));
  stage.style.setProperty('--hint',1 - step(0,.02,p));
  const index = stops.findIndex((_,i) => p >= stopStart + i * stopLength + stopLength * .22 && p < stopStart + (i + 1) * stopLength - stopLength * .04);
  if (stage.dataset.stop !== String(index)) {
    stage.dataset.stop = index;
    story.querySelectorAll('.story-stop').forEach((node,i) => node.classList.toggle('is-active',i === index));
  }
  const overview = p > .9;
  if (stage.classList.contains('overview') !== overview) stage.classList.toggle('overview',overview);
  stops.forEach((_,i) => {
    const local = (p - (stopStart + i * stopLength)) / stopLength;
    if (local > -.7 && local < 1.2) loadStop(i);
    const node = stage.querySelector(`[data-backdrop="${i}"]`);
    const visible = step(.18,.36,local) * (1 - step(.84,.98,local));
    if (node) {
      node.style.opacity = visible.toFixed(3);
      node.style.setProperty('--q',clamp(local).toFixed(3));
    }
  });
  stage.style.setProperty('--photo',Math.max(...stops.map((_,i) => {
    const local = (p - (stopStart + i * stopLength)) / stopLength;
    return step(.18,.36,local) * (1 - step(.84,.98,local));
  })).toFixed(3));
  stage.style.setProperty('--hero-p',clamp(p / .17).toFixed(3));
  if (p > .8) loadPins();
}

function update() {
  frame = undefined;
  if (!animated || document.documentElement.dataset.view !== 'home') return;
  const rect = story.getBoundingClientRect();
  const total = story.offsetHeight - innerHeight;
  apply(clamp(-rect.top / (total || 1)));
  // Al salir de la portada el escenario sube: el crédito se oculta antes de
  // pasar por debajo de la cabecera.
  const creditTop = Math.min(0,rect.bottom - layout.height) + layout.creditTop;
  stage.classList.toggle('credit-off',creditTop < layout.topH + 4);
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(update);
}

function setMode() {
  animated = !reduceMotion.matches;
  loadedStops.clear();
  story.classList.toggle('is-static',!animated);
  story.classList.toggle('is-animated',animated);
  if (!animated) {
    plane.style.cssText = '';
    stage.removeAttribute('style');
    stage.classList.remove('credit-off');
    return;
  }
  measure();
  update();
  paintTerrain();
}

// Teclado: la barra de regiones está siempre en el orden de tabulación. Al
// recibir el foco, la portada salta a la vista general para que se vea.
// Las paradas ocultas usan visibility:hidden y no reciben el foco.
function storyTop() {
  return story.getBoundingClientRect().top + scrollY;
}

el('#story-pins').addEventListener('focusin',() => {
  if (!animated) return;
  const total = story.offsetHeight - innerHeight;
  const progress = (scrollY - storyTop()) / (total || 1);
  if (progress > .9 && progress <= 1) return;
  scrollTo({top:Math.round(storyTop() + total * .96),behavior:'instant'});
  update();
});

// Las tarjetas de «Lo que encontrarás» se centran en pantalla al enfocarlas.
el('#portada-categories').addEventListener('focusin',(event) => {
  const item = event.target.closest('.ring-item');
  if (item) item.scrollIntoView({block:'center',inline:'nearest',behavior:reduceMotion.matches ? 'instant' : 'smooth'});
});

build();
setMode();
cargarMedios().then((loaded) => {
  medios = loaded;
  applyMedia();
});
if (!animated) paintTerrain();
addEventListener('scroll',schedule,{passive:true});
addEventListener('resize',() => { if (animated) { measure(); schedule(); } });
addEventListener('atlas:view',() => { if (animated) { measure(); schedule(); } });
reduceMotion.addEventListener('change',setMode);
compact.addEventListener('change',() => { if (animated) { measure(); schedule(); } });
