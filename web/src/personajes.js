// Personajes de GTA VI (investigación F del 14 dic 2026). Se carga bajo demanda.
// Solo datos de ficha: nombre, papel neutro en una frase, región y capítulo en
// que aparece. Nada de escenas ni giros de la historia. Los de capítulo 2 en
// adelante se ocultan con «Sin spoilers» y los marcados +18, con «+18».
// Jason y Lucia nunca llevan foto: tarjeta con iniciales e ilustración propia.
// Las fotos de los demás solo salen del pack de People ya filtrado (medios.js).
export const revisadoPersonajes = '14 dic 2026';

const fuentes = {
  statsPowerpyx: ['PowerPyx · Subir las estadísticas', 'https://www.powerpyx.com/gta-6-how-to-increase-character-stats-health-cardio-focus/'],
  statsGtabase: ['GTABase · Estadísticas de Jason y Lucia', 'https://www.gtabase.com/gta-6/articles/how-to-increase-jason-and-lucia-stats-in-gta-6'],
  statsDexerto: ['Dexerto · Guía de entrenamiento', 'https://www.dexerto.com/wikis/gta-6/workout-guide/'],
  mejorasGtabase: ['GTABase · Mejoras permanentes', 'https://www.gtabase.com/gta-6/articles/all-permanent-stat-boost-missions-in-gta-6'],
  mejorasDexerto: ['Dexerto · Mejoras permanentes', 'https://www.dexerto.com/wikis/gta-6/permanent-stat-upgrades/'],
  personajesGtabase: ['GTABase · Personajes', 'https://www.gtabase.com/gta-6/characters/'],
  rockstar: ['Rockstar Games · Only in Leonida', 'https://www.rockstargames.com/VI/only-in-leonida'],
  cambioPowerpyx: ['PowerPyx · Cambiar de personaje', 'https://www.powerpyx.com/gta-6-how-to-switch-between-playing-as-lucia-jason/'],
  ultimatePowerpyx: ['PowerPyx · Recompensas de la Ultimate Edition', 'https://www.powerpyx.com/gta-6-how-to-get-ultimate-edition-rewards/'],
  armasDexerto: ['Dexerto · Armas', 'https://www.dexerto.com/wikis/gta-6/weapons/'],
  armasGtabase: ['GTABase · Armas', 'https://www.gtabase.com/gta-6/weapons/'],
  clonadorPowerpyx: ['PowerPyx · Clonador de llaves', 'https://www.powerpyx.com/gta-6-how-to-get-key-cloner/']
};
const f = (...keys) => keys.map((key) => fuentes[key]);
const stats = f('statsPowerpyx','statsGtabase','statsDexerto');

// Los dos protagonistas. `resumen` es la presentación de Rockstar, resumida.
export const protagonistas = [
  {id:'jason',nombre:'Jason Duval',iniciales:'JD',color:'#65efda',
    resumen:'Creció rodeado de estafadores, pasó por el Ejército y acabó en los Keys trabajando para contrabandistas locales.',fuentesResumen:f('rockstar','personajesGtabase'),
    armas:['Duval Signature ES9 (Ultimate Edition)','Hawk & Little Morgan propia (Ultimate Edition)'],
    extra:[['Su casa de Key Lento tiene pesas en la terraza desde el capítulo 1.',1,f('statsPowerpyx','statsGtabase'),0],
      ['Tras la primera misión hay una moto Dinka Enduro y un kayak Crest junto a su casa.',1,f('statsPowerpyx'),1]]},
  {id:'lucia',nombre:'Lucia Caminos',iniciales:'LC',color:'#ff8fc4',
    resumen:'Su padre le enseñó a pelear desde pequeña; pasó por la Leonida Penitentiary y salió por suerte.',fuentesResumen:f('rockstar'),
    armas:['Caminos Signature K17 (Ultimate Edition)','Hawk & Little Morgan propia (Ultimate Edition)'],
    extra:[['Cabe por huecos estrechos: algunas armas solo las alcanza ella (Black Eagle Import M306 TMR, Low Point Nipper .38).',2,f('armasGtabase','armasDexerto'),0]]}
];
export const fuentesArmasPropias = f('ultimatePowerpyx','armasDexerto','armasGtabase');

// Tres estadísticas por personaje, de 4 niveles cada una. Rockstar no publica
// el nivel inicial: Jason y Lucia empiezan en niveles distintos.
export const atributos = [
  {id:'fuerza',nombre:'Fuerza',efecto:'Sube la salud máxima',color:'#ff6fae',niveles:4,
    mejora:'Pesas: sentadilla, press de banca, aperturas, peso muerto y kettlebells. Tres ejercicios cuentan como el entrenamiento del día; después, proteína (batido o barrita) y dormir para fijar la mejora.',fuentes:stats},
  {id:'cardio',nombre:'Cardio',efecto:'Sube la resistencia máxima',color:'#72e89e',niveles:4,
    mejora:'Cinta y bici estática del gimnasio (lo más rápido) y saco de boxeo. También cuentan correr, ir en bici, nadar y remar en kayak. Dormir en casa da un empujón temporal.',fuentes:stats},
  {id:'focus',nombre:'Concentración («Focus»)',efecto:'Alarga la cámara lenta al apuntar',color:'#b7a2ff',niveles:4,
    mejora:'Galerías de tiro, golf (putt), billar, baloncesto, pesca y meditación; también ayudar en eventos aleatorios. Repetir el desafío «Market Range Beginner» de Rodgers Ranch (pase de 5 $) es la vía más citada.',fuentes:stats}
];

// Reglas comunes: [título, texto, capítulo, adulto, fuentes, una sola fuente].
export const reglas = [
  ['Dónde se consultan','En el menú «Jason & Lucia» del juego y en la app Fitness del móvil.',1,0,stats,0],
  ['Ventanas de entrenamiento','La fuerza y el cardio solo suben si entrenas dentro de la ventana; si te la saltas muchas veces, bajan de nivel. La concentración no depende de ventanas.',1,0,f('statsGtabase','statsDexerto'),0],
  ['Gimnasios','Hace falta abono en recepción: el Grand Majestic Gym, el más cercano al empezar, cuesta 250 $. Si entrenáis juntos, progresan los dos.',1,0,f('statsGtabase','statsPowerpyx'),0],
  ['Habilidad «Focus»','Ralentiza el tiempo al apuntar y resalta puntos de interés y rutas de huida. La tienen los dos.',1,0,f('statsPowerpyx','statsGtabase'),0],
  ['Inventario compartido','Cada uno lleva a la vista hasta 2 armas cortas y 2 largas; el resto va al maletero o a la taquilla de Ammu-Nation. Lo que se recoge, también las armas únicas, queda en la taquilla para los dos.',1,0,f('personajesGtabase','statsPowerpyx'),0],
  ['Cambiar de personaje','En el capítulo 1 se juega sobre todo con Jason. El cambio libre entre los dos llega en el capítulo 2: mantén derecha en la cruceta + R1/RB.',2,0,f('cambioPowerpyx','personajesGtabase'),0],
  ['Herramientas que se ganan','Clonador de llaves, herramienta de corte para contenedores y pistola para forzar cerraduras.',3,0,f('clonadorPowerpyx','personajesGtabase'),0],
  ['Actores','Jason: Dylan Rourke. Lucia: Manni L. Perez.',1,0,f('personajesGtabase'),1]
];

// Mejoras permanentes: [encargo o actividad, qué sube, capítulo, adulto].
export const mejoras = [
  ['The Final Flush','Resistencia',1,0],
  ['Mushroom Trip (solo el personaje que come)','Resistencia',1,1],
  ['Collect Chemicals for Kyle','Resistencia',2,1],
  ['UFO Abduction','Salud, resistencia y concentración',2,0],
  ['Defeat Satan','Salud',2,0],
  ['Project Rumba','Concentración',3,0],
  ['Puntos de meditación','Concentración',1,0],
  ['Oro en todas las pruebas de Griffin y de Rodgers Ranch (una vez por recinto)','Concentración',1,0]
];
export const fuentesMejoras = f('mejorasGtabase','mejorasDexerto');

// Personajes de la historia principal:
// [id, nombre, papel, región, capítulo, adulto, fuentes, una sola fuente, presentado por Rockstar, persona del pack de fotos]
export const personajes = [
  ["cal-hampton","Cal Hampton","Mejor amigo de Jason; trabaja en el astillero de Brian y es aficionado a las teorías conspirativas.","Leonida Keys",1,0,[["GTABase","https://www.gtabase.com/gta-6/characters/"],["PowerPyx","https://www.powerpyx.com/gta-6-cal-character/"]],0,0,"Cal Hampton"],
  ["brian-heder","Brian Heder","Veterano del contrabando en los Keys; tiene un astillero y alquila casas con su mujer.","Leonida Keys",1,1,[["PowerPyx","https://www.powerpyx.com/gta-6-brian-heder-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["lori-heder","Lori Heder","Mujer de Brian y socia del astillero.","Leonida Keys",1,0,[["PowerPyx","https://www.powerpyx.com/gta-6-lori-heder-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["donnie-carter","Donnie Carter","Piloto que vuela para Brian.","Leonida Keys",1,1,[["PowerPyx","https://www.powerpyx.com/gta-6-donnie-carter-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["arnold","Arnold","Intermediario de Brian desde hace años.","Leonida Keys",1,1,[["PowerPyx","https://www.powerpyx.com/gta-6-arnold-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["kenton-rees","Kenton Rees","Viejo amigo de Brian; da encargos en los Keys.","Leonida Keys",1,0,[["PowerPyx","https://www.powerpyx.com/gta-6-kenton-rees-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["mandy","Mandy","Inquilina de Brian en los Keys.","Leonida Keys",1,0,[["PowerPyx","https://www.powerpyx.com/gta-6-mandy-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["andrew","Andrew","Amigo de Jason; atiende la armería Chuck’s Tackle & Shot de Key Lento.","Leonida Keys",1,0,[["PowerPyx","https://www.powerpyx.com/gta-6-andrew-chucks-gun-shop-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["andy","Andy","Amiga de Lucia en los Keys; camarera.","Leonida Keys",1,0,[["PowerPyx","https://www.powerpyx.com/gta-6-andy-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["mattia-tauro","Mattia Tauro","Italiano adinerado, pareja de Kat.","Leonida Keys",1,0,[["PowerPyx","https://www.powerpyx.com/gta-6-mattia-tauro-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["katerina-kat-rosselli","Katerina «Kat» Rosselli","Antigua compañera de celda de Lucia.","Leonida Keys",1,0,[["PowerPyx","https://www.powerpyx.com/gta-6-kat-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["aldo-mendez","Aldo Méndez","Capitán de policía de Vice City.","Vice City",1,0,[["PowerPyx","https://www.powerpyx.com/gta-6-mendez-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["moses-watkins","Moses Watkins","Mecánico de Port Gellhorn que compra coches robados de gama baja.","Port Gellhorn",2,0,[["PowerPyx","https://www.powerpyx.com/gta-6-moses-watkins-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["dunk-porter","Dunk Porter","Pequeño traficante que vive en una caravana de Port Gellhorn; más tarde, perista.","Port Gellhorn",2,1,[["PowerPyx","https://www.powerpyx.com/gta-6-dunk-porter-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["vicki","Vicki","Vecina del Starlet Motel; trabaja en el club Delights.","Port Gellhorn",2,1,[["PowerPyx","https://www.powerpyx.com/gta-6-vicki-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["frankie-delight","Frankie Delight","Dueño del club Delights de Port Gellhorn.","Port Gellhorn",2,1,[["PowerPyx","https://www.powerpyx.com/gta-6-frankie-delight-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["bret-vogel","Bret Vogel","Antiguo compañero de Jason en el Ejército; lleva el negocio de caza Killtelligence.","Leonida Norte",2,0,[["PowerPyx","https://www.powerpyx.com/gta-6-bret-vogel-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["wyman","Wyman","Mecánico del Starlet Motel; da encargos de coches (Ultimate Edition).","Port Gellhorn",2,0,[["PowerPyx","https://www.powerpyx.com/gta-6-wyman-character/"]],1,0,null],
  ["boobie-ike","Boobie Ike","Leyenda de Vice City con negocios inmobiliarios, un club y un estudio de grabación.","Vice City",3,1,[["PowerPyx","https://www.powerpyx.com/gta-6-boobie-mr-ike-character/"],["Rockstar","https://www.rockstargames.com/VI/only-in-leonida"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,1,null],
  ["dre-quan-priest","Dre’Quan Priest","Amigo de instituto de Jason; dirige Only Raw Records.","Vice City",3,0,[["PowerPyx","https://www.powerpyx.com/gta-6-drequan-character/"],["Rockstar","https://www.rockstargames.com/VI/only-in-leonida"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,1,"DreQuan Priest"],
  ["real-dimez-bae-luxe-y-roxy","Real Dimez (Bae-Luxe y Roxy)","Dúo de rap amigas desde el instituto.","Vice City",3,0,[["PowerPyx","https://www.powerpyx.com/gta-6-bae-luxe-roxy-dimez-characters/"],["Rockstar","https://www.rockstargames.com/VI/only-in-leonida"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,1,"Real Dimez"],
  ["raul-bautista","Raul Bautista","Atracador veterano que dirige una banda en Vice City.","Vice City",3,0,[["PowerPyx","https://www.powerpyx.com/gta-6-raul-character/"],["Rockstar","https://www.rockstargames.com/VI/only-in-leonida"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,1,"Raul Bautista"],
  ["mia-caminos","Mia Caminos","Madre de Lucia.","Grassrivers (Hamlet)",3,0,[["PowerPyx","https://www.powerpyx.com/gta-6-mia-caminos-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["tyrone-russo","Tyrone Russo","Traficante y perista de La Perle.","Vice City",3,1,[["PowerPyx","https://www.powerpyx.com/gta-6-tyrone-russo-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["yasmani-cabrera","Yasmani Cabrera","Dueño de la Vape & Smoke Shop de Little Cuba; da golpes a joyerías.","Vice City",3,0,[["PowerPyx","https://www.powerpyx.com/gta-6-yasmani-cabrera-character/"]],1,0,null],
  ["randy-kozlov","Randy Kozlov","Perista de coches de lujo robados en Vice City.","Vice City",3,0,[["PowerPyx","https://www.powerpyx.com/gta-6-randy-kozlov-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["andrea","Andrea","Miembro de la banda de Raul que se infiltra para preparar los golpes.","Vice City",3,0,[["PowerPyx","https://www.powerpyx.com/gta-6-andrea-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["valentina","Valentina","La «banquera» de la banda de Raul.","Vice City",3,0,[["PowerPyx","https://www.powerpyx.com/gta-6-valentina-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["karim","Karim","Experto técnico de la banda de Raul.","Vice City",3,0,[["PowerPyx","https://www.powerpyx.com/gta-6-karim-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["felipe","Felipe","Miembro de la banda de Raul.","Vice City",3,0,[["PowerPyx","https://www.powerpyx.com/gta-6-felipe-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["nicole-park","Nicole Park","Especialista en seguridad que diseñó las cámaras del Sinfrontera National Bank.","Vice City",3,0,[["PowerPyx","https://www.powerpyx.com/gta-6-nicole-park-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["gil-reynolds","Gil Reynolds","Productor de cine para adultos (Booty Bang) con mansión en Peacock Estates.","Vice City",3,1,[["PowerPyx","https://www.powerpyx.com/gta-6-gil-reynolds-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["benedict-halifax-y-evelyn-andrews","Benedict Halifax y Evelyn Andrews","Anticuarios de Capri.","Vice City (Capri)",3,0,[["PowerPyx","https://www.powerpyx.com/gta-6-benedict-halifax-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["dwnply","DWNPLY","Rapero de Vice City, rival de las Real Dimez.","Vice City",3,0,[["PowerPyx","https://www.powerpyx.com/gta-6-dwnply-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["yago","Yago","Joven piloto de carreras callejeras de Vice City.","Vice City",3,0,[["PowerPyx","https://www.powerpyx.com/gta-6-yago-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["pete-wozniak-pilot-pete","Pete Wozniak («Pilot Pete»)","Piloto veterano con hangar en Sundown Private Airfield.","Costa Este (Waning Sands)",3,0,[["PowerPyx","https://www.powerpyx.com/gta-6-pete-wozniak-pilot-pete-character/"],["Dexerto","https://www.dexerto.com/wikis/gta-6/weapons/"]],0,0,null],
  ["abraham-abe-gonzalez","Abraham «Abe» Gonzalez","Abogado de Vice City al frente de Lucretia Law Group.","Vice City",4,0,[["PowerPyx","https://www.powerpyx.com/gta-6-abraham-gonzalez-abe-gonzalez-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["kordell-grant","Kordell Grant","Culturista que lleva una banda desde el gimnasio Ajax de Vice City.","Vice City",4,0,[["PowerPyx","https://www.powerpyx.com/gta-6-kordell-grant-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["raina-koleva","Raina Koleva","Culturista del gimnasio Ajax, de la banda de Kordell.","Vice City",4,0,[["PowerPyx","https://www.powerpyx.com/gta-6-raina-koleva-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["francisco-cisco-delgado","Francisco «Cisco» Delgado","Culturista del gimnasio Ajax, de la banda de Kordell.","Vice City",4,0,[["PowerPyx","https://www.powerpyx.com/gta-6-francisco-delgado-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["nate-bozer","Nate Bozer","Culturista del gimnasio Ajax, de la banda de Kordell.","Vice City",4,0,[["PowerPyx","https://www.powerpyx.com/gta-6-nate-bozer-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["andres-de-leon","Andrés de León","Estrella de telenovela e imagen de la cadena Megamundo.","Vice City",4,0,[["PowerPyx","https://www.powerpyx.com/gta-6-andres-de-leon-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["cesar-navarro","César Navarro","Presidente de la cadena Megamundo.","Vice City",4,0,[["PowerPyx","https://www.powerpyx.com/gta-6-cesar-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["petra-navarro","Petra Navarro","Directiva de Megamundo y organizadora de su congreso en Vice City.","Vice City",4,0,[["PowerPyx","https://www.powerpyx.com/gta-6-petra-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["giorgio-gallo","Giorgio Gallo","Magnate naviero de Vice City, heredero de Bilgeco.","Vice City",4,0,[["PowerPyx","https://www.powerpyx.com/gta-6-giorgio-gallo-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["eddie-acosta","Eddie Acosta","Aficionado a las criptomonedas que frecuenta el Y Hotel de Ocean Beach.","Vice City",4,0,[["PowerPyx","https://www.powerpyx.com/gta-6-eddie-acosta-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
  ["camila-fuentes","Camila Fuentes","Senadora de Leonida y excantante.","Vice City",4,0,[["PowerPyx","https://www.powerpyx.com/gta-6-camila-fuentes-character/"],["GTABase","https://www.gtabase.com/gta-6/characters/"]],0,0,null],
].map(([id,nombre,rol,region,capitulo,adulto,fuentes,unaFuente,oficial,foto]) => ({id,nombre,rol,region,capitulo,adulto:Boolean(adulto),fuentes,unaFuente:Boolean(unaFuente),oficial:Boolean(oficial),foto}));
