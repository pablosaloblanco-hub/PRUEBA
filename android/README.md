# Atlas de Leonida para Android

Cuenta fan · No oficial · Sin relación con Rockstar Games ni Take-Two Interactive.

La app usa Trusted Web Activity (TWA) para abrir el Atlas privado en
`https://gta6-espanol-atlas-leonida.whitebeak17.chatgpt.site/#explorar`.
El proyecto Android aporta el lanzador y la asociación de enlaces. La web
gestiona la sesión, el mapa, el progreso y las aportaciones. El acceso a las
páginas privadas requiere conexión y una sesión válida en el alojamiento.
El service worker limpia cachés de versiones anteriores. El Atlas privado
requiere conexión para abrir o recargar sus páginas.

| Configuración | Valor |
| --- | --- |
| Identificador | `es.gta6espa.atlasleonida` |
| Versión | `1.0.0` (`versionCode` 1) |
| Android | SDK objetivo 36. Android 7.0 (API 24) o posterior |
| Herramientas | Gradle 8.13 con wrapper y Android Gradle Plugin 8.11.1 |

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
arranque en `/#explorar` con una sesión autorizada, los enlaces HTTPS al Atlas,
la apertura de los enlaces sociales externos y el regreso al Atlas con Atrás.
Verifica el progreso y su exportación e importación con datos de prueba. Al
recargar sin conexión, comprueba que las páginas privadas requieren red. El
proyecto no incluye una suite de pruebas automatizadas para el dispositivo.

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

Pablo conserva el almacén, las credenciales y los paquetes de entrega fuera del
repositorio. El directorio `ficha/` contiene el borrador en español y las
imágenes propias del Atlas para la ficha. Con aprobación expresa de Pablo,
sube el AAB firmado a la pista de **Pruebas internas** de la app en Play
Console. Comprueba esa versión en un dispositivo antes de solicitar el paso a
producción.

## Pendiente antes de una entrega

- Verificar en un dispositivo la TWA con la firma de distribución, la sesión
  privada, los enlaces externos y el regreso a la app. La huella del APK de
  depuración puede diferir de las huellas asociadas al sitio.
- Confirmar la huella de Play y el `assetlinks.json` del alojamiento. Revisar
  la ficha, la política de privacidad, la declaración de datos y la
  clasificación antes de subir una versión.

[Guía oficial de Trusted Web Activity](https://developer.android.com/develop/ui/views/layout/webapps/guide-trusted-web-activities-version2) · [Firma de aplicaciones de Play](https://support.google.com/googleplay/android-developer/answer/9842756?hl=es)
