// Generado por scripts/importar-gtavimap.mjs (npm run gtavimap:importar): no lo
// edites a mano. Fichas del Atlas mal colocadas según GTAVIMap (Pablo, 23/12):
// las que coinciden por nombre con un punto de GTAVIMap (trabajo/gtavimap/
// coincidencias.json) con un solo candidato, o que la clasificación enlaza a
// mano («enlace manual»), y a más de 8 unidades pasan a
// la posición de GTAVIMap («Datos: GTAVIMap»). data.js las aplica en ficha(),
// después de las demás correcciones. `lejanasGtavimap`: las corregidas que
// estaban a más de 100 (revisar que el nombre no coincida con otra cosa).
// Con varios candidatos no se mueve nada: van en `dudosasGtavimap`, con las
// de `no_mover` de la clasificación (su texto, con 2 fuentes, nombra otro sitio).
// Lo contrario va en src/datos/gtavimap-fase1.json: cada punto enlazado lleva
// escritos el capítulo, el +18 y el spoiler que hereda de su ficha.
export const correccionesGtavimap = {
  "veh-nugget-boomazoom": {x:655.4,y:574.9}, // Nugget Boomazoom: de (633; 779), a 205,3 unidades
  "veh-princess-jubilee": {x:660.5,y:574}, // Princess Jubilee: de (630; 765), a 193,4 unidades
  "veh-pacific-manchez": {x:339.7,y:584.3}, // Pacific Manchez: de (255; 593), a 85,1 unidades
  "scan-hovercraft-crash": {x:121.3,y:543.8}, // Escaneo WAiNK: Hovercraft Crash: de (205; 542), a 83,7 unidades
  "arma-turnt-nipper-38": {x:223.2,y:687.2}, // Turnt Nipper .38: de (283; 745), a 83,2 unidades
  "base-la-villette": {x:750.1,y:534.7}, // Salto BASE: La Villette: de (755,6; 612), a 77,5 unidades; enlace manual
  "crabshack": {x:415.7,y:879.8}, // Crabshack VF5: de (477; 927), a 77,4 unidades; enlace manual
  "polilla-negra": {x:334.5,y:823.4}, // La Polilla Negra KZ-59: de (290; 768), a 71,1 unidades; enlace manual
  "arma-hellspawn-comshot-12": {x:365.8,y:355.5}, // Hellspawn Comshot 12: de (300; 380), a 70,2 unidades; la coincidencia era la retirada w-hellspawn-comshot
  "veh-broken-oak-bobcat": {x:546.9,y:309.4}, // Broken Oak Bobcat: de (614; 290), a 69,8 unidades
  "drones-gellhorn": {x:322,y:358.5}, // Top Fun Drones · Port Gellhorn: de (283; 415), a 68,7 unidades; enlace manual
  "arma-double-cross-vatra": {x:213.3,y:784}, // Double Cross Vatra: de (278; 768), a 66,6 unidades
  "arma-fib-sm-69": {x:739.7,y:513.9}, // FIB SM-69: de (745; 580), a 66,3 unidades
  "base-high-life": {x:757.2,y:665.1}, // Salto BASE: High Life Hotel: de (752; 600), a 65,3 unidades; enlace manual
  "arma-money-bag-1922": {x:517.6,y:191.7}, // Money Bag 1922: de (457; 212,4), a 64 unidades
  "veh-seafoam-picador": {x:745.9,y:576.3}, // Seafoam Picador: de (760; 637), a 62,3 unidades
  "base-crimson-palms": {x:736.9,y:502.5}, // Salto BASE: Crimson Palms: de (758; 560), a 61,2 unidades; enlace manual
  "arma-deadringer-1922": {x:517.6,y:191.7}, // Deadringer 1922: de (460; 212), a 61,1 unidades
  "veh-chameleon-elegy": {x:728.9,y:580.7}, // Chameleon Elegy: de (756; 635), a 60,7 unidades
  "wreck-etica": {x:457.3,y:1074}, // Pecio: Nuestra Señora de la Ética Laxa: de (510; 1045), a 60,2 unidades; enlace manual
  "arma-petes-kz-59": {x:600,y:396.5}, // Pete's KZ-59: de (655; 375), a 59,1 unidades
  "capri-carcass": {x:198.7,y:675.5}, // Capri Sound Carcass: de (249; 646), a 58,3 unidades; enlace manual
  "arma-vice-city-heathen": {x:739.4,y:568.2}, // Vice City Heathen: de (752; 625), a 58,2 unidades
  "veh-booty-fcr-1000": {x:537,y:703.8}, // Booty FCR 1000: de (484; 681), a 57,7 unidades
  "veh-apocalypse-stallion": {x:492.8,y:216.2}, // Apocalypse Stallion: de (444; 191), a 54,9 unidades
  "veh-atlantic-volatus": {x:533.7,y:665.8}, // Atlantic Volatus: de (487; 693), a 54 unidades
  "veh-queen-bee-paragon": {x:688.1,y:443.5}, // Queen Bee Paragon: de (681; 391), a 53 unidades
  "veh-emancipator-stallion": {x:437.9,y:418.5}, // Emancipator Stallion: de (389; 407,4), a 50,1 unidades
  "arma-drug-mule-kz-59": {x:219.2,y:948}, // Drug Mule KZ-59: de (192; 990), a 50 unidades
  "bobcat-carcass": {x:314.2,y:816}, // Bobcat Key Carcass: de (294; 773), a 47,5 unidades; enlace manual
  "fatal-incursion-scan": {x:448.9,y:1036.6}, // Escultura WAiNK: Fatal Incursion Plaque: de (481; 1006), a 44,3 unidades; enlace manual
  "w-22": {x:385.2,y:899}, // Kingfishers W-22: de (421; 874), a 43,7 unidades; enlace manual
  "veh-searing-zombie-bobber": {x:576.1,y:432.8}, // Searing Zombie Bobber: de (582; 476), a 43,6 unidades
  "pns-watson-bay": {x:357.8,y:842.2}, // Pay ’n’ Spray · Watson Bay: de (337; 805), a 42,6 unidades
  "veh-beer-nuts-yosemite": {x:283.3,y:389.3}, // Beer Nuts Yosemite: de (271; 430), a 42,5 unidades
  "veh-jackals-caracara": {x:275.2,y:657.5}, // Jackals Caracara: de (247,1; 626,6), a 41,8 unidades
  "veh-gator-shack-bison": {x:323.5,y:726.6}, // Gator Shack Bison: de (365; 726), a 41,5 unidades
  "arma-mahi-nipper-38": {x:520.7,y:961.8}, // Mahi Nipper .38: de (494; 992,4), a 40,6 unidades
  "w-cold-war-556": {x:314.7,y:735.2}, // Cold War 556: de (354; 745), a 40,5 unidades
  "lyle-38": {x:413.9,y:172.8}, // Lyle’s H&L .38: de (453; 183), a 40,4 unidades; enlace manual
  "scan-dead-sharks": {x:407.1,y:922.9}, // Escaneo WAiNK: Dead Sharks: de (413; 884), a 39,3 unidades
  "arma-iaa-sms-01": {x:728.5,y:496.9}, // IAA SMS-01: de (752; 528,4), a 39,3 unidades
  "base-tequesta-west": {x:614.8,y:691.9}, // Salto BASE: Tequesta Tides Hotel & Spa West: de (586; 718), a 38,9 unidades; enlace manual
  "veh-getaway-grouse": {x:487.8,y:396.8}, // Getaway Grouse: de (481; 435), a 38,8 unidades
  "love-fist-shamal": {x:500.9,y:651.4}, // Love Fist Shamal: de (498; 690), a 38,7 unidades; enlace manual
  "veh-gold-scarab-windsor": {x:684.5,y:435.5}, // Gold Scarab Windsor: de (682; 397), a 38,6 unidades
  "arma-cpd-moreland-850": {x:262.4,y:600.7}, // CPD Moreland 850: de (246; 635,4), a 38,4 unidades
  "w-brainwasher-1922": {x:315.9,y:735.1}, // Brainwasher 1922: de (352; 748), a 38,3 unidades
  "swamp-bait": {x:438.9,y:879}, // Swamp Bait Akulus: de (477; 883), a 38,3 unidades; enlace manual
  "veh-pharaoh-sanchez": {x:206.8,y:473.3}, // Pharaoh Sanchez: de (234; 447), a 37,8 unidades
  "nipper": {x:325.1,y:1029.2}, // Assassin Nipper .38: de (299; 1002), a 37,7 unidades; enlace manual
  "veh-jackals-sanchez": {x:619.9,y:360}, // Jackals Sanchez: de (641; 391), a 37,5 unidades
  "base-tequesta-north": {x:618.8,y:691}, // Salto BASE: Tequesta Tides Hotel & Spa North: de (589; 713,4), a 37,3 unidades; enlace manual
  "veh-donk-boomazoom": {x:678.4,y:426.7}, // Donk Boomazoom: de (673; 390), a 37,1 unidades
  "arma-marabunta-grande-type-9": {x:566.3,y:240.2}, // Marabunta Grande Type 9: de (552; 206), a 37,1 unidades
  "scan-unidentified-animal-pen-uap": {x:362.5,y:810.6}, // Escaneo WAiNK: Unidentified Animal Pen (UAP): de (345; 778), a 37 unidades
  "black-eagle-m306": {x:493.3,y:567.9}, // Black Eagle Import M306 TMR: de (513; 599), a 36,8 unidades; enlace manual
  "arma-candy-suxxx-bat": {x:583.1,y:798.3}, // Candy Suxxx Bat: de (588; 762), a 36,6 unidades
  "love-fist-youga": {x:501.5,y:651.8}, // Love Fist Youga: de (497; 688), a 36,5 unidades; enlace manual
  "veh-love-buggy-outlaw": {x:283.3,y:389.8}, // Love Buggy Outlaw: de (274; 425), a 36,4 unidades
  "arma-internal-affairs-ff-sr": {x:735.5,y:501.1}, // Internal Affairs FF-SR: de (754; 532,4), a 36,4 unidades
  "drones-waning": {x:626.9,y:437.9}, // Top Fun Drones · Waning Sands: de (646; 407), a 36,3 unidades; enlace manual
  "veh-lowrider-caddy": {x:678.4,y:427.2}, // Lowrider Caddy: de (664; 394), a 36,2 unidades
  "base-eternity": {x:575.2,y:726}, // Salto BASE: Eternity Apartments: de (600; 752), a 35,9 unidades; enlace manual
  "scan-wetman-bay-carcass": {x:383,y:908.7}, // Escaneo WAiNK: Wetman Bay Carcass: de (379; 873), a 35,9 unidades
  "arma-black-eagle-import-kalinga": {x:494,y:566.8}, // Black Eagle Import Kalinga .50: de (511; 597,4), a 35 unidades
  "veh-driveshaft-banshee": {x:474.9,y:847.4}, // Driveshaft Banshee: de (481; 813), a 34,9 unidades
  "veh-flamingo-bobcat": {x:188.1,y:677.8}, // Flamingo Bobcat: de (154; 671,4), a 34,7 unidades
  "king-gator-golf": {x:421.2,y:605.9}, // King Gator Adventure Golf: de (428; 572), a 34,6 unidades; enlace manual
  "base-tequesta-tides": {x:615.5,y:695.2}, // Saltos BASE: Tequesta Tides Hotel & Spa: de (590; 718), a 34,2 unidades; enlace manual
  "patriarch-drx": {x:475.2,y:269.5}, // The Patriarch DRX: de (462; 238), a 34,2 unidades; enlace manual
  "veh-thicc-esskey": {x:545.2,y:746.7}, // Thicc Esskey: de (550; 780,4), a 34 unidades
  "scan-riquezas-keys-radome": {x:180.1,y:1034.1}, // Escaneo WAiNK: Riquezas Keys Radome: de (205; 1011), a 34 unidades
  "wreck-noche": {x:492.3,y:1054.4}, // Pecio: Nuestra Señora de la Noche: de (467; 1077), a 33,9 unidades; enlace manual
  "arma-nite-raptor-k17": {x:496,y:567.7}, // Nite Raptor K17: de (514,1; 596,2), a 33,8 unidades
  "veh-soaring-phoenix": {x:356,y:821.1}, // Soaring Phoenix: de (376; 848), a 33,5 unidades
  "arma-ejs-k17": {x:369.8,y:365.9}, // EJ's K17: de (338; 355,4), a 33,5 unidades
  "veh-driveshaft-marshall": {x:279.6,y:397.5}, // Driveshaft Marshall: de (256; 421), a 33,3 unidades
  "arma-guardia-brothers-vf5": {x:554.8,y:612.1}, // Guardia Brothers VF5: de (524; 600), a 33,1 unidades
  "grand-turkey-scan": {x:263.5,y:623.6}, // Escultura WAiNK: The Grand Turkey of Capri: de (240; 646), a 32,5 unidades; enlace manual
  "scrapper": {x:250.9,y:419}, // Scrapper VF5C: de (228; 442), a 32,5 unidades; enlace manual
  "veh-mud-crasher-rancher": {x:277.5,y:393.8}, // Mud Crasher Rancher: de (268,1; 424,6), a 32,2 unidades
  "veh-big-shot-baller-std": {x:739.7,y:519.8}, // Big Shot Baller-STD: de (763; 542), a 32,2 unidades
  "laird-350": {x:470.2,y:880.4}, // Kingfishers Laird 350: de (442; 865), a 32,1 unidades; enlace manual
  "arma-redneck-w-22": {x:424.2,y:220.7}, // Redneck W-22: de (452; 205), a 31,9 unidades
  "arma-tallaloko-knife": {x:536.2,y:245.6}, // Tallaloko Knife: de (515; 222), a 31,7 unidades
  "quarter-mile-es9": {x:650.4,y:625.8}, // Quarter Mile ES9: de (677; 643), a 31,7 unidades; enlace manual
  "arma-marabunta-grande-hobo": {x:499.8,y:852.3}, // Marabunta Grande Hobo: de (485; 824,4), a 31,6 unidades
  "veh-venomous-marshall": {x:462.6,y:844.9}, // Venomous Marshall: de (482; 820), a 31,6 unidades; enlace manual
  "arma-nitepower-az1200": {x:495.6,y:567.7}, // Nitepower AZ1200: de (512,1; 594,6), a 31,6 unidades
  "base-piker": {x:615.1,y:673.3}, // Salto BASE: Piker Financial Center: de (618; 642), a 31,4 unidades; enlace manual
  "arma-hostile-super400": {x:359.1,y:792}, // Hostile Super400: de (380; 815), a 31,1 unidades
  "veh-buttermilk-comet-retro": {x:217.2,y:625.3}, // Buttermilk Comet Retro: de (248; 629,4), a 31,1 unidades
  "arma-final-chapter-kvga-12": {x:470.7,y:419.3}, // Final Chapter KVGA-12: de (500; 410), a 30,7 unidades
  "veh-pink-gin-tulip": {x:570.8,y:577.4}, // Pink Gin Tulip: de (597,4; 562,1), a 30,7 unidades
  "scan-noflusher-homestead": {x:367.6,y:888}, // Escaneo WAiNK: NoFlusher Homestead: de (362; 858), a 30,5 unidades
  "pns-ambrosia": {x:489,y:417.2}, // Pay ’n’ Spray · Ambrosia: de (513; 436), a 30,5 unidades
  "veh-purple-drank-emerus": {x:649.2,y:625.1}, // Purple Drank Emerus: de (678; 635), a 30,5 unidades
  "arma-nightmare-kz-59": {x:301.6,y:387.2}, // Nightmare KZ-59: de (282; 410,4), a 30,4 unidades
  "garage-mcclane": {x:508.8,y:841.5}, // McClane Garage: de (533,4; 824,1), a 30,1 unidades
  "veh-mojito-tempesta": {x:622.9,y:715.2}, // Mojito Tempesta: de (598; 732), a 30 unidades
  "garage-wyatt": {x:490,y:416.1}, // Wyatt Motors: de (514,6; 433), a 29,8 unidades
  "arma-brians-1922": {x:509.7,y:841.6}, // Brian's 1922: de (487; 822,4), a 29,7 unidades
  "veh-anarchist-dominator": {x:618,y:556.5}, // Anarchist Dominator: de (617,1; 586,2), a 29,7 unidades
  "veh-seaspray-emerus": {x:217.6,y:611.7}, // Seaspray Emerus: de (237,2; 633,9), a 29,6 unidades
  "veh-azalea-street-blazer": {x:393.8,y:821.1}, // Azalea Street Blazer: de (376; 844,4), a 29,3 unidades
  "w-island-poacher": {x:497.8,y:124.7}, // Island Poacher FF-50: de (505; 153), a 29,2 unidades
  "veh-trippin-picador": {x:348,y:412.7}, // Trippin’ Picador: de (377; 416), a 29,2 unidades
  "arma-twins-laird-350": {x:493.6,y:258.8}, // Twin's Laird 350: de (505; 232), a 29,1 unidades
  "drones-buckskin": {x:401.4,y:593.5}, // Top Fun Drones · Buckskin Swamp: de (428; 582), a 29 unidades; enlace manual
  "veh-pink-sunset-baller": {x:575.2,y:495.5}, // Pink Sunset Baller: de (584; 468), a 28,9 unidades
  "veh-dot-matrix-dibnah": {x:668.4,y:561.3}, // Dot Matrix Dibnah: de (680,8; 587,1), a 28,6 unidades
  "veh-hornet-growler": {x:737.6,y:659.5}, // Hornet Growler: de (746; 632,4), a 28,4 unidades
  "veh-blue-silk-walton": {x:555.4,y:575.5}, // Blue Silk Walton: de (579; 591), a 28,2 unidades
  "veh-will-o-the-wisp-airboat": {x:426.2,y:534.6}, // Will O’ The Wisp Airboat: de (429; 562,4), a 27,9 unidades
  "veh-gold-rush-tempesta": {x:758.5,y:599.7}, // Gold Rush Tempesta: de (757,1; 627,2), a 27,5 unidades; enlace manual
  "scan-desert-island-piano": {x:421.7,y:961.1}, // Escaneo WAiNK: Desert Island Piano: de (433; 936), a 27,5 unidades
  "veh-erotic-journey": {x:408.2,y:820}, // Erotic Journey: de (383; 831), a 27,5 unidades; enlace manual
  "veh-lowrider-boomazoom": {x:675.2,y:421.1}, // Lowrider Boomazoom: de (679; 394), a 27,4 unidades
  "veh-narcos-cavalcade": {x:633.2,y:619.8}, // Narcos Cavalcade: de (613; 638), a 27,2 unidades
  "drifter-elegy": {x:257.4,y:503.1}, // Drifter Elegy: de (258; 530), a 26,9 unidades; enlace manual
  "polilla-negra-vfg1": {x:381.4,y:813.5}, // La Polilla Negra VF-G1: de (377; 840), a 26,9 unidades; enlace manual
  "couch-potato": {x:273.5,y:436.3}, // Couch Potato Mustang .357: de (298; 447), a 26,7 unidades; enlace manual
  "garage-paradise": {x:414.9,y:817.5}, // Paradise Garage: de (414; 791), a 26,5 unidades
  "base-valdemar": {x:579.8,y:662.4}, // Salto BASE: Valdemar on the River: de (604; 652), a 26,3 unidades; enlace manual
  "arma-basher-gorse-425": {x:280,y:454.3}, // Basher Gorse 425: de (264,9; 432,8), a 26,3 unidades
  "veh-peppermint-stanier": {x:581.7,y:575}, // Peppermint Stanier: de (604; 562), a 25,8 unidades
  "garage-persistence": {x:545.7,y:495.9}, // Persistence Road Garage: de (565; 513), a 25,8 unidades
  "drones-ambrosia": {x:490.2,y:460.8}, // Top Fun Drones · Ambrosia: de (497; 436), a 25,7 unidades; enlace manual
  "base-heath-bank": {x:598.1,y:670.4}, // Salto BASE: Heath Bank: de (611; 648,4), a 25,5 unidades; enlace manual
  "arma-the-silver-1922": {x:510.4,y:840.2}, // The Silver 1922: de (489; 826,4), a 25,5 unidades
  "arma-soldiers-combat-knife": {x:262.7,y:743.1}, // Soldier's Combat Knife: de (285; 755), a 25,3 unidades
  "garage-store-n-bolt": {x:476.4,y:405.7}, // Store n’ Bolt: de (499; 417), a 25,3 unidades
  "scan-bobcat-key-experimental-home": {x:270.2,y:783.8}, // Escaneo WAiNK: Bobcat Key Experimental Home: de (256; 763), a 25,2 unidades
  "veh-ocean-pearl-cb69": {x:609.8,y:712.1}, // Ocean Pearl CB69: de (585; 715), a 25 unidades
  "dino-golf": {x:385.2,y:427.7}, // Dino Golf Challenge: de (395; 405), a 24,7 unidades; enlace manual
  "veh-booty-bang-cavalcade": {x:584.7,y:798.9}, // Booty Bang Cavalcade: de (574; 777), a 24,4 unidades
  "scan-abismo-key-carcass": {x:387.1,y:1069.9}, // Escaneo WAiNK: Abismo Key Carcass: de (411; 1066), a 24,2 unidades
  "veh-dragon-gate-furia": {x:759.6,y:556.2}, // Dragon Gate Furia: de (749; 535), a 23,7 unidades
  "veh-glacier-erode": {x:277.7,y:424.5}, // Glacier Erode: de (255,1; 431,6), a 23,7 unidades
  "shark-knife": {x:457.8,y:124.9}, // Cuchillo de tiburón (Shark Knife): de (462; 148), a 23,5 unidades; enlace manual
  "veh-final-chapter-avarus": {x:490.2,y:400.7}, // Final Chapter Avarus: de (483; 423), a 23,4 unidades
  "base-arcadia-south": {x:607.1,y:641.5}, // Salto BASE: Arcadia Towers South: de (620; 622), a 23,4 unidades; enlace manual
  "veh-shining-sea-squalo": {x:267.5,y:396.9}, // Shining Sea Squalo: de (275; 419), a 23,3 unidades
  "scan-goose-key-carcass": {x:264.1,y:977.1}, // Escaneo WAiNK: Goose Key Carcass: de (267; 954), a 23,3 unidades
  "veh-ghosts-exposed-parkland": {x:262.1,y:643.8}, // Ghosts Exposed Parkland: de (241; 634), a 23,3 unidades
  "base-arcadia-east": {x:611.5,y:639.6}, // Salto BASE: Arcadia Towers East: de (624; 620), a 23,2 unidades; enlace manual
  "pns-southwind": {x:274.8,y:1004.4}, // Pay ’n’ Spray · Southwind: de (281; 982), a 23,2 unidades
  "arma-sand-storm-es9": {x:510.4,y:840}, // Sand Storm ES9: de (492; 826), a 23,1 unidades
  "veh-blazing-mallard": {x:304.8,y:784.4}, // Blazing Mallard: de (294; 764), a 23,1 unidades
  "friends-freedom-scan": {x:622.3,y:650.9}, // Escaneo WAiNK: IAA’s Friends of Freedom: de (625; 628), a 23,1 unidades; enlace manual
  "veh-big-game-airboat": {x:454,y:560.3}, // Big Game Airboat: de (432; 567), a 23 unidades
  "veh-nightlight-schafter": {x:579.3,y:622.4}, // Nightlight Schafter: de (589; 643), a 22,8 unidades
  "scan-beach-party-site": {x:305.5,y:997.9}, // Escaneo WAiNK: Beach Party Site: de (314; 977), a 22,6 unidades
  "drones-millport": {x:601.6,y:294.6}, // Top Fun Drones · Millport: de (581; 286), a 22,3 unidades; enlace manual
  "veh-teniente-manana": {x:500.9,y:840.6}, // Teniente Manana: de (495,3; 819), a 22,3 unidades
  "arma-eris-fresh-dsg": {x:546.5,y:750}, // Eris Fresh DSG: de (548; 772), a 22,1 unidades
  "arma-low-point-nipper-38": {x:568.5,y:621}, // Low Point Nipper .38: de (582,4; 638,1), a 22 unidades
  "arma-marabunta-grande-kz-59": {x:500.7,y:837.4}, // Marabunta Grande KZ-59: de (489,2; 818,9), a 21,8 unidades
  "base-civic-center": {x:591,y:642.6}, // Salto BASE: Vice Civic Center: de (610; 632), a 21,8 unidades; enlace manual
  "veh-emerald-zombie-bobber": {x:319.3,y:260.7}, // Emerald Zombie Bobber: de (341; 260), a 21,7 unidades
  "scan-fingerpost": {x:301.6,y:1002}, // Escaneo WAiNK: Fingerpost: de (310; 982), a 21,7 unidades
  "arma-cursed-knife": {x:695.1,y:284.8}, // Cursed Knife: de (682; 302), a 21,6 unidades
  "arma-stoner-k17-mcd": {x:482.9,y:388.9}, // Stoner K17 MCD: de (485; 410,4), a 21,6 unidades
  "scan-derelict-spy-vessel": {x:325.1,y:1029.3}, // Escaneo WAiNK: Derelict Spy Vessel: de (344; 1019), a 21,5 unidades
  "veh-oxygen-zombie-bobber": {x:734.5,y:538.9}, // Oxygen Zombie Bobber: de (749; 523), a 21,5 unidades
  "arma-gutterball-moreland-850": {x:278.4,y:462}, // Gutterball Moreland 850: de (265; 445,4), a 21,3 unidades
  "waning-motocross": {x:618.8,y:358.8}, // Motocross de Waning Sands: de (640; 360), a 21,2 unidades; enlace manual
  "arma-conspiracist-type-9": {x:506.4,y:579.3}, // Conspiracist Type 9: de (508; 600,4), a 21,2 unidades
  "pns-waning-sands": {x:661.9,y:431.8}, // Pay ’n’ Spray · Waning Sands: de (680; 421), a 21,1 unidades
  "scan-vibrant-pond": {x:448.2,y:941.5}, // Escaneo WAiNK: Vibrant Pond: de (456; 922), a 21 unidades
  "veh-sweet-land-caddy": {x:511.6,y:428.6}, // Sweet Land Caddy: de (491,1; 424,2), a 21 unidades
  "pns-ocean-beach": {x:748.6,y:593.8}, // Pay ’n’ Spray · Ocean Beach: de (754; 614), a 20,9 unidades
  "veh-seashell-boomazoom": {x:661.5,y:624.1}, // Seashell Boomazoom: de (676; 639), a 20,8 unidades
  "arma-kolt-associates-vatra": {x:271.1,y:443.5}, // Kolt & Associates Vatra: de (262; 425), a 20,6 unidades
  "arma-woodhatch-longshot": {x:256.1,y:651.9}, // Woodhatch Longshot: de (252; 632), a 20,3 unidades
  "veh-swampy-sals-caddy": {x:452.9,y:566.9}, // Swampy Sal’s Caddy: de (433; 571), a 20,3 unidades
  "tatmag-backyard-wrestler-belt-luchadora": {x:481.9,y:837.3}, // Revista de tatuaje: Backyard Wrestler Belt & Luchadora: de (497; 824), a 20,1 unidades; enlace manual
  "base-archipelago": {x:615.9,y:581.7}, // Salto BASE: Archipelago Apartments North: de (632; 570), a 19,9 unidades; enlace manual
  "veh-trash-rebel": {x:467.4,y:416}, // Trash Rebel: de (483,2; 427,9), a 19,8 unidades
  "base-bluegrass-mast": {x:497.2,y:779.1}, // Salto BASE: Bluegrass Antenna Mast: de (503; 798), a 19,8 unidades; enlace manual
  "veh-darkling-dominator": {x:255.2,y:512}, // Darkling Dominator: de (269; 526), a 19,7 unidades
  "veh-dragonfly-volatus": {x:616.5,y:659.7}, // Dragonfly Volatus: de (606; 643,4), a 19,4 unidades
  "veh-lipgloss-vitello": {x:597.6,y:596.5}, // Lipgloss Vitello: de (615; 588), a 19,4 unidades
  "arma-zodiac-nipper-38": {x:748,y:611.6}, // Zodiac Nipper .38: de (755; 629,6), a 19,3 unidades
  "veh-charred-toros": {x:599.4,y:548.6}, // Charred Toros: de (592; 566,4), a 19,3 unidades
  "veh-driveshaft-youga": {x:584.8,y:282.2}, // Driveshaft Youga: de (567; 275), a 19,2 unidades
  "base-maven": {x:613.8,y:614.4}, // Salto BASE: Maven Residences: de (626; 600), a 18,9 unidades; enlace manual
  "arma-marthas-1922": {x:439.7,y:181.1}, // Martha's 1922: de (448; 198), a 18,8 unidades
  "veh-dantes-vitello": {x:678.2,y:624.9}, // Dante’s Vitello: de (681; 606,4), a 18,7 unidades
  "pns-hamlet": {x:474,y:842.4}, // Pay ’n’ Spray · Hamlet: de (488; 830), a 18,7 unidades
  "arma-brontasaurus-bat": {x:388.4,y:423.6}, // Buntosaurus Bat: de (392; 405,4), a 18,6 unidades
  "arma-copperheads-w-14": {x:589.8,y:252.5}, // Copperheads W-14: de (585; 270), a 18,1 unidades
  "arma-pocketblast-dsg": {x:510.6,y:575.1}, // Pocketblast DSG: de (515,1; 592,6), a 18,1 unidades
  "mount-hailes": {x:578.5,y:345.3}, // Mount Hailes Country Club: de (582; 328), a 17,7 unidades; enlace manual
  "veh-verdant-buccaneer": {x:564.5,y:240.2}, // Verdant Buccaneer: de (581; 234), a 17,6 unidades
  "arma-throttler-verro": {x:575.7,y:432.2}, // Throttler Verro: de (560; 440), a 17,5 unidades
  "veh-beer-buggy-bandito": {x:207.7,y:450.2}, // Beer Buggy Bandito: de (225; 453), a 17,5 unidades
  "kalaga-bike": {x:455.1,y:279.6}, // Contrarreloj en bici de Mount Kalaga: de (442; 268), a 17,5 unidades; enlace manual
  "kingfishers-akulus": {x:443.3,y:903.5}, // Kingfishers Akulus: de (449; 887), a 17,5 unidades; enlace manual
  "veh-smuggler-caracara": {x:268,y:401.6}, // Smuggler Caracara: de (269; 419), a 17,4 unidades
  "guardian-es18": {x:561.6,y:635.7}, // The Guardian ES18: de (579; 636), a 17,4 unidades; enlace manual
  "pns-waxman-island": {x:650.8,y:629.6}, // Pay ’n’ Spray · Waxman Island: de (666; 638), a 17,4 unidades
  "club-nine1nine": {x:605.1,y:619.1}, // NINE1NINE: de (595; 605), a 17,3 unidades
  "veh-emilios-lectro": {x:580.2,y:605.2}, // Emilio’s Lectro: de (563; 603), a 17,3 unidades
  "scan-buckskin-swamp-totem": {x:406.1,y:579.8}, // Escultura WAiNK: Buckskin Swamp Totem: de (413; 564), a 17,2 unidades
  "drones-dalton": {x:745.1,y:696.7}, // Top Fun Drones · Dalton Island: de (758; 708), a 17,1 unidades; enlace manual
  "scan-blanco-memorial": {x:689,y:593}, // Escultura WAiNK: Blanco Memorial: de (702; 604), a 17 unidades
  "wreck-lujuriosa": {x:484.1,y:1039.9}, // Pecio: Nuestra Señora Lujuriosa: de (499; 1032), a 16,9 unidades; enlace manual
  "veh-sunrise-emperor": {x:627.3,y:545}, // Sunrise Emperor: de (637,6; 532), a 16,6 unidades
  "garage-shore-court": {x:755.4,y:596.9}, // Shore Court Garage: de (762; 612), a 16,5 unidades
  "veh-partytime-caddy": {x:268.1,y:441.2}, // Partytime Caddy: de (271; 425), a 16,5 unidades
  "arma-moneymaker-w-10": {x:576.2,y:714.3}, // Moneymaker W-10: de (592; 710), a 16,4 unidades
  "veh-kinetic-dominator": {x:575.6,y:589.7}, // Kinetic Dominator: de (577; 606), a 16,4 unidades
  "veh-diy-chavos": {x:596,y:562.9}, // DIY Chavos: de (586; 550), a 16,3 unidades
  "veh-bareback-cypher": {x:596.6,y:580.7}, // Bareback Cypher: de (602; 596), a 16,2 unidades
  "veh-acid-youga": {x:255.3,y:598.7}, // Acid Youga: de (271; 596), a 15,9 unidades
  "gellhorn-raceway": {x:256.6,y:537.3}, // Gellhorn Raceway: de (263; 523), a 15,7 unidades; enlace manual
  "arma-final-chapter-shortstraw": {x:484.2,y:414.9}, // Final Chapter Shortstraw: de (483; 430,4), a 15,5 unidades
  "scan-pixel-fountain": {x:600.3,y:695.7}, // Escultura WAiNK: Pixel Fountain: de (607; 682), a 15,3 unidades
  "veh-bloodless-jugular": {x:563.5,y:472.4}, // Bloodless Jugular: de (574,4; 483), a 15,2 unidades
  "drones-hamlet": {x:515.2,y:835.9}, // Top Fun Drones · Hamlet: de (506; 824), a 15 unidades; enlace manual
  "badger-tower-scan": {x:491.7,y:990}, // Escaneo WAiNK: Badger R&D Tower: de (497; 1004), a 15 unidades; enlace manual
  "scan-belville-topiary": {x:580.1,y:496}, // Escaneo WAiNK: Belville Topiary: de (595; 497), a 14,9 unidades
  "arma-rauls-1922": {x:624.4,y:550.7}, // Raul's 1922: de (633,2; 538,9), a 14,7 unidades
  "garage-diablo": {x:565.3,y:667.7}, // Diablo Roofing: de (565; 653), a 14,7 unidades
  "arma-unpacked-comshot-12": {x:480,y:1002}, // Unpacked Comshot 12: de (488; 990), a 14,4 unidades
  "boone-speedway": {x:464.8,y:838.8}, // Boone Speedway: de (479; 840), a 14,3 unidades; enlace manual
  "veh-andrew-nodes-thrax": {x:690.3,y:621.7}, // Andrew Node’s Thrax: de (681; 611), a 14,2 unidades
  "scan-sky-ride": {x:403.8,y:496.2}, // Escaneo WAiNK: Sky Ride: de (416; 489), a 14,2 unidades
  "mod-wasteland": {x:282.6,y:404.8}, // Wasteland Off-Road: de (274; 416), a 14,1 unidades
  "arma-cruel-huntsmans-sm-69": {x:438.9,y:879}, // Cruel Huntsman's SM-69: de (453; 878,4), a 14,1 unidades
  "pns-downtown": {x:607,y:660.5}, // Pay ’n’ Spray · Downtown: de (615; 649), a 14 unidades
  "veh-rocket-slamvan": {x:380.9,y:830}, // Rocket Slamvan: de (392; 838), a 13,7 unidades
  "veh-punk-putter-caddy": {x:577.3,y:340.6}, // Punk Putter Caddy: de (587; 331), a 13,6 unidades
  "cockroach-556": {x:589.1,y:699.7}, // Cockroach Xtreme 556: de (592; 713), a 13,6 unidades; enlace manual
  "veh-millionaire-bmx": {x:569.3,y:620.5}, // Millionaire BMX: de (571; 634), a 13,6 unidades
  "veh-old-glory-caracara": {x:485.2,y:417.9}, // Old Glory Caracara: de (494; 428), a 13,4 unidades
  "wonder-whale": {x:475.1,y:1012.6}, // The Wonder Whale: de (488; 1009), a 13,4 unidades; enlace manual
  "pns-key-lento": {x:500.5,y:990.4}, // Pay ’n’ Spray · Key Lento: de (507; 1002), a 13,3 unidades
  "veh-celebration-caddy": {x:587.2,y:335.6}, // Celebration Caddy: de (574; 335), a 13,2 unidades
  "scan-princess-robot-bubblegum-statue": {x:757.5,y:556.9}, // Escultura WAiNK: Princess Robot Bubblegum Statue: de (763; 545), a 13,1 unidades
  "wreck-ocio": {x:615.1,y:947.1}, // Pecio: Nuestra Señora del Ocio: de (617; 960), a 13 unidades; enlace manual
  "veh-silver-bullet-mallard": {x:230.3,y:447.6}, // Silver Bullet Mallard: de (238; 458), a 12,9 unidades
  "paper-mill-scan": {x:410,y:224.5}, // Escaneo WAiNK: Lawton Co. Paper Mill: de (422; 220), a 12,8 unidades; enlace manual
  "scan-leonida-snow": {x:621.8,y:668.2}, // Escultura WAiNK: Leonida Snow: de (628; 657), a 12,8 unidades
  "arma-san4san-k17": {x:620.4,y:537.6}, // San4San K17: de (633; 535,4), a 12,8 unidades
  "veh-kowaachobee-airboat": {x:424.9,y:552.3}, // Kowaachobee Airboat: de (426; 565), a 12,7 unidades
  "arma-darknite-drifter": {x:257.1,y:416}, // Darknite Drifter: de (245; 420), a 12,7 unidades
  "scan-tuckers-citrus-farms-water-tower": {x:419.3,y:476.9}, // Escaneo WAiNK: Tucker's Citrus Farms Water Tower: de (431; 472), a 12,7 unidades
  "veh-candyman-scorcher": {x:269,y:440.9}, // Candyman Scorcher: de (257; 437), a 12,6 unidades
  "garage-thompson": {x:738.5,y:620.8}, // Thompson Court Garage: de (749; 627), a 12,2 unidades
  "scan-downtown-periscope": {x:624.5,y:664.7}, // Escaneo WAiNK: Downtown Periscope: de (630; 654), a 12 unidades
  "scan-pelican-valley-observation-tower": {x:428.7,y:800.7}, // Escaneo WAiNK: Pelican Valley Observation Tower: de (437; 792), a 12 unidades
  "scan-colossus": {x:576.8,y:755.3}, // Escultura WAiNK: Colossus: de (583; 745), a 12 unidades
  "arma-ptt-youngin-k17": {x:546.8,y:758.5}, // PTT Youngin$ K17: de (550; 770), a 11,9 unidades
  "drones-capri": {x:272.4,y:618.2}, // Top Fun Drones · Capri: de (262; 624), a 11,9 unidades; enlace manual
  "explorers-knife": {x:384.1,y:492.7}, // Cuchillo del explorador (Explorer’s Knife): de (390; 503), a 11,9 unidades; enlace manual
  "scan-large-lure": {x:733.3,y:664.2}, // Escultura WAiNK: Large Lure: de (744; 669), a 11,7 unidades
  "scan-selkie-hole": {x:384.2,y:492.7}, // Escaneo WAiNK: Selkie Hole: de (393; 485), a 11,7 unidades
  "scan-aqua-stadium": {x:678.2,y:752.7}, // Escaneo WAiNK: Aqua Stadium: de (687; 745), a 11,7 unidades
  "garage-southside-storage": {x:562.7,y:719.2}, // Southside Storage: de (566; 708), a 11,7 unidades
  "veh-big-cat-furia": {x:695.4,y:609.3}, // Big Cat Furia: de (684; 607), a 11,6 unidades
  "dock-ring-scan": {x:644.8,y:638.6}, // Escaneo WAiNK: Dock Ring: de (643; 650), a 11,5 unidades; enlace manual
  "base-rico-huxley": {x:610.5,y:677.5}, // Salto BASE: Rico Huxley Hotels: de (606; 688), a 11,4 unidades; enlace manual
  "gym-vice-seven": {x:585.2,y:702.9}, // Vice Seven Condominiums Gym: de (588; 692), a 11,3 unidades
  "drones-washington": {x:721.2,y:518}, // Top Fun Drones · Washington Island: de (726; 508), a 11,1 unidades; enlace manual
  "mod-vice-auto-customs": {x:551.6,y:624}, // Vice Auto Customs: de (541; 621), a 11 unidades
  "pns-la-perle": {x:578.9,y:577.2}, // Pay ’n’ Spray · La Perle: de (583; 567), a 11 unidades
  "veh-burnished-alvino": {x:691.7,y:619.6}, // Burnished Alvino: de (681; 621,4), a 10,9 unidades
  "scan-camp-moonflower": {x:407.7,y:539}, // Escaneo WAiNK: Camp Moonflower: de (415; 531), a 10,8 unidades
  "veh-gravekeeper-walton": {x:324.1,y:260.8}, // Gravekeeper Walton: de (331,6; 253), a 10,8 unidades
  "w-russo-1922": {x:652.2,y:345.3}, // Pistola 1922 de Russo: de (663; 345), a 10,8 unidades; enlace manual
  "garage-pegassi": {x:643.4,y:703.3}, // Pegassi Residences Garage: de (652; 697), a 10,7 unidades
  "base-borough": {x:595.3,y:733.4}, // Salto BASE: The Borough Condominiums: de (596; 744), a 10,6 unidades; enlace manual
  "scan-mermaid-display": {x:654.1,y:739.7}, // Escaneo WAiNK: Mermaid Display: de (663; 734), a 10,6 unidades
  "base-stracathro": {x:620,y:583.3}, // Salto BASE: One Stracathro Tower: de (630; 580), a 10,5 unidades; enlace manual
  "bonanza-giant-scan": {x:407.5,y:181.6}, // Escaneo WAiNK: Bonanza Giant: de (417; 186), a 10,5 unidades; enlace manual
  "scan-catalan-blvd-garden": {x:631.5,y:552.6}, // Escultura WAiNK: Catalan Blvd Garden: de (636; 562), a 10,4 unidades
  "veh-dolce-vita-rsx": {x:669.6,y:567.6}, // Dolce Vita RSX: de (679; 572), a 10,4 unidades
  "scan-wreck-of-the-meerwunder": {x:336.8,y:185.4}, // Escaneo WAiNK: Wreck of the Meerwunder: de (347; 187), a 10,3 unidades
  "veh-vice-vinyl-coquette": {x:680,y:582.5}, // Vice Vinyl Coquette: de (676; 592), a 10,3 unidades
  "drones-marina": {x:645.7,y:638.4}, // Top Fun Drones · Vice City Marina: de (642; 648), a 10,3 unidades; enlace manual
  "scan-outlaws-cabin": {x:439,y:182.6}, // Escaneo WAiNK: Outlaw's Cabin: de (449; 185), a 10,3 unidades
  "arma-guardia-brothers-fra": {x:578.4,y:624.2}, // Guardia Brothers FRA: de (585; 632), a 10,2 unidades
  "garage-domestic-timbers": {x:539.3,y:620.9}, // Domestic Timbers: de (531; 615), a 10,2 unidades
  "veh-driveshaft-journey": {x:381.6,y:823.4}, // Driveshaft Journey: de (387; 832), a 10,2 unidades
  "scan-deserted-home": {x:409.7,y:530}, // Escaneo WAiNK: Deserted Home: de (417; 523), a 10,1 unidades
  "ambrosia-raceway": {x:474.9,y:376.9}, // Ambrosia Raceway Park: de (473; 367), a 10,1 unidades; enlace manual
  "gym-aichi": {x:727.1,y:494.9}, // Aichi Condominiums Outdoor Gym: de (737; 493), a 10,1 unidades
  "arma-chronic-vatra": {x:340.7,y:715.7}, // Chronic Vatra: de (350; 712), a 10 unidades
  "arma-mercenary-lmg-6": {x:694.3,y:657.1}, // Mercenary LMG 6: de (703; 662), a 10 unidades
  "scan-christmas-house": {x:484.3,y:996.6}, // Escaneo WAiNK: Christmas House: de (489; 1005,4), a 10 unidades
  "scan-neptune-rises": {x:717.3,y:489.3}, // Escultura WAiNK: Neptune Rises: de (727; 487), a 10 unidades
  "arma-little-friend-w-10": {x:753.4,y:622.3}, // Little Friend W-10: de (758; 631), a 9,8 unidades
  "garage-del-rio": {x:587.6,y:567.3}, // Del Rio Boulevard Garage: de (595; 561), a 9,7 unidades
  "veh-hellraiser-avarus": {x:580.1,y:276.2}, // Hellraiser Avarus: de (587; 283), a 9,7 unidades
  "chromium-w10": {x:598.7,y:548.7}, // Chromium W-10: de (596; 558), a 9,7 unidades; enlace manual
  "kolt-556": {x:279.1,y:400}, // Kolt 556: de (270; 403), a 9,6 unidades; enlace manual
  "scan-hoffman-observatory": {x:390.1,y:340.6}, // Escaneo WAiNK: Hoffman Observatory: de (396; 348), a 9,5 unidades
  "veh-party-girl-penumbra": {x:263,y:633.7}, // Party Girl Penumbra: de (256; 640), a 9,4 unidades
  "scan-big-entrance": {x:750.2,y:723}, // Escaneo WAiNK: Big Entrance: de (759; 724), a 8,9 unidades
  "scan-triangler-sculpture": {x:560.4,y:915.1}, // Escultura WAiNK: Triangler Sculpture: de (569; 913), a 8,9 unidades
  "scan-fossilized-prints": {x:392.3,y:225.5}, // Escaneo WAiNK: Fossilized Prints: de (401; 225), a 8,7 unidades
  "drones-tisha-wocka": {x:479.5,y:601.6}, // Top Fun Drones · Tisha-Wocka: de (488; 603), a 8,6 unidades; enlace manual
  "pns-balsero": {x:538.5,y:625.7}, // Pay ’n’ Spray · Balsero: de (531; 622), a 8,4 unidades
  "base-fenestra": {x:606.2,y:699.4}, // Salto BASE: Fenestra Plaza: de (598; 700), a 8,2 unidades; enlace manual
  "tatmag-humanatee-seductive-mermaid": {x:654.4,y:740.2}, // Revista de tatuaje: Humanatee & Seductive Mermaid: de (660; 734,4), a 8,1 unidades; enlace manual
  "scan-plunge-masters-deep-sea-chalet": {x:476,y:1005.4}, // Escaneo WAiNK: Plunge Masters Deep Sea Chalet: de (484; 1006,4), a 8,1 unidades
};

export const lejanasGtavimap = [
  "veh-nugget-boomazoom",
  "veh-princess-jubilee",
  "arma-hellspawn-comshot-12",
];

export const dudosasGtavimap = [
  "veh-diamond-jubilee", // Diamond Jubilee: no se mueve. El texto de la ficha (2 fuentes) dice «garaje de Capri»; GTAVIMap lo pone en Leonard County, a 459 unidades.
  "veh-cherry-popper-boxville", // Cherry Popper Boxville: no se mueve. El texto de la ficha (2 fuentes) dice «aparcado en Grassrivers»; GTAVIMap lo pone en Vice City (Bayside), a 301 unidades.
  "veh-freddies-dubsta", // Freddie’s Dubsta: 2 candidatos, el más cercano a 117,8
  "veh-revenant-gauntlet", // Revenant Gauntlet: no se mueve. El texto de la ficha (2 fuentes) dice «granero de Ambrosia»: de 5 unidades de Ambrosia (487, 429) pasaría a 66.
  "pns-salton", // Pay ’n’ Spray · Salton: no se mueve. Salton está hacia (544, 648): la ficha está a 48 unidades y GTAVIMap la deja a 92, hacia Tequesta.
  "veh-bloodbath-phoenix", // Bloodbath Phoenix: no se mueve. El texto de la ficha (2 fuentes) dice «desguace de Salton»: de 11 unidades de Salton (544, 648) pasaría a 78.
  "veh-yesteryear-boomazoom", // Yesteryear Boomazoom: no se mueve. El texto de la ficha (2 fuentes) dice «tienda de segunda mano de Port Gellhorn»: de 11 unidades de Port Gellhorn (265, 428) pasaría a 62.
  "arma-hunters-laird-350", // Hunter's Laird 350: 11 candidatos, el más cercano a 36,5
  "mod-coastal-auto", // Coastal Auto Care: 2 candidatos, el más cercano a 22,1
  "mod-euroform", // Euroform Automotive: 2 candidatos, el más cercano a 8,4
  "old-goliath-scan", // Escaneo WAiNK: Old Goliath: no se mueve. El texto de la ficha dice «Sycamore Avenue, en el noreste de Ambrosia»; GTAVIMap lo pone 48 unidades al oeste, al noroeste de Ambrosia. El LÉEME dice «Magnolia Road, al noroeste», como GTAVIMap: falta revisar el texto de la ficha.
  "thicc-herbie-scan", // Escaneo WAiNK: Thicc Herbie: no se mueve. La ficha marca el mirador de Abismo Key desde el que se escanea el dirigible; GTAVIMap marca el dirigible, en Maroon Key, a 34 unidades.
  "ride-free", // Ride Free H&L .38: no se mueve. El texto de la ficha dice «oficina del escondite de Final Chapter»; GTAVIMap lo pone a 68 unidades, lejos de los demás objetos de ese escondite (hacia 484, 415).
  "hamlet-bmx", // BMX de Hamlet: no se mueve. El texto de la ficha dice «al norte de Hamlet»; GTAVIMap la pone en el centro de Hamlet, a menos de 2 unidades de la ficha de una revista de estilo.
];
