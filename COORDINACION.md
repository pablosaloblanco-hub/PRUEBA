# Organización del repositorio: un sistema, dos áreas

Desde la migración (Pablo, 01/12; corte el 12/12) todo **GTA 6 Español (@gta6espa)** se lleva con un solo sistema de agentes de Claude Code (`CLAUDE.md`, `.claude/`). Codex (ChatGPT) ya no trabaja en este repositorio: `AGENTS.md` y `.codex/` se retiraron. El sistema tiene dos áreas, y este archivo dice qué es de cada una y qué reglas comparten. Si choca con algo, decide Pablo.

**Quién lo lleva (Pablo, 28/12; sustituye a lo anterior):** las dos áreas, `compartido/datos/` y Google Play las lleva el proyecto de Claude Code «Cuenta redes sociales GTA 6». La sesión «Sistema de gestión de agentes GTA6ESPA» solo termina de programar los Reels del 29/12 al 2/1 y no toca `web/` ni `android/`. Lo común (fichas, normas y fechas de lanzamiento de la web y la app) está en Notion, en «Coordinación editorial GTA 6 Español».

| Área | Agentes | De qué se encarga |
|---|---|---|
| **Redes sociales** | estratega, investigador, redactor, disenador, editor-video, revisor, publicador, analista, coordinador, comunidad | Instagram, TikTok y YouTube: Reels, carruseles, historias, guías, calendario, Metricool y Drive |
| **Web y app** | `web`, `app`, `revisor-web`, `despliegue` | Atlas de Leonida (web en `web/`) y app Android (`android/`): código, diseño, pruebas y despliegue |
| **Pablo** | — | Decide, aprueba las fusiones a `main` y los despliegues, graba el gameplay y lleva las cuentas a mano |

El director (`CLAUDE.md`), en las sesiones del proyecto, coordina las dos áreas y lanza los agentes.

## 1. Qué carpeta es de cada área
| Ruta | Área |
|---|---|
| `gta6espa/`, `contenido/`, `config/`, `docs/`, `scripts/`, `tests/`, `requirements.txt` | Redes sociales |
| `web/`, `android/` | Web y app |
| `compartido/datos/` | La genera redes (`python -m gta6espa exportar`, en las sesiones del proyecto); la web la lee. No se edita a mano |
| `CLAUDE.md`, `.claude/`, `README.md`, `COORDINACION.md`, `.gitignore`, `compartido/PETICIONES.md` | Comunes |
| `trabajo/` | Privado. Está en `.gitignore` y no se sube nunca |

Un agente de un área no toca las rutas de la otra: si lo necesita, lo dice en su informe y el director lo encarga.

## 2. Ramas y fusiones
- Se trabaja en ramas `claude/…`. A `main` solo se llega con un pull request que Pablo aprueba. Nadie hace `push --force` sobre ramas ajenas.
- Al empezar cada sesión y antes de desplegar o abrir un pull request se pasa `scripts/estado_ramas.sh` (de 7 días por defecto, o los que se le pasen). Dice si a la rama le falta algo de `origin/main` (sale con código 3) y qué otras ramas recientes tocan la misma área. Nunca se despliega una rama sin todo `origin/main`, y hay una sola sesión a la vez en `web/` y otra en `android/`.
- Antes de abrir un pull request se trae `main` a la rama y se pasan las pruebas: `python3 -m pytest -q` (redes) y, si cambia `web/`, `npm run build` y `npm run comprobar` desde `web/`. Los cambios de `web/` o `android/` los revisa `revisor-web` antes de pedir la fusión.

## 3. Datos compartidos (`compartido/datos/`)
El área de redes publica aquí, en JSON, lo que la web y la app pueden mostrar. Se regenera con `python -m gta6espa exportar` después de cada publicación o comprobación. El formato está en `compartido/datos/LEEME.md`, con número de versión: un cambio incompatible sube la versión y se avisa en `PETICIONES.md`.

| Archivo | Contenido |
|---|---|
| `publicaciones.json` | Piezas ya publicadas: título, formato, fecha, redes y enlaces públicos |
| `calendario.json` | Lo programado en los próximos días: título, formato, fecha y redes, sin IDs |
| `guias.json` | Guías y secretos (formato M): título, pasos publicados, fuentes y enlaces |
| `formatos.json` | Formatos de Reel activos (catálogo de `docs/formatos-reels.md`) |

La web muestra las publicaciones y guías de redes a partir de `compartido/datos/`, que ya pasaron por el investigador y el revisor. Las fichas del Atlas de Leonida siguen su propia norma (CLAUDE.md, «contenido máximo», Pablo 09/12): cada una redactada con fuentes citadas y marcada por capítulo, +18 o fuente única.

## 4. Pendientes entre áreas (`compartido/PETICIONES.md`)
- `PETICIONES.md` queda como lista de pendientes entre las dos áreas y como histórico de lo hablado con Codex. Desde el 28/12 las atiende el proyecto: allí están también lo que quedó sin corregir en el Atlas al traspasarlo.
- Una fila lleva fecha, de qué área a cuál, qué se necesita, estado (`abierta`, `en curso`, `hecha`, `rechazada`) y respuesta.
- Si algo choca con una regla de esta lista o cambia algo de fondo, se pregunta a Pablo.

## 5. Reglas comunes que no se negocian
1. **El repositorio es público.** Nunca se suben:
   - claves, tokens ni `.env`;
   - IDs de Drive ni de Metricool;
   - correos ni datos personales de Pablo;
   - capturas, vídeos ni logotipos de Rockstar;
   - grabaciones de Pablo;
   - copias del LÉEME.
   Las claves de la web y la app van en los secretos del entorno de despliegue, nunca en el código.
2. **Cuenta fan, no oficial.** Todo lo público lleva el aviso «Cuenta fan · No oficial · Sin relación con Rockstar Games ni Take-Two Interactive». Las imágenes de Rockstar llevan su crédito: «Imágenes: Rockstar Games» en el texto de redes y en el pie de la web, e «Imagen: Rockstar Games» en cada foto de la web. No se usan logotipos oficiales, ni se imita la marca de Rockstar ni la de la web oficial de GTA VI.
3. **Imágenes.**
   - **Web y app (decisión de Pablo, 09/12; sustituye a la opción B del 30/11):** se pueden usar las capturas oficiales del pack de Rockstar (solo Places y People, con las mismas exclusiones que en redes: `config/capturas_bloqueadas.txt`, nunca Lucia ni Jason). Cada foto lleva «Imagen: Rockstar Games». Se generan con `npm run imagenes` en `web/medios/`, que está en `.gitignore`: nunca entran en el repositorio y se suben solo al alojamiento. Sin `web/medios/` la web funciona con diseños propios. No se usan logotipos oficiales ni vídeos de Rockstar. El contenido de redes se muestra con enlaces o con los reproductores oficiales, a partir de `enlaces` en `compartido/datos/`.
   - **Mapa del juego de fondo en la web y la app (decisión de Pablo, 23/12; sustituye al póster del 14/12):** el mapa de `#explorar` usa de fondo el mapa del juego que publica GTAVIMap («Map imagery: Rockstar Games»), sin rótulos, con una versión de día y otra de noche. Lleva siempre el crédito «Mapa: Rockstar Games · vía GTAVIMap». Se encaja en el mismo marco que el póster con un ajuste de costas, así que las coordenadas de las fichas no cambian. Se convierte en teselas con `npm run mapa:juego` desde `trabajo/mapa-juego/` (los archivos `day_v4.pmtiles` y `night_v4.pmtiles` del servidor de teselas de GTAVIMap) hacia `web/medios/`: ni los archivos de origen ni las teselas entran en el repositorio. Sin `web/medios/` la web vuelve al mapa de diseño propio. Los nombres de zonas los pone la web encima, con rótulos propios que se ocultan con un botón. El póster oficial y `npm run mapa` quedan como reserva; el resto del material de Artwork & Wallpapers sigue fuera.
   - **Redes sociales:** solo capturas oficiales de Places y People (sin Lucia ni Jason, sin contenido sexual, sin armas: ver `config/capturas_bloqueadas.txt`), o gameplay de Pablo. Ninguna se guarda en el repositorio.
4. **Sin spoilers.** En redes, nada de la historia de GTA VI ni de lo que pide pasar del capítulo 1. En la guía de la web y la app (Pablo, 09/12) entran fichas de todos los capítulos y contenido +18, marcadas y ocultas por defecto con «Sin spoilers» y «+18» (ver CLAUDE.md).
5. **Solo datos verificados.** En redes, las cifras, fechas y pasos de guías salen de `compartido/datos/`; en el Atlas, las fichas con una sola fuente van como «pendiente de verificación». Los datos nuevos los verifica el `investigador`.
6. **Las cuentas de redes las lleva solo el área de redes.**
   - La web y la app no publican ni programan en Instagram, TikTok ni YouTube, y no usan Metricool.
   - Nadie sigue, da «me gusta», comenta ni manda mensajes desde las cuentas: eso lo hace Pablo a mano.
7. **Pablo aprueba** cualquier publicación, despliegue a producción o fusión a `main`.
