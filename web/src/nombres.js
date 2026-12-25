// Nombres del mapa del juego en español y los de las fichas. Los rótulos del
// mapa (rotulosMapa, en mapa.js) son los del menú del juego en español («CAYO
// LENTO», «AIVC», «BASE AÉREA MILE ZERO»…), pero las fichas, como sus fuentes,
// los suelen decir en inglés («Key Lento», «VCIA», «Mile Zero Air Station»…).
// Esta es la única lista de alias: los buscadores (el del mapa y sus capas, el
// del inicio, los de la guía y las paradas de una ruta y los de armas y
// vehículos) encuentran las dos formas sin reescribir los textos de las fichas.
//
// Cada fila: el nombre del mapa y las otras formas que usan las fichas (también
// las de los textos en español: «sur del condado de Kelly»). Se
// comparan sin tildes ni mayúsculas y como frase seguida: buscar «Cayo Lento»
// busca la frase «cayo lento» o la frase «key lento» (y al revés), no las
// palabras sueltas en cualquier parte de la ficha.
export const alias = [
  // Condados y subregiones.
  ['Condado de Lummox Este','East Lummox County','este del condado de Lummox'],
  ['Condado de Leonard Norte','North Leonard County','norte del condado de Leonard'],
  ['Condado de Leonard Sur','South Leonard County'],
  ['Condado de Kelly Sur','South Kelly County','sur del condado de Kelly'],
  ['Condado de Vice-Dale Oeste','West Vice-Dale County'],
  ['Condado de Vice-Dale Sur','South Vice-Dale County','sur del condado de Vice-Dale'],
  ['Condado de Mariana Norte','North Mariana County','norte del condado de Mariana'],
  ['Condado de Lummox','Lummox County'],
  ['Condado de Kelly','Kelly County'],
  ['Condado de Leonard','Leonard County'],
  ['Condado de Vice-Dale','Vice-Dale County'],
  ['Condado de Mariana','Mariana County'],
  // Ciudades, barrios, islas y lugares.
  ['Cayo Lento','Key Lento'],
  ['Isla Draper','Draper Island'],
  ['AIVC','VCIA','Aeropuerto Internacional de Vice City','Aeropuerto de Vice City'],
  ['Centro','Downtown'],
  ['Base aérea Mile Zero','Mile Zero Air Station'],
  ['Retiro de Tequesta','Tequesta Retreat'],
  ['Plaza Panos','Panos Plaza'],
  ['Puerto de Vice City','Port Vice City'],
  ['Isla Flamingo','Flamingo Island'],
  ['Isla Washington','Washington Island'],
  ['Isla Oldby','Oldby Island'],
  ['Islas de Rialto','Rialto Islands'],
  ['Isla Vespucci','Vespucci Island'],
  ['Isla Casanova','Casanova Island'],
  ['Isla Catalana','Catalan Island'],
  ['Isla Starfish','Starfish Island'],
  ['Isla Dalton','Dalton Island'],
  ['Cayo Catalán','Catalan Key'],
  ['Cayo Gloriana','Gloriana Key'],
  ['Cayo Corsario','Corsair Key'],
  ['Parque Nacional del Monte Kalaga','Mount Kalaga National Park'],
  ['Monte Kalaga','Mount Kalaga'],
  ['Mina de oro MacAlister','MacAlister Gold Mine'],
  ['Parque Estatal Richard Barebone','Richard Barebone State Park','Barebone State Park'],
  ['Cañón de Manifest','Manifest Canyon'],
  ['Punta Wild Hog','Wild Hog Point'],
  ['Pista de carreras de Gellhorn','Gellhorn Raceway','Gellhorn International Raceway','circuito internacional de Gellhorn'],
  ['Pista rápida de Boone','Boone Speedway'],
  ['Isla Little Hardin','Little Hardin Island'],
  ['Islas Frampton','Frampton Islands','Frampton Island'],
  ['Islas Saint Attaway','Saint Attaway Islands'],
  ['Islas Featherstone','Featherstone Islands'],
  ['Cayos Descalzos','Shoeless Keys'],
  ['Cayo Cimarrón','Maroon Key'],
  ['Cayo Abismo','Abismo Key'],
  ['Cayos Riquezas','Riquezas Keys'],
  ['Cayo Ganso','Goose Key'],
  // Lagos, ríos y bahías.
  ['Lago Leónida','Lake Leonida'],
  ['Lago Tallaloko','Lake Tallaloko'],
  ['Embalse de Kalaga','Kalaga Reservoir'],
  ['Río Leith','Leith River'],
  ['Río Emerald','Emerald River'],
  ['Pantano de Buckskin','Buckskin Swamp'],
  ['Río Nehrling','Nehrling River'],
  ['Bahía Catalana','Catalan Bay'],
  ['Bahía de Peacock','Peacock Bay'],
  ['Ciénaga Gullet','Gullet Marsh'],
  ['Río Pelican','Pelican River'],
  ['Bahía de Wetman','Wetman Bay'],
  ['Lago Cottonmouth','Cottonmouth Lake'],
  ['Bahía de Leónida','Leonida Bay'],
  ['Bahía de Gambit','Gambit Bay'],
  ['Bahía de Peregrine','Peregrine Bay'],
  ['Bahía de Draper','Draper Bay'],
  ['Bahía de Okchiloha','Okchiloha Bay']
];

// Formas que son palabras corrientes: buscarlas añade las demás, pero buscar
// las demás no las añade a ellas (si no, «Downtown» daría todo lo que diga
// «centro»).
const corrientes = new Set(['centro']);

const normal = (texto) => texto.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/\s+/g,' ').trim();
// Los nombres más largos primero: «condado de leonard norte» antes que
// «condado de leonard», «parque nacional del monte kalaga» antes que «monte kalaga».
const largo = (formas) => Math.max(...formas.map((forma) => forma.length));
const grupos = alias.map((formas) => formas.map(normal)).sort((a,b) => largo(b) - largo(a));
const maximo = 16;
// Una forma de la lista, como frase seguida: sin letras ni números pegados
// delante ni detrás («puerto de vice city» no está dentro de «aeropuerto de
// vice city»).
const frases = new Map();
const fraseDe = (forma) => {
  if (!frases.has(forma)) frases.set(forma,new RegExp(`(?:^|[^\\p{L}\\p{N}])${forma.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}(?![\\p{L}\\p{N}])`,'u'));
  return frases.get(forma);
};

let ultima;
let ultimas;

// Variantes de una consulta ya normalizada (sin tildes y en minúsculas). Cada
// una tiene las palabras sueltas de la consulta (se buscan como trozo en
// cualquier parte, como siempre) y, si la consulta nombra un sitio de la
// lista, ese nombre como frase seguida en una de sus formas, también la
// escrita: «garaje cayo lento» da {garaje + «cayo lento»} y {garaje + «key
// lento»}. `texto` es la variante escrita, para ordenar los resultados. Se
// guarda la última, porque los buscadores la piden una vez por ficha.
export function variantes(consulta) {
  const texto = normal(consulta);
  if (texto === ultima) return ultimas;
  let lista = [{texto,resto:` ${texto} `,formas:[]}];
  for (const formas of grupos) {
    const nuevas = [];
    for (const variante of lista) {
      const forma = formas.find((una) => variante.resto.includes(` ${una} `));
      if (!forma) {
        nuevas.push(variante);
        continue;
      }
      for (const otra of formas) {
        if (otra !== forma && corrientes.has(otra)) continue;
        nuevas.push({texto:` ${variante.texto} `.replace(` ${forma} `,` ${otra} `).trim(),resto:variante.resto.replace(` ${forma} `,' '),formas:[...variante.formas,otra]});
      }
    }
    lista = nuevas.slice(0,maximo);
  }
  ultima = texto;
  return ultimas = lista.map(({texto,resto,formas}) => ({texto,palabras:resto.split(' ').filter(Boolean),frases:formas.map(fraseDe),formas}));
}

// Si un texto ya normalizado tiene todas las palabras y frases de alguna variante.
export const coincide = (texto, lista) => lista.some(({palabras,frases}) => palabras.every((palabra) => texto.includes(palabra)) && frases.every((frase) => frase.test(texto)));
