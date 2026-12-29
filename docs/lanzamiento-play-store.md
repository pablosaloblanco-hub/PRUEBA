# Plan de lanzamiento de la app en Google Play (25/12)

Pablo, 25/12: «Desarrolla también el plan de lanzamiento de la app en Play Store cuando tengamos la web lista».

La app es el Atlas de Leonida dentro de una Trusted Web Activity (TWA), con el paquete `es.gta6espa.atlasleonida`; los detalles técnicos están en `android/README.md`. La cuenta de Play es **personal** y ya está pagada.

Este plan pone en orden lo que falta, quién lo hace y cuánto tarda. Nada se sube a Play Console, se despliega ni se fusiona a `main` sin el permiso de Pablo para ese paso. Las claves y el almacén de firma no entran nunca en el repositorio.

## Estado de partida (Pablo, 25/12)
- Pablo **subió una versión a Play Console pero no la llegó a publicar.** Eso significa que ya tiene una **clave de subida**, la que firmó ese paquete, y que Play ya ha creado la **clave de firma de aplicaciones**.
- **Clave de subida:**
  - La original se perdió. El 29/12, con el sí de Pablo, se creó otra y se pidió el cambio en Play Console: **vale desde el 31/12/2026 a las 9:40**. Hasta entonces no se puede subir ninguna versión.
  - Desde esa fecha hay que usar siempre la clave nueva.
  - Pablo debe guardar una copia del almacén y de sus contraseñas fuera del ordenador, nunca en el repositorio.
  - Si se pierde, se pide a Play que restablezca la clave de subida, y eso tarda días.
- **Número de versión:** la versión nueva tiene que llevar un `versionCode` mayor que el de la subida. La subida es la 1.0.0 con el 1 (visto en Play Console el 28/12), así que la 2.2.0 con el 4 vale.
- **La versión sin publicar:** se queda como borrador y la sustituye la 2.2.0. No hace falta borrarla.
- **Huellas de `assetlinks.json` (cotejadas en Play Console el 28/12):** Play usa tres para esta app: la de la clave anterior (`CC:2A…`), la clásica en uso (`04:E8…`) y la poscuántica (`DE:59…`). Faltaba la segunda y ya está en `web/src/.well-known/assetlinks.json`; hay que comprobarla en producción después del despliegue. La de la clave de subida es opcional.

## Calendario en una línea

```
Web lista ─► Preparar Play Console y versión 2.2.0 (1–3 días) ─► Prueba cerrada (14 días seguidos o más) ─► Pedir producción (revisión de hasta ~7 días) ─► Lanzamiento escalonado + campaña en redes
```

La 2.2.0 no se puede subir hasta el 31/12 a las 9:40, cuando empieza a valer la clave de subida nueva. Si se sube ese día y Play la aprueba enseguida, los 14 días acaban como pronto el 14/01/2027 y el lanzamiento queda para la segunda quincena de enero o después. **La parte que no se puede acortar son los 14 días de la prueba.**

## Las normas de Play que mandan (comprobadas el 25/12/2026)

| Norma | Qué supone para nosotros | Fuente |
|---|---|---|
| Las cuentas personales creadas después del 13/11/2023 necesitan una **prueba cerrada con al menos 12 testers apuntados sin interrupción durante los últimos 14 días** antes de pedir producción. Las pruebas internas y las abiertas no cuentan. | Hay que buscar unos 20 testers para que nunca bajen de 12. Que usen la app de verdad: hay guías que cuentan rechazos por «poca participación». | [Ayuda de Play Console](https://support.google.com/googleplay/android-developer/answer/14151465) |
| Desde el 31/08/2026, las apps nuevas y sus actualizaciones tienen que apuntar a **Android 16 (API 36)**. | Cumplido: la app ya apunta a SDK 36. Hacia agosto de 2027 habrá que subir a la API 37. | [Requisito de API objetivo](https://support.google.com/googleplay/android-developer/answer/11926878) |
| **Propiedad intelectual y suplantación:** está prohibido usar marcas ajenas de forma que confunda sobre el origen, y los iconos, títulos o descripciones que sugieran una relación con otra empresa. Un «no oficial» no basta por sí solo. | Es **el mayor riesgo del lanzamiento** (ver «Riesgos»). El nombre elegido por Pablo el 28/12, «Atlas Vice City GTAVI», lleva la marca y aumenta ese riesgo; Pablo lo aceptó. Ni «Rockstar» en el título, ni marcas ajenas en el icono, ni imágenes de Rockstar en la ficha de la tienda. | [Marcas](https://support.google.com/googleplay/android-developer/answer/9888072) · [Suplantación](https://support.google.com/googleplay/android-developer/answer/9888374) |

## Fase 0 · «La web está lista» (antes de tocar Play)

Se cumple cuando estén hechos todos estos puntos:

1. Las mejoras de los rótulos aprobadas por `revisor-web`, el PR del Atlas fusionado a `main` por Pablo, y producción desplegada desde una rama que lleve todo `main` (con su permiso).
2. `https://atlas.gta6espa.workers.dev/.well-known/assetlinks.json` responde con estado 200, en JSON y sin redirecciones (comprobado el 25/12). El archivo del repositorio lleva ya las tres huellas de Play; el 29/12 producción servía todavía solo dos (falta `04:E8…`), así que hay que desplegar la web antes de la prueba.
3. Privacidad: la página `https://atlas.gta6espa.workers.dev/privacidad` funciona y dice que no hay cuentas, analítica ni publicidad. Antes del lanzamiento:
   - poner un correo de contacto (Play lo pide en la ficha y lo enseña en público: usar uno solo para la app, no el personal de Pablo);
   - comprobar con el agente `web` si el Worker guarda registros con IP (observabilidad de Cloudflare), para que la política y la declaración de datos digan lo mismo.
4. **Dominio propio (decide Pablo):**
   - Puede ponerse antes de la prueba: así la versión que prueban los testers es la definitiva.
   - O después: cambiar el dominio a mitad de la prueba exige una versión nueva, pero no reinicia los 14 días.
   - Recomendación: no esperar al dominio para empezar la prueba.

## Fase 1 · Preparar Play Console y la versión (1–3 días)

### Versión 2.2.0 (`versionCode` 4), agente `app`
- **Host:** el definitivo, sea `workers.dev` o el dominio propio, cambiado en los tres sitios que dice `android/README.md`.
- **Iconos y splash:** hechos en la 2.2.0 con el logotipo y el fondo actuales de la web. Falta el gráfico de la ficha.
- **Compilación:** `./gradlew :app:bundleRelease :app:lintDebug` aquí (la red permite el SDK de Google), y `revisor-web` revisa el cambio.
- **Firma:** la clave de subida nueva está en la carpeta privada del proyecto, fuera del repositorio. Se firma con las variables que explica `android/README.md`, y Pablo guarda su propia copia.
- **Prueba en un móvil:** `adb shell pm get-app-links es.gta6espa.atlasleonida` tiene que dar `verified`. Además hay que comprobar que no sale la barra de URL, que el splash se ve con fondo `#0D1020`, que funcionan los enlaces externos y Atrás, y qué pasa sin conexión.

### Ficha de la tienda: redacta Claude, crea las imágenes ChatGPT y autoriza Pablo
- **Nombre:** «Atlas Vice City GTAVI» (Pablo, 28/12, sabiendo el riesgo de marca).
- **Descripción breve** (máximo 80 caracteres): «Mapa interactivo y guía fan en español: escondites, coches y coleccionables».
- **Descripción larga:**
  - La de `android/ficha/ficha-es.txt`, ya puesta al día.
  - Explicar el mapa, las capas, «Mi partida», «Sin spoilers» y «+18» ocultos por defecto, y que no hay cuentas.
  - Una sola mención descriptiva del juego, con el aviso «Cuenta fan · No oficial · Sin relación con Rockstar Games ni Take-Two Interactive».
- **Imágenes:**
  - El icono de 512 px de `android/ficha/` ya lleva el logotipo actual. El gráfico de 1024×500 hay que rehacerlo: tiene el nombre antiguo, la brújula y «GTA 6 ESPAÑOL».
  - Faltan **al menos 2 capturas de móvil**, mejor de 4 a 6.
  - Las capturas enseñan la interfaz (fichas, filtros, «Mi partida», búsqueda) y no llevan capturas de Rockstar en primer plano. Si se ve el mapa, que sea de lejos y con los rótulos propios.
  - Las crea ChatGPT siguiendo el reparto, a partir de capturas reales de la app.

### Contenido de la app en Play Console: rellena Pablo con estas respuestas propuestas
| Apartado | Respuesta propuesta |
|---|---|
| Política de privacidad | `https://atlas.gta6espa.workers.dev/privacidad`, o la del dominio propio |
| Acceso a la app | Todo se usa sin iniciar sesión |
| Anuncios | No tiene |
| Público objetivo | **18 años o más** (decide Pablo). Tiene fichas «+18», aunque estén ocultas, y así no entra en las normas de familias |
| Clasificación de contenido (cuestionario IARC) | Categoría de referencia o guía. Hay que contestar con sinceridad que **hay referencias a drogas, sexo y violencia en textos, sin imágenes explícitas**. La nota saldrá alta, y es mejor eso que una retirada por mentir en el cuestionario |
| Seguridad de los datos | No se recogen ni se comparten datos: el progreso se queda en el móvil. Revisarlo si el Worker guarda registros con IP |
| Apps de noticias, salud, finanzas o gobierno | No |

## Fase 2 · Prueba cerrada (14 días seguidos como mínimo)

1. **Pista de prueba cerrada** con un **Grupo de Google** como lista de testers. Cada uno se apunta solo y Pablo no tiene que recoger correos. La pista de pruebas internas no cuenta.
2. **Buscar los testers:**
   - El objetivo son 20, para que nunca bajen de 12.
   - Pieza de redes para pedirlo:
     - historia de Instagram con el enlace al grupo (la pegatina la pone Pablo);
     - un vídeo en TikTok;
     - una línea en la biografía.
   - Las crea ChatGPT, Claude las programa y Pablo autoriza cada una.
   - Las respuestas y los mensajes los lleva Pablo a mano, como siempre.
3. **Que la usen de verdad:**
   - Un mensaje de bienvenida en el grupo con 3 cosas que probar: buscar un coche, marcar un escondite y exportar la partida.
   - Un recordatorio a mitad de la prueba.
   - Las opiniones privadas llegan por Play.
4. **Una actualización a mitad de prueba (2.2.1)** con lo que digan los testers. Sirve para contestar al cuestionario de producción, que pregunta qué se cambió durante la prueba.
5. **Seguimiento diario:** el número de testers apuntados (que no baje de 12) y los fallos que salgan en el informe previo al lanzamiento de Play.

## Fase 3 · Pedir producción (día 15 o después)

- **Quién:** Pablo lo pide desde Play Console, con las respuestas que preparamos nosotros:
  - cómo se buscaron los testers;
  - qué probaron;
  - qué opiniones llegaron y qué se cambió;
  - por qué la app está lista.
- **Plazo:** la revisión puede tardar varios días, hasta unos 7.
- **Si la rechazan:** se lee el motivo, se corrige y se vuelve a pedir. Las guías no se ponen de acuerdo en si la prueba se reinicia con los mismos testers: hay que tenerlos avisados.

## Fase 4 · Lanzamiento

1. **Lanzamiento escalonado:** 20 % de los usuarios, luego 50 % a los 2 días y 100 % a los 4, si no hay fallos ni malas reseñas por algo nuestro.
2. **Campaña en redes:**
   - **Día de salida:** un Reel con la app en el móvil y gameplay de Pablo, y una historia con el enlace.
   - **Al día siguiente:** carrusel «5 cosas que puedes hacer con el Atlas».
   - **Siempre:** el enlace de Play en la biografía.
   - **Límites:** dentro del máximo de 1 publicación de feed y 1 historia al día en Instagram. Las piezas las crea ChatGPT, Pablo autoriza cada una y Claude las programa en Metricool.
3. **Seguimiento:**
   - **Diario la primera semana:** instalaciones, valoración y fallos de Android vitals.
   - **Informe semanal:** se apunta en el informe de los lunes.
   - **Reseñas:** las contesta Pablo.
4. **Mantenimiento:**
   - La mayoría de los cambios del Atlas llegan a la app sin versión nueva, porque es la web.
   - Hace falta versión nueva solo si cambian el dominio, los iconos o el splash, o la API objetivo (cada año, en agosto).

## Riesgos y qué hacemos

| Riesgo | Probabilidad | Qué hacemos |
|---|---|---|
| **Rechazo o retirada por propiedad intelectual.** La app enseña capturas oficiales de Rockstar y su mapa del juego vía GTAVIMap, habla de su juego y lleva «GTAVI» y «Vice City» en el nombre (riesgo aceptado por Pablo el 28/12). | Alta | Icono propio. Tener pensado otro nombre sin «GTA» por si Play lo rechaza. Ficha sin capturas de Rockstar. Aviso «no oficial» visible. Créditos en la app. Si llega un rechazo, se lee el motivo exacto, se recurre por Play Console y Pablo decide si la versión de la app quita las capturas oficiales. Si Rockstar o Take-Two lo piden, se retira lo que pidan. |
| No llegar a 12 testers o que no usen la app | Media | Pedir 20. Recordatorios. Una actualización a mitad de prueba. |
| La clasificación sale alta (16 o 18) | Alta | Se acepta. Las fichas delicadas ya van ocultas por defecto y con textos neutros. |
| La TWA se abre con barra de URL | Baja | Comprobar la huella de Play en `assetlinks.json` antes de subir, y `get-app-links` en un móvil. |
| Que se vea el correo personal de Pablo | — | Usar una dirección solo para la app. |
| Que se despliegue una web sin todo `main` | Baja | `scripts/estado_ramas.sh` antes de cada despliegue (regla de `CLAUDE.md`). |

## Quién hace qué

| Paso | Quién |
|---|---|
| Web lista (mejoras, revisión y despliegue) | agentes `web` y `revisor-web`, con el permiso de Pablo para el PR y el despliegue |
| Versión 2.2.0, compilación y revisión | agentes `app` y `revisor-web` |
| Firma de subida y subida a la pista cerrada | Claude con la clave nueva, con el sí de Pablo para cada subida |
| Textos de la ficha y respuestas del cuestionario | Claude |
| Capturas, gráfico y piezas para pedir testers y para el lanzamiento | ChatGPT (reparto de Notion), autorizadas por Pablo |
| Contenido de la app en Play Console, grupo de testers y petición de producción | Pablo |
| Programar en redes, comprobar y medir | Claude |

## Decisiones que tiene que tomar Pablo
1. **Dominio propio:** antes de la prueba cerrada o después.
2. **Público objetivo:** 18 años o más (lo recomendado) o desde 16.
3. **Datos de Play Console:** resueltos el 28/12. La versión subida es la 1.0.0 (`versionCode` 1), en prueba interna y en la prueba cerrada Alpha sin enviar a revisión.
4. **Dónde se firma:** resuelto el 29/12 con la clave de subida nueva (ver «Estado de partida»).
5. **Nombre en la tienda:** decidido por Pablo el 28/12, «Atlas Vice City GTAVI», también para la web y sabiendo el riesgo de marca. Sustituye a «Atlas de Leonida: guía fan» en todo este plan.
