import {evidenceLabels, researchSources, researchedEntries, researchFor} from './research.js';
import { expansion, newSources, officialReferences } from './atlas-update.js';
import { ampliacion, ampliacionSources, correcciones } from './atlas-ampliacion.js';
import { retiradas, correccionesRonda3 } from './atlas-ronda3-ajustes.js';
import { correccionesGtavimap } from './atlas-gtavimap-ajustes.js';
import { regionesCorregidas } from './atlas-regiones.js';

export const groups = {
  place: { label: 'Lugares', one: 'Lugar', color: '#65efda', icon: 'pin', description: 'Ciudades, barrios y paisajes de Leonida.' },
  safe: { label: 'Cajas y accesos', one: 'Código', color: '#f8cd78', icon: 'safe', description: 'Combinaciones de cajas fuertes, puertas y garajes, con pistas para las claves variables.' },
  weapon: { label: 'Armas únicas', one: 'Arma única', color: '#b7a2ff', icon: 'target', description: 'Variantes con nombre propio y pistas sobre dónde conseguirlas.' },
  vehicle: { label: 'Vehículos', one: 'Vehículo', color: '#74b8ff', icon: 'car', description: 'Coches especiales, motos y aeronaves para explorar Leonida.' },
  collectible: { label: 'Coleccionables', one: 'Coleccionable', color: '#72e89e', icon: 'gem', description: 'Saltos, cartas y escaneos opcionales para marcar en tu partida.' },
  secret: { label: 'Secretos y encargos', one: 'Secreto', color: '#d4ff3a', icon: 'keyhole', description: 'Easter eggs y encargos opcionales: dónde empiezan, sin destripar la historia.' },
  community: { label:'Hallazgos de la comunidad', one:'Hallazgo', color:'#ff9bdb', icon:'users', description:'Ubicaciones aportadas por la comunidad y revisadas por GTA 6 Español.' },
  activity: { label: 'Actividades', one: 'Actividad', color: '#ffa680', icon: 'flag', description: 'Circuitos, carreras y recintos de ocio rotulados en el plano.' }
};

export const sources = {
  official: ['Rockstar Games', 'https://www.rockstargames.com/VI'],
  community: ['Hallazgos de GTA 6 Español', '/#hallazgos'],
  map: researchSources.rockstarPoster,
  safeGuide: ['All Things How', 'https://allthings.how/gta-6-robbery-safe-codes/'],
  arms: ['GTA6 University', 'https://gta6.university/guides/gta-6-unique-weapons/'],
  couch: ['GTABase', 'https://www.gtabase.com/gta-6/weapons/couch-potato-mustang-357'],
  cars: ['gta.guide', 'https://gta.guide/gta-6/guides/rare-vehicles'],
  stuntMap: ['PowerPyx · Saltos acrobáticos', 'https://www.powerpyx.com/gta-6-all-stunt-jump-locations/'],
  marbelle: ['Video Games Chronicle', 'https://www.videogameschronicle.com/guide/gta-6-marbelle-hotel-location-and-safe-code-how-to-find-the-silent-hill-easter-egg/'],
  ocean: ['GTA6 Briefing', 'https://gta6briefing.com/map/ocean-beach'],
  ...newSources,
  ...researchSources,
  ...ampliacionSources
  // Las fuentes de la ronda 3 y del informe de Gemini se suman con sus fichas
  // (sumarRonda3 y sumarGemini).
};

export const regions = ['Vice City', 'Leonida Keys', 'Grassrivers', 'Port Gellhorn', 'Ambrosia', 'Mount Kalaga', 'Leonida Norte', 'Costa Este'];

const points = [
  ['vice-city','place','Vice City','Vice City',583,624,'El centro urbano de Leonida. Usa esta referencia para explorar los barrios y los puentes hacia Vice Beach.','official'],
  ['vice-beach','place','Vice Beach','Vice City',749,586,'Franja costera al este del centro urbano. La playa y los puentes de acceso ayudan a orientarse.','map'],
  ['ocean-beach','place','Ocean Beach','Vice City',756,622,'Barrio costero en el extremo sur de Vice Beach. Sus hoteles art déco están en el entorno de Shore Drive.','ocean',{approx:true}],
  ['vcia','place','Aeropuerto de Vice City','Vice City',491,681,'El aeropuerto internacional, al oeste del centro. Las pistas se distinguen con facilidad en el mapa.','map'],
  ['capri','place','Capri','Vice City',248,629,'Zona urbana al oeste del aeropuerto. Úsala como referencia para las búsquedas de vehículos de alta gama.','map'],
  ['port-gellhorn','place','Port Gellhorn','Port Gellhorn',273,431,'Ciudad industrial y portuaria del condado de Kelly en la costa oeste de Leonida.','official'],
  ['draper-island','place','Draper Island','Port Gellhorn',212,360,'Isla frente a Port Gellhorn, unida a tierra firme.','map'],
  ['ambrosia','place','Ambrosia','Ambrosia',486,428,'Localidad industrial al sur del lago Leonida, junto a la ruta 35.','official'],
  ['lake-leonida','place','Lago Leonida','Ambrosia',532,375,'El gran lago interior situado entre Ambrosia y la costa este.','map'],
  ['belville','place','Belville','Ambrosia',572,475,'Localidad al sureste de Ambrosia, conectada con el corredor hacia Vice City.','map'],
  ['mount-kalaga','place','Mount Kalaga','Mount Kalaga',417,270,'Área natural del norte. El mapa de Rockstar señala aquí el parque nacional.','official'],
  ['grayson','place','Grayson','Mount Kalaga',334,261,'Localidad al oeste del parque nacional y junto a la ruta 628.','map'],
  ['bonanza','place','Bonanza','Leonida Norte',435,170,'Población del extremo norte de Leonida, en el condado de Lummox.','map'],
  ['millport','place','Millport','Leonida Norte',576,277,'Localidad al noreste del parque nacional, cerca de la costa atlántica.','map'],
  ['waning-sands','place','Waning Sands','Costa Este',648,386,'Localidad costera al este del lago Leonida, junto al corredor de la I-97.','map'],
  ['grassrivers','place','Grassrivers','Grassrivers',404,796,'Humedales al suroeste de Vice City. Las vías elevadas y los canales son referencias para orientarse.','official'],
  ['hamlet','place','Hamlet','Grassrivers',500,822,'Localidad al sureste de Grassrivers, junto a la ruta 35.','map'],
  ['watson-bay','place','Watson Bay','Grassrivers',380,839,'Localidad situada al suroeste de Hamlet, junto al borde de los humedales.','map'],
  ['pelican-valley','place','Pelican Valley','Grassrivers',459,884,'Sector de humedales al sur de Hamlet y al este de Watson Bay.','map'],
  ['leonida-keys','place','Leonida Keys','Leonida Keys',354,1054,'Cadena de islas conectada por la ruta 1A en el sur de Leonida.','official'],
  ['key-lento','place','Key Lento','Leonida Keys',500,1000,'Localidad en el acceso noreste al archipiélago.','map'],
  ['southwind','place','Southwind','Leonida Keys',285,1024,'Localidad en la parte occidental de los cayos, próxima a la estación aérea.','map'],
  ['mile-zero','place','Mile Zero Air Station','Leonida Keys',243,1050,'Estación aérea en el suroeste de los cayos. En el juego tiene acceso restringido.','map'],

  ['nova','safe','Nova Auto Junkyard','Grassrivers',530,826,'Desguace de Hamlet. Busca la caja en el garaje. La guía localiza la pista junto a la caja.','safeGuide',{code:'7777',approx:true}],
  ['pelican-safe','safe','Puesto de Pelican Valley','Grassrivers',460,920,'El ordenador del puesto de investigación de Pelican Valley permite conseguir la combinación de la caja.','arms',{code:'0072',approx:true}],
  ['farm-fix','safe','Farm Fix','Ambrosia',599,480,'En Belville. La guía describe una libreta con la combinación marcada dentro del laboratorio.','safeGuide',{code:'2121',approx:true}],
  ['marbelle','safe','Marbelle Hotel','Vice City',582,583,'Al sur de Crosstown, cerca de Nine1Nine. La pista de la caja está en una nota de la azotea.','marbelle',{code:'955214',approx:true}],
  ['casa-guardia','safe','Casa Guardia','Vice City',538,622,'Caja de Casa Guardia, en el sector de Little Cuba.','safeGuide',{code:'1965',approx:true}],
  ['sunrise-rv','safe','Sunrise RV Park','Grassrivers',434,815,'Caja del campamento de los Kingfishers. Busca la nota con la combinación en uno de los edificios.','safeGuide',{code:'6769',approx:true}],

  ['couch-potato','weapon','Couch Potato Mustang .357','Port Gellhorn',298,447,'En el exterior de una casa móvil junto a Tanglewood Lane. Busca el sofá suspendido de un árbol.','couch',{approx:true}],
  ['scrapper','weapon','Scrapper VF5C','Port Gellhorn',228,442,'Variante que se encuentra en el piso superior del motel usado por Kolt & Associates.','arms',{approx:true}],
  ['lyle-38','weapon','Lyle’s H&L .38','Leonida Norte',453,183,'En un cobertizo abandonado en lo alto de una colina, al sur de Bonanza: se entra por la puerta lateral. Según una sola guía, está en el maletero del coche que hay dentro (pendiente de verificación).','arms',{approx:true}],
  ['ride-free','weapon','Ride Free H&L .38','Ambrosia',463,443,'Está en la oficina del escondite de Final Chapter, cerca de Ambrosia.','arms',{approx:true}],
  ['cargo-38','weapon','Cargo H&L .38','Vice City',687,669,'Variante escondida en un contenedor de carga en el puerto de Vice City.','arms',{approx:true}],
  ['w-22','weapon','Kingfishers W-22','Grassrivers',421,874,'En un estuche del edificio principal de Fishing Shacks, en Wetman Bay.','arms',{approx:true}],
  ['crabshack','weapon','Crabshack VF5','Grassrivers',477,927,'En una caseta sobre el agua, cerca del puesto de investigación de Pelican Valley.','arms',{approx:true}],
  ['nipper','weapon','Assassin Nipper .38','Leonida Keys',299,1002,'Busca una embarcación encallada cerca del extremo sur de la isla oriental de Permit Keys. La guía incluye la captura del punto.','pcgWeapons',{approx:true,evidence:['arms'],subtype:'Armas cortas'}],

  ['phoenix','vehicle','Imponte Phoenix','Grassrivers',488,843,'La ficha señala el entorno del depósito policial de Hamlet.','cars',{chapter:1,approx:true}],
  ['duster','vehicle','Duster','Leonida Keys',514,978,'Biplano en una pista pequeña junto a Boundary Road, cerca de Key Lento.','cars',{chapter:1,approx:true}],
  ['maverick','vehicle','Maverick','Leonida Keys',268,1015,'Helicóptero que aparece en un muelle privado de Southwind, cerca de Sherwin Boatworks.','cars',{chapter:1,approx:true}],
  ['rhino','vehicle','Hauners Rhino','Leonida Keys',231,1062,'Vehículo disponible en el sector sur de Mile Zero Air Station.','cars',{chapter:1,approx:true}],
  ['lazer','vehicle','Hauners P-996 Lazer','Leonida Keys',243,1024,'Busca el avión cerca de la pista y los hangares del sector norte de Mile Zero. Su posición puede variar.','cars',{chapter:1,approx:true}],
  ['key-phoenix','vehicle','Maibatsu Penumbra FF','Vice City',680,640,'Coche personalizado en el garaje de una villa de Vespucci Island.','cars',{approx:true}],

  ['mile-zero-jump','collectible','Salto de Mile Zero','Leonida Keys',262,1051,'Salto acrobático próximo al acceso sureste de Mile Zero Air Station.','stuntMap',{approx:true}],
  ['lake-lock-jump','collectible','Salto de la esclusa sur','Ambrosia',532,424,'Salto acrobático de la esclusa del sur del lago Leonida.','stuntMap',{approx:true}],
  ['key-lento-west-jump','collectible','Salto oeste del puente de Key Lento','Leonida Keys',478,1001,'Busca la rampa en el tramo oeste del puente de Key Lento. Abre la guía de la ficha para ver la captura de referencia.','stuntMap',{approx:true}],
  ['key-lento-east-jump','collectible','Salto este del puente de Key Lento','Leonida Keys',520,996,'Busca la rampa del tramo este del puente de Key Lento. Es un salto independiente del tramo oeste.','stuntMap',{approx:true}],
  ['hamlet-jump','collectible','Salto de Hamlet Backyard','Grassrivers',513,809,'Salto registrado en Hamlet. La ficha usa la localidad como referencia y la guía muestra el punto concreto.','stuntMap',{approx:true}],
  ['beach-marina-jump','collectible','Salto de Ocean Beach Marina','Vice City',738,637,'Salto de la marina de Ocean Beach. Usa la captura de la guía para identificar el punto de salto.','stuntMap',{approx:true}],
  ['draper-jump','collectible','Salto de Draper Island','Port Gellhorn',200,378,'Salto en Draper Island. El marcador indica la zona de la isla y la guía incluye la ubicación concreta.','stuntMap',{approx:true}],
  ['millport-jump','collectible','Salto del puerto de Millport','Leonida Norte',595,270,'Salto registrado en el puerto de Millport. El marcador aproxima el área portuaria.','stuntMap',{approx:true}]
];

const defaultSubtypes = {safe:'Cajas fuertes', collectible:'Saltos acrobáticos'};

// Etiquetas de verificación: las de research.js más la de «una sola fuente».
export const trustLabels = {
  ...evidenceLabels,
  single: ['Pendiente de verificación · 1 fuente', 'Solo una fuente seria recoge este dato. Falta una segunda que lo confirme.']
};

// Opciones de contenido de cada ficha (Pablo, 09/12):
// - `capitulo`: número de capítulo; sin el campo cuenta como 1. Con «Sin spoilers»
//   se ocultan las de capítulo 2 en adelante.
// - `spoiler`: tras la historia o tras una misión de capítulo desconocido. Se
//   ocultan con «Sin spoilers» aunque sean del capítulo 1.
// - `adulto`: drogas, contenido sexual o violencia. Ocultas salvo con «+18».
// - `fuentes`: claves de `sources`; con una sola, la ficha queda «Pendiente de
//   verificación · 1 fuente». Sustituye a `source` y `evidence`.
export function ficha([id,type,title,region,x,y,body,source,options = {}]) {
  const reference = officialReferences[id];
  const [mapX,mapY] = reference ?? [x,y];
  const [main = source,...rest] = options.fuentes ?? [];
  const entry = {id,type,title,region,x:mapX,y:mapY,body,source:main,subtype:defaultSubtypes[type],trust:'reported',...options,...researchFor(id)};
  if (options.fuentes) entry.evidence = rest;
  if (reference) {
    entry.evidence = main === 'map' ? [] : [main,...rest];
    entry.source = 'map';
    entry.approx = false;
    entry.mapped = true;
  }
  if (entry.mapped || (type === 'place' && entry.source === 'official')) entry.trust = 'official';
  Object.assign(entry, correcciones[id]?.(entry), correccionesRonda3[id]);
  // Posición de GTAVIMap para las fichas que estaban mal colocadas (Pablo, 23/12):
  // la ficha muestra el crédito «Datos: GTAVIMap». `posicionPrevia` guarda la
  // anterior: el importador (importar-gtavimap.mjs) mide desde ella.
  if (correccionesGtavimap[id] && !reference) Object.assign(entry, {posicionPrevia:{x:entry.x,y:entry.y}}, correccionesGtavimap[id], {posicionGtavimap:true});
  // Región corregida con las reglas de frontera (atlas-regiones.js, Pablo, 25/12).
  if (regionesCorregidas[id]) entry.region = regionesCorregidas[id];
  entry.capitulo = Math.max(1, Number(entry.capitulo ?? entry.chapter ?? 1) || 1);
  if (options.capitulo) entry.chapter = entry.capitulo;
  entry.adulto = entry.adulto === true;
  if (options.fuentes?.length === 1 && entry.trust !== 'official') entry.trust = 'single';
  delete entry.fuentes;
  return entry;
}

// `capituloNota`: «estimado» (deducido por la zona), «según la banda»… Se
// muestra junto al capítulo. `trust: 'single'` en las opciones fuerza la
// etiqueta de una sola fuente aunque la ficha cite dos páginas.
const retirada = new Set(retiradas);
export const entries = [...points, ...expansion, ...researchedEntries, ...ampliacion]
  .filter(([id]) => !retirada.has(id)).map(ficha);

// Las 362 fichas de la ronda 3 (atlas-ronda3.js, ~160 KB) no entran en la
// primera carga: app.js las trae con el catálogo y las suma con esta función,
// que también registra sus fuentes.
export function sumarRonda3({ronda3, ronda3Sources}) {
  Object.assign(sources, ronda3Sources);
  return ronda3.filter(([id]) => !retirada.has(id)).map(ficha);
}

// Las fichas del informe de Gemini (21/12, atlas-gemini.js) llegan con el
// catálogo: solo las que el catálogo no tiene ya, cada una junto a su ancla.
// `atlas` son las fichas ya normalizadas, con las de la ronda 3 y el catálogo.
export function sumarGemini({fichasGemini, geminiSources}, atlas) {
  Object.assign(sources, geminiSources);
  return fichasGemini(atlas).map(ficha);
}

export const featuredGuides = [
  ['safe','Códigos de cajas fuertes y accesos','Busca una combinación para una caja, una puerta o un garaje.'],
  ['weapon','Armas únicas','Variantes con nombre propio y dónde conseguirlas.'],
  ['vehicle','Vehículos especiales','Coches, motos y aeronaves para ampliar tu garaje.'],
  ['collectible','Coleccionables y saltos','Encuentra cartas, escaneos WAiNK y saltos acrobáticos.'],
  ['place','Lugares de Leonida','Consulta barrios, islas, playas y servicios.'],
  ['activity','Circuitos y actividades','Sitúa los circuitos y los recintos de ocio de Leonida.']
];

export const socials = [
  ['Instagram','instagram','https://www.instagram.com/gta6espa/','@gta6espa'],
  ['TikTok','tiktok','https://www.tiktok.com/@gta6espa','@gta6espa'],
  ['YouTube','youtube','https://www.youtube.com/channel/UCnz2worjVIUevXTUdfzziZg','GTA 6 Español'],
  ['Twitch','twitch','https://www.twitch.tv/gta6espa','@gta6espa']
];

export const directories = {
  safe: ['Más cajas fuertes en GTABase','https://www.gtabase.com/es/gta-6/mapa/?feature=safe'],
  weapon: ['Catálogo de armas únicas','https://www.gtabase.com/es/gta-6/mapa/?feature=unique-weapon'],
  vehicle: ['Catálogo de vehículos destacados','https://www.gtabase.com/es/gta-6/mapa/?feature=standout-vehicle'],
  collectible: newSources.dexertoCollectibles,
  place: ['Descubrir Leonida en Rockstar','https://www.rockstargames.com/VI/only-in-leonida'],
  activity: newSources.pcgMap
};
