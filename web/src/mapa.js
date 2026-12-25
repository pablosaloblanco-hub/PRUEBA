// Cartografía esquemática propia de Leonida. Diseño original: no reproduce ni
// calca el mapa oficial. Las coordenadas usan el mismo espacio que las fichas
// de data.js (mapRaster: x 29–847, y 30–1169) y solo orientan la exploración.

export const worldBox = {left:29,top:30,width:818,height:1139};

const r1 = (value) => Math.round(value * 10) / 10;

// Curva suave (Catmull-Rom convertida a Bézier) para costas, lagos y carreteras.
export function smooth(points, closed = true) {
  const n = points.length;
  const at = (i) => closed ? points[(i + n) % n] : points[Math.max(0,Math.min(n - 1,i))];
  let d = `M${points[0].map(r1).join(' ')}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [p0,p1,p2,p3] = [at(i - 1),at(i),at(i + 1),at(i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6,p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6,p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${[...c1,...c2,...p2].map(r1).join(' ')}`;
  }
  return closed ? d + 'Z' : d;
}

function ellipse([x,y,rx,ry,turn = 0]) {
  const points = [];
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * Math.PI * 2;
    const wobble = 1 + Math.sin(a * 3 + x) * .08;
    const px = Math.cos(a) * rx * wobble;
    const py = Math.sin(a) * ry * wobble;
    points.push([x + px * Math.cos(turn) - py * Math.sin(turn),y + px * Math.sin(turn) + py * Math.cos(turn)]);
  }
  return points;
}

function rings(x,y,radii) {
  return radii.map((radius) => Array.from({length:14},(_,i) => {
    const a = i / 14 * Math.PI * 2;
    const r = radius * (1 + Math.sin(a * 3 + radius) * .14 + Math.cos(a * 2) * .06);
    return [x + Math.cos(a) * r * 1.15,y + Math.sin(a) * r];
  }));
}

const mainland = [
  [262,300],[284,252],[310,233],[352,216],[374,190],[398,163],[425,150],[448,166],[474,186],[505,190],[535,192],
  [566,203],[596,222],[616,250],[640,282],[660,322],[676,362],[692,398],[698,436],[692,468],[686,500],[672,526],
  [664,560],[664,600],[658,636],[652,670],[648,700],[641,724],[634,748],[628,764],[610,776],[596,792],[588,820],
  [582,852],[574,882],[556,898],[530,903],[506,914],[484,934],[462,948],[438,944],[414,922],[396,896],[382,866],
  [368,850],[348,836],[326,818],[302,798],[282,780],[266,758],[248,728],[218,704],[188,690],[166,678],[150,670],[146,658],[160,650],
  [180,647],[205,640],[222,612],[228,566],[220,520],[212,478],[212,440],[220,410],[234,384],[244,352],[250,326]
];

const islands = [
  ...[[208,368,15,21],[322,192,9,5],[336,198,7,4],[346,190,5,3],[455,154,8,4],[470,160,6,4],[503,139,17,8],
    [556,170,8,5],[570,176,9,5],[582,170,5,3],[680,300,10,16,.4],[726,505,10,7],[698,533,9,6],[726,552,7,5],
    [678,582,10,7],[689,616,8,5],[679,640,8,5],[760,714,9,6],[692,766,9,5],[637,771,8,4],[648,738,7,5],
    [594,887,8,5],[526,915,7,3],[538,919,5,3],[566,912,6,3],[556,930,7,3],[542,948,8,4],[526,964,9,4],
    [440,1022,9,4],[420,1028,7,3],[396,1033,17,7],[395,1066,13,6],[375,1048,7,3],[352,1054,16,7],
    [318,1014,16,7],[300,1003,9,5],[186,994,6,4],[196,1001,5,3],[182,1005,4,3]].map(ellipse),
  [[748,468],[762,488],[772,530],[774,580],[772,625],[766,660],[754,676],[742,664],[738,630],[738,590],[741,545],[742,500]],
  [[686,660],[706,659],[723,665],[726,678],[704,682],[689,679]],
  [[462,1000],[480,990],[500,982],[512,972],[524,978],[532,992],[518,1002],[496,1008],[484,1022],[470,1019]],
  [[226,1010],[248,1004],[272,1008],[292,1020],[292,1036],[276,1050],[266,1062],[244,1068],[226,1064],[218,1046],[222,1028]]
];

const lakes = [
  [[492,352],[512,338],[544,336],[570,350],[578,378],[568,404],[540,414],[510,410],[490,392],[485,370]],
  ellipse([546,234,13,9]),
  ellipse([445,915,10,6])
];

const forest = [[262,300],[300,236],[400,160],[520,192],[620,250],[650,330],[580,320],[480,318],[400,330],[300,360]];
const marsh = [[300,575],[420,560],[465,610],[458,700],[478,760],[520,840],[512,890],[462,932],[404,892],[344,830],[288,772],[262,704],[278,628]];
const urban = [
  [[496,560],[560,540],[620,505],[676,488],[664,560],[658,640],[646,716],[604,756],[548,790],[506,730],[484,640]],
  ...[[262,425,30,24],[486,436,20,14],[582,270,14,10],[494,820,16,11],[645,392,16,12],[425,176,12,8],[336,262,12,8]].map(ellipse)
];
const relief = [...rings(432,272,[14,26,40,56]),...rings(343,354,[9,18]),...rings(600,318,[8,15])];

const rivers = [
  [[400,480],[376,540],[350,600],[328,660],[300,700],[262,716],[230,706]],
  [[532,414],[536,460],[550,520],[566,548]],
  [[452,600],[430,680],[440,760],[420,830],[392,870]]
];

const roads = {
  major: [
    [[577,275],[600,320],[630,370],[648,420],[648,470],[636,520],[620,580],[604,640],[594,700],[580,760],[566,820],[560,870],[556,898]],
    [[556,898],[566,912],[556,930],[542,948],[526,964],[512,976],[496,994],[470,1012],[440,1022],[420,1028],[396,1034],[372,1046],[352,1054],[330,1054],[312,1050],[292,1036],[262,1040],[236,1046]],
    [[486,428],[476,500],[470,560],[482,620],[490,700],[488,760],[490,822],[486,880],[476,926]],
    [[249,635],[300,650],[360,648],[420,630],[486,600],[540,610],[590,624]]
  ],
  minor: [
    [[486,428],[530,452],[574,476],[594,530],[604,600]],
    [[266,428],[320,436],[380,438],[440,432],[486,428]],
    [[486,428],[540,428],[600,410],[648,392]],
    [[266,428],[284,380],[306,330],[336,262],[372,236],[410,206],[425,176]],
    [[425,176],[451,200],[500,214],[531,221],[560,246],[577,275]],
    [[266,428],[250,480],[252,540],[250,600],[249,635]],
    [[636,560],[700,560],[744,560]],
    [[640,610],[700,600],[746,600]],
    [[620,660],[690,670]],
    [[490,822],[440,830],[379,842]],
    [[249,635],[290,720],[321,789]]
  ]
};

// Escudos de carretera citados en las fichas (I-97, ruta 35, ruta 628 y ruta 1A).
const shields = [['I-97',662,452],['35',462,520],['628',296,318],['1A',420,1046]];

// Nombres de condado y región para la portada y las etiquetas del mapa.
export const regionLabels = [
  ['MOUNT KALAGA',348,222],['PORT GELLHORN',160,390],['AMBROSIA',410,417],['VICE CITY',666,572],
  ['GRASSRIVERS',293,777],['LEONIDA KEYS',364,1096],['LEONIDA NORTE',470,118],['COSTA ESTE',628,350]
];

// Rótulos propios sobre el mapa en teselas: el del juego no trae nombres
// (regionLabels sigue para la cartografía SVG propia). Son los nombres del mapa
// del menú del juego en español, leídos en la grabación de Pablo del 19/12 (PS5)
// y escritos aquí a mano: ningún fotograma entra en el repositorio. En unidades
// del mundo, donde el juego pone cada nombre sobre las mismas teselas. Niveles
// (tramos de zoom en app.js): condados al zoom inicial; subregiones y ciudades
// al acercar; barrios, islas y lugares de cerca; el océano y el golfo, más
// tenues, desde lejos, y las bahías, lagos y ríos, de cerca.
export const rotulosMapa = {
  condado:[['CONDADO DE LUMMOX',457,229],['CONDADO DE KELLY',347,436],['CONDADO DE LEONARD',584,396],['CONDADO DE VICE-DALE',641,645],['CONDADO DE MARIANA',357,854]],
  zona:[
    ['Condado de Lummox Este',557,206],['Condado de Lummox Suroeste',342,273],['Condado de Leonard Norte',522,321],['Condado de Leonard Sur',526,515],
    ['Condado de Kelly Sur',322,596],['Condado de Vice-Dale Oeste',399,638],['Condado de Mariana Norte',375,686],['Condado de Vice-Dale Sur',520,796]
  ],
  ciudad:[
    ['VICE CITY',587,610],['VICE BEACH',717,574],['PORT GELLHORN',267,417],['AMBROSÍA',481,418],['HAMLET',487,827],['GRASSRIVERS',386,785],
    ['BELVILLE',573,469],['CAPRI',247,633],['GRAYSON',321,256],['BONANZA',416,163],['MILLPORT',569,274],['WANING SANDS',633,384],
    ['CAYO LENTO',501,994],['WATSON BAY',373,832],['SOUTHWIND',279,1008],['ISLA DRAPER',213,362]
  ],
  // Barrios, islas y lugares, por importancia: si dos se tocan, se queda el que
  // va antes (app.js). Primero los grandes sitios: el aeropuerto, la base aérea
  // y el centro, con «principal», van también por delante de las ciudades (la
  // base aérea no se pierde bajo Southwind). Después Moreau, los parques, los
  // barrios y los demás lugares con nombre, y al final las islas y los cayos.
  lugar:[
    ['AIVC',493,681,'principal'],['BASE AÉREA MILE ZERO',242,1017,'principal'],['CENTRO',615,643,'principal'],
    ['MOREAU',441,195],['PARQUE NACIONAL DEL MONTE KALAGA',425,276],['PARQUE ESTATAL RICHARD BAREBONE',632,321],
    ['LITTLE CUBA',573,637],['SALTON',539,644],['ROCKRIDGE',570,595],['CROSSTOWN',603,592],['LA PERLE',591,557],['BAYSIDE',627,564],
    ['STOCKYARD',624,537],['DECOR DISTRICT',634,519],['BALSERO',511,587],['TEQUESTA',591,707],['SOUTHSIDE',538,766],['PLAZA PANOS',627,605],
    ['PUERTO DE VICE CITY',686,675],['WASHINGTON BEACH',744,530],['OCEAN BEACH',746,616],['VINEWOOD BEACH',679,392],['LEAF LINKS',680,502],
    ['RETIRO DE TEQUESTA',634,705],['EMERALD SPRINGS',427,495],['FROGSWATER',384,404],['GELLHORN',305,520],['BELPOINT',154,650],
    ['MINA DE ORO MACALISTER',407,198],['CAÑÓN DE MANIFEST',333,347],['PUNTA WILD HOG',211,458],['CLUB MOUNT HAILES',584,338],
    ['PISTA DE CARRERAS DE GELLHORN',251,535],['PISTA RÁPIDA DE BOONE',467,840],['MONUMENTO DE LA ISLA SALTON',689,592],
    ['ISLA ATLÁNTICA',693,476],['ISLA FLAMINGO',705,470],['ISLA WASHINGTON',726,520],['ISLA PENMARCH',704,530],['ISLA OLDBY',734,548],
    ['ISLAS DE RIALTO',674,566],['ISLA VESPUCCI',674,574],['ISLA CASANOVA',693,569],['ISLA CATALANA',656,577],['ISLA STARFISH',688,617],
    ['ISLA DALTON',748,719],['ISLA LITTLE HARDIN',671,308],['ISLAS FRAMPTON',548,173],['ISLAS SAINT ATTAWAY',459,152],
    ['ISLAS FEATHERSTONE',326,180],['ISLAS ZEPHYR',229,311],['ISLAS CRUDE',160,512],
    ['CAYO CATALÁN',634,760],['CAYO GLORIANA',692,733],['CAYO CORSARIO',590,874],['CAYOS DESCALZOS',512,919],['CAYOS PÁMPANO',311,999],
    ['CAYO CIMARRÓN',391,1031],['CAYO ABISMO',386,1061],['CAYOS RIQUEZAS',185,981],['CAYO GANSO',242,1027]
  ],
  agua:[['Océano Atlántico',825,578],['Golfo de Leónida',81,576]],
  aguas:[
    ['Lago Leónida',534,366],['Lago Tallaloko',551,240],['Embalse de Kalaga',478,262],['Cuenca de Millport',637,269],['Río Moreau',491,175],['Río Leith',655,397],
    ['Río Emerald',390,537],['Pantano de Buckskin',421,574],['Lago Three Toe',421,665],['Lago Tortoise',269,625],['Río Nehrling',313,667],
    ['Bahía Catalana',693,699],['Bahía de Peacock',577,756],['Ciénaga Gullet',431,859],['Río Pelican',408,835],['Bahía de Wetman',400,905],
    ['Lago Cottonmouth',444,918],['Bahía de Leónida',308,918],['Bahía de Gambit',493,944],['Bahía de Peregrine',562,882],
    ['Estrecho de Capri',186,599],['Estrecho de Borrachero',182,490],['Bahía de Draper',221,400],['Bahía de San Malo',297,249],['Bahía de Okchiloha',390,149]
  ]
};

const path = (cls,d) => `<path class="${cls}" d="${d}"/>`;
const landPath = () => [smooth(mainland),...islands.map((points) => smooth(points))].join('');
const islandsPath = () => islands.map((points) => smooth(points)).join('');

// Núcleos con manzanas densas: centro de Vice City y Port Gellhorn.
const cores = [[600,628,40,32],[262,425,20,15],[574,590,24,18]].map(ellipse);

// layers: «all» (todo vectorial), «base» (tierra y agua, sustituto del relieve)
// o «top» (costa, manzanas, carreteras y rótulos, que deben verse nítidos).
export function leonidaSvg({id = 'leonida',className = 'map-art',labels = false,grid = false,layers = 'all'} = {}) {
  const {left,top,width,height} = worldBox;
  const land = landPath();
  const base = layers !== 'top';
  const upper = layers !== 'base';
  const shieldMarkup = shields.map(([text,x,y]) => {
    const w = text.length * 5.6 + 8;
    return `<g class="lm-shield" transform="translate(${x} ${y})"><rect x="${-w/2}" y="-6.5" width="${w}" height="13" rx="3.5"/><text y="3.2">${text}</text></g>`;
  }).join('');
  const labelMarkup = labels ? regionLabels.map(([text,x,y]) => `<text class="lm-region" x="${x}" y="${y}">${text}</text>`).join('') : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" class="leonida ${className} layers-${layers}" viewBox="${left} ${top} ${width} ${height}" width="${width}" height="${height}" aria-hidden="true" focusable="false">
  <defs>
    <pattern id="${id}-marsh" width="12" height="8" patternUnits="userSpaceOnUse"><path class="lm-marsh-mark" d="M1 6h4M7 2h4"/></pattern>
    <pattern id="${id}-grid" width="50" height="50" patternUnits="userSpaceOnUse"><path class="lm-grid-line" d="M50 0H0V50"/></pattern>
    <pattern id="${id}-blocks" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(9)"><rect class="lm-block" x=".7" y=".7" width="4.6" height="4.6" rx=".5"/></pattern>
    <pattern id="${id}-core" width="3.4" height="3.4" patternUnits="userSpaceOnUse" patternTransform="rotate(9)"><rect class="lm-block lm-block-core" x=".45" y=".45" width="2.5" height="2.5" rx=".3"/></pattern>
  </defs>
  ${grid ? `<rect class="lm-grid" x="${left}" y="${top}" width="${width}" height="${height}" fill="url(#${id}-grid)"/>` : ''}
  ${base ? `<g class="lm-base">
  ${path('lm-shallow lm-shallow-out',land)}${path('lm-shallow',land)}${path('lm-land',land)}
  ${path('lm-forest',smooth(forest))}
  <path class="lm-marsh" d="${smooth(marsh)}"/><path d="${smooth(marsh)}" fill="url(#${id}-marsh)" class="lm-marsh-texture"/>
  ${relief.map((points) => path('lm-relief',smooth(points))).join('')}
  ${lakes.map((points) => path('lm-water',smooth(points))).join('')}
  ${rivers.map((points) => path('lm-river',smooth(points,false))).join('')}
  </g>` : ''}
  ${upper ? `<g class="lm-top">
  ${path('lm-coast',land)}
  ${urban.map((points) => path('lm-urban',smooth(points))).join('')}
  ${urban.map((points) => `<path class="lm-blocks" d="${smooth(points)}" fill="url(#${id}-blocks)"/>`).join('')}
  ${cores.map((points) => `<path class="lm-blocks lm-blocks-core" d="${smooth(points)}" fill="url(#${id}-core)"/>`).join('')}
  <path class="lm-runway" d="M470 678 515 690M478 698 512 672M232 1030 272 1040M228 450 246 458"/>
  ${roads.minor.map((points) => path('lm-road-minor',smooth(points,false))).join('')}
  ${roads.major.map((points) => path('lm-road-casing',smooth(points,false))).join('')}
  ${roads.major.map((points) => path('lm-road',smooth(points,false))).join('')}
  ${shieldMarkup}
  <text class="lm-sea" x="96" y="870" transform="rotate(-62 96 870)">GOLFO DE LEONIDA</text>
  <text class="lm-sea" x="800" y="250" transform="rotate(90 800 250)">OCÉANO ATLÁNTICO</text>
  <text class="lm-lake" x="531" y="381">Lago Leonida</text>
  ${labelMarkup}
  </g>` : ''}
</svg>`;
}

// Paletas del relieve rasterizado (noche, vista clara y portada).
export const terrainPalettes = {
  noche:{reef:'#1c6f86',shallow:'#1a5a78',beach:'#c9b27a',land:'#1f3d3a',forest:'#1d5a3e',canopy:'#123d2b',marsh:'#28594b',pool:'#174a5e',water:'#0f3150',shore:'#2f7a9c',river:'#2c759b',shade:'#020a0c',light:'#d8fff0',lit:.26,dark:.7},
  clara:{reef:'#7fd8d6',shallow:'#a5e3e6',beach:'#f3e2b0',land:'#ece4c8',forest:'#c6dba2',canopy:'#9fc07e',marsh:'#bcd8b4',pool:'#8fc3d8',water:'#8fc3d8',shore:'#4f8ea3',river:'#5d9fba',shade:'#3a3424',light:'#ffffff',lit:.35,dark:.32},
  portada:{reef:'#3fe0d8',shallow:'#5cc8ff',beach:'#ffe7a8',land:'#2fae86',forest:'#1f8f6a',canopy:'#13704f',marsh:'#3fc2a6',pool:'#1e7bff',water:'#1e7bff',shore:'#9ad6ff',river:'#3d9bff',shade:'#06301f',light:'#f4fff6',lit:.3,dark:.5}
};

// Relieve con filtros SVG (feTurbulence y feDiffuseLighting), playas, arrecifes,
// bosque y pantano. Se dibuja una sola vez en un <canvas> porque los filtros
// son caros: así el zoom solo escala un mapa de bits.
export function terrainSvg(palette, scale = 2) {
  const {left,top,width,height} = worldBox;
  const p = terrainPalettes[palette] ?? terrainPalettes.noche;
  const land = landPath();
  const box = `x="${left}" y="${top}" width="${width}" height="${height}"`;
  const user = `filterUnits="userSpaceOnUse" ${box}`;
  const keysShallow = [[380,1035,190,48],[540,930,40,40],[730,580,40,120],[208,368,30,34],[500,150,70,25]].map(ellipse);
  const heights = [...rings(432,272,[30,46,62]),...rings(343,354,[16,26]),...rings(600,318,[12,20]),...rings(470,205,[18])];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${left} ${top} ${width} ${height}" width="${Math.round(width * scale)}" height="${Math.round(height * scale)}">
  <defs>
    <clipPath id="t-land"><path d="${land}"/></clipPath>
    <clipPath id="t-east"><rect x="610" y="${top}" width="300" height="${height}"/><path d="${islandsPath()}"/></clipPath>
    <filter id="t-soft" ${user}><feGaussianBlur stdDeviation="9"/></filter>
    <filter id="t-hill" ${user} color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="4" seed="7" result="noise"/>
      <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .7 0 0 0 0" result="noiseAlpha"/>
      <feGaussianBlur in="SourceAlpha" stdDeviation="10" result="mountains"/>
      <feComposite in="noiseAlpha" in2="mountains" operator="arithmetic" k2=".45" k3="1" result="height"/>
      <feDiffuseLighting in="height" surfaceScale="20" diffuseConstant="1.18" lighting-color="#fff" result="light"><feDistantLight azimuth="235" elevation="40"/></feDiffuseLighting>
      <feColorMatrix in="light" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1.5 0 0 0 1.08" result="shadeAlpha"/>
      <feFlood flood-color="${p.shade}" flood-opacity="${p.dark}"/><feComposite in2="shadeAlpha" operator="in" result="shade"/>
      <feColorMatrix in="light" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.8 0 0 0 -1.42" result="litAlpha"/>
      <feFlood flood-color="${p.light}" flood-opacity="${p.lit}"/><feComposite in2="litAlpha" operator="in" result="lit"/>
      <feMerge><feMergeNode in="shade"/><feMergeNode in="lit"/></feMerge>
    </filter>
    <filter id="t-canopy" ${user}>
      <feTurbulence type="fractalNoise" baseFrequency=".16" numOctaves="2" seed="11" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  3.2 0 0 0 -1.35" result="spots"/>
      <feFlood flood-color="${p.canopy}" flood-opacity=".85"/><feComposite in2="spots" operator="in"/><feComposite in2="SourceAlpha" operator="in"/>
    </filter>
    <filter id="t-swamp" ${user}>
      <feTurbulence type="fractalNoise" baseFrequency=".07 .11" numOctaves="3" seed="4" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  4 0 0 0 -2.15" result="pools"/>
      <feFlood flood-color="${p.pool}" flood-opacity=".8"/><feComposite in2="pools" operator="in"/><feComposite in2="SourceAlpha" operator="in"/>
    </filter>
    <filter id="t-reef" ${user}>
      <feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="21" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  3 0 0 0 -1.45" result="spots"/>
      <feFlood flood-color="${p.reef}" flood-opacity=".75"/><feComposite in2="spots" operator="in"/><feComposite in2="SourceAlpha" operator="in"/>
    </filter>
  </defs>
  <g filter="url(#t-soft)" opacity=".9">
    <path d="${land}" fill="none" stroke="${p.shallow}" stroke-width="30" opacity=".35"/>
    ${keysShallow.map((points) => `<path d="${smooth(points)}" fill="${p.reef}" opacity=".35"/>`).join('')}
  </g>
  <path d="${land}" fill="none" stroke="${p.shallow}" stroke-width="12" opacity=".7"/>
  <path d="${land}" fill="none" stroke="${p.reef}" stroke-width="5" opacity=".8"/>
  <g filter="url(#t-reef)">${keysShallow.map((points) => `<path d="${smooth(points)}" fill="#fff"/>`).join('')}</g>
  <path d="${land}" fill="none" stroke="${p.beach}" stroke-width="3" clip-path="url(#t-east)"/>
  <path d="${land}" fill="${p.land}"/>
  <g clip-path="url(#t-land)">
    <path d="${smooth(forest)}" fill="${p.forest}" opacity=".85"/>
    <path d="${smooth(forest)}" fill="#fff" filter="url(#t-canopy)"/>
    <path d="${smooth(marsh)}" fill="${p.marsh}" opacity=".8"/>
    <path d="${smooth(marsh)}" fill="#fff" filter="url(#t-swamp)"/>
    <g filter="url(#t-hill)"><rect ${box} fill="#fff" fill-opacity=".12"/>${heights.map((points,i) => `<path d="${smooth(points)}" fill="#fff" fill-opacity="${.3 + (i % 3) * .2}"/>`).join('')}</g>
  </g>
  ${lakes.map((points) => `<path d="${smooth(points)}" fill="${p.water}" stroke="${p.shore}" stroke-width="1.2"/>`).join('')}
  ${rivers.map((points) => `<path d="${smooth(points,false)}" fill="none" stroke="${p.river}" stroke-width="1.8" stroke-linecap="round"/>`).join('')}
</svg>`;
}

// Dibuja el relieve en un canvas una sola vez. Devuelve null si el navegador no puede.
export async function rasterTerrain(palette, scale = 2) {
  try {
    const image = new Image();
    image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(terrainSvg(palette,scale));
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(worldBox.width * scale);
    canvas.height = Math.round(worldBox.height * scale);
    canvas.className = 'map-terrain';
    canvas.setAttribute('aria-hidden','true');
    canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
    return canvas;
  } catch {
    return null;
  }
}
