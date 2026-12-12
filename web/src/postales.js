// Postales de Leonida: escena SVG propia o, si hay capturas, foto oficial.
import { credito } from './medios.js';

// Escenas de postal propias: atardeceres, playa, montaña y puerto con degradados.
export function scene(kind, uid) {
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
  return `<svg viewBox="0 0 160 110" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${defs}<rect width="160" height="110" fill="url(#${uid}-sky)"/>${body}</svg>`;
}


// Escena propia que sustituye a la foto de cada región cuando no hay capturas.
export const escenaRegion = {'Vice City':'vice','Mount Kalaga':'kalaga','Ambrosia':'ambrosia','Grassrivers':'grassrivers',
  'Port Gellhorn':'port','Leonida Keys':'keys','Leonida Norte':'kalaga','Costa Este':'keys'};

// Postal con marco blanco. Con foto lleva el crédito «Imagen: Rockstar Games».
export function postal({region,caption,uid,image,tag = 'figure',loading = 'lazy'}) {
  const art = image
    ? `<span class="postal-photo foto"><img src="${image.src[800]}" width="${image.ancho}" height="${image.alto}" alt="" loading="${loading}" decoding="async"><span class="foto-credito">${credito}</span></span>`
    : scene(escenaRegion[region] ?? 'vice',uid);
  return `<${tag} class="postal${image ? ' has-photo' : ''}">${art}<span class="postal-caption">${caption}</span></${tag}>`;
}
