// Portada narrativa (#inicio): un mapa de papel se despliega, se convierte en
// Leonida, se inclina y la cámara visita cada región. Todo es diseño propio
// (SVG, CSS y degradados). Con «reducir movimiento» se muestra estática.
import { entries } from './data.js';
import { leonidaSvg, worldBox } from './mapa.js';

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
].map((stop) => ({...stop,place:byId.get(stop.id)})).filter((stop) => stop.place);

// Escenas de postal propias: atardeceres, playa, montaña y puerto con degradados.
function scene(kind, uid) {
  const sky = {
    vice:['#ff5fa8','#ff9a5c','#ffd36b'], kalaga:['#6a3df0','#d65db1','#ffb38a'], ambrosia:['#ff8a4c','#ffc15e','#ffe7a3'],
    grassrivers:['#2c6b8f','#e0729a','#ffc78a'], port:['#3a2a7a','#ff6f61','#ffb36b'], keys:['#1fb5ff','#7fe3ff','#ffe9b5']
  }[kind];
  const defs = `<defs><linearGradient id="${uid}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset=".6" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[2]}"/></linearGradient>
    <linearGradient id="${uid}-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e7bff"/><stop offset="1" stop-color="#0b3a8c"/></linearGradient></defs>`;
  const palm = (x,y,s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" class="palm"><path d="M0 0c2-14 3-26 8-38" fill="none" stroke="#2a1440" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M8-38c-8-4-16-2-21 4 7-2 13-2 21-4Zm0 0c7-6 16-6 22 0-8-1-14-1-22 0Zm0 0c-3-8-1-15 5-19-1 7-3 12-5 19Zm0 0c-9 1-14 7-15 14 4-6 9-10 15-14Zm0 0c8 2 13 8 13 15-3-6-8-11-13-15Z" fill="#2a1440"/></g>`;
  const body = {
    vice:`<circle cx="112" cy="58" r="20" fill="#fff3b0" opacity=".95"/><path d="M0 74h160v36H0z" fill="url(#${uid}-sea)"/>
      <path d="M8 74V50h10v-8h6v32h6V40h12v34h5V54h9v20h6V30l7-6 7 6v44h6V46h11v28h8V58h10v16h8V36h9v38h12V62h10v12" fill="#3b1850"/>
      <path d="M20 84h40M70 92h50M30 100h70M100 84h40" stroke="#ffd3a1" stroke-width="2" opacity=".55"/>${palm(14,78,1.05)}${palm(146,80,.9)}`,
    kalaga:`<circle cx="44" cy="44" r="14" fill="#ffe0b5" opacity=".9"/><path d="M0 76 30 40l18 18 26-34 30 38 18-18 38 32v34H0z" fill="#4a2c7a"/>
      <path d="M0 88 26 66l22 14 30-24 30 22 24-16 28 22v26H0z" fill="#2c4f6b"/><path d="M0 98h160v12H0z" fill="#1d6b55"/>
      <path d="M18 100l6-16 6 16zm16 2 5-13 5 13zm86-2 6-16 6 16zm16 2 5-12 5 12z" fill="#0f3a2e"/>`,
    ambrosia:`<circle cx="120" cy="40" r="16" fill="#fff6d0"/><path d="M0 70h160v40H0z" fill="#e0a64e"/>
      <path d="M0 70c30-6 60-6 80 0s60 6 80 0v8H0z" fill="#5fbf9a"/><ellipse cx="54" cy="84" rx="40" ry="7" fill="#1e7bff"/>
      <path d="M0 96h160M0 103h160" stroke="#c4802e" stroke-width="2"/><path d="M110 70V44h10v26zm14 0V50h8v20zm-30 0V58h10v12z" fill="#6b2f3a"/>
      <path d="M115 44a5 5 0 0 1 10 0z" fill="#6b2f3a"/>`,
    grassrivers:`<circle cx="80" cy="64" r="18" fill="#ffd9a8" opacity=".85"/><path d="M0 70h160v40H0z" fill="#245e6e"/>
      <path d="M10 70c0-20 4-34 10-40 6 6 10 20 10 40zm110 0c0-16 3-28 8-34 5 6 8 18 8 34z" fill="#173a3a"/>
      <path d="M0 86h160" stroke="#ffc78a" stroke-width="1.5" opacity=".6"/>
      <path d="M40 110V84m4 26V80m4 30V86m60 24V82m4 28V78m4 32V86m30 24V88m4 22V84" stroke="#123a2a" stroke-width="2" stroke-linecap="round"/>`,
    port:`<circle cx="36" cy="52" r="15" fill="#ffd0a0"/><path d="M0 80h160v30H0z" fill="url(#${uid}-sea)"/>
      <path d="M70 80V30h4v50zm4-46h40v4H74zm30 4v18" stroke="#2a1440" stroke-width="3" fill="none"/><path d="M118 80V40h4v40zm4-36h30v4h-30z" fill="#2a1440"/>
      <path d="M78 80h16v-9H78zm18 0h16v-9H96zm-9-10h16v-9H87z" fill="#ff5fa8"/><path d="M114 80h14v-8h-14zm16 0h14v-8h-14z" fill="#38d6c4"/>
      <path d="M10 92h30M50 100h40M110 94h40" stroke="#ffd3a1" stroke-width="2" opacity=".5"/>`,
    keys:`<circle cx="128" cy="26" r="12" fill="#fff6c0"/><path d="M0 62h160v48H0z" fill="#2ad1d8"/><path d="M0 62h160v8H0z" fill="#1e7bff" opacity=".45"/>
      <path d="M0 96c40-10 90-12 160-4v18H0z" fill="#ffe2a8"/><path d="M60 62c10-16 40-16 50 0" fill="none" stroke="#fff" stroke-width="2.5"/>
      <path d="M64 62v-6m10 3v-9m10 9v-11m10 11v-9m10 6v-6" stroke="#fff" stroke-width="1.5"/>${palm(26,100,1.1)}${palm(140,102,.8)}`
  }[kind];
  return `<svg viewBox="0 0 160 110" aria-hidden="true" focusable="false">${defs}<rect width="160" height="110" fill="url(#${uid}-sky)"/>${body}</svg>`;
}

const postcard = (stop, uid, tag = 'figure') => `<${tag} class="postal">${scene(stop.scene,uid)}<span class="postal-caption">Saludos desde ${stop.place.title}</span></${tag}>`;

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
.lm-runway{stroke:#9a8a70;stroke-width:2.5}.lm-shield rect{fill:#fff;stroke:#c8694a}.lm-shield text{font:700 8px sans-serif;text-anchor:middle;fill:#7a3a2a}
.lm-sea{font:700 13px sans-serif;letter-spacing:5px;fill:#7fa6b0;text-anchor:middle}.lm-lake{font:italic 7px sans-serif;fill:#6f97a3;text-anchor:middle}</style>`;
const paperImage = 'data:image/svg+xml,' + encodeURIComponent(leonidaSvg({id:'papel',className:'papel'}).replace(/(<svg[^>]*>)/,`$1${paperStyle}`));

function build() {
  plane.innerHTML = leonidaSvg({id:'portada-mapa',className:'story-map',labels:true,grid:true}) +
    stops.map((stop,i) => `<button type="button" class="story-pin" data-district="${stop.id}" style="--x:${stop.focus[0] - worldBox.left};--y:${stop.focus[1] - worldBox.top};--r:${(i % 2 ? 4 : -5)}deg"
      aria-label="Abrir el mapa en ${stop.place.title}" tabindex="-1">${postcard(stop,`pin-${i}`,'span')}</button>`).join('');
  paper.innerHTML = Array.from({length:4},(_,i) => `<div class="paper-panel" style="--i:${i};background-image:url(&quot;${paperImage}&quot;)"></div>`).join('');
  el('#story-emblem').innerHTML = emblem();
  el('#story-stops').innerHTML = stops.map((stop,i) => `<li class="story-stop" data-stop="${i}">
    <div class="story-card" style="--r:${i % 2 ? 3 : -4}deg">${postcard(stop,`stop-${i}`)}</div>
    <div class="story-copy"><h2>${stop.title}</h2><p>${stop.place.body}</p>
    <button type="button" class="pill pill-outline" data-district="${stop.id}">Ver ${stop.place.title} en el mapa</button></div></li>`).join('');
  el('#story-pins').innerHTML = stops.map((stop) => `<button type="button" class="pill pill-outline" data-district="${stop.id}">${stop.place.title}</button>`).join('');
  el('#cierre-collage').innerHTML = stops.map((stop,i) => `<div class="collage-card" style="--i:${i - (stops.length - 1) / 2}">${postcard(stop,`cierre-${i}`)}</div>`).join('');
}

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
  layout = {width,height,fit,base,keys,tilt:compact.matches ? 32 : 44};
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
}

function update() {
  frame = undefined;
  if (!animated || document.documentElement.dataset.view !== 'home') return;
  const total = story.offsetHeight - innerHeight;
  apply(clamp(-story.getBoundingClientRect().top / (total || 1)));
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(update);
}

function setMode() {
  animated = !reduceMotion.matches;
  story.classList.toggle('is-static',!animated);
  story.classList.toggle('is-animated',animated);
  if (!animated) {
    plane.style.cssText = '';
    stage.removeAttribute('style');
    return;
  }
  measure();
  update();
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
addEventListener('scroll',schedule,{passive:true});
addEventListener('resize',() => { if (animated) { measure(); schedule(); } });
addEventListener('atlas:view',() => { if (animated) { measure(); schedule(); } });
reduceMotion.addEventListener('change',setMode);
compact.addEventListener('change',() => { if (animated) { measure(); schedule(); } });
