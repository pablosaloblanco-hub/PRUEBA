# Seguridad de los datos y registros del Worker (comprobado el 25/12/2026)

Respuesta al punto «comprobar si el Worker guarda registros con IP» de `docs/lanzamiento-play-store.md` (fase 0, punto 3).

## Qué se ha comprobado
- **Código del Worker (`web/cloudflare/worker.js`):** no escribe registros. No hay `console.log` ni lee `CF-Connecting-IP` ni `request.cf`. Solo sirve los archivos, responde 404 a `/api` y redirige el antiguo inicio de sesión.
- **`web/wrangler.jsonc`:** no activa `observability`, `logpush` ni `tail_consumers`.
- **Worker `atlas` desplegado (API de Cloudflare, ajustes del script):** `observability` vacío (Workers Logs desactivado), `logpush` desactivado, sin `tail_consumers`. La cuenta no tiene trabajos de Logpush.
- Las métricas del panel de Cloudflare (peticiones, errores, CPU) son agregadas y no guardan IP.

**Conclusión:** el Atlas no guarda direcciones IP. Cloudflare las procesa al servir cada petición y para proteger el servicio, solo mientras dura la petición. Es lo que ya dice `web/src/privacidad-sin-comunidad.html` («Alojamiento y enlaces externos»).

## Respuestas propuestas para «Seguridad de los datos» en Play Console
| Pregunta | Respuesta |
|---|---|
| ¿La app recoge o comparte algún tipo de dato de usuario obligatorio? | **No.** El progreso se queda en el móvil. Google dice que la IP procesada solo de forma efímera para atender la petición no se declara como recogida ([ayuda de Play](https://support.google.com/googleplay/android-developer/answer/10787469)). |
| ¿Los datos se cifran en tránsito? | Sí (HTTPS). Solo aparece si se declara algún dato. |
| ¿Se pueden pedir que se borren? | No aplica: no hay datos en el servidor. |

## Qué obliga a revisarlo
Activar Workers Logs (`"observability": {"enabled": true}` en `wrangler.jsonc` o en el panel), Logpush, un `tail_consumer` o la comunidad (formulario de aportaciones, `web/worker/`) cambia la respuesta. En ese caso hay que actualizar a la vez la política de privacidad y este formulario. El agente `despliegue` debe comprobar estos ajustes antes de cada despliegue.
