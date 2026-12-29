# Atlas Vice City GTAVI para Android

Cuenta fan · No oficial · Sin relación con Rockstar Games ni Take-Two Interactive.

La app usa Trusted Web Activity (TWA) para abrir el Atlas en
`https://atlas.gta6espa.workers.dev/`, la dirección gratuita de
Cloudflare para la prueba cerrada de Google Play. El proyecto Android aporta el
lanzador y la asociación de enlaces. La web gestiona el mapa, el progreso (en esta fase,
sin aportaciones de la comunidad) y el service worker, que limpia cachés de versiones anteriores.

| Configuración | Valor |
| --- | --- |
| Identificador | `es.gta6espa.atlasleonida` |
| Versión | `2.2.0` (`versionCode` 4) |
| Origen de la TWA | `https://atlas.gta6espa.workers.dev` (pruebas; dominio propio pendiente) |
| Android | SDK objetivo 36. Android 7.0 (API 24) o posterior |
| Herramientas | Gradle 8.13 con wrapper y Android Gradle Plugin 8.11.1 |

## Versiones y origen de la TWA

Todas las versiones conservan el paquete `es.gta6espa.atlasleonida` para
actualizar la ficha existente de Google Play; crear una app independiente con
otro paquete es una decisión de Pablo.

### Versión 2.2.0 (`versionCode` 4)

- Nombre nuevo de la app, «Atlas Vice City GTAVI» (Pablo, 28/12), en `app_name`
  y en `ficha/ficha-es.txt`. El paquete y el origen de la TWA no cambian.
- Se firma con la clave de subida creada el 29/12, que Play acepta desde el
  31/12/2026 a las 9:40. La anterior se perdió y deja de valer.
- Icono y splash con el logotipo actual de la web (`web/src/assets/brand.svg`,
  la chincheta con el atardecer) en lugar de la brújula de la 1.0:
  `res/drawable/atlas_logo.xml` (icono adaptativo y splash),
  `res/drawable/atlas_fondo.xml` (fondo del icono adaptativo),
  `res/mipmap-xxxhdpi/ic_launcher.png` y `ficha/icono-atlas-512.png`.
- Color de fondo, barra de estado y barra de navegación `#0D1020`, el mismo que
  `theme_color` y `background_color` de `web/src/app.webmanifest` desde el
  Atlas v4 (hasta la 2.1.0 era `#10121C`).
- Pendiente: el gráfico de la ficha (`ficha/grafico-atlas-1024x500.png`) lleva
  todavía el nombre antiguo y la brújula. Lo rehace ChatGPT.

Compilada el 29/12 con Android SDK Platform 36, Build Tools 36.0.0 y JDK 21:
`./gradlew :app:assembleDebug :app:bundleRelease :app:lintDebug` termina sin
errores (lint: 0 errores y 2 avisos, `DataExtractionRules` y
`MonochromeLauncherIcon`, que ya venían de la 2.0.0). `aapt2` confirma
`versionCode` 4, `versionName` 2.2.0 y el nombre nuevo en el APK. No se ha
probado en un dispositivo.

### Versión 2.1.0 (`versionCode` 3, aprobada por Pablo el 14/12)

Cambia el origen de la TWA del host privado de ChatGPT a la dirección pública
de Cloudflare `atlas.gta6espa.workers.dev`, para la prueba cerrada de Google
Play (ver «Cuenta de Play personal» más abajo). Cambios respecto a la 2.0.0:

- `versionCode` 3 y `versionName` `2.1.0`.
- `launch_url`: `https://atlas.gta6espa.workers.dev/` (misma ruta de
  arranque, igual que `start_url` de `web/src/app.webmanifest`).
- `asset_statements`: el sitio asociado pasa a
  `https://atlas.gta6espa.workers.dev`.
- `android:host` del filtro `autoVerify`: `atlas.gta6espa.workers.dev`.
- Sin cambios de iconos, splash, colores ni dependencias.

Compilada el 14/12 con Android SDK Platform 36, Build Tools 36.0.0 y JDK 21:
`./gradlew :app:assembleDebug :app:bundleRelease :app:lintDebug` termina sin
errores (lint: 0 errores y 3 avisos, `DataExtractionRules`,
`IconLauncherShape` y `MonochromeLauncherIcon`, que ya venían de la 2.0.0).
`aapt2` confirma el host nuevo, `versionCode` 3 y `versionName` 2.1.0 en el
manifiesto compilado del APK y del AAB.

### Versión 2.0.0 (`versionCode` 2)

Acompaña el rediseño de la web (fondo oscuro con acentos rosa y turquesa).
Cambios respecto a la 1.0.0:

- `versionCode` 2 y `versionName` `2.0.0`.
- Color de fondo, barra de estado y barra de navegación `#10121C`, el mismo
  que `theme_color` y `background_color` de `web/src/app.webmanifest`.
- Pantalla de arranque (splash) de la TWA con la brújula del Atlas sobre ese
  fondo y fundido de 300 ms. Usa un `FileProvider` propio
  (`es.gta6espa.atlasleonida.fileprovider`) y `res/xml/filepaths.xml`.

**Origen de pruebas actual (desde la 2.1.0):**
`https://atlas.gta6espa.workers.dev`, un Worker de Cloudflare que publica el
agente `web` (ver «Alojamiento y despliegue» en
[web/README.md](../web/README.md)). Para la prueba cerrada tiene que abrirse sin
inicio de sesión y servir `/.well-known/assetlinks.json` (punto 2 de la lista
siguiente). Hasta la 2.0.0 la TWA abría el host privado del proyecto de
ChatGPT, que dependía de su sesión y no servía para una versión pública.

**Dominio propio: pendiente.** Cuando Pablo lo tenga, se repite el mismo
cambio que en la 2.1.0 con una versión nueva (`versionCode` siguiente). La TWA
necesita:

1. **Host.** Sustituir el host en tres sitios y en el mismo cambio:
   `launch_url` y `asset_statements` en `app/src/main/res/values/strings.xml`,
   y `android:host` del filtro `autoVerify` en
   `app/src/main/AndroidManifest.xml`. Si se prefiere tenerlo en un solo
   lugar, se puede pasar a `build.gradle` con `manifestPlaceholders` y
   `resValue`. Si la ruta de arranque cambia (hoy `/`, el inicio del Atlas v4), coordinarla
   con `start_url` del manifiesto de la PWA.
2. **`assetlinks.json` en el nuevo dominio.** Lo mantiene el agente `web` en
   `web/src/.well-known/assetlinks.json` y debe servirse en
   `https://DOMINIO/.well-known/assetlinks.json` con estado 200, tipo JSON, sin
   redirecciones ni inicio de sesión. Tiene que incluir el paquete
   `es.gta6espa.atlasleonida` y la huella SHA-256 del **certificado de la clave
   de firma de aplicaciones de Play** (Play Console → Integridad de la
   aplicación → Firma de aplicaciones). Para probar APK de depuración o de
   subida se puede añadir su huella aparte. La entrada se genera con
   `python3 ficha/preparar-vinculo.py HUELLA`; la huella es pública, la clave
   no entra nunca en el repositorio.
3. **Iconos y splash.** Desde la 2.2.0 salen de `web/src/assets/brand.svg`. Si
   cambia el logotipo, hay que actualizar a la vez `res/drawable/atlas_logo.xml`,
   `res/drawable/atlas_fondo.xml`, `res/mipmap-xxxhdpi/ic_launcher.png`,
   `ficha/icono-atlas-512.png` y el gráfico de la ficha. Si cambia el fondo de la
   web (`theme_color` del manifiesto), cambiar `app_background`.
4. **Comprobación.** Con el APK instalado, `adb shell pm get-app-links
   es.gta6espa.atlasleonida` debe dar `verified` para el nuevo dominio; si no,
   la app se abre como pestaña de Chrome con barra de URL.

## Preparación y desarrollo

1. Instala un JDK 17 o 21 y establece `JAVA_HOME`. En Android Studio instala
   Android SDK Platform 36, Build Tools 36.0.0 y Platform Tools. Desde la línea
   de comandos puedes instalarlos con `sdkmanager "platforms;android-36"
   "build-tools;36.0.0" "platform-tools"`. Establece `ANDROID_HOME` en la raíz
   del SDK.
2. Abre `android/` en Android Studio o ejecuta los comandos de esta guía desde
   esa carpeta. El wrapper descarga Gradle y valida su SHA-256. En Windows usa
   `gradlew.bat` (en PowerShell, `.\gradlew.bat`) para las mismas tareas.
3. Para cambios de interfaz o aportaciones, usa la vista previa local descrita en
   [web/README.md](../web/README.md). Esa vista sirve para comprobar la PWA en
   un navegador. La TWA del APK conserva la URL HTTPS configurada para el Atlas.

## Compilación y pruebas de depuración

```bash
./gradlew :app:assembleDebug
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

Usa un dispositivo de prueba o emulador con Chrome compatible. Comprueba el
arranque en `https://atlas.gta6espa.workers.dev/` sin iniciar sesión,
los enlaces HTTPS al Atlas, la apertura de los enlaces sociales externos y el
regreso al Atlas con Atrás. Verifica el progreso y su exportación e importación
con datos de prueba, y qué muestra la app al recargar sin conexión. El APK de
depuración se firma con la clave de depuración del equipo que compila: si su
huella no está en `assetlinks.json`, la TWA se abre como pestaña de Chrome con
barra de URL, y eso no es un fallo de la app. El proyecto no incluye una suite
de pruebas automatizadas para el dispositivo; `./gradlew :app:lintDebug` pasa
el análisis estático.

## Alojamiento y vínculo con Android

El alojamiento y el despliegue de la PWA se describen en
[web/README.md](../web/README.md). Coordina en ambos proyectos cualquier cambio
de origen, ruta de arranque, manifiesto PWA o service worker. El dominio y el
filtro `autoVerify` están en `app/src/main/AndroidManifest.xml`. La URL de
inicio y la declaración de asociación hacia la web están en
`app/src/main/res/values/strings.xml`.

Para verificar la asociación, comprueba que el mismo dominio sirve
`/.well-known/assetlinks.json` por HTTPS con estado 200 y tipo JSON, sin
redirecciones ni inicio de sesión. En el repositorio la fuente es
[`web/src/.well-known/assetlinks.json`](../web/src/.well-known/assetlinks.json).
En Play Console, abre **Integridad de la aplicación → Firma de aplicaciones de
Play** y coteja la huella SHA-256 del **certificado de la clave de firma de
aplicaciones** con el archivo. Usa ese certificado de Play, distinto del
certificado de subida. Si hace falta actualizar la declaración para Android,
`python3 ficha/preparar-vinculo.py HUELLA` imprime una entrada; revísala con
el agente web antes de integrarla, conservando las demás asociaciones vigentes.
En Android 12 o posterior, `adb shell pm get-app-links es.gta6espa.atlasleonida`
muestra el estado de verificación del dominio para el APK instalado.

## Compilación y entrega a Google Play

```bash
./gradlew :app:bundleRelease
```

La tarea genera `app/build/outputs/bundle/release/app-release.aab`. Sin las
variables de firma produce un paquete sin firma de subida. Para preparar una
entrega, carga estas variables en el equipo de Pablo o en un entorno seguro de CI:

| Variable | Uso |
| --- | --- |
| `ATLAS_UPLOAD_KEYSTORE` | Ruta absoluta al almacén de la clave de subida |
| `ATLAS_UPLOAD_STORE_PASSWORD` | Contraseña del almacén |
| `ATLAS_UPLOAD_KEY_ALIAS` | Alias de la clave de subida |
| `ATLAS_UPLOAD_KEY_PASSWORD` | Contraseña de esa clave |

**Cuenta de Play personal (Pablo, 14/12).** Las cuentas personales creadas
después del 13/11/2023 no pueden pedir producción sin una **prueba cerrada con
al menos 12 testers apuntados sin interrupción durante 14 días**
([ayuda de Play](https://support.google.com/googleplay/android-developer/answer/14151465)).
Las pruebas internas y las abiertas no cuentan. Plan:

1. La TWA debe abrir una web pública: el host de ChatGPT es privado y no sirve.
   Primero se usa una dirección gratuita `*.workers.dev` de Cloudflare y después
   el dominio propio, con una versión nueva (`versionCode` siguiente).
2. Los testers se apuntan solos en un Grupo de Google enlazado a la pista
   cerrada, así Pablo no recoge correos. Conviene pedir 15 o más por si alguno
   se da de baja: tiene que haber 12 apuntados durante los 14 días seguidos.
3. A los 14 días, Pablo pide el acceso a producción desde Play Console.

Pablo conserva el almacén, las credenciales y los paquetes de entrega fuera del
repositorio. El directorio `ficha/` contiene el borrador en español y las
imágenes propias del Atlas para la ficha. Con aprobación expresa de Pablo,
sube el AAB firmado a la pista de **prueba cerrada** de la app en Play
Console (la de pruebas internas no cuenta para los 14 días). Comprueba esa
versión en un dispositivo antes de solicitar el paso a producción.

## Pendiente antes de una entrega

El plan completo de lanzamiento (fases, prueba cerrada, ficha, cuestionarios y riesgos) está en [docs/lanzamiento-play-store.md](../docs/lanzamiento-play-store.md).

- Publicar la web en `https://atlas.gta6espa.workers.dev` (agente `web`, con
  permiso de Pablo) y comprobar que `/.well-known/assetlinks.json` responde con
  estado 200, tipo JSON, sin redirecciones ni inicio de sesión, y que lleva la
  huella de la clave de firma de aplicaciones de Play.
- Verificar en un dispositivo la 2.2.0 con la firma de distribución:
  `adb shell pm get-app-links es.gta6espa.atlasleonida` debe dar `verified`
  para `atlas.gta6espa.workers.dev`, la app no debe enseñar barra de URL, y
  hay que probar los enlaces externos y el regreso a la app. La huella del APK
  de depuración puede diferir de las huellas asociadas al sitio.
- Comprobar en el dispositivo que el splash sale con fondo `#0D1020` y el
  logotipo centrado, y que el icono se ve entero con la máscara del móvil
  (ninguna versión desde la 2.0.0 se ha probado en un dispositivo).
- Revisar la ficha, la política de privacidad, la declaración de datos y la
  clasificación antes de subir una versión.
- Cuando haya dominio propio: nueva versión con el host cambiado en los tres
  sitios y `assetlinks.json` servido en ese dominio.

[Guía oficial de Trusted Web Activity](https://developer.android.com/develop/ui/views/layout/webapps/guide-trusted-web-activities-version2) · [Firma de aplicaciones de Play](https://support.google.com/googleplay/android-developer/answer/9842756?hl=es)
