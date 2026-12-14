# GTA 6 Español · Atlas de Leonida

PWA del Atlas y sitio que abre la app Android mediante Trusted Web Activity.
Cuenta fan · No oficial · Sin relación con Rockstar Games ni Take-Two Interactive.

## Desarrollo local

Usa Node.js 22.13 o posterior con `node:sqlite` y npm. Desde `web/`:

```bash
node --version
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
prueba «Sin spoilers» y «+18» en el mapa, el inicio, los catálogos y el
buscador, y el movimiento reducido. Con capturas en `dist/medios` prueba
las fotos reales de los accesos y de los personajes, el crédito (y su
contraste), la galería de región, el visor y un `medios.json` con datos no
válidos; con una vista sin capturas (`ATLAS_SIN_MEDIOS=1`) prueba los diseños
propios, y mide el peso de la primera carga (≤ 2,5 MB). Arranca sus propias
vistas locales en los puertos 4176, 4177 y 4178 y guarda las capturas en la
carpeta indicada en `CAPTURAS` (por defecto, en el directorio temporal del
sistema). Termina con código 1 si falla alguna comprobación.

### Vistas (versión 4, 14/12)

- `/` o `#inicio`: buscador global (fichas, armas, vehículos, canciones,
  emisoras y personajes; combobox con flechas, Intro y Escape, y `/` para
  enfocarlo) y seis accesos grandes con foto: Mapa, Buscar sitios, Armas,
  Vehículos, Personajes y Emisoras. Debajo, las cifras del Atlas.
- `#explorar`: mapa a pantalla completa con panel lateral plegable; en móvil el
  panel es una hoja inferior. El motor de cámara (`app.js`) hace el zoom hacia
  el cursor o el centro del pellizco con suavizado, inercia al arrastrar,
  vuelos animados a cada ficha y agrupa los puntos cercanos para que más de
  900 fichas sigan fluidas. Los iconos de categoría son propios (`iconos.js`).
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
mapa suma la ronda 3 y las fichas del catálogo en cuanto llegan (`sumarRonda3`
en `data.js`); el inicio los pide cuando sus cifras se acercan a la pantalla,
al usar el buscador o al abrir una vista o una página de región que los
necesite. `catalogos.js` pinta esas vistas y el buscador.

### Datos de la ronda 3 (14/12)

`src/atlas-ronda3.js` añade 362 fichas (619 fijas con las de `data.js`) y `catalogo.js`
256 más de armas, vehículos y aeronaves con posición: 875 en el mapa. De los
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

La cartografía de Leonida (`mapa.js`) es un SVG esquemático de diseño propio
que usan el mapa y las regiones. Sigue el espacio de coordenadas de las fichas y
no reproduce el mapa oficial. El relieve, las playas, los arrecifes y las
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

### Capítulos, +18 y fuentes únicas (Pablo, 09/12)

Cada ficha admite tres opciones más, que normaliza `ficha()` en `src/data.js`:

- `capitulo`: número de capítulo. Sin el campo cuenta como 1. «Sin spoilers»
  (activado por defecto) oculta las de capítulo 2 en adelante. Sin ese modo
  salen con la etiqueta «Capítulo N · contiene spoilers».
- `adulto: true`: drogas, contenido sexual o violencia del juego. Solo se ven
  con el interruptor «+18» de la barra del mapa o de «Más filtros», que está
  desactivado por defecto. La primera vez pide confirmación. La elección se
  guarda en `localStorage` (`gta6espa-atlas:adult` y `adultConfirmed`) y, si
  el navegador no deja guardar, funciona igual durante la visita.
- `fuentes`: lista de claves de `sources`, en lugar de `source` y `evidence`.
  Con una sola, la ficha sale «Pendiente de verificación · 1 fuente».

Los recuentos del panel, el inicio, los catálogos, el buscador, «Mi partida», las guías y las regiones,
y el «X de Y encontrados», cuentan solo lo visible con esos filtros.
`npm run comprobar` lo prueba con tres fichas ficticias que inyecta en
`/data.js` durante la prueba y que no están en los datos.

Los fondos del Atlas son diseños propios. El esquema interactivo conserva las
posiciones aproximadas y ofrece un enlace al mapa oficial externo. El logotipo
(`src/assets/brand.svg`: chincheta con un atardecer sobre el mar) es propio y
no usa letras ni marcas de Rockstar; los iconos PNG de la PWA salen de él. Inter y Space Grotesk se distribuyen con
sus licencias SIL OFL 1.1 en `src/assets/`.

## Alojamiento y despliegue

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

- Verificar el acceso de escritura al proyecto existente y reproducir allí la
  publicación del Worker sin cambiar la visibilidad ni los datos persistidos.
- Comprobar `/.well-known/assetlinks.json` en el alojamiento real y la TWA con
  una versión firmada para distribución. La vista local prueba su contenido.
- Acordar la retención y el procedimiento de retirada para datos persistidos.
