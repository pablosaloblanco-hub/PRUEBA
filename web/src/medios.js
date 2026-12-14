// Capturas oficiales de Rockstar Games (pack de Places y People ya filtrado).
// Las genera `npm run imagenes` en web/medios, que no está en git. Si no existen
// (por ejemplo, en un clon público), cargarMedios() devuelve null y la web usa
// las postales y degradados SVG propios.
import { escapeText } from './routes.js';

export const credito = 'Imagen: Rockstar Games';
export const avisoImagenes = 'Imágenes: Rockstar Games · Cuenta fan · No oficial';

// Carpeta del pack → región del Atlas.
const regionDelPack = {'Mount Kalaga National Park':'Mount Kalaga'};

// Fotos elegidas tras revisarlas una a una (hoja de contacto del 09/12). Si una
// deja de existir (porque se bloquea), se usa otra de la región o el sustituto
// SVG; en personas, las iniciales. Boobie Ike y Brian Heder no tienen foto permitida.
export const destacadas = {
  // Accesos rápidos del inicio (catalogos.js): un paisaje para el mapa, ciudad
  // para los sitios, etc. Ninguna con Lucia ni Jason, y ninguna de personajes
  // de capítulos posteriores al 1 (Personajes: vecino anónimo de Places;
  // Emisoras: Vice City de noche con la noria).
  accesos:{mapa:'leonida-keys-01',sitios:'vice-city-11',armas:'ambrosia-02',vehiculos:'vice-city-22',personajes:'vice-city-19',emisoras:'vice-city-08'},
  regiones:{
    'Vice City':{fondo:'vice-city-11',postal:'vice-city-15'},
    'Mount Kalaga':{fondo:'mount-kalaga-national-park-04',postal:'mount-kalaga-national-park-06'},
    'Ambrosia':{fondo:'ambrosia-04',postal:'ambrosia-01'},
    'Grassrivers':{fondo:'grassrivers-05',postal:'grassrivers-02'},
    'Port Gellhorn':{fondo:'port-gellhorn-06',postal:'port-gellhorn-01'},
    'Leonida Keys':{fondo:'leonida-keys-01',postal:'leonida-keys-04'}
  },
  personas:{
    'Real Dimez':'real-dimez-04','DreQuan Priest':'drequan-priest-03','Raul Bautista':'raul-bautista-03',
    'Boobie Ike':null,'Brian Heder':null,'Cal Hampton':'cal-hampton-01'
  },
  guias:{
    safe:'vice-city-09',weapon:'port-gellhorn-01',vehicle:'mount-kalaga-national-park-01',
    collectible:'leonida-keys-07',place:'vice-city-03',activity:'leonida-keys-02'
  }
};

let promise;

export function cargarMedios() {
  promise ??= fetch('/medios/medios.json')
    .then((response) => response.ok ? response.json() : null)
    .then((data) => Array.isArray(data?.imagenes) ? indexar(data.imagenes.filter(valida)) : null)
    .catch(() => null);
  return promise;
}

// Solo se aceptan rutas propias de /medios/ y tamaños numéricos.
const ruta = /^\/medios\/[a-z0-9-]+-(800|1600)\.webp$/;
function valida(image) {
  return Boolean(image) && typeof image.id === 'string' && ['lugar','persona'].includes(image.tipo)
    && typeof image.alt === 'string' && [image.ancho,image.alto].every((value) => Number.isFinite(value) && value > 0)
    && [800,1600].every((width) => ruta.exec(image.src?.[width] ?? '')?.[1] === String(width));
}

function indexar(imagenes) {
  if (!imagenes.length) return null;
  const byId = new Map(imagenes.map((image) => [image.id,image]));
  const porRegion = new Map();
  for (const image of imagenes) {
    if (image.tipo !== 'lugar') continue;
    const region = regionDelPack[image.region] ?? image.region;
    if (!porRegion.has(region)) porRegion.set(region,[]);
    porRegion.get(region).push(image);
  }
  return {
    byId,
    porRegion,
    get:(id) => byId.get(id) ?? null,
    fondo:(region) => byId.get(destacadas.regiones[region]?.fondo) ?? porRegion.get(region)?.[0] ?? null,
    postal:(region) => byId.get(destacadas.regiones[region]?.postal) ?? porRegion.get(region)?.[1] ?? porRegion.get(region)?.[0] ?? null,
    persona:(nombre) => byId.get(destacadas.personas[nombre]) ?? null
  };
}

// Marcado de una foto con srcset 800/1600, tamaño fijo (sin saltos) y crédito.
// Dentro de un botón se usa tag 'span' para que el HTML siga siendo válido.
export function foto(image, {sizes = '100vw',className = '',loading = 'lazy',priority = false,alt,credit = true,tag = 'figure'} = {}) {
  const text = escapeText(alt ?? image.alt);
  return `<${tag} class="foto ${className}"><img src="${image.src[800]}" srcset="${image.src[800]} 800w, ${image.src[1600]} 1600w" sizes="${sizes}"
    width="${image.ancho}" height="${image.alto}" alt="${text}" loading="${loading}" decoding="async"${priority ? ' fetchpriority="high"' : ''}>${credit ? `<span class="foto-credito">${credito}</span>` : ''}</${tag}>`;
}

// Las fotos que ya están en caché se muestran sin fundido.
export function marcarCargadas(root) {
  for (const img of root.querySelectorAll('.foto img')) {
    if (img.complete && img.naturalWidth > 0) img.closest('.foto').classList.add('is-loaded');
  }
}

// Marca las fotos como cargadas para retirar el esqueleto de carga.
document.addEventListener('load',(event) => {
  if (event.target instanceof HTMLImageElement) event.target.closest('.foto')?.classList.add('is-loaded');
},true);
document.addEventListener('error',(event) => {
  if (event.target instanceof HTMLImageElement) event.target.closest('.foto')?.classList.add('is-broken');
},true);
