// Fase 1 de los datos de GTAVIMap (Pablo, 23/12): coleccionables y secretos.
// GTAVIMap (https://jeanropke.github.io/GTAVIMap/) permite reutilizar sus
// datos con crédito; su código, sus iconos y sus capturas no se usan. Su mapa
// del juego sí, como fondo, pero eso lo prepara aparte scripts/mapa-juego.py
// («Mapa: Rockstar Games · vía GTAVIMap»). Este script lee la copia de
// trabajo/gtavimap/ (fuera de git: datos crudos, traducciones y la
// clasificación del 23/12) y escribe solo lo que la web usa:
//   - src/datos/gtavimap-fase1.json: capas y puntos (sin z, sin capturas ni
//     descripciones de GTAVIMap; los textos son los propios de la clasificación);
//   - src/atlas-gtavimap-ajustes.js: posiciones de GTAVIMap para nuestras fichas
//     mal colocadas (coincidencias con un solo candidato y enlaces manuales de
//     la clasificación, a más de 8 unidades, salvo las de no_mover).
// Las coordenadas del juego pasan a unidades del Atlas con la M afín de
// transformacion.json (desde el 23/12, la del encaje de costas con el mapa del
// juego: el mismo con el que se coloca el fondo).
// Es reproducible: con la misma entrada da los mismos archivos, byte a byte.
// Uso, desde web/: npm run gtavimap:importar [-- <carpeta de trabajo/gtavimap>]
// Con --comprobar no escribe nada: falla si los archivos del repositorio no son
// los que saldrían ahora (lo usa scripts/comprobar.mjs si existe trabajo/gtavimap).
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const argumentos = process.argv.slice(2);
const soloComprobar = argumentos.includes('--comprobar');
const carpeta = resolve(argumentos.find((arg) => !arg.startsWith('--')) ?? fileURLToPath(new URL('../../trabajo/gtavimap/',import.meta.url)));
const salida = fileURLToPath(new URL('../src/datos/gtavimap-fase1.json',import.meta.url));
const ajustes = fileURLToPath(new URL('../src/atlas-gtavimap-ajustes.js',import.meta.url));
const leer = async (ruta) => JSON.parse(await readFile(join(carpeta,ruta),'utf8'));

const clasificacion = await leer('clasificacion.json');
const {coincidencias} = await leer('coincidencias.json');
const {M} = await leer('transformacion.json');
// Solo los nombres en inglés: el de cada punto en el juego. Las traducciones de
// es-419 no se usan (suenan latinas y algunas cambian el sitio: «Leonard» por
// «Kelly», «Dock de los condominios Bay»…); lo genérico se escribe aquí.
const en = await leer('loc/en.json');

// Grupos del panel, en el orden del encargo, con color e icono propios (iconos.js).
const grupos = [
  ['coleccionables','Coleccionables','#72e89e','gem'],
  ['exploracion','Exploración','#f8cd78','box'],
  ['waink','WAiNK','#65efda','camera'],
  ['cartas','Cartas','#f59ad6','card'],
  ['easter-eggs','Easter eggs','#d4ff3a','sparkle'],
  ['vehiculos','Vehículos únicos','#74b8ff','car'],
  ['acrobacias','Acrobacias','#ffa680','jump'],
  ['carreras','Carreras','#ff9a8b','flag'],
  ['deportes','Deportes','#8fd0ff','ball'],
  ['actividades','Actividades','#c9b2ff','target']
];
// Grupo de GTAVIMap → grupo del panel. La exploración se reparte: lo que se
// colecciona, lo que se escanea con WAiNK y el resto (cajas, buceo, retos).
const porGrupo = {exploration:'exploracion',waink_locations:'waink',collectible_cards:'cartas',stunts:'acrobacias',
  easter_eggs:'easter-eggs',native_vehicle_unique:'vehiculos',challenges:'acrobacias',racing:'carreras',activities:'actividades',sports:'deportes'};
const porCapa = {
  native_luxury_watches:'coleccionables',native_cocaine_flamingos:'coleccionables',native_reading_collectibles:'coleccionables',
  native_book_swaps:'coleccionables',native_meteorites:'coleccionables',native_kenton_relics:'coleccionables',
  native_kentons_treasures:'coleccionables',native_doubloons:'coleccionables',native_messages_in_bottles:'coleccionables',
  native_unique_weapons:'coleccionables',native_ahol_street_art:'waink',native_style_magazines:'waink',
  native_tattoo_magazines:'waink',native_unique_playlists:'waink',native_wyman_cars:'waink'
};
const iconos = {
  native_luxury_watches:'watch',native_reading_collectibles:'magazine',native_book_swaps:'magazine',native_style_magazines:'magazine',
  native_tattoo_magazines:'tattoo',native_unique_playlists:'radio',native_wyman_cars:'car',native_ahol_street_art:'brush',
  native_1010_murals:'brush',native_underwater_discoveries:'wave',native_kentons_treasures:'anchor',native_messages_in_bottles:'wave',
  native_meditations:'focus',native_unique_weapons:'target',native_meteorites:'sparkle',challenge_helipads:'plane',
  challenge_skyscrapers:'jump',native_knife_flights:'plane',native_under_bridges:'plane',native_base_jumps:'parachute',
  top_fun_drones:'plane',native_fishing_hotspots:'fish',native_world_arcade_machines:'bolt'
};
const fase1 = new Set(Object.keys(porGrupo));

// Nombres genéricos (en singular) de los puntos sin nombre en el juego, numerados por orden.
const genericos = {
  native_yellow_loot_boxes:'Caja amarilla',native_yellow_phone_boxes:'Caja amarilla de pared',native_scoop_containers:'Contenedor Scoop',
  native_scoop_crates:'Caja Scoop',native_cocaine_flamingos:'Flamenco de cocaína',native_doubloons:'Doblón',
  native_world_basketball_hoops:'Canasta',native_book_swaps:'Intercambio de libros',native_1010_murals:'Mural de 1010',
  native_unique_playlists:'Cartel de lista de reproducción',native_meteorites:'Meteorito',native_world_pool_tables:'Mesa de billar',
  native_world_arcade_machines:'Máquina recreativa'
};
// Nombres descriptivos que se traducen a mano (los propios del juego siguen en inglés).
const traducidos = {
  meditation_swamp:'Meditación del pantano',meditation_water_wheel:'Meditación de la rueda hidráulica',
  meditation_waterfall:'Meditación de la cascada',meditation_seaside:'Meditación junto al mar',
  meditation_red_rocks:'Meditación de las rocas rojas',meditation_jutting_cliff:'Meditación del acantilado',
  meditation_worn_stone:'Meditación de la piedra gastada',meditation_smooth_sand:'Meditación de la arena fina',
  meditation_learn_together:'Aprender a meditar juntos',meditation_ascent:'Meditación del ascenso',
  easter_egg_frampton_bunker:'Búnker de Frampton Island',native_freddie_bunker_door:'Recinto de Freddie',
  native_presidential_bunkers_memorial:'Memorial Friends of Freedom',native_presidential_bunkers_apartment:'Piso de José Bermúdez',
  native_presidential_bunkers_sharktooth:'Búnker de Sharktooth Island',native_presidential_bunkers_big_pine:'Búnker de Big Pine',
  native_crab_research_station_laboratory:'Estación de investigación',native_crab_research_station_boathouse:'Cobertizo de las barcas',
  native_skunk_ape_mystery_cottonmouth:'Sendero de Cottonmouth Lake',native_skunk_ape_mystery_skeeters:'Cartel de Kirk en Skeeter’s',
  easter_egg_skunk_ape_camper:'Caravana del cazador',native_moreau_mysteries_watchtower:'Torre de vigilancia de Moreau',
  native_moreau_mysteries_mine:'Mina abandonada',firewatch_kalaga:'Cuaderno de vigilancia · Kalaga Tower',
  easter_egg_stone_hills_logbook:'Cuaderno de vigilancia · Stone Hills',firewatch_switchback:'Cuaderno de vigilancia · Switchback',
  grayson_ghost_cat_benson_rentals:'Gato negro · Marlin’s Bait Shop',grayson_ghost_cat_ledford:'Gato negro · Ledford Motorcycles',
  grayson_mystery_interior:'Benson Rentals',easter_egg_dexter_rooftop:'Azotea de Trinity Apartments',
  easter_egg_dexter_garage:'Garaje de Dexter',native_arthur_morgan_hat_yard_sale:'Mercadillo de Orchard Avenue',
  native_marbelle_hotel_building:'Marbelle Hotel',easter_egg_bluegrass_radio_mast:'Antena de radio de Bluegrass',
  easter_egg_belville_house:'Casa misteriosa de Belville',easter_egg_capri_fountain:'Fuente de la eterna juventud de Capri',
  easter_egg_sos_island:'Playa del SOS',easter_egg_riquezas_bird_shrine:'Altar de los pájaros · Riquezas Keys',
  easter_egg_narco_sub:'Narcosubmarino abandonado',easter_egg_keys_viewing_scope:'Visor panorámico de la bahía',
  easter_egg_flamingo_garage:'Garaje de los flamencos',easter_egg_prosthetic_leg:'Pierna ortopédica',
  easter_egg_scarface_sunlite_motel:'Guiño a Scarface · Sunlite Motel',easter_egg_garage_gta_themes:'Guiños a GTA en el garaje',
  easter_egg_domestobot:'Domestobot',easter_egg_keyboard_demos:'Demos de teclado de los GTA clásicos',
  easter_egg_cat_farmhouse:'Granja de los gatos',easter_egg_vercetti_gnome:'Gnomo de Vercetti',
  easter_egg_ambrosia_ufo_sighting:'Avistamiento ovni · Spaceship House',easter_egg_lawton_mario_block:'Bloque de Mario · Lawton Paper Mill',
  easter_egg_kalaga_party_cave:'Cueva de fiesta escondida',easter_egg_hyde_island_manhunt:'Guiño a Manhunt · Hyde Island',
  easter_egg_beached_whale:'Ballena varada',easter_egg_radio_tower_prosthetic_leg:'Pierna ortopédica · Torre de radio',
  easter_egg_bridge_fireworks:'Fuegos artificiales bajo el puente',easter_egg_wishing_well:'Pozo de los deseos',
  easter_egg_halloween_house:'Casa de Halloween',easter_egg_ghost_ship_lighthouse:'1. Faro de St. Lucia',
  easter_egg_ghost_ship_journal:'2. Casa del diario',easter_egg_ghost_ship_wreck:'3. Pecio del cuchillo maldito',
  easter_egg_hellhouse:'1. Casa de los Circles of Hell',easter_egg_circles_of_hell_camp:'2. Campamento de los Circles of Hell',
  native_ufo_abduction_abandoned_car:'Coche abandonado',native_ufo_abduction_gellhorn:'Coche abandonado · South Gellhorn',
  ufo_abduction_hamlet_bunker:'Búnker de Hamlet · pista del sueño',wyman_scrapyard:'Desguace de Wyman',
  racing_introductions:'Presentación del circuito',native_race_a14a79ca:'Presentación del circuito'
};
const ahol = {Containers:'contenedores',Cones:'conos',Pallets:'palés',Buckets:'cubos',Mattresses:'colchones',Wheels:'ruedas',
  Chairs:'sillas',Fridges:'neveras',TVs:'televisores',Tires:'neumáticos',Armchairs:'sillones'};
// Prefijos genéricos en inglés que se dicen en español; el resto del nombre es propio del juego.
const prefijos = [
  [/^Helipad (\d+) - (.+)$/,'Helipuerto $1 · $2'],
  [/^Pool - (.+)$/,'Billar · $1'],
  [/^Meteorite(?: Fragment)? - (.+)$/,'Meteorito · $1'],
  [/^Meteorite Fragment \((.+)\)$/,'Meteorito · $1'],
  [/^Arcade Machine \((.+)\)$/,'Máquina recreativa · $1'],
  [/^Skyscraper - (.+)$/,'Rascacielos · $1'],
  [/^Tattoo Magazine - (.+)$/,'Revista de tatuajes · $1'],
  [/^(\d+)\. LPL Substation \((.+)\)$/,'$1. Subestación LPL ($2)'],
  [/^Vice City Portal \((.+)\)$/,'Portal de Vice City · $1'],
  [/^No Flusher Tag - (.+)$/,'Pintada de No Flusher · $1'],
  [/^Peewees Billboard - (.+)$/,'Valla de Peewees · $1'],
  [/^Message in a Bottle (\d+)$/,'Mensaje en una botella $1'],
  [/^Top Fun Drones - (.+)$/,'Top Fun Drones · $1'],
  [/^(.+) Golf Course$/,'Campo de golf $1'],
  // La específica antes que la general: si no, sale «Campo de tiro Rodgers Ranch &».
  [/^Rodgers Ranch & Shooting Range$/,'Campo de tiro Rodgers Ranch'],
  [/^(.+) Shooting Range$/,'Campo de tiro $1']
];
// Qué puede haber en las cajas amarillas (descriptionI18nKey del punto), con palabras propias.
const contenidoCaja = {
  accessories:'accesorios',ammo:'munición',card:'un cromo',cash:'dinero',cash_card:'dinero o un cromo',cash_gems:'dinero o gemas',
  cash_jewelry:'dinero o joyas',cash_medicine:'dinero o medicinas',equipment:'equipo',gear:'equipo o munición',
  gear_card:'equipo, munición o un cromo',gear_cash:'equipo, munición, dinero o suministros',gems:'gemas',jewelry:'joyas',
  medical:'medicinas',wallet:'una cartera',pills:'pastillas',tobacco:'tabaco',vape:'vapeadores',vape_pack:'vapeadores',
  acid:'drogas',cocaine:'drogas',ecstasy:'drogas',lean:'drogas',meth:'drogas',mushrooms:'drogas',steroids:'drogas',drugs:'drogas',weed:'drogas'
};

const protagonistas = /\b(luc[ií]a|jason)\b/i;
const kebab = (key) => key.toLowerCase().replace(/_/g,'-');
const idValido = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const redondear = (valor) => Math.round(valor * 10) / 10;
const caja = {left:29,top:30,width:818,height:1139};
// Un id con el nombre de un protagonista (las revistas de estilo de GTAVIMap
// llevan «jason» o «lucia» en la clave) se sustituye por la capa y un resumen
// de la clave: estable y sin el nombre.
const idDe = (capa,clave) => {
  const id = 'gv-' + kebab(clave.replace(/^native_/,''));
  return protagonistas.test(id) ? `gv-${kebab(capa.replace(/^native_/,''))}-${createHash('sha1').update(clave).digest('hex').slice(0,8)}` : id;
};
const poster = ([x,y]) => [x * M[0][0] + y * M[1][0] + M[2][0],x * M[0][1] + y * M[1][1] + M[2][1]];

// Capas de la fase 1. Una misma capa puede venir en varios archivos: se unen
// por orden de archivo (y de aparición), sin repetir puntos.
const archivos = (await readdir(join(carpeta,'datos'))).filter((name) => /^native-.*\.json$/.test(name)).sort();
const capasCrudas = new Map();
for (const archivo of archivos) {
  for (const capa of await leer(join('datos',archivo))) {
    if (!fase1.has(capa.group)) continue;
    const actual = capasCrudas.get(capa.key) ?? {key:capa.key,group:capa.group,defaultHidden:false,markers:[]};
    if (actual.group !== capa.group) throw new Error(`La capa ${capa.key} sale en dos grupos`);
    actual.defaultHidden ||= capa.defaultHidden === true;
    actual.markers.push(...capa.markers);
    capasCrudas.set(capa.key,actual);
  }
}

const {capas: reglas, cartas_comun: cartas, vehiculos_unicos: vehiculos, puntos: porPunto} = clasificacion;
// Una clave de puntos.capitulo que no es ningún punto ni capa de la fase 1 sería
// un capítulo que no se aplica sin avisar (una errata): se para.
const clavesFase1 = new Set([...capasCrudas.values()].flatMap((capa) => [capa.key,...capa.markers.map((marca) => marca.key)]));
const desconocidas = Object.values(porPunto.capitulo).flat().filter((clave) => !clavesFase1.has(clave));
if (desconocidas.length) throw new Error(`clasificacion.json → puntos.capitulo: claves que no son de la fase 1: ${desconocidas.join(', ')}`);
// «Hallazgos» es el nombre de la sección de la comunidad, que la versión de
// Cloudflare no tiene (y comprobar.mjs vigila que no aparezca): las Underwater
// Discoveries se llaman «Descubrimientos submarinos», también en su fuente.
const sinHallazgos = (texto) => texto.replace(/Hallazgos submarinos/g,'Descubrimientos submarinos');
const fuentes = Object.fromEntries(Object.entries(clasificacion.fuentes).map(([clave,[texto,url]]) => [clave,[sinHallazgos(texto),url]]));
const fuera = new Set(porPunto.fuera);
const adultoPorPunto = new Set(['motivo_drogas','motivo_violencia','motivo_sexo','motivo_bandas'].flatMap((motivo) => porPunto.adulto[motivo]));
const cajasAdultas = new Set(porPunto.adulto.cajas_por_descripcion);
const spoilerPorPunto = new Set(porPunto.spoiler);
const capituloPorPunto = new Map(Object.entries(porPunto.capitulo).flatMap(([capitulo,claves]) => claves.map((clave) => [clave,Number(capitulo)])));
// «Probable» pide dos fuentes contando GTAVIMap (criterio de la clasificación).
// Una capa con una sola fuente queda «pendiente» aunque diga otra cosa, y sus
// puntos también: puntos.estado_probable_misc (easter eggs varios, solo con G)
// ya no los sube a «probable» (revisor-web, 23/12).
const estadoCon = (estado, fuentes) => estado === 'probable' && fuentes.length < 2 ? 'pendiente' : estado;
const capituloVehiculo = new Map([...vehiculos.capitulo_3.map((clave) => [clave,3]),...vehiculos.capitulo_2.map((clave) => [clave,2])]);
const vehiculoUnaFuente = new Set(vehiculos.una_fuente);

// Reglas de cada capa: las de la clasificación, con las comunes de las cartas y
// de los vehículos únicos. Todo lo que dice la clasificación manda.
function reglaDe(capa) {
  if (capa.group === 'native_vehicle_unique') {
    return {nombre:en[`base.${capa.key}.desc`] ?? en[`base.${capa.key}.name`],que:vehiculos.que,
      como:vehiculos.premio_de_reto[capa.key] ? `${vehiculos.como} ${vehiculos.premio_de_reto[capa.key]}` : vehiculos.como,
      capitulo:capituloVehiculo.get(capa.key) ?? vehiculos.capitulo,adulto:vehiculos.adulto,spoiler:vehiculos.spoiler,
      fuentes:vehiculos.fuentes,estado:vehiculoUnaFuente.has(capa.key) ? 'pendiente' : vehiculos.estado};
  }
  const regla = reglas[capa.key];
  if (!regla) throw new Error(`La capa ${capa.key} no está en la clasificación`);
  return regla.grupo_cartas ? {...cartas,...regla} : regla;
}

const informe = {fuera:[],protagonistas:[],repetidos:[],capitulosDistintos:[]};
const textoDe = (texto) => texto?.replace(/\s+/g,' ').trim();

function nombreBase(capa, marca, sinNombre) {
  if (traducidos[marca.key]) return traducidos[marca.key];
  const propio = en[`base.${marca.key}.name`];
  if (capa.group === 'native_vehicle_unique') return en[`base.${capa.key}.desc`] ?? en[`base.${capa.key}.name`];
  if (!propio) {
    const generico = genericos[capa.key];
    if (generico) return `${generico} ${sinNombre}`;
    return reglaDe(capa).nombre;
  }
  const trash = /^Geographies of Trash - (.+)$/.exec(propio);
  if (trash) return `Ahol · ${ahol[trash[1]] ?? trash[1].toLowerCase()}`;
  for (const [patron,cambio] of prefijos) if (patron.test(propio)) return propio.replace(patron,cambio);
  return propio.replace(/ - /g,' · ');
}

// Coincidencias con nuestras fichas (coincidencias.json). Un id retirado por
// repetido pasa a la ficha que lo sustituye.
const dataJs = fileURLToPath(new URL('../src/data.js',import.meta.url));
if (!existsSync(ajustes)) {
  if (soloComprobar) throw new Error('Falta src/atlas-gtavimap-ajustes.js: ejecuta npm run gtavimap:importar.');
  // Primera vez: data.js lo importa, así que hace falta antes de cargarlo.
  await writeFile(ajustes,'export const correccionesGtavimap = {};\n');
}
const datos = await import(dataJs);
const ronda = await import('../src/atlas-ronda3.js');
const {fichasCatalogo} = await import('../src/catalogo.js');
const gemini = await import('../src/atlas-gemini.js');
const {officialReferences} = await import('../src/atlas-update.js');
const fijas = [...datos.entries,...datos.sumarRonda3(ronda)];
const vistas = new Set(fijas.map((entry) => entry.id));
const antes = [...fijas,...fichasCatalogo.filter(([id]) => !vistas.has(id)).map(datos.ficha)];
const fichas = new Set([...antes,...datos.sumarGemini(gemini,antes)].map((entry) => entry.id));

const sustituta = (id) => ronda.sustituidas[id] ?? gemini.enCatalogo[id] ?? id;
const filaCruda = new Map([...ronda.ronda3,...fichasCatalogo].map((fila) => [fila[0],fila]));

const enlaces = new Map();
for (const coincidencia of coincidencias) {
  const id = sustituta(coincidencia.atlas.id);
  if (!fichas.has(id)) throw new Error(`La coincidencia ${coincidencia.atlas.id} no es ninguna ficha del Atlas`);
  if (coincidencia.gtavimap.fase1) enlaces.set(coincidencia.gtavimap.clave,id);
}
// Enlaces manuales (clasificacion.json → enlaces, 23/12): puntos de capa que son
// claramente una ficha del Atlas (mismo nombre u objeto) y que
// coincidencias.json no recogía. Así no se pintan dos veces. Un mismo objeto
// marcado en dos capas (un pecio en «Tesoros de Kenton» y en «Descubrimientos
// submarinos») lleva dos claves para la misma ficha: sus puntos tienen que
// estar a menos de 2 unidades (se comprueba con las correcciones).
const manuales = new Map(Object.entries(clasificacion.enlaces ?? {}).map(([clave,id]) => [clave,sustituta(id)]));
const automaticas = new Set(enlaces.values());
for (const [clave,id] of manuales) {
  if (!fichas.has(id)) throw new Error(`clasificacion.json → enlaces: ${id} no es ninguna ficha del Atlas`);
  if (enlaces.has(clave)) throw new Error(`clasificacion.json → enlaces: ${clave} ya está enlazado con ${enlaces.get(clave)}`);
  if (automaticas.has(id)) throw new Error(`clasificacion.json → enlaces: la ficha ${id} ya tiene un punto enlazado en coincidencias.json`);
  enlaces.set(clave,id);
}
// Fichas del Atlas por id, con la posición anterior a las correcciones de
// GTAVIMap (posicionPrevia, data.js): así el resultado no depende de los
// ajustes que ya hay en src/.
const fichaPorId = new Map([...antes,...datos.sumarGemini(gemini,antes)].map((entry) => [entry.id,entry]));

// Puntos y capas. posicionPunto guarda la de cada punto, para los enlaces manuales.
const capas = [];
const ids = new Set();
const posicionPunto = new Map();
for (const capa of capasCrudas.values()) {
  const regla = reglaDe(capa);
  const grupo = porCapa[capa.key] ?? porGrupo[capa.group];
  const vistos = new Set();
  const puntos = [];
  let sinNombre = 0;
  let revista = 0;
  for (const marca of capa.markers) {
    if (vistos.has(marca.key)) {
      informe.repetidos.push(`${capa.key}/${marca.key}`);
      continue;
    }
    vistos.add(marca.key);
    if (!en[`base.${marca.key}.name`] && !traducidos[marca.key]) sinNombre++;
    if (fuera.has(marca.key)) {
      informe.fuera.push(`${marca.key} (${capa.key}): ${en[`base.${marca.key}.name`] ?? 'sin nombre'}`);
      continue;
    }
    // Revistas de estilo: GTAVIMap pone entre paréntesis el protagonista; aquí van numeradas.
    const nombre = capa.key === 'native_style_magazines' ? `Revista de estilo ${++revista}` : nombreBase(capa,marca,sinNombre);
    const contenido = capa.key.startsWith('native_yellow_') && /^yellow_loot_(.+)$/.exec(marca.descriptionI18nKey ?? '')?.[1];
    const texto = textoDe(porPunto.texto_neutro[marca.key]
      ?? (contenido && contenidoCaja[contenido] ? `Puede contener ${contenidoCaja[contenido]}.` : null)
      ?? (/_area$/.test(marca.descriptionI18nKey ?? '') ? 'El punto marca la zona, no el sitio exacto del escaneo.' : null));
    // El texto final de un punto es su nombre, su texto y los de su capa (qué,
    // cómo y nota, que salen en su ficha).
    const textoFinal = [nombre,texto,regla.nombre,regla.que,regla.como,regla.nota].filter(Boolean).join(' · ');
    if (protagonistas.test(textoFinal)) {
      informe.protagonistas.push(`${marca.key} (${capa.key}): «${nombre}»${protagonistas.test(`${nombre} ${texto ?? ''}`) ? '' : ' (por el texto de su capa)'}`);
      continue;
    }
    const puntoCapitulo = capituloPorPunto.get(marca.key) ?? capituloPorPunto.get(capa.key);
    const capitulo = puntoCapitulo != null && regla.capitulo != null ? Math.max(puntoCapitulo,regla.capitulo) : puntoCapitulo ?? regla.capitulo ?? null;
    if (puntoCapitulo != null && regla.capitulo != null && puntoCapitulo < regla.capitulo) informe.capitulosDistintos.push(`${marca.key}: capa ${regla.capitulo}, punto ${puntoCapitulo} → ${capitulo}`);
    const adulto = regla.adulto === true || adultoPorPunto.has(marca.key) || adultoPorPunto.has(capa.key)
      || porPunto.adulto.motivo_sexo_prefijos.some((prefijo) => marca.key.startsWith(prefijo))
      || (regla.adulto_por_descripcion === true && cajasAdultas.has(marca.descriptionI18nKey));
    const spoiler = regla.spoiler === true || spoilerPorPunto.has(marca.key) || spoilerPorPunto.has(capa.key);
    const estado = estadoCon(regla.estado,regla.fuentes);
    const id = idDe(capa.key,marca.key);
    if (!idValido.test(id) || ids.has(id)) throw new Error(`Id no válido o repetido: ${id}`);
    ids.add(id);
    const [x,y] = poster([marca.x,marca.y]).map(redondear);
    if (x < caja.left || x > caja.left + caja.width || y < caja.top || y > caja.top + caja.height) throw new Error(`${marca.key} cae fuera del póster (${x}, ${y})`);
    posicionPunto.set(marca.key,{x,y});
    const ficha = enlaces.get(marca.key);
    // Un punto que es una ficha del Atlas no se pinta (se pinta la ficha), pero
    // cuenta en su capa y hereda siempre de ella: el capítulo más alto de los
    // dos, aunque el suyo sea «por confirmar» (null), y el +18 y el spoiler.
    // Queda escrito aquí, en el archivo: si la ficha aún no ha llegado (las de
    // catalogo.js) o no llega, el punto se pinta solo y «Sin spoilers» y «+18»
    // lo ocultan igual que a su ficha.
    const enlazada = ficha && fichaPorId.get(ficha);
    const capitulos = [capitulo,enlazada?.capitulo].filter((valor) => valor != null);
    const capituloFinal = capitulos.length ? Math.max(...capitulos) : null;
    const marcas = `${adulto || enlazada?.adulto ? 'a' : ''}${spoiler || enlazada?.spoiler ? 's' : ''}${estado === 'pendiente' ? 'p' : ''}${marca.hidden ? 'o' : ''}`;
    const punto = [id,x,y,nombre,capituloFinal,marcas];
    if (texto || ficha) punto.push(texto ?? null);
    if (ficha) punto.push(ficha);
    puntos.push(punto);
  }
  // Nombres repetidos dentro de la capa: se numeran por orden de aparición.
  const veces = new Map();
  for (const punto of puntos) veces.set(punto[3],(veces.get(punto[3]) ?? 0) + 1);
  const orden = new Map();
  for (const punto of puntos) {
    if (veces.get(punto[3]) < 2) continue;
    const n = (orden.get(punto[3]) ?? 0) + 1;
    orden.set(punto[3],n);
    punto[3] = `${punto[3]} · ${n}`;
  }
  if (!puntos.length) continue;
  for (const clave of regla.fuentes) if (!fuentes[clave]) throw new Error(`Fuente desconocida ${clave} en ${capa.key}`);
  // Una capa pendiente con dos fuentes en la clasificación (los 21 vehículos de
  // una_fuente: el catálogo del Atlas tiene una sola fuente para ellos) dice
  // «1 fuente»: en su lista sale solo la que cuenta, GTAVIMap (los datos del
  // juego que dan el punto), y las demás como «referencia general».
  const pendiente = estadoCon(regla.estado,regla.fuentes) === 'pendiente';
  const cuenta = pendiente && regla.fuentes.length > 1 ? [regla.fuentes.includes('G') ? 'G' : regla.fuentes[0]] : regla.fuentes;
  const referencias = regla.fuentes.filter((clave) => !cuenta.includes(clave));
  capas.push({
    id:kebab(capa.key),grupo,nombre:sinHallazgos(regla.nombre),que:regla.que,como:regla.como,...(regla.nota ? {nota:regla.nota} : {}),
    icono:iconos[capa.key] ?? grupos.find(([clave]) => clave === grupo)[3],fuentes:cuenta,...(referencias.length ? {referencias} : {}),
    capitulo:regla.capitulo ?? null,adulto:regla.adulto === true,spoiler:regla.spoiler === true,
    estado:estadoCon(regla.estado,regla.fuentes),pendiente:estadoCon(regla.estado,regla.fuentes) === 'pendiente',apagada:capa.defaultHidden,total:puntos.length,puntos
  });
}
const ordenGrupo = new Map(grupos.map(([clave],i) => [clave,i]));
capas.sort((a,b) => ordenGrupo.get(a.grupo) - ordenGrupo.get(b.grupo));

// Posibles duplicados sin enlazar (revisor-web, 23/12): puntos que se llaman
// como una ficha que no es un lugar, a menos de 120 unidades. Antes de comparar
// se quitan el prefijo de la ficha («Salto BASE:», «Revista de tatuaje:»,
// «Pecio:», «Escaneo WAiNK:»…), lo que va entre paréntesis y el «· 2» de los
// repetidos. No se enlazan solos: se revisan uno a uno y van a
// clasificacion.json → enlaces, o se dejan (otra actividad en el mismo sitio).
// (El «·» cuenta como diacrítico en Unicode: el número se quita antes.)
const nombreComparable = (texto) => String(texto ?? '').replace(/<[^>]+>/g,'').replace(/\s*·\s*\d+$/,'').normalize('NFD').replace(/\p{Diacritic}/gu,'')
  .replace(/[’'`]/g,"'").toLowerCase().replace(/\(.*?\)/g,'').replace(/^[^:]{2,40}:\s*/,'').replace(/\s+/g,' ').trim();
const fichasPorNombre = new Map();
for (const entry of fichaPorId.values()) {
  if (entry.type === 'place') continue;
  const clave = nombreComparable(entry.title);
  if (clave.length < 5) continue;
  if (!fichasPorNombre.has(clave)) fichasPorNombre.set(clave,[]);
  fichasPorNombre.get(clave).push(entry);
}
const posiblesDuplicados = capas.flatMap((capa) => capa.puntos.filter((punto) => punto.length < 8).flatMap((punto) =>
  (fichasPorNombre.get(nombreComparable(punto[3])) ?? []).map((entry) => [capa,punto,entry,Math.hypot(entry.x - punto[1],entry.y - punto[2])]).filter(([,,,distancia]) => distancia <= 120)));

const usadas = [...new Set(capas.flatMap((capa) => [...capa.fuentes,...(capa.referencias ?? [])]))].sort();
const datosWeb = {
  version:1,
  fuente:'GTAVIMap',
  credito:'Datos: GTAVIMap',
  enlace:'https://jeanropke.github.io/GTAVIMap/',
  revisado:clasificacion.revisado,
  aviso:'Cuenta fan · No oficial · Sin relación con Rockstar Games ni Take-Two Interactive. Datos reutilizados de GTAVIMap según sus condiciones; textos propios.',
  formato:'puntos: [id, x, y, nombre, capítulo (null = por confirmar), marcas (a = +18, s = spoiler, p = pendiente de verificación, o = oculto en GTAVIMap), texto propio o null, id de la ficha del Atlas que lo sustituye]',
  fuentes:Object.fromEntries(usadas.map((clave) => [clave,fuentes[clave]])),
  grupos,
  capas
};

// JSON compacto con un punto por línea, para que los cambios se lean en git.
const json = (valor) => JSON.stringify(valor);
const lineas = ['{'];
for (const [clave,valor] of Object.entries(datosWeb)) {
  if (clave !== 'capas') {
    lineas.push(` ${json(clave)}:${json(valor)},`);
    continue;
  }
  lineas.push(' "capas":[');
  capas.forEach((capa,i) => {
    const {puntos,...resto} = capa;
    lineas.push(`  ${json(resto).slice(0,-1)},"puntos":[`);
    puntos.forEach((punto,k) => lineas.push(`${json(punto)}${k < puntos.length - 1 ? ',' : ''}`));
    lineas.push(`  ]}${i < capas.length - 1 ? ',' : ''}`);
  });
  lineas.push(' ]');
}
lineas.push('}');
const texto = lineas.join('\n') + '\n';
JSON.parse(texto);

// Correcciones de nuestras fichas (Pablo, 23/12): el error de posición es
// suelto, no por zonas, así que toda coincidencia con un solo candidato a más
// de 8 unidades pasa a la posición de GTAVIMap. Con varios candidatos no se
// toca nada (dudosas). Las de más de 100 se corrigen pero se listan aparte
// (lejanas), por si el nombre coincide con otra cosa. Las fichas rotuladas en
// el póster oficial (officialReferences) no se mueven. Tampoco las de
// clasificacion.json → no_mover (23/12): GTAVIMap contradice el sitio que
// nombra su propio texto, con 2 fuentes; van a las dudosas con su motivo.
// Los enlaces manuales de la clasificación siguen las mismas reglas (con un
// solo candidato: el que eligió quien revisó el enlace).
const umbral = 8;
const lejos = 100;
const noMover = new Map((clasificacion.no_mover ?? []).map(({id,motivo}) => [id,motivo]));
for (const [id,motivo] of noMover) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || typeof motivo !== 'string' || !motivo.trim()) throw new Error(`clasificacion.json → no_mover: id o motivo no válido (${id})`);
  if (!coincidencias.some((coincidencia) => coincidencia.atlas.id === id || sustituta(coincidencia.atlas.id) === id) && ![...manuales.values()].includes(id)) {
    throw new Error(`clasificacion.json → no_mover: ${id} no está en coincidencias.json ni en enlaces`);
  }
}
const correcciones = [];
const dudosas = [];
const rotuladas = [];
for (const coincidencia of coincidencias) {
  if (coincidencia.distancia <= umbral) continue;
  const original = coincidencia.atlas.id;
  const id = sustituta(original);
  if (coincidencia.candidatos > 1) {
    dudosas.push({id,nombre:coincidencia.atlas.nombre,distancia:coincidencia.distancia,candidatos:coincidencia.candidatos});
    continue;
  }
  const motivo = noMover.get(id) ?? noMover.get(original);
  if (motivo) {
    dudosas.push({id,nombre:coincidencia.atlas.nombre,distancia:coincidencia.distancia,motivo});
    continue;
  }
  if (officialReferences[id]) {
    rotuladas.push({id,nombre:coincidencia.atlas.nombre,distancia:coincidencia.distancia});
    continue;
  }
  // Una ficha retirada por repetida: se mide desde la que la sustituye.
  const fila = id === original ? null : filaCruda.get(id);
  const desde = fila ? {x:fila[4],y:fila[5]} : {x:coincidencia.atlas.x,y:coincidencia.atlas.y};
  const hasta = {x:redondear(coincidencia.gtavimap.x),y:redondear(coincidencia.gtavimap.y)};
  const distancia = Math.hypot(hasta.x - desde.x,hasta.y - desde.y);
  if (distancia <= umbral) continue;
  correcciones.push({id,nombre:coincidencia.atlas.nombre,desde,hasta,distancia,lejana:coincidencia.distancia > lejos,capa:coincidencia.gtavimap.capa,fase1:coincidencia.gtavimap.fase1,sustituye:id === original ? null : original});
}
const porFicha = new Map();
for (const [clave,id] of manuales) {
  const posicion = posicionPunto.get(clave);
  if (!posicion) throw new Error(`clasificacion.json → enlaces: ${clave} no es ningún punto de la fase 1 que entre en el Atlas`);
  if (!porFicha.has(id)) porFicha.set(id,[]);
  porFicha.get(id).push([clave,posicion]);
}
for (const [id,lista] of porFicha) {
  // Con varias claves manda la primera; las demás son el mismo objeto en otra capa.
  const [[,hasta]] = lista;
  const lejana = lista.find(([,posicion]) => Math.hypot(posicion.x - hasta.x,posicion.y - hasta.y) >= 2);
  if (lejana) throw new Error(`clasificacion.json → enlaces: ${lejana[0]} está a 2 unidades o más del otro punto de ${id}; dos claves de la misma ficha tienen que ser el mismo objeto`);
  const entry = fichaPorId.get(id);
  const nombre = String(entry.title).replace(/<[^>]+>/g,'');
  const desde = entry.posicionPrevia ?? {x:entry.x,y:entry.y};
  const distancia = Math.hypot(hasta.x - desde.x,hasta.y - desde.y);
  if (distancia <= umbral) continue;
  if (noMover.has(id)) {
    dudosas.push({id,nombre,distancia,motivo:noMover.get(id)});
    continue;
  }
  if (officialReferences[id]) {
    rotuladas.push({id,nombre,distancia});
    continue;
  }
  correcciones.push({id,nombre,desde,hasta,distancia,lejana:distancia > lejos,manual:true,sustituye:null});
}
correcciones.sort((a,b) => b.distancia - a.distancia || a.id.localeCompare(b.id));
const coma = (valor) => String(redondear(valor)).replace('.',',');
const modulo = `// Generado por scripts/importar-gtavimap.mjs (npm run gtavimap:importar): no lo
// edites a mano. Fichas del Atlas mal colocadas según GTAVIMap (Pablo, 23/12):
// las que coinciden por nombre con un punto de GTAVIMap (trabajo/gtavimap/
// coincidencias.json) con un solo candidato, o que la clasificación enlaza a
// mano («enlace manual»), y a más de ${umbral} unidades pasan a
// la posición de GTAVIMap («Datos: GTAVIMap»). data.js las aplica en ficha(),
// después de las demás correcciones. \`lejanasGtavimap\`: las corregidas que
// estaban a más de ${lejos} (revisar que el nombre no coincida con otra cosa).
// Con varios candidatos no se mueve nada: van en \`dudosasGtavimap\`, con las
// de \`no_mover\` de la clasificación (su texto, con 2 fuentes, nombra otro sitio).
// Lo contrario va en src/datos/gtavimap-fase1.json: cada punto enlazado lleva
// escritos el capítulo, el +18 y el spoiler que hereda de su ficha.
export const correccionesGtavimap = {
${correcciones.map((c) => `  ${json(c.id)}: {x:${c.hasta.x},y:${c.hasta.y}}, // ${c.nombre}: de (${coma(c.desde.x)}; ${coma(c.desde.y)}), a ${coma(c.distancia)} unidades${c.sustituye ? `; la coincidencia era la retirada ${c.sustituye}` : ''}${c.manual ? '; enlace manual' : ''}`).join('\n')}
};

export const lejanasGtavimap = [
${correcciones.filter((c) => c.lejana).map((c) => `  ${json(c.id)},`).join('\n')}
];

export const dudosasGtavimap = [
${dudosas.map((d) => `  ${json(d.id)}, // ${d.nombre}: ${d.motivo ? `no se mueve. ${d.motivo}` : `${d.candidatos} candidatos, el más cercano a ${coma(d.distancia)}`}`).join('\n')}
];
${rotuladas.length ? `
// Rotuladas en el póster oficial: conservan la posición del rótulo.
export const rotuladasGtavimap = [
${rotuladas.map((r) => `  ${json(r.id)}, // ${r.nombre}: a ${coma(r.distancia)}`).join('\n')}
];
` : ''}`;

if (soloComprobar) {
  const iguales = await Promise.all([[salida,texto],[ajustes,modulo]].map(async ([ruta,contenido]) => existsSync(ruta) && await readFile(ruta,'utf8') === contenido));
  if (iguales.every(Boolean)) console.log('GTAVIMap: src/datos/gtavimap-fase1.json y src/atlas-gtavimap-ajustes.js están al día.');
  else {
    console.error('GTAVIMap: los archivos generados no coinciden con trabajo/gtavimap. Ejecuta npm run gtavimap:importar.');
    process.exitCode = 1;
  }
  process.exit();
}
await mkdir(fileURLToPath(new URL('../src/datos/',import.meta.url)),{recursive:true});
await writeFile(salida,texto);
await writeFile(ajustes,modulo);

const porGrupoPanel = Object.fromEntries(grupos.map(([clave]) => [clave,capas.filter((capa) => capa.grupo === clave).reduce((suma,capa) => suma + capa.total,0)]));
const enlazados = capas.flatMap((capa) => capa.puntos).filter((punto) => punto.length > 7).length;
console.log(`GTAVIMap fase 1: ${capas.length} capas y ${capas.reduce((suma,capa) => suma + capa.total,0)} puntos → src/datos/gtavimap-fase1.json (${(Buffer.byteLength(texto) / 1024).toFixed(1)} KiB)`);
console.log('Por grupo:',Object.entries(porGrupoPanel).map(([clave,n]) => `${clave} ${n}`).join(' · '));
console.log(`Enlazados con fichas del Atlas (no se pintan dos veces): ${enlazados}`);
console.log(`Fuera por la clasificación (${informe.fuera.length}):\n  ${informe.fuera.join('\n  ')}`);
console.log(`Fuera por nombrar a Lucia o Jason (${informe.protagonistas.length}):\n  ${informe.protagonistas.join('\n  ')}`);
if (informe.repetidos.length) console.log(`Repetidos en GTAVIMap (${informe.repetidos.length}): ${informe.repetidos.join(', ')}`);
if (informe.capitulosDistintos.length) console.log(`Capítulo de punto más bajo que el de su capa (manda el de la capa, el más alto):\n  ${informe.capitulosDistintos.join('\n  ')}`);
console.log(`Fichas corregidas (${correcciones.length}) → src/atlas-gtavimap-ajustes.js; a más de ${lejos}: ${correcciones.filter((c) => c.lejana).map((c) => c.id).join(', ')}`);
console.log(`Dudosas sin tocar (varios candidatos o no_mover): ${dudosas.map((d) => d.id).join(', ') || 'ninguna'}`);
if (rotuladas.length) console.log(`Rotuladas en el póster, sin mover: ${rotuladas.map((r) => r.id).join(', ')}`);
console.log(`Posibles duplicados sin enlazar, por nombre y sin prefijo (${posiblesDuplicados.length}):${posiblesDuplicados.map(([capa,punto,entry,distancia]) =>
  `\n  ${capa.id} «${punto[3]}» cap ${punto[4]} ↔ ${entry.id} cap ${entry.capitulo}${entry.spoiler ? ' (spoiler)' : ''} a ${distancia.toFixed(0)} u`).join('')}`);
