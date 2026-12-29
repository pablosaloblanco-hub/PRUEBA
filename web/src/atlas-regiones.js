// Región de las fichas que caían en otra (Pablo, 25/12, opción C). Las 8
// regiones del Atlas no son los condados del juego y no tienen límites
// dibujados, así que estas son las reglas de frontera (ver web/README.md,
// «Regiones»):
// 1. Bonanza, el pueblo de Moreau, Tallaloko y Millport son Leonida Norte; la
//    mina MacAlister, la papelera Lawton y el suroeste de Lummox, Mount Kalaga.
// 2. Manifest Canyon es Mount Kalaga; lo demás del norte de Kelly va con la
//    región de sus vecinas (Port Gellhorn o Ambrosia).
// 3. Capri y el sur de Kelly que la rodea son Vice City.
// 4. Shoeless Keys y Corsair Key son Leonida Keys (lista cerrada); la tierra firme
//    de Mariana, Grassrivers, salvo el norte junto a Big Pine, que ya es Vice City.
// 5. El norte del condado de Leonard es Costa Este.
// data.js lo aplica en ficha(), después de las demás correcciones.
export const regionesCorregidas = {
  // Claras: el sitio que nombra la ficha y sus vecinas dicen otra región.
  'scan-buckskin-swamp-totem':'Grassrivers',
  'grassrivers-visitor-center':'Grassrivers',
  'op-carter-mining-boathouse':'Leonida Norte',
  'scan-outlaws-cabin':'Leonida Norte',
  'arma-tallaloko-knife':'Leonida Norte',
  'arma-marabunta-grande-type-9':'Leonida Norte',
  'tallaloko':'Leonida Norte',
  'air-lummox':'Leonida Norte',
  'scan-lovers-lookout':'Mount Kalaga',
  'ammu-tactical-outlet-guns':'Ambrosia',
  'veh-sludge-wraith-injection':'Ambrosia',
  'veh-wymans-67-dominator-buggy':'Ambrosia',
  'arma-turnt-nipper-38':'Vice City',
  // Por sus vecinas: fuera de las 5 reglas, manda la región de las fichas de al lado
  'featherstone':'Mount Kalaga',
  'tatmag-even-death-cant-part-us-one-life-one-love':'Mount Kalaga',
  'state-prison':'Ambrosia',
  'haunted-car':'Leonida Norte',
  // Regla 1
  'arma-redneck-w-22':'Mount Kalaga',
  // Regla 2
  'scan-monument-of-leonidan-supremacy':'Mount Kalaga',
  'med-red-rocks':'Mount Kalaga',
  'arma-hellspawn-comshot-12':'Mount Kalaga',
  // Regla 3
  'veh-driveshaft-sovereign':'Vice City',
  'veh-elven-queen-youga':'Vice City',
  'veh-acid-youga':'Vice City',
  'veh-pacific-manchez':'Vice City',
  // Regla 4
  'scan-triangler-sculpture':'Leonida Keys',
  'arma-chronic-vatra':'Vice City',
  'ammu-richardson-hunting-supplies':'Vice City',
  'veh-gator-shack-bison':'Vice City',
  'scan-vibrant-pond':'Grassrivers',
  // Regla 5
  'mod-one-eyed-willies':'Costa Este',
  'sf-freddie':'Costa Este'
};
