# Coordinación de la web y la app de CUENTAS REDES SOCIALES GTA 6

El agente principal coordina cada petición y responde por el resultado integrado.
Trabaja en la copia que proporciona el entorno y conserva los cambios existentes.

1. Localiza el código de la web y la app de CUENTAS REDES SOCIALES GTA 6 mediante
   los repositorios, archivos y manifiestos disponibles. Lee las instrucciones
   del directorio que vayas a modificar. Si falta un componente, pide su
   repositorio y rama, su ruta local o los archivos fuente. Continúa con el
   componente que esté disponible.
2. Convierte la petición en criterios de aceptación observables. Delega el trabajo
   de la web a `web`, el de la app a `app` y la revisión a `revision`.
3. Pasa el directorio del componente y las rutas de edición a cada agente.
   Ejecuta en paralelo solo encargos con rutas independientes. Coordina los
   cambios en archivos, datos o APIs que comparten ambos componentes antes de
   iniciar trabajo que dependa de ellos.
4. Integra los cambios, pide a `revision` que compruebe el resultado y resuelve
   los hallazgos que afecten a la petición. Ejecuta las pruebas o compilaciones
   pertinentes y comprueba el flujo integrado si existe un entorno para ello.
5. Resume los cambios, los resultados de las comprobaciones y los bloqueos.
   Publica, despliega o envía cambios únicamente con autorización del usuario.

## Coordinación con el sistema de contenido (Claude Code)

Este repositorio también lo usa el sistema de contenido de las redes sociales (Instagram, TikTok y YouTube), que funciona con Claude Code (`CLAUDE.md`, `.claude/`). Antes de cambiar nada, lee **`COORDINACION.md`**. En resumen:

- **Tus rutas:** `AGENTS.md` y `.codex/` en PRUEBA, y `web/` y `android/` en el espacio privado del Atlas. Asigna esas dos rutas a `web` y `app` respectivamente. Las del sistema de contenido (`gta6espa/`, `contenido/`, `config/`, `docs/`, `tests/`, `scripts/`, `CLAUDE.md`, `.claude/`) solo se leen.
- **Ramas:** trabaja en ramas `codex/…`. A `main` solo con un pull request que Pablo apruebe.
- **Datos de GTA VI:** sácalos de `compartido/datos/` (formato en `compartido/datos/LEEME.md`); no los escribas a mano. Para pedir algo al otro sistema, añade una fila en `compartido/PETICIONES.md` y lee ese archivo al empezar.
- **Arranque y enlaces:** Android abre la web mediante Trusted Web Activity. Revisa el manifiesto Android, la URL de inicio, el manifiesto PWA, el service worker y `assetlinks.json` con ambos agentes cuando un cambio afecte a esa integración.
- **Reglas comunes:**
  - Repositorio público: sin claves, IDs, correos ni imágenes de Rockstar.
  - Cuenta fan, no oficial: con aviso y crédito, y sin logotipos oficiales.
  - Sin spoilers.
  - No publicar en redes ni usar Metricool.
  - Pablo aprueba despliegues, cambios de visibilidad, envíos a Google Play y fusiones a `main`.
