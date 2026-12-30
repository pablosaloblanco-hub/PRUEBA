# Migración de la web y la app de Codex a Claude Code (Pablo, 01/12)

Pablo quiere tener todo el sistema en un solo sitio. La web y la app de Android, que hasta ahora desarrollaba Codex (ChatGPT), pasan a este sistema de Claude Code. Los equivalentes de los agentes de Codex ya están creados:

| Codex (`.codex/agents/`) | Claude Code (`.claude/agents/`) | Ruta |
|---|---|---|
| Coordinador (`AGENTS.md`) | El director (`CLAUDE.md`) | — |
| `web` | `web` | `web/` |
| `app` | `app` | `android/` |
| `revision` | `revisor-web` | solo lectura |

## Estado (12/12)
- **Fase 1 · hecha.** El traspaso de Codex se fusionó el 01/12 (PR 7). El 09/12 se añadieron la v3 del Atlas, 85 fichas nuevas, los filtros «Sin spoilers» y «+18» y la app 2.0.0.
- **Fase 2 · comprobación local hecha; falta el despliegue.** En `web/`: `npm run build` correcto y `npm run comprobar` con 110 comprobaciones correctas y 0 fallidas (Chromium a 1440×900, 390×844 y 360×800, sin fotos de `web/medios/`). Las pruebas con fotos reales necesitan el pack de capturas (`npm run imagenes`). La app no se ha compilado: este entorno no tiene el SDK de Android.
- **Fase 3 · hecha.** `AGENTS.md` y `.codex/` retirados y `COORDINACION.md` describe un solo sistema con dos áreas. La web ya lee `compartido/datos/publicaciones.json` (`npm run publicaciones:importar`).

### Lo que queda
1. **Alojamiento en Cloudflare** (decidido por Pablo el 09/12): crear el Worker con D1 y R2, aplicar `web/drizzle/` y poner un dominio propio. Hace falta que Pablo guarde el token de Cloudflare con el formulario seguro del entorno y que la red permita `api.cloudflare.com`. Hasta entonces el Atlas sigue en el sitio de ChatGPT, que Claude Code no puede desplegar.
2. **Inicio de sesión de las aportaciones:** el Worker se fía de las cabeceras de sesión de ChatGPT (`oai-authenticated-user-*`). En Cloudflare hace falta otra pasarela (por ejemplo, Cloudflare Access) antes de abrir el formulario.
3. **App:** cambiar el dominio en `android/app/src/main/res/values/strings.xml` y `AndroidManifest.xml` al de Cloudflare, poner la huella de firma de Google Play en `web/src/.well-known/assetlinks.json`, y compilar en el ordenador de Pablo o en CI para la prueba interna de Google Play.
4. Responder la petición 5 (qué se hace con las aportaciones) en la propia web.

## Situación de partida (según Codex, `compartido/PETICIONES.md` n.º 1 y 4)
- **Web:** PWA en HTML, CSS y JavaScript, con Node.js para el desarrollo y un Worker. Tiene un formulario de aportaciones que usa la sesión del alojamiento.
- **App:** proyecto Gradle en `android/` que abre la PWA con Trusted Web Activity. No tiene cuentas propias.
- **Dónde está el código:** en el espacio privado de Codex (el «Atlas»), **no en este repositorio**. Hay que traerlo.

## Fases
### Fase 1 · Traspaso del código (Codex, con permiso de Pablo)
Petición n.º 6 en `compartido/PETICIONES.md`. Codex abre un pull request desde una rama `codex/…` con:
1. El código de la web en `web/` y el de la app en `android/`, sin carpetas generadas (`node_modules/`, `dist/`, `build/`, `.gradle/`).
2. Un `web/README.md` y un `android/README.md` con lo necesario para seguir sin Codex:
   - cómo se instala, se arranca, se prueba y se compila;
   - dónde se aloja (proveedor del Worker, dominios, configuración del Worker, como `wrangler.toml` sin claves);
   - cómo se despliega;
   - el nombre de cada secreto o variable que hace falta, nunca su valor.
3. El estado del formulario de aportaciones: dónde se guardan los envíos, quién puede verlos y qué datos personales recoge.
4. Una lista de lo que tenía pendiente o a medias.

**Nada de claves, keystore, `.env`, `local.properties` ni datos de seguidores en el pull request.**

### Fase 2 · Comprobación (Claude Code)
1. El director revisa el pull request con `revisor-web` y le pide a Pablo que lo fusione.
2. El agente `web` instala las dependencias, pasa las pruebas, compila y arranca la web en local, y comprueba los flujos con Playwright. El agente `app` lee el proyecto de Android: este entorno no tiene el SDK de Android, así que la compilación se hace en el ordenador de Pablo o en CI.
3. Para desplegar desde aquí, la red del entorno tiene que permitir el alojamiento (por ejemplo, la API del Worker). La clave se pide con el formulario seguro de credenciales del entorno, nunca por el chat.

### Fase 3 · Corte (Pablo)
1. Pablo deja de usar el proyecto de Codex.
2. Se borran `AGENTS.md` y `.codex/` (en un pull request) y `COORDINACION.md` pasa a describir un solo sistema con dos áreas, redes sociales y web/app.
3. La primera tarea del agente `web`: leer `compartido/datos/`, si Codex no lo dejó ya hecho.

## Lo que necesita Pablo
- **Fase 1:** pedirle a Codex que haga el traspaso. Tiene el texto preparado más abajo.
- **Fusionar** el pull request del traspaso.
- **Para desplegar desde aquí:** decidir si se hace desde aquí o desde su ordenador. Si es desde aquí, guardar la clave del alojamiento con el formulario seguro cuando se le pida.
- **Para la app:** conservar él el keystore de firma y compilar en su ordenador, o configurar CI.

### Mensaje para Codex (Fase 1)
> Vamos a migrar la web y la app a Claude Code. Lee `docs/migracion-web-app.md` y la petición 6 de `compartido/PETICIONES.md` en `main`. En una rama `codex/traspaso`, copia el código de la web a `web/` y el de la app a `android/` (sin `node_modules`, builds, `.env`, keystore ni secretos). Añade `web/README.md` y `android/README.md` con instalación, desarrollo, pruebas, build, alojamiento, despliegue y los nombres (no los valores) de cada secreto. Explica también cómo funciona el formulario de aportaciones y qué datos guarda, y lista lo que esté pendiente. Abre un pull request a `main` y responde en la petición 6.

## Registro de despliegues (Worker `atlas`, https://atlas.gta6espa.workers.dev)
Para volver atrás: `npx wrangler rollback <versión>` desde `web/`, con permiso de Pablo.

| Fecha (UTC) | Versión | Desde | Qué cambia |
|---|---|---|---|
| 14/12 12:27 | `f60edc63` | esta rama | primera publicación del Atlas (v3 sin comunidad) |
| 14/12 17:46 | `0fc433e6` | esta rama | póster oficial de Leonida como mapa |
| 21/12 14:03 | `1b29c34e` | `69ff49c` | zoom ampliado y fichas de Gemini; sin el Atlas v4 de `main` |
| 22/12 13:03 | `2a83db69` | `69ff49c` + 1 línea | arreglo urgente aprobado por Pablo y por `revisor-web`: quita la foto bloqueada `Cal_Hampton_01`, posible Lucia al fondo; Cal Hampton sale con iniciales. Excepción a «nunca sin todo `main`», porque no retira nada de lo publicado |
| 22/12 14:33 | `908be429` | `91a605a` (lleva todo `main`) | Atlas v4 con el mapa oficial, el informe de Gemini y las correcciones del 22/12 (duplicados, +18 y enlaces antiguos); aprobado por `revisor-web` y por Pablo («Publica y abre PR») |
| 25/12 21:46 | `b2b838bf` | `d826fe2` (`main`, PR #15) | Atlas con el mapa del juego de fondo (día y noche, «Mapa: Rockstar Games · vía GTAVIMap»), la fase 1 de GTAVIMap (4.406 puntos en 186 capas, «Datos: GTAVIMap»), 117 rótulos en español y la búsqueda con los nombres del mapa; 1.469 archivos. Aprobado por `revisor-web` y por Pablo («Publicar el Atlas»). Subida con el rodeo del proxy (espacio KV temporal ya borrado). Para volver atrás: `npx wrangler rollback 908be429-0772-465f-bbce-e1200576e32d` |
| 29/12 08:59 | `f3926805` | `a9407d9` (`main`, PR #20) | nombre «Atlas Vice City GTAVI» y tercera huella en `assetlinks.json` (PR #18), 28 regiones corregidas (PR #17) y correcciones de las filas 7 a 12 de `compartido/PETICIONES.md` (PR #20: cajas de operaciones ilegales ocultas por defecto, fichas y botones de 44 px); 1.470 archivos, 19 nuevos. Aprobado por `revisor-web` y por Pablo («Fusionar y publicar»). Subida con el rodeo del proxy (espacio KV temporal ya borrado). Para volver atrás: `npx wrangler rollback b2b838bf-01d3-4d6e-bd19-dfdd23e3e9be` |
| 30/12 08:59 | `5c627f41` | `8635c3b` (`main`, PR #25) | código de la caja de Belpoint, 731997 (PR #24), y contadores de «Mi partida» que ya no pisan el texto en móviles estrechos (PR #25); 1.470 archivos, 3 nuevos. `npm run comprobar` 497/0 con mapa y fotos (hay que compilar antes: si falta `dist/medios/` al arrancar, omite las pruebas de fotos). Aprobado por `revisor-web` y por Pablo. Subida con el rodeo del proxy (espacio KV temporal ya borrado). Para volver atrás: `npx wrangler rollback f3926805-ffcd-4b8f-868d-ac459d1e9749` |
