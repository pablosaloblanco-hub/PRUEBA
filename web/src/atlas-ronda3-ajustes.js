// Ajustes de la ronda 3 que tocan fichas antiguas. Van aparte de las 362 fichas
// nuevas (atlas-ronda3.js) para que entren en la primera carga sin ellas: las
// fichas nuevas llegan bajo demanda con el catálogo (app.js, mergeCatalog).
// Fichas de la ronda 3 que repetían un arma o un vehículo del catálogo
// (revisión del 22/12): se retiran y queda la del catálogo, con la marca +18 y
// el capítulo más alto de las dos. Un enlace o «Mi partida» con el id retirado
// pasan a la que queda (app.js).
export const sustituidas = {
  'scarface-sunlite':'arma-little-friend-w-10',
  'w-hellspawn-comshot':'arma-hellspawn-comshot-12',
  'w-brian-1922':'arma-brians-1922',
  'pixel-elegy':'veh-pixel-elegy',
  'vanessa-growler':'veh-vanessas-growler',
  'christine-devanity':'veh-driveshaft-devanity'
};

// Fichas antiguas que se retiran (lista de la investigación E): el Growler de
// Peacock Bay no es un punto fijo; el que se consigue es el de Vanessa. Y las
// repetidas de la ronda 3.
export const retiradas = ['growler-peacock-bay',...Object.keys(sustituidas)];

// Fichas antiguas que se mueven o se separan porque estaban apiladas.
export const correccionesRonda3 = {
  'the-vault-radio': {capitulo:3,capituloNota:'estimado',x:597,y:614},
  'black-eagle-door': {x:503,y:574},
  'black-eagle-safe': {x:508,y:578},
  'carrier-warehouse-safe': {x:514,y:608,capitulo:2,capituloNota:'según la banda',adulto:true},
  'saber-balsero-safe': {x:562,y:613,capitulo:3,capituloNota:'estimado',adulto:true},
  'wonder-whale': {x:488,y:1009},
  'moonstone-door': {x:495,y:987},
  'brian-lockup': {x:500,y:997},
  'base-kalaga': {x:430,y:266},
  'base-outcrop': {x:441,y:276},
  'quarry-railroad': {x:378,y:696},
  'quarry-conveyor': {x:387,y:704},
  'palmer-safe': {x:337,y:806,capitulo:2,capituloNota:'según la banda',adulto:true},
  'bobcat-carcass': {x:294,y:773},
  'pelican-safe': {x:418,y:843},
  'sunrise-rv': {x:464,y:889,capitulo:2,capituloNota:'según la banda',adulto:true},
  'grassrivers-visitor-center': {x:483,y:899},
  'jason-refugio': {x:504,y:994},
  // Botín de operaciones ilegales y fichas que comparten elemento con el
  // catálogo: mismo capítulo y +18 que su operación o que su arma o vehículo.
  // Cajas fuertes de operaciones ilegales: no se abren sin hacer la operación
  // (gta.guide y PowerPyx, 28/12), así que van como su botín. Las de Guardia
  // Brothers, en el capítulo 3 por prudencia: una fuente las pone tras una
  // misión posterior.
  'nova': {capitulo:2,capituloNota:'según la banda',adulto:true},
  'farm-fix': {capitulo:2,capituloNota:'según la banda',adulto:true},
  'thirsty-wolf-safe': {capitulo:2,capituloNota:'según la banda',adulto:true},
  'watson-safehouse': {capitulo:2,capituloNota:'según la banda',adulto:true},
  'janjak-safe': {capitulo:2,capituloNota:'según la banda',adulto:true},
  'drip-drops-safe': {capitulo:2,capituloNota:'según la banda',adulto:true},
  'chatfield-safe': {capitulo:2,capituloNota:'según la banda',adulto:true},
  'casa-guardia': {capitulo:3,capituloNota:'estimado',adulto:true},
  'saber-cuba-safe': {capitulo:3,capituloNota:'estimado',adulto:true},
  'lyle-38': {capitulo:3,capituloNota:'estimado'},
  'grx-556': {capitulo:2,capituloNota:'según la banda',adulto:true},
  'kolt-556': {capitulo:2,capituloNota:'según la banda',adulto:true},
  'polilla-negra': {capitulo:2,capituloNota:'según la banda',adulto:true},
  'polilla-negra-vfg1': {capitulo:2,capituloNota:'según la banda',adulto:true},
  'janjak-kz59': {capitulo:2,capituloNota:'según la banda',adulto:true},
  'cargo-38': {capitulo:3,capituloNota:'con la herramienta de corte'},
  'kingfishers-akulus': {capitulo:2,capituloNota:'según la banda',adulto:true},
  'quarter-mile-es9': {capitulo:2,capituloNota:'según la banda',adulto:true},
  'ride-free': {capitulo:2,capituloNota:'según la banda',adulto:true},
  'guardian-es18': {capitulo:2,capituloNota:'según la banda',adulto:true},
  'chromium-w10': {capitulo:2,capituloNota:'según la banda',adulto:true},
  'scrapper': {capitulo:2,capituloNota:'según la banda',adulto:true},
  'laird-350': {capitulo:2,capituloNota:'según la banda',adulto:true},
  'w-22': {capitulo:2,capituloNota:'según la banda',adulto:true},
  'black-eagle-m306': {capitulo:2,capituloNota:'con Lucia'},
  'black-moth-kamacho': {capitulo:2,capituloNota:'según la banda',adulto:true},
  'gunrunner-kamacho': {capitulo:2,capituloNota:'según la banda',adulto:true},
  'monarch-avarus': {capitulo:2,capituloNota:'según la banda',adulto:true},
  'cherry-bomb-chino': {capitulo:2,capituloNota:'según la banda',adulto:true},
  'devils-rope-gauntlet': {capitulo:2,capituloNota:'según la banda',adulto:true}
};
