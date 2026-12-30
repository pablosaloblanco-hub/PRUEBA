# GTA 6 Español · Atlas Vice City GTAVI

PWA del Atlas y sitio que abre la app Android mediante Trusted Web Activity.
Cuenta fan · No oficial · Sin relación con Rockstar Games ni Take-Two Interactive.

## Desarrollo local

Usa Node.js 22.13 o posterior con `node:sqlite` y npm. Desde `web/`:

```bash
node --version
npm ci          # solo hace falta para Cloudflare: wrangler 4.173.1 (Node.js 22.19 o posterior)
npm run build
npm run dev
```

El proyecto usa los módulos de Node y del navegador. La compilación genera
`dist/` a partir de `src/`, la instantánea editorial y `worker/index.js`.
`dist/server/index.js` es el Worker generado con los recursos web incluidos.
La vista de desarrollo lo compila y sirve en `http://127.0.0.1:4173/#explorar`,
con SQLite y los adjuntos en memoria. Reinicia `npm run dev` al cambiar fuentes.
Puedes elegir otro puerto con `npm run dev -- --port 4174`.

`npm run comprobar` recorre con Playwright (Chromium) el inicio, el buscador
global con teclado, los catálogos de armas y vehículos, las emisoras, los
personajes, el motor del mapa (grupos y zoom suave hacia el cursor), las
fichas, las rutas, `#guias` y la moderación de aportaciones en 1440×900 y
390×844, y sin desbordamiento en 1440, 768, 390 y 360 px de ancho. También
prueba «Sin spoilers» (capítulo 2 en adelante y lo marcado `spoiler`) y «+18»
en el mapa, el inicio, los catálogos y el buscador, el movimiento reducido y
las fichas del informe de Gemini (que no repitan nada del catálogo). Busca
los nombres del mapa del juego («Cayo Lento», «AIVC», «Base aérea Mile Zero»)
en el mapa y en el inicio, que tienen que dar lo mismo que los de las fichas
(ver «Búsqueda con los nombres del mapa»), sin traer otros sitios («Bahía de
Leónida», «Río Pelican», «Puerto de Vice City»), y que el aeropuerto se llame
AIVC en los textos en español del catálogo. Vigila
que ningún arma ni vehículo salga en dos fichas del mapa (mismo nombre sin
marca, calibre, año, «GTA 6» ni lo que va entre paréntesis, o fichas a menos
de 20 unidades cuyo nombre contiene el de la otra) y que la que queda conserve
el +18, el capítulo y los spoilers de la ficha retirada o de la fila de
Gemini; los enlaces antiguos (`?p=`) a fichas de Gemini, con «+18», sin punto
en el mapa o que ya no existen; que «Mi partida» traduzca sus ids, y la ficha a
360 px (botones y fichas relacionadas de 44 px, crédito del mapa de 12 px). Con
capturas en `dist/medios` prueba las fotos reales de los accesos y de los
personajes, el crédito (y su contraste), la galería de región, el visor y un
`medios.json` con datos no válidos; con una vista sin capturas
(`ATLAS_SIN_MEDIOS=1`) prueba los diseños propios, y mide el peso de la
primera carga (≤ 2,5 MB). Con `medios/mapa.json` prueba el mapa en teselas
(el del juego o el póster, según su `credito`): la capa, el crédito, el aviso
y el enlace del pie (también a 360 px con una ficha abierta), el mar de fuera,
el nivel de detalle al 2000 % (solo las teselas de la zona visible), que se
corte la descarga de las teselas que se quitan a medias, el marcador de Vice
City, la vuelta al SVG sin `mapa.json`, con uno no válido o sin teselas, la
variante nocturna (la real o, sin ella, simulada) con la vista clara, y los
rótulos a 360 y 1280 px (los nombres del juego en español: condados al
inicio, ciudades y subregiones al acercar, barrios y lugares sobre Vice City,
sin pisarse ni quedar bajo los botones o la brújula, legibles de día y de
noche; al 250 %, también en el móvil, la base aérea y Moreau por delante de
Southwind y de la mina) con el botón
«Rótulos» (44 px, oculta y se recuerda al recargar), y que con el póster de
reserva no haya rótulos propios. A 360 × 640 y 320 × 568 comprueba que los
botones del mapa no tapan los créditos ni la brújula y que «Datos: GTAVIMap»
mide al menos 24 px de alto, y a 360 × 640, que al zoom inicial salgan todos
los condados que caben en la franja libre del mapa (4: el de Mariana queda
bajo la hoja del panel). Con o
sin `medios/`, simula la lectura de `mapa.json` (sin rótulos propios ni pie
«esquemático» mientras carga), valida índices de prueba (también los
créditos) y comprueba que uno enorme vuelve al SVG. De las capas de GTAVIMap comprueba el archivo (totales,
ids, marco, sin `fuera` ni Lucia o Jason, crédito, fichas enlazadas y
corregidas; con `trabajo/gtavimap`, que el importador dé lo mismo), «Datos:
GTAVIMap» sobre el mapa, que nada con menos de 2 fuentes salga «Probable»,
los capítulos por punto (Thrillbilly, Kenton: con «Sin spoilers» solo sus 16
puntos visibles), los enlaces a mano, +18 y «Sin spoilers» por defecto, el capítulo por
confirmar, que un punto que ya es ficha no se pinte dos veces, «hechos /
total» por capa, «Marcar como hecho» tras recargar y la fluidez con todas las
capas encendidas (fotogramas y marcadores en el DOM). Con wrangler instalado (`npm ci`) prueba también la
compilación de Cloudflare sin comunidad en `wrangler dev` (puerto 4179, sin
red): rutas que no son archivos, cabeceras, `assetlinks.json`, que no se
publiquen `server/` ni la revisión, la privacidad, la página 404 con el aviso
de cuenta fan, y el recorrido a 1280, 768
y 360 px (inicio, acceso «Mapa», catálogos, ficha y «Mi partida») sin
«Comunidad», «Hallazgos», «Iniciar sesión» ni peticiones a `/api/`; al final
ejecuta `wrangler deploy --dry-run`. Arranca sus propias vistas locales en los
puertos 4176, 4177 y 4178 y guarda las capturas en la carpeta indicada en
`CAPTURAS` (por defecto, en el directorio temporal del sistema). Termina con
código 1 si falla alguna comprobación.

### Vistas (versión 4, 14/12)

- `/` o `#inicio`: buscador global (fichas, armas, vehículos, canciones,
  emisoras y personajes; combobox con flechas, Intro y Escape, y `/` para
  enfocarlo) y seis accesos grandes con foto: Mapa, Buscar sitios, Armas,
  Vehículos, Personajes y Emisoras. Debajo, las cifras del Atlas.
- `#explorar`: mapa a pantalla completa con panel lateral plegable; en móvil el
  panel es una hoja inferior. El motor de cámara (`app.js`) hace el zoom hacia
  el cursor o el centro del pellizco con suavizado, inercia al arrastrar,
  vuelos animados a cada ficha y agrupa los puntos cercanos para que más de
  900 fichas sigan fluidas. El zoom llega al 2000 % (pasos de ×1,6 con los
  botones y el teclado) y, con `web/medios/`, el fondo es el mapa del juego
  (ver «Mapa de Leonida en teselas»). Los iconos de categoría son propios
  (`iconos.js`).
- `#armas` y `#vehiculos`: catálogos con buscador, tipo, clases y «Ver en el
  mapa» cuando la ficha tiene ubicación. `#emisoras`: una tarjeta por emisora
  y su selección de canciones verificadas con buscador, sin audio. `#personajes`: Jason y
  Lucia con ilustración propia (nunca fotos), atributos, cómo subirlos y
  mejoras, y los personajes de la historia (solo rol, sin escenas).
- El resto (`#guias`, `#regiones`, `#rutas`, `#mi-partida`, `#hallazgos`) se
  abre como página. Los enlaces a secciones retiradas (radio, noticias,
  multimedia, ayuda, fuentes, enciclopedia) llevan al inicio. `vista.js`
  elige la vista antes de pintar y los cambios usan View Transitions con
  una animación de respaldo; con «reducir movimiento» no se anima nada.

Los catálogos grandes se cargan bajo demanda con `import()`: `catalogo.js`
(armas, vehículos y sus fichas del mapa), `radio.js`, `personajes.js` y las
362 fichas de `atlas-ronda3.js` (sus retiradas y correcciones de fichas
antiguas están en `atlas-ronda3-ajustes.js`, que sí entra al principio). El
mapa suma la ronda 3, las fichas del catálogo y las 2 del informe de Gemini
que el catálogo no tiene (`atlas-gemini.js`) en cuanto llegan (`sumarRonda3` y
`sumarGemini` en `data.js`); el inicio los pide cuando sus cifras se acercan a la pantalla,
al usar el buscador o al abrir una vista o una página de región que los
necesite. `catalogos.js` pinta esas vistas y el buscador.

### Datos de la ronda 3 (14/12)

`src/atlas-ronda3.js` añade 362 fichas, de las que 6 se retiran por repetir un
arma o un vehículo del catálogo (613 fijas con las de `data.js`), y `catalogo.js`
255 más de armas, vehículos y aeronaves con posición: 868 en el mapa (870 con
las 2 del informe de Gemini). De los
vehículos destacados solo entran en el mapa los que tienen 2 fuentes (192);
los 66 de una sola fuente quedan en el catálogo como «Pendiente de
verificación», sin punto en el mapa. El botín de las operaciones ilegales
hereda de su operación el capítulo 2 y la marca +18, y cada arma, vehículo o
emisora con ficha lleva su mismo capítulo y +18 (`npm run comprobar` lo vigila). Ninguna
sale «Confirmado»: son «Probable · 2 fuentes» o «Pendiente de verificación ·
1 fuente», con capítulo y `adulto` cuando toca. El catálogo tiene 228 armas
y 558 vehículos, y `personajes.js`, 47 personajes además de los protagonistas.
La radio (`radio.js`) no copia listas completas de otras webs: de cada
emisora solo muestra la «Selección verificada en 2 fuentes» (los temas que
coinciden en la muestra de Dexerto y en la lista de GTABase, unos 10 por
emisora y 196 en total, sin años) y enlaza las fuentes para la lista
completa. Las listas secretas y el álbum no tienen aún una segunda fuente
con sus temas, así que solo enlazan la fuente.

La cartografía propia de Leonida (`mapa.js`) es un SVG esquemático de diseño
propio que usan las regiones y, si no hay mapa en teselas (ver «Mapa de
Leonida en teselas»), el mapa. Sigue el espacio de coordenadas de las fichas y no
reproduce el mapa oficial. El relieve, las playas, los arrecifes y las
marismas se dibujan una sola vez en un `canvas` (`rasterTerrain`) bajo las
carreteras y las etiquetas, para que el zoom siga siendo rápido.

### Fotos del pack oficial de Rockstar (versión 3)

```bash
npm run imagenes   # WebP de 1600 y 800 px en web/medios/ + medios.json
npm run build      # copia web/medios a dist/medios si existe
```

`scripts/imagenes.mjs` usa solo la lista de `python3 -m gta6espa capturas`
(carpetas `Places` y `People` de `trabajo/capturas/`). La única fuente de
verdad de lo que no se usa es `config/capturas_bloqueadas.txt`: al volver a
ejecutar `npm run imagenes` se borran de `web/medios/` las que se hayan
bloqueado. Nunca entran Lucia ni Jason. Si falta una foto destacada, la web usa
otra de la misma región o el sustituto SVG (en personas, las iniciales).
`web/medios/` está en `.gitignore`: el repositorio es público y
las capturas no se suben. Las fotos no van dentro del Worker; la vista local las
sirve desde `dist/medios`. Cada foto lleva «Imagen: Rockstar Games» y, con
fotos, el inicio y el pie muestran «Imágenes: Rockstar Games · Cuenta fan · No
oficial». Sin `medios/` (un clon del repositorio) la web usa los accesos,
iniciales y escenas SVG propias; `ATLAS_SIN_MEDIOS=1 npm run dev` simula ese caso.
Las fotos elegidas para cada acceso del inicio, región, persona y guía están en `src/medios.js`.

### Mapa de Leonida en teselas (Pablo, 14/12 y 23/12)

El mapa de `#explorar` usa de fondo **el mapa del juego** que publica
[GTAVIMap](https://jeanropke.github.io/GTAVIMap/), sin rótulos, de día y de
noche (Pablo, 23/12: «Usar mapa del juego»; sustituye al póster del 14/12),
con el crédito «Mapa: Rockstar Games · vía GTAVIMap»:

1. Descarga a mano `day_v4.pmtiles` y `night_v4.pmtiles` de
   `https://map-tiles.b-cdn.net/assets/gtavi/` en `trabajo/mapa-juego/`.
2. Instala las dependencias de Python del repositorio
   (`pip install -r ../requirements.txt`: Pillow y `pmtiles`).
3. `npm run mapa:juego` (`scripts/mapa-juego.py`) monta el zoom 14 de cada
   archivo, lo encaja en el `worldBox` del atlas (ajuste de costas con el
   póster, así que las fichas no se mueven) y escribe dos pirámides de
   teselas WebP de 512 px en `web/medios/mapa-<versión>/{z}/{col}-{fila}.webp`
   (z = 0…5; 676 teselas y unos 7 MiB cada una) y el índice
   `web/medios/mapa.json`, con la variante `noche`, `credito` y `fuente`.
   Sin `night_v4.pmtiles`, la vista nocturna atenúa el mapa de día.
4. `npm run build` lo copia a `dist/medios/` con el resto de medios, también
   con `--sin-comunidad`.

De reserva queda **el póster imprimible** de Leonida que Rockstar Games
publicó el 19/11/2026 en
<https://www.rockstargames.com/VI/media/artwork-wallpapers>, con el crédito
«Mapa: Rockstar Games»: deja el JPG del zip
`Leonida_Map_Poster_Printable.zip` (CMYK, 5775 × 7900 px) en
`trabajo/mapa-oficial/Leonida_Map_Poster_Printable.jpg` y ejecuta `npm run mapa`
(Pillow; z = 0…4, 230 teselas, unos 5 MiB). Los dos scripts borran la versión
anterior al cambiar el mapa y escriben cada archivo en un temporal que se
renombra al final (`os.replace`): nunca queda una tesela a medias y, si se
corta, basta con volver a ejecutarlo.

**Nada de eso entra en git**: `trabajo/` y `web/medios/` están en `.gitignore`
porque el repositorio es público y el mapa es de Rockstar. Se suben solo al
alojamiento.

`src/mapa-oficial.js` lee `mapa.json` con validación estricta (carpeta
`/medios/mapa-xxxxxxxx/`, WebP, teselas de 256 a 1024 px, uno de los dos
créditos con su `fuente` —«Mapa: Rockstar Games · vía GTAVIMap» con
GTAVIMap o «Mapa: Rockstar Games» con la página del póster; cualquier otro
deja el SVG propio—, en cada nivel
`columnas = ⌈ancho / tesela⌉` y `filas = ⌈alto / tesela⌉` con 700 teselas como
máximo —el mapa del juego llega a unas 494 de 512 px en su nivel más
detallado—, un nivel de fondo de 16 teselas o menos y el mismo `worldBox` del
atlas). Un campo opcional `noche` (`{base, niveles}`, con la misma forma, en
otra carpeta `/medios/mapa-xxxxxxxx/`) es la variante de la vista nocturna:
si existe y es válida, la vista nocturna usa sus teselas sin el filtro que
atenúa las de día; si no, o si no carga su fondo, se usan las de día. Los
dos mapas cubren exactamente el `worldBox` de las fichas (x 29–847,
y 30–1169), que se situaron con el póster, así que los marcadores caen en su
sitio sin transformaciones. Las teselas son `<img>`
dentro de `#world`, bajo marcadores y rutas: el nivel z = 2 (12 teselas)
queda siempre como fondo y, según el zoom y la densidad de píxeles, se añaden
las del nivel con al menos un píxel de imagen por píxel de pantalla que tocan
la vista, con una de margen y un máximo de 40 en el DOM. Al cambiar de nivel,
las anteriores se quitan cuando las nuevas ya están decodificadas; una tesela
que se quita sin haber terminado de cargar pierde antes el `src`, para que el
navegador corte la descarga. Con teselas no se dibujan el SVG ni el relieve;
fuera del mapa se ve su mar (`--mar-oficial`: el del póster o, con el mapa del
juego, su relleno de día o de noche), el borde del mundo se funde con él con
una sombra interior y, sin variante `noche`, la vista nocturna atenúa el mapa
con un filtro. El crédito, el aviso y el enlace del pie salen de `mapa.json`:
el mapa muestra «Mapa: Rockstar Games · vía GTAVIMap» (o «Mapa: Rockstar
Games» con el póster) en una esquina (en el móvil, la ficha abierta le deja
sitio), el pie dice «<crédito> · Cuenta fan · No oficial» y su enlace lleva a
«Mapa del juego en GTAVIMap» (o «Mapa oficial en Rockstar Games»). Mientras se
lee `mapa.json` no se ven el SVG ni los rótulos y el pie dice solo «Cuenta fan
· No oficial».

**Rótulos propios.** El mapa del juego no trae nombres, así que sobre las
teselas van los de `rotulosMapa` (`src/mapa.js`, en unidades del mundo, por
niveles: 5 condados, 8 subregiones, 16 ciudades, 61 barrios, islas y lugares, 2
de agua abierta y 25 bahías, lagos y ríos); `regionLabels` sigue para la
cartografía SVG propia. Son los nombres del mapa del menú del juego en español
(«CONDADO DE LEONARD», «Condado de Kelly Sur», «AIVC», «Base aérea Mile Zero»,
«Océano Atlántico», «Golfo de Leónida»…), leídos con OCR y a ojo en la
grabación del mapa que hizo Pablo en su PS5 el 19/12, y cada uno va donde lo
pone el juego, situado sobre nuestras teselas al casar los fotogramas con
ellas. Es texto propio escrito a mano: los vídeos, los fotogramas y los
recortes se quedan en `trabajo/` (fuera de git) y no entra ninguno en el
repositorio. Lo que no se leía entero o no se podía situar se ha dejado fuera
(ver las notas privadas, fuera de git). `app.js` decide en cada fotograma
cuáles caben, con tramos como los del juego: los condados al zoom inicial (en
pantallas estrechas, en dos líneas y algo más juntos, igual que las
subregiones) y hasta el 150 %, las subregiones del 150 al 320 % (en minúsculas,
como en el juego), las ciudades desde el 130 %, los barrios, islas y lugares y
las bahías, lagos y ríos desde el 230 % y el océano y el golfo (en cursiva y
más tenues) hasta el 260 %; si dos rótulos se tocan se oculta el de nivel más
bajo (orden: condado, ciudad, subregión, agua, lugar, bahías y lagos). Los
lugares van por importancia (el orden de `mapa.js`): primero el aeropuerto
(AIVC), la base aérea y el centro, marcados `principal`, que pasan también por
delante de las ciudades (la base aérea no se pierde bajo Southwind); luego
Moreau, los parques, los barrios y los demás lugares con nombre, y al final las
islas y los cayos. Ninguno queda bajo los botones de zoom o la brújula ni
fuera de la franja libre del mapa (entre la barra de arriba y los créditos) y
los condados se desplazan un poco para caber. Van bajo los marcadores, con la misma sombra de
los de la cartografía propia (en la vista clara, texto oscuro con halo blanco).
El botón «Rótulos» de los controles del mapa (44 px, `aria-pressed`) los oculta
para ver el mapa limpio y se recuerda en el dispositivo
(`gta6espa-atlas:rotulos`; por defecto, visibles). Los botones de zoom miden
también 44 px. Con el póster de reserva no hay rótulos propios ni botón: el
póster ya trae sus nombres. En el móvil, los créditos pasan a dos líneas si no
caben (cada una de 24 px, para poder tocar «Datos: GTAVIMap») y los botones del
mapa se colocan encima; en pantallas bajas (hasta 600 px) van en dos columnas,
para no tapar la brújula. Sin `mapa.json` (un clon del repositorio), con uno no
válido o si no cargan las teselas del fondo, vuelven la cartografía propia y el
pie «Mapa esquemático de diseño propio». Las páginas de región siguen con sus
escenas SVG propias.

**Búsqueda con los nombres del mapa.** Las fichas, como sus fuentes, suelen
nombrar los sitios en inglés («Key Lento», «Mile Zero Air Station», «Mount
Kalaga National Park», «Downtown»…), y el mapa, en español («CAYO LENTO»,
«BASE AÉREA MILE ZERO», «PARQUE NACIONAL DEL MONTE KALAGA», «CENTRO»…).
`src/nombres.js` es la única lista de alias: los buscadores del mapa (fichas
y capas), del inicio, de la guía, de las paradas de una ruta y de armas y
vehículos encuentran las dos formas sin reescribir los textos de las fichas.
Si la consulta nombra un sitio de la lista, ese nombre se busca como frase
seguida (sin tildes ni mayúsculas y sin letras pegadas delante ni detrás) en
cualquiera de sus formas, también la escrita, y el resto de palabras siguen
sueltas: «garaje cayo lento» busca «garaje» y la frase «cayo lento» o «key
lento», y «Puerto de Vice City» ya no trae lo que dice «aeropuerto» o
«portátil». Funciona en los dos sentidos, salvo las palabras corrientes
(«centro» busca también «Downtown», pero «Downtown» no da todo lo que dice
«centro»), y el buscador del inicio resalta la forma que coincide. En los
textos en español del catálogo el aeropuerto ya es «(AIVC)»; los nombres
propios en inglés del juego («VCIA Takedown», los saltos «VCIA Concourse»…
de GTAVIMap) se quedan como están.

### Capas de GTAVIMap, fase 1 (Pablo, 23/12)

[GTAVIMap](https://jeanropke.github.io/GTAVIMap/) permite reutilizar sus
datos con crédito; su código, sus iconos y sus capturas no se usan, y su mapa
del juego va aparte, como fondo (ver «Mapa de Leonida en teselas»). La fase 1
son los coleccionables y secretos, por capas, en diez grupos (Coleccionables,
Exploración, WAiNK, Cartas, Easter eggs, Vehículos únicos, Acrobacias,
Carreras, Deportes y Actividades); los totales los da el importador al
ejecutarse.

```bash
npm run gtavimap:importar                # lee ../trabajo/gtavimap/ (fuera de git)
node scripts/importar-gtavimap.mjs --comprobar   # falla si src/ no está al día
```

El importador lee los datos crudos, `loc/en.json` (solo nombres propios del
juego), `transformacion.json` (la M afín de coordenadas del juego a unidades
del atlas, la del encaje con el fondo), `clasificacion.json` (textos propios,
capítulo, +18, spoilers, fuentes y estado de cada capa y punto, aprobada por
Pablo el 23/12) y `coincidencias.json`, y escribe dos archivos reproducibles:

- `src/datos/gtavimap-fase1.json`: capas con su
  qué, cómo, fuentes y estado, y puntos `[id, x, y, nombre, capítulo, marcas,
  texto, ficha]` sin z, capturas ni descripciones de GTAVIMap. Las marcas son
  `a` (+18), `s` (spoiler), `p` (pendiente de verificación) y `o` (oculto en
  GTAVIMap). «Probable» pide dos fuentes contando GTAVIMap: una capa con una
  sola queda «pendiente de verificación · 1 fuente», con todos sus puntos. Si
  una capa pendiente cita dos (los 21 vehículos de `una_fuente`), su lista
  muestra solo la que cuenta (GTAVIMap) y la otra va en `referencias`, que la
  ficha del punto enseña como «Referencia general». El
  capítulo de cada punto es el más alto entre su capa y `puntos.capitulo`
  (sin ninguno de los dos, «capítulo por confirmar»). Fuera quedan los puntos
  que la clasificación descarta y los
  que nombran a Lucia o Jason en su nombre o en el texto de su capa (el faro
  de St. Lucia del WAiNK y el barco fantasma); las revistas de estilo van
  numeradas y sus ids no llevan el nombre del protagonista.
- `src/atlas-gtavimap-ajustes.js`: la posición de GTAVIMap para las fichas
  del atlas que coinciden por nombre con un solo candidato, o que
  `clasificacion.json` → `enlaces` une a mano con un punto (`{clave de
  GTAVIMap: id de ficha}`, solo lo que es claramente lo mismo), a más de 8
  unidades (`correccionesGtavimap`, que `ficha()` aplica después de las demás
  correcciones; la ficha enseña «Posición: Datos: GTAVIMap»). Las de más de
  100 van también en `lejanasGtavimap` y las de varios candidatos, sin tocar,
  en `dudosasGtavimap`. También van a las dudosas, con su motivo, las de
  `no_mover` en `clasificacion.json`: GTAVIMap las pondría lejos del sitio que
  nombra su propio texto (con 2 fuentes). `comprobar` falla si alguna de ellas
  acaba en `correccionesGtavimap`.

Al terminar, el importador lista los «posibles duplicados sin enlazar»: puntos
que se llaman como una ficha que no es un lugar, a menos de 120 unidades,
quitando antes el prefijo de la ficha («Salto BASE:», «Revista de tatuaje:»,
«Pecio:»…), lo que va entre paréntesis y el «· 2» de los repetidos. No se
enlazan solos: se revisan y van a `enlaces`, o se dejan si son otra actividad
en el mismo sitio. `comprobar` falla si, con «Sin spoilers», un punto visible
queda a menos de 2 unidades de una ficha oculta que se llame igual (salvo los
retos de «Rascacielos», revisados como otra actividad).

En la web (`src/capas.js` y `app.js`), el archivo se pide al abrir el mapa,
cuando el navegador queda libre, y no pesa en el inicio. El panel tiene la
sección «Coleccionables y secretos» con un interruptor y «hechos / total»
por capa (los 107 vehículos únicos en una sola fila); las capas que GTAVIMap
trae apagadas empiezan apagadas y lo que cambia el usuario se guarda en el
dispositivo. Los puntos son círculos más pequeños que los pines de las
fichas, se agrupan con ellas y siguen «Sin spoilers» y «+18» como las fichas
(capítulo por confirmar: se ve, con esa etiqueta). Un punto que ya es una
ficha del atlas (por `coincidencias.json` o por `enlaces`) no se pinta: manda
la ficha, que cuenta en su capa. El punto hereda siempre de ella, y queda
escrito en el archivo: el capítulo más alto de los dos (aunque el suyo sea
«por confirmar»), el +18 y el spoiler; así, si `catalogo.js` no llega y el
punto se pinta solo, «Sin spoilers» y «+18» lo ocultan igual. Un mismo objeto
marcado en dos capas (los pecios, en «Tesoros de Kenton» y en
«Descubrimientos submarinos») lleva dos claves en `enlaces` para la misma
ficha, a menos de 2 unidades. Cada
punto se marca como hecho desde su ficha y va al mismo progreso de «Mi
partida» (`gta6espa-atlas:progress`, ids `gv-…`, compatibles con las copias
de seguridad). Para que más de 5.000 puntos vayan fluidos, se agrupa solo lo
que cae en pantalla y media pantalla alrededor, y solo tienen botón los
marcadores visibles o a menos de 64 px. El buscador del mapa filtra cuando
se deja de escribir 150 ms (Intro filtra ya; mientras espera, la lista lleva
`aria-busy`), para no recalcular todo en cada tecla en móviles lentos. «Datos: GTAVIMap» se ve junto al
crédito del mapa, en cada punto y en las fichas corregidas.

Con la vista local en ejecución, estas peticiones comprueban las rutas de
arranque y asociación. El fragmento `#explorar` se comprueba en el navegador.

```bash
curl -fsS http://127.0.0.1:4173/ | grep 'Publicaciones de GTA 6 Español'
curl -fsSI http://127.0.0.1:4173/app.webmanifest
curl -fsSI http://127.0.0.1:4173/sw.js
curl -fsS http://127.0.0.1:4173/.well-known/assetlinks.json
curl -fsS http://127.0.0.1:4173/api/community/session
```

Prueba en Chromium de escritorio y con un viewport móvil. Abre `/#explorar`,
cambia la capa, filtra el mapa, guarda una ficha y una ruta y recarga para
comprobar la persistencia. En `/#guias`, verifica el aviso de cuenta fan y los
enlaces originales de las publicaciones. Para probar aportaciones, reinicia
la vista local con `ATLAS_PREVIEW_MODERATOR=1 npm run dev`, envía datos
ficticios, consulta «Mis aportaciones» y aprueba el hallazgo en `/revision.html`.
El servidor local escucha solo en loopback. `ATLAS_PREVIEW_MODERATOR` es
exclusivo de esta vista de prueba.

### Regiones (Pablo, 25/12)

Las 8 regiones del Atlas (Vice City, Leonida Keys, Grassrivers, Port Gellhorn,
Ambrosia, Mount Kalaga, Leonida Norte y Costa Este) no son los condados del
juego ni tienen límites dibujados: cada ficha lleva la suya. Para las fronteras
valen estas reglas, y `src/atlas-regiones.js` corrige con ellas las fichas que
caían en otra región:

1. Bonanza, el pueblo de Moreau, Tallaloko y Millport son Leonida Norte; la mina
   MacAlister, la papelera Lawton y el suroeste de Lummox, Mount Kalaga.
2. Manifest Canyon es Mount Kalaga; el resto del norte de Kelly va con la región
   de sus vecinas (Port Gellhorn o Ambrosia).
3. Capri y el sur de Kelly que la rodea son Vice City.
4. Shoeless Keys y Corsair Key son Leonida Keys; la tierra firme de Mariana es
   Grassrivers, salvo el norte junto a Big Pine, que es Vice City. La lista de
   cayos es cerrada: Bobcat Key sigue en Grassrivers y Catalan y Gloriana Key,
   en Vice City.
5. El norte del condado de Leonard es Costa Este.

Fuera de estas 5 reglas manda la región de las fichas vecinas (así van la cárcel
estatal, las Featherstone Islands o el coche encantado).

`npm run comprobar` falla si una ficha no comparte región con ninguna de sus 9
vecinas del mapa o si una de las fichas ancla de cada regla cambia de región (una
corrección nueva en `atlas-regiones.js` necesita su ancla): al añadir o mover una ficha, ponle la región de estas reglas.

## Fuentes editoriales y recursos

`datos/publicaciones.json` es la instantánea local importada de
`../compartido/datos/publicaciones.json` v1. Para actualizarla desde un commit
revisado de PRUEBA, ejecuta desde `web/`:

```bash
git fetch origin main
revision=$(git rev-parse --verify 'FETCH_HEAD^{commit}')
git show "$revision:compartido/datos/publicaciones.json" | npm run publicaciones:importar -- "$revision"
npm run build
```

El importador conserva hasta seis publicaciones ya publicadas con enlaces
HTTPS de Instagram, TikTok o YouTube y el aviso del exportador. Omite
historias y otros enlaces temporales de Instagram, piezas sin enlace válido y
fechas posteriores a la exportación. La página recibe títulos y enlaces
escapados como HTML local. Se excluyen el calendario y los pies de foto.

El traspaso conserva el catálogo de exploración, las rutas compatibles y el
progreso local. El código omite las fichas de trama, misiones y objetivos o
desbloqueos de capítulos posteriores al primero. Algunas rutas se adaptaron
a las fichas conservadas. Los datos locales siguen admitiendo identificadores
antiguos en rutas, favoritos y copias. Las fichas retiradas dejan de aparecer.

### Ampliación del 9 de diciembre

`src/atlas-ampliacion.js` añade 85 fichas de las tablas de los investigadores
(57 de lugares, actividades y coleccionables, y 28 de cajas, armas, vehículos
y secretos). Ninguna es oficial: todas salen «Por contrastar», como zona
aproximada y con sus dos fuentes. Las posiciones van en unidades del atlas,
en tierra o junto a la costa de la silueta de `src/mapa.js`, y separadas de
las demás fichas. El mismo archivo trae `correcciones`, que retoca fichas
antiguas sin borrar ninguna: códigos, posiciones y avisos. Los easter eggs y
los encargos opcionales tienen categoría propia, `secret` («Secretos y
encargos»), en el grupo «Botín y secretos» del panel. Solo cuentan dónde empieza cada cosa, sin destripar la historia. Las
fuentes sin dirección pública (medios que el LÉEME cita sin enlace) aparecen
como texto junto a la fuente enlazada. `npm run comprobar` revisa los datos,
la posición sobre la silueta, el filtro, las búsquedas y el progreso.

### Informe de Gemini del 21 de diciembre

`src/atlas-gemini.js` recoge las 107 fichas que se redactaron del informe de
Gemini que pasó Pablo (`trabajo/investigacion/gemini-21dic.json`, fuera del
repositorio porque es público; la web no lo lee):
63 armas, 30 vehículos y 14 armerías. Así se publicaron el 21/12 (versión
`1b29c34e`), antes de la v4.

En la v4, el catálogo (`catalogo.js`) y la ronda 3 (`atlas-ronda3.js`), del
14/12, ya tienen 105 de ellas, casi siempre con 2 fuentes y con su capítulo y
+18. Para que nada salga repetido manda el catálogo: `enCatalogo` dice qué
arma, vehículo, armería o ficha sustituye a cada fila, y un enlace antiguo a la
ficha de Gemini abre la del catálogo. Si el catálogo da otro sitio, otro
capítulo u otra marca +18, se queda el del catálogo; la única excepción es
Donnie’s Knife, que conserva la marca `spoiler` de la fila de Gemini (después
de una misión de la historia, según el investigador el 15/12). Las 6 fichas
del catálogo que se completaron el 21/12 con esta misma investigación (Furry
DW-9, Burning Cypher, Cold Case L35P, Lacewing Maverick, Hung Carbons RS y
Murica Dominator) son, por tanto, las que quedan. Pero si la fila de Gemini
es +18, el elemento del catálogo y su ficha también lo son (Black Eagle Import
Kalinga .50, Little Friend W-10, Cruel Huntsman’s SM-69 y Killtelligence
SM-69, revisión del 22/12). De las 105, 27 apuntan a un arma o un vehículo sin
punto en el mapa: su enlace antiguo abre la tarjeta del catálogo (si está
oculta por «Sin spoilers» o «+18», abre su vista y dice qué activar), y un
enlace a una ficha que ya no existe da un aviso breve. «Mi partida» traduce
con `enCatalogo` los ids de Gemini guardados, encontrados o en rutas desde el
21/12 y lo guarda.

**Duplicados (revisión del 22/12).** La ronda 3 repetía 6 armas y vehículos
del catálogo: Little Friend W-10, Hellspawn Comshot 12, Brian’s 1922, Pixel
Elegy, Vanessa’s Growler y Driveshaft Devanity. Queda la ficha del catálogo,
con la marca +18 y el capítulo más alto de las dos, y la de la ronda 3 se
retira (`sustituidas` en `atlas-ronda3-ajustes.js`, que también traduce sus
ids en los enlaces y en «Mi partida»).

Solo entran 2 fichas nuevas, que el catálogo no tiene en el mapa: «’96 Pegassi
Infernus (garaje de la comisaría de Crosstown)», en la planta 7, y «Hauners H-AT
(gratis en el búnker de Balsero)», el mismo de la Conspiracist Type 9. Llevan el
nombre de su elemento del catálogo (el modelo base y el lanzacohetes de tienda),
que las enlaza con «Ver en el mapa», y el H-AT sale como «Arma de tienda», no
como arma única. Llegan bajo demanda con el catálogo (`sumarGemini` en
`data.js`), **pendientes de verificación** («1 fuente», el informe, sin enlace)
y con el capítulo 1 estimado, porque el informe no lo da.
Cada fila nombra su ancla, la ficha del atlas del mismo sitio o barrio, y
`fichasGemini()` la sitúa al lado con una espiral determinista, sin
coordenadas de otras webs. La cabecera del módulo lista lo que no entra y por qué.

### Capítulos, +18 y fuentes únicas (Pablo, 09/12)

Cada ficha admite estas opciones, que normaliza `ficha()` en `src/data.js`:

- `capitulo`: número de capítulo. Sin el campo cuenta como 1. «Sin spoilers»
  (activado por defecto) oculta las de capítulo 2 en adelante. Sin ese modo
  salen con la etiqueta «Capítulo N · contiene spoilers». Con `spoiler: true`
  (tras la historia o una misión de capítulo desconocido) también se ocultan
  y la etiqueta dice «Contiene spoilers»; la llevan igual los hallazgos de la
  comunidad que se enviaron marcados con spoilers y las armas o vehículos del
  catálogo con `spoiler` (último campo de la fila en `catalogo.js`).
- `adulto: true`: drogas, contenido sexual o violencia del juego. Solo se ven
  con el interruptor «+18» de la barra del mapa o de «Más filtros», que está
  desactivado por defecto. La primera vez pide confirmación. La elección se
  guarda en `localStorage` (`gta6espa-atlas:adult` y `adultConfirmed`) y, si
  el navegador no deja guardar, funciona igual durante la visita.
- `fuentes`: lista de claves de `sources`, en lugar de `source` y `evidence`.
  Con una sola, la ficha sale «Pendiente de verificación · 1 fuente».
- `capituloNota`: se muestra junto al capítulo («estimado», «según la banda»…).
- `etiqueta`: el tipo en singular cuando no es el de su grupo (el Hauners H-AT
  es «Arma de tienda», no «Arma única»).

Los recuentos del panel, el inicio, los catálogos, el buscador, «Mi partida», las guías y las regiones,
y el «X de Y encontrados», cuentan solo lo visible con esos filtros.
`npm run comprobar` lo prueba con tres fichas ficticias que inyecta en
`/data.js` durante la prueba y que no están en los datos.

Sin `web/medios/`, los fondos del Atlas son diseños propios: el esquema
interactivo conserva las posiciones aproximadas y ofrece un enlace al mapa
oficial externo. Con `web/medios/`, el mapa usa el mapa del juego (ver «Mapa de
Leonida en teselas»). El logotipo (`src/assets/brand.svg`: chincheta con un
atardecer sobre el mar) es propio y no usa letras ni marcas de Rockstar; los
iconos PNG de la PWA salen de él. Inter y Space Grotesk se distribuyen con
sus licencias SIL OFL 1.1 en `src/assets/`.

## Alojamiento y despliegue

### Fase 1: Cloudflare Workers sin comunidad (aprobada por Pablo el 14/12)

El Atlas se publica en `https://atlas.gta6espa.workers.dev`: un Worker llamado
`atlas` con recursos estáticos, en el subdominio `gta6espa.workers.dev` de la
cuenta de Cloudflare. En esta fase **no hay comunidad**: el inicio de sesión
dependía de ChatGPT y en Cloudflare no existe, así que quedan fuera las
aportaciones, los avisos, la moderación y el inicio de sesión. La guía, el
mapa, las fotos y «Mi partida» (que se guarda en el navegador) funcionan igual.

| Archivo | Para qué |
| --- | --- |
| `wrangler.jsonc` | Worker `atlas`, `workers_dev: true`, sin direcciones por versión (`preview_urls: false`), `compatibility_date` y recursos estáticos de `./dist` con el binding `ASSETS`. No lleva la cuenta ni claves. |
| `cloudflare/worker.js` | Solo recibe lo que no es un archivo: `/api/*` responde 404 en JSON, `/signin-with-chatgpt*` redirige (302) a `/` y lo demás va a los recursos o da 404. |
| `cloudflare/_headers` | `X-Content-Type-Options: nosniff`, `Referrer-Policy` y `X-Robots-Tag: noindex` en todo; 30 días de caché en `/assets/*` y en las fotos y teselas `/medios/*.webp` (también las de `/medios/mapa-<versión>/`). `medios.json` y `mapa.json` se revalidan en cada visita para que una captura bloqueada deje de salir y se use la versión del mapa al día. La web no tenía CSP en las páginas y no se añade. |
| `cloudflare/.assetsignore` | Deja fuera `dist/server/`, el Worker antiguo de ChatGPT. |

`npm run build` copia `_headers` y `.assetsignore` a `dist/`, que no se
publican como archivos. Wrangler no ignora `.well-known/`: `assetlinks.json` se
sirve con 200 y `application/json`, sin redirección. Las páginas HTML siguen la
gestión por defecto de Cloudflare: `/privacidad.html` redirige (307) a
`/privacidad` y `/index.html` a `/`. `sw.js` se publica tal cual y la web sigue
con `noindex`.

**Compilación sin comunidad.** `npm run build:cloudflare` (equivale a
`node scripts/build.mjs --sin-comunidad` o a `ATLAS_SIN_COMUNIDAD=1 npm run
build`):

- quita de `src/index.html` lo marcado entre `<!-- comunidad -->` y
  `<!-- /comunidad -->` (la sección «Hallazgos de la comunidad», sus enlaces
  y los de las normas en el menú «Más» y en el pie, y los diálogos de aportar
  y de aviso) y pone los textos de `<!-- sin-comunidad … -->`;
- añade `<meta name="atlas-comunidad" content="no">`: `app.js` no carga la
  comunidad (ninguna petición a `/api/community`) ni enseña «Sugerir
  corrección»; `#hallazgos`, que no existe, lleva al inicio;
- no publica `revision.html`, `review.js` ni `normas-comunidad.html`, y usa
  `src/privacidad-sin-comunidad.html` como `privacidad.html`;
- falla si en `index.html` quedan enlaces a Hallazgos, al inicio de sesión, a
  `/api/`, a la revisión o a las normas.

`community.js` se sigue publicando porque `app.js` lo importa, pero no se
ejecuta. `npm run build` sin la opción no cambia: sale con comunidad.

**Secretos.** Van en el entorno de quien despliega (o en los secretos del CI),
pedidos con el formulario seguro de credenciales; nunca en el repositorio, en
`wrangler.jsonc` ni en el chat. El Worker no tiene variables ni secretos
propios: no usa D1, R2 ni sesión.

| Nombre | Uso |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | Token de API de Cloudflare con permiso para editar Workers en la cuenta. |
| `CLOUDFLARE_ACCOUNT_ID` | Cuenta de Cloudflare donde está el subdominio `gta6espa.workers.dev`. |

**Pasos** (solo con el permiso de Pablo), desde `web/`:

1. `npm ci`.
2. Si se quieren las fotos, `npm run imagenes` en una máquina con
   `trabajo/capturas/` (aplica `config/capturas_bloqueadas.txt`); para el mapa,
   `npm run mapa:juego` con los `.pmtiles` en `trabajo/mapa-juego/` (o, de
   reserva, `npm run mapa` con el póster en `trabajo/mapa-oficial/`). Sin
   `web/medios/` se publica con los diseños propios.
3. `npm run comprobar`, que debe acabar sin fallos.
4. Opcional, sin red ni claves:
   `npx wrangler deploy --dry-run --outdir "$(mktemp -d)"`.
5. Con `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID` en el entorno:
   `npm run publicar:cloudflare` (compila sin comunidad y ejecuta
   `wrangler deploy`).
6. Comprobar el sitio publicado:

```bash
curl -fsSI https://atlas.gta6espa.workers.dev/
curl -fsS https://atlas.gta6espa.workers.dev/.well-known/assetlinks.json
curl -sS https://atlas.gta6espa.workers.dev/api/community   # 404 en JSON
```

**Publicado el 14/12/2026** en `https://atlas.gta6espa.workers.dev` (Worker
`atlas`, 106 archivos). Ese mismo día se publicó el mapa oficial de Leonida en
teselas (338 archivos, versión `0fc433e6`), con el mismo método. El 21/12/2026
se publicaron las 107 fichas del informe de Gemini (339 archivos, versión
`1b29c34e`; solo cambiaron 4). El 22/12/2026 se publicó la v4 (versión `908be429`) y el 25/12/2026, la v4 con el mapa del juego, la fase 1 de GTAVIMap, los rótulos en español y la búsqueda con los nombres del mapa (1.469 archivos, versión `b2b838bf`, desde `main` en `d826fe2`). El 29/12/2026 se publicó con el nombre «Atlas Vice City GTAVI» y las fichas corregidas (versión `f3926805`, desde `main` en `a9407d9`). El 30/12/2026 se corrigieron la caja de Belpoint y los contadores de «Mi partida» (versión `5c627f41`, desde `main` en `8635c3b`). El registro completo está en `docs/migracion-web-app.md`. En el entorno de Claude Code en la nube, el proxy cambia
la cabecera `Authorization` de todas las peticiones a `api.cloudflare.com` por
el token guardado, así que la subida de archivos de wrangler (que usa un JWT
propio) falla con 401. Se hizo así: los archivos se dejaron en un espacio KV
temporal con el token, se subieron desde ahí a la sesión de recursos con la
conexión de Cloudflare, se borró el espacio KV y después `npx wrangler deploy`
(sin volver a compilar) ya no tuvo nada que subir. En un equipo normal basta
con el paso 5.

Para ver la compilación de Cloudflare en local:
`npm run build:cloudflare && CLOUDFLARE_CF_FETCH_ENABLED=false npx wrangler dev`
(`http://127.0.0.1:8787`; la variable evita que wrangler descargue
`Request.cf`).

### Alojamiento anterior (ChatGPT, con comunidad)

El Atlas existente es privado y está alojado en el proyecto de ChatGPT que
publicó `https://gta6-espanol-atlas-leonida.whitebeak17.chatgpt.site`. El servicio
ejecuta un Worker con interfaces D1 y R2. Este repositorio permite preparar
el artefacto con `npm run build`. La publicación en esa instancia se gestiona
desde su proyecto de alojamiento con acceso de escritura. Falta transferir o
habilitar ese acceso para Claude Code. La configuración enlazada del proyecto
y los identificadores de los recursos se gestionan en el alojamiento.

| Nombre | Uso |
| --- | --- |
| `DB` | Binding D1 con las tablas de hallazgos y avisos. Los SQL de `drizzle/` se aplican por orden al preparar una base nueva. |
| `BUCKET` | Binding R2 para los adjuntos, vinculado a la base del mismo entorno. |
| `ATLAS_MODERATOR_EMAIL` | Variable confidencial del alojamiento que identifica la cuenta de moderación. |
| `oai-authenticated-user-id`, `oai-authenticated-user-email` | Cabeceras de identidad inyectadas por la sesión de ChatGPT en el alojamiento. |

El acceso privado y la autenticidad de las cabeceras dependen de la pasarela
del alojamiento. El Worker solo debe operar tras una pasarela que filtre
cabeceras de identidad entrantes e inyecte las de la sesión autenticada.

Tras la aprobación de Pablo y con acceso al proyecto existente, prepara el
Worker y revisa la vinculación a los recursos privados y la sesión antes de
publicar con la misma visibilidad. Comprueba el acceso, la comunidad y el
arranque Android. Mantén `src/.well-known/assetlinks.json` alineado con el
paquete Android y el certificado de firma de aplicaciones de Google Play.
La huella es pública; la clave de firma se custodia fuera del repositorio.

## Aportaciones y privacidad

**En la fase de Cloudflare no hay aportaciones.** La web no tiene formularios
ni cuentas, no guarda datos personales en el servidor y el progreso, las rutas
y las preferencias se quedan en el navegador. Lo explica
`src/privacidad-sin-comunidad.html`, que se publica como `/privacidad.html`.
Lo que sigue describe la compilación con comunidad del alojamiento de ChatGPT,
que no se publica en Cloudflare.

El sitio usa la sesión de ChatGPT. Un usuario con acceso puede enviar un
hallazgo o una corrección, consultar su estado y notificar contenido. El
formulario recoge categoría del envío, título de 4–90 caracteres, región,
descripción de 15–1200 caracteres, referencia o coordenadas opcionales,
indicador de spoilers, consentimiento y versión de las normas. Permite un
adjunto JPEG, PNG o WebP de hasta 2 MiB. El Worker limita a cinco envíos y
quince avisos por cuenta en 24 horas.

D1 guarda el contenido, estado, marcas de tiempo e identificadores derivados
de la cuenta para atribuir aportaciones y avisos. R2 guarda el archivo de imagen
original por ID de aportación. El Worker conserva los metadatos embebidos,
como EXIF, si el archivo los contiene. Las tablas de comunidad carecen de campos para
guardar el correo o el identificador de cuenta en claro. La cuenta de
moderación accede a las aportaciones pendientes o archivadas y los avisos.
Quienes tienen acceso al Atlas ven las propuestas aprobadas con sus datos de
juego, captura opcional y una etiqueta derivada para bloquear al autor en el
navegador. El bloqueo, las preferencias, el progreso y las copias importadas
se gestionan en el dispositivo.

El Worker archiva en lugar de borrar y carece de caducidad automática para
aportaciones, archivos y avisos. La política describe cómo solicitar la
retirada desde `/privacidad.html`. La moderación revisa los contenidos y los
datos personales de texto e imágenes antes de aprobarlos para el Atlas. Para
enviar algo a redes hace falta la revisión editorial y la aprobación de Pablo.

## Pendiente antes de publicar

- Comprobar `/.well-known/assetlinks.json` en `atlas.gta6espa.workers.dev` y la
  TWA con una versión firmada para distribución. `npm run comprobar` prueba su
  contenido y sus cabeceras en `wrangler dev`.
- Comunidad: para recuperarla hace falta un inicio de sesión que no dependa de
  ChatGPT, y lo decide Pablo. Antes hay que acordar la retención y el
  procedimiento de retirada de los datos persistidos.
