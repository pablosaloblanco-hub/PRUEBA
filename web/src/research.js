import {toPoint} from './atlas-update.js';

export const checkedAt = '30 nov 2026';

export const researchSources = {
  rockstarPoster: ['Rockstar Games · Mapa imprimible', 'https://www.rockstargames.com/VI/media/artwork-wallpapers'],
  confirmedCodes: ['Find Leonida · Códigos contrastados', 'https://findleonida.com/en/locations/safe-codes/'],
  garageList: ['GTABase · Ubicaciones y requisitos de garajes', 'https://www.gtabase.com/gta-6/articles/how-to-unlock-garages-in-gta-6'],
  garageMap: ['Visita Leonida · Mapa de refugios y garajes', 'https://visitaleonida.com/en/gta-6/guide/safehouses-garages'],
  homes: ['Beebom · Refugios de la historia', 'https://beebom.com/gta-6-safehouse-locations/'],
  homesMap: ['GTA6Walk · Refugios y desbloqueos', 'https://www.gta6walk.com/map/safehouses/'],
  weaponGuide: ['Beebom · Ubicaciones de armas únicas', 'https://beebom.com/gta-6-legendary-weapons/'],
  powerpyxVariants: ['PowerPyx · Variantes de armas', 'https://www.powerpyx.com/gta-6-all-weapon-variants-locations/'],
  gtabaseLyle: ['GTABase · Lyle’s H&L .38', 'https://www.gtabase.com/gta-6/weapons/lyles-h-l-38'],
  weaponDetails: ['GAMES.GG · Guía de armas únicas', 'https://games.gg/grand-theft-auto-vi/guides/all-legendary-weapons-locations-in-gta-6/'],
  weaponPocket: ['GTA6 Pocket · Armas únicas', 'https://gta6pocket.com/en/legendary-weapons/'],
  baseJumps: ['PowerPyx · Saltos BASE', 'https://www.powerpyx.com/gta-6-all-base-jump-locations/'],
  underwater: ['PowerPyx · Descubrimientos submarinos', 'https://www.powerpyx.com/gta-6-all-underwater-discoveries-locations/'],
  waink: ['PowerPyx · Escaneos WAiNK', 'https://www.powerpyx.com/gta-6-all-waink-scan-locations/'],
  growlerCar: ['GTABase · Zonas de aparición del Pfister Growler', 'https://www.gtabase.com/es/vehiculos/gta-6/growler']
};

export const evidenceLabels = {
  official: ['Oficial', 'Fuente primaria de Rockstar Games.'],
  verified: ['Contrastado', 'El dato principal coincide en varias guías.'],
  reported: ['Por contrastar', 'La información procede de una guía y está pendiente de comprobación adicional.'],
  disputed: ['Ubicación en disputa', 'Las fuentes discrepan sobre el lugar al que corresponde el dato.'],
  community: ['Comunidad · sin verificar', 'La aportación pasó moderación. Su contenido sigue pendiente de verificación.']
};

const vice = 'Vice City';
const keys = 'Leonida Keys';
const grass = 'Grassrivers';
const port = 'Port Gellhorn';
const ambrosia = 'Ambrosia';
const kalaga = 'Mount Kalaga';

const rows = [
  ['jason-refugio', 'place', 'Casa de Jason', keys, 1087, 2244, 'Refugios', 'Refugio en Key Lento. La guía identifica Peach Palm Drive.', ['homes', 'homesMap'], {chapter:1}],
  ['seventh-garage', 'place', '7th Avenue Garage', vice, 1197, 1438, 'Garajes de almacenamiento', 'Garaje de una plaza al este del aeropuerto, en el barrio de Salton.', ['garageList', 'garageMap']],
  ['atlantic-garage', 'place', 'Atlantic Court Garage', vice, 1683, 1387, 'Garajes de almacenamiento', 'Garaje de una plaza en Ocean Beach. Se puede comprar desde la aplicación inmobiliaria del juego.', ['garageList', 'garageMap']],
  ['vela-rota-garage', 'place', 'Vela Rota Driver Garage', vice, 512, 1404, 'Garajes de almacenamiento', 'Garaje de una plaza en Capri. La ficha señala Capri como zona de búsqueda.', ['garageList', 'garageMap']],
  ['growler-peacock-bay', 'vehicle', 'Pfister Growler · Peacock Bay', vice, 1289, 1714, 'Aparición variable', 'La guía registra una mayor probabilidad de encontrar este modelo en Peacock Bay. Es tráfico variable y la ficha no garantiza un punto de aparición.', ['growlerCar']],
  ['kingfishers-akulus', 'weapon', 'Kingfishers Akulus', grass, 976, 1990, 'Armas cortas', 'Variante documentada en Sunrise RV Park, al norte de Cottonmouth Lake.', ['weaponGuide','weaponDetails'], {related:['sunrise-rv']}],
  ['swamp-bait', 'weapon', 'Swamp Bait Akulus', grass, 1040, 1980, 'Armas cortas', 'Revisa el suelo interior de la cabaña de caza en la zona de Pelican Valley y Gullet Marsh.', ['weaponGuide','weaponDetails']],
  ['chromium-w10', 'weapon', 'Chromium W-10', vice, 1317, 1226, 'Subfusiles', 'Busca el estuche en la casa trasera de la operación de La Perle.', ['weaponGuide','weaponDetails']],
  ['cockroach-556', 'weapon', 'Cockroach Xtreme 556', vice, 1307, 1587, 'Rifles', 'En el patio del Sunrise Motel de Tequesta, revisa el pequeño garaje y la pila de rollos que oculta el arma.', ['weaponGuide','weaponDetails']],
  ['polilla-negra', 'weapon', 'La Polilla Negra KZ-59', grass, 607, 1713, 'Rifles', 'Variante asociada a Palmer Fishing Warehouse. El marcador señala el entorno de Bobcat Key y Watson Bay.', ['weaponGuide','weaponDetails'], {related:['palmer-safe']}],
  ['black-eagle-m306', 'weapon', 'Black Eagle Import M306 TMR', vice, 1124, 1321, 'Rifles', 'En el almacén de Black Eagle en Balsero, detrás de unas cajas de la zona enrejada.', ['weaponGuide','weaponDetails'], {related:['black-eagle-door','black-eagle-safe']}],
  ['smuggler-gorse', 'weapon', 'Smuggler Gorse 425', keys, 681, 2290, 'Escopetas', 'Busca el barco abandonado junto a la orilla de un islote de Permit Keys.', ['weaponGuide','weaponPocket']],
  ['base-kalaga', 'collectible', 'Mount Kalaga Base Jump', kalaga, 943, 560, 'Saltos BASE', 'Desafío de paracaídas del parque nacional. La guía incluye su captura y lo distingue del salto de Kalaga Outcrop.', ['baseJumps'], {related:['base-outcrop']}],
  ['base-outcrop', 'collectible', 'Kalaga Outcrop Base Jump', kalaga, 943, 560, 'Saltos BASE', 'Segundo salto BASE del entorno de Mount Kalaga. Abre la captura de la fuente para localizar el punto de salida.', ['baseJumps'], {related:['base-kalaga']}],
  ['bobcat-carcass', 'collectible', 'Bobcat Key Carcass', grass, 607, 1713, 'Descubrimientos submarinos', 'Descubrimiento submarino en el entorno de Bobcat Key. La ficha señala el cayo y la guía enlaza las capturas del lugar.', ['underwater']],
  ['capri-carcass', 'collectible', 'Capri Sound Carcass', vice, 512, 1430, 'Descubrimientos submarinos', 'Descubrimiento submarino del entorno de Capri Sound. Busca el punto concreto en la guía antes de sumergirte.', ['underwater']],
];

export const researchedEntries = rows.map(([id,type,title,region,x,y,subtype,body,references,options]) => [
  id,type,title,region,...toPoint(x,y),body,references[0],
  {subtype,approx:true,trust:references.length > 1 ? 'verified' : 'reported',evidence:references.slice(1),
    reviewedAt:checkedAt,...options}
]);

const crossChecked = {
  nova:['confirmedCodes','garageCodes'],
  'pelican-safe':['confirmedCodes','weaponDetails'],
  'farm-fix':['confirmedCodes','garageCodes'],
  marbelle:['marbelle','confirmedCodes'],
  'casa-guardia':['confirmedCodes','garageCodes'],
  'sunrise-rv':['confirmedCodes','garageCodes'],
  'cottonmouth-safe':['confirmedCodes','dexertoSafes'],
  'carrier-warehouse-safe':['confirmedCodes','dexertoSafes'],
  'saber-balsero-safe':['confirmedCodes','dexertoSafes'],
  'saber-cuba-safe':['confirmedCodes','garageCodes'],
  'drip-drops-safe':['confirmedCodes','garageCodes'],
  'janjak-safe':['confirmedCodes','garageCodes'],
  'watson-safehouse':['confirmedCodes','dexertoSafes'],
  'brian-lockup':['garageCodes','pocketCodes'],
  'couch-potato':['couch','weaponDetails'],
  scrapper:['arms','weaponGuide'],
  'lyle-38':['powerpyxVariants','gtabaseLyle'],
  'ride-free':['arms','weaponDetails'],
  'cargo-38':['weaponGuide','weaponDetails'],
  'w-22':['weaponGuide','weaponPocket'],
  nipper:['pcgWeapons','weaponGuide'],
  'laird-350':['weaponGuide','weaponDetails']
};

const revised = {
  'lyle-38':{reviewedAt:'29 dic 2026'},
  'farm-fix':{body:'Laboratorio en la región de Ambrosia. La combinación aparece marcada en una libreta dentro del recinto.'},
  'wonder-whale':{evidence:['waink']},
  'thirsty-wolf-safe':{
    trust:'disputed',code:null,source:'confirmedCodes',evidence:['dexertoSafes'],
    body:'Una guía atribuye la combinación 1982 a este local. Otras confirman ese código para un escondite de moteros y dejan pendiente identificar el edificio.',
    reviewedAt:checkedAt
  }
};

export function researchFor(id) {
  const [source,...evidence] = crossChecked[id] ?? [];
  return {
    ...(source ? {source,evidence,trust:'verified',reviewedAt:checkedAt} : {}),
    ...revised[id]
  };
}
