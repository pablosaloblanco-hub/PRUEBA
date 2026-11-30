# GTA 6 Español (@gta6espa) · sistemas de agentes

Este repositorio lo comparten dos sistemas de agentes. Cada uno se encarga de su parte:

| Sistema | Herramienta | De qué se encarga | Sus instrucciones |
|---|---|---|---|
| **Contenido** | Claude Code | Publicaciones, Reels, historias y guías de Instagram, TikTok y YouTube | `CLAUDE.md` y `.claude/` |
| **Web y app** | Codex (ChatGPT) | Web y app de GTA 6 Español | `AGENTS.md` y `.codex/` |

Las normas comunes están en **[`COORDINACION.md`](COORDINACION.md)**: qué carpeta es de cada uno, cómo se pasan datos y peticiones, y qué no se puede hacer nunca. Los dos sistemas lo leen antes de cambiar nada.

> Cuenta fan no oficial. Sin relación con Rockstar Games ni Take-Two Interactive. Este repositorio es público y no contiene imágenes ni vídeos de Rockstar.

## Sistema de contenido (Claude Code)
Abre Claude Code en este repositorio y escribe uno de estos comandos:

| Comando | Qué hace |
|---|---|
| `/pieza <tema> [formato] [fecha]` | Una publicación de punta a punta: plan, textos, diseño, revisión, Drive y Metricool |
| `/semana [AAAA-MM-DD]` | Plan y producción de la semana completa |
| `/reel <tema>` | Reel con los clips de PS5 de Pablo |
| `/revisar <id>` | Control de calidad de una pieza |
| `/publicar <id>` | Subir y programar una pieza revisada |
| `/comprobar` | Ver si lo programado ha salido |
| `/informe` | Informe semanal de métricas e ideas |
| `/estado` | Tablero de piezas, calendario y pendientes |
| `/dato <dato>` | Verificar un dato y añadirlo al LÉEME |

```
CLAUDE.md                 instrucciones del director (la sesión principal)
.claude/agents/           agentes: estratega, investigador, redactor, disenador,
                          editor-video, revisor, publicador, analista, coordinador, comunidad
.claude/commands/         los comandos de arriba
config/                   reglas de la cuenta y capturas bloqueadas
gta6espa/                 herramientas en Python (CLI: python -m gta6espa)
contenido/<id>/           ficha de cada pieza (pieza.yaml) y su diseno.py
docs/                     estrategia, formatos, lecciones y guías
compartido/               datos y peticiones para el sistema de la web y la app
tests/                    pruebas (python3 -m pytest -q)
trabajo/                  todo lo pesado o privado; no se sube nunca
```

Cada pieza pasa por estos estados, y la herramienta no deja saltarse ninguno:
`idea → aprobada → redactada → disenada → revisada → subida → programada → publicada`

Requisitos: conectores de Google Drive y Metricool, Python 3.11+ (`pip install -r requirements.txt`) y ffmpeg.

## Sistema de web y app (Codex)
Abre el repositorio como proyecto de confianza en Codex para cargar `.codex/`. El agente principal sigue `AGENTS.md` y llama a `web`, `app` y `revision` según la tarea. El código de la web va en `web/` y el de la app en `app/` (ver `COORDINACION.md`).

Ejemplo de encargo: «Prueba la navegación principal de la web y el flujo de inicio de la app. Corrige los problemas que puedas reproducir».
