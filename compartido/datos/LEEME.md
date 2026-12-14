# Datos para la web y la app · versión 1

Los genera el sistema de contenido con `python -m gta6espa exportar`. No los edites a mano: se sobrescriben. Si necesitas otro campo, pídelo en `../PETICIONES.md`.

Todos los archivos tienen la misma cabecera:

```json
{"version": 1, "generado": "AAAA-MM-DD HH:MM", "aviso": "Cuenta fan · No oficial · …", "datos": [ … ]}
```

Las fechas van en hora de Madrid (Europe/Madrid), en formato `AAAA-MM-DD HH:MM`. Las redes posibles son `instagram`, `tiktok` y `youtube`.

| Archivo | Qué hay en cada elemento de `datos` |
|---|---|
| `publicaciones.json` | Lo ya publicado, del más reciente al más antiguo. Campos: `id`, `titulo`, `formato` (reel, carrusel, suelta o historia), `fecha`, `redes`, `tema` (hashtag), `enlaces` (red → URL pública), `texto` (pie de foto publicado) y `guia` (true si es una guía) |
| `calendario.json` | Lo revisado o programado desde ahora. Campos: `id`, `titulo`, `formato`, `fecha`, `redes` y `estado`. Puede cambiar de hora: no lo anuncies como fijo |
| `guias.json` | Guías y secretos (formato M). Campos: `id`, `titulo`, `fecha`, `redes`, `estado`, `titulo_tiktok`, `texto`, `pasos_verificados` (notas del investigador; cada paso viene de 2 fuentes serias o más), `fuentes` (medios) y `enlaces` |
| `formatos.json` | Formatos de Reel del catálogo. Campos: `letra` y `nombre` |

Reglas para mostrar estos datos:
- Pon siempre el `aviso`. La web y la app usan las capturas oficiales de Places y People (Pablo, 09/12; «Imagen: Rockstar Games») y, de fondo del mapa, el póster oficial de Leonida (Pablo, 14/12; «Mapa: Rockstar Games»). Ninguna imagen de Rockstar entra en el repositorio (ver `COORDINACION.md`).
- Enseña las publicaciones con `enlaces` o con el reproductor oficial de cada red. No descargues vídeos ni imágenes de las redes para alojarlos tú.
- En las guías, cita las `fuentes`.
