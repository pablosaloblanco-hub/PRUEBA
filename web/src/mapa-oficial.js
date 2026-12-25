// Mapa de Leonida en teselas WebP, en web/medios/ (fuera de git: el
// repositorio es público y el mapa es de Rockstar). Dos orígenes posibles:
// - el mapa del juego (`npm run mapa:juego`, Pablo 23/12), con variante
//   nocturna y el crédito «Mapa: Rockstar Games · vía GTAVIMap»;
// - el póster imprimible que Rockstar Games publicó el 19/11/2026
//   (`npm run mapa`, https://www.rockstargames.com/VI/media/artwork-wallpapers),
//   que se queda de reserva, con «Mapa: Rockstar Games».
// Sin medios/mapa.json (un clon del repositorio) cargarMapa() devuelve null y
// el atlas usa la cartografía SVG propia de mapa.js.
//
// Los dos ocupan exactamente el worldBox de las fichas, así que cada nivel z
// cubre el rectángulo {left:29, top:30, width:818, height:1139} y los
// marcadores caen en su sitio sin más transformaciones.
import { worldBox } from './mapa.js';

// Créditos admitidos en mapa.json, cada uno con su `fuente` y el texto del
// enlace del pie del mapa. Cualquier otro crédito o fuente deja el SVG propio.
const origenes = {
  'Mapa: Rockstar Games':{tipo:'poster',fuente:'https://www.rockstargames.com/VI/media/artwork-wallpapers',enlace:'Mapa oficial en Rockstar Games'},
  'Mapa: Rockstar Games · vía GTAVIMap':{tipo:'juego',fuente:'https://jeanropke.github.io/GTAVIMap/',enlace:'Mapa del juego en GTAVIMap'}
};
// Aviso del pie: «<crédito> · Cuenta fan · No oficial».
export const avisoDe = (mapa) => `${mapa.credito} · Cuenta fan · No oficial`;

let promise;

export function cargarMapa() {
  promise ??= fetch('/medios/mapa.json',{signal:AbortSignal.timeout?.(6000)})
    .then((response) => response.ok ? response.json() : null)
    .then(validarMapa)
    .catch(() => null);
  return promise;
}

const entero = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;

// Topes de teselas: el fondo se pinta entero y cada nivel de detalle se recorre
// al hacer zoom, así que un mapa.json enorme no puede llenar el DOM de <img>.
// 700 por nivel: el mapa del juego llega a unos 9.500 × 13.300 px (≈ 494
// teselas de 512) en su nivel más detallado.
const maxFondo = 16;
const maxNivel = 700;

const carpeta = (base) => typeof base === 'string' && /^\/medios\/mapa-[0-9a-f]{8}\/$/.test(base);

// Niveles coherentes (z = 0, 1, 2…; columnas = ⌈ancho / tesela⌉, filas =
// ⌈alto / tesela⌉, como mucho 700 teselas cada uno, cada vez más grandes y con
// la proporción del worldBox) y alguno de 16 teselas o menos para el fondo.
function validarNiveles(lista, tesela) {
  if (!Array.isArray(lista) || !lista.length || lista.length > 8) return null;
  const niveles = [];
  for (const [i,nivel] of lista.entries()) {
    if (!nivel || nivel.z !== i || !entero(nivel.ancho,64,32768) || !entero(nivel.alto,64,32768)) return null;
    if (nivel.columnas !== Math.ceil(nivel.ancho / tesela) || nivel.filas !== Math.ceil(nivel.alto / tesela)) return null;
    if (nivel.columnas * nivel.filas > maxNivel) return null;
    if (i && nivel.ancho <= niveles[i - 1].ancho) return null;
    if (Math.abs(nivel.ancho / nivel.alto - worldBox.width / worldBox.height) > .01) return null;
    niveles.push({z:i,ancho:nivel.ancho,alto:nivel.alto,columnas:nivel.columnas,filas:nivel.filas});
  }
  return niveles.some((nivel) => nivel.columnas * nivel.filas <= maxFondo) ? niveles : null;
}

// Solo se acepta la carpeta versionada propia, WebP, teselas de 256 a 1024 px,
// niveles coherentes, el mismo worldBox del atlas y uno de los dos créditos de
// `origenes` con su fuente. Cualquier otra cosa deja la cartografía propia. `noche` (opcional) es una variante para la vista nocturna
// con la misma forma ({base, niveles}, mismas teselas y formato): si no es
// válida se ignora y la vista nocturna atenúa la de día, como hasta ahora.
export function validarMapa(data) {
  if (!data || data.version !== 1 || data.formato !== 'webp' || !carpeta(data.base)) return null;
  const origen = typeof data.credito === 'string' && Object.hasOwn(origenes,data.credito) ? origenes[data.credito] : null;
  if (!origen || data.fuente !== origen.fuente) return null;
  const {tesela,mundo} = data;
  if (!entero(tesela,256,1024) || !mundo || Object.keys(worldBox).some((key) => mundo[key] !== worldBox[key])) return null;
  const niveles = validarNiveles(data.niveles,tesela);
  if (!niveles) return null;
  const mapa = {base:data.base,tesela,niveles,credito:data.credito,...origen};
  const noche = data.noche && carpeta(data.noche.base) && data.noche.base !== data.base && validarNiveles(data.noche.niveles,tesela);
  if (noche) mapa.noche = {base:data.noche.base,tesela,niveles:noche};
  return mapa;
}

// Rectángulo de una tesela en unidades del mundo, relativo a la esquina del worldBox.
export function caja(mapa, nivel, col, fila) {
  const kx = worldBox.width / nivel.ancho;
  const ky = worldBox.height / nivel.alto;
  const {tesela} = mapa;
  return {
    x:col * tesela * kx,
    y:fila * tesela * ky,
    w:Math.min(tesela,nivel.ancho - col * tesela) * kx,
    h:Math.min(tesela,nivel.alto - fila * tesela) * ky
  };
}

export const urlTesela = (mapa, z, col, fila) => `${mapa.base}${z}/${col}-${fila}.webp`;

// Fondo: el nivel más detallado que cabe en 16 teselas (z = 2, 12 teselas).
// validarMapa() garantiza que existe.
export const nivelFondo = (mapa) => mapa.niveles.filter((nivel) => nivel.columnas * nivel.filas <= maxFondo).at(-1);

// Teselas de detalle en el DOM (nivel actual + las del anterior que aún tapan
// huecos). El fondo va aparte y siempre está.
const limite = 40;
const limiteNivel = 36;

// Capa de teselas dentro de #world (unidades del mundo, la cámara la escala).
// actualizar(camera) elige el nivel, añade las teselas visibles con una de
// margen y quita las que ya no se ven. Al cambiar de nivel, las del anterior se
// quedan hasta que las nuevas están decodificadas, para que no haya parpadeos.
// fallo() se llama si no carga el fondo: el atlas vuelve al SVG propio.
// noche(true) pasa a la variante nocturna si mapa.json la trae (la capa lleva
// la clase «noche» y el CSS no la atenúa); si su fondo no carga, vuelve a la
// de día. Sin variante, no cambia nada.
export function capaMapa(world, todo, {fallo = () => {},noche: deNoche = false} = {}) {
  let mapa = deNoche && todo.noche ? todo.noche : todo;
  let fondo = nivelFondo(mapa);
  const raiz = document.createElement('div');
  raiz.className = 'map-tiles';
  raiz.classList.toggle('noche',mapa !== todo);
  raiz.setAttribute('aria-hidden','true');
  world.prepend(raiz);
  const capas = new Map();
  let clave;
  let zoom;
  let estado;
  let roto = false;
  let camara;

  function capa(nivel) {
    if (!capas.has(nivel.z)) {
      const node = document.createElement('div');
      node.className = 'map-tiles-z';
      node.dataset.z = nivel.z;
      raiz.append(node);
      capas.set(nivel.z,{node,nivel,tiles:new Map()});
    }
    return capas.get(nivel.z);
  }

  function crear(grupo, col, fila) {
    const {nivel} = grupo;
    const {x,y,w,h} = caja(mapa,nivel,col,fila);
    const img = document.createElement('img');
    img.alt = '';
    img.draggable = false;
    img.decoding = 'async';
    img.dataset.z = nivel.z;
    img.dataset.tile = `${col}-${fila}`;
    // Juntas al escalar: las teselas del fondo se solapan con la siguiente en
    // --pad (un píxel de pantalla). Las de detalle van a su tamaño exacto, para
    // que las carreteras no se desplacen en el borde: por debajo está el fondo,
    // que tapa cualquier junta con la misma imagen.
    const pad = nivel === fondo ? ' + var(--pad)' : '';
    img.style.cssText = `left:${x}px;top:${y}px;width:calc(${w}px${pad});height:calc(${h}px${pad})`;
    if (nivel === fondo && document.documentElement.dataset.view === 'map') img.fetchPriority = 'high';
    img.src = urlTesela(mapa,nivel.z,col,fila);
    const box = {img,x,y,w,h,listo:false};
    img.decode().then(() => {
      box.listo = true;
      if (img.isConnected) limpiar();
    },() => {
      box.listo = true;
      // Solo una tesela del fondo que no se ha podido descargar devuelve el SVG
      // (o, con la variante nocturna, la de día).
      if (nivel === fondo && !roto && img.complete && !img.naturalWidth) {
        if (mapa !== todo) {
          todo = {...todo,noche:undefined};
          cambiar(todo);
        } else {
          roto = true;
          fallo();
        }
      } else if (img.isConnected) limpiar();
    });
    grupo.tiles.set(img.dataset.tile,box);
    grupo.node.append(img);
    return box;
  }

  // Una tesela que aún se está descargando pierde el src antes de salir del
  // DOM: así el navegador corta la descarga en vez de terminarla para nada.
  function cortar(img) {
    if (!img.complete) img.removeAttribute('src');
  }

  function quitar(grupo, key) {
    const box = grupo.tiles.get(key);
    if (box) {
      cortar(box.img);
      box.img.remove();
    }
    grupo.tiles.delete(key);
  }

  function vaciar(grupo) {
    for (const box of grupo.tiles.values()) cortar(box.img);
    grupo.node.remove();
    capas.delete(grupo.nivel.z);
  }

  // Columnas y filas de un nivel que tocan la vista (con margen en teselas).
  function rango(nivel, vista, margen) {
    const tw = mapa.tesela * worldBox.width / nivel.ancho;
    const th = mapa.tesela * worldBox.height / nivel.alto;
    const c0 = Math.max(0,Math.floor(vista.x0 / tw) - margen);
    const c1 = Math.min(nivel.columnas - 1,Math.floor(vista.x1 / tw) + margen);
    const f0 = Math.max(0,Math.floor(vista.y0 / th) - margen);
    const f1 = Math.min(nivel.filas - 1,Math.floor(vista.y1 / th) + margen);
    return {c0,c1,f0,f1,total:Math.max(0,c1 - c0 + 1) * Math.max(0,f1 - f0 + 1)};
  }

  const corta = (box, vista) => box.x < vista.x1 && box.x + box.w > vista.x0 && box.y < vista.y1 && box.y + box.h > vista.y0;

  // Quita las teselas de otros niveles cuando ya no hacen falta: fuera de la
  // vista, en cuanto las visibles del nivel actual están listas o si se pasa
  // del límite (primero las más alejadas del centro).
  function limpiar() {
    if (!estado) return;
    const {nivel,vista,visibles} = estado;
    const listo = visibles.every((box) => box.listo);
    const otras = [];
    for (const grupo of [...capas.values()]) {
      if (grupo.nivel === nivel || grupo.nivel === fondo) continue;
      if (listo) { vaciar(grupo); continue; }
      for (const [key,box] of [...grupo.tiles]) {
        if (!corta(box,vista)) quitar(grupo,key);
        else otras.push([grupo,key,box]);
      }
      if (!grupo.tiles.size) vaciar(grupo);
    }
    const actuales = nivel === fondo ? 0 : capa(nivel).tiles.size;
    const sobran = actuales + otras.length - limite;
    if (sobran > 0) {
      const cx = (vista.x0 + vista.x1) / 2;
      const cy = (vista.y0 + vista.y1) / 2;
      const lejos = (box) => Math.hypot(box.x + box.w / 2 - cx,box.y + box.h / 2 - cy);
      otras.sort((a,b) => lejos(b[2]) - lejos(a[2])).slice(0,sobran).forEach(([grupo,key]) => quitar(grupo,key));
      for (const grupo of [...capas.values()]) if (grupo.nivel !== fondo && !grupo.tiles.size) vaciar(grupo);
    }
  }

  function actualizar(camera) {
    camara = camera;
    if (roto || !camera.z || !camera.width) return;
    const dpr = devicePixelRatio || 1;
    const next = [camera.x,camera.y,camera.z,camera.width,camera.height,dpr].join();
    if (next === clave) return;
    clave = next;
    if (camera.z !== zoom) {
      zoom = camera.z;
      raiz.style.setProperty('--pad',`${1 / camera.z}px`);
    }
    // El fondo se carga la primera vez que se ve el mapa.
    const base = capa(fondo);
    if (!base.tiles.size) {
      for (let fila = 0; fila < fondo.filas; fila++) for (let col = 0; col < fondo.columnas; col++) crear(base,col,fila);
    }
    const vista = {
      x0:-camera.x / camera.z,y0:-camera.y / camera.z,
      x1:(camera.width - camera.x) / camera.z,y1:(camera.height - camera.y) / camera.z
    };
    // Primer nivel con al menos un píxel de imagen por píxel de pantalla (tope:
    // el último). Si no cabe en el límite, se baja un nivel; por debajo del
    // fondo basta con el fondo.
    let i = mapa.niveles.findIndex((nivel) => nivel.ancho / worldBox.width >= camera.z * dpr);
    if (i < 0) i = mapa.niveles.length - 1;
    let nivel;
    let area;
    for (; i > fondo.z; i--) {
      nivel = mapa.niveles[i];
      area = rango(nivel,vista,1);
      if (area.total > limiteNivel) area = rango(nivel,vista,0);
      if (area.total <= limiteNivel) break;
    }
    if (i <= fondo.z) {
      nivel = fondo;
      estado = {nivel,vista,visibles:[]};
      limpiar();
      return;
    }
    const grupo = capa(nivel);
    if (grupo.node !== raiz.lastElementChild) raiz.append(grupo.node);
    const quiero = new Set();
    for (let fila = area.f0; fila <= area.f1; fila++) for (let col = area.c0; col <= area.c1; col++) quiero.add(`${col}-${fila}`);
    for (const key of [...grupo.tiles.keys()]) if (!quiero.has(key)) quitar(grupo,key);
    const visibles = [];
    for (const key of quiero) {
      const box = grupo.tiles.get(key) ?? crear(grupo,...key.split('-').map(Number));
      if (corta(box,vista)) visibles.push(box);
    }
    estado = {nivel,vista,visibles};
    limpiar();
  }

  function destruir() {
    roto = true;
    for (const grupo of capas.values()) for (const box of grupo.tiles.values()) cortar(box.img);
    raiz.remove();
    capas.clear();
  }

  // Cambia de juego de teselas (día o noche): se vacía todo y se vuelve a pedir.
  function cambiar(siguiente) {
    if (siguiente === mapa || roto) return;
    for (const grupo of [...capas.values()]) vaciar(grupo);
    mapa = siguiente;
    fondo = nivelFondo(mapa);
    raiz.classList.toggle('noche',mapa !== todo);
    clave = estado = undefined;
    if (camara) actualizar(camara);
  }

  return {
    actualizar,destruir,
    noche(valor) { cambiar(valor && todo.noche ? todo.noche : todo); },
    get fondo() { return fondo; },
    get nivel() { return estado?.nivel.z; },
    get variante() { return mapa === todo ? 'dia' : 'noche'; }
  };
}
