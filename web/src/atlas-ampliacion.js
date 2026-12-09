// Ampliación del atlas con las tablas de los investigadores (consulta del 9 dic 2026).
// Ninguna ficha es oficial: todas quedan «Por contrastar» y como zona aproximada.
// Las posiciones están en unidades del atlas (las mismas que data.js), no en el
// ráster de 1900 × 2645 de atlas-update.js.
export const revisadoEl = '9 dic 2026';

// [texto, enlace]. Sin enlace solo cuando el dato viene de medios que el LÉEME
// cita sin dirección; la ficha los nombra junto a la fuente enlazada.
export const ampliacionSources = {
  gamerantGyms: ['GameRant · Gimnasios', 'https://gamerant.com/gta-6-all-gym-locations/'],
  gamespotGyms: ['GameSpot · Gimnasios', 'https://www.gamespot.com/articles/all-gym-locations-in-gta-6/'],
  gamerantMinigolf: ['GameRant · Minigolf', 'https://gamerant.com/gta-6-mini-golf-locations-rewards/'],
  gtabaseMinigolf: ['GTABase · Mapa de minigolf', 'https://www.gtabase.com/gta-6/map/?feature=mini-golf'],
  keengamerGolf: ['KeenGamer · Golf y minigolf', 'https://www.keengamer.com/articles/guides/gta-6-how-to-play-golf-and-mini-golf-all-course-locations/'],
  powerpyxRange: ['PowerPyx · Campos de tiro', 'https://www.powerpyx.com/gta-6-all-shooting-range-gold-medal-challenges/'],
  keengamerRange: ['KeenGamer · Campos de tiro', 'https://www.keengamer.com/articles/guides/gta-6-all-shooting-range-locations-and-gold-medals/'],
  pushsquareTrophies: ['Push Square · Guía de trofeos', 'https://www.pushsquare.com/guides/gta-6-trophy-guide-and-roadmap'],
  pcgamerZoo: ['PC Gamer · Wildland Zoo', 'https://www.pcgamer.com/games/grand-theft-auto/hell-yeah-theres-a-zoo-in-gta-6/'],
  gamesggZoo: ['GAMES.GG · Wildland Zoo', 'https://games.gg/grand-theft-auto-vi/guides/grand-theft-auto-6-zoo-location-wildland-zoo-waxman-island/'],
  playnewsFerry: ['Playnews · Ferri de Dalton Island', 'https://www.playnews.gg/guides/ferry-gta-6-ou-trouver-les-terminaux-qui-relient-waxman-island-a-dalton-island'],
  criticalhitsFerry: ['Critical Hits · Ferri de Dalton Island', 'https://criticalhits.com.br/dicas/gta-6-como-pegar-a-balsa-e-chegar-a-dalton-island/'],
  gamespotRaces: ['GameSpot · Retos de carrera', 'https://www.gamespot.com/articles/all-race-challenges-racetrack-locations-in-gta-6/'],
  powerpyxRaces: ['PowerPyx · Retos de carrera', 'https://www.powerpyx.com/gta-6-all-race-challenge-locations-gold-medals/'],
  mobalyticsStunts: ['Mobalytics · Mapa de saltos', 'https://mobalytics.gg/gamebase/guides/grand-theft-auto-6-stunt-jumps-map'],
  gamespotWaink: ['GameSpot · Monumentos WAiNK', 'https://www.gamespot.com/articles/all-waink-landmarks-in-gta-6/'],
  powerpyxLandmarks: ['PowerPyx · Monumentos WAiNK', 'https://www.powerpyx.com/gta-6-all-landmark-scan-locations/'],
  pushsquareLandmarks: ['Push Square · Monumentos WAiNK', 'https://www.pushsquare.com/guides/gta-6-waink-landmark-locations'],
  mobalyticsLandmarks: ['Mobalytics · Mapa de monumentos WAiNK', 'https://mobalytics.gg/gamebase/guides/grand-theft-auto-6-waink-landmarks-map'],
  gtabaseWaink: ['GTABase · Mapa de monumentos WAiNK', 'https://www.gtabase.com/gta-6/map/?feature=waink-landmark'],
  game8Waink: ['Game8 · Monumentos WAiNK', 'https://game8.co/games/GTA-6/archives/638717'],
  gamespotPeewees: ['GameSpot · Vallas de Peewees', 'https://www.gamespot.com/articles/all-peewees-billboard-locations-in-gta-6/'],
  pushsquarePeewees: ['Push Square · Vallas de Peewees (incluye la solución)', 'https://www.pushsquare.com/guides/gta-6-peewees-billboard-locations-and-grand-prize-puzzle-solution'],
  mobalyticsPeewees: ['Mobalytics · Mapa de vallas de Peewees', 'https://mobalytics.gg/gamebase/guides/grand-theft-auto-6-peewee-billboards-map'],
  gamerantPeewees: ['GameRant · Premio de Peewees (puede incluir la solución)', 'https://gamerant.com/gta-6-peewees-billboard-location-reward-puzzle-grand-prize/'],
  powerpyxPool: ['PowerPyx · Rivales de billar', 'https://www.powerpyx.com/gta-6-all-pool-opponent-locations/'],
  gamerantPool: ['GameRant · Rivales de billar', 'https://gamerant.com/gta-6-all-pool-opponent-locations/'],
  gtabasePool: ['GTABase · Mapa de billares', 'https://www.gtabase.com/gta-6/map/?feature=pool'],
  powerpyxDrones: ['PowerPyx · Top Fun Drones', 'https://www.powerpyx.com/gta-6-all-top-fun-drone-race-time-trial-locations/'],
  pstDrones: ['PlayStationTrophies · Top Fun Drones', 'https://www.playstationtrophies.org/game/grand-theft-auto-6/guide/gta-6-all-top-fun-drones-vans-locations'],
  gamerantDrones: ['GameRant · Top Fun Drones', 'https://gamerant.com/gta-6-all-top-fun-drones-locations-races/'],
  gtabaseBase: ['GTABase · Mapa de saltos BASE', 'https://www.gtabase.com/gta-6/map/?feature=base-jump'],
  screenrantParachute: ['Screen Rant · Paracaidismo', 'https://screenrant.com/gta-6-skydiving-parachute-guide/'],
  gamerantPlaque: ['GameRant · Fatal Incursion Plaque', 'https://gamerant.com/gta-6-fatal-incursion-plaque-memorial-sculpture-location-easter-egg/'],
  mobalyticsSculptures: ['Mobalytics · Mapa de esculturas WAiNK', 'https://mobalytics.gg/gamebase/guides/grand-theft-auto-6-waink-sculptures-map'],
  sportskeedaSculptures: ['Sportskeeda · Esculturas WAiNK', 'https://www.sportskeeda.com/gta/all-waink-sculptures-gta-6-locations'],
  pushsquareSculptures: ['Push Square · Esculturas WAiNK', 'https://www.pushsquare.com/guides/gta-6-waink-sculpture-locations'],
  gamespotCards: ['GameSpot · Cartas del condado de Mariana', 'https://www.gamespot.com/articles/gta-6-collectible-cards-mariana-county/'],
  dexertoNpc: ['Dexerto · El vecino que sabe que vive en un juego', 'https://www.dexerto.com/wikis/gta-6/easter-eggs/self-aware-npc-easter-egg-san-andreas-house/'],
  keengamerNpc: ['KeenGamer · El vecino y su tablero', 'https://www.keengamer.com/articles/guides/gta-vi-where-to-find-the-self-aware-npc-and-his-simulation-conspiracy-board/'],
  powerpyxArcade: ['PowerPyx · Recreativas', 'https://www.powerpyx.com/gta-6-all-video-game-locations/'],
  gamerantArcade: ['GameRant · Recreativas', 'https://gamerant.com/gta-6-all-arcade-games-stick-fiddler-guide/'],
  gamespotMissable: ['GameSpot · Misiones que se pueden perder', 'https://www.gamespot.com/articles/all-missable-missions-in-gta-6-and-how-to-start-them/'],
  pressShirley: ['También en GamesRadar, Push Square y Vandal', null],
  pressKirk: ['También en GamesRadar, Push Square, PC Gamer, Dexerto y Vandal', null],
  dotesportsPortal: ['Dot Esports · Portal a Vice City', 'https://dotesports.com/gta/news/gta-6-portal-vice-city-easter-egg-tommy-vercetti-time-travel'],
  pressPortal: ['También en Vandal, Kotaku, Push Square, Dexerto, Pure Xbox y GamesRadar', null],
  pcgamerRadio: ['PC Gamer · Canciones y emisoras', 'https://www.pcgamer.com/games/grand-theft-auto/gta-6-radio-songs/'],
  pressVault: ['También en Kotaku, Push Square y Vandal', null],
  vgcFlush: ['Video Games Chronicle · The Final Flush', 'https://www.videogameschronicle.com/guide/gta-6-the-final-flush-guide/'],
  gtabaseFlush: ['GTABase · The Final Flush', 'https://www.gtabase.com/gta-6/articles/how-to-permanently-increase-stamina-in-gta-6-the-final-flush'],
  gamesggExotic: ['GAMES.GG · Exotic Animals Front', 'https://games.gg/grand-theft-auto-vi/guides/grand-theft-auto-6-exotic-animals-front-cash-location-and-steps/'],
  allthingsExotic: ['All Things How · Exotic Animals Front', 'https://allthings.how/?p=366226'],
  gtabaseShamal: ['GTABase · Love Fist Shamal', 'https://www.gtabase.com/gta-6/vehicles/love-fist-shamal'],
  dexertoShamal: ['Dexerto · Love Fist Shamal', 'https://www.dexerto.com/wikis/gta-6/vehicles/standout/throwback/love-fist-shamal/'],
  gtabaseYouga: ['GTABase · Love Fist Youga', 'https://www.gtabase.com/gta-6/vehicles/love-fist-youga'],
  allthingsThrowback: ['All Things How · Coches de guiño', 'https://allthings.how/gta-6-secret-easter-egg-cars/'],
  allthingsDom: ['All Things How · El coche de Dom', 'https://allthings.how/gta-6-doms-car-location/'],
  gtabaseDriveshaft: ['GTABase · DriveShaft Gauntlet', 'https://www.gtabase.com/gta-6/vehicles/driveshaft-gauntlet'],
  dexertoExplorer: ['Dexerto · Explorer’s Knife', 'https://www.dexerto.com/wikis/gta-6/weapons/melee-weapons/explorers-knife/'],
  gtabaseExplorer: ['GTABase · Explorer’s Knife', 'https://www.gtabase.com/gta-6/weapons/explorers-knife'],
  gamespotReservoir: ['GameSpot · Vaciar el embalse de Kalaga', 'https://www.gamespot.com/articles/you-can-drain-kalaga-reservoir-in-gta-6-to-reveal-hidden-loot/'],
  gtabasePatriarch: ['GTABase · The Patriarch DRX', 'https://www.gtabase.com/gta-6/weapons/the-patriarch-drx'],
  dexertoAvarus: ['Dexerto · Monarch Avarus', 'https://www.dexerto.com/wikis/gta-6/vehicles/standout/chopper/monarch-avarus/'],
  insiderBiker: ['Insider Gaming · Botín de The Thirsty Wolf', 'https://insider-gaming.com/gta-6-biker-hideout-all-key-valuables/'],
  allthingsElegy: ['All Things How · Drifter Elegy', 'https://allthings.how/gta-6-annis-elegy-location/'],
  dexertoElegy: ['Dexerto · Drifter Elegy', 'https://www.dexerto.com/wikis/gta-6/vehicles/standout/street-racer/drifter-elegy/'],
  gtabaseDevils: ['GTABase · Devil’s Rope Gauntlet', 'https://www.gtabase.com/gta-6/vehicles/devils-rope-gauntlet'],
  insiderDevils: ['Insider Gaming · Devil’s Rope Gauntlet', 'https://insider-gaming.com/bravado-devils-rope-gauntlet-gta-6/'],
  gtabaseGuardian: ['GTABase · The Guardian ES18', 'https://www.gtabase.com/gta-6/weapons/the-guardian-es18'],
  insiderSaber: ['Insider Gaming · Botín de Saber Shipping Yard', 'https://insider-gaming.com/gta-6-saber-shipping-yard-all-key-valuables/'],
  dexertoChino: ['Dexerto · Cherry Bomb Chino', 'https://www.dexerto.com/wikis/gta-6/vehicles/standout/ripped-shredded/cherry-bomb-chino/'],
  gtabaseChino: ['GTABase · Cherry Bomb Chino', 'https://www.gtabase.com/es/gta-6/vehiculos/cherry-bomb-chino'],
  dexertoGrx: ['Dexerto · GRX 556', 'https://www.dexerto.com/wikis/gta-6/weapons/assault-rifles/grx-556/'],
  gtabaseGrx: ['GTABase · GRX 556', 'https://www.gtabase.com/gta-6/weapons/grx-556'],
  insiderCarrier: ['Insider Gaming · Botín de Leonida Carrier Warehouse', 'https://insider-gaming.com/gta-6-leonida-carrier-warehouse-all-key-valuables'],
  gamesggKamacho: ['GAMES.GG · Gunrunner Kamacho', 'https://games.gg/grand-theft-auto-vi/guides/grand-theft-auto-6-gunrunner-kamacho-location-how-to-get/'],
  gtabaseQuarter: ['GTABase · Quarter Mile ES9', 'https://www.gtabase.com/gta-6/weapons/quarter-mile-es9'],
  insiderChatfield: ['Insider Gaming · Botín de Chatfield', 'https://insider-gaming.com/gta-6-chatfield-storage-logistics-all-key-valuables/'],
  insiderWatson: ['Insider Gaming · Botín del refugio de Watson Bay', 'https://insider-gaming.com/gta-6-watson-bay-safehouse-all-key-valuables/'],
  gamesggWatson: ['GAMES.GG · Refugio de Watson Bay', 'https://games.gg/grand-theft-auto-vi/guides/how-to-complete-the-watson-bay-safehouse-illegal-operation/'],
  allthingsBlackMoth: ['All Things How · Black Moth Kamacho', 'https://allthings.how/gta-6-black-moth-kamacho-location/'],
  dexertoShark: ['Dexerto · Shark Knife', 'https://www.dexerto.com/wikis/gta-6/weapons/melee-weapons/shark-knife/'],
  gtabaseShark: ['GTABase · Shark Knife', 'https://www.gtabase.com/gta-6/weapons/shark-knife'],
  gtabaseBugstars: ['GTABase · Bugstars Burrito', 'https://www.gtabase.com/gta-6/vehicles/bugstars-burrito'],
  dexertoBugstars: ['Dexerto · Bugstars Burrito', 'https://www.dexerto.com/wikis/gta-6/vehicles/standout/throwback/bugstars-burrito/'],
  dexertoNest: ['Dexerto · El nido de la antena', 'https://www.dexerto.com/wikis/gta-6/easter-eggs/easter-egg-nest-easter-egg/'],
  gfinityNest: ['Gfinity · El huevo de la antena', 'https://www.gfinityesports.com/article/gta-6-how-to-find-the-easter-egg-on-the-tv-tower'],
  dexertoTmnt: ['Dexerto · Tortugas Ninja', 'https://www.dexerto.com/wikis/gta-6/easter-eggs/teenage-mutant-ninja-turtles/'],
  viceTmnt: ['VICE · Tortugas Ninja', 'https://www.vice.com/en/article/gta-6-tmnt-easter-egg-location/'],
  gameinformerDog: ['Game Informer · Cool Dog', 'https://gameinformer.com/tips-tricks/2026/11/25/grand-theft-auto-vis-breakout-star-is-cool-dog-heres-how-to-meet-them'],
  dexertoDog: ['Dexerto · El perro de la moto de agua', 'https://www.dexerto.com/wikis/gta-6/easter-eggs/jet-ski-dog/'],
  powerpyxDodos: ['PowerPyx · Dodos Rising', 'https://powerpyx.com/gta-6-dodo-rise-meet-with-the-dodos-contact-walkthrough'],
  gtabaseDodos: ['GTABase · Dodos Rising', 'https://www.gtabase.com/gta-6/strangers/dodo-rise'],
  powerpyxKenton: ['PowerPyx · Encargos de Kenton', 'https://www.powerpyx.com/gta-6-island-dreams-work-for-kenton-walkthrough/'],
  gtabaseKenton: ['GTABase · Puntos de buceo', 'https://www.gtabase.com/gta-6/strangers/search-the-dive-sites']
};

const vice = 'Vice City';
const keys = 'Leonida Keys';
const grass = 'Grassrivers';
const port = 'Port Gellhorn';
const ambrosia = 'Ambrosia';
const kalaga = 'Mount Kalaga';
const north = 'Leonida Norte';
const east = 'Costa Este';
const pendiente = 'Pendiente de confirmar en partida.';

// [id, tipo, título, región, x, y, subtipo, texto, [fuente, otras fuentes…], opciones]
// Tabla A: lugares, actividades y coleccionables (57 filas).
const tablaA = [
  ['muscle-sands', 'activity', 'Muscle Sands', vice, 759, 622, 'Gimnasios', 'Gimnasio al aire libre en la arena del lado este de Ocean Beach. Es el único de Leonida sin cuota.', ['gamerantGyms', 'gamespotGyms'], {chapter:1}],
  ['dino-golf', 'activity', 'Dino Golf Challenge', ambrosia, 395, 405, 'Minigolf', 'Minigolf abandonado con dinosaurios en Frogswater, cerca del Thrillbilly Mud Club. Es gratis y cada hoyo da medalla.', ['gamerantMinigolf', 'gtabaseMinigolf'], {chapter:1}],
  ['king-gator-golf', 'activity', 'King Gator Adventure Golf', grass, 428, 572, 'Minigolf', 'Minigolf de pago junto a la carretera de Buckskin Swamp. Al terminar una ronda desbloqueas una gorra.', ['gamerantMinigolf', 'gtabaseMinigolf'], {chapter:1}],
  ['frontier-golf', 'activity', 'Frontier Adventure Golf', east, 646, 401, 'Minigolf', 'Minigolf de pago al sur de Waning Sands. Al terminar la ronda consigues una camiseta conmemorativa.', ['gamerantMinigolf', 'keengamerGolf'], {chapter:1}],
  ['griffin-range', 'activity', 'Griffin Shooting Range', vice, 517, 595, 'Campos de tiro', 'Campo de tiro de Balsero, al lado de Black Eagle. Tiene seis recorridos contra dianas y se paga un pase en la entrada.', ['powerpyxRange', 'keengamerRange'], {chapter:1}],
  ['rodgers-ranch', 'activity', 'Rodgers Ranch & Shooting Range', port, 285, 410, 'Campos de tiro', 'Rancho al noreste de Port Gellhorn con seis pruebas de tiro fijo a dianas.', ['powerpyxRange', 'pushsquareTrophies'], {chapter:1}],
  ['wildland-zoo', 'place', 'Wildland Zoo', vice, 682, 637, 'Ocio', 'Zoo al noreste de Waxman Island, con primates, tigres y fauna de los humedales. Se llega por carretera.', ['pcgamerZoo', 'gamesggZoo'], {chapter:1}],
  ['dalton-ferry', 'place', 'Ferri a Dalton Island', vice, 683, 646, 'Transporte', 'Terminal de Waxman Island, junto al Admiral Causeway. Dalton Island no tiene carretera: el ferri cruza con tu coche por 50 $ en cada sentido.', ['playnewsFerry', 'criticalhitsFerry'], {chapter:1, related:['dalton-island', 'drones-dalton']}],
  ['waning-motocross', 'activity', 'Motocross de Waning Sands', east, 640, 360, 'Carreras', 'Acrobacias en moto de cross sobre las dunas del norte de Waning Sands, cerca del Barebone State Park. El oro pide 3.000 puntos.', ['gamespotRaces', 'powerpyxRaces'], {chapter:1}],
  ['hamlet-bmx', 'activity', 'BMX de Hamlet', grass, 494, 812, 'Carreras', 'Pista de trucos en BMX al norte de Hamlet, al noreste de Boone Speedway. No tiene icono en el mapa del juego.', ['gamespotRaces', 'powerpyxRaces'], {chapter:1}],
  ['kalaga-bike', 'activity', 'Contrarreloj en bici de Mount Kalaga', kalaga, 442, 268, 'Carreras', 'Bajada en bici por puntos de control: la salida está en la cima, por la ladera este, y la meta, al pie del monte.', ['gamespotRaces', 'powerpyxRaces'], {chapter:1}],
  ['raceway-jump', 'collectible', 'Salto de Gellhorn International Raceway', port, 263, 531, 'Saltos acrobáticos', 'Salto desde el montículo del lado sur del circuito, cerca de la I-404. El reto opcional pide un mortal hacia atrás.', ['stuntMap', 'mobalyticsStunts'], {chapter:1, related:['gellhorn-raceway']}],
  ['saltrock-bridge', 'place', 'Saltrock Bridge', keys, 334, 1055, 'Transporte', 'Puente viejo en ruinas entre Abismo Key y Mile Zero. Cada mitad tiene su propio salto acrobático.', ['stuntMap', 'mobalyticsStunts'], {chapter:1, related:['saltrock-west', 'saltrock-east']}],
  ['dock-ring-scan', 'collectible', 'Escaneo WAiNK: Dock Ring', vice, 643, 650, 'Escaneos WAiNK', 'Noria sobre el agua al final del puerto deportivo, al este de Downtown. Cuenta para los 31 monumentos de WAiNK.', ['gamespotWaink', 'powerpyxLandmarks'], {chapter:1}],
  ['badger-tower-scan', 'collectible', 'Escaneo WAiNK: Badger R&D Tower', keys, 497, 1004, 'Escaneos WAiNK', 'La gran torre de radio de Key Lento, en Sunset Drive, al sur del puerto deportivo. Se escanea desde la calle.', ['gamespotWaink', 'pushsquareLandmarks'], {chapter:1, related:['vice-city-portal']}],
  ['belpoint-lighthouse-scan', 'collectible', 'Escaneo WAiNK: faro de Belpoint', vice, 159, 677, 'Escaneos WAiNK', 'Faro de la punta sur de Belpoint. Se llega en barco: atraca en el poblado del sur de la isla.', ['gamespotWaink', 'pushsquareLandmarks'], {chapter:1}],
  ['st-lucia-lighthouse-scan', 'collectible', 'Escaneo WAiNK: faro de St. Lucia', east, 677, 287, 'Escaneos WAiNK', 'Faro de la punta norte de Little Hardin Island, la isla barrera que hay frente a Millport.', ['powerpyxLandmarks', 'mobalyticsLandmarks'], {chapter:1}],
  ['thicc-herbie-scan', 'collectible', 'Escaneo WAiNK: Thicc Herbie', keys, 395, 1061, 'Escaneos WAiNK', 'El dirigible está en Maroon Key, pero solo se escanea desde el parque estatal de Abismo Key: ponte en el mirador y apunta hacia Maroon Key.', ['gamespotWaink', 'pushsquareLandmarks'], {chapter:1}],
  ['old-goliath-scan', 'collectible', 'Escaneo WAiNK: Old Goliath', ambrosia, 496, 419, 'Escaneos WAiNK', 'Árbol viejo y enorme de Sycamore Avenue, en el noreste de Ambrosia.', ['gamespotWaink', 'gtabaseWaink'], {chapter:1}],
  ['friends-freedom-scan', 'collectible', 'Escaneo WAiNK: IAA’s Friends of Freedom', vice, 625, 628, 'Escaneos WAiNK', 'Monumento de Catalan Boulevard, en Downtown, la misma avenida del Sahara Arena.', ['gamespotWaink', 'powerpyxLandmarks'], {chapter:1}],
  ['bonanza-giant-scan', 'collectible', 'Escaneo WAiNK: Bonanza Giant', north, 417, 186, 'Escaneos WAiNK', 'Estatua gigante de madera en la colina boscosa del sur de Bonanza, al norte de MacAlister Gold Mine.', ['powerpyxLandmarks', 'game8Waink'], {chapter:1}],
  ['paper-mill-scan', 'collectible', 'Escaneo WAiNK: Lawton Co. Paper Mill', kalaga, 422, 220, 'Escaneos WAiNK', 'Fábrica de papel cerca de Moreau, al sur de MacAlister Gold Mine.', ['powerpyxLandmarks', 'mobalyticsLandmarks'], {chapter:1}],
  ['vice-city-sign-scan', 'collectible', 'Escaneo WAiNK: cartel de Vice City', vice, 455, 625, 'Escaneos WAiNK', 'El gran cartel de los tráileres, junto a la autopista de entrada por el oeste, entre el aeropuerto y Buckskin Swamp. Las guías no coinciden en el punto exacto.', ['gamespotWaink', 'gtabaseWaink'], {chapter:1}],
  ['peewees-balsero', 'collectible', 'Valla de Peewees · Balsero', vice, 478, 592, 'Vallas de Peewees', 'Valla junto a la US-35, al oeste de Balsero. Es una de las 4 del acertijo de Mr Enigma: escanéala y apunta las letras.', ['gamespotPeewees', 'pushsquarePeewees'], {chapter:1, related:['peewees-grayson', 'peewees-belville']}],
  ['peewees-grayson', 'collectible', 'Valla de Peewees · Grayson', kalaga, 350, 272, 'Vallas de Peewees', 'Valla al sureste de Grayson, junto a la carretera. Es otra de las 4 del acertijo de Mr Enigma: escanéala y apunta las letras.', ['pushsquarePeewees', 'mobalyticsPeewees'], {chapter:1, related:['peewees-balsero', 'peewees-belville']}],
  ['peewees-belville', 'collectible', 'Premio de Peewees · Belville', ambrosia, 575, 480, 'Vallas de Peewees', 'En el restaurante Peewees de Belville se recogen la camiseta y la gorra del acertijo de las vallas. Aquí no damos la solución: sale de las letras que apuntes en las vallas.', ['gamerantPeewees', 'pushsquarePeewees'], {chapter:1, related:['peewees-balsero', 'peewees-grayson']}],
  ['rusty-anchor-pool', 'activity', 'Billar en The Rusty Anchor', keys, 493, 987, 'Billar', 'Bar de North Key Lento con rival de billar. No siempre está: si no aparece, vuelve más tarde.', ['powerpyxPool', 'gamerantPool'], {chapter:1, related:['kirk-sign']}],
  ['skeeters-pool', 'activity', 'Billar en Skeeter’s', grass, 490, 836, 'Billar', 'Bar del borde sur de Hamlet con rival de billar. Para el 100 % basta con ganar a 5 de los 7 rivales.', ['powerpyxPool', 'gamerantPool'], {chapter:1}],
  ['zoticos-pool', 'activity', 'Billar en Zotico’s', vice, 500, 600, 'Billar', 'Rival de billar en el borde oeste de Balsero, en el límite occidental de la ciudad.', ['powerpyxPool', 'gamerantPool'], {chapter:1}],
  ['thirsty-wolf-pool', 'activity', 'Billar en The Thirsty Wolf', ambrosia, 569, 473, 'Billar', 'Rival de billar en el bar de Belville, el mismo local de la caja de Thirsty Wolf.', ['powerpyxPool', 'gamerantPool'], {chapter:1, related:['thirsty-wolf-safe', 'monarch-avarus']}],
  ['jacobs-pool', 'activity', 'Billar en Jacob’s Tavern', north, 578, 278, 'Billar', 'Taberna de Millport, al lado del Pay ’n’ Spray, con rival de billar.', ['powerpyxPool', 'gamerantPool'], {chapter:1}],
  ['kowaachobee-pool', 'activity', 'Billar en Kowaachobee Cafe & Bar', grass, 432, 590, 'Billar', 'Café-bar de carretera al sur de Buckskin Swamp con rival de billar.', ['powerpyxPool', 'gtabasePool'], {chapter:1}],
  ['drones-tisha-wocka', 'activity', 'Top Fun Drones · Tisha-Wocka', vice, 488, 603, 'Drones', `Furgoneta con tres contrarrelojes de dron en el patio del mercadillo, en la esquina oeste de Balsero. La entrada cuesta 250 $. ${pendiente}`, ['powerpyxDrones', 'pstDrones']],
  ['drones-marina', 'activity', 'Top Fun Drones · Vice City Marina', vice, 642, 648, 'Drones', `Furgoneta con tres pruebas de dron al final del puerto deportivo de Downtown, junto a la noria Dock Ring. ${pendiente}`, ['powerpyxDrones', 'pstDrones'], {related:['dock-ring-scan']}],
  ['drones-washington', 'activity', 'Top Fun Drones · Washington Island', vice, 726, 508, 'Drones', `Furgoneta con tres pruebas de dron en el aparcamiento de unos edificios de viviendas de Washington Island. ${pendiente}`, ['powerpyxDrones', 'pstDrones']],
  ['drones-dalton', 'activity', 'Top Fun Drones · Dalton Island', vice, 758, 708, 'Drones', `Furgoneta con tres pruebas de dron en el extremo norte de Dalton Island. Se llega en barco, en helicóptero o con el ferri. ${pendiente}`, ['powerpyxDrones', 'pstDrones'], {related:['dalton-ferry']}],
  ['drones-waning', 'activity', 'Top Fun Drones · Waning Sands', east, 646, 407, 'Drones', `Furgoneta con tres pruebas de dron justo al sur de Frontier Adventure Golf. ${pendiente}`, ['powerpyxDrones', 'gamerantDrones'], {related:['frontier-golf']}],
  ['drones-ambrosia', 'activity', 'Top Fun Drones · Ambrosia', ambrosia, 497, 436, 'Drones', `Furgoneta con tres pruebas de dron en el sureste del pueblo, al este del canal pequeño. ${pendiente}`, ['powerpyxDrones', 'pstDrones']],
  ['drones-hamlet', 'activity', 'Top Fun Drones · Hamlet', grass, 506, 824, 'Drones', `Furgoneta con tres pruebas de dron en el lado este de Hamlet. ${pendiente}`, ['powerpyxDrones', 'pstDrones']],
  ['drones-capri', 'activity', 'Top Fun Drones · Capri', vice, 262, 624, 'Drones', `Furgoneta con tres pruebas de dron en la esquina noreste de Capri, al norte de un lago pequeño y junto a la estación. ${pendiente}`, ['powerpyxDrones', 'pstDrones']],
  ['drones-buckskin', 'activity', 'Top Fun Drones · Buckskin Swamp', grass, 428, 582, 'Drones', `Furgoneta con tres pruebas de dron al sur del humedal, junto a la carretera y antes del Kowaachobee. ${pendiente}`, ['powerpyxDrones', 'pstDrones']],
  ['drones-gellhorn', 'activity', 'Top Fun Drones · Port Gellhorn', port, 283, 415, 'Drones', `Furgoneta con tres pruebas de dron en un apartadero del noreste del pueblo, pasado el río. ${pendiente}`, ['powerpyxDrones', 'pstDrones']],
  ['drones-millport', 'activity', 'Top Fun Drones · Millport', north, 581, 286, 'Drones', `Furgoneta con tres pruebas de dron en el sur del pueblo, junto a los silos. ${pendiente}`, ['powerpyxDrones', 'pstDrones']],
  ['grand-majestic-gym', 'activity', 'Grand Majestic Gym', vice, 592, 720, 'Gimnasios', 'Gimnasio de Tequesta. Es el de pago más barato: 250 $.', ['gamerantGyms', 'gamespotGyms'], {chapter:1}],
  ['venus-fitness', 'activity', 'Venus Fitness', vice, 750, 630, 'Gimnasios', 'Gimnasio de pago en el centro de Ocean Beach: 600 $.', ['gamerantGyms', 'gamespotGyms'], {chapter:1}],
  ['zenith-gym', 'activity', 'Zenith', vice, 612, 662, 'Gimnasios', 'Gimnasio de pago en el extremo sur de Downtown: 750 $.', ['gamerantGyms', 'gamespotGyms'], {chapter:1}],
  ['dynamix-fitness', 'activity', 'Dynamix Fitness', vice, 632, 563, 'Gimnasios', 'Gimnasio de pago en Bayside: 600 $.', ['gamerantGyms', 'gamespotGyms'], {chapter:1}],
  ['y-hotel-fitness', 'activity', 'Y Hotel Fitness Club', vice, 757, 528, 'Gimnasios', 'Gimnasio de pago de Washington Beach, cerca de la playa: 1.200 $.', ['gamerantGyms', 'gamespotGyms'], {chapter:1}],
  ['base-sahara-tower', 'collectible', 'Salto BASE: Sahara Tower', vice, 595, 706, 'Saltos BASE', 'Salto desde el helipuerto de una azotea baja de Tequesta Retreat. Hace falta paracaídas, que se compra en Ammu-Nation.', ['gtabaseBase', 'screenrantParachute'], {chapter:1}],
  ['base-tequesta-tides', 'collectible', 'Saltos BASE: Tequesta Tides Hotel & Spa', vice, 590, 718, 'Saltos BASE', 'Tres saltos (sur, oeste y norte) desde el mismo hotel de Tequesta Retreat. Cada uno cuenta por separado.', ['gtabaseBase', 'baseJumps'], {chapter:1}],
  ['base-bluegrass-mast', 'collectible', 'Salto BASE: Bluegrass Antenna Mast', grass, 503, 798, 'Saltos BASE', 'Se salta desde lo alto del mástil de antena de Bluegrass, en la zona de Hamlet.', ['gtabaseBase', 'screenrantParachute'], {chapter:1, related:['antenna-nest']}],
  ['howe-dairy-jump', 'collectible', 'Salto de Howe Dairy', ambrosia, 381, 455, 'Saltos acrobáticos', 'Salto desde el montón de tierra que hay sobre el establo de las vacas de Howe Dairy.', ['mobalyticsStunts', 'stuntMap'], {chapter:1, related:['howe-dairy']}],
  ['fatal-incursion-scan', 'collectible', 'Escultura WAiNK: Fatal Incursion Plaque', keys, 481, 1006, 'Escaneos WAiNK', 'Placa conmemorativa al borde del agua, en la punta suroeste de Key Lento, junto a la Sunbelt Highway.', ['gamerantPlaque', 'mobalyticsSculptures'], {chapter:1}],
  ['grand-turkey-scan', 'collectible', 'Escultura WAiNK: The Grand Turkey of Capri', vice, 240, 646, 'Escaneos WAiNK', 'Pavo gigante de Capri, al noreste del faro de Belpoint y al sureste de la gasolinera LTD.', ['mobalyticsSculptures', 'sportskeedaSculptures'], {chapter:1}],
  ['grassrivers-visitor-center', 'place', 'Grassrivers Visitor Center', keys, 541, 915, 'Servicios', 'Edificio rosa de Old Fort Road, junto a Shoeless Keys. Tiene una estatua WAiNK delante y una carta coleccionable en la azotea: mejor ir en helicóptero.', ['pushsquareSculptures', 'gamespotCards'], {chapter:1}],
  // La tabla la propone como lugar; va en «Secretos» porque es un easter egg sin icono.
  ['self-aware-npc', 'secret', 'Casa del NPC que sabe que vive en un videojuego', ambrosia, 578, 482, 'Easter eggs', 'Easter egg sin marcar en el mapa, en las calles residenciales de Belville: busca una casa crema con valla blanca y dos palmeras. En el garaje hay un tablero de conspiración.', ['dexertoNpc', 'keengamerNpc'], {chapter:1}],
  ['bang-buck-arcade', 'activity', 'Recreativa «Bang For Your Buck» · Bargain World', port, 267, 431, 'Recreativas', 'Máquina recreativa que se puede jugar, delante de la tienda Bargain World de Port Gellhorn.', ['powerpyxArcade', 'gamerantArcade'], {chapter:1}]
];

// Tabla B: filas 1, 5–12, 14–18 y 22–35. Las de los escondites solo dicen dónde
// está cada cosa y cómo cogerla.
const tablaB = [
  ['shirley-errands', 'secret', 'Encargos de Shirley', keys, 495, 998, 'Encargos', 'Shirley, la vecina de Key Lento, te pide una botella de ron de Three Sheets Liquor y después vuelve a llamar con un segundo encargo. Hazlos pronto: si avanzas la historia sin completarlos, se pierden.', ['gamespotMissable', 'pressShirley'], {chapter:1, related:['jason-refugio', 'exotic-animals-front']}],
  ['exotic-animals-front', 'safe', 'Exotic Animals Front («Strange Noises»)', keys, 500, 993, 'Botín escondido', 'En el patio trasero de Three Sheets Liquor, en Key Lento: entra por el callejón de la izquierda y salta la valla. Un loro da la pista del dinero escondido. No hay combinación: se fuerza. Haz antes el ron de Shirley, porque después puedes quedarte sin la tienda.', ['gamesggExotic', 'allthingsExotic'], {chapter:1, related:['shirley-errands']}],
  ['kirk-sign', 'secret', 'Skunk Ape: el cartel de Kirk', keys, 496, 984, 'Encargos', 'En el bar Rusty Anchor de North Key Lento, a la derecha al entrar. Al leer el cartel se guarda el número de Kirk; la cita que marca al llamarle es de noche.', ['gamespotMissable', 'pressKirk'], {chapter:1, related:['rusty-anchor-pool']}],
  ['vice-city-portal', 'secret', 'Portal a la Vice City original', keys, 501, 1000, 'Easter eggs', 'En la torre de radio de Badger R&D, en Key Lento, hay una palanca y un botón: al usarlos suena GTA: Vice City y empieza la cadena de las 12 subestaciones LPL. El inicio está disponible en el capítulo 1; completarla exige recorrer el mapa.', ['dotesportsPortal', 'pressPortal'], {chapter:1, related:['badger-tower-scan']}],
  ['the-vault-radio', 'secret', 'Emisora secreta The Vault', vice, 617, 646, 'Easter eggs', 'Escanea con la app WAiNK del móvil el cartel del club The Vault, en el centro de Vice City. Con un cartel basta para desbloquear la emisora.', ['pcgamerRadio', 'pressVault'], {chapter:1}],
  ['final-flush', 'secret', 'The Final Flush (Dr. Merle)', keys, 592, 884, 'Encargos', 'En el baño de mujeres del único edificio de Corsair Key, en el lado norte, hay un cartel de No Flusher con un código QR. Escanéalo con WAiNK y responde TRUTH; Dr. Merle te cita en Frank’s Waffles, en Tequesta, y allí le das la respuesta de esta ficha. La recompensa es más resistencia máxima.', ['vgcFlush', 'gtabaseFlush'], {code:'00-00-02', codeLabel:'Respuesta'}],
  ['love-fist-shamal', 'vehicle', 'Love Fist Shamal', vice, 498, 690, 'Aeronaves', 'Avión con los colores de Love Fist, la banda de GTA: Vice City, en un hangar del aeropuerto internacional. Comparte hangar con la Youga del grupo.', ['gtabaseShamal', 'dexertoShamal'], {related:['love-fist-youga']}],
  ['love-fist-youga', 'vehicle', 'Love Fist Youga', vice, 497, 688, 'Furgonetas', 'Bravado Youga del 74 de Love Fist, en el mismo hangar del aeropuerto, junto a la pared de armarios rojos. Según una guía, se entra por la puerta lateral y el portón se abre desde dentro.', ['gtabaseYouga', 'allthingsThrowback'], {related:['love-fist-shamal']}],
  ['driveshaft-gauntlet', 'vehicle', 'DriveShaft Gauntlet (el coche de Dom)', kalaga, 342, 254, 'Coches', 'Gauntlet del 69 oxidado, guiño a Fast & Furious. Está en un cobertizo abierto detrás de una casa al noreste del rótulo de Grayson, junto a la vía, y no hay que forzar nada. Para registrarlo en un garaje hace falta llegar al capítulo 2.', ['allthingsDom', 'gtabaseDriveshaft']],
  ['explorers-knife', 'weapon', 'Cuchillo del explorador (Explorer’s Knife)', ambrosia, 390, 503, 'Cuerpo a cuerpo', 'Está en la cueva inundada de Selkie Hole, al oeste de Emerald Springs. Junto a la entrada hay equipo de buceo y una linterna: sigue la cuerda guía. Es un arma cuerpo a cuerpo y solo hay que recogerla. Una de las guías lo da por accesible desde el capítulo 1.', ['dexertoExplorer', 'gtabaseExplorer']],
  ['patriarch-drx', 'weapon', 'The Patriarch DRX', kalaga, 462, 238, undefined, 'Bajo el agua, junto a un coche hundido en el suroeste del embalse de Kalaga; en la orilla hay unas maletas que marcan el sitio. Se puede bucear o vaciar el embalse desde la presa Dawson, que tarda varios días de juego.', ['gamespotReservoir', 'gtabasePatriarch']],
  ['monarch-avarus', 'vehicle', 'Monarch Avarus', ambrosia, 568, 478, 'Motos', 'Chopper único de LCC en el cobertizo del patio trasero del bar The Thirsty Wolf, en Belville. No tiene alarma ni rastreador.', ['dexertoAvarus', 'insiderBiker'], {related:['thirsty-wolf-safe', 'thirsty-wolf-pool']}],
  ['drifter-elegy', 'vehicle', 'Drifter Elegy', port, 258, 530, 'Coches', 'Elegy de los 90 preparado para drift, en el taller de persianas amarillas que hay detrás de la recta de Gellhorn International Raceway. Entra por la puerta pequeña y abre la persiana desde dentro.', ['allthingsElegy', 'dexertoElegy'], {related:['gellhorn-raceway']}],
  ['devils-rope-gauntlet', 'vehicle', 'Devil’s Rope Gauntlet', ambrosia, 490, 432, 'Coches', 'Gauntlet blindado, ruedas incluidas, en Hog Stars Garage, en el centro de Ambrosia, detrás de Big Joe’s Car Wash. No lleva rastreador.', ['gtabaseDevils', 'insiderDevils']],
  ['guardian-es18', 'weapon', 'The Guardian ES18', vice, 579, 636, 'Armas cortas', 'Pistola grabada en plata y oro. Está en un estuche al fondo del almacén norte de Saber Shipping Yard, en Little Cuba: solo hay que recogerla.', ['gtabaseGuardian', 'insiderSaber'], {related:['saber-cuba-safe', 'cherry-bomb-chino']}],
  ['cherry-bomb-chino', 'vehicle', 'Cherry Bomb Chino', vice, 582, 641, 'Coches', 'Chino del 65 aparcado cerca de la verja de salida de Saber Shipping Yard, en Little Cuba. Está abierto, sin rastreador y con la alarma desactivada.', ['dexertoChino', 'gtabaseChino'], {related:['saber-cuba-safe', 'guardian-es18']}],
  ['grx-556', 'weapon', 'GRX 556', vice, 511, 602, 'Rifles', 'Carabina única en un estuche abierto de Leonida Carrier Warehouse, en Balsero. Solo hay que recogerla.', ['dexertoGrx', 'gtabaseGrx'], {related:['carrier-warehouse-safe', 'gunrunner-kamacho']}],
  ['gunrunner-kamacho', 'vehicle', 'Gunrunner Kamacho', vice, 516, 601, 'Coches', 'Pick-up de camuflaje con cabrestante, en el garaje del sector sureste de Leonida Carrier Warehouse, en Balsero. No lleva rastreador.', ['insiderCarrier', 'gamesggKamacho'], {related:['carrier-warehouse-safe', 'grx-556']}],
  ['quarter-mile-es9', 'weapon', 'Quarter Mile ES9', vice, 677, 643, 'Armas cortas', 'Pistola única en Chatfield Storage & Logistics, en Waxman Island, dentro del edificio de la escalera del muelle. Solo hay que recogerla.', ['gtabaseQuarter', 'insiderChatfield'], {related:['chatfield-safe']}],
  ['polilla-negra-vfg1', 'weapon', 'La Polilla Negra VF-G1', grass, 377, 840, 'Rifles', 'Rifle con el silenciador ya puesto, en un estuche negro sobre una mesa junto a una ventana del refugio de Watson Bay. Solo hay que recogerlo.', ['insiderWatson', 'gamesggWatson'], {related:['watson-safehouse', 'black-moth-kamacho']}],
  ['black-moth-kamacho', 'vehicle', 'Black Moth Kamacho', grass, 381, 845, 'Coches', 'Kamacho único de 6 plazas en el garaje que hay bajo el refugio de Watson Bay. No lleva rastreador.', ['allthingsBlackMoth', 'insiderWatson'], {related:['watson-safehouse', 'polilla-negra-vfg1']}],
  ['shark-knife', 'weapon', 'Cuchillo de tiburón (Shark Knife)', north, 462, 148, 'Cuerpo a cuerpo', 'Clavado en el fondo de un barranco submarino, junto a una jaula de tiburones, al norte de las Saint Attaway Islands. Se llega en barco y buceando. Es un arma cuerpo a cuerpo y solo hay que recogerla.', ['dexertoShark', 'gtabaseShark']],
  ['bugstars-burrito', 'vehicle', 'Bugstars Burrito', vice, 258, 645, 'Furgonetas', 'Furgoneta del 98 de la empresa de fumigación Bugstars, la de GTA V. Está en Cassia Street, en el sureste de Capri, delante de una casa con carpa de fumigación. Cuenta para la colección Throwback.', ['gtabaseBugstars', 'dexertoBugstars']],
  ['antenna-nest', 'secret', 'El huevo de Pascua de la antena', grass, 505, 795, 'Easter eggs', 'En lo alto de la antena roja y blanca del sur del condado de Vice-Dale, al norte de Hamlet, hay un nido. Coge un huevo y lánzalo con fuerza para que salte una escena. Desde arriba sale también el salto BASE de la antena.', ['dexertoNest', 'gfinityNest'], {related:['base-bluegrass-mast']}],
  ['ninja-turtles', 'secret', 'Las Tortugas Ninja', north, 556, 242, 'Easter eggs', 'En un desagüe al norte de Millport, junto al lago Tallaloko. Después de las 22:00 aparecen cuatro tortugas, una rata y cajas de pizza.', ['dexertoTmnt', 'viceTmnt']],
  ['cool-dog', 'secret', 'El perro de la moto de agua (Cool Dog)', keys, 485, 950, 'Easter eggs', 'Aléjate de la costa, quédate en el agua sin vehículo y espera a oír ladridos. Una de las guías lo sitúa en Gambit Bay.', ['gameinformerDog', 'dexertoDog']],
  ['dodos-rising', 'secret', 'Protesta de Dodos Rising', vice, 648, 735, 'Encargos', 'Marcador de protesta delante del Vice City Oceanarium; hay otra entrada en el campamento que hay junto al aeropuerto. Al dar tus datos a los manifestantes empieza la serie de Dodos Rising.', ['powerpyxDodos', 'gtabaseDodos'], {related:['oceanarium']}],
  ['kenton-dive-sites', 'secret', 'Pecios de Kenton (Search the Dive Sites)', keys, 492, 1003, 'Encargos', 'Kenton, de la tienda de buceo Island Dreams, en un muelle de Key Lento, manda por mensaje los primeros puntos de buceo durante el capítulo 1. En el mapa salen como cofres morados en el mar.', ['powerpyxKenton', 'gtabaseKenton'], {chapter:1}]
];

export const ampliacion = [...tablaA, ...tablaB].map(([id,type,title,region,x,y,subtype,body,references,options]) => [
  id,type,title,region,x,y,body,references[0],
  {...(subtype ? {subtype} : {}),approx:true,trust:'reported',evidence:references.slice(1),reviewedAt:revisadoEl,...options}
]);

// Correcciones de fichas que ya existían (no se borra ninguna).
const sumar = (texto, fuentes = []) => (entry) => ({
  body:`${entry.body} ${texto}`,
  ...(fuentes.length ? {evidence:[...(entry.evidence ?? []),...fuentes]} : {})
});

export const correcciones = {
  'thirsty-wolf-safe':() => ({
    code:'1982',trust:'reported',reviewedAt:revisadoEl,
    body:'En Belville. Tres guías dan la combinación 1982, el año de fundación que aparece en la bandera oscura cerca de la salida trasera.'
  }),
  'applesauce-bobcat':() => ({code:'360782',reviewedAt:revisadoEl}),
  'key-phoenix':(entry) => ({x:680,y:584,approx:true,...sumar('Puede no aparecer hasta más adelante en la historia.')(entry)}),
  'casa-guardia':() => ({x:575,y:636,approx:true}),
  'jason-refugio':sumar('La casa de Key Lento se cierra al terminar el capítulo 1.'),
  'leaf-links':sumar('Campo de golf de 18 hoyos jugable.',['keengamerGolf']),
  'mount-hailes':sumar('Campo de golf de 18 hoyos jugable.',['keengamerGolf']),
  'sahara-arena':sumar('Se puede escanear con WAiNK.',['gamespotWaink']),
  'fleeca-field':sumar('Su cartel «Let’s Go Manatees» se puede escanear con WAiNK.',['gamespotWaink']),
  'howe-dairy':sumar('Su monumento Big Udder se puede escanear con WAiNK.',['gamespotWaink'])
};
