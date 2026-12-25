// Fichas del informe de Gemini que Pablo pasó el 21 dic 2026 (armas y vehículos).
// Los datos están en trabajo/investigacion/gemini-21dic.json (fuera del
// repositorio, que es público) y la web no los lee: cada ficha se redacta aquí a
// mano. Ninguna está comprobada: salen «Pendiente de verificación · 1 fuente»,
// salvo el Soldier’s Combat Knife, que el investigador contrastó el 15/12 con
// dos guías. Quedan fuera los duplicados del atlas (`duplicado_de`), las
// omitidas (`omitir`) y, además, estas:
// - Sin lugar en el mapa, porque se consiguen durante una misión: Gil’s Kalinga .50,
//   DWNPLY’s K17, Donnie’s H&L .38, Roxy’s W-10, Bae-Luxe’s W-10 y Bae-Luxe’s Bat.
// - Monty’s 1922: durante una misión del capítulo 3 o en Rialto Islands, que no
//   está en el atlas ni tiene región clara.
// - Recompensas sin sitio concreto: Tyrone’s W-10 (laboratorios Kitty Litter),
//   Maibatsu Berserker Sanchez (saltos acrobáticos), Buckingham Black Dragon
//   Maverick (Under the Bridges) y Lapwing Black Dragon Mallard (Knife Flights).
// - Sitio sin ficha en el atlas ni región clara: Turnt Nipper .38 (Bobcat Bight),
//   Russo’s 1922 y Brainwasher 1922 (Sharktooth Island), Candy Suxxx Bat (Peacock
//   Estates), Chronic Vatra (Mariana County: el atlas solo sitúa allí el Grassrivers
//   Visitor Center, que no basta para ubicarla), y Shack Attack W-14 y Cold War 556 (Richardson Hunting
//   Supplies, «norte de Mariana County»).
// - Moneymaker W-10: se compra en Tequesta Guns & Ammo, pero el informe no dice
//   dónde está esa armería.
// - Gun Nut SMS-01: encuentro aleatorio en Key Lento, Watson Bay o Ambrosia, sin
//   un sitio único.
// - Kolt & Associates 556 (el informe pedía compararla con Kolt 556): es la misma
//   arma en el mismo escondite de Port Gellhorn, la ficha `kolt-556`.
//
// Posición: cada fila nombra su ancla, la ficha del atlas que nombra el mismo
// sitio o barrio (o una armería de esta lista). La ficha cae cerca del ancla,
// en unidades del atlas de data.js y como zona aproximada. No se usan
// coordenadas de otras webs.
//
// Atlas v4 (fusión del 22/12): el catálogo de armas y vehículos (catalogo.js) y
// la ronda 3 (atlas-ronda3.js), del 14/12, ya traen 105 de estas 107 filas, casi
// siempre con 2 fuentes y con su capítulo y +18. Para que nada salga repetido
// manda el catálogo: `enCatalogo` dice qué elemento sustituye a cada fila y
// fichasGemini() solo devuelve las 2 que el catálogo no tiene (el ’96 Infernus
// del garaje de Crosstown y el Hauners H-AT del búnker de Balsero). Llevan el
// nombre de su elemento del catálogo, que las enlaza con «Ver en el mapa», con
// el sitio entre paréntesis, y el capítulo 1 estimado (el informe no lo da). Este
// módulo llega bajo demanda con el catálogo (app.js, mergeCatalog).
export const revisadoGemini = '21 dic 2026';

// [texto, enlace]. El informe es privado de Pablo y no se enlaza.
export const geminiSources = {
  geminiArmas: ['Informe de Gemini (21/12/2026), que cita a Eurogamer, GTABase, GameSpot, gta-top, Retrobroker y Reddit', null],
  geminiVehiculos: ['Informe de Gemini (21/12/2026), que cita a alcasthq, gta-top, rankedboost y leonidaverse', null],
  powerpyxVariantes: ['PowerPyx · Variantes de armas', 'https://www.powerpyx.com/gta-6-all-weapon-variants-locations/'],
  dexertoSoldier: ['Dexerto · Soldier’s Combat Knife', 'https://www.dexerto.com/wikis/gta-6/weapons/melee-weapons/soldiers-combat-knife/']
};

// [id, título, ancla, subtipo, texto, opciones]
// Armerías de las armas que se compran («Compra en …»). No se añaden Black Eagle,
// que ya está en el atlas (puerta, caja y almacén de Balsero); Richardson Hunting
// Supplies, sin zona clara (norte de Mariana County); Tequesta Guns & Ammo, porque
// el informe no dice dónde está, ni Rusty Willis Jr. Hunting Supplies, que solo
// tiene la región y ninguna arma que la enlace.
const armerias = [
  ['chucks-tackle-shot', 'Chuck’s Tackle & Shot', 'key-lento', 'Armerías', 'Armería de Key Lento. Aquí se compra la pistola Mahi Nipper .38.'],
  ['big-shots', 'Big Shots', 'hamlet', 'Armerías', 'Armería de Hamlet donde se compran las pistolas Sand Storm ES9 y The Silver 1922.'],
  ['quickscope', 'Quickscope', 'downtown', 'Armerías', 'Armería de la Kensinger Tower, en Downtown. Vende la pistola Rogue Alpha DRX por 4.410 $.'],
  ['biffs-gun-supply', 'Biff’s Gun Supply', 'ambrosia', 'Armerías', 'Armería de Ambrosia donde se compra el revólver Jack Sheepe H&L .38.'],
  ['iron-oak', 'Iron & Oak', 'stockyard', 'Armerías', 'Armería de Stockyard. Vende el revólver Iron & Oak WCR1 y el subfusil Dazzler DW-9.'],
  ['phils-ammu-nation', 'Phil’s Ammu-Nation', 'southside', 'Armerías', 'Ammu-Nation de Southside, en Vice City. Vende el revólver Honky Tonk Mustang .357 y el rifle Star Spangled 556.'],
  ['jackson-firearms', 'Jackson Firearms', 'balsero', 'Armerías', 'Armería de Balsero donde se compra el subfusil Spangled Vatra.'],
  ['vice-city-firearms', 'Vice City Firearms', 'salton', 'Armerías', 'Armería de Salton, en Vice City. Vende la Neon Sunset Type 9.'],
  ['woodhatch', 'Woodhatch', 'capri', 'Armerías', 'Armería de Capri donde se compra la escopeta Woodhatch Longshot.'],
  ['tactical-outlet', 'Tactical Outlet Guns', 'belville', 'Armerías', 'Armería de Belville donde se compra la escopeta Watcher Pro Moreland 850.'],
  ['pawn-gun', 'Pawn & Gun', 'port-gellhorn', 'Armerías', 'Casa de empeños con armas de Port Gellhorn. Vende la escopeta Basher Gorse 425.'],
  ['vice-city-gun-pawn', 'Vice City Gun & Pawn', 'rockridge', 'Armerías', 'Casa de empeños y armería de Rockridge. Vende la escopeta Bruiser Super400 por 5.930 $.'],
  ['barrage-gun', 'Barrage Gun Supply', 'southwind', 'Armerías', 'Armería de Southwind donde se compra el rifle Mossy Mediator.'],
  ['prestige-firearms', 'Prestige Firearms', 'ocean-beach', 'Armerías', 'Armería del norte de Ocean Beach. Vende el rifle Vice City Heathen por 5.150 $.']
];

const cortas = 'Armas cortas';
const subfusiles = 'Subfusiles';
const escopetas = 'Escopetas';
const rifles = 'Rifles';
const cuerpo = 'Cuerpo a cuerpo';
const adulto = {adulto:true};

// Las que se compran tienen de ancla su armería y quedan enlazadas con ella.
const armas = [
  ['mahi-nipper', 'Mahi Nipper .38', 'chucks-tackle-shot', cortas, 'Pistola que se compra en Chuck’s Tackle & Shot, en Key Lento.'],
  ['low-point-nipper', 'Low Point Nipper .38', 'little-cuba', cortas, 'Escondida en un conducto de la azotea que hay junto a Payday Loans, en Little Cuba. Hay que ir con Lucia para cogerla.'],
  ['zodiac-nipper', 'Zodiac Nipper .38', 'ocean-beach', cortas, 'Botín de la operación ilegal del laboratorio de Ocean Beach.', adulto],
  ['convict-kalinga', 'Convict Kalinga .50', 'state-prison', cortas, 'En un túnel derrumbado al norte de Leonida State Prison.'],
  ['black-eagle-kalinga', 'Black Eagle Import Kalinga .50', 'black-eagle-m306', cortas, 'Botín de la operación ilegal del almacén de Black Eagle, en Balsero.', {...adulto, related:['black-eagle-m306']}],
  ['sand-storm-es9', 'Sand Storm ES9', 'big-shots', cortas, 'Pistola que se compra en Big Shots, en Hamlet.'],
  ['nite-raptor-k17', 'NITE Raptor K17', 'black-eagle-door', cortas, 'Pistola que se compra en Black Eagle, en Balsero, por 2.050 $.', {related:['black-eagle-door']}],
  ['stoner-k17', 'Stoner K17 MCD', 'ambrosia', cortas, 'En la habitación 115 del motel Big Day, junto a la US-35, en Ambrosia.'],
  ['ejs-k17', 'EJ’s K17', 'manifest-canyon', cortas, 'En las vías del tren de Manifest Canyon. Aparece después de la misión «Twist Wrist, Smash, Grab».', {spoiler:true}],
  ['ptt-youngins-k17', 'PTT Youngin$ K17', 'southside', cortas, 'Botín de la operación ilegal del Kamar Devon Community Center, en Southside.', adulto],
  ['san4san-k17', 'SAN4SAN K17', 'stockyard', cortas, 'Botín de la operación ilegal del estudio Sound4Sound, en Stockyard.', adulto],
  ['silver-1922', 'The Silver 1922', 'big-shots', cortas, 'Pistola que se compra en Big Shots, en Hamlet.'],
  ['raul-1922', 'Raul’s 1922', 'stockyard', cortas, 'En la sala de planificación de Raul, en Stockyard. Está disponible al final del capítulo 4 o en el capítulo 5.', {capitulo:5}],
  ['deadringer-1922', 'Deadringer 1922', 'bonanza', cortas, 'Dentro de una caravana del condado de Lummox.'],
  ['money-bag-1922', 'Money Bag 1922', 'bonanza', cortas, 'Dentro de una caravana del condado de Lummox.'],
  ['martha-1922', 'Martha’s 1922', 'moreau', cortas, 'En la chimenea de la Cabaña de los forajidos (Outlaw’s Cabin), en Moreau (condado de Lummox), cerca de la mina MacAlister: se entra por el sótano desde fuera y se sube por la trampilla.'],
  ['brian-1922', 'Brian’s 1922', 'hamlet', cortas, 'En el garaje de Brian, en Hamlet, cuando ya has terminado la historia.', {spoiler:true}],
  ['rogue-alpha-drx', 'Rogue Alpha DRX', 'quickscope', cortas, 'Pistola que se compra en Quickscope, en la Kensinger Tower de Downtown, por 4.410 $.'],
  ['jack-sheepe-38', 'Jack Sheepe H&L .38', 'biffs-gun-supply', cortas, 'Revólver que se compra en Biff’s Gun Supply, en Ambrosia.'],
  ['iron-oak-wcr1', 'Iron & Oak WCR1', 'iron-oak', cortas, 'Revólver que se compra en Iron & Oak, en Stockyard.'],
  ['honky-tonk-357', 'Honky Tonk Mustang .357', 'phils-ammu-nation', cortas, 'Revólver con mira que se compra en Phil’s Ammu-Nation, en Southside.'],
  ['dazzler-dw9', 'Dazzler DW-9', 'iron-oak', subfusiles, 'Subfusil que se compra en Iron & Oak, en Stockyard, por 3.680 $.'],
  ['furry-dw9', 'Furry DW-9', 'crosstown', subfusiles, 'Recompensa de «No Paws Clause», una misión secundaria que sale como encuentro aleatorio en Crosstown. Se puede perder.'],
  ['midlife-crisis-vf5', 'Midlife Crisis VF5', 'port-gellhorn', subfusiles, 'Botín de una operación de contrabando en una pista de aterrizaje del condado de Kelly.', adulto],
  ['guardia-vf5', 'Guardia Brothers VF5', 'saber-balsero-safe', subfusiles, 'Botín de la operación ilegal de Saber Shipping Facility, en Balsero.', {...adulto, related:['saber-balsero-safe']}],
  ['spangled-vatra', 'Spangled Vatra', 'jackson-firearms', subfusiles, 'Subfusil que se compra en Jackson Firearms, en Balsero.'],
  ['double-cross-vatra', 'Double Cross Vatra', 'bobcat-key', subfusiles, 'En el fondo del mar, bajo un yate, frente a Bobcat Key. Hay que bucear para cogerla.'],
  ['kolt-vatra', 'Kolt & Associates Vatra', 'port-gellhorn', subfusiles, 'Botín de la operación ilegal de June Warehouse, en Port Gellhorn.', adulto],
  ['little-friend-w10', 'Little Friend W-10', 'ocean-beach', subfusiles, 'En la escena de un crimen en un motel de Ocean Beach. Es un encuentro aleatorio y no siempre está.', adulto],
  ['pocketblast-dsg', 'Pocketblast DSG', 'griffin-range', subfusiles, 'Se compra en Griffin Shooting Range cuando consigues el oro en todos sus retos.', {related:['griffin-range']}],
  ['neon-sunset-type9', 'Neon Sunset Type 9', 'vice-city-firearms', subfusiles, 'Se compra en Vice City Firearms, en Salton.'],
  ['marabunta-type9', 'Marabunta Grande Type 9', 'millport', subfusiles, 'Botín de una operación ilegal de cultivo al este del condado de Lummox, cerca de Millport.', adulto],
  ['conspiracist-type9', 'Conspiracist Type 9', 'balsero', subfusiles, 'En un búnker subterráneo bajo una caravana de Balsero. En el mismo búnker hay un lanzacohetes gratis.', {related:['hauners-hat66']}],
  ['final-chapter-kvga12', 'Final Chapter KVGA-12', 'ambrosia', escopetas, 'Botín de la operación ilegal de Irons Building Supply, en Ambrosia.', adulto],
  ['woodhatch-longshot', 'Woodhatch Longshot', 'woodhatch', escopetas, 'Escopeta que se compra en Woodhatch, en Capri.'],
  ['final-chapter-shortstraw', 'Final Chapter Shortstraw', 'devils-rope-gauntlet', escopetas, 'Botín de la operación ilegal de Hog Stars Garage, en Ambrosia.', {...adulto, related:['devils-rope-gauntlet']}],
  ['watcher-pro-850', 'Watcher Pro Moreland 850', 'tactical-outlet', escopetas, 'Escopeta que se compra en Tactical Outlet Guns, en Belville.'],
  ['basher-gorse', 'Basher Gorse 425', 'pawn-gun', escopetas, 'Escopeta que se compra en Pawn & Gun, en Port Gellhorn.'],
  ['gutterball-850', 'Gutterball Moreland 850', 'port-gellhorn', escopetas, 'Botín de la operación ilegal de la bolera Kingpin Bowling, en Port Gellhorn.', adulto],
  ['cpd-850', 'CPD Moreland 850', 'capri', escopetas, 'En Capri: si te entregas a la policía, al escapar puedes sacarla de la furgoneta policial. Se puede perder.'],
  ['san4san-gorse', 'SAN4SAN Gorse 425', 'rockridge', escopetas, 'Botín de la operación ilegal de Parlor Apartments, en Rockridge.', adulto],
  ['bruiser-super400', 'Bruiser Super400', 'vice-city-gun-pawn', escopetas, 'Escopeta que se compra en Vice City Gun & Pawn, en Rockridge, por 5.930 $.'],
  ['hostile-super400', 'Hostile Super400', 'grassrivers', escopetas, 'Botín de la operación ilegal de la base de radar Mill Station, en Grassrivers.', adulto],
  ['iaa-sms01', 'IAA SMS-01', 'washington-beach', rifles, 'En una azotea de Washington Beach. Sale en un encuentro aleatorio, así que no siempre está.'],
  ['cruel-huntsman-sm69', 'Cruel Huntsman’s SM-69', 'pelican-valley', rifles, 'En el exterior de una cabaña de Pelican Valley.', adulto],
  ['fib-sm69', 'FIB SM-69', 'washington-beach', rifles, 'En el borde de una azotea de Washington Beach. Sale en un encuentro aleatorio, así que no siempre está.'],
  ['killtelligence-sm69', 'Killtelligence SM-69', 'bonanza', rifles, 'Recompensa de «Veteran Hunted», la misión secundaria que da Bret en el condado de Lummox.', adulto],
  ['internal-affairs-ffsr', 'Internal Affairs FF-SR', 'washington-beach', rifles, 'En la azotea de Crimson Palms Condominiums, en Washington Beach.'],
  ['island-poacher-ff50', 'Island Poacher FF-50', 'hyde-island', rifles, 'Recompensa de una cadena de encargos secreta que se hace en Hyde Island.'],
  ['mossy-mediator', 'Mossy Mediator', 'barrage-gun', rifles, 'Rifle que se compra en Barrage Gun Supply, en Southwind.'],
  ['redneck-w22', 'Redneck W-22', 'moreau', rifles, 'En unos vagones de tren con grafitis, en Moreau.'],
  ['copperheads-w14', 'Copperheads W-14', 'millport', rifles, 'Dentro de un contenedor amarillo en Millport.'],
  ['buntosaurus-bat', 'Buntosaurus Bat', 'dino-golf', cuerpo, 'Bate guardado en una jaula del Dino Golf Challenge, el minigolf abandonado de los dinosaurios.', {related:['dino-golf']}],
  // Contrastado por el investigador (15/12) con dos guías. «Solo con marea baja»
  // lo dice una sola y no entra.
  ['soldiers-knife', 'Soldier’s Combat Knife', 'bobcat-key', cuerpo, 'En la orilla oeste de Bobcat Key hay un tanque medio hundido en la playa: el cuchillo está dentro de la escotilla.',
    {fuentes:['powerpyxVariantes', 'dexertoSoldier'], trust:'verified', reviewedAt:'15 dic 2026'}],
  // El investigador (15/12) la sitúa después de una misión de la historia.
  ['donnies-knife', 'Donnie’s Knife', 'big-pine', cuerpo, 'En una granja de Big Pine.', {spoiler:true}],
  ['cursed-knife', 'Cursed Knife', 'st-lucia-lighthouse-scan', cuerpo, 'En un barco hundido junto al faro de St. Lucia, en Little Hardin Island. Hay que bucear para cogerlo.', {related:['st-lucia-lighthouse-scan']}],
  ['tallaloko-knife', 'Tallaloko Knife', 'tallaloko', cuerpo, 'En una habitación cerrada de Tallaloko Lakeside Resort.'],
  // Kolt & Associates 556 no entra: el informe pedía compararla con Kolt 556 y es
  // la misma arma en el mismo escondite de Port Gellhorn (`kolt-556`).
  ['star-spangled-556', 'Star Spangled 556', 'phils-ammu-nation', rifles, 'Rifle de asalto que se compra en Phil’s Ammu-Nation, en Southside, por 3.050 $.'],
  ['vice-city-heathen', 'Vice City Heathen', 'prestige-firearms', rifles, 'Rifle de asalto que se compra en Prestige Firearms, al norte de Ocean Beach, por 5.150 $.'],
  ['kingpin-heathen', 'Kingpin Heathen', 'vespucci-island', rifles, 'Botín de un robo en Vespucci Island.', adulto],
  ['guardia-fra', 'Guardia Brothers FRA', 'casa-guardia', rifles, 'En Casa Guardia, en el sector de Little Cuba.', {related:['casa-guardia']}],
  // El informe pedía comprobar si es la KZ-59 de JanJak’s Garage: es otra variante y otro sitio.
  ['marabunta-kz59', 'Marabunta Grande KZ-59', 'nova', rifles, 'En el desguace Nova Auto de Hamlet. No es la KZ-59 de JanJak’s Garage, que está en La Perle.', {related:['nova', 'janjak-kz59']}],
  // Ancla: la Conspiracist Type 9 del catálogo, en el mismo búnker. No es una
  // variante única: es el lanzacohetes de tienda, que aquí se coge gratis.
  ['hauners-hat66', 'Hauners H-AT (gratis en el búnker de Balsero)', 'arma-conspiracist-type-9', 'Armas pesadas', 'El lanzacohetes que venden las armerías «Expanded» por 16.000 $ está gratis en el búnker bajo una caravana de Balsero, el mismo de la Conspiracist Type 9.',
    {capitulo:1, capituloNota:'estimado', etiqueta:'Arma de tienda', related:['arma-conspiracist-type-9']}]
];

// En los vehículos manda la ubicación concreta, no la «zona» del informe.
const vehiculos = [
  ['battler-picador', 'Declasse Battler Picador', 'port-gellhorn', 'Coches', 'Guardado en un granero del sur del condado de Kelly.'],
  ['status-rsx', 'Grotti Status RSX', 'gellhorn-raceway', 'Coches', 'Subido a una grúa de rescate en Gellhorn International Raceway.', {related:['gellhorn-raceway']}],
  // El informe pedía compararlo con el Maibatsu Penumbra FF de Vespucci Island: es otra versión y otro sitio.
  ['blue-drake-penumbra', 'Maibatsu Blue Drake Penumbra', 'gellhorn-raceway', 'Coches', 'En un contenedor SCOOP, detrás de unas puertas de madera, en Gellhorn International Raceway. El informe lo sitúa también en Ambrosia Raceway Park.', {related:['gellhorn-raceway', 'ambrosia-raceway']}],
  ['seaspray-emerus', 'Progen Seaspray Emerus', 'capri', 'Coches', 'En un garaje de Capri.'],
  ['darkling-dominator', 'Vapid Darkling Dominator', 'gellhorn-raceway', 'Coches', 'Aparcado en Gellhorn International Raceway.', {related:['gellhorn-raceway']}],
  ['murica-dominator', 'Vapid Murica Dominator', 'ambrosia-raceway', 'Coches', 'Aparcado en Ambrosia Raceway Park.', {related:['ambrosia-raceway']}],
  ['burning-cypher', 'Übermacht Burning Cypher', 'port-gellhorn', 'Coches', 'En un contenedor SCOOP de un patio vallado junto a la autopista del sur, en la zona de Port Gellhorn.'],
  ['beer-nuts-yosemite', 'Declasse Beer Nuts Yosemite', 'port-gellhorn', 'Coches', 'Aparcado en el jardín delantero de una casa al norte de Port Gellhorn.'],
  ['flamingo-bobcat', 'Declasse Flamingo Bobcat', 'belpoint', 'Coches', 'Junto a la estación de guardabosques de Belpoint.'],
  ['ghosts-parkland', 'Declasse Ghosts Exposed Parkland', 'capri', 'Coches', 'En una casa de Capri.'],
  ['truther-burrito', 'Declasse Truther Burrito', 'millport', 'Furgonetas', 'Aparcada junto a una vivienda de Millport.'],
  ['diy-chavos', 'Dinka DIY Chavos', 'la-perle', 'Coches', 'Delante de un edificio de apartamentos de La Perle.'],
  ['busted-cheater-rebel', 'Karin Busted Cheater Rebel', 'port-gellhorn', 'Coches', 'Junto a la caravana de unos recién casados, en la zona de Port Gellhorn. Solo aparece la tercera vez que vas.'],
  ['monster-futo', 'Karin Monster Futo', 'port-gellhorn', 'Coches', 'En un contenedor SCOOP al lado de la bolera Kingpin Bowling, en Port Gellhorn.', {related:['gutterball-850']}],
  ['splattered-vitello', 'Pegassi Splattered Vitello', 'capri', 'Coches', 'Delante de una casa de Capri decorada a juego con el coche.'],
  ['flower-child-woodland', 'Schyster Flower Child Woodland', 'key-lento', 'Coches', 'Junto al local de una vidente, en la zona de Key Lento.'],
  ['pop-art-cypher', 'Übermacht Pop Art Cypher', 'bayside', 'Coches', 'En un aparcamiento de Bayside.'],
  ['alpha-bison', 'Bravado Alpha Bison', 'moreau', 'Coches', 'En la estación de la patrulla de carreteras de Moreau.'],
  // El informe pedía compararlo con la Spiderweb Coquette de Key Lento: es otra versión y otro sitio.
  ['enforcer-coquette', 'Invetero Enforcer Coquette', 'capri', 'Coches', 'Expuesto delante de la comisaría central de Capri. No es la Spiderweb Coquette de Key Lento.', {related:['spiderweb-coquette']}],
  ['valiant-tempesta', 'Pegassi Valiant Tempesta', 'vice-beach', 'Coches', 'Expuesto en un acto de reclutamiento de la policía de Vice City, en Vice Beach.'],
  ['infernus-96', '’96 Pegassi Infernus (garaje de la comisaría de Crosstown)', 'crosstown', 'Coches', 'En la planta 7 del garaje de la comisaría de Crosstown, en NW 9th St.', {capitulo:1, capituloNota:'estimado'}],
  ['gold-rope-infernus', 'Pegassi Gold Rope Infernus', 'ambrosia', 'Coches', 'Delante de una casa de Ambrosia. El informe lo sitúa también en un búnker al norte del lago Leonida.'],
  ['pink-sunset-baller', 'Gallivanter Pink Sunset Baller', 'belville', 'Coches', 'En el garaje de una casa de Belville.'],
  ['blood-moon-bandito', 'Blood Moon Bandito', 'boone-speedway', 'Coches', 'Aparcado en Boone Speedway.', {related:['boone-speedway']}],
  ['donk-verus', 'Dinka Donk Verus', 'rockridge', 'Motos', 'Dentro de un contenedor de carga en Rockridge.'],
  ['hung-carbon-rs', 'Nagasaki Hung Carbon RS', 'belville', 'Motos', 'Colgada de un árbol cerca de un bar de moteros de Belville.'],
  ['booty-fcr1000', 'Übermacht Booty FCR 1000', 'vcia', 'Motos', 'En el almacén A de los trasteros del aeropuerto de Vice City.'],
  ['street-art-squalo', 'Shitzu Street Art Squalo', 'key-lento', 'Barcos', 'Lancha delante de una casa de la zona de Key Lento.'],
  ['cold-case-l35p', 'Lure Predator Cold Case L35P', 'watson-bay', 'Barcos', 'Lancha abandonada en los pantanos de la zona de Watson Bay.'],
  ['lacewing-maverick', 'Buckingham Lacewing Maverick', 'crosstown', 'Aeronaves', 'Helicóptero aparcado en una azotea de Crosstown.']
];

// Filas que ya están en el catálogo v4 → id del elemento que las sustituye: su
// ficha del mapa (catalogo.js o atlas-ronda3.js) o, si no tiene, el arma o el
// vehículo del catálogo. Si el catálogo da otro sitio, otro capítulo u otra
// marca +18, manda el catálogo; pero si la fila de Gemini es +18, el elemento
// del catálogo y su ficha también lo son (`npm run comprobar` lo vigila).
// Un enlace antiguo (?p=) a una fila sin punto en el mapa abre la tarjeta de su
// arma o vehículo, y «Mi partida» traduce los ids guardados (app.js).
export const enCatalogo = {
  // Armerías (14): las del catálogo, con su inventario y su variante exclusiva.
  'chucks-tackle-shot':'ammu-chucks-tackle-shot', 'big-shots':'ammu-big-shots',
  'quickscope':'ammu-quickscope', 'biffs-gun-supply':'ammu-biffs-gun-supply', 'iron-oak':'ammu-iron-oak',
  'phils-ammu-nation':'ammu-phils-ammu-nation', 'jackson-firearms':'ammu-jackson-firearms',
  'vice-city-firearms':'ammu-vice-city-firearms', 'woodhatch':'ammu-woodhatch',
  'tactical-outlet':'ammu-tactical-outlet-guns', 'pawn-gun':'ammu-pawn-gun-port-gellhorn',
  'vice-city-gun-pawn':'ammu-vice-city-gun-pawn', 'barrage-gun':'ammu-barrage-gun-supply',
  'prestige-firearms':'ammu-prestige-firearms',
  // Armas (62).
  'mahi-nipper':'arma-mahi-nipper-38', 'low-point-nipper':'arma-low-point-nipper-38',
  'zodiac-nipper':'arma-zodiac-nipper-38', 'convict-kalinga':'arma-convict-kalinga-50',
  'black-eagle-kalinga':'arma-black-eagle-import-kalinga', 'sand-storm-es9':'arma-sand-storm-es9',
  'nite-raptor-k17':'arma-nite-raptor-k17', 'stoner-k17':'arma-stoner-k17-mcd', 'ejs-k17':'arma-ejs-k17',
  'ptt-youngins-k17':'arma-ptt-youngin-k17', 'san4san-k17':'arma-san4san-k17',
  'silver-1922':'arma-the-silver-1922', 'raul-1922':'arma-rauls-1922',
  'deadringer-1922':'arma-deadringer-1922', 'money-bag-1922':'arma-money-bag-1922',
  'martha-1922':'arma-marthas-1922', 'brian-1922':'arma-brians-1922',
  'rogue-alpha-drx':'arma-rogue-alpha-drx', 'jack-sheepe-38':'arma-jack-sheepe-h-l-38',
  'iron-oak-wcr1':'arma-iron-oak-wcr1', 'honky-tonk-357':'arma-honky-tonk-mustang-357',
  'dazzler-dw9':'arma-dazzler-dw-9', 'furry-dw9':'arma-furry-dw-9',
  'midlife-crisis-vf5':'arma-midlife-crisis-vf5', 'guardia-vf5':'arma-guardia-brothers-vf5',
  'spangled-vatra':'arma-spangled-vatra', 'double-cross-vatra':'arma-double-cross-vatra',
  'kolt-vatra':'arma-kolt-associates-vatra', 'little-friend-w10':'arma-little-friend-w-10',
  'pocketblast-dsg':'arma-pocketblast-dsg', 'neon-sunset-type9':'arma-neon-sunset-type-9',
  'marabunta-type9':'arma-marabunta-grande-type-9', 'conspiracist-type9':'arma-conspiracist-type-9',
  'final-chapter-kvga12':'arma-final-chapter-kvga-12', 'woodhatch-longshot':'arma-woodhatch-longshot',
  'final-chapter-shortstraw':'arma-final-chapter-shortstraw',
  'watcher-pro-850':'arma-watcher-pro-moreland-850', 'basher-gorse':'arma-basher-gorse-425',
  'gutterball-850':'arma-gutterball-moreland-850', 'cpd-850':'arma-cpd-moreland-850',
  'san4san-gorse':'arma-san4san-gorse-425', 'bruiser-super400':'arma-bruiser-super400',
  'hostile-super400':'arma-hostile-super400', 'iaa-sms01':'arma-iaa-sms-01',
  'cruel-huntsman-sm69':'arma-cruel-huntsmans-sm-69', 'fib-sm69':'arma-fib-sm-69',
  'killtelligence-sm69':'arma-killtelligence-sm-69', 'internal-affairs-ffsr':'arma-internal-affairs-ff-sr',
  'island-poacher-ff50':'w-island-poacher', 'mossy-mediator':'arma-mossy-mediator',
  'redneck-w22':'arma-redneck-w-22', 'copperheads-w14':'arma-copperheads-w-14',
  'buntosaurus-bat':'arma-brontasaurus-bat', 'soldiers-knife':'arma-soldiers-combat-knife',
  'donnies-knife':'arma-donnies-knife', 'cursed-knife':'arma-cursed-knife',
  'tallaloko-knife':'arma-tallaloko-knife', 'star-spangled-556':'arma-star-spangled-556',
  'vice-city-heathen':'arma-vice-city-heathen', 'kingpin-heathen':'arma-kingpin-heathen',
  'guardia-fra':'arma-guardia-brothers-fra', 'marabunta-kz59':'arma-marabunta-grande-kz-59',
  // Vehículos (29): destacados del catálogo; en el mapa solo los de 2 fuentes.
  'battler-picador':'veh-battler-picador', 'status-rsx':'veh-status-rsx',
  'blue-drake-penumbra':'veh-blue-drake-penumbra', 'seaspray-emerus':'veh-seaspray-emerus',
  'darkling-dominator':'veh-darkling-dominator', 'murica-dominator':'veh-murica-dominator',
  'burning-cypher':'veh-burning-cypher', 'beer-nuts-yosemite':'veh-beer-nuts-yosemite',
  'flamingo-bobcat':'veh-flamingo-bobcat', 'ghosts-parkland':'veh-ghosts-exposed-parkland',
  'truther-burrito':'veh-truther-burrito', 'diy-chavos':'veh-diy-chavos',
  'busted-cheater-rebel':'veh-busted-cheater-rebel', 'monster-futo':'veh-monster-futo',
  'splattered-vitello':'veh-splattered-vitello', 'flower-child-woodland':'veh-flower-child-woodland',
  'pop-art-cypher':'veh-pop-art-cypher', 'alpha-bison':'veh-alpha-bison',
  'enforcer-coquette':'veh-enforcer-coquette', 'valiant-tempesta':'veh-valiant-tempesta',
  'gold-rope-infernus':'veh-gold-rope-infernus', 'pink-sunset-baller':'veh-pink-sunset-baller',
  'blood-moon-bandito':'veh-blood-moon-bandito', 'donk-verus':'veh-donk-versus',
  'hung-carbon-rs':'veh-hung-carbons-rs', 'booty-fcr1000':'veh-booty-fcr-1000',
  'street-art-squalo':'veh-street-art-squalo', 'cold-case-l35p':'veh-cold-case-l35p',
  'lacewing-maverick':'veh-lacewing-maverick'
};

const tablas = [
  ['place', armerias, 'geminiArmas'],
  ['weapon', armas, 'geminiArmas'],
  ['vehicle', vehiculos, 'geminiVehiculos']
];

// Ancla y opciones (capítulo, +18, spoiler) de cada fila, para las comprobaciones.
export const anclasGemini = Object.fromEntries(tablas.flatMap(([,filas]) => filas.map(([id,,ancla]) => [id,ancla])));
export const opcionesGemini = Object.fromEntries(tablas.flatMap(([,filas]) => filas.map(([id,,,,,options = {}]) => [id,options])));

// Espiral de Vogel alrededor del ancla: el paso k está a 3·√(k+1) unidades y
// gira el ángulo áureo. Se queda el primer paso que deja 2,5 unidades libres
// con cualquier otra ficha, así que el resultado solo depende del orden.
const aureo = Math.PI * (3 - Math.sqrt(5));
function situar([x0,y0], ocupadas) {
  let punto = [x0,y0];
  for (let k = 0; k < 400; k++) {
    const radio = 3 * Math.sqrt(k + 1);
    punto = [Math.round(x0 + radio * Math.cos(k * aureo)), Math.round(y0 + radio * Math.sin(k * aureo))];
    if (ocupadas.every(([x,y]) => Math.hypot(x - punto[0],y - punto[1]) >= 2.5)) break;
  }
  return punto;
}

// Recibe las fichas del atlas ya normalizadas (con la ronda 3 y el catálogo) y
// devuelve en el formato de ficha() de data.js las filas que no están en
// `enCatalogo`. La región sale del ancla.
export function fichasGemini(atlas) {
  const sitios = new Map(atlas.map((entry) => [entry.id,entry]));
  const ocupadas = atlas.map(({x,y}) => [x,y]);
  const tiendas = new Set(armerias.map(([id]) => id).filter((id) => !(id in enCatalogo)));
  const vende = new Map();
  for (const [id,,ancla] of armas) if (tiendas.has(ancla) && !(id in enCatalogo)) vende.set(ancla,[...(vende.get(ancla) ?? []),id]);
  return tablas.flatMap(([type,filas,fuente]) => filas.filter(([id]) => !(id in enCatalogo)).map(([id,title,ancla,subtype,body,options = {}]) => {
    const sitio = sitios.get(ancla);
    if (!sitio) throw new Error(`atlas-gemini: no existe el ancla «${ancla}» de ${id}`);
    const [x,y] = situar([sitio.x,sitio.y],ocupadas);
    ocupadas.push([x,y]);
    sitios.set(id,{x,y,region:sitio.region});
    const related = [...(tiendas.has(ancla) ? [ancla] : []),...(vende.get(id) ?? []),...(options.related ?? [])];
    return [id,type,title,sitio.region,x,y,body,undefined,{
      subtype,approx:true,fuentes:[fuente],reviewedAt:revisadoGemini,...options,
      ...(related.length ? {related} : {})
    }];
  }));
}
