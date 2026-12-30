export const newSources = {
  rockstarRegions: ['Rockstar Games · Only in Leonida', 'https://www.rockstargames.com/VI/only-in-leonida'],
  pcgMap: ['PC Gamer · Regiones y actividades', 'https://www.pcgamer.com/games/grand-theft-auto/gta-6-map/'],
  pcgWeapons: ['PC Gamer · Armas únicas', 'https://www.pcgamer.com/games/grand-theft-auto/gta-6-unique-weapons/'],
  kolt556: ['GTA6.house · Kolt 556', 'https://gta6.house/library/weapons/kolt-associates-556-assault-rifle'],
  kingfishers: ['GTA6.house · Kingfishers', 'https://gta6.house/library/characters/kingfishers'],
  dexertoSafes: ['Dexerto · Cajas y combinaciones', 'https://www.dexerto.com/wikis/gta-6/safe-codes-and-locations/'],
  rarethiefYacht: ['Rare Thief · Caja del yate de Belpoint', 'https://rarethief.com/gta-vi-belpoint-yacht-safe-code-and-bg-ark-royal-ashore-watch/'],
  keengamerYacht: ['KeenGamer · Caja del yate de Belpoint', 'https://www.keengamer.com/articles/guides/gta-6-belpoint-yacht-safe-code-and-location/'],
  magicYacht: ['Magic Game World · Caja del yate de Belpoint', 'https://www.magicgameworld.com/gta-6-belpoint-yacht-safe-code-and-how-to-swim-inside-the-wreck/'],
  pocketCodes: ['GTA6 Pocket · Cajas y teclados', 'https://gta6pocket.com/en/safe-codes/'],
  garageCodes: ['gta.guide · Puertas y garajes', 'https://gta.guide/gta-6/guides/safe-door-garage-codes'],
  cards: ['GTA6Direct · Cartas coleccionables', 'https://gta6direct.com/shared/collectibles/collectible-cards'],
  whale: ['All Things GTA · The Wonder Whale', 'https://www.allthingsgta.com/collectibles/the-wonder-whale/'],
  dexertoCollectibles: ['Dexerto · Colecciones de Leonida', 'https://gta6.dexo.gg/collectibles'],
  radio: ['Rockstar Games · Emisoras y pódcasts', 'https://www.rockstargames.com/es/newswire/article/o3982oa93a23k4/the-music-of-grand-theft-auto-vi-in-game-radio-stations']
};

const vice = 'Vice City';
const keys = 'Leonida Keys';
const grass = 'Grassrivers';
const port = 'Port Gellhorn';
const ambrosia = 'Ambrosia';
const kalaga = 'Mount Kalaga';
const north = 'Leonida Norte';
const east = 'Costa Este';

// Positions in the source raster (1900 × 2645), before conversion to atlas units.
const mappedPlaces = [
  ['downtown', 'Downtown Vice City', vice, 1360, 1424, 'Barrios', 'Núcleo urbano frente a la bahía, entre Little Cuba y los accesos al puerto.'],
  ['little-cuba', 'Little Cuba', vice, 1278, 1414, 'Barrios', 'Barrio al oeste de Downtown, con panaderías y comercios de influencia cubana.'],
  ['tisha-wocka', 'Mercadillo Tisha-Wocka', vice, 1061, 1323, 'Comercios', 'Mercadillo junto a la ruta 35, en el límite occidental de la ciudad.'],
  ['port-vice-city', 'Puerto de Vice City', vice, 1570, 1488, 'Transporte', 'Complejo portuario al sur de Waxman Island, en el extremo norte de Catalan Bay.'],
  ['washington-beach', 'Washington Beach', vice, 1692, 1169, 'Playas', 'Tramo de playa de la fachada atlántica, al norte de Ocean Beach.'],
  ['washington-island', 'Washington Island', vice, 1618, 1103, 'Islas', 'Isla del extremo norte de Vice Beach, conectada al corredor hacia Leaf Links.'],
  ['leaf-links', 'Leaf Links', vice, 1512, 1093, 'Ocio', 'Isla de campos verdes situada entre el acceso de Vice City y Washington Island.'],
  ['penmarch-isle', 'Penmarch Isle', vice, 1554, 1168, 'Islas', 'Isla pequeña en el cruce entre Stockyard y el norte de Vice Beach.'],
  ['oldby-island', 'Oldby Island', vice, 1628, 1207, 'Islas', 'Referencia costera en el lado de la bahía de Vice Beach, al sur del acceso de Penmarch Isle.'],
  ['decor-district', 'Decor District', vice, 1417, 1139, 'Barrios', 'Distrito al suroeste de Leaf Links y al norte de Stockyard.'],
  ['stockyard', 'Stockyard', vice, 1410, 1179, 'Barrios', 'Barrio del acceso septentrional a los puentes de Vice Beach.'],
  ['la-perle', 'La Perle', vice, 1317, 1226, 'Barrios', 'Barrio al oeste de Bayside y al norte del nudo de la I-97.'],
  ['balsero', 'Balsero', vice, 1124, 1321, 'Barrios', 'Sector entre Tisha-Wocka y Rockridge. Úsalo para orientar las fichas de almacenes.'],
  ['rockridge', 'Rockridge', vice, 1260, 1318, 'Barrios', 'Barrio entre Fleeca Field y Crosstown.'],
  ['fleeca-field', 'Fleeca Field', vice, 1229, 1291, 'Ocio', 'Estadio al norte de Rockridge. Su recinto ovalado se distingue en el plano.'],
  ['sahara-arena', 'Sahara Arena', vice, 1401, 1367, 'Ocio', 'Recinto junto al frente marítimo, al sur de Crosstown.'],
  ['crosstown', 'Crosstown', vice, 1353, 1313, 'Barrios', 'Sector entre Rockridge, Bayside y la zona de Sahara Arena.'],
  ['bayside', 'Bayside', vice, 1395, 1247, 'Barrios', 'Barrio de la ribera de la bahía al este de La Perle.'],
  ['vespucci-island', 'Vespucci Island', vice, 1508, 1282, 'Islas', 'Isla de la bahía entre Catalan Island y Casanova Island.'],
  ['starfish-island', 'Starfish Island', vice, 1532, 1361, 'Islas', 'Isla residencial en el centro de la bahía, al norte del puente de Waxman.'],
  ['waxman-island', 'Waxman Island', vice, 1510, 1416, 'Islas', 'Isla logística en el corredor que une Downtown y Ocean Beach.'],
  ['salton', 'Salton', vice, 1197, 1438, 'Barrios', 'Sector al este de la terminal aeroportuaria y al suroeste de Little Cuba.'],
  ['tequesta', 'Tequesta', vice, 1307, 1587, 'Barrios', 'Distrito al sur de Downtown, entre la I-97 y el agua.'],
  ['peacock-bay', 'Peacock Bay', vice, 1289, 1714, 'Barrios', 'Ribera urbana frente a Catalan Key, al este de Southside.'],
  ['southside', 'Southside', vice, 1204, 1741, 'Barrios', 'Barrio al sur de la ciudad, donde la ruta 35 continúa hacia Hamlet.'],
  ['oceanarium', 'Vice City Oceanarium', vice, 1434, 1643, 'Ocio', 'Acuario en la ribera meridional de Catalan Bay, al este de Tequesta.'],
  ['courtland-park', 'Courtland Park', vice, 1390, 1680, 'Naturaleza', 'Parque de Catalan Key, cerca del Oceanarium y frente a Peacock Bay.'],
  ['catalan-key', 'Catalan Key', vice, 1412, 1721, 'Islas', 'Cayo de la bahía sur. El acceso por carretera pasa cerca del Oceanarium.'],
  ['gloriana-key', 'Gloriana Key', vice, 1540, 1708, 'Islas', 'Isla al este de Catalan Key y al sur del Puerto de Vice City.'],
  ['dalton-island', 'Dalton Island', vice, 1699, 1588, 'Islas', 'Isla al sur de Ocean Beach, junto a la entrada a Catalan Bay.'],
  ['breakwater-quarry', 'Breakwater Quarry', vice, 821, 1555, 'Industria', 'Cantera al sur del río Nehrling, junto al corredor de la ruta 82.'],
  ['nehrling-river', 'Río Nehrling', vice, 691, 1470, 'Naturaleza', 'Río entre Capri y el acceso occidental al aeropuerto, al norte de la cantera.'],
  ['big-pine', 'Big Pine', vice, 734, 1663, 'Naturaleza', 'Área boscosa al sur de la ruta 82, entre la cantera y los humedales.'],
  ['belpoint', 'Belpoint', vice, 293, 1474, 'Islas', 'Referente costero al oeste de Capri, en la franja occidental de la bahía.'],
  ['evergreen-mall', 'Evergreen Mall de Waning Sands', east, 1393, 893, 'Comercios', 'Centro comercial al sur de Waning Sands y al oeste de Vinewood Beach.'],
  ['vinewood-beach', 'Vinewood Beach', east, 1498, 860, 'Playas', 'Tramo atlántico al este de Waning Sands.'],
  ['barebone-park', 'Richard Barebone State Park', east, 1383, 674, 'Naturaleza', 'Parque estatal en la costa al sur de Millport, junto al corredor de la I-97.'],
  ['little-hardin', 'Little Hardin Island', east, 1508, 628, 'Islas', 'Isla estrecha frente al parque estatal, separada de la costa por un canal.'],
  ['mount-hailes', 'Mount Hailes Country Club', east, 1284, 693, 'Ocio', 'Complejo al noreste del lago Leonida y al oeste de la I-97.'],
  ['moreau', 'Moreau', north, 980, 394, 'Poblaciones', 'Zona al sureste de Bonanza, cerca del río Moreau y la ruta 628.'],
  ['hyde-island', 'Hyde Island', north, 1100, 252, 'Islas', 'Isla del extremo norte, en el borde occidental de Partridge Bay.'],
  ['saint-attaway', 'Saint Attaway Islands', north, 1005, 294, 'Islas', 'Grupo de islas entre Bonanza y Hyde Island.'],
  ['featherstone', 'Featherstone Islands', north, 702, 380, 'Islas', 'Archipiélago al oeste de Bonanza, junto a la entrada de Okchiloha Bay.'],
  ['frampton', 'Frampton Islands', north, 1245, 331, 'Islas', 'Grupo insular al este del río Moreau, frente a Partridge Bay.'],
  ['macalister', 'MacAlister Gold Mine', kalaga, 893, 402, 'Industria', 'Mina al sur de Bonanza, en el corredor entre Moreau y Mount Kalaga.'],
  ['tallaloko', 'Tallaloko Lakeside Resort', kalaga, 1165, 444, 'Ocio', 'Complejo cerca de Lake Tallaloko y del acceso oriental al parque nacional.'],
  ['manifest-canyon', 'Manifest Canyon', kalaga, 725, 754, 'Naturaleza', 'Cañón entre Grayson y Port Gellhorn, al este de Father Scrumpy’s Red Apple Orchard.'],
  ['red-apple-orchard', 'Father Scrumpy’s Red Apple Orchard', port, 646, 740, 'Industria', 'Huerto al este de Draper Island y al oeste de Manifest Canyon.'],
  ['wild-hog-airfield', 'Wild Hog Airfield', port, 475, 982, 'Transporte', 'Aeródromo en Wild Hog Point, en la orilla occidental de Port Gellhorn.'],
  ['state-prison', 'Leonida State Prison', port, 753, 1212, 'Servicios', 'Complejo penitenciario al oeste de la ruta 183, al este de Gellhorn Raceway.'],
  ['emerald-springs', 'Emerald Springs', ambrosia, 868, 1098, 'Naturaleza', 'Área de manantiales al sur de las granjas del interior y al norte de Buckskin Swamp.'],
  ['howe-dairy', 'Howe Dairy', ambrosia, 814, 982, 'Industria', 'Granja al suroeste de Ambrosia y al oeste de Tucker’s Citrus Farms.'],
  ['tucker-citrus', 'Tucker’s Citrus Farms', ambrosia, 893, 999, 'Industria', 'Plantaciones al suroeste de Ambrosia y al norte de Emerald Springs.'],
  ['allied-crystal', 'Refinería Allied Crystal', ambrosia, 1050, 974, 'Industria', 'Instalación azucarera de Ambrosia, en el corredor de la ruta 35.'],
  ['chateau-cellerica', 'Chateau Cellerica', ambrosia, 1221, 991, 'Industria', 'Finca al norte de Belville y al sureste del lago Leonida.'],
  ['frogswater', 'Frogswater', ambrosia, 830, 889, 'Naturaleza', 'Área interior al oeste de Ambrosia, bajo el corredor del Thrillbilly Mud Club.'],
  ['buckskin-swamp', 'Buckskin Swamp', grass, 918, 1246, 'Naturaleza', 'Humedal al norte de la I-404, entre Emerald Springs y el acceso occidental a Vice City.'],
  ['henry-edwards', 'Henry J. Edwards Airport', grass, 678, 1762, 'Transporte', 'Aeródromo al oeste de Grassrivers, cerca de Bobcat Key y Watson Bay.'],
  ['bobcat-key', 'Bobcat Key', grass, 607, 1713, 'Islas', 'Cayo al oeste del aeródromo Henry J. Edwards y al noroeste de Watson Bay.'],
  ['paradise-rv', 'Paradise RV Park', grass, 892, 1828, 'Ocio', 'Parque de caravanas al oeste de Hamlet y al norte del río Pelican.'],
  ['hamlet-correctional', 'Hamlet Correctional Institution', grass, 1051, 1803, 'Servicios', 'Centro penitenciario situado en el acceso norte de Hamlet.'],
  ['cottonmouth-lake', 'Cottonmouth Lake', grass, 976, 2065, 'Naturaleza', 'Lago al sur de Pelican Valley. Usa la orilla y las islas como referencias al buscar coleccionables.'],
  ['peregrine-bay', 'Peregrine Bay', grass, 1243, 1988, 'Naturaleza', 'Bahía al este de Pelican Valley, junto a la calzada de Corsair Key.'],
  ['power-station', 'T.H. Power Station', grass, 1214, 1919, 'Industria', 'Central eléctrica al sureste de Hamlet, junto a Peregrine Bay.'],
  ['corsair-key', 'Corsair Key', keys, 1307, 1990, 'Islas', 'Tramo insular al este de Hamlet y al norte del acceso a Key Lento.'],
  ['shoeless-keys', 'Shoeless Keys', keys, 1165, 2049, 'Islas', 'Islas cerca de la entrada a Key Lento, al oeste de Corsair Key.'],
  ['gambit-bay', 'Gambit Bay', keys, 1076, 2119, 'Naturaleza', 'Bahía entre Cottonmouth Lake y el extremo norte de Key Lento.'],
  ['permit-keys', 'Permit Keys', keys, 681, 2290, 'Islas', 'Grupo de islotes al este de Southwind, al norte de la ruta 1A.'],
  ['goose-key', 'Goose Key', keys, 496, 2285, 'Islas', 'Isla donde se sitúa Mile Zero Air Station, al oeste de Southwind.'],
  ['maroon-key', 'Maroon Key', keys, 852, 2330, 'Islas', 'Islote conectado a Abismo Key, al norte de la carretera que cruza los cayos.'],
  ['abismo-key', 'Abismo Key', keys, 850, 2405, 'Islas', 'Parte central de la ruta 1A entre Southwind y Key Lento.'],
  ['riquezas-keys', 'Riquezas Keys', keys, 373, 2246, 'Islas', 'Archipiélago al oeste de Goose Key, junto al borde del golfo.']
];

const activitySites = [
  ['gellhorn-raceway', 'Gellhorn Raceway', port, 543, 1144, 'Carreras', 'Circuito al sur de Port Gellhorn, a la altura de la I-404. PC Gamer recoge carreras de circuito y de aceleración.', 'pcgMap'],
  ['ambrosia-raceway', 'Ambrosia Raceway Park', ambrosia, 1032, 783, 'Circuitos', 'Circuito rotulado al norte de Ambrosia, junto a la orilla occidental del lago Leonida.'],
  ['thrillbilly', 'Thrillbilly Mud Club', ambrosia, 908, 807, 'Circuitos', 'Trazados de tierra al noroeste de Ambrosia. Usa el acceso situado al oeste de la ruta 35.'],
  ['ambrosia-rodeo', 'Ambrosia Rodeo Association', ambrosia, 1013, 852, 'Ocio', 'Recinto al norte de Ambrosia, entre el circuito y el casco urbano.'],
  ['boone-speedway', 'Boone Speedway', grass, 1046, 1882, 'Circuitos', 'Circuito señalado en el extremo sur de Hamlet, al este de Pelican Valley.']
];

export const mapRaster = {width:818,height:1139,left:29,top:30};
export const toPoint = (x,y) => [
  Math.round(x * mapRaster.width / 1900) + mapRaster.left,
  Math.round(y * mapRaster.height / 2645) + mapRaster.top
];

export const officialReferences = Object.fromEntries(Object.entries({
  'vice-city': [1303, 1380],
  'vice-beach': [1664, 1288],
  'ocean-beach': [1683, 1387],
  vcia: [1078, 1520],
  capri: [512, 1404],
  'port-gellhorn': [551, 924],
  'draper-island': [440, 769],
  ambrosia: [1067, 923],
  'lake-leonida': [1163, 809],
  belville: [1265, 1035],
  'mount-kalaga': [943, 560],
  grayson: [712, 535],
  bonanza: [911, 323],
  millport: [1274, 569],
  'waning-sands': [1438, 831],
  grassrivers: [849, 1777],
  hamlet: [1070, 1840],
  'watson-bay': [812, 1885],
  'pelican-valley': [992, 1970],
  'key-lento': [1087, 2244],
  southwind: [590, 2313],
  'mile-zero': [503, 2332]
}).map(([id, [x, y]]) => [id, toPoint(x, y)]));

const officialPoints = (items, type) => items.map(([id, title, region, x, y, subtype, body, extra]) => [
  id, type, title, region, ...toPoint(x, y), body, 'map', {subtype, mapped: true, evidence: extra ? [extra] : []}
]);

// Guides confirm the name and area. A marker indicates a reference area unless the
// location can be read directly from the official map.
const guidePoints = [
  ['moonstone-door', 'safe', 'Puerta de Moonstone Boutique', keys, 1090, 2230, 'El teclado está en la trastienda del comercio de Key Lento. Busca la pista en el mostrador.', 'garageCodes', {code:'0420', chapter:1, subtype:'Puertas'}],
  ['brian-lockup', 'safe', 'Puerta del almacén de Brian', keys, 1090, 2230, 'El almacén está junto a Isla Tropical, en Key Lento.', 'garageCodes', {code:'7700', chapter:1, subtype:'Puertas', evidence:['pocketCodes']}],
  ['cottonmouth-safe', 'safe', 'Caja de la caravana de Cottonmouth Lake', grass, 980, 2103, 'Busca la caravana del campamento quemado al sur del lago. Las imágenes de la pared dan la pista.', 'dexertoSafes', {code:'44017', subtype:'Cajas fuertes', evidence:['pocketCodes']}],
  ['belville-laundry-safe', 'safe', 'Caja de la lavandería abandonada', ambrosia, 1260, 1041, 'La clave de la caja mural está debajo de una carta coleccionable que encontrarás en el local.', 'dexertoSafes', {code:'62412', subtype:'Cajas fuertes'}],
  ['belpoint-wreck-safe', 'safe', 'Caja del pecio de Belpoint', vice, 295, 1484, 'Yate volcado en una laguna del sur de la isla de Belpoint. Llega en barco y entra a nado por la popa: la caja está en la cabina inundada y la combinación, escrita a mano en la pared, junto al cuadro verde. Guarda un reloj de lujo y algo de dinero.', 'rarethiefYacht', {code:'731997', subtype:'Cajas fuertes', trust:'verified', reviewedAt:'30 dic 2026', evidence:['keengamerYacht','magicYacht']}],
  ['black-eagle-door', 'safe', 'Puerta de Black Eagle', vice, 1124, 1321, 'Primer teclado del acceso a la oficina de Black Eagle en Balsero. La caja interior usa una combinación distinta.', 'dexertoSafes', {code:'789987', subtype:'Puertas', evidence:['pocketCodes']}],
  ['black-eagle-safe', 'safe', 'Caja de la oficina de Black Eagle', vice, 1124, 1321, 'Está en la oficina de Balsero. Primero tendrás que abrir la puerta exterior del mismo edificio.', 'dexertoSafes', {code:'031462', subtype:'Cajas fuertes', evidence:['pocketCodes']}],
  ['chatfield-safe', 'safe', 'Caja de Chatfield Storage & Logistics', vice, 1510, 1416, 'En Waxman Island, revisa el correo del portátil de un contenedor en el patio para conseguir la combinación.', 'dexertoSafes', {code:'5800', subtype:'Cajas fuertes', evidence:['pocketCodes']}],
  ['drip-drops-safe', 'safe', 'Caja del piso frente a Drip Drops', vice, 1317, 1226, 'En La Perle. La guía localiza la nota con la combinación en la trastienda de Drip Drops.', 'dexertoSafes', {code:'4124', subtype:'Cajas fuertes'}],
  ['janjak-safe', 'safe', 'Caja de JanJak’s Garage', vice, 1301, 1246, 'Busca la nota adhesiva en la nevera de la oficina del taller de La Perle.', 'dexertoSafes', {code:'4444', subtype:'Cajas fuertes', evidence:['pocketCodes']}],
  ['carrier-warehouse-safe', 'safe', 'Caja de Leonida Carrier Warehouse', vice, 1124, 1321, 'Caja de un almacén de Balsero. Usa el mapa enlazado para distinguir este recinto de Black Eagle.', 'dexertoSafes', {code:'9256', subtype:'Cajas fuertes'}],
  ['palmer-safe', 'safe', 'Caja de Palmer Fishing Warehouse', grass, 607, 1713, 'Caja del almacén pesquero de Bobcat Key. El marcador toma el cayo como referencia.', 'dexertoSafes', {code:'1886', subtype:'Cajas fuertes'}],
  ['saber-balsero-safe', 'safe', 'Caja de Saber Shipping Facility', vice, 1124, 1321, 'Corresponde al recinto de Balsero. Saber Shipping tiene otra caja en Little Cuba.', 'dexertoSafes', {code:'1122', subtype:'Cajas fuertes', evidence:['pocketCodes']}],
  ['saber-cuba-safe', 'safe', 'Caja de Saber Shipping Yard', vice, 1278, 1414, 'Busca la oficina del patio logístico de Little Cuba.', 'dexertoSafes', {code:'8046', subtype:'Cajas fuertes'}],
  ['thirsty-wolf-safe', 'safe', 'Caja de Thirsty Wolf', ambrosia, 1260, 1041, 'En Belville. La pista está en la bandera oscura cerca de la salida trasera.', 'dexertoSafes', {code:'1982', subtype:'Cajas fuertes'}],
  ['watson-safehouse', 'safe', 'Caja del refugio de Watson Bay', grass, 814, 1885, 'La última línea de un correo en el ordenador de la cocina da la combinación.', 'dexertoSafes', {code:'1819', subtype:'Cajas fuertes', evidence:['pocketCodes']}],
  ['wonder-whale', 'collectible', 'The Wonder Whale', keys, 1090, 2230, 'Escanea la escultura de la ballena en Key Lento para registrar esta pieza en WAiNK.', 'whale', {subtype:'Escaneos WAiNK', evidence:['pocketCodes']}],
  ['laki-maivia', 'collectible', 'Carta Laki Maivia (bronce)', grass, 980, 2103, 'La carta se encuentra en la caja de la caravana de Cottonmouth Lake. Busca el campamento en la orilla sur.', 'cards', {subtype:'Cartas', evidence:['pocketCodes']}],
  ['saltrock-west', 'collectible', 'Salto oeste de Saltrock Bridge', keys, 667, 2369, 'Salto del lado oeste del puente de los cayos. Abre el mapa de la guía para ver la rampa.', 'stuntMap', {subtype:'Saltos acrobáticos'}],
  ['saltrock-east', 'collectible', 'Salto este de Saltrock Bridge', keys, 748, 2390, 'Salto del extremo este del puente. La guía incluye el punto de salida del salto.', 'stuntMap', {subtype:'Saltos acrobáticos'}],
  ['quarry-railroad', 'collectible', 'Salto de la vía de la cantera', vice, 821, 1555, 'Uno de los saltos del complejo de la cantera. La guía lo identifica como el salto de la vía férrea.', 'stuntMap', {subtype:'Saltos acrobáticos'}],
  ['quarry-conveyor', 'collectible', 'Salto de la cinta de la cantera', vice, 821, 1555, 'Salto identificado por la cinta transportadora. Consulta la captura para distinguirlo del salto de la vía.', 'stuntMap', {subtype:'Saltos acrobáticos'}],
  ['nehrling-jump', 'collectible', 'Salto del río Nehrling', vice, 691, 1470, 'La ficha usa el río como referencia. La captura de la guía muestra desde qué lado se toma.', 'stuntMap', {subtype:'Saltos acrobáticos'}],
  ['peregrine-jump', 'collectible', 'Salto costero de Peregrine Bay', grass, 1243, 1988, 'Salto acrobático del litoral de Peregrine Bay. Abre la guía para comprobar el tramo concreto.', 'stuntMap', {subtype:'Saltos acrobáticos'}],
  ['applesauce-bobcat', 'vehicle', 'Declasse Applesauce Bobcat', port, 646, 740, 'En el garaje del huerto Red Apple Orchard. La revista del altillo del granero aporta la pista.', 'pocketCodes', {subtype:'Coches'}],
  ['spiderweb-coquette', 'vehicle', 'Invetero Spiderweb Coquette', keys, 1045, 2290, 'Está en el garaje de una casa de fiestas al sureste de Key Lento. El teclado lleva un cero inicial.', 'pocketCodes', {subtype:'Coches'}],
  ['laird-350', 'weapon', 'Kingfishers Laird 350', grass, 960, 1940, 'Variante de cerrojo documentada en un escondite de los Kingfishers desde el capítulo 1. La guía incluye una captura de la ubicación.', 'pcgWeapons', {chapter:1, subtype:'Rifles', evidence:['kingfishers']}],
  ['kolt-556', 'weapon', 'Kolt 556', port, 560, 866, 'Variante del Duke Carbine. Busca el estuche junto a la caja del escondite Kolt, en una zona residencial al norte del puerto.', 'pcgWeapons', {subtype:'Rifles', evidence:['kolt556']}],
  ['janjak-kz59', 'weapon', 'KZ-59 de JanJak’s Garage', vice, 1301, 1246, 'La variante está dentro del estuche de la oficina del taller cerca de La Perle.', 'pocketCodes', {subtype:'Rifles'}]
];

export const expansion = [
  ...officialPoints(mappedPlaces, 'place'),
  ...officialPoints(activitySites, 'activity'),
  ...guidePoints.map(([id, type, title, region, x, y, body, source, options]) => [
    id, type, title, region, ...toPoint(x, y), body, source,
    {approx:true, ...options}
  ])
];
